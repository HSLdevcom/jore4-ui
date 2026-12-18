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

export type RouteSearchFiltersInput = z.input<typeof routeSearchFiltersSchema>;
export type RouteSearchFiltersOutput = z.output<
  typeof routeSearchFiltersSchema
>;

export const defaultFilters: RouteSearchFiltersOutput = {
  query: '',
  searchFor: SearchFor.Routes,
  observationDate: today(),
  priorities: [Priority.Standard, ...temporaryPriorities],
  transportationModes: [AllOptionEnum.All],
  typesOfLines: [AllOptionEnum.All],
};

export function pickMeaningfulFilters(filters: RouteSearchFiltersOutput) {
  return omit(filters, ['observationDate', 'searchFor']);
}

export const emptyMeaningfulFilters = pickMeaningfulFilters(defaultFilters);
export function hasMeaningfulFilters(filters: RouteSearchFiltersOutput) {
  return !areEqual(emptyMeaningfulFilters, pickMeaningfulFilters(filters));
}
