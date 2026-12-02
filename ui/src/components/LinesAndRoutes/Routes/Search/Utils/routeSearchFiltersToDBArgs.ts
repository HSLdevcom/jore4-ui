import { RouteSearchForRoutesArgs } from '../../../../../generated/graphql';
import { Priority, knownPriorityValues } from '../../../../../types/enums';
import {
  AllOptionEnum,
  convertArrayTypeForHasura,
  mapTransportModeToVehicleMode,
  queryToLike,
} from '../../../../../utils';
import { RouteSearchFilters } from '../Types';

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

export function routeSearchFiltersToDBArgs(
  filters: RouteSearchFilters,
): RouteSearchForRoutesArgs {
  return {
    query: queryToLike(`${filters.query}*`),
    observationDate: filters.observationDate,
    priorities: convertArrayTypeForHasura(cleanPriorities(filters.priorities)),
    transportationModes: convertArrayTypeForHasura(
      cleanArrayWithAll(filters.transportationModes).map(
        mapTransportModeToVehicleMode,
      ),
    ),
    typesOfLines: convertArrayTypeForHasura(
      cleanArrayWithAll(filters.typesOfLines),
    ),
  };
}
