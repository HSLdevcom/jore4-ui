import { z } from 'zod';
import { RouteTypeOfLineEnum } from '../../../../generated/graphql';
import { SubstituteDayOfWeek } from '../../../../types/enums';
import {
  requiredDate,
  requiredInterval,
  requiredString,
  zEnumArrayWithAll,
} from '../../../common/Forms';

const periodSchema = z.object({
  periodId: z.string().optional(),
  periodName: requiredString,
  beginDate: requiredDate,
  endDate: requiredDate,
  beginTime: requiredInterval,
  endTime: requiredInterval,
  substituteDayOfWeek: z.nativeEnum(SubstituteDayOfWeek),
  lineTypes: zEnumArrayWithAll(RouteTypeOfLineEnum),
  toBeDeleted: z.boolean(),
  isPreset: z.boolean(),
});

export const schema = z.object({
  periods: periodSchema.array(),
});

export type PeriodTypeInput = z.input<typeof periodSchema>;
export type PeriodTypeOutput = z.output<typeof periodSchema>;
export type CommonSubstitutePeriodType = Omit<
  PeriodTypeOutput,
  'beginTime' | 'endTime'
> & {
  beginTime?: never;
  endTime?: never;
};

export type FormInputState = z.input<typeof schema>;
export type FormOutputState = z.output<typeof schema>;
