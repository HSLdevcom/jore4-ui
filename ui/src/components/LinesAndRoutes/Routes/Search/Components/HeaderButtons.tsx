import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Path, routeDetails } from '../../../../../router/routeDetails';
import { CloseIconButton, SimpleButton } from '../../../../common/Buttons';
import { OpenDefaultMapButton } from '../../../../common/Jore';
import { RouteSearchTarget } from '../Types';

const testIds = {
  closeButton: 'RouteSearch::CloseButton',
  createLineButton: 'RouteSearch::CreateLineButton',
  importButton: 'RouteSearch::ImportButton',
  settingsButton: 'RouteSearch::SettingsButton',
};

type HeaderButtonsProps = {
  readonly hasActiveFilters: boolean;
  readonly handleClose: () => void;
  readonly searchTarget: RouteSearchTarget;
};

export const HeaderButtons: FC<HeaderButtonsProps> = ({
  hasActiveFilters,
  handleClose,
  searchTarget,
}) => {
  const { t } = useTranslation();

  if (hasActiveFilters) {
    return (
      <CloseIconButton
        label={t(($) => $.close)}
        className="ml-auto text-base font-bold text-brand"
        onClick={handleClose}
        testId={testIds.closeButton}
      />
    );
  }

  if (searchTarget === RouteSearchTarget.ROUTE) {
    return (
      <>
        <OpenDefaultMapButton className="ml-auto" />
        <SimpleButton
          id="create-line-button"
          data-testid={testIds.createLineButton}
          className="ml-3"
          href={routeDetails[Path.createLine].getLink()}
        >
          {t(($) => $.lines.createNew)}
        </SimpleButton>
      </>
    );
  }

  return (
    <>
      <SimpleButton
        className="ml-auto"
        id="timetables-settings-button"
        testId={testIds.settingsButton}
        href={routeDetails[Path.substituteOperatingPeriodSettings].getLink()}
      >
        {t(($) => $.timetables.settingsButton)}
      </SimpleButton>
      <SimpleButton
        id="import-timetables-button"
        testId={testIds.importButton}
        href={routeDetails[Path.timetablesImport].getLink()}
      >
        {t(($) => $.import.importTimetables)}
      </SimpleButton>
    </>
  );
};
