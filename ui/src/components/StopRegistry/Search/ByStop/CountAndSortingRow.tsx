import { Dispatch, FC, SetStateAction } from 'react';
import { twMerge } from 'tailwind-merge';
import { SelectAllCheckbox, SelectedCount } from '../../../common/Search';
import { ResultSelection } from '../../../common/Search/ResultSelection';
import { StopSearchRow } from '../../Components';
import {
  OpenStopResultsOnMapButton,
  ResultCountHeader,
  ResultsActionMenu,
  SortStopResultsBy,
} from '../Components';
import { SortStopsBy, SortingInfo, StopSearchFiltersOutput } from '../Types';

const testIds = {
  selectAllButton: 'StopSearchResultsPage::selectAllButton',
};

const supportedSortingFields: ReadonlyArray<SortStopsBy> = [
  SortStopsBy.LABEL,
  SortStopsBy.NAME,
  SortStopsBy.ADDRESS,
];

type CountAndSortingRowProps = {
  readonly allSelected: boolean;
  readonly className?: string;
  readonly filters: StopSearchFiltersOutput;
  readonly onToggleSelectAll: () => void;
  readonly resultCount: number;
  readonly resultSelection: ResultSelection;
  readonly sortingInfo: SortingInfo;
  readonly setSortingInfo: Dispatch<SetStateAction<SortingInfo>>;
  readonly stops: ReadonlyArray<StopSearchRow>;
};

export const CountAndSortingRow: FC<CountAndSortingRowProps> = ({
  allSelected,
  className,
  filters,
  onToggleSelectAll,
  resultCount,
  resultSelection,
  setSortingInfo,
  sortingInfo,
  stops,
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

      <OpenStopResultsOnMapButton
        filters={filters}
        hasResults={resultCount > 0}
        resultCount={resultCount}
        resultSelection={resultSelection}
        results={stops}
      />

      <div className="grow" />

      <SortStopResultsBy
        mapDefaultTo={SortStopsBy.LABEL}
        setSortingInfo={setSortingInfo}
        sortingInfo={sortingInfo}
        supportedFields={supportedSortingFields}
      />

      <ResultsActionMenu
        filters={filters}
        resultCount={resultCount}
        resultSelection={resultSelection}
      />
    </div>
  );
};
