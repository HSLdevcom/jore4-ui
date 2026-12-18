// Characterisation tests of ValidationErrorList in a real react-hook-form form (locale fi-FI).
import { zodResolver } from '@hookform/resolvers/zod';
import { FC } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { z } from 'zod';
import fiCommon from '../../../locales/fi-FI/common.json';
import { render, screen, waitFor } from '../../../utils/test-utils';
import {
  requiredInterval,
  requiredNumber,
  requiredString,
} from '../Forms/customZodSchemas';
import { ValidationErrorList } from './ValidationErrorList';

const fv = fiCommon.formValidation as Record<string, string>;

type Values = Record<string, unknown>;

const TestForm: FC<{
  readonly schema: z.ZodTypeAny;
  readonly values: Values;
  readonly onSubmit?: () => void;
}> = ({ schema, values, onSubmit = () => undefined }) => {
  const methods = useForm<Values>({
    defaultValues: values,
    resolver: zodResolver(schema),
  });

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)}>
        {Object.keys(values).map((field) => (
          <ValidationErrorList key={field} fieldPath={field} />
        ))}
        <button type="submit">submit</button>
      </form>
    </FormProvider>
  );
};

async function submitAndGetMessage(
  fieldShape: z.ZodTypeAny,
  value: unknown,
  refine?: (data: Values, ctx: z.RefinementCtx) => void,
) {
  const baseSchema = z.object({ field: fieldShape });
  const schema = refine ? baseSchema.superRefine(refine) : baseSchema;
  render(<TestForm schema={schema} values={{ field: value }} />);
  screen.getByText('submit').click();
  const testId = 'ValidationError::message::field';
  await waitFor(() => {
    expect(screen.queryByTestId(testId)).not.toBeNull();
  });
  return screen.getByTestId(testId).textContent;
}

describe('ValidationErrorList', () => {
  test('shows required for an empty requiredString', async () => {
    expect(await submitAndGetMessage(requiredString, '')).toBe(fv.required);
  });

  test('shows required for a NaN requiredNumber', async () => {
    expect(await submitAndGetMessage(requiredNumber, Number.NaN)).toBe(
      fv.required,
    );
  });

  test('shows tooSmall for z.string().min(n) without a message', async () => {
    expect(await submitAndGetMessage(z.string().min(3), 'a')).toBe(fv.tooSmall);
  });

  test('shows tooBig for z.string().max(n) without a message', async () => {
    expect(await submitAndGetMessage(z.string().max(1), 'abc')).toBe(fv.tooBig);
  });

  // Only the default messages of strings are recognised; for numbers the
  // text is zod's own English message.
  test('shows the zod default text for z.number().min(n)', async () => {
    expect(await submitAndGetMessage(z.number().min(5), 1)).toBe(
      'Number must be greater than or equal to 5',
    );
  });

  test('shows the zod default text for z.number().max(n)', async () => {
    expect(await submitAndGetMessage(z.number().max(5), 10)).toBe(
      'Number must be less than or equal to 5',
    );
  });

  test('shows the key text for .min(n, key)', async () => {
    expect(
      await submitAndGetMessage(z.string().min(3, 'nameValueTooLong'), 'a'),
    ).toBe(fv.nameValueTooLong);
  });

  test('shows the key text for .max(n, key)', async () => {
    expect(
      await submitAndGetMessage(z.string().max(1, 'nameValueTooLong'), 'abc'),
    ).toBe(fv.nameValueTooLong);
  });

  test('shows invalidEmail for z.string().email()', async () => {
    expect(await submitAndGetMessage(z.string().email(), 'nope')).toBe(
      fv.invalidEmail,
    );
  });

  test('shows the Invalid url text for z.string().url()', async () => {
    expect(await submitAndGetMessage(z.string().url(), 'nope')).toBe(
      fv['Invalid url'],
    );
  });

  test('shows invalidTime for requiredInterval with 25:99', async () => {
    expect(await submitAndGetMessage(requiredInterval, '25:99')).toBe(
      fv.invalidTime,
    );
  });

  test('shows the key text for a custom issue with a formValidation key', async () => {
    expect(
      await submitAndGetMessage(z.string(), 'x', (_data, ctx) => {
        ctx.addIssue({
          path: ['field'],
          message: 'invalidLineType',
          code: z.ZodIssueCode.custom,
        });
      }),
    ).toBe(fv.invalidLineType);
  });

  test('shows the message as given for a custom issue that is no key', async () => {
    expect(
      await submitAndGetMessage(z.string(), 'x', (_data, ctx) => {
        ctx.addIssue({
          path: ['field'],
          message: 'Some free text',
          code: z.ZodIssueCode.custom,
        });
      }),
    ).toBe('Some free text');
  });

  test('renders no message for a valid field', async () => {
    const onSubmit = jest.fn();
    render(
      <TestForm
        schema={z.object({ field: requiredString })}
        values={{ field: 'ok' }}
        onSubmit={onSubmit}
      />,
    );
    screen.getByText('submit').click();
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });
    expect(screen.queryByTestId('ValidationError::message::field')).toBeNull();
  });

  test('shows a message without a "<type>: " prefix for a failing field', async () => {
    const text = await submitAndGetMessage(z.string().min(3), 'a');
    expect(text).not.toMatch(/^[a-z_]+: /);
  });
});
