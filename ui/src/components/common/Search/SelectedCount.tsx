import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { twMerge } from 'tailwind-merge';
import { ResultSelection } from './ResultSelection';

const testIds = { selected: 'RouteSearch::Results::SelectedCount' };

function getSelectedCount(
  resultSelection: ResultSelection,
  resultCount: number,
): number {
  if (resultSelection.selectionState === 'ALL_SELECTED') {
    return resultCount;
  }

  if (resultSelection.selectionState === 'NONE_SELECTED') {
    return 0;
  }

  if (resultSelection.included.length > 0) {
    return resultSelection.included.length;
  }

  return resultCount - resultSelection.excluded.length;
}

type SelectedCountProps = {
  readonly className?: string;
  readonly resultCount: number;
  readonly resultSelection: ResultSelection;
};

export const SelectedCount: FC<SelectedCountProps> = ({
  className,
  resultCount,
  resultSelection,
}) => {
  const { t } = useTranslation();
  const selectedCount = getSelectedCount(resultSelection, resultCount);

  return (
    <div
      className={twMerge(
        'flex h-7 min-w-25 items-center justify-center rounded bg-background px-2 text-sm',
        className,
      )}
      data-testid={testIds.selected}
    >
      {t(($) => $.selected, { count: selectedCount })}
    </div>
  );
};
