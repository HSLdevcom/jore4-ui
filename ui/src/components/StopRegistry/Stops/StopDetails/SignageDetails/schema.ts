import { z } from 'zod';
import { StopPlaceSignType } from '../../../../../types/stop-registry';
import { nullablePositiveNumber } from '../../../../common/Forms';

export const signageDetailsFormSchema = z.object({
  signType: z.nativeEnum(StopPlaceSignType).optional().nullable(),
  numberOfFrames: nullablePositiveNumber,
  replacesRailSign: z.boolean().optional().nullable(),
  signageInstructionExceptions: z.string().optional().nullable(),
});

export type SignageDetailsFormInputState = z.input<
  typeof signageDetailsFormSchema
>;
export type SignageDetailsFormOutputState = z.output<
  typeof signageDetailsFormSchema
>;
