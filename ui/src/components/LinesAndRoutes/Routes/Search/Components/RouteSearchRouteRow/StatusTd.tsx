import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { twJoin } from 'tailwind-merge';
import { Priority } from '../../../../../../types/enums';
import { AlertLevel, getAlertStatus } from '../../../../../common/Utils';
import { AlertPopover } from '../../../../Common';
import { RouteSearchResult } from '../../Types';
import s from './StatusTd.module.css';

const testIds = { alertPopover: 'RouteSearch::Results::Route::AlertPopover' };

const alertIconMap = {
  [AlertLevel.NoAlert]: null,
  [AlertLevel.Basic]: 'icon-temporary text-city-bicycle-yellow',
  [AlertLevel.Warning]: 'icon-temporary text-city-bicycle-yellow',
  [AlertLevel.Important]: 'icon-alert text-hsl-red',
} as const satisfies Record<AlertLevel, string | null>;

const temporaryPriorityBorderColors: Partial<Record<Priority, string>> = {
  [Priority.Temporary]: 'bg-city-bicycle-yellow',
  [Priority.TemporaryException1]: 'bg-background-temporary-1-dark',
  [Priority.TemporaryException2]: 'bg-background-temporary-2-dark',
};

function getSideBarColor(alert: AlertLevel, priority: Priority) {
  switch (alert) {
    case AlertLevel.Basic:
      return 'bg-hsl-dark-green';

    case AlertLevel.Warning:
      return temporaryPriorityBorderColors[priority];

    case AlertLevel.Important:
      return ' bg-hsl-red ';

    default:
      return undefined;
  }
}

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
            getSideBarColor(alertStatus.alertLevel, route.priority),
          )}
        />
        <AlertPopover
          className="mt-4 ml-2 text-2xl"
          title={alertStatus.title}
          description={alertStatus.description}
          alertIcon={alertIconMap[alertStatus.alertLevel]}
          priority={route.priority}
          testId={testIds.alertPopover}
        />
      </div>
    </td>
  );
};
