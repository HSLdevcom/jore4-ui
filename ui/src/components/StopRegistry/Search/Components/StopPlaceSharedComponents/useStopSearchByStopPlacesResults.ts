import { useMemo } from 'react';
import { PagingInfo } from '../../../../../types';
import { buildSearchStopsGqlQueryVariables } from '../../Common';
import { PgIdTypeOutput, SortingInfo, defaultFilters } from '../../Types';
import { useStopSearchResults } from '../../Utils/useStopSearchResults';

export function useStopSearchByStopPlacesResults(
  stopPlaceIds: ReadonlyArray<PgIdTypeOutput>,
  sortingInfo: SortingInfo,
  pagingInfo: PagingInfo,
) {
  const where = useMemo(
    () =>
      buildSearchStopsGqlQueryVariables({
        ...defaultFilters,
        stopPlaces: stopPlaceIds.slice(),
      }),
    [stopPlaceIds],
  );

  return useStopSearchResults({
    where,
    skip: stopPlaceIds.length === 0,
    sortingInfo,
    pagingInfo,
  });
}
