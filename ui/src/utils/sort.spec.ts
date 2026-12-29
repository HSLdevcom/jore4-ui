import { SortOrder } from '../types';
import { comparePrimitive, compareValues, getOrder } from './sort';

describe('compareValues', () => {
  it('places null values according to the requested null order', () => {
    const ascending: Array<number | null> = [null, 1];

    expect(
      ascending.toSorted((a, b) => compareValues(a, b, comparePrimitive)),
    ).toEqual([1, null]);
    expect(
      ascending.toSorted((a, b) =>
        compareValues(a, b, comparePrimitive, 'NullsLast'),
      ),
    ).toEqual([1, null]);
    expect(
      ascending.toSorted((a, b) =>
        compareValues(a, b, comparePrimitive, 'NullsFirst'),
      ),
    ).toEqual([null, 1]);

    const reversed: Array<number | null> = [1, null];

    expect(
      reversed.toSorted((a, b) => compareValues(a, b, comparePrimitive)),
    ).toEqual([1, null]);
    expect(
      reversed.toSorted((a, b) =>
        compareValues(a, b, comparePrimitive, 'NullsFirst'),
      ),
    ).toEqual([null, 1]);

    const descending = getOrder<number | null>(SortOrder.DESCENDING);

    expect(
      ascending.toSorted(
        descending((a, b) => compareValues(a, b, comparePrimitive)),
      ),
    ).toEqual([null, 1]);
    expect(compareValues<number | null>(null, null, comparePrimitive)).toBe(0);
  });
});
