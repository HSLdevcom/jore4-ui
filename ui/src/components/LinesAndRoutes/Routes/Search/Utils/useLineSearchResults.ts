import { gql } from '@apollo/client';
import compact from 'lodash/compact';
import { useMemo } from 'react';
import {
  OrderBy,
  RouteLineSearchOrderBy,
  useSearchLinesQuery,
} from '../../../../../generated/graphql';
import { PagingInfo, SortOrder } from '../../../../../types';
import { log } from '../../../../../utils';
import {
  RouteSearchFiltersOutput,
  RouteSearchLine,
  SortRoutesBy,
  SortingInfo,
} from '../Types';
import {
  mapLine,
  pagingInfoToLimitAndOffset,
  sortOrderToOrderBy,
} from './resultUtils';
import { routeSearchFiltersToDBArgs } from './routeSearchFiltersToDBArgs';

const GQL_SEARCH_FOR_LINES = gql`
  query SearchLines(
    $args: route_search_for_lines_args!
    $orderBy: [route_line_search_order_by!]!
    $offset: Int!
    $limit: Int!
  ) {
    lines: route_search_for_lines(
      args: $args
      order_by: $orderBy
      offset: $offset
      limit: $limit
    ) {
      ...LineSearchLine
    }

    resultCount: route_search_for_lines_aggregate(args: $args) {
      aggregate {
        count
      }
    }
  }

  fragment LineSearchLine on route_line_search {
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

function getOrderBy({
  sortBy,
  sortOrder,
}: SortingInfo): Array<RouteLineSearchOrderBy> {
  const direction = sortOrderToOrderBy(sortOrder);

  const byLineNumber: RouteLineSearchOrderBy = { line_number: direction };

  const byLabel: RouteLineSearchOrderBy = { line_label: direction };

  switch (sortBy) {
    case SortRoutesBy.NAME:
      return [{ line_name_fi: direction }, byLabel];

    case SortRoutesBy.VALIDITY_START:
      return [byLineNumber, { line_validity_start: direction }, byLabel];

    case SortRoutesBy.VALIDITY_END:
      return [
        {
          // Nulls = Positive infinity
          line_validity_end:
            sortOrder === SortOrder.ASCENDING
              ? OrderBy.AscNullsLast
              : OrderBy.DescNullsFirst,
        },
        byLineNumber,
        byLabel,
      ];

    case SortRoutesBy.CHANGED:
      return [{ line_last_changed: direction }, byLabel];

    case SortRoutesBy.LABEL:
    default: // "Groups by line first"
      return [byLineNumber, byLabel];
  }
}

type UseLineSearchResultsParams = {
  readonly filters: RouteSearchFiltersOutput;
  readonly pagingInfo: PagingInfo;
  readonly skip: boolean;
  readonly sortingInfo: SortingInfo;
};

export function useLineSearchResults({
  filters,
  pagingInfo,
  skip,
  sortingInfo,
}: UseLineSearchResultsParams) {
  const { data, ...rest } = useSearchLinesQuery({
    variables: {
      args: routeSearchFiltersToDBArgs(filters),
      orderBy: getOrderBy(sortingInfo),
      ...pagingInfoToLimitAndOffset(pagingInfo),
    },
    skip,
  });

  const lines: ReadonlyArray<RouteSearchLine> = useMemo(() => {
    const mapped = data?.lines.map((rawLine, i) => {
      try {
        return mapLine(rawLine);
      } catch (e) {
        if (process.env.NODE_ENV !== 'production') {
          throw e;
        }

        log.error(`Failed to parse LineSearch result row at index ${i}:`, e);
        return null;
      }
    });

    return compact(mapped);
  }, [data]);

  return {
    ...rest,
    lines,
    resultCount: data?.resultCount.aggregate?.count ?? 0,
  };
}
