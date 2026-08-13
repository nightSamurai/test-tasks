import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { bootstrap } from './worker';

jest.mock('@nestjs/core', () => ({
  ...jest.requireActual('@nestjs/core'),
  NestFactory: {
    createApplicationContext: jest.fn(),
  },
}));

describe('worker bootstrap', () => {
  it('starts the worker application context', async () => {
    const log = jest.spyOn(console, 'log').mockImplementation();
    jest
      .mocked(NestFactory.createApplicationContext)
      .mockResolvedValue({} as any);

    await bootstrap();

    expect(NestFactory.createApplicationContext).toHaveBeenCalledWith(
      expect.any(Function),
    );
    expect(log).toHaveBeenCalledWith('Worker started');

    log.mockRestore();
  });
});
