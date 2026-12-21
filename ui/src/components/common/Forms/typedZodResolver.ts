import { zodResolver } from '@hookform/resolvers/zod';
import { FieldValues, Resolver } from 'react-hook-form';
import { z } from 'zod';

/**
 * Any zod schema a form can be built on: its input and its output are both
 * objects of field values.
 */
export type FormSchema = z.ZodType<FieldValues, z.ZodTypeDef, FieldValues>;

/**
 * Temporary. `zodResolver` for a schema, declared with both the input and the
 * output type of the schema.
 *
 * The installed `@hookform/resolvers` declares the result of `zodResolver`
 * with the input type only, although the resolver returns the parsed output
 * of the schema. A form whose schema has different input and output types
 * (`.default(…)`, `.transform(…)`) therefore cannot name both types in
 * `useForm<Input, unknown, Output>` with `zodResolver`. This function gives
 * the resolver its true type; it validates exactly as `zodResolver(schema)`
 * does.
 *
 * It takes the schema only. The options of `zodResolver` are not passed on:
 * with `raw: true` the resolver returns the input values and the declared
 * output type would be wrong.
 *
 * Remove this function, and return its callers to `zodResolver`, once
 * `@hookform/resolvers` declares the input and output types itself.
 *
 * @param schema the form's object schema
 * @returns a resolver that takes the schema's input type and gives its
 *   output type
 */
export function typedZodResolver<S extends FormSchema>(
  schema: S,
): Resolver<z.input<S>, unknown, z.output<S>> {
  return zodResolver(schema) as Resolver<z.input<S>, unknown, z.output<S>>;
}
