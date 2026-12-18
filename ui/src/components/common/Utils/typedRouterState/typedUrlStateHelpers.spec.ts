// Characterisation tests of the URL state helpers.
import { Priority } from '../../../../types/enums';
import { AllOptionEnum } from '../../../../utils';
import { zEnumArray, zEnumArrayWithAll } from '../../Forms/customZodSchemas';
import {
  SEPARATOR,
  parsePriorities,
  parseQuayNetexIdList,
  parseZodEnumArray,
  parseZodEnumArrayWithAllOption,
  serializeArray,
  serializeQuayNetexIdList,
  splitString,
} from './typedUrlStateHelpers';

enum TestEnum {
  A = 'a',
  B = 'b',
}

describe('splitString and serializeArray', () => {
  test('splitString of an empty string is an empty list', () => {
    expect(splitString('')).toEqual([]);
  });

  test('splitString splits on a comma', () => {
    expect(SEPARATOR).toBe(',');
    expect(splitString('a,b')).toEqual(['a', 'b']);
  });

  test('serializeArray joins with a comma', () => {
    expect(serializeArray(['a', 'b', 'c'])).toBe('a,b,c');
    expect(serializeArray([1, 2])).toBe('1,2');
  });
});

describe('parseZodEnumArray', () => {
  const parse = parseZodEnumArray(zEnumArray(TestEnum), (list) =>
    list.slice().reverse(),
  );

  test('passes the parsed list through the cleaner function', () => {
    expect(parse('a,b')).toEqual([TestEnum.B, TestEnum.A]);
  });

  test('throws for an unknown value', () => {
    expect(() => parse('a,c')).toThrow();
  });
});

describe('parseZodEnumArrayWithAllOption', () => {
  const parse = parseZodEnumArrayWithAllOption(zEnumArrayWithAll(TestEnum));

  test('returns a valid list without all as is', () => {
    expect(parse('a,b')).toEqual([TestEnum.A, TestEnum.B]);
  });

  test('returns [All] for the empty string', () => {
    expect(parse('')).toEqual([AllOptionEnum.All]);
  });

  test('returns [All] for a list that holds all', () => {
    expect(parse('a,all')).toEqual([AllOptionEnum.All]);
  });

  test('throws for an unknown value', () => {
    expect(() => parse('c')).toThrow();
  });
});

describe('parsePriorities', () => {
  test('returns the priorities for a valid list', () => {
    expect(parsePriorities('10,30')).toEqual([
      Priority.Standard,
      Priority.Draft,
    ]);
  });

  test('throws a TypeError for an unknown value', () => {
    expect(() => parsePriorities('10,99')).toThrow(TypeError);
  });
});

describe('serializeQuayNetexIdList and parseQuayNetexIdList', () => {
  const ids = ['HSL:Quay:1', 'HSL:Quay:abc'];

  test('serialize strips the prefix', () => {
    expect(serializeQuayNetexIdList(ids)).toBe('1,abc');
  });

  test('parse adds the prefix back', () => {
    expect(parseQuayNetexIdList('1,abc')).toEqual(ids);
  });

  test('are inverse for ids with the prefix', () => {
    expect(parseQuayNetexIdList(serializeQuayNetexIdList(ids))).toEqual(ids);
  });
});
