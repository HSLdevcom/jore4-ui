import {
  LineSearchLineFragment,
  OrderBy,
  ReusableComponentsVehicleModeEnum,
  RouteDirectionEnum,
  RouteSearchLineFragment,
  RouteSearchRouteFragment,
  RouteTypeOfLineEnum,
} from '../../../../../generated/graphql';
import { PagingInfo, SortOrder } from '../../../../../types';
import { requireField } from '../../../../../utils';
import { RouteSearchLine, RouteSearchResult } from '../Types';

export function sortOrderToOrderBy(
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

export type LimitAndOffset = {
  readonly limit: number;
  readonly offset: number;
};

export function pagingInfoToLimitAndOffset({
  page,
  pageSize,
}: PagingInfo): LimitAndOffset {
  return {
    limit: pageSize,
    offset: (page - 1) * pageSize,
  };
}

export function mapLine(
  raw: RouteSearchLineFragment | LineSearchLineFragment,
): RouteSearchLine {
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

export function mapRoute(raw: RouteSearchRouteFragment): RouteSearchResult {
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
