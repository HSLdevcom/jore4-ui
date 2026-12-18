import { RouteSearchForLinesArgs } from '../../../../../generated/graphql';
import { Priority, knownPriorityValues } from '../../../../../types/enums';
import {
  AllOptionEnum,
  convertArrayTypeForHasura,
  mapTransportModeToVehicleMode,
  queryToLike,
} from '../../../../../utils';
import { RouteSearchFiltersOutput } from '../Types';

// = Omit<RouteSearchForRoutesArgs, 'onLineIds'>
export type SharedRouteSearchArgs = RouteSearchForLinesArgs;

function cleanPriorities(priorities: ReadonlyArray<Priority>) {
  const allSelected =
    knownPriorityValues.length === priorities.length &&
    knownPriorityValues.every((prio) => priorities.includes(prio));

  if (allSelected) {
    return [];
  }

  return priorities;
}

function cleanArrayWithAll<T>(arr: ReadonlyArray<T | AllOptionEnum>) {
  if (arr.includes(AllOptionEnum.All)) {
    return [];
  }

  return arr as unknown as ReadonlyArray<T>;
}

function toSqlArrayArg(arr: ReadonlyArray<unknown>): string | undefined {
  if (arr.length === 0) {
    return undefined; // Don't include in the DB fn args at all
  }

  return convertArrayTypeForHasura(arr);
}

export function routeSearchFiltersToDBArgs(
  filters: RouteSearchFiltersOutput,
): SharedRouteSearchArgs {
  return {
    query: queryToLike(`${filters.query}*`),
    observationDate: filters.observationDate,
    priorities: toSqlArrayArg(cleanPriorities(filters.priorities)),
    transportationModes: toSqlArrayArg(
      cleanArrayWithAll(filters.transportationModes).map(
        mapTransportModeToVehicleMode,
      ),
    ),
    typesOfLines: toSqlArrayArg(cleanArrayWithAll(filters.typesOfLines)),
  };
}
