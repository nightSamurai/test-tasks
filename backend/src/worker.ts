import { NestFactory } from '@nestjs/core';
import { WorkerModule } from './worker/worker.module';

export async function bootstrap() {
  await NestFactory.createApplicationContext(WorkerModule);

  console.log('Worker started');
}

if (require.main === module) {
  void bootstrap();
}
