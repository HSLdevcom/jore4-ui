import omit from 'lodash/omit';
import { z } from 'zod';
import { RouteTypeOfLineEnum } from '../../../../../generated/graphql';
import { Priority } from '../../../../../types/enums';
import { JoreStopRegistryTransportModeType } from '../../../../../types/stop-registry';
import { AllOptionEnum, areEqual } from '../../../../../utils';
import { today } from '../../../../../utils/time';
import {
  instanceOfPlainDate,
  requiredString,
  zEnumArrayWithAll,
} from '../../../../common/Forms';

export const routeSearchFiltersSchema = z.object({
  query: requiredString,
  observationDate: instanceOfPlainDate,
  priorities: z.array(z.nativeEnum(Priority)).min(1),
  transportationModes: zEnumArrayWithAll(JoreStopRegistryTransportModeType),
  typesOfLines: zEnumArrayWithAll(RouteTypeOfLineEnum),
});

export type RouteSearchFilters = z.infer<typeof routeSearchFiltersSchema>;

export const defaultFilters: RouteSearchFilters = {
  query: '',
  observationDate: today(),
  priorities: [Priority.Standard, Priority.Temporary],
  transportationModes: [AllOptionEnum.All],
  typesOfLines: [AllOptionEnum.All],
};

export function pickMeaningfulFilters(filters: RouteSearchFilters) {
  return omit(filters, ['observationDate']);
}

export const emptyMeaningfulFilters = pickMeaningfulFilters(defaultFilters);
export function hasMeaningfulFilters(filters: RouteSearchFilters) {
  return !areEqual(emptyMeaningfulFilters, pickMeaningfulFilters(filters));
}
