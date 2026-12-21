import { z } from 'zod';

/**
 * Any zod schema whose input and output are both objects: `z.object(…)`,
 * merged objects, and either of those wrapped in `refine` / `superRefine`.
 */
export type ObjectSchema = z.ZodType<
  Record<string, unknown>,
  z.ZodTypeDef,
  Record<string, unknown>
>;

// Keys of T whose type does not accept `undefined`.
type RequiredKeys<T> = {
  [K in keyof T]-?: undefined extends T[K] ? never : K;
}[keyof T];

/**
 * The values a caller has to give for a schema: every key whose input type
 * does not accept `undefined` is mandatory, any other key of the schema may
 * be given.
 */
export type RequiredValues<S extends ObjectSchema> = Pick<
  z.input<S>,
  RequiredKeys<z.input<S>>
> &
  Partial<z.input<S>>;

function readTopLevelKeys(schema: unknown): ReadonlyArray<string> | null {
  if (typeof schema !== 'object' || schema === null) {
    return null;
  }

  if ('shape' in schema) {
    const { shape } = schema;
    if (typeof shape === 'object' && shape !== null) {
      return Object.keys(shape);
    }
  }

  // A refined schema (`refine` / `superRefine`) wraps its source schema.
  if ('innerType' in schema && typeof schema.innerType === 'function') {
    const inner: unknown = schema.innerType();
    return readTopLevelKeys(inner);
  }

  return null;
}

/**
 * Builds the default values of a form from its schema.
 *
 * The result holds every top-level key of the schema. Keys found in `values`
 * get the given value, all other keys are explicitly `undefined`. Nested
 * objects and arrays are single keys: the helper does not descend into them.
 *
 * @param schema the form's object schema, plain, merged or refined
 * @param values values for the required keys, and optionally for others
 * @returns default values typed as the schema's input type
 * @throws if the top-level keys of the schema cannot be read
 */
export function buildFormDefaultValues<S extends ObjectSchema>(
  schema: S,
  values: RequiredValues<S>,
): z.input<S> {
  const keys = readTopLevelKeys(schema);
  if (!keys) {
    throw new Error(
      'buildFormDefaultValues: the top-level keys of the schema cannot be read',
    );
  }

  const allKeysUndefined = Object.fromEntries(
    keys.map((key) => [key, undefined]),
  );

  return { ...allKeysUndefined, ...values };
}
