import { TFunction } from 'i18next';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { twMerge } from 'tailwind-merge';
import { mapPriorityToUiName } from '../../../../../../utils/i18n';
import { today } from '../../../../../../utils/time';
import { StopRowTdProps, StopSearchRow } from '../../types';
import { PriorityIcon } from './PriorityIcon';
import { PriorityVisualizationType } from './PriorityVisualizationType';
import { SideBar } from './SideBar';
import { useStopPriorityVisualizationType } from './useStopPriorityVisualizationType';

const testIds = {
  priorityTd: 'StopTableRow::priority',
};

function remainingValidityDays(validityEnd: Temporal.PlainDate | null) {
  // Logically should always be defined
  if (validityEnd) {
    const { days } = today().until(validityEnd);

    if (days >= 0) {
      return Math.floor(days);
    }

    return -1;
  }

  return Number.NaN;
}

function getAboutToEndTitle(
  t: TFunction,
  validityEnd: Temporal.PlainDate | null,
): string {
  const remainingDays = remainingValidityDays(validityEnd);

  if (remainingDays < 0) {
    return t(($) => $.priority.alreadyEnded);
  }

  if (remainingDays === 0) {
    return t(($) => $.priority.aboutToEndToday);
  }

  if (remainingDays === 1) {
    return t(($) => $.priority.aboutToEndTomorrow);
  }

  return t(($) => $.priority.aboutToEnd, {
    count: remainingValidityDays(validityEnd),
  });
}

function useTitle(
  type: PriorityVisualizationType,
  { priority, validityEnd }: StopSearchRow,
): string | undefined {
  const { t } = useTranslation();

  switch (type) {
    case PriorityVisualizationType.STANDARD:
      return t(($) => $.priority.labelAndPriority, {
        priority: t(($) => $.priority.standard),
      });

    case PriorityVisualizationType.ABOUT_TO_END:
      return getAboutToEndTitle(t, validityEnd);

    case PriorityVisualizationType.TEMPORARY:
    case PriorityVisualizationType.TEMPORARY_EXCEPTION_1:
    case PriorityVisualizationType.TEMPORARY_EXCEPTION_2:
      return t(($) => $.priority.labelAndPriority, {
        priority: mapPriorityToUiName(t, priority),
      });

    case PriorityVisualizationType.DRAFT:
      return t(($) => $.priority.labelAndPriority, {
        priority: t(($) => $.priority.draft),
      });

    default:
      return undefined;
  }
}

type PriorityTdProps = StopRowTdProps & {
  // Disable when the row itself already renders the priority sidebar as a border
  readonly showSideBar?: boolean;
};

export const PriorityTd: FC<PriorityTdProps> = ({
  className,
  showSideBar = true,
  stop,
}) => {
  const visualizationType = useStopPriorityVisualizationType(stop);
  const title = useTitle(visualizationType, stop);

  return (
    <td
      className={twMerge('p-0', className)}
      data-testid={testIds.priorityTd}
      title={title}
    >
      <div className="flex h-full">
        {showSideBar && <SideBar type={visualizationType} />}
        <PriorityIcon type={visualizationType} priority={stop.priority} />
      </div>
    </td>
  );
};
