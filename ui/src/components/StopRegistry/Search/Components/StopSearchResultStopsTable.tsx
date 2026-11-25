import { FC } from 'react';
import { twMerge } from 'tailwind-merge';
import { ResultSelection } from '../../../common/Search/ResultSelection';
import {
  LocatorActionButton,
  NonSelectableStopTableRowProps,
  OpenDetailsPage,
  SelectableStopTableRowProps,
  ShowOnMap,
  StopSearchRow,
  StopTableRow,
  mapStopSearchRowToLocatableStop,
} from '../../Components';

const testIds = {
  table: 'StopSearchByStopResultList::table',
};

type StopSearchResultRowProps = {
  readonly observationDate: Temporal.PlainDate;
  readonly stop: StopSearchRow;
} & (SelectableStopTableRowProps | NonSelectableStopTableRowProps);

const StopSearchResultRow: FC<StopSearchResultRowProps> = ({
  isSelected,
  observationDate,
  onToggleSelection,
  selectable,
  stop,
}) => {
  const locatableStop = mapStopSearchRowToLocatableStop(stop);

  return (
    <StopTableRow
      actionButtons={<LocatorActionButton stop={locatableStop} />}
      menuItems={[
        <ShowOnMap key="showOnMap" stop={locatableStop} />,
        <OpenDetailsPage key="openDetails" stop={locatableStop} />,
      ]}
      observationDate={observationDate}
      stop={stop}
      {...(selectable
        ? { isSelected, onToggleSelection, selectable }
        : ({} as NonSelectableStopTableRowProps))}
    />
  );
};

function isStopSelected(selection: ResultSelection, stop: StopSearchRow) {
  if (selection.selectionState === 'ALL_SELECTED') {
    return true;
  }

  if (selection.selectionState === 'NONE_SELECTED') {
    return false;
  }

  if (selection.included.length) {
    return selection.included.includes(stop.netexId);
  }

  if (selection.excluded.length) {
    return !selection.excluded.includes(stop.netexId);
  }

  return false;
}

type StopSearchResultStopsTableProps = {
  readonly className?: string;
  readonly observationDate: Temporal.PlainDate;
  readonly stops: ReadonlyArray<StopSearchRow>;
};

type SelectableStopSearchResultStopsTableProps =
  StopSearchResultStopsTableProps & {
    readonly onToggleSelection: (rowId: string) => void;
    readonly selection: ResultSelection;
  };

export const SelectableStopSearchResultStopsTable: FC<
  SelectableStopSearchResultStopsTableProps
> = ({ className, observationDate, onToggleSelection, selection, stops }) => {
  return (
    <div className={twMerge('@container w-full', className)}>
      <table
        className={twMerge('h-1 w-full border-r', className)}
        data-testid={testIds.table}
      >
        <tbody>
          {stops.map((stop: StopSearchRow) => (
            <StopSearchResultRow
              key={stop.id}
              isSelected={isStopSelected(selection, stop)}
              observationDate={observationDate}
              onToggleSelection={onToggleSelection}
              selectable
              stop={stop}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
};
