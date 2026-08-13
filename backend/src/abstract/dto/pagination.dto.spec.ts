import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { PaginationDto } from './pagination.dto';

describe('PaginationDto', () => {
  it('provides defaults', async () => {
    const dto = plainToInstance(PaginationDto, {});

    expect(dto).toEqual({ page: 1, limit: 20 });
    await expect(validate(dto)).resolves.toEqual([]);
  });

  it('transforms valid query strings to numbers', async () => {
    const dto = plainToInstance(PaginationDto, { page: '2', limit: '100' });

    expect(dto).toEqual({ page: 2, limit: 100 });
    await expect(validate(dto)).resolves.toEqual([]);
  });

  it.each([
    ['page below one', { page: '0', limit: '20' }],
    ['limit above one hundred', { page: '1', limit: '101' }],
    ['non-integer page', { page: '1.5', limit: '20' }],
  ])('rejects %s', async (_description, value) => {
    const dto = plainToInstance(PaginationDto, value);

    expect(await validate(dto)).not.toHaveLength(0);
  });
});
