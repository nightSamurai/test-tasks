import { Module } from '@nestjs/common';
import { JobsController } from './jobs/jobs.controller';
import { ConfigModule } from '@nestjs/config';
import { QueueModule } from './config/queue.module';
import { JobsService } from './jobs/jobs.service';
import { PrismaService } from './prisma/prisma.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    QueueModule,
  ],
  controllers: [JobsController],
  providers: [PrismaService, JobsService],
})
export class AppModule {
}
