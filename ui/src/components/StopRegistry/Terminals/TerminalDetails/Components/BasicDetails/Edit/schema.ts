import { z } from 'zod';
import {
  ValidityPeriodFormInputState,
  ValidityPeriodFormOutputState,
  refineValidityPeriodSchema,
  requiredNumber,
  requiredString,
  validityPeriodFormSchema,
} from '../../../../../../common/Forms';
import { selectedStopSchema } from '../../../../../Components/SelectMemberStops/common';
import { TerminalType } from '../../../../../Types/TerminalType';

export const terminalFormSchema = z
  .object({
    description: z.object({
      lang: z.string().nullable(),
      value: z.string().nullable(),
    }),
    nameLongFin: z.string().optional(),
    nameLongSwe: z.string().optional(),
    abbreviationFin: z.string().optional(),
    abbreviationSwe: z.string().optional(),
    abbreviationEng: z.string().optional(),
    nameLongEng: z.string().optional(),
    nameEng: z.string().optional(),
    nameSwe: z.string().optional(),
    privateCode: requiredString,
    name: requiredString,
    terminalType: z.nativeEnum(TerminalType).optional(),
    departurePlatforms: z.string().optional(),
    arrivalPlatforms: z.string().optional(),
    loadingPlatforms: z.string().optional(),
    electricCharging: z.string().optional(),
    latitude: requiredNumber.min(-180).max(180),
    longitude: requiredNumber.min(-180).max(180),
    selectedStops: z.array(selectedStopSchema).min(1),
  })
  .merge(validityPeriodFormSchema)
  .superRefine(refineValidityPeriodSchema);

export type TerminalFormInputState = z.input<typeof terminalFormSchema> &
  ValidityPeriodFormInputState;
export type TerminalFormOutputState = z.output<typeof terminalFormSchema> &
  ValidityPeriodFormOutputState;
