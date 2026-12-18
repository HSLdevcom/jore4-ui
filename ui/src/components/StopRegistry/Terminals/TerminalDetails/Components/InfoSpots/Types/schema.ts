import { z } from 'zod';
import { infoSpotSchema } from '../../../../../Components/InfoSpots';

export const terminalInfoSpotSchema = z
  .object({
    latitude: z.number(),
    longitude: z.number(),
  })
  .merge(infoSpotSchema);

export type TerminalInfoSpotFormInputState = z.input<
  typeof terminalInfoSpotSchema
>;
export type TerminalInfoSpotFormOutputState = z.output<
  typeof terminalInfoSpotSchema
>;
