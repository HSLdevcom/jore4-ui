import { FC } from 'react';
import { SelectAllCheckbox } from '../../../../../common/Search';
import {
  BatchUpdateSelection,
  ResultSelection,
} from '../../../../../common/Search/ResultSelection';
import { areAllRoutesSelected } from './areAllRoutesSelected';
import { LineRouteListing } from './useGetLineRouteIds';

const testIds = {
  selectAll: 'RouteSearch::Results::Line::SelectAll',
};

export type SelectAllLineRoutesCheckBoxProps = {
  readonly onBatchUpdateSelection: BatchUpdateSelection;
  readonly resultSelection: ResultSelection;
  readonly routeListing: LineRouteListing;
};

export const SelectAllLineRoutesCheckBox: FC<
  SelectAllLineRoutesCheckBoxProps
> = ({
  onBatchUpdateSelection,
  resultSelection,
  routeListing: { routeIds, allKnown },
}) => {
  const onToggleSelectAll = () =>
    onBatchUpdateSelection((actualSelection) => {
      if (areAllRoutesSelected(actualSelection, routeIds)) {
        return { exclude: routeIds };
      }

      return { include: routeIds };
    });

  return (
    <SelectAllCheckbox
      allSelected={areAllRoutesSelected(resultSelection, routeIds)}
      disabled={!allKnown}
      onToggleSelectAll={onToggleSelectAll}
      testId={testIds.selectAll}
    />
  );
};
