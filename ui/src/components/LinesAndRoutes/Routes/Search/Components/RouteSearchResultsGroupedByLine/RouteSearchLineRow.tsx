import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { twMerge } from 'tailwind-merge';
import { Path, routeDetails } from '../../../../../../router/routeDetails';
import { mapToValidityPeriod } from '../../../../../../utils';
import { mapToShortDateTime } from '../../../../../../utils/time';
import { useGetUserNames } from '../../../../../common/ChangeHistory';
import { SelectAllCheckbox } from '../../../../../common/Search';
import {
  BatchUpdateSelection,
  ResultSelection,
} from '../../../../../common/Search/ResultSelection';
import { RouteSearchLine } from '../../Types';
import { areAllRoutesSelected } from './areAllRoutesSelected';
import { LineRouteListing } from './useGetLineRouteIds';

const testIds = {
  lineRow: 'RouteSearch::Results::Line',
  selectAll: 'RouteSearch::Results::Line::SelectAll',
  labelAndName: 'RouteSearch::Results::Line::LabelAndName',
  validityPeriod: 'RouteSearch::Results::Line::ValidityPeriod',
  lastChanged: 'RouteSearch::Results::Line::LastChanged',
};

function getLink(
  observationDate: Temporal.PlainDate,
  line: RouteSearchLine,
  routeLabels: ReadonlyArray<string>,
) {
  return routeDetails[Path.lineDetails].getLink(line.id, {
    observationDate: observationDate.toString(),
    routeLabels: routeLabels.join(','),
  });
}

type RouteSearchLineRowProps = {
  readonly className?: string;
  readonly line: RouteSearchLine;
  readonly onBatchUpdateSelection: BatchUpdateSelection;
  readonly observationDate: Temporal.PlainDate;
  readonly resultSelection: ResultSelection;
  readonly routeListing: LineRouteListing;
  readonly routeLabels: ReadonlyArray<string>;
};

export const RouteSearchLineRow: FC<RouteSearchLineRowProps> = ({
  className,
  line,
  onBatchUpdateSelection,
  observationDate,
  resultSelection,
  routeListing: { allKnown, routeIds },
  routeLabels,
}) => {
  const { t } = useTranslation();
  const getUserNameById = useGetUserNames();

  const onToggleSelectAll = () =>
    onBatchUpdateSelection((actualSelection) => {
      if (areAllRoutesSelected(actualSelection, routeIds)) {
        return { exclude: routeIds };
      }

      return { include: routeIds };
    });

  return (
    <tr
      className={twMerge('bg-tweaked-brand py-4 text-white', className)}
      data-testid={testIds.lineRow}
    >
      <td className="bg-white py-2 pr-5">
        <SelectAllCheckbox
          allSelected={areAllRoutesSelected(resultSelection, routeIds)}
          disabled={!allKnown}
          onToggleSelectAll={onToggleSelectAll}
          testId={testIds.selectAll}
        />
      </td>

      <td>{/* RouteSearchRouteRow.StatusTd */}</td>

      <td className="py-2 font-bold whitespace-nowrap">
        <Link
          data-testid={testIds.labelAndName}
          to={getLink(observationDate, line, routeLabels)}
        >
          {line.label} {line.nameFi}
        </Link>
      </td>

      <td
        className="p-2 whitespace-nowrap"
        data-testid={testIds.validityPeriod}
      >
        {mapToValidityPeriod(t, line.validityStart, line.validityEnd)}
      </td>

      <td
        data-testid={testIds.lastChanged}
        className="px-3 py-2 text-end align-middle whitespace-nowrap @5xl:px-8"
        title={t(($) => $.routeSearch.line.lastChangedBy, {
          name: getUserNameById(line.lastChangedBy) ?? 'HSL',
          versionComment: line.versionComment,
        })}
      >
        {mapToShortDateTime(line.lastChanged)}
      </td>

      <td>{/* Activity td */}</td>
    </tr>
  );
};
