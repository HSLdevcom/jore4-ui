import { TFunction } from 'i18next';
import { FC } from 'react';
import { useController } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { EnumDropdown } from '../../../../../common/Dropdowns';
import { InputLabel } from '../../../../../common/Inputs';
import { Column } from '../../../../../common/LayoutComponents';
import { RouteSearchFiltersInput, SearchFor } from '../../Types';

const testIds = { searchFor: 'RouteSearch::BasicFilters::SearchFor' };

export function trSearchFor(t: TFunction, searchFor: SearchFor): string | null {
  switch (searchFor) {
    case SearchFor.Routes:
      return t(($) => $.routeSearch.searchFor.routes);

    case SearchFor.Lines:
      return t(($) => $.routeSearch.searchFor.lines);

    default:
      return null;
  }
}

type SearchForDropdownProps = { readonly className?: string };

export const SearchForDropdown: FC<SearchForDropdownProps> = ({
  className,
}) => {
  const { t } = useTranslation();

  const {
    field: { onChange, ...controls },
  } = useController<RouteSearchFiltersInput, 'searchFor'>({
    name: 'searchFor',
  });

  return (
    <Column className={className}>
      <InputLabel
        fieldPath="searchFor"
        translationPrefix="routeSearch.fieldLabels"
      />
      <EnumDropdown<SearchFor>
        placeholder=""
        enumType={SearchFor}
        onChange={onChange}
        testId={testIds.searchFor}
        uiNameMapper={(key) => trSearchFor(t, key) ?? ''}
        {...controls}
      />
    </Column>
  );
};
