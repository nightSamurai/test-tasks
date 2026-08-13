import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import * as process from 'process';
import { JOBS_QUEUE_NAME } from '../queue/queue.enum';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: () => ({
        connection: {
          host: process.env.REDIS_HOST,
          port: Number(
            process.env.REDIS_PORT,
          ),
        },
      }),
    }),

    BullModule.registerQueue({
      name: JOBS_QUEUE_NAME,
    }),
  ],

  exports: [
    BullModule,
  ],
})

export class QueueModule {
}
