import omit from 'lodash/omit';
import { z } from 'zod';
import { RouteTypeOfLineEnum } from '../../../../../generated/graphql';
import { Priority, temporaryPriorities } from '../../../../../types/enums';
import { JoreStopRegistryTransportModeType } from '../../../../../types/stop-registry';
import { AllOptionEnum, areEqual } from '../../../../../utils';
import { today } from '../../../../../utils/time';
import {
  instanceOfPlainDate,
  requiredString,
  zEnumArrayWithAll,
} from '../../../../common/Forms';
import { SearchFor } from './SearchFor';

export const routeSearchFiltersSchema = z.object({
  query: requiredString,
  searchFor: z.nativeEnum(SearchFor),
  observationDate: instanceOfPlainDate,
  priorities: z.array(z.nativeEnum(Priority)).min(1),
  transportationModes: zEnumArrayWithAll(JoreStopRegistryTransportModeType),
  typesOfLines: zEnumArrayWithAll(RouteTypeOfLineEnum),
});

export type RouteSearchFilters = z.infer<typeof routeSearchFiltersSchema>;

export const defaultFilters: RouteSearchFilters = {
  query: '',
  searchFor: SearchFor.Routes,
  observationDate: today(),
  priorities: [Priority.Standard, ...temporaryPriorities],
  transportationModes: [AllOptionEnum.All],
  typesOfLines: [AllOptionEnum.All],
};

export function pickMeaningfulFilters(filters: RouteSearchFilters) {
  return omit(filters, ['observationDate', 'searchFor']);
}

export const emptyMeaningfulFilters = pickMeaningfulFilters(defaultFilters);
export function hasMeaningfulFilters(filters: RouteSearchFilters) {
  return !areEqual(emptyMeaningfulFilters, pickMeaningfulFilters(filters));
}
