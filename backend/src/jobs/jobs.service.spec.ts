import { NotFoundException } from '@nestjs/common';
import { JobStatus } from '../../generated/prisma/enums';
import { JobsService } from './jobs.service';

describe('JobsService', () => {
  const redis = {
    set: jest.fn(),
  };
  const prisma = {
    $transaction: jest.fn(),
    job: {
      create: jest.fn(),
      update: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      findUnique: jest.fn(),
      delete: jest.fn(),
    },
  };
  const jobsQueue = {
    getBackend: () => ({ client: Promise.resolve(redis) }),
    toKey: jest.fn((key: string) => `bull:jobs:${key}`),
    add: jest.fn(),
    remove: jest.fn(),
  };
  const service = new JobsService(prisma as any, jobsQueue as any);

  beforeEach(() => {
    jest.clearAllMocks();
    prisma.$transaction.mockImplementation((callback) => callback());
  });

  it('creates a database job, enqueues it and stores the task id', async () => {
    const job = {
      id: 42,
      status: JobStatus.pending,
      urls: [{ url: 'https://example.com' }],
    };
    prisma.job.create.mockResolvedValue(job);
    jobsQueue.add.mockResolvedValue({ id: 'task-42' });

    await expect(
      service.createJob(['https://example.com', 'https://example.org']),
    ).resolves.toBe(job);

    expect(prisma.job.create).toHaveBeenCalledWith({
      data: {
        status: JobStatus.pending,
        urls: {
          createMany: {
            data: [
              { url: 'https://example.com' },
              { url: 'https://example.org' },
            ],
          },
        },
      },
      include: { urls: true },
    });
    expect(jobsQueue.add).toHaveBeenCalledWith(
      'handle-url',
      { jobId: 42 },
      { delay: expect.any(Number) },
    );
    expect(prisma.job.update).toHaveBeenCalledWith({
      where: { id: 42 },
      data: { taskId: 'task-42' },
    });
  });

  it('returns a normalized page and job counters', async () => {
    const createdAt = new Date();
    prisma.job.findMany.mockResolvedValue([
      {
        id: 42,
        status: JobStatus.failed,
        createdAt,
        _count: { urls: 3 },
        urls: [
          { status: JobStatus.completed },
          { status: JobStatus.failed },
          { status: JobStatus.pending },
        ],
      },
    ]);
    prisma.job.count.mockResolvedValue(101);

    await expect(service.getJobs(-3, 1000)).resolves.toEqual({
      data: [
        {
          id: 42,
          status: JobStatus.failed,
          createdAt,
          urlsTotal: 3,
          urlsCompleted: 1,
          urlsFailed: 1,
        },
      ],
      meta: { page: 1, limit: 100, total: 101, pages: 2 },
    });
    expect(prisma.job.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 0, take: 100 }),
    );
  });

  it('uses pagination defaults', async () => {
    prisma.job.findMany.mockResolvedValue([]);
    prisma.job.count.mockResolvedValue(0);

    await expect(service.getJobs()).resolves.toEqual({
      data: [],
      meta: { page: 1, limit: 20, total: 0, pages: 0 },
    });
  });

  it('returns one job with its urls', async () => {
    const createdAt = new Date();
    const updatedAt = new Date();
    const job = {
      id: 42,
      status: JobStatus.failed,
      createdAt,
      _count: { urls: 2 },
      urls: [
        {
          id: 1,
          status: JobStatus.completed,
          url: 'https://example.com',
          httpCode: 200,
          responseBody: 'response body',
          createdAt,
          updatedAt,
        },
        {
          id: 2,
          status: JobStatus.failed,
          url: 'https://example.org',
          httpCode: 500,
          responseBody: 'server error',
          createdAt,
          updatedAt,
        },
      ],
    };
    prisma.job.findUnique.mockResolvedValue(job);

    await expect(service.getJob(42)).resolves.toEqual({
      id: 42,
      status: JobStatus.failed,
      createdAt,
      urlsTotal: 2,
      urlsCompleted: 1,
      urlsFailed: 1,
      urls: job.urls,
    });
    expect(prisma.job.findUnique).toHaveBeenCalledWith({
      where: { id: 42 },
      select: expect.objectContaining({
        id: true,
        status: true,
        createdAt: true,
        urls: {
          select: {
            id: true,
            status: true,
            url: true,
            httpCode: true,
            responseBody: true,
            createdAt: true,
            updatedAt: true,
          },
        },
        _count: { select: { urls: true } },
      }),
    });
  });

  it('throws when a requested job does not exist', async () => {
    prisma.job.findUnique.mockResolvedValue(null);

    await expect(service.getJob(42)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('marks the task as cancelled, removes it from the queue and deletes the job', async () => {
    prisma.job.findUnique.mockResolvedValue({ taskId: 'task-42' });

    await service.deleteJob(42);

    expect(redis.set).toHaveBeenCalledWith(
      'bull:jobs:cancelled:task-42',
      '1',
      { EX: 3600 },
    );
    expect(jobsQueue.remove).toHaveBeenCalledWith('task-42');
    expect(prisma.job.delete).toHaveBeenCalledWith({ where: { id: 42 } });
  });

  it('throws when the job does not exist', async () => {
    prisma.job.findUnique.mockResolvedValue(null);

    await expect(service.deleteJob(42)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(jobsQueue.remove).not.toHaveBeenCalled();
    expect(prisma.job.delete).not.toHaveBeenCalled();
  });

  it('deletes a job without a queue task', async () => {
    prisma.job.findUnique.mockResolvedValue({ taskId: null });

    await service.deleteJob(42);

    expect(redis.set).not.toHaveBeenCalled();
    expect(jobsQueue.remove).not.toHaveBeenCalled();
    expect(prisma.job.delete).toHaveBeenCalledWith({ where: { id: 42 } });
  });
});
