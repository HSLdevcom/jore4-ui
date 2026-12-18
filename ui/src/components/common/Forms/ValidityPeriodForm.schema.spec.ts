// Characterisation tests of validityPeriodFormSchema with refineValidityPeriodSchema.
import {
  refineValidityPeriodSchema,
  validityPeriodFormSchema,
} from './ValidityPeriodForm.schema';

const schema = validityPeriodFormSchema.superRefine(refineValidityPeriodSchema);

type Issue = { path: Array<string | number>; message: string };

function issuesOf(value: unknown): Array<Issue> {
  const result = schema.safeParse(value);
  return result.success
    ? []
    : result.error.issues.map(({ path, message }) => ({ path, message }));
}

describe('validityPeriodFormSchema with refineValidityPeriodSchema', () => {
  test('accepts a start date with indefinite true', () => {
    expect(
      schema.safeParse({ validityStart: '2026-01-31', indefinite: true })
        .success,
    ).toBe(true);
  });

  test('accepts a later end date with indefinite false', () => {
    expect(
      schema.safeParse({
        validityStart: '2026-01-31',
        validityEnd: '2026-02-01',
        indefinite: false,
      }).success,
    ).toBe(true);
  });

  test('accepts an equal end date with indefinite false', () => {
    expect(
      schema.safeParse({
        validityStart: '2026-01-31',
        validityEnd: '2026-01-31',
        indefinite: false,
      }).success,
    ).toBe(true);
  });

  test('reports Required for an empty validityStart', () => {
    expect(issuesOf({ validityStart: '', indefinite: true })).toContainEqual({
      path: ['validityStart'],
      message: 'Required',
    });
  });

  test('reports invalidValidityStartDate for a start date out of pattern', () => {
    expect(
      issuesOf({ validityStart: '3000-01-01', indefinite: true }),
    ).toContainEqual({
      path: ['validityStart'],
      message: 'invalidValidityStartDate',
    });
  });

  test('reports validityEndNotDefined when not indefinite and no end date', () => {
    expect(
      issuesOf({ validityStart: '2026-01-31', indefinite: false }),
    ).toContainEqual({
      path: ['validityEnd'],
      message: 'validityEndNotDefined',
    });
  });

  test('reports invalidValidityEndDate for an end date out of pattern', () => {
    expect(
      issuesOf({
        validityStart: '2026-01-31',
        validityEnd: '3000-01-01',
        indefinite: false,
      }),
    ).toContainEqual({
      path: ['validityEnd'],
      message: 'invalidValidityEndDate',
    });
  });

  test('reports validityEndDateBeforeStartDate for an end before the start', () => {
    expect(
      issuesOf({
        validityStart: '2026-01-31',
        validityEnd: '2026-01-30',
        indefinite: false,
      }),
    ).toContainEqual({
      path: ['validityEnd'],
      message: 'validityEndDateBeforeStartDate',
    });
  });

  test('accepts an end before the start when indefinite is true', () => {
    expect(
      schema.safeParse({
        validityStart: '2026-01-31',
        validityEnd: '2026-01-30',
        indefinite: true,
      }).success,
    ).toBe(true);
  });
});
