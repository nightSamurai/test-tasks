import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JobStatus } from '../../generated/prisma/enums';
import { Prisma } from '../../generated/prisma/client';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { HANDLE_URL_TASK_NAME, JOBS_QUEUE_NAME } from '../queue/queue.enum';
import { SortOrder } from '../../generated/prisma/internal/prismaNamespace';

const jobsQuery = {
  select: {
    id: true,
    status: true,
    createdAt: true,

    urls: true,

    _count: {
      select: {
        urls: true,
      },
    },
  },
} satisfies Prisma.JobDefaultArgs;

const jobDetailsQuery = {
  select: {
    ...jobsQuery.select,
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
  },
} satisfies Prisma.JobDefaultArgs;

type GetJobsResult = Prisma.JobGetPayload<typeof jobsQuery>;
type GetJobResult = Prisma.JobGetPayload<typeof jobDetailsQuery>;
type JobSummarySource = Pick<GetJobsResult, 'id' | 'status' | 'createdAt' | '_count'> & {
  urls: Array<{ status: JobStatus }>;
};

type HandleUrlsJobData = {
  jobId: number;
};

type HandleUrlsJobResult = void;

type HandleUrlsJobName =
  typeof HANDLE_URL_TASK_NAME;

@Injectable()
export class JobsService {
  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue(JOBS_QUEUE_NAME)
    private jobsQueue: Queue<
      HandleUrlsJobData,
      HandleUrlsJobResult,
      HandleUrlsJobName
    >,
  ) {
  }

  createJob(urls: string[]) {
    return this.prisma.$transaction(async () => {
      const nestedUrlsData = urls.map((url) => ({
        url,
      }));

      const job = await this.prisma.job.create({
        data: {
          status: JobStatus.pending,

          urls: {
            createMany: {
              data: nestedUrlsData,
            },
          },
        },

        include: {
          urls: true,
        },
      });

      // создаем асинхронную джобу
      const task = await this.jobsQueue.add(HANDLE_URL_TASK_NAME, {
        jobId: job.id,
      }, {
        // random delay 1 to 10 sec
        delay: Math.floor(Math.random() * 10 + 10) * 1000,
      });

      // линкуем job и task
      await this.prisma.job.update({
        where: {
          id: job.id,
        },
        data: {
          taskId: task.id,
        },
      });

      return job;
    });
  }

  async getJobs(page = 1, limit = 20) {
    page = Math.max(page, 1);
    limit = Math.min(Math.max(limit, 1), 100);

    const skip = (page - 1) * limit;

    const [jobs, total] = await Promise.all([
      this.prisma.job.findMany({
        skip,
        take: limit,

        orderBy: {
          createdAt: SortOrder.desc,
        },

        ...jobsQuery,
      }),

      this.prisma.job.count(),
    ]);

    return {
      data: this.convertRawList(jobs),

      meta: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  // делаем более удобный формат для отображения
  private convertRawJob(job: JobSummarySource) {
    return {
      id: job.id,
      status: job.status,
      createdAt: job.createdAt,

      urlsTotal: job._count.urls,

      urlsCompleted: job.urls.reduce(
        (count, url) =>
          url.status === JobStatus.completed
            ? count + 1
            : count,
        0,
      ),

      urlsFailed: job.urls.reduce(
        (count, url) =>
          url.status === JobStatus.failed
            ? count + 1
            : count,
        0,
      ),
    };
  }

  private convertRawList(jobs: GetJobsResult[]) {
    return jobs.map((job) => this.convertRawJob(job));
  }

  async getJob(id: number) {
    const job = await this.prisma.job.findUnique({
      where: { id },
      ...jobDetailsQuery,
    });

    if (!job) {
      throw new NotFoundException(`Job #${id} not found`);
    }

    return {
      ...this.convertRawJob(job),
      urls: job.urls,
    };
  }

  async deleteJob(id: number) {
    const job = await this.prisma.job.findUnique({
      where: { id },
      select: { taskId: true },
    });

    if (!job) {
      throw new NotFoundException(`Job #${id} not found`);
    }

    if (job.taskId) {
      const redis = await this.jobsQueue.getBackend().client;
      const cancellationKey = this.jobsQueue.toKey(`cancelled:${job.taskId}`);

      await redis.set(cancellationKey, '1', { EX: 60 * 60 });
      await this.jobsQueue.remove(job.taskId);
    }

    await this.prisma.job.delete({
      where: { id },
    });
  }
}
