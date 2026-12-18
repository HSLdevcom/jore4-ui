import { z } from 'zod';
import {
  reasonForChangeFormSchema,
  refineValidityPeriodSchema,
  validityPeriodFormSchema,
} from '../../../../../common/Forms';

export const terminalValidityFormSchema = z
  .object({})
  .merge(reasonForChangeFormSchema)
  .merge(validityPeriodFormSchema)
  .superRefine(refineValidityPeriodSchema);

export type TerminalValidityFormInputState = z.input<
  typeof terminalValidityFormSchema
>;
export type TerminalValidityFormOutputState = z.output<
  typeof terminalValidityFormSchema
>;
