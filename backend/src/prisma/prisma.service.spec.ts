const prismaClient = jest.fn();
const prismaPg = jest.fn();

jest.mock('../../generated/prisma/client.js', () => ({
  PrismaClient: class {
    constructor(options: unknown) {
      prismaClient(options);
    }
  },
}));

jest.mock('@prisma/adapter-pg', () => ({
  PrismaPg: class {
    constructor(options: unknown) {
      prismaPg(options);
    }
  },
}));

import { PrismaService } from './prisma.service';

describe('PrismaService', () => {
  it('initializes Prisma with the configured PostgreSQL adapter', () => {
    process.env.DATABASE_URL = 'postgresql://user:password@localhost/database';

    new PrismaService();

    expect(prismaPg).toHaveBeenCalledWith({
      connectionString: process.env.DATABASE_URL,
    });
    expect(prismaClient).toHaveBeenCalledWith({
      adapter: expect.any(Object),
    });
  });
});
