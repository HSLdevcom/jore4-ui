import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { twMerge } from 'tailwind-merge';
import { Row, Visible } from '../../../../../common/LayoutComponents';
import { ExpandedSearchButtons } from '../../../../../common/Search';
import { LineAndRoutePropertyFilters } from './LineAndRoutePropertyFilters';

const testIds = { prefix: 'RouteSearch::ExtraFilters' };

type ExtraFiltersProps = {
  readonly className?: string;
  readonly id: string;
  readonly searchIsExpanded: boolean;
};

export const ExtraFilters: FC<ExtraFiltersProps> = ({
  className,
  id,
  searchIsExpanded,
}) => {
  const { t } = useTranslation();

  return (
    <Visible visible={searchIsExpanded}>
      <div
        id={id}
        className={twMerge(
          'space-y-5 border-2 border-background p-8',
          className,
        )}
      >
        <h2>{t(($) => $.search.advancedSearchTitle)}</h2>

        <Row className="flex flex-wrap xl:flex-nowrap">
          <LineAndRoutePropertyFilters className="border-b border-background pb-5 xl:w-2/3 xl:border-r xl:border-b-0 xl:pr-5 xl:pb-0" />

          <div className="sm:w-full xl:w-1/3" />
        </Row>
      </div>

      <ExpandedSearchButtons
        testIdPrefix={testIds.prefix}
        searchButtonType="submit"
        onSearch={undefined}
      />
    </Visible>
  );
};
