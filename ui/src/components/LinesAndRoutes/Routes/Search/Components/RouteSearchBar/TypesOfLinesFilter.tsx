import { FC } from 'react';
import { useController } from 'react-hook-form';
import { RouteTypeOfLineEnum } from '../../../../../../generated/graphql';
import { AllOptionEnum } from '../../../../../../utils';
import { mapLineTypeToUiName } from '../../../../../../utils/i18n';
import { InputLabel, ValidationErrorList } from '../../../../../common/Inputs';
import { Column } from '../../../../../common/LayoutComponents';
import { EnumFilter } from '../../../../../common/Search/SearchBar';
import { RouteSearchFiltersInput } from '../../Types';

const testIds = { filter: 'RouteSearch::ExtraFilters::TypesOfLinesFilter' };

const options: ReadonlyArray<RouteTypeOfLineEnum | AllOptionEnum> = [
  AllOptionEnum.All,
  ...Object.values(RouteTypeOfLineEnum),
];

const uiNameMapper = mapLineTypeToUiName.extend({
  [AllOptionEnum.All]: (t) => t(($) => $.all),
});

const defaultValue: ReadonlyArray<RouteTypeOfLineEnum | AllOptionEnum> = [
  AllOptionEnum.All,
];

type TypesOfLinesFilterProps = {
  readonly className?: string;
  readonly disabled?: boolean;
};

export const TypesOfLinesFilter: FC<TypesOfLinesFilterProps> = ({
  className,
  disabled,
}) => {
  const {
    field: { onChange, onBlur, value },
  } = useController<RouteSearchFiltersInput, 'typesOfLines'>({
    name: 'typesOfLines',
    disabled,
  });

  return (
    <Column className={className}>
      <InputLabel<RouteSearchFiltersInput>
        fieldPath="typesOfLines"
        translationPrefix="routeSearch.fieldLabels"
      />

      <EnumFilter
        id="routeSearch.fieldLabels.typesOfLines"
        defaultValue={defaultValue}
        disabled={disabled}
        options={options}
        onBlur={onBlur}
        onChange={onChange}
        testId={testIds.filter}
        uiNameMapper={uiNameMapper}
        value={value}
      />

      <ValidationErrorList fieldPath="typesOfLines" />
    </Column>
  );
};
