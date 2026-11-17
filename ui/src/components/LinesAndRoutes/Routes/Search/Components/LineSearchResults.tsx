import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { twMerge } from 'tailwind-merge';
import { Visible } from '../../../../common/LayoutComponents';
import { LoadingWrapper } from '../../../../common/Loaders';
import { Pagination } from '../../../../common/Pagination';
import { hasMeaningfulFilters } from '../Types';
import { useLineSearchResults, useRouteSearchRouterState } from '../Utils';
import { LineCountAndSortingRow } from './LineCountAndSortingRow';
import { LoadingRoutesErrorRow } from './LoadingRoutesErrorRow';
import { RouteSearchLineRow } from './RouteSearchResultsGroupedByLine';

const testIds = {
  loadingSearchResults: 'RouteSearch::LoadingSearchResults',
  results: 'RouteSearch::Results::LineSearchResults',
};

type LineSearchResultsProps = {
  readonly className?: string;
};

export const LineSearchResults: FC<LineSearchResultsProps> = ({
  className,
}) => {
  const { t } = useTranslation();

  const {
    state: { sortingInfo, filters, pagingInfo },
    setPagingInfo,
    setSortingInfo,
  } = useRouteSearchRouterState();

  const hasActiveFilters = hasMeaningfulFilters(filters);
  const { lines, resultCount, loading, error, refetch } = useLineSearchResults({
    filters,
    sortingInfo,
    pagingInfo,
    skip: !hasActiveFilters,
  });

  return (
    <LoadingWrapper
      className="flex justify-center"
      loadingText={t(($) => $.search.searching)}
      loading={resultCount === 0 ? loading : false}
      testId={testIds.loadingSearchResults}
    >
      <LineCountAndSortingRow
        className="mb-6"
        sortingInfo={sortingInfo}
        setSortingInfo={setSortingInfo}
        resultCount={resultCount}
      />

      <div className={twMerge('@container flex w-full flex-col', className)}>
        {!loading && error ? (
          <LoadingRoutesErrorRow error={error} refetch={refetch} />
        ) : (
          <table className="h-1 w-full border-r">
            <tbody data-testid={testIds.results}>
              {lines.map((line) => (
                <RouteSearchLineRow
                  key={line.id}
                  line={line}
                  observationDate={filters.observationDate}
                  isSelectable={false}
                />
              ))}
            </tbody>
          </table>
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
