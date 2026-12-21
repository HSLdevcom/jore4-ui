import { zodResolver } from '@hookform/resolvers/zod';
import { Resolver } from 'react-hook-form';
import { z } from 'zod';
import { typedZodResolver } from './typedZodResolver';

const schema = z.object({
  name: z.string().min(1),
  count: z.number().default(5),
  label: z.string().transform((value) => value.toUpperCase()),
});

type Input = z.input<typeof schema>;
type Output = z.output<typeof schema>;

const options = { fields: {}, shouldUseNativeValidation: false };

describe('typedZodResolver', () => {
  it('gives the parsed output for valid input', async () => {
    const resolver = typedZodResolver(schema);

    const result = await resolver(
      { name: 'Alpha', label: 'abc' },
      undefined,
      options,
    );

    expect(result.errors).toEqual({});
    expect(result.values).toEqual({ name: 'Alpha', count: 5, label: 'ABC' });
  });

  it('keeps a given value instead of the default', async () => {
    const resolver = typedZodResolver(schema);

    const result = await resolver(
      { name: 'Alpha', count: 9, label: 'abc' },
      undefined,
      options,
    );

    expect(result.errors).toEqual({});
    expect(result.values).toEqual({ name: 'Alpha', count: 9, label: 'ABC' });
  });

  it('gives empty values and an error under the failing field name', async () => {
    const resolver = typedZodResolver(schema);

    const result = await resolver(
      { name: '', label: 'abc' },
      undefined,
      options,
    );

    expect(result.values).toEqual({});
    expect(Object.keys(result.errors)).toEqual(['name']);
  });

  it('gives the same result as zodResolver for valid input', async () => {
    const values = { name: 'Alpha', label: 'abc' };

    const typed = await typedZodResolver(schema)(values, undefined, options);
    const plain = await zodResolver(schema)(values, undefined, options);

    expect(typed).toEqual(plain);
  });

  it('gives the same result as zodResolver for invalid input', async () => {
    const values = { name: '', label: 'abc' };

    const typed = await typedZodResolver(schema)(values, undefined, options);
    const plain = await zodResolver(schema)(values, undefined, options);

    expect(typed).toEqual(plain);
  });

  it('is typed with the input and output types of the schema', () => {
    const check = (): Resolver<Input, unknown, Output> =>
      typedZodResolver(schema);

    expect(check).toBeInstanceOf(Function);
  });

  it('does not accept a schema that is not an object schema', () => {
    // @ts-expect-error a string schema is not a form schema
    const call = () => typedZodResolver(z.string());

    expect(call).toBeInstanceOf(Function);
  });
});
