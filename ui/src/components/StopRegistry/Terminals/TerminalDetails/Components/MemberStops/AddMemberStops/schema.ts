import { z } from 'zod';
import { selectedStopSchema } from '../../../../../Components/SelectMemberStops/common';

export const terminalAddStopsFormSchema = z.object({
  selectedStops: z.array(selectedStopSchema).default([]),
});

export type TerminalAddStopsFormInputState = z.input<
  typeof terminalAddStopsFormSchema
>;
export type TerminalAddStopsFormOutputState = z.output<
  typeof terminalAddStopsFormSchema
>;
