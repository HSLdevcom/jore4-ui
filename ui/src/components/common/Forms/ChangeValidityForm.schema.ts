import {
  PriorityFormInputState,
  PriorityFormOutputState,
  priorityFormSchema,
} from './PriorityForm.schema';
import {
  ValidityPeriodFormInputState,
  ValidityPeriodFormOutputState,
  validityPeriodFormSchema,
} from './ValidityPeriodForm.schema';

export const changeValidityFormSchema =
  validityPeriodFormSchema.merge(priorityFormSchema);

export type ChangeValidityFormInputState = ValidityPeriodFormInputState &
  PriorityFormInputState;

export type ChangeValidityFormOutputState = ValidityPeriodFormOutputState &
  PriorityFormOutputState;
