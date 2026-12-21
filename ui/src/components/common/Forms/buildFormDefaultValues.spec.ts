import { z } from 'zod';
import { NullOptionEnum } from '../../../utils';
import { buildFormDefaultValues } from './buildFormDefaultValues';
import {
  createNullableEnum,
  localizedStringRequired,
  nullableBoolean,
  nullableNumber,
  nullablePositiveNumber,
  requiredNumber,
  requiredString,
} from './customZodSchemas';

enum Color {
  Red = 'red',
  Blue = 'blue',
}

const plainSchema = z.object({
  name: requiredString,
  count: requiredNumber,
  note: z.string().optional(),
  limit: z.number().optional(),
});

const mergedSchema = plainSchema.merge(
  z.object({
    title: requiredString,
    comment: z.string().optional(),
  }),
);

const refinedSchema = plainSchema.superRefine((value, ctx) => {
  if (value.count < 0) {
    ctx.addIssue({
      code: 'custom',
      path: ['count'],
      message: 'negative',
    });
  }
});

const twiceRefinedSchema = mergedSchema
  .superRefine((value, ctx) => {
    if (value.count < 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['count'],
        message: 'negative',
      });
    }
  })
  .superRefine((value, ctx) => {
    if (value.name === value.title) {
      ctx.addIssue({
        code: 'custom',
        path: ['title'],
        message: 'same',
      });
    }
  });

const customFieldsSchema = z.object({
  label: requiredString,
  amount: nullableNumber,
  flag: nullableBoolean,
  color: createNullableEnum<Color>(),
  size: nullablePositiveNumber,
  nothing: z.void(),
});

const nestedSchema = z.object({
  name: requiredString,
  localized: localizedStringRequired,
  details: z.object({ street: requiredString, floor: z.number().optional() }),
  maybeDetails: z.object({ street: z.string() }).optional(),
  rows: z.array(z.object({ id: z.string() })),
});

