import { useMemo } from 'react';
import { RouteSearchLine, RouteSearchResult } from '../../Types';

function last<T>(arr: ReadonlyArray<T>): T {
  return arr[arr.length - 1];
}

type RoutesGroupedByLineMut = {
  readonly line: RouteSearchLine;
  readonly routes: Array<RouteSearchResult>;
};

export type RoutesGroupedByLine = {
  readonly line: RouteSearchLine;
  readonly routes: ReadonlyArray<RouteSearchResult>;
};

export function useGroupRoutesByLine(
  results: ReadonlyArray<RouteSearchResult>,
): Array<RoutesGroupedByLine> {
  return useMemo(
    () =>
      results.reduce((groups, result) => {
        if (groups.length === 0) {
          groups.push({
            line: result.line,
            routes: [result],
          });
        } else {
          const lastLineId = last(groups).line.id;
          if (lastLineId === result.line.id) {
            groups[groups.length - 1].routes.push(result);
          } else {
            groups.push({
              line: result.line,
              routes: [result],
            });
          }
        }

        return groups;
      }, [] as Array<RoutesGroupedByLineMut>),
    [results],
  );
}
