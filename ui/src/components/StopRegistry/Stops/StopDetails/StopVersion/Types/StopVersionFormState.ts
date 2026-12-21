import { z } from 'zod';
import {
  priorityFormSchema,
  reasonForChangeFormSchema,
  refineValidityPeriodSchema,
  validityPeriodFormSchema,
} from '../../../../../common/Forms';

export const stopVersionSchema = z
  .object({})
  .merge(reasonForChangeFormSchema)
  .merge(validityPeriodFormSchema)
  .merge(z.object({ validityRangeIsValidVirtualField: z.void().optional() }))
  .merge(priorityFormSchema)
  .superRefine(refineValidityPeriodSchema);

export type StopVersionFormInputState = z.input<typeof stopVersionSchema>;
export type StopVersionFormOutputState = z.output<typeof stopVersionSchema>;
