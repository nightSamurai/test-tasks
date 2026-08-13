import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job as Task } from 'bullmq';
import { HANDLE_URL_TASK_NAME, JOBS_QUEUE_NAME } from '../queue/queue.enum';
import { JobStatus, JobUrl } from '../../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';


@Processor(JOBS_QUEUE_NAME)
export class JobsProcessor extends WorkerHost {
  constructor(
    private readonly prisma: PrismaService,
  ) {
    super();
  }

  async process(job: Task) {
    console.log('Processing job started', job);

    if (job.name === HANDLE_URL_TASK_NAME) {
      await this.handleJobUrls(job);
    }

    console.log('Processing job finished', job.id);

    return {
      success: true,
    };
  }

  // Транзации тут не применяются тк это может залочить базу
  async handleJobUrls({ data }: Task<{ jobId: number }>) {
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

    const promises = job.urls.map((url: JobUrl) => {
      // @TODO Запуск какой-то логики с УРЛ должен быть тут
      console.log(`try to update jobUrl#${url.id}`);

      return this.prisma.jobUrl.update({
        where: {
          id: url.id,
        },
        data: {
          // TODO для тестов 2го сценария
          // status: JobStatus.completed,
          status: JobStatus.failed,
        },
      });
    });

    let status

    try {
      // проверяем что все ОК
      const results = await Promise.allSettled(promises);

      const hasError = results.some((result) => {
        if (result.status === 'rejected') {
          return true;
        }

        return result.value.status === JobStatus.failed;
      });

      if (hasError) {
        throw new Error('Some tasks failed');
      }

      status = JobStatus.completed
    } catch (e) {
      console.log('error catched', e);

      status = JobStatus.failed
    }

    // обновляем статус задачи
    await this.prisma.job.update({
      where: {
        id: job.id,
      },
      data: {
        status,
      },
    });
  }
}
