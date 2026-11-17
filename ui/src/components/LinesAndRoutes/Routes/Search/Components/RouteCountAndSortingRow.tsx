import { Dispatch, FC, SetStateAction } from 'react';
import { twMerge } from 'tailwind-merge';
import { SelectAllCheckbox, SelectedCount } from '../../../../common/Search';
import { ResultSelection } from '../../../../common/Search/ResultSelection';
import { RouteSearchFilters, SortingInfo } from '../Types';
import { ExportRoutesToHastusButton } from './ExportRoutesToHastusButton';
import { ResultCountHeader } from './ResultCountHeader';
import { SortRouteResultsBy } from './SortRouteResultsBy';

const testIds = {
  selectAllButton: 'RouteSearch::Results::SelectAllButton',
};

type RouteCountAndSortingRowProps = {
  readonly allSelected: boolean;
  readonly className?: string;
  readonly filters: RouteSearchFilters;
  readonly onToggleSelectAll: () => void;
  readonly resultCount: number;
  readonly resultSelection: ResultSelection;
  readonly sortingInfo: SortingInfo;
  readonly setSortingInfo: Dispatch<SetStateAction<SortingInfo>>;
};

export const RouteCountAndSortingRow: FC<RouteCountAndSortingRowProps> = ({
  allSelected,
  className,
  filters,
  onToggleSelectAll,
  resultCount,
  resultSelection,
  setSortingInfo,
  sortingInfo,
}) => {
  return (
    <div className={twMerge('flex items-center gap-5', className)}>
      <SelectAllCheckbox
        allSelected={allSelected}
        onToggleSelectAll={onToggleSelectAll}
        testId={testIds.selectAllButton}
      />

      <ResultCountHeader resultCount={resultCount} />

      <SelectedCount
        resultCount={resultCount}
        resultSelection={resultSelection}
      />

      <ExportRoutesToHastusButton
        resultSelection={resultSelection}
        filters={filters}
      />

      <div className="grow" />

      <SortRouteResultsBy
        setSortingInfo={setSortingInfo}
        sortingInfo={sortingInfo}
      />

      {/*
      <ResultsActionMenu
        filters={filters}
        resultCount={resultCount}
        resultSelection={resultSelection}
      />
      */}
    </div>
  );
};
