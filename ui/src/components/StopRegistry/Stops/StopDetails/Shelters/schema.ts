import { z } from 'zod';
import {
  ShelterEquipmentDetailsFragment,
  StopRegistryShelterCondition,
  StopRegistryShelterElectricity,
  StopRegistryShelterType,
} from '../../../../../generated/graphql';
import {
  createNullableEnum,
  nullableBoolean,
  nullablePositiveNumber,
} from '../../../../common/Forms';

const shelterSchema = z.object({
  shelterId: z.string().nullable(),
  shelterNumber: nullablePositiveNumber,
  shelterType: createNullableEnum<StopRegistryShelterType>(),
  shelterElectricity: createNullableEnum<StopRegistryShelterElectricity>(),
  shelterLighting: nullableBoolean,
  shelterCondition: createNullableEnum<StopRegistryShelterCondition>(),
  timetableCabinets: nullablePositiveNumber,
  trashCan: nullableBoolean,
  shelterHasDisplay: nullableBoolean,
  bicycleParking: nullableBoolean,
  leaningRail: nullableBoolean,
  outsideBench: nullableBoolean,
  shelterFasciaBoardTaping: nullableBoolean,
  shelterExternalId: z.string().nullable(),
  shelterNetexId: z.string().nullable(),
  toBeDeleted: z.boolean(),
});

export const sheltersFormSchema = z.object({
  shelters: z.array(shelterSchema),
});

export type ShelterInputState = z.input<typeof shelterSchema>;
export type ShelterOutputState = z.output<typeof shelterSchema>;
export type SheltersFormInputState = z.input<typeof sheltersFormSchema>;
export type SheltersFormOutputState = z.output<typeof sheltersFormSchema>;

export function mapShelterDataToFormState(
  shelter: ShelterEquipmentDetailsFragment,
): ShelterOutputState {
  return {
    shelterId: shelter.id ?? null,
    shelterNumber: shelter.shelterNumber ?? null,
    shelterType: shelter.shelterType ?? null,
    shelterElectricity: shelter.shelterElectricity ?? null,
    shelterLighting: shelter.shelterLighting ?? null,
    shelterCondition: shelter.shelterCondition ?? null,
    timetableCabinets: shelter.timetableCabinets ?? null,
    trashCan: shelter.trashCan ?? null,
    shelterHasDisplay: shelter.shelterHasDisplay ?? null,
    bicycleParking: shelter.bicycleParking ?? null,
    leaningRail: shelter.leaningRail ?? null,
    outsideBench: shelter.outsideBench ?? null,
    shelterFasciaBoardTaping: shelter.shelterFasciaBoardTaping ?? null,
    shelterExternalId: shelter.shelterExternalId ?? null,
    shelterNetexId: shelter.id ?? null,
    toBeDeleted: false,
  };
}
