import { FC, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { twMerge } from 'tailwind-merge';
import { areEqual } from '../../../../../utils';
import { Visible } from '../../../../common/LayoutComponents';
import { LoadingWrapper } from '../../../../common/Loaders';
import { Pagination } from '../../../../common/Pagination';
import {
  BatchUpdateSelection,
  ResultSelection,
  useResultSelection,
} from '../../../../common/Search/ResultSelection';
import {
  RouteSearchFilters,
  RouteSearchResult,
  SortRoutesBy,
  SortingInfo,
  defaultFilters,
} from '../Types';
import { useRouteSearchResults, useRouteSearchRouterState } from '../Utils';
import { CountAndSortingRow } from './CountAndSortingRow';
import { LoadingRoutesErrorRow } from './LoadingRoutesErrorRow';
import { RouteSearchResultsGroupedByLine } from './RouteSearchResultsGroupedByLine/RouteSearchResultsGroupedByLine';
import { RouteSearchResultsUngrouped } from './RouteSearchResultsUngrouped';

const testIds = {
  loadingSearchResults: 'RouteSearch::LoadingSearchResults',
};

const groupIfSortedBy = [SortRoutesBy.LABEL, SortRoutesBy.NAME];

type ResultListImplProps = {
  readonly className?: string;
  readonly filters: RouteSearchFilters;
  readonly onBatchUpdateSelection: BatchUpdateSelection;
  readonly onToggleSelection: (id: string) => void;
  readonly resultSelection: ResultSelection;
  readonly results: ReadonlyArray<RouteSearchResult>;
  readonly sortingInfo: SortingInfo;
};

const ResultListImpl: FC<ResultListImplProps> = ({
  sortingInfo,
  ...listProps
}) => {
  if (groupIfSortedBy.includes(sortingInfo.sortBy)) {
    return <RouteSearchResultsGroupedByLine {...listProps} />;
  }

  return <RouteSearchResultsUngrouped {...listProps} />;
};

type RouteSearchResultsProps = {
  readonly className?: string;
};

export const RouteSearchResults: FC<RouteSearchResultsProps> = ({
  className,
}) => {
  const { t } = useTranslation();

  const {
    state: { sortingInfo, filters, pagingInfo },
    historyState: { resultSelection },
    setHistoryState,
    setPagingInfo,
    setSortingInfo,
  } = useRouteSearchRouterState();

  const hasActiveFilters = !areEqual(defaultFilters, filters);
  const { routes, resultCount, loading, error, refetch } =
    useRouteSearchResults({
      filters,
      sortingInfo,
      pagingInfo,
      skip: !hasActiveFilters,
    });

  const { onToggleSelection, onToggleSelectAll, onBatchUpdateSelection } =
    useResultSelection({
      resultCount,
      stopIds: useMemo(() => routes.map((route) => route.id), [routes]),
      setHistoryState,
    });

  return (
    <LoadingWrapper
      className="flex justify-center"
      loadingText={t(($) => $.search.searching)}
      loading={resultCount === 0 ? loading : false}
      testId={testIds.loadingSearchResults}
    >
      <CountAndSortingRow
        className="mb-6"
        sortingInfo={sortingInfo}
        setSortingInfo={setSortingInfo}
        resultSelection={resultSelection}
        filters={filters}
        resultCount={resultCount}
        allSelected={resultSelection.selectionState === 'ALL_SELECTED'}
        onToggleSelectAll={onToggleSelectAll}
      />
      <div className={twMerge('@container flex w-full flex-col', className)}>
        {!loading && error ? (
          <LoadingRoutesErrorRow error={error} refetch={refetch} />
        ) : (
          <ResultListImpl
            className="h-1 w-full border-r"
            sortingInfo={sortingInfo}
            filters={filters}
            onBatchUpdateSelection={onBatchUpdateSelection}
            onToggleSelection={onToggleSelection}
            resultSelection={resultSelection}
            results={routes}
          />
        )}
      </div>

      <Visible visible={resultCount > 0}>
        <div className="grid grid-cols-4">
          <Pagination
            className="col-span-2 col-start-2 pt-4"
            pagingInfo={pagingInfo}
            setPagingInfo={setPagingInfo}
            totalItemsCount={resultCount}
          />
        </div>
      </Visible>
    </LoadingWrapper>
  );
};
