import { z } from 'zod';

export const alternativeNamesFormSchema = z.object({
  nameLongFin: z.string().optional(),
  nameLongSwe: z.string().optional(),
  abbreviationFin: z.string().optional(),
  abbreviationSwe: z.string().optional(),
  abbreviationEng: z.string().optional(),
  nameLongEng: z.string().optional(),
  nameEng: z.string().optional(),
});

export type AlternativeNamesInputState = z.input<
  typeof alternativeNamesFormSchema
>;
export type AlternativeNamesOutputState = z.output<
  typeof alternativeNamesFormSchema
>;
