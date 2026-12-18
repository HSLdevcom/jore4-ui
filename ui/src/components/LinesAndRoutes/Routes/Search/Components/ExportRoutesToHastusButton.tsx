import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { twJoin } from 'tailwind-merge';
import { selectLoader, useAppSelector } from '../../../../../redux';
import { LoadingState } from '../../../../../types';
import { SimpleButton } from '../../../../common/Buttons';
import { ResultSelection } from '../../../../common/Search/ResultSelection';
import { RouteSearchFiltersOutput } from '../Types';
import { useExportRoutes } from '../Utils';

const testIds = { export: 'RouteSearch::Results::ExportToHastus' };

function filtersAreValid(filters: RouteSearchFiltersOutput): boolean {
  return filters.priorities.length === 1;
}

function selectionIsValid({
  selectionState,
  included,
}: ResultSelection): boolean {
  if (selectionState === 'ALL_SELECTED') {
    return true;
  }

  if (selectionState === 'SOME_SELECTED') {
    return included.length > 0;
  }

  return false;
}

type ExportRoutesToHastusButtonProps = {
  readonly className?: string;
  readonly filters: RouteSearchFiltersOutput;
  readonly resultSelection: ResultSelection;
};

export const ExportRoutesToHastusButton: FC<
  ExportRoutesToHastusButtonProps
> = ({ className, filters, resultSelection }) => {
  const { t } = useTranslation();
  const { exportRoute: exportRouteLoadingState } = useAppSelector(selectLoader);

  const exportRoutes = useExportRoutes();

  return (
    <SimpleButton
      className={twJoin('h-7', className)}
      shape="compact"
      disabled={
        !filtersAreValid(filters) ||
        !selectionIsValid(resultSelection) ||
        exportRouteLoadingState !== LoadingState.NotLoading
      }
      onClick={() => exportRoutes(resultSelection, filters)}
      testId={testIds.export}
      tooltip={t(($) => $.export.tooltip)}
      disabledTooltip={t(($) => $.export.disabledTooltip)}
    >
      {t(($) => $.export.exportSelected)}
    </SimpleButton>
  );
};
