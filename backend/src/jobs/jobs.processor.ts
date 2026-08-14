import { InjectQueue, Processor, WorkerHost } from '@nestjs/bullmq';
import { Job as Task, Queue, UnrecoverableError } from 'bullmq';
import { HANDLE_URL_TASK_NAME, JOBS_QUEUE_NAME } from '../queue/queue.enum';
import { JobStatus, JobUrl, Prisma } from '../../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const MAX_CONCURRENT_REQUESTS = 5;
const MAX_RESPONSE_BODY_LENGTH = 200;

type HandleUrlTaskData = {
  jobId: number;
};

type HandleUrlTaskResult = {
  success: true;
};

type HandleUrlTask = Task<
  HandleUrlTaskData,
  HandleUrlTaskResult,
  typeof HANDLE_URL_TASK_NAME
>;

type UpdatedJobUrl = Prisma.JobUrlGetPayload<Record<string, never>>;

@Processor(JOBS_QUEUE_NAME)
export class JobsProcessor extends WorkerHost {
  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue(JOBS_QUEUE_NAME)
    private readonly jobsQueue: Queue<
      HandleUrlTaskData,
      HandleUrlTaskResult,
      typeof HANDLE_URL_TASK_NAME
    >,
  ) {
    super();
  }

  async process(job: HandleUrlTask): Promise<HandleUrlTaskResult> {
    console.log('Processing job started', job.id);

    if (job.name === HANDLE_URL_TASK_NAME) {
      await this.handleJobUrls(job);
    }

    console.log('Processing job finished', job.id);

    return {
      success: true,
    };
  }

  // Транзации тут не применяются тк это может залочить базу
  async handleJobUrls(task: HandleUrlTask): Promise<void> {
    const { data } = task;
    const cancellationKey = this.jobsQueue.toKey(`cancelled:${task.id}`);

    await this.assertNotCancelled(cancellationKey);

    // получаем данные задачи из БД
    const job = await this.prisma.job.findFirstOrThrow({
      where: {
        id: data.jobId,
      },
      include: {
        urls: true,
      },
    });

    // обновляем статус задачи
    await this.prisma.job.update({
      where: {
        id: job.id,
      },
      data: {
        status: JobStatus.in_progress,
      },
    });

    let start = 0;
    const results: PromiseSettledResult<UpdatedJobUrl>[] = [];

    // Чанкаем запросы, чтобы вписаться в лимит
    while (true) {
      if (start >= job.urls.length) {
        break;
      }

      const batch = Array.from(job.urls).slice(
        start,
        Math.min(MAX_CONCURRENT_REQUESTS + start, job.urls.length),
      );

      start += batch.length;

      const promises = batch.map((item) =>
        this.handleUrl(item, cancellationKey),
      );

      // проверяем что все ОК
      results.push(...(await Promise.allSettled(promises)));
    }

    const hasError = results.some((result) => {
      if (result.status === 'rejected') {
        return true;
      }

      return result.value.status === JobStatus.failed;
    });

    const status: JobStatus = hasError ? JobStatus.failed : JobStatus.completed;

    // обновляем статус задачи
    await this.assertNotCancelled(cancellationKey);

    await this.prisma.job.update({
      where: {
        id: job.id,
      },
      data: {
        status,
      },
    });
  }

  private async assertNotCancelled(cancellationKey: string): Promise<void> {
    const redis = await this.jobsQueue.getBackend().client;

    if (await redis.get(cancellationKey)) {
      console.log('Job was cancelled');
      throw new UnrecoverableError('Job was cancelled');
    }
  }

  private async handleUrl(
    url: JobUrl,
    cancelKey: string,
  ): Promise<UpdatedJobUrl> {
    let status: JobStatus = JobStatus.failed;
    let httpCode: number | null = null;
    let responseBody: string | null = null;

    try {
      await this.assertNotCancelled(cancelKey);
      const resp = await fetch(url.url, {
        method: 'GET',
      });

      httpCode = resp.status;
      responseBody = (await resp.text()).slice(0, MAX_RESPONSE_BODY_LENGTH);
      status = resp.ok ? JobStatus.completed : JobStatus.failed;
    } catch {
      status = JobStatus.failed;
    }

    return this.prisma.jobUrl.update({
      where: {
        id: url.id,
      },
      data: {
        status,
        httpCode,
        responseBody,
      },
    });
  }
}
