import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { twJoin } from 'tailwind-merge';
import { AlertLevel, getAlertStatus } from '../../../../../common/Utils';
import { AlertPopover } from '../../../../Common';
import { RouteSearchResult } from '../../Types';
import s from './StatusTd.module.css';

const testIds = { alertPopover: 'RouteSearch::Results::Route::AlertPopover' };

const sideBarColorMap = {
  [AlertLevel.NoAlert]: '',
  [AlertLevel.Basic]: 'bg-hsl-dark-green',
  [AlertLevel.Warning]: 'bg-city-bicycle-yellow',
  [AlertLevel.Important]: 'bg-hsl-red',
} as const satisfies Record<AlertLevel, string>;

const alertIconMap = {
  [AlertLevel.NoAlert]: null,
  [AlertLevel.Basic]: 'icon-temporary text-city-bicycle-yellow',
  [AlertLevel.Warning]: 'icon-temporary text-city-bicycle-yellow',
  [AlertLevel.Important]: 'icon-alert text-hsl-red',
} as const satisfies Record<AlertLevel, string | null>;

type StatusTdProps = {
  readonly className?: string;
  readonly hasContinuingVersion: boolean;
  readonly route: RouteSearchResult;
};

export const StatusTd: FC<StatusTdProps> = ({
  className,
  hasContinuingVersion,
  route,
}) => {
  const { t } = useTranslation();

  const alertStatus = getAlertStatus(t, {
    priority: route.priority,
    validity_end: route.validityEnd,
    version_comment: route.versionComment,
    hasContinuingVersion,
  });

  return (
    <td className={className}>
      <div className="flex h-full">
        <div
          className={twJoin(
            'w-2',
            alertStatus.alertLevel === AlertLevel.Important && s.dashed,
            sideBarColorMap[alertStatus.alertLevel],
          )}
        />
        <AlertPopover
          className="mt-4 ml-2 text-2xl"
          title={alertStatus.title}
          description={alertStatus.description}
          alertIcon={alertIconMap[alertStatus.alertLevel]}
          testId={testIds.alertPopover}
        />
      </div>
    </td>
  );
};
