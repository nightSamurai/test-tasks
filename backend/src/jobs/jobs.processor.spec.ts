import { UnrecoverableError } from 'bullmq';
import { JobStatus } from '../../generated/prisma/enums';
import { JobsProcessor } from './jobs.processor';

describe('JobsProcessor', () => {
  const prisma = {
    job: {
      findFirstOrThrow: jest.fn(),
      update: jest.fn(),
    },
    jobUrl: {
      update: jest.fn(),
    },
  };
  const redis = {
    get: jest.fn(),
  };
  const jobsQueue = {
    getBackend: () => ({ client: Promise.resolve(redis) }),
    toKey: jest.fn((key: string) => `bull:jobs:${key}`),
  };
  let processor: JobsProcessor;

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(global, 'fetch').mockResolvedValue({
      status: 200,
      ok: true,
      text: jest.fn().mockResolvedValue('response body'),
    } as unknown as Response);
    redis.get.mockResolvedValue(null);
    prisma.job.update.mockResolvedValue({});
    processor = new JobsProcessor(prisma as any, jobsQueue as any);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('stops before accessing the database when the task is cancelled', async () => {
    redis.get.mockResolvedValue('1');
    const task = {
      id: 'task-42',
      data: { jobId: 42 },
    };

    await expect(processor.handleJobUrls(task as any)).rejects.toBeInstanceOf(
      UnrecoverableError,
    );
    expect(redis.get).toHaveBeenCalledWith('bull:jobs:cancelled:task-42');
    expect(prisma.job.findFirstOrThrow).not.toHaveBeenCalled();
  });

  it('processes the supported task type', async () => {
    const task = { id: 'task-42', name: 'handle-url' };
    jest.spyOn(processor, 'handleJobUrls').mockResolvedValueOnce(undefined);

    await expect(processor.process(task as any)).resolves.toEqual({
      success: true,
    });
    expect(processor.handleJobUrls).toHaveBeenCalledWith(task);
  });

  it('ignores an unsupported task type', async () => {
    const task = { id: 'task-42', name: 'unknown' };
    const handleJobUrls = jest
      .spyOn(processor, 'handleJobUrls')
      .mockResolvedValueOnce(undefined);

    await expect(processor.process(task as any)).resolves.toEqual({
      success: true,
    });
    expect(handleJobUrls).not.toHaveBeenCalled();
  });

  it('marks a job completed when all urls complete', async () => {
    prisma.job.findFirstOrThrow.mockResolvedValue({
      id: 42,
      urls: [{ id: 1 }, { id: 2 }],
    });
    prisma.jobUrl.update.mockResolvedValue({ status: JobStatus.completed });

    await processor.handleJobUrls({
      id: 'task-42',
      data: { jobId: 42 },
    } as any);

    expect(prisma.job.update).toHaveBeenNthCalledWith(1, {
      where: { id: 42 },
      data: { status: JobStatus.in_progress },
    });
    expect(prisma.jobUrl.update).toHaveBeenCalledTimes(2);
    expect(prisma.jobUrl.update).toHaveBeenNthCalledWith(1, {
      where: { id: 1 },
      data: {
        status: JobStatus.completed,
        httpCode: 200,
        responseBody: 'response body',
      },
    });
    expect(prisma.job.update).toHaveBeenNthCalledWith(2, {
      where: { id: 42 },
      data: { status: JobStatus.completed },
    });
  });

  it('processes urls in batches with at most five concurrent requests', async () => {
    const urls = Array.from({ length: 12 }, (_, index) => ({
      id: index + 1,
      url: `https://example.com/${index + 1}`,
    }));
    const pendingRequests: Array<() => void> = [];
    let activeRequests = 0;
    let maxActiveRequests = 0;

    prisma.job.findFirstOrThrow.mockResolvedValue({ id: 42, urls });
    prisma.jobUrl.update.mockImplementation(({ where, data }) =>
      Promise.resolve({
        ...urls.find((url) => url.id === where.id),
        status: data.status,
      }),
    );
    jest.mocked(fetch).mockImplementation(() => {
      activeRequests += 1;
      maxActiveRequests = Math.max(maxActiveRequests, activeRequests);

      return new Promise<Response>((resolve) => {
        pendingRequests.push(() => {
          activeRequests -= 1;
          resolve({
            status: 200,
            ok: true,
            text: jest.fn().mockResolvedValue('response body'),
          } as unknown as Response);
        });
      });
    });

    const processing = processor.handleJobUrls({
      id: 'task-42',
      data: { jobId: 42 },
    } as any);

    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(5));
    expect(activeRequests).toBe(5);

    pendingRequests.splice(0, 5).forEach((resolve) => resolve());
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(10));
    expect(activeRequests).toBe(5);

    pendingRequests.splice(0, 5).forEach((resolve) => resolve());
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(12));
    expect(activeRequests).toBe(2);

    pendingRequests.splice(0).forEach((resolve) => resolve());
    await processing;

    expect(maxActiveRequests).toBe(5);
    expect(prisma.jobUrl.update).toHaveBeenCalledTimes(12);
    expect(prisma.job.update).toHaveBeenLastCalledWith({
      where: { id: 42 },
      data: { status: JobStatus.completed },
    });
  });

  it('marks a job failed when a url fails', async () => {
    prisma.job.findFirstOrThrow.mockResolvedValue({
      id: 42,
      urls: [{ id: 1 }],
    });
    jest.mocked(fetch).mockResolvedValue({
      status: 500,
      ok: false,
      text: jest.fn().mockResolvedValue('server error'),
    } as unknown as Response);
    prisma.jobUrl.update.mockImplementation(({ data }) =>
      Promise.resolve({ status: data.status }),
    );

    await processor.handleJobUrls({
      id: 'task-42',
      data: { jobId: 42 },
    } as any);

    expect(prisma.job.update).toHaveBeenLastCalledWith({
      where: { id: 42 },
      data: { status: JobStatus.failed },
    });
    expect(prisma.jobUrl.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: {
        status: JobStatus.failed,
        httpCode: 500,
        responseBody: 'server error',
      },
    });
  });

  it('truncates a response body to 200 characters', async () => {
    const responseBody = 'a'.repeat(250);
    prisma.job.findFirstOrThrow.mockResolvedValue({
      id: 42,
      urls: [{ id: 1, url: 'https://example.com' }],
    });
    jest.mocked(fetch).mockResolvedValue({
      status: 200,
      ok: true,
      text: jest.fn().mockResolvedValue(responseBody),
    } as unknown as Response);
    prisma.jobUrl.update.mockImplementation(({ data }) =>
      Promise.resolve({ status: data.status }),
    );

    await processor.handleJobUrls({
      id: 'task-42',
      data: { jobId: 42 },
    } as any);

    expect(fetch).toHaveBeenCalledWith('https://example.com', {
      method: 'GET',
    });
    expect(prisma.jobUrl.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: {
        status: JobStatus.completed,
        httpCode: 200,
        responseBody: 'a'.repeat(200),
      },
    });
  });

  it('marks a job failed when updating a url rejects', async () => {
    prisma.job.findFirstOrThrow.mockResolvedValue({
      id: 42,
      urls: [{ id: 1 }],
    });
    prisma.jobUrl.update.mockRejectedValue(new Error('database error'));

    await processor.handleJobUrls({
      id: 'task-42',
      data: { jobId: 42 },
    } as any);

    expect(prisma.job.update).toHaveBeenLastCalledWith({
      where: { id: 42 },
      data: { status: JobStatus.failed },
    });
  });
});

async function waitFor(assertion: () => void): Promise<void> {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    try {
      assertion();
      return;
    } catch {
      await new Promise<void>((resolve) => setImmediate(resolve));
    }
  }

  assertion();
}
