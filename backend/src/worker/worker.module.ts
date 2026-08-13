import { Module } from '@nestjs/common';

import { JobsProcessor } from '../jobs/jobs.processor';
import { QueueModule } from '../config/queue.module';
import { PrismaService } from '../prisma/prisma.service';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    QueueModule,
  ],

  providers: [
    PrismaService,
    JobsProcessor,
  ],
})
export class WorkerModule {
}
