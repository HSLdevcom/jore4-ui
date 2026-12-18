import { FC } from 'react';
import { useController } from 'react-hook-form';
import { StopRegistryShelterElectricity } from '../../../../../../generated/graphql';
import { AllOptionEnum, NullOptionEnum } from '../../../../../../utils';
import { mapStopRegistryShelterElectricityEnumToUiName } from '../../../../../../utils/i18n';
import { InputLabel, ValidationErrorList } from '../../../../../common/Inputs';
import { Column } from '../../../../../common/LayoutComponents';
import { EnumFilter } from '../../../../../common/Search/SearchBar';
import { StopSearchFiltersInput } from '../../../Types';
import { stopSearchBarTestIds } from '../stopSearchBarTestIds';
import { DisableableFilterProps } from '../Types/DisableableFilterProps';

const options: ReadonlyArray<
  StopRegistryShelterElectricity | AllOptionEnum | NullOptionEnum
> = [
  AllOptionEnum.All,
  ...Object.values(StopRegistryShelterElectricity),
  NullOptionEnum.Null,
];

const uiNameMapper = mapStopRegistryShelterElectricityEnumToUiName.extend({
  [AllOptionEnum.All]: (t) => t(($) => $.all),
  [NullOptionEnum.Null]: (t) =>
    t(($) => $.stopRegistrySearch.noOptions.electricity),
});

const defaultValue: ReadonlyArray<
  StopRegistryShelterElectricity | AllOptionEnum | NullOptionEnum
> = [AllOptionEnum.All];

export const ElectricityFilter: FC<DisableableFilterProps> = ({
  className,
  disabled,
}) => {
  const {
    field: { onChange, onBlur, value },
  } = useController<StopSearchFiltersInput, 'electricity'>({
    name: 'electricity',
    disabled,
  });

  return (
    <Column className={className}>
      <InputLabel<StopSearchFiltersInput>
        fieldPath="electricity"
        translationPrefix="stopRegistrySearch.fieldLabels"
      />

      <EnumFilter
        id="stopRegistrySearch.fieldLabels.electricity"
        defaultValue={defaultValue}
        disabled={disabled}
        options={options}
        onBlur={onBlur}
        onChange={onChange}
        testId={stopSearchBarTestIds.electricityFilter}
        uiNameMapper={uiNameMapper}
        value={value}
      />

      <ValidationErrorList fieldPath="electricity" />
    </Column>
  );
};
