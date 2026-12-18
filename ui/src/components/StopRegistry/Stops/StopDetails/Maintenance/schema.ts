import { z } from 'zod';

export const maintenanceDetailsFormSchema = z.object({
  stopOwner: z.string().nullable(),
  maintainers: z.object({
    owner: z.string().nullable(),
    maintenance: z.string().nullable(),
    winterMaintenance: z.string().nullable(),
    infoUpkeep: z.string().nullable(),
    cleaning: z.string().nullable(),
    shelterMaintenance: z.string().nullable(),
  }),
});

export type MaintenanceDetailsFormInputState = z.input<
  typeof maintenanceDetailsFormSchema
>;
export type MaintenanceDetailsFormOutputState = z.output<
  typeof maintenanceDetailsFormSchema
>;
