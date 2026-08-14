import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { JobsService } from './jobs.service';
import { CreateJobDto } from './dto/create-job.dto';
import { PaginationDto } from '../abstract/dto/pagination.dto';

@Controller('jobs')
export class JobsController {
  constructor(private readonly jobsService: JobsService) {}

  @Post()
  async createJob(@Body() body: CreateJobDto) {
    const job = await this.jobsService.createJob(body.urls);

    return {
      jobId: job.id,
    };
  }

  @Get()
  getList(
    @Query()
    { page, limit }: PaginationDto,
  ) {
    return this.jobsService.getJobs(page, limit);
  }

  @Get(':id')
  async getJob(@Param('id', ParseIntPipe) id: number) {
    return await this.jobsService.getJob(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteJob(@Param('id', ParseIntPipe) id: number) {
    await this.jobsService.deleteJob(id);
  }
}
