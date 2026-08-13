import { validate } from 'class-validator';
import { CreateJobDto } from './create-job.dto';

describe('CreateJobDto', () => {
  it('accepts a non-empty array of urls', async () => {
    const dto = new CreateJobDto();
    dto.urls = ['https://example.com'];

    await expect(validate(dto)).resolves.toEqual([]);
  });

  it.each([
    ['an empty array', []],
    ['a non-array value', 'https://example.com'],
    ['an invalid url', ['not-a-url']],
  ])('rejects %s', async (_description, urls) => {
    const dto = new CreateJobDto();
    dto.urls = urls as string[];

    expect(await validate(dto)).not.toHaveLength(0);
  });
});
