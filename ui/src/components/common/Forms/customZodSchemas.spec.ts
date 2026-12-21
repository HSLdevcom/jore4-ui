// Characterisation tests of the shared zod helpers.
import { z } from 'zod';
import { Priority } from '../../../types/enums';
import { AllOptionEnum, NullOptionEnum } from '../../../utils';
import { stopVersionSchema } from '../../StopRegistry/Stops/StopDetails/StopVersion/Types/StopVersionFormState';
import {
  createNullableEnum,
  localizedStringRequired,
  nullableBoolean,
  nullableNumber,
  nullablePositiveNumber,
  requiredDate,
  requiredInterval,
  requiredNumber,
  requiredString,
  requiredUuid,
  zEnumArray,
  zEnumArrayWithAll,
} from './customZodSchemas';

enum TestEnum {
  A = 'a',
  B = 'b',
}

function messages(schema: z.ZodTypeAny, value: unknown): Array<string> {
  const result = schema.safeParse(value);
  return result.success ? [] : result.error.issues.map((i) => i.message);
}

function paths(schema: z.ZodTypeAny, value: unknown) {
  const result = schema.safeParse(value);
  return result.success ? [] : result.error.issues.map((i) => i.path);
}

describe('requiredString', () => {
  test('accepts a non-empty string', () => {
    expect(requiredString.safeParse('x').success).toBe(true);
  });

  test('rejects an empty string with Required', () => {
    expect(messages(requiredString, '')).toEqual(['Required']);
  });
});

describe('requiredNumber', () => {
  test('accepts a number', () => {
    expect(requiredNumber.safeParse(5).success).toBe(true);
  });

  test('rejects NaN with Required', () => {
    expect(messages(requiredNumber, Number.NaN)).toContain('Required');
  });

  // The message for undefined is zod's own default, which happens to be the
  // same word. Zod 4 words its defaults differently.
  test('rejects undefined with Required', () => {
    expect(messages(requiredNumber, undefined)).toContain('Required');
  });
});

describe('requiredUuid', () => {
  test('accepts a UUID as produced by databases', () => {
    expect(
      requiredUuid.safeParse('3fa85f64-5717-4562-b3fc-2c963f66afa6').success,
    ).toBe(true);
  });

  test('accepts a UUID with non-RFC version and variant digits', () => {
    expect(
      requiredUuid.safeParse('00000000-0000-0000-0000-000000000001').success,
    ).toBe(true);
  });

  test('rejects a non-UUID string', () => {
    expect(requiredUuid.safeParse('abc').success).toBe(false);
  });

  test('rejects an empty string with Required among the issues', () => {
    expect(messages(requiredUuid, '')).toContain('Required');
  });
});

describe('requiredDate', () => {
  test('accepts an ISO date', () => {
    expect(requiredDate.safeParse('2026-01-31').success).toBe(true);
  });

  test('rejects an empty string', () => {
    const result = requiredDate.safeParse('');
    expect(result.success).toBe(false);
    expect(messages(requiredDate, '')).toContain('Required');
  });

  test('rejects a string without a date', () => {
    expect(requiredDate.safeParse('not a date').success).toBe(false);
  });
});

describe('requiredInterval', () => {
  test.each(['04:30', '4:30', '28:59'])('accepts %s', (value) => {
    expect(requiredInterval.safeParse(value).success).toBe(true);
  });

  test.each(['29:00', '12:60'])('rejects %s with invalidTime', (value) => {
    expect(messages(requiredInterval, value)).toEqual(['invalidTime']);
  });

  test('rejects an empty string with Required among the issues', () => {
    expect(messages(requiredInterval, '')).toContain('Required');
  });
});

describe('nullableNumber', () => {
  test('returns a number unchanged', () => {
    expect(nullableNumber.parse(12)).toBe(12);
  });

  test('maps NaN to null', () => {
    expect(nullableNumber.parse(Number.NaN)).toBeNull();
  });
});

describe('nullableBoolean', () => {
  test.each([true, 'true'])('maps %p to true', (value) => {
    expect(nullableBoolean.parse(value)).toBe(true);
  });

  test.each([false, 'false'])('maps %p to false', (value) => {
    expect(nullableBoolean.parse(value)).toBe(false);
  });

  test.each([undefined, '', 'x'])('maps %p to null', (value) => {
    expect(nullableBoolean.parse(value)).toBeNull();
  });
});

