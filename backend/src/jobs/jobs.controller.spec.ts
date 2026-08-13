import { HttpStatus } from '@nestjs/common';
import { JobsController } from './jobs.controller';

describe('JobsController', () => {
  const jobsService = {
    createJob: jest.fn(),
    getJobs: jest.fn(),
    getJob: jest.fn(),
    deleteJob: jest.fn(),
  };
  const controller = new JobsController(jobsService as any);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates a job and returns its id', async () => {
    jobsService.createJob.mockResolvedValue({ id: 42 });

    await expect(
      controller.createJob({ urls: ['https://example.com'] }),
    ).resolves.toEqual({ jobId: 42 });
    expect(jobsService.createJob).toHaveBeenCalledWith([
      'https://example.com',
    ]);
  });

  it('returns a page of jobs', async () => {
    const result = { data: [], meta: { page: 2, limit: 10, total: 0 } };
    jobsService.getJobs.mockResolvedValue(result);

    await expect(controller.getList({ page: 2, limit: 10 })).resolves.toBe(
      result,
    );
    expect(jobsService.getJobs).toHaveBeenCalledWith(2, 10);
  });

  it('returns a job', async () => {
    const job = { id: 42 };
    jobsService.getJob.mockResolvedValue(job);

    await expect(controller.getJob(42)).resolves.toBe(job);
    expect(jobsService.getJob).toHaveBeenCalledWith(42);
  });

  it('deletes a job', async () => {
    jobsService.deleteJob.mockResolvedValue(undefined);

    await expect(controller.deleteJob(42)).resolves.toBeUndefined();
    expect(jobsService.deleteJob).toHaveBeenCalledWith(42);

    const descriptor = Object.getOwnPropertyDescriptor(
      JobsController.prototype,
      'deleteJob',
    );
    expect(Reflect.getMetadata('__httpCode__', descriptor?.value)).toBe(
      HttpStatus.NO_CONTENT,
    );
  });
});
