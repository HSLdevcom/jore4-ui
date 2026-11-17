import { TFunction } from 'i18next';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { twJoin, twMerge } from 'tailwind-merge';
import { Path, routeDetails } from '../../../../../../router/routeDetails';
import { mapDirectionToSymbol } from '../../../../../../utils/i18n';
import { LocatorButton } from '../../../../../common/Buttons';
import { useShowRoutesOnMap } from '../../../../../common/Utils';
import { RouteSearchLine, RouteSearchResult } from '../../Types';
import { NameTd } from './NameTd';
import { stopTableCellClassNames as cells } from './routeTableCellClassNames';
import { StatusTd } from './StatusTd';
import { TimeTablesTd } from './TimeTablesTd';
import { ValidityTd } from './ValidityTd';

const testIds = {
  route: (t: TFunction, { label, variant, direction }: RouteSearchResult) => {
    const uniqueLabel = variant !== null ? `${label}_${variant}` : label;
    const identifier = `${uniqueLabel}_${mapDirectionToSymbol(t, direction)}`;
    return `RouteSearch::Results::Route::${identifier}`;
  },
  select: 'RouteSearch::Results::Route::Select',
  openOnMap: 'RouteSearch::Results::Route::OpenOnMap',
};

function getLink(
  observationDate: Temporal.PlainDate,
  line: RouteSearchLine,
  route: RouteSearchResult,
) {
  return routeDetails[Path.lineDetails].getLink(line.id, {
    observationDate: observationDate.toString(),
    routeLabels: route.label,
  });
}

type RouteSearchRouteRowProps = {
  readonly className?: string;
  readonly hasContinuingVersion: boolean;
  readonly isSelected: boolean;
  readonly line: RouteSearchLine;
  readonly observationDate: Temporal.PlainDate;
  readonly onToggleSelection: (id: UUID) => void;
  readonly route: RouteSearchResult;
};

export const RouteSearchRouteRow: FC<RouteSearchRouteRowProps> = ({
  className,
  hasContinuingVersion,
  isSelected,
  line,
  observationDate,
  onToggleSelection,
  route,
}) => {
  const { t } = useTranslation();

  const { showRouteOnMapByID } = useShowRoutesOnMap(observationDate);

  const linkToLinePage = getLink(observationDate, line, route);

  const selectLabel = t(($) => $.routeSearch.route.selectForExport, {
    identifier: `${route.label} ${route.variant ?? ''} ${mapDirectionToSymbol(t, route.direction)}`,
  });

  return (
    <tr
      className={twMerge(className, cells.row)}
      data-testid={testIds.route(t, route)}
    >
      <td className="pr-5">
        <input
          aria-label={selectLabel}
          title={selectLabel}
          checked={isSelected}
          className={twJoin(
            'h-7 w-7 accent-tweaked-brand disabled:cursor-not-allowed disabled:opacity-50',
            className,
          )}
          data-testid={testIds.select}
          onChange={() => onToggleSelection(route.id)}
          type="checkbox"
        />
      </td>

      <StatusTd
        className={cells.priority}
        hasContinuingVersion={hasContinuingVersion}
        route={route}
      />

      <NameTd
        className={cells.name}
        line={line}
        route={route}
        link={linkToLinePage}
      />

      <TimeTablesTd
        line={line}
        route={route}
        observationDate={observationDate}
      />

      <ValidityTd className={cells.validity} route={route} />

      <td className={cells.actionButtons}>
        <LocatorButton
          onClick={() => showRouteOnMapByID(route.id)}
          testId={testIds.openOnMap}
          tooltipText={t(($) => $.accessibility.routes.showOnMapDirection, {
            label: route.label,
            directionNumber: mapDirectionToSymbol(t, route.direction),
          })}
          className="ml-0 hover:text-black"
        />
      </td>
    </tr>
  );
};