describe('createNullableEnum', () => {
  const schema = createNullableEnum<TestEnum>();

  test.each([NullOptionEnum.Null, '', undefined, null])(
    'maps %p to null',
    (value) => {
      expect(schema.parse(value)).toBeNull();
    },
  );

  test('returns another value unchanged', () => {
    expect(schema.parse(TestEnum.A)).toBe(TestEnum.A);
  });
});

describe('nullablePositiveNumber', () => {
  test.each([0, 7])('returns %p unchanged', (value) => {
    expect(nullablePositiveNumber.parse(value)).toBe(value);
  });

  test('maps NaN to null', () => {
    expect(nullablePositiveNumber.parse(Number.NaN)).toBeNull();
  });

  test('reports one too_small issue for a negative integer', () => {
    const result = nullablePositiveNumber.safeParse(-3);
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((i) => i.code)).toEqual(['too_small']);
  });
});

describe('localizedStringRequired', () => {
  test('accepts fi_FI and sv_FI without en_US', () => {
    expect(
      localizedStringRequired.safeParse({ fi_FI: 'a', sv_FI: 'b' }).success,
    ).toBe(true);
  });

  test('requires fi_FI', () => {
    expect(paths(localizedStringRequired, { fi_FI: '', sv_FI: 'b' })).toEqual([
      ['fi_FI'],
    ]);
  });

  test('requires sv_FI', () => {
    expect(paths(localizedStringRequired, { fi_FI: 'a' })).toEqual([['sv_FI']]);
  });
});

describe('zEnumArray', () => {
  const schema = zEnumArray(TestEnum);

  test('accepts a list of enum values', () => {
    expect(schema.safeParse([TestEnum.A, TestEnum.B]).success).toBe(true);
  });

  test('accepts the empty list', () => {
    expect(schema.safeParse([]).success).toBe(true);
  });

  test('rejects an unknown value', () => {
    expect(schema.safeParse(['c']).success).toBe(false);
  });
});

describe('zEnumArrayWithAll', () => {
  const schema = zEnumArrayWithAll(TestEnum);

  test('accepts enum values and the empty list', () => {
    expect(schema.safeParse([TestEnum.A]).success).toBe(true);
    expect(schema.safeParse([]).success).toBe(true);
  });

  test('accepts AllOptionEnum.All', () => {
    expect(schema.safeParse([AllOptionEnum.All]).success).toBe(true);
  });

  test('rejects an unknown value', () => {
    expect(schema.safeParse(['c']).success).toBe(false);
  });
});

describe('helpers used for a key that is absent from the input', () => {
  test('nullableNumber leaves the key out', () => {
    const result = z.object({ a: nullableNumber }).safeParse({});
    expect(result.success).toBe(true);
    expect(result.data).toEqual({});
    expect(result.data).not.toHaveProperty('a', expect.anything());
  });

  test('nullableBoolean gives null', () => {
    const result = z.object({ a: nullableBoolean }).safeParse({});
    expect(result.success).toBe(true);
    expect(result.data).toEqual({ a: null });
  });

  test('createNullableEnum gives null', () => {
    const result = z
      .object({ a: createNullableEnum<TestEnum>() })
      .safeParse({});
    expect(result.success).toBe(true);
    expect(result.data).toEqual({ a: null });
  });

  test('nullablePositiveNumber leaves the key out', () => {
    const result = z.object({ a: nullablePositiveNumber }).safeParse({});
    expect(result.success).toBe(true);
    expect(result.data).toEqual({});
    expect(result.data).not.toHaveProperty('a', expect.anything());
  });
});

describe('stopVersionSchema', () => {
  const validInput = {
    validityStart: '2026-01-31',
    indefinite: true,
    priority: Priority.Standard,
  };

  test('accepts valid input without validityRangeIsValidVirtualField', () => {
    expect(stopVersionSchema.safeParse(validInput).success).toBe(true);
  });

  test('accepts valid input with an undefined validityRangeIsValidVirtualField', () => {
    expect(
      stopVersionSchema.safeParse({
        ...validInput,
        validityRangeIsValidVirtualField: undefined,
      }).success,
    ).toBe(true);
  });
});
