import { z } from 'zod';
import {
  refineValidityPeriodSchema,
  validityPeriodFormSchema,
} from '../../../../common/Forms';

export const selectedStopSchema = z
  .object({
    stopPlaceId: z.string(),
    stopPlaceParentId: z.string().nullable(),
    name: z.string(),
    quayId: z.string(),
    publicCode: z.string(),
  })
  .merge(validityPeriodFormSchema)
  .superRefine(refineValidityPeriodSchema);

export type SelectedStopInput = z.input<typeof selectedStopSchema>;
export type SelectedStopOutput = z.output<typeof selectedStopSchema>;
