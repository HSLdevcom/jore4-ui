import omit from 'lodash/omit';
import { z } from 'zod';
import {
  StopRegistryShelterElectricity,
  StopRegistryShelterType,
} from '../../../../generated/graphql';
import { Priority, temporaryPriorities } from '../../../../types/enums';
import {
  JoreStopRegistryTransportModeType,
  StopOwner,
  StopPlaceState,
} from '../../../../types/stop-registry';
import { AllOptionEnum, NullOptionEnum, areEqual } from '../../../../utils';
import { today } from '../../../../utils/time';
import {
  allEnum,
  instanceOfPlainDate,
  requiredString,
  zEnumArrayWithAll,
} from '../../../common/Forms';
import { SearchBy } from './SearchBy';
import { SearchFor } from './SearchFor';
import { knownMunicipalities } from './StringMunicipality';

const nullEnum = z.nativeEnum(NullOptionEnum);

function zMunicipalityEnumArray() {
  const municipalityEnum = z.enum(knownMunicipalities);
  return z.array(z.union([municipalityEnum, allEnum]));
}

function zEnumArrayWithAllAndNull<Elements extends z.core.util.EnumLike>(
  values: Elements,
) {
  return z.array(z.union([z.nativeEnum(values), allEnum, nullEnum]));
}

const infoSpotSize = z.object({
  width: z.number().min(0),
  height: z.number().min(0),
});

const pgIdType = z.union([z.string(), z.number(), z.bigint()]);

export const stopSearchFiltersSchema = z.object({
  query: requiredString,
  searchBy: z.nativeEnum(SearchBy),
  searchFor: z.nativeEnum(SearchFor),
  observationDate: instanceOfPlainDate,
  elyNumber: z.string().readonly(),
  municipalities: zMunicipalityEnumArray(),
  priorities: z.array(z.nativeEnum(Priority)).min(1),
  transportationMode: zEnumArrayWithAll(JoreStopRegistryTransportModeType),
  stopState: zEnumArrayWithAll(StopPlaceState),
  shelter: zEnumArrayWithAllAndNull(StopRegistryShelterType),
  electricity: zEnumArrayWithAllAndNull(StopRegistryShelterElectricity),
  infoSpots: z.array(z.union([infoSpotSize, allEnum, nullEnum])),
  stopOwner: zEnumArrayWithAll(StopOwner),

  // Extra filters:
  stopPlaces: z.array(pgIdType),
  quayIds: z.array(z.string()),
});

export type InfoSpotSizeInput = z.input<typeof infoSpotSize>;
export type InfoSpotSizeOutput = z.output<typeof infoSpotSize>;
export type PgIdTypeInput = z.input<typeof pgIdType>;
export type PgIdTypeOutput = z.output<typeof pgIdType>;
export type StopSearchFiltersInput = z.input<typeof stopSearchFiltersSchema>;
export type StopSearchFiltersOutput = z.output<typeof stopSearchFiltersSchema>;

export const defaultFilters: StopSearchFiltersOutput = {
  query: '',
  searchBy: SearchBy.LabelOrName,
  searchFor: SearchFor.Stops,
  observationDate: today(),
  elyNumber: '',
  municipalities: [AllOptionEnum.All],
  priorities: [Priority.Standard, ...temporaryPriorities],
  transportationMode: [AllOptionEnum.All],
  stopState: [AllOptionEnum.All],
  shelter: [AllOptionEnum.All],
  electricity: [AllOptionEnum.All],
  infoSpots: [AllOptionEnum.All],
  stopOwner: [AllOptionEnum.All],

  // Extra filters:
  stopPlaces: [],
  quayIds: [],
};

export function pickMeaningfulFilters(filters: StopSearchFiltersOutput) {
  return omit(filters, ['searchBy', 'searchFor']);
}

export const emptyMeaningfulFilters = pickMeaningfulFilters(defaultFilters);
export function hasMeaningfulFilters(filters: StopSearchFiltersOutput) {
  return !areEqual(emptyMeaningfulFilters, pickMeaningfulFilters(filters));
}
