import { FC } from 'react';
import { twMerge } from 'tailwind-merge';
import { Column, Row } from '../../../../../common/LayoutComponents';
import {
  ExtraFiltersToggle,
  ObservationDateFilter,
  SearchQueryFilter,
} from '../../../../../common/Search/SearchBar';
import { RouteSearchFiltersOutput } from '../../Types';
import { SearchForDropdown } from './SearchForDropdown';

const testIds = {
  queryPrefix: 'RouteSearch::BasicFilters::Query',
  extraFiltersPrefix: 'RouteSearch::BasicFilters::ExtraFilters',
  observationDateFilter: 'RouteSearch::BasicFilters::ObservationDateFilter',
};

type BasicFilterProps = {
  readonly className?: string;
  readonly extraFiltersId: string;
  readonly searchIsExpanded: boolean;
  readonly toggleSearchIsExpanded: () => void;
};

export const BasicFilters: FC<BasicFilterProps> = ({
  className,
  extraFiltersId,
  searchIsExpanded,
  toggleSearchIsExpanded,
}) => {
  return (
    <Column
      className={twMerge('items-stretch bg-background px-10 py-4', className)}
    >
      <Row className="justify-center gap-x-4">
        <ObservationDateFilter
          className="min-w-40"
          testId={testIds.observationDateFilter}
        />
        <SearchForDropdown className="min-w-40 xl:w-1/6" />
        <SearchQueryFilter<RouteSearchFiltersOutput>
          testIdPrefix={testIds.queryPrefix}
          fieldPath="query"
          translationPrefix="routeSearch.fieldLabels"
          className="w-4/6 xl:w-2/6"
        />

        <ExtraFiltersToggle
          className="mt-[25px]"
          extraFiltersId={extraFiltersId}
          searchIsExpanded={searchIsExpanded}
          toggleSearchIsExpanded={toggleSearchIsExpanded}
          testIdPrefix={testIds.extraFiltersPrefix}
        />
      </Row>
    </Column>
  );
};
