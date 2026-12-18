import { z } from 'zod';
import { TimetablePriority } from '../../../../types/enums';
import { timetableImportStrategyFormSchema } from './TimetableImportStrategyForm';
import { timetablesImportPriorityFormSchema } from './TimetablesImportPriorityForm';

export const timetablesImportFormSchema =
  timetablesImportPriorityFormSchema.merge(timetableImportStrategyFormSchema);
export type FormInputState = z.input<typeof timetablesImportFormSchema>;
export type FormOutputState = z.output<typeof timetablesImportFormSchema>;

const defaultValues: Partial<FormInputState> = {
  timetableImportStrategy: 'replace',
  // No default for priority, this is on purpose: design decision.
};
export function getDefaultValues({
  importingSomeSpecialDays,
}: {
  importingSomeSpecialDays: boolean;
}): Partial<FormInputState> {
  if (importingSomeSpecialDays) {
    return {
      ...defaultValues,
      priority: TimetablePriority.Special,
    };
  }
  return defaultValues;
}
