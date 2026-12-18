import { z } from 'zod';
import {
  reasonForChangeFormSchema,
  refineValidityPeriodSchema,
  validityPeriodFormSchema,
} from '../../../../common/Forms';

export const stopAreaVersionSchema = z
  .object({})
  .merge(reasonForChangeFormSchema)
  .merge(validityPeriodFormSchema)
  .superRefine(refineValidityPeriodSchema);

export type StopAreaVersionFormInputState = z.input<
  typeof stopAreaVersionSchema
>;
export type StopAreaVersionFormOutputState = z.output<
  typeof stopAreaVersionSchema
>;
