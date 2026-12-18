import { z } from 'zod';
import { Priority } from '../../../types/enums';

export const priorityFormSchema = z.object({
  priority: z.nativeEnum(Priority),
});

export type PriorityFormInputState = z.input<typeof priorityFormSchema>;
export type PriorityFormOutputState = z.output<typeof priorityFormSchema>;
