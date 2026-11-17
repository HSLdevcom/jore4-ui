import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, To } from 'react-router';
import { DirectionBadge, RouteLabel } from '../../../../Common';
import { RouteSearchLine, RouteSearchResult } from '../../Types';

const testIds = {
  prefix: 'RouteSearch::Results::Route',
  direction: 'RouteSearch::Results::Route::Direction',
  nameFi: 'RouteSearch::Results::Route::NameFi',
};

type NameTdProps = {
  readonly className?: string;
  readonly line: RouteSearchLine;
  readonly link: To;
  readonly route: RouteSearchResult;
};

export const NameTd: FC<NameTdProps> = ({ className, line, link, route }) => {
  const { t } = useTranslation();

  return (
    <td className={className}>
      <div className="flex gap-1">
        <Link className="flex flex-col gap-0" to={link}>
          <div className="flex h-full items-center">
            <span className="text-xl">
              <RouteLabel
                label={route.label}
                variant={route.variant}
                testIdPrefix={testIds.prefix}
              />
            </span>
            <DirectionBadge
              className="ml-2 h-[1.375rem] w-[1.375rem] text-lg"
              direction={route.direction}
              vehicleMode={line.primaryVehicleMode}
              lineType={line.typeOfLine}
              testId={testIds.direction}
            />
          </div>
          <span className="font-bold" data-testid={testIds.nameFi}>
            {route.nameFi}
          </span>
        </Link>
      </div>
    </td>
  );
};
