import uniq from 'lodash/uniq';
import { FC } from 'react';
import {
  BatchUpdateSelection,
  ResultSelection,
} from '../../../../../common/Search/ResultSelection';
import { useRouteContinuations } from '../../../../../common/Utils';
import { RouteSearchFilters, RouteSearchResult } from '../../Types';
import { isRouteSelected } from '../../Utils';
import { RouteSearchRouteRow } from '../RouteSearchRouteRow';
import { groupRoutesByLine } from './groupRoutesByLine';
import { RouteSearchLineRow } from './RouteSearchLineRow';
import { useGetLineRouteIds } from './useGetLineRouteIds';

const testIds = {
  group: (label: string) => `RouteSearch::Results::Grouped::Line::${label}`,
};

type RouteSearchResultsGroupedByLineProps = {
  readonly className?: string;
  readonly filters: RouteSearchFilters;
  readonly onBatchUpdateSelection: BatchUpdateSelection;
  readonly onToggleSelection: (id: string) => void;
  readonly resultSelection: ResultSelection;
  readonly results: ReadonlyArray<RouteSearchResult>;
};

export const RouteSearchResultsGroupedByLine: FC<
  RouteSearchResultsGroupedByLineProps
> = ({
  className,
  filters,
  onBatchUpdateSelection,
  onToggleSelection,
  resultSelection,
  results,
}) => {
  const hasContinuingVersion = useRouteContinuations(results);
  const routesGroupedByLine = groupRoutesByLine(results);
  const getLineRouteIds = useGetLineRouteIds(filters, routesGroupedByLine);

  return (
    <table className={className}>
      {routesGroupedByLine.map(({ line, routes }) => (
        <tbody key={line.id} data-testid={testIds.group(line.label)}>
          <RouteSearchLineRow
            line={line}
            observationDate={filters.observationDate}
            onBatchUpdateSelection={onBatchUpdateSelection}
            resultSelection={resultSelection}
            routeLabels={uniq(routes.map((r) => r.label))}
            routeListing={getLineRouteIds(line)}
          />

          {routes.map((route) => (
            <RouteSearchRouteRow
              key={route.id}
              hasContinuingVersion={hasContinuingVersion(route)}
              isSelected={isRouteSelected(resultSelection, route)}
              onToggleSelection={onToggleSelection}
              line={line}
              observationDate={filters.observationDate}
              route={route}
            />
          ))}
        </tbody>
      ))}
    </table>
  );
};
