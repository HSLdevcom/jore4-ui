import { Dispatch, FC, SetStateAction, useMemo } from 'react';
import { twMerge } from 'tailwind-merge';
import { PagingInfo } from '../../../../../types';
import { SelectAllCheckbox } from '../../../../common/Search';
import {
  CountAndSortingRowProps,
  PgIdTypeOutput,
  SortStopsBy,
  SortingInfo,
  StopSearchFiltersOutput,
  commonSortingFields,
  defaultFilters,
} from '../../Types';
import { useStopSearchRouterState } from '../../Utils';
import { OpenStopResultsOnMapButton } from '../OpenStopResultsOnMapButton';
import { ResultCountHeader } from '../ResultCountHeader';
import { ResultsActionMenu } from '../ResultsActionMenu';
import { SortStopResultsBy } from '../SortStopResultsBy';

const testIds = {
  selectAllButton: 'StopSearchResultsPage::selectAllButton',
};

type CountAndSortingRowImplProps = CountAndSortingRowProps & {
  readonly selectedGroups: ReadonlyArray<PgIdTypeOutput>;
  readonly setPagingInfo: (pagingInfo: PagingInfo) => void;
  readonly setSortingInfo: Dispatch<SetStateAction<SortingInfo>>;
  readonly sortingInfo: SortingInfo;
};

const StopPlaceCountAndSortingRowImpl: FC<CountAndSortingRowImplProps> = ({
  allSelected,
  className,
  groupingField,
  hasResults,
  onToggleSelectAll,
  resultCount,
  resultSelection,
  selectedGroups,
  setPagingInfo,
  setSortingInfo,
  sortingInfo,
}) => {
  const { sortBy } = sortingInfo;

  const filters: StopSearchFiltersOutput = useMemo(
    () => ({
      ...defaultFilters,
      stopPlaces: selectedGroups.slice(),
    }),
    [selectedGroups],
  );

  return (
    <div className={twMerge('flex items-center gap-5', className)}>
      {hasResults && (
        <SelectAllCheckbox
          allSelected={allSelected}
          onToggleSelectAll={onToggleSelectAll}
          testId={testIds.selectAllButton}
        />
      )}

      {sortBy === SortStopsBy.DEFAULT || sortBy === groupingField ? null : (
        <ResultCountHeader resultCount={resultCount} />
      )}

      <OpenStopResultsOnMapButton
        filters={filters}
        hasResults={hasResults}
        resultSelection={resultSelection}
      />

      <div className="grow" />

      <SortStopResultsBy
        groupOnlyFields={[groupingField]}
        mapDefaultTo={groupingField}
        setPagingInfo={setPagingInfo}
        setSortingInfo={setSortingInfo}
        sortingInfo={sortingInfo}
        supportedFields={[...commonSortingFields, groupingField]}
      />

      <ResultsActionMenu
        filters={filters}
        resultCount={resultCount}
        resultSelection={resultSelection}
      />
    </div>
  );
};

export const GroupedCountAndSortingRow: FC<CountAndSortingRowProps> = (
  props,
) => {
  const {
    state: { sortingInfo },
    historyState: { selectedGroups },
    setPagingInfo,
    setSortingInfo,
  } = useStopSearchRouterState();

  return (
    <StopPlaceCountAndSortingRowImpl
      {...props}
      selectedGroups={selectedGroups}
      setPagingInfo={setPagingInfo}
      setSortingInfo={setSortingInfo}
      sortingInfo={sortingInfo}
    />
  );
};

type NonGroupedCountAndSortingRowProps = CountAndSortingRowProps & {
  readonly stopPlaceIds: ReadonlyArray<PgIdTypeOutput>;
};

export const NonGroupedCountAndSortingRow: FC<
  NonGroupedCountAndSortingRowProps
> = ({ stopPlaceIds, ...props }) => {
  const {
    state: { sortingInfo },
    setPagingInfo,
    setSortingInfo,
  } = useStopSearchRouterState();

  return (
    <StopPlaceCountAndSortingRowImpl
      {...props}
      selectedGroups={stopPlaceIds}
      setPagingInfo={setPagingInfo}
      setSortingInfo={setSortingInfo}
      sortingInfo={sortingInfo}
    />
  );
};
