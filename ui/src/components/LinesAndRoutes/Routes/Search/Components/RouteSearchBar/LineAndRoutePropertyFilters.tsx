import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { twJoin, twMerge } from 'tailwind-merge';
import { Row } from '../../../../../common/LayoutComponents';
import {
  PriorityFilter,
  TransportationModeFilter,
} from '../../../../../common/Search/SearchBar';
import { RouteSearchFiltersOutput } from '../../Types';
import { TypesOfLinesFilter } from './TypesOfLinesFilter';

const testIds = { prefix: 'RouteSearch::ExtraFilters' };

// Generic filters: each filter should be 1/3 of the available space wide.
// -1rem for each gap between filters.
// When the screen is smaller than xl-size, we move the future sister element,
// <MetaFilters> from the right side below those filters. So between lx and lg,
// we can fit 4 filters side by side, but when the screen is again below lg in
// size, we switch to 3 column mode.
// In sm size, we can only fit 2 filters per row.

// Sizing of <TransportationModeFilter>, <PriorityFilter>, <MunicipalityFilter>:
// In sm size: Elements get reordered visually: Mode and Municipality on 1st row
// with width of 1/2, Prio on its own on the 2nd row with automatic size.
// In md size: we can only fit Mode and Prio filters side-by-side, Municipality
// will be wrapped down to the row below.
// In lg size: we can't properly fit 4 filters on the top row, so Mode and
// Municipality filters will respect the 1/4 size, but Priority will hog 2/4 of
// space for itself (right margin: auto)
// In +xl size: Mode 1/3 width, Prio auto width, Municipality gets minimized to
// the remaining size.

export const smBasis = 'sm:basis-[calc((100%-1rem)/2)]'; // 2 cols, 1 gap
export const mdBasis = 'md:basis-[calc((100%-2rem)/3)]'; // 3 cols, 2 gaps
export const lgBasis = 'lg:basis-[calc((100%-3rem)/4)]'; // 4 cols, 3 gaps
const xlBasis = 'xl:basis-[calc((100%-2rem)/3)]'; // 3 cols, 2 gaps

const genericFilterSizing = twJoin(smBasis, mdBasis, lgBasis, xlBasis);

type LineAndRoutePropertyFiltersProps = {
  readonly className?: string;
};

export const LineAndRoutePropertyFilters: FC<
  LineAndRoutePropertyFiltersProps
> = ({ className }) => {
  const { t } = useTranslation();

  return (
    <Row className={twMerge('flex-wrap justify-start gap-4', className)}>
      <TransportationModeFilter<RouteSearchFiltersOutput>
        testIdPrefix={testIds.prefix}
        label={t(($) => $.routeSearch.fieldLabels.transportModes)}
        fieldPath="transportationModes"
        className={twJoin('sm:-order-2 md:order-0', genericFilterSizing)}
      />
      <PriorityFilter<RouteSearchFiltersOutput>
        testIdPrefix={testIds.prefix}
        translationPrefix="routeSearch.fieldLabels"
        fieldPath="priorities"
        className="mr-auto"
      />
      <TypesOfLinesFilter
        className={twJoin(
          'sm:-order-1 md:order-0 xl:max-w-[calc((100%-2rem)/3)] xl:min-w-30 xl:grow xl:basis-auto',
          smBasis,
          mdBasis,
          lgBasis,
        )}
      />
    </Row>
  );
};
