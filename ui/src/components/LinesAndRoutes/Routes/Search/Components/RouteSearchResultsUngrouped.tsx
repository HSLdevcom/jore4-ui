import { FC } from 'react';
import { ResultSelection } from '../../../../common/Search/ResultSelection';
import { useRouteContinuations } from '../../../../common/Utils';
import { RouteSearchFiltersOutput, RouteSearchResult } from '../Types';
import { isRouteSelected } from '../Utils';
import { RouteSearchRouteRow } from './RouteSearchRouteRow';

const testIds = { results: 'RouteSearch::Results::Ungrouped' };

type RouteSearchResultsUngroupedProps = {
  readonly className?: string;
  readonly filters: RouteSearchFiltersOutput;
  readonly onToggleSelection: (id: string) => void;
  readonly resultSelection: ResultSelection;
  readonly results: ReadonlyArray<RouteSearchResult>;
};

export const RouteSearchResultsUngrouped: FC<
  RouteSearchResultsUngroupedProps
> = ({
  className,
  filters: { observationDate },
  onToggleSelection,
  resultSelection,
  results,
}) => {
  const hasContinuingVersion = useRouteContinuations(results);

  return (
    <table className={className}>
      <tbody data-testid={testIds.results}>
        {results.map((route) => (
          <RouteSearchRouteRow
            key={route.id}
            hasContinuingVersion={hasContinuingVersion(route)}
            isSelected={isRouteSelected(resultSelection, route)}
            line={route.line}
            observationDate={observationDate}
            onToggleSelection={onToggleSelection}
            route={route}
          />
        ))}
      </tbody>
    </table>
  );
};
