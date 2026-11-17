/* eslint-disable max-classes-per-file */

class RequiredValueError extends Error {
  constructor(value: unknown, options?: ErrorOptions) {
    super(`Expected non nullable value but it was: ${String(value)}`, options);
  }
}

class RequiredFieldError<
  From extends object,
  Field extends keyof From,
> extends Error {
  readonly from: From;

  readonly field: Field;

  constructor(from: From, field: Field, options?: ErrorOptions) {
    super(
      `Expected non nullable value in field '${String(field)}' but it was: ${String(from[field])}`,
      options,
    );
    this.from = from;
    this.field = field;
  }
}

export function requireValue<T>(
  nullable: T | undefined | null,
): Exclude<T, undefined | null> {
  if (nullable === undefined || nullable === null) {
    throw new RequiredValueError(nullable);
  }

  return nullable as Exclude<T, undefined | null>;
}

export function requireField<From extends object, Field extends keyof From>(
  from: From,
  field: Field,
): Exclude<From[Field], undefined | null> {
  const value = from[field];
  if (value === undefined || value === null) {
    throw new RequiredFieldError(from, field);
  }

  return value as Exclude<From[Field], undefined | null>;
}
