import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { bootstrap } from './main';

jest.mock('@nestjs/core', () => ({
  ...jest.requireActual('@nestjs/core'),
  NestFactory: {
    create: jest.fn(),
  },
}));

describe('HTTP bootstrap', () => {
  it('configures validation and starts the application', async () => {
    const app = {
      useGlobalPipes: jest.fn(),
      enableCors: jest.fn(),
      listen: jest.fn().mockResolvedValue(undefined),
    };
    jest.mocked(NestFactory.create).mockResolvedValue(app as any);
    process.env.PORT = '4000';

    await bootstrap();

    expect(NestFactory.create).toHaveBeenCalledWith(expect.any(Function));
    expect(app.useGlobalPipes).toHaveBeenCalledWith(
      expect.any(ValidationPipe),
    );
    expect(app.enableCors).toHaveBeenCalledWith({ origin: '*' });
    expect(app.listen).toHaveBeenCalledWith('4000');
  });
});
