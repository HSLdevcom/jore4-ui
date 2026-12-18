import { z } from 'zod';
import { RouteDirection } from '../../../types/RouteDirection';
import {
  ChangeValidityFormInputState,
  ChangeValidityFormOutputState,
  changeValidityFormSchema,
  localizedStringRequired,
  nullablePositiveNumber,
  refineValidityPeriodSchema,
  requiredString,
  requiredUuid,
} from '../../common/Forms';

const namesSchema = z.object({
  name: localizedStringRequired,
  shortName: localizedStringRequired,
});

// Keep in sync with: EditedRouteMetadata in ui/src/redux/slices/mapRouteEditor.ts
export const routeFormSchema = z
  .object({
    label: requiredString,
    finnishName: requiredString,
    onLineId: requiredUuid,
    direction: z.nativeEnum(RouteDirection),
    origin: namesSchema.required(),
    destination: namesSchema.required(),
    variant: nullablePositiveNumber,
    accountingDistance: nullablePositiveNumber,
    versionComment: z.string().optional(),
    isDeadRun: z.boolean().optional(),
  })
  .merge(changeValidityFormSchema)
  .superRefine(refineValidityPeriodSchema);

export type RouteFormInputState = z.input<typeof routeFormSchema> &
  ChangeValidityFormInputState;
export type RouteFormOutputState = z.output<typeof routeFormSchema> &
  ChangeValidityFormOutputState;