describe('buildFormDefaultValues', () => {
  describe('plain object schema', () => {
    it('contains every key of the schema', () => {
      const result = buildFormDefaultValues(plainSchema, {
        name: 'Alpha',
        count: 3,
      });

      expect(Object.keys(result).sort()).toEqual(
        Object.keys(plainSchema.shape).sort(),
      );
    });

    it('sets the optional keys to undefined and keeps the given values', () => {
      const result = buildFormDefaultValues(plainSchema, {
        name: 'Alpha',
        count: 3,
      });

      expect(result.name).toBe('Alpha');
      expect(result.count).toBe(3);
      expect('note' in result).toBe(true);
      expect(result.note).toBeUndefined();
      expect('limit' in result).toBe(true);
      expect(result.limit).toBeUndefined();
    });

    it('keeps a value given for an optional key', () => {
      const result = buildFormDefaultValues(plainSchema, {
        name: 'Alpha',
        count: 3,
        note: 'Some note',
        limit: 0,
      });

      expect(result.note).toBe('Some note');
      expect(result.limit).toBe(0);
    });

    it('keeps falsy given values', () => {
      const result = buildFormDefaultValues(plainSchema, {
        name: '',
        count: 0,
        note: '',
      });

      expect(result.name).toBe('');
      expect(result.count).toBe(0);
      expect(result.note).toBe('');
    });

    it('does not change the given values object', () => {
      const values = { name: 'Alpha', count: 3 };

      buildFormDefaultValues(plainSchema, values);

      expect(values).toEqual({ name: 'Alpha', count: 3 });
    });

    it('passes the schema it was built from when the values are valid', () => {
      const result = buildFormDefaultValues(plainSchema, {
        name: 'Alpha',
        count: 3,
      });

      expect(plainSchema.safeParse(result).success).toBe(true);
    });
  });

  describe('merged object schema', () => {
    it('contains the keys of both merged schemas', () => {
      const result = buildFormDefaultValues(mergedSchema, {
        name: 'Alpha',
        count: 3,
        title: 'Beta',
      });

      expect(Object.keys(result).sort()).toEqual(
        Object.keys(mergedSchema.shape).sort(),
      );
      expect(result.comment).toBeUndefined();
      expect(result.note).toBeUndefined();
    });

    it('keeps values given for optional keys', () => {
      const result = buildFormDefaultValues(mergedSchema, {
        name: 'Alpha',
        count: 3,
        title: 'Beta',
        comment: 'Hello',
      });

      expect(result.comment).toBe('Hello');
      expect(result.title).toBe('Beta');
    });

    it('passes the schema it was built from when the values are valid', () => {
      const result = buildFormDefaultValues(mergedSchema, {
        name: 'Alpha',
        count: 3,
        title: 'Beta',
      });

      expect(mergedSchema.safeParse(result).success).toBe(true);
    });
  });

  describe('schema wrapped in superRefine', () => {
    it('contains every key of the wrapped schema', () => {
      const result = buildFormDefaultValues(refinedSchema, {
        name: 'Alpha',
        count: 3,
      });

      expect(Object.keys(result).sort()).toEqual(
        Object.keys(plainSchema.shape).sort(),
      );
      expect(result.note).toBeUndefined();
    });

    it('keeps values given for optional keys', () => {
      const result = buildFormDefaultValues(refinedSchema, {
        name: 'Alpha',
        count: 3,
        note: 'Some note',
      });

      expect(result.note).toBe('Some note');
    });

    it('passes the schema it was built from when the values are valid', () => {
      const result = buildFormDefaultValues(refinedSchema, {
        name: 'Alpha',
        count: 3,
      });

      expect(refinedSchema.safeParse(result).success).toBe(true);
    });
  });

  describe('merged schema wrapped in superRefine twice', () => {
    it('contains every key of the merged schema', () => {
      const result = buildFormDefaultValues(twiceRefinedSchema, {
        name: 'Alpha',
        count: 3,
        title: 'Beta',
      });

      expect(Object.keys(result).sort()).toEqual(
        Object.keys(mergedSchema.shape).sort(),
      );
      expect(result.comment).toBeUndefined();
      expect(result.limit).toBeUndefined();
    });

    it('keeps given values and passes the schema', () => {
      const result = buildFormDefaultValues(twiceRefinedSchema, {
        name: 'Alpha',
        count: 3,
        title: 'Beta',
        comment: 'Hello',
      });

      expect(result.comment).toBe('Hello');
      expect(twiceRefinedSchema.safeParse(result).success).toBe(true);
    });
  });

  describe('keys of the shared custom schemas', () => {
    it('does not require the nullable and void keys and returns them as undefined', () => {
      const result = buildFormDefaultValues(customFieldsSchema, {
        label: 'Alpha',
      });

      expect(Object.keys(result).sort()).toEqual(
        Object.keys(customFieldsSchema.shape).sort(),
      );
      expect(result.label).toBe('Alpha');
      expect(result.amount).toBeUndefined();
      expect(result.flag).toBeUndefined();
      expect(result.color).toBeUndefined();
      expect(result.size).toBeUndefined();
      expect(result.nothing).toBeUndefined();
    });

    it('keeps values given for the nullable keys', () => {
      const result = buildFormDefaultValues(customFieldsSchema, {
        label: 'Alpha',
        amount: 5,
        flag: false,
        color: Color.Blue,
        size: 2,
      });

      expect(result.amount).toBe(5);
      expect(result.flag).toBe(false);
      expect(result.color).toBe(Color.Blue);
      expect(result.size).toBe(2);
    });

    it('accepts the null option value of a nullable enum', () => {
      const result = buildFormDefaultValues(customFieldsSchema, {
        label: 'Alpha',
        color: NullOptionEnum.Null,
      });

      expect(result.color).toBe(NullOptionEnum.Null);
    });

    it('requires a localizedStringRequired key as a whole', () => {
      const result = buildFormDefaultValues(nestedSchema, {
        name: 'Alpha',
        localized: { fi_FI: 'a', sv_FI: 'b' },
        details: { street: 'Main street' },
        rows: [],
      });

      expect(result.localized).toEqual({ fi_FI: 'a', sv_FI: 'b' });
    });
  });

  describe('nested values', () => {
    it('returns nested objects and arrays as given, without descending', () => {
      const details = { street: 'Main street' };
      const rows = [{ id: 'row-1' }];

      const result = buildFormDefaultValues(nestedSchema, {
        name: 'Alpha',
        localized: { fi_FI: 'a', sv_FI: 'b' },
        details,
        rows,
      });

      expect(result.details).toBe(details);
      expect(result.rows).toBe(rows);
      expect(result.details).toEqual({ street: 'Main street' });
      expect(Object.keys(result.details)).toEqual(['street']);
    });

    it('sets an optional nested object to undefined and has no nested keys', () => {
      const result = buildFormDefaultValues(nestedSchema, {
        name: 'Alpha',
        localized: { fi_FI: 'a', sv_FI: 'b' },
        details: { street: 'Main street' },
        rows: [],
      });

      expect(Object.keys(result).sort()).toEqual(
        Object.keys(nestedSchema.shape).sort(),
      );
      expect(result.maybeDetails).toBeUndefined();
    });
  });

  describe('invalid usage', () => {
    it('throws for a schema that is not an object schema', () => {
      expect(() =>
        // @ts-expect-error a string schema is not an object schema
        buildFormDefaultValues(z.string(), {}),
      ).toThrow();
    });

    it('throws for an array schema', () => {
      expect(() =>
        // @ts-expect-error an array schema is not an object schema
        buildFormDefaultValues(z.array(z.string()), {}),
      ).toThrow();
    });
  });

  describe('types', () => {
    it('returns a value assignable to the input type of the schema', () => {
      const plain: z.input<typeof plainSchema> = buildFormDefaultValues(
        plainSchema,
        { name: 'Alpha', count: 3 },
      );
      const merged: z.input<typeof mergedSchema> = buildFormDefaultValues(
        mergedSchema,
        { name: 'Alpha', count: 3, title: 'Beta' },
      );
      const refined: z.input<typeof twiceRefinedSchema> =
        buildFormDefaultValues(twiceRefinedSchema, {
          name: 'Alpha',
          count: 3,
          title: 'Beta',
        });

      expect(plain.name).toBe('Alpha');
      expect(merged.title).toBe('Beta');
      expect(refined.count).toBe(3);
    });

    it('rejects a missing requiredString key at compile time', () => {
      expect(() =>
        // @ts-expect-error the required key `name` is missing
        buildFormDefaultValues(plainSchema, { count: 3 }),
      ).not.toThrow();
    });

    it('rejects a missing requiredNumber key at compile time', () => {
      expect(() =>
        // @ts-expect-error the required key `count` is missing
        buildFormDefaultValues(plainSchema, { name: 'Alpha' }),
      ).not.toThrow();
    });

    it('rejects a missing localizedStringRequired key at compile time', () => {
      expect(() =>
        // @ts-expect-error the required key `localized` is missing
        buildFormDefaultValues(nestedSchema, {
          name: 'Alpha',
          details: { street: 'Main street' },
          rows: [],
        }),
      ).not.toThrow();
    });

    it('rejects a key that is not in the schema at compile time', () => {
      expect(() =>
        buildFormDefaultValues(plainSchema, {
          name: 'Alpha',
          count: 3,
          // @ts-expect-error `unknownKey` is not a key of the schema
          unknownKey: true,
        }),
      ).not.toThrow();
    });
  });
});
