import { gql } from '@apollo/client';
import compact from 'lodash/compact';
import { useMemo } from 'react';
import {
  OrderBy,
  ReusableComponentsVehicleModeEnum,
  RouteDirectionEnum,
  RouteRouteSearchOrderBy,
  RouteSearchLineFragment,
  RouteSearchRouteFragment,
  RouteTypeOfLineEnum,
  useSearchRoutesQuery,
} from '../../../../../generated/graphql';
import { PagingInfo, SortOrder } from '../../../../../types';
import { log, requireField } from '../../../../../utils';
import {
  RouteSearchFilters,
  RouteSearchLine,
  RouteSearchResult,
  SortRoutesBy,
  SortingInfo,
} from '../Types';
import { routeSearchFiltersToDBArgs } from './routeSearchFiltersToDBArgs';

const GQL_SEARCH_FOR_ROUTES = gql`
  query SearchRoutes(
    $args: route_search_for_routes_args!
    $orderBy: [route_route_search_order_by!]!
    $offset: Int!
    $limit: Int!
  ) {
    routes: route_search_for_routes(
      args: $args
      order_by: $orderBy
      offset: $offset
      limit: $limit
    ) {
      ...RouteSearchRoute
      ...RouteSearchLine
    }

    resultCount: route_search_for_routes_aggregate(args: $args) {
      aggregate {
        count
      }
    }
  }

  fragment RouteSearchRoute on route_route_search {
    route_id

    route_label
    route_variant
    route_direction
    route_name_fi

    route_validity_start
    route_validity_end
    route_priority

    route_last_changed
    route_last_changed_by
    route_version_comment

    # Does the route have any timetables?
    # Cross DB join, but we have proper paging and primary kwy = join,
    # so this should and does work fast enough.
    journey_patterns {
      journey_pattern_id

      timetables: journey_pattern_refs_aggregate(
        where: {
          vehicle_journeys: { journey_pattern_ref_id: { _is_null: false } }
        }
      ) {
        aggregate {
          count
        }
      }
    }
  }

  fragment RouteSearchLine on route_route_search {
    line_id

    line_label
    line_name_fi

    line_primary_vehicle_mode
    line_type_of_line

    line_validity_start
    line_validity_end
    line_priority

    line_last_changed
    line_last_changed_by
    line_version_comment
  }
`;

function sortOrderToOrderBy(
  sortOrder: SortOrder,
  nulls: 'first' | 'last' = 'last',
) {
  if (sortOrder === SortOrder.ASCENDING) {
    if (nulls === 'last') {
      return OrderBy.AscNullsLast;
    }

    return OrderBy.AscNullsFirst;
  }

  if (nulls === 'last') {
    return OrderBy.DescNullsLast;
  }

  return OrderBy.DescNullsFirst;
}

function getOrderBy({
  sortBy,
  sortOrder,
}: SortingInfo): Array<RouteRouteSearchOrderBy> {
  const direction = sortOrderToOrderBy(sortOrder);

  const byLineNumber: RouteRouteSearchOrderBy = {
    line_number: direction,
  };

  const byUniqueLabel: RouteRouteSearchOrderBy = {
    route_unique_label: direction,
  };

  // Only valid values in Db are InBound & OutBound → Mapped to 1 & 2 on ui.
  // Always list 1 before 2
  const byDirection: RouteRouteSearchOrderBy = {
    route_direction: OrderBy.Desc,
  };

  switch (sortBy) {
    case SortRoutesBy.NAME:
      return [{ line_name_fi: direction }, byUniqueLabel, byDirection];

    case SortRoutesBy.VALIDITY_START:
      return [
        byLineNumber,
        { route_validity_start: direction },
        byUniqueLabel,
        byDirection,
      ];

    case SortRoutesBy.VALIDITY_END:
      return [
        {
          // Nulls = Positive infinity
          route_validity_end:
            sortOrder === SortOrder.ASCENDING
              ? OrderBy.AscNullsLast
              : OrderBy.DescNullsFirst,
        },
        byLineNumber,
        byUniqueLabel,
        byDirection,
      ];

    case SortRoutesBy.CHANGED:
      return [{ route_last_changed: direction }, byUniqueLabel, byDirection];

    case SortRoutesBy.LABEL:
    default: // "Groups by line first"
      return [
        byLineNumber,
        { line_label: direction },
        byUniqueLabel,
        byDirection,
      ];
  }
}

type LimitAndOffset = {
  readonly limit: number;
  readonly offset: number;
};

function pagingInfoToLimitAndOffset({
  page,
  pageSize,
}: PagingInfo): LimitAndOffset {
  return {
    limit: pageSize,
    offset: (page - 1) * pageSize,
  };
}

function mapLine(raw: RouteSearchLineFragment): RouteSearchLine {
  return {
    id: requireField(raw, 'line_id'),

    label: requireField(raw, 'line_label'),
    nameFi: raw.line_name_fi ?? null,

    primaryVehicleMode: requireField(
      raw,
      'line_primary_vehicle_mode',
    ) as ReusableComponentsVehicleModeEnum,
    typeOfLine: requireField(raw, 'line_type_of_line') as RouteTypeOfLineEnum,

    validityStart: requireField(raw, 'line_validity_start'),
    validityEnd: raw.line_validity_end ?? null,
    priority: requireField(raw, 'line_priority'),

    lastChanged: requireField(raw, 'line_last_changed'),
    lastChangedBy: raw.line_last_changed_by ?? null,
    versionComment: raw.line_version_comment ?? null,
  };
}

function mapRoute(raw: RouteSearchRouteFragment): RouteSearchResult {
  return {
    id: requireField(raw, 'route_id'),

    label: requireField(raw, 'route_label'),
    variant: raw.route_variant ?? null,
    direction: requireField(raw, 'route_direction') as RouteDirectionEnum,
    nameFi: raw.route_name_fi ?? null,

    validityStart: requireField(raw, 'route_validity_start'),
    validityEnd: raw.route_validity_end ?? null,
    priority: requireField(raw, 'route_priority'),

    lastChanged: requireField(raw, 'route_last_changed'),
    lastChangedBy: raw.route_last_changed_by ?? null,
    versionComment: raw.route_version_comment ?? null,

    hasTimetables: raw.journey_patterns.some(
      (pattern) => (pattern.timetables.aggregate?.count ?? 0) > 0,
    ),

    line: mapLine(raw),
  };
}

type UseRouteSearchResultsParams = {
  readonly filters: RouteSearchFilters;
  readonly pagingInfo: PagingInfo;
  readonly skip: boolean;
  readonly sortingInfo: SortingInfo;
};

export function useRouteSearchResults({
  filters,
  pagingInfo,
  skip,
  sortingInfo,
}: UseRouteSearchResultsParams) {
  const { data, ...rest } = useSearchRoutesQuery({
    variables: {
      args: routeSearchFiltersToDBArgs(filters),
      orderBy: getOrderBy(sortingInfo),
      ...pagingInfoToLimitAndOffset(pagingInfo),
    },
    skip,
  });

  const routes: ReadonlyArray<RouteSearchResult> = useMemo(() => {
    const mapped = data?.routes.map((rawRoute, i) => {
      try {
        return mapRoute(rawRoute);
      } catch (e) {
        if (process.env.NODE_ENV !== 'production') {
          throw e;
        }

        log.error(`Failed to parse RouteSearch result row at index ${i}:`, e);
        return null;
      }
    });

    return compact(mapped);
  }, [data]);

  return {
    ...rest,
    routes,
    resultCount: data?.resultCount.aggregate?.count ?? 0,
  };
}
