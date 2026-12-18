import { FC } from 'react';
import { Control, useController } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { StopOwner } from '../../../../../types/stop-registry';
import { mapStopOwnerToUiName } from '../../../../../utils/i18n';
import { EnumDropdown } from '../../../../common/Dropdowns';
import { MaintenanceDetailsFormInputState } from './schema';

const testIds = {
  stopOwner: 'MaintenanceDetailsForm::stopOwner',
};

type StopOwnerFormFieldProps = {
  readonly control: Control<MaintenanceDetailsFormInputState>;
};

export const StopOwnerFormField: FC<StopOwnerFormFieldProps> = ({
  control,
}) => {
  const { t } = useTranslation();

  const { field, fieldState } = useController<
    MaintenanceDetailsFormInputState,
    'stopOwner'
  >({
    name: 'stopOwner',
    control,
  });

  return (
    <div className="flex flex-col text-sm [&>label]:leading-8">
      <label htmlFor="stopOwner">
        {t(($) => $.stopDetails.maintenance.maintainers.stopOwner)}
      </label>
      <EnumDropdown
        id="stopOwner"
        testId={testIds.stopOwner}
        enumType={StopOwner}
        uiNameMapper={(value) => mapStopOwnerToUiName(t, value)}
        placeholder="-"
        value={field.value ?? undefined}
        onChange={field.onChange}
        onBlur={field.onBlur}
        fieldState={fieldState}
      />
    </div>
  );
};
