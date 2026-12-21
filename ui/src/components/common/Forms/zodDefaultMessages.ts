import { z } from 'zod';
import { REQUIRED_FIELD_ERROR_MESSAGE } from '../../../utils/REQUIRED_FIELD_ERROR_MESSAGE';

/**
 * Default validation messages of zod, fixed to one wording.
 *
 * This module is loaded for its side effect only: it sets the global error
 * map of zod once, when the module is loaded. Import it before any schema is
 * parsed, as the app entry point and the test setup do:
 *
 * ```ts
 * import '../components/common/Forms/zodDefaultMessages';
 * ```
 *
 * The map gives a message only for the issues listed below. For every other
 * issue it gives nothing, and zod uses its own default message.
 *
 * - A value that is `undefined` where the schema does not accept it
 *   (`invalid_type`, or `invalid_value` of an enum):
 *   `REQUIRED_FIELD_ERROR_MESSAGE`, whatever the type of the schema.
 * - `too_small` and `too_big` of strings, numbers and arrays, in their
 *   inclusive, exclusive and "exactly" forms, for example
 *   `String must contain at least 1 character(s)`,
 *   `Number must be greater than or equal to 0` and
 *   `Array must contain at least 1 element(s)`.
 * - `invalid_format` of strings: `Invalid email`, `Invalid url`,
 *   `Invalid uuid` for a guid validator, and `Invalid` for a regular
 *   expression.
 *
 * A message given in a schema (`.min(1, 'Required')`, a translation key, the
 * message of a custom issue) is not affected: zod prefers it to the global
 * map.
 *
 * Why the wording is fixed: these texts are not only shown to users.
 * `ValidationErrorList` recognises some of them by their exact text
 * (`REQUIRED_FIELD_ERROR_MESSAGE`, `Invalid email`, the
 * `String must contain at …` prefixes) or looks them up as translation keys
 * (`Invalid url`), and shows the rest as they are. If zod words its defaults
 * differently, the texts on screen change with it, so the wording is kept
 * here, in one place, independent of the zod version.
 *
 * The error map is global to the page, and in tests to each Jest worker.
 * Nothing else in the application sets it.
 *
 * The wording is taken from the English locale of zod 3
 * (`zod/v3/locales/en.js` of zod 3.25.76, https://github.com/colinhacks/zod,
 * MIT licence, Copyright (c) Colin McDonnell).
 */
type TooSmallIssue = Extract<z.core.$ZodRawIssue, { code: 'too_small' }>;
type TooBigIssue = Extract<z.core.$ZodRawIssue, { code: 'too_big' }>;

function pick(
  issue: { readonly exact?: boolean; readonly inclusive?: boolean },
  exact: string,
  inclusive: string,
  exclusive: string,
): string {
  if (issue.exact) {
    return exact;
  }
  return issue.inclusive ? inclusive : exclusive;
}

function tooSmallMessage(issue: TooSmallIssue): string | undefined {
  const { minimum, origin } = issue;
  switch (origin) {
    case 'string':
      return `String must contain ${pick(issue, 'exactly', 'at least', 'over')} ${minimum} character(s)`;
    case 'number':
    case 'int':
      return `Number must be ${pick(issue, 'exactly equal to ', 'greater than or equal to ', 'greater than ')}${minimum}`;
    case 'array':
      return `Array must contain ${pick(issue, 'exactly', 'at least', 'more than')} ${minimum} element(s)`;
    default:
      return undefined;
  }
}

function tooBigMessage(issue: TooBigIssue): string | undefined {
  const { maximum, origin } = issue;
  switch (origin) {
    case 'string':
      return `String must contain ${pick(issue, 'exactly', 'at most', 'under')} ${maximum} character(s)`;
    case 'number':
    case 'int':
      return `Number must be ${pick(issue, 'exactly', 'less than or equal to', 'less than')} ${maximum}`;
    case 'array':
      return `Array must contain ${pick(issue, 'exactly', 'at most', 'less than')} ${maximum} element(s)`;
    default:
      return undefined;
  }
}

const formatMessages: Readonly<Record<string, string>> = {
  email: 'Invalid email',
  url: 'Invalid url',
  guid: 'Invalid uuid',
  regex: 'Invalid',
};

const defaultMessages: z.core.$ZodErrorMap = (issue) => {
  switch (issue.code) {
    case 'invalid_type':
    case 'invalid_value':
      return issue.input === undefined
        ? REQUIRED_FIELD_ERROR_MESSAGE
        : undefined;
    case 'too_small':
      return tooSmallMessage(issue);
    case 'too_big':
      return tooBigMessage(issue);
    case 'invalid_format':
      return formatMessages[issue.format];
    default:
      return undefined;
  }
};

z.config({ customError: defaultMessages });
