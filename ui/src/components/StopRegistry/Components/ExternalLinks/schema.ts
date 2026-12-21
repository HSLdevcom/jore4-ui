import { z } from 'zod';
import {
  ExternalLinksDetailsFragment,
  TerminalExternalLinksDetailsFragment,
} from '../../../../generated/graphql';
import { buildFormDefaultValues, requiredString } from '../../../common/Forms';

export const externalLinksSchema = z.object({
  name: requiredString,
  location: z.string().url(),
  orderNum: z.number().int(),
  toBeDeleted: z.boolean(),
});

export const externalLinksFormSchema = z.object({
  externalLinks: z.array(externalLinksSchema),
});

export type ExternalLinksInputState = z.input<typeof externalLinksSchema>;
export type ExternalLinksOutputState = z.output<typeof externalLinksSchema>;
export type ExternalLinksFormInputState = z.input<
  typeof externalLinksFormSchema
>;
export type ExternalLinksFormOutputState = z.output<
  typeof externalLinksFormSchema
>;

export function mapExternalLinkDataToFormState(
  externalLink:
    ExternalLinksDetailsFragment | TerminalExternalLinksDetailsFragment,
): ExternalLinksInputState {
  return buildFormDefaultValues(externalLinksSchema, {
    name: externalLink.name ?? '',
    location: externalLink.location ?? '',
    orderNum: externalLink.orderNum ?? 0,
    toBeDeleted: false,
  });
}
