import { FC } from 'react';
import { useController } from 'react-hook-form';
import { StopOwner } from '../../../../../../types/stop-registry';
import { AllOptionEnum } from '../../../../../../utils';
import { mapStopOwnerToUiName } from '../../../../../../utils/i18n';
import { InputLabel, ValidationErrorList } from '../../../../../common/Inputs';
import { Column } from '../../../../../common/LayoutComponents';
import { EnumFilter } from '../../../../../common/Search/SearchBar';
import { StopSearchFiltersInput } from '../../../Types';
import { stopSearchBarTestIds } from '../stopSearchBarTestIds';
import { DisableableFilterProps } from '../Types/DisableableFilterProps';

const options: ReadonlyArray<StopOwner | AllOptionEnum> = [
  AllOptionEnum.All,
  ...Object.values(StopOwner),
];

const uiNameMapper = mapStopOwnerToUiName.extend({
  [AllOptionEnum.All]: (t) => t(($) => $.all),
});

const defaultValue: ReadonlyArray<StopOwner | AllOptionEnum> = [
  AllOptionEnum.All,
];

export const StopOwnerFilter: FC<DisableableFilterProps> = ({
  className,
  disabled,
}) => {
  const {
    field: { onChange, onBlur, value },
  } = useController<StopSearchFiltersInput, 'stopOwner'>({
    name: 'stopOwner',
    disabled,
  });

  return (
    <Column className={className}>
      <InputLabel<StopSearchFiltersInput>
        fieldPath="stopOwner"
        translationPrefix="stopRegistrySearch.fieldLabels"
      />

      <EnumFilter
        id="stopRegistrySearch.fieldLabels.stopOwner"
        defaultValue={defaultValue}
        disabled={disabled}
        options={options}
        onBlur={onBlur}
        onChange={onChange}
        testId={stopSearchBarTestIds.stopOwnerFilter}
        uiNameMapper={uiNameMapper}
        value={value}
      />

      <ValidationErrorList fieldPath="stopOwner" />
    </Column>
  );
};
