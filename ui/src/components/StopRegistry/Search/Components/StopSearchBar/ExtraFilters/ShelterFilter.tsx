import { FC } from 'react';
import { useController } from 'react-hook-form';
import { StopRegistryShelterType } from '../../../../../../generated/graphql';
import { AllOptionEnum, NullOptionEnum } from '../../../../../../utils';
import { mapStopRegistryShelterTypeEnumToUiName } from '../../../../../../utils/i18n';
import { InputLabel, ValidationErrorList } from '../../../../../common/Inputs';
import { Column } from '../../../../../common/LayoutComponents';
import { EnumFilter } from '../../../../../common/Search/SearchBar';
import { StopSearchFiltersInput } from '../../../Types';
import { stopSearchBarTestIds } from '../stopSearchBarTestIds';
import { DisableableFilterProps } from '../Types/DisableableFilterProps';

const options: ReadonlyArray<
  StopRegistryShelterType | AllOptionEnum | NullOptionEnum
> = [
  AllOptionEnum.All,
  ...Object.values(StopRegistryShelterType),
  NullOptionEnum.Null,
];

const uiNameMapper = mapStopRegistryShelterTypeEnumToUiName.extend({
  [AllOptionEnum.All]: (t) => t(($) => $.all),
  [NullOptionEnum.Null]: (t) =>
    t(($) => $.stopRegistrySearch.noOptions.shelter),
});

const defaultValue: ReadonlyArray<
  StopRegistryShelterType | AllOptionEnum | NullOptionEnum
> = [AllOptionEnum.All];

export const ShelterFilter: FC<DisableableFilterProps> = ({
  className,
  disabled,
}) => {
  const {
    field: { onChange, onBlur, value },
  } = useController<StopSearchFiltersInput, 'shelter'>({
    name: 'shelter',
    disabled,
  });

  return (
    <Column className={className}>
      <InputLabel<StopSearchFiltersInput>
        fieldPath="shelter"
        translationPrefix="stopRegistrySearch.fieldLabels"
      />

      <EnumFilter
        id="stopRegistrySearch.fieldLabels.shelter"
        defaultValue={defaultValue}
        disabled={disabled}
        options={options}
        onBlur={onBlur}
        onChange={onChange}
        testId={stopSearchBarTestIds.shelterFilter}
        uiNameMapper={uiNameMapper}
        value={value}
      />

      <ValidationErrorList fieldPath="shelter" />
    </Column>
  );
};
