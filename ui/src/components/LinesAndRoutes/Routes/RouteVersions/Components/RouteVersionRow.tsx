import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { twMerge } from 'tailwind-merge';
import { LocatorButton } from '../../../../common/Buttons';
import { useShowRoutesOnMapCompat } from '../../../../common/Utils';
import { VersionRowCells } from '../../../../common/Versions';
import { RouteVersion } from '../Types';
import { RouteVersionActionMenu } from './RouteVersionActionMenu';

type RouteVersionRowProps = {
  readonly className?: string;
  readonly routeVersion: RouteVersion;
};

export const RouteVersionRow: FC<RouteVersionRowProps> = ({
  className,
  routeVersion,
}) => {
  const { t } = useTranslation();
  const { showRouteOnMap } = useShowRoutesOnMapCompat();

  const onClickShowRouteOnMap = () => {
    showRouteOnMap(routeVersion);
  };

  return (
    <tr
      className={twMerge('border-b text-nowrap', className)}
      data-test-element-type="RouteVersionRow"
    >
      <VersionRowCells version={routeVersion} testIdPrefix="RouteVersionRow" />

      <td className="border-x p-2">
        <LocatorButton
          onClick={onClickShowRouteOnMap}
          disabled={
            !routeVersion.route_shape /* some routes imported from jore3 are missing the geometry */
          }
          tooltipText={t(($) => $.accessibility.common.showOnMap, {
            label: routeVersion.label,
          })}
        />
      </td>

      <td className="border-x">
        <RouteVersionActionMenu className="p-2" routeVersion={routeVersion} />
      </td>
    </tr>
  );
};
