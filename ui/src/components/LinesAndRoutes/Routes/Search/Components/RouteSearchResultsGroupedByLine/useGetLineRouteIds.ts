import { ApolloClient, gql, useApolloClient } from '@apollo/client';
import mapValues from 'lodash/mapValues';
import uniq from 'lodash/uniq';
import {
  Dispatch,
  SetStateAction,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  ResolveLineRouteIdsForSearchDocument,
  ResolveLineRouteIdsForSearchQuery,
  ResolveLineRouteIdsForSearchQueryVariables,
} from '../../../../../../generated/graphql';
import { convertArrayTypeForHasura, log } from '../../../../../../utils';
import { RouteSearchFilters, WithId } from '../../Types';
import { routeSearchFiltersToDBArgs } from '../../Utils';
import { RoutesGroupedByLine } from './groupRoutesByLine';

const GQL_RESOLVE_LINE_ROUTE_IDS = gql`
  query ResolveLineRouteIdsForSearch($args: route_search_for_routes_args!) {
    idPairs: route_search_for_routes(args: $args) {
      routeId: route_id
      lineId: line_id
    }
  }
`;

export type LineRouteListing = {
  readonly allKnown: boolean;
  readonly routeIds: ReadonlyArray<UUID>;
};

const emptyRouteListing: LineRouteListing = { allKnown: false, routeIds: [] };

type LineRouteListings = { readonly [key: UUID]: LineRouteListing };

export type GetLineRouteIdsFn = (line: WithId) => LineRouteListing;
type SetLineRouteIdsFn = (lineId: UUID, routeIds: ReadonlyArray<UUID>) => void;

function updateLineRouteListings(
  lineRouteListings: LineRouteListings,
  routesByLines: ReadonlyArray<RoutesGroupedByLine>,
) {
  const lastLineIndex = routesByLines.length - 1;

  return routesByLines.reduce(
    (listings, { line: { id: lineId }, routes }, lineIndex) => {
      const allKnown = lineIndex < lastLineIndex;
      const routeIds = routes.map((it) => it.id);

      if (lineId in listings) {
        const previousIds = listings[lineId].routeIds;
        return {
          ...lineRouteListings,
          [lineId]: { allKnown, routeIds: uniq([...previousIds, ...routeIds]) },
        };
      }

      return { ...listings, [lineId]: { allKnown, routeIds } };
    },
    lineRouteListings,
  );
}

async function fetchAndProcessIds(
  apollo: ApolloClient,
  filters: RouteSearchFilters,
  fetchRoutesForLines: ReadonlyArray<UUID>,
): Promise<LineRouteListings | null> {
  if (fetchRoutesForLines.length === 0) {
    return null;
  }

  const {
    data: { idPairs },
  } = await apollo.query<
    ResolveLineRouteIdsForSearchQuery,
    ResolveLineRouteIdsForSearchQueryVariables
  >({
    query: ResolveLineRouteIdsForSearchDocument,
    variables: {
      args: {
        ...routeSearchFiltersToDBArgs(filters),
        onLineIds: convertArrayTypeForHasura(fetchRoutesForLines),
      },
    },
    fetchPolicy: 'network-only',
  });

  const results: { [key: UUID]: Array<UUID> } = {};
  for (const { lineId, routeId } of idPairs) {
    if (lineId && routeId) {
      (results[lineId] ??= []).push(routeId);
    }
  }

  return mapValues(results, (routeIds) => ({ allKnown: true, routeIds }));
}

function useFetchMissingRouteIds(
  filters: RouteSearchFilters,
  lineRouteListings: LineRouteListings,
  setLineRouteListings: Dispatch<SetStateAction<LineRouteListings>>,
) {
  const apollo = useApolloClient();

  const fetchRoutesForLines = useMemo(
    () =>
      Object.entries(lineRouteListings)
        .filter(([, { allKnown }]) => !allKnown)
        .map(([lineId]) => lineId),
    [lineRouteListings],
  );

  useEffect(() => {
    let canceled = false;

    fetchAndProcessIds(apollo, filters, fetchRoutesForLines)
      .then((results) => {
        if (!canceled && results) {
          setLineRouteListings((p) => ({ ...p, ...results }));
        }
      })
      .catch((error) =>
        log.error(
          `Failed to resolve Route IDs for lines: ${fetchRoutesForLines}`,
          error,
        ),
      );

    return () => {
      canceled = true;
    };
  }, [apollo, filters, fetchRoutesForLines, setLineRouteListings]);
}

export function useGetLineRouteIds(
  filters: RouteSearchFilters,
  routesByLines: ReadonlyArray<RoutesGroupedByLine>,
): GetLineRouteIdsFn {
  const [lineRouteListings, setLineRouteListings] = useState<LineRouteListings>(
    {},
  );

  useEffect(
    () =>
      setLineRouteListings((p) => updateLineRouteListings(p, routesByLines)),
    [routesByLines],
  );

  useFetchMissingRouteIds(filters, lineRouteListings, setLineRouteListings);

  return (line: WithId) => lineRouteListings[line.id] ?? emptyRouteListing;
}
