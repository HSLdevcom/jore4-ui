import { PagingInfo } from '../../../../types';
import { buildSearchStopsGqlQueryVariables } from '../Common';
import {
  SortingInfo,
  StopSearchFiltersOutput,
  hasMeaningfulFilters,
} from '../Types';
import { useStopSearchResults } from '../Utils/useStopSearchResults';

export function useStopSearchByStopResults(
  filters: StopSearchFiltersOutput,
  sortingInfo: SortingInfo,
  pagingInfo: PagingInfo,
) {
  return useStopSearchResults({
    where: buildSearchStopsGqlQueryVariables(filters),
    skip: !hasMeaningfulFilters(filters),
    sortingInfo,
    pagingInfo,
  });
}
