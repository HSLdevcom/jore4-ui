import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { twMerge } from 'tailwind-merge';
import { Path, routeDetails } from '../../../../../../router/routeDetails';
import { RouteSearchLine, RouteSearchResult } from '../../Types';
import { stopTableCellClassNames as cells } from './routeTableCellClassNames';
import { TimetableIcon } from './TimetableIcon';

const testIds = {
  link: 'RouteSearch::Results::Route::LinkToTimetables',
};

function getLink(
  observationDate: Temporal.PlainDate,
  line: RouteSearchLine,
  route: RouteSearchResult,
) {
  return routeDetails[Path.lineTimetables].getLink(line.id, {
    observationDate: observationDate.toString(),
    routeLabels: route.label,
  });
}

type TimeTablesTdProps = {
  readonly className?: string;
  readonly line: RouteSearchLine;
  readonly observationDate: Temporal.PlainDate;
  readonly route: RouteSearchResult;
};

export const TimeTablesTd: FC<TimeTablesTdProps> = ({
  className,
  line,
  observationDate,
  route,
}) => {
  const { t } = useTranslation();

  const linkToTimeTables = getLink(observationDate, line, route);

  return (
    <td aria-hidden={true} className={twMerge(cells.timetables, className)}>
      <Link
        to={linkToTimeTables}
        className={twMerge(
          'inline-flex items-center',
          route.hasTimetables ? 'text-tweaked-brand' : 'text-zinc-400',
        )}
        data-testid={testIds.link}
      >
        <TimetableIcon
          className="text-2xl"
          hasTimetables={route.hasTimetables}
        />

        {route.hasTimetables
          ? t(($) => $.routeSearch.route.routeTimetables)
          : t(($) => $.timetables.noTimetables)}
      </Link>
    </td>
  );
};
