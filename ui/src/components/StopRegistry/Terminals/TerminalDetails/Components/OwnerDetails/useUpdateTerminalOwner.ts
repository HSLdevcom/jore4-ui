import compact from 'lodash/compact';
import pick from 'lodash/pick';
import { useCallback } from 'react';
import {
  StopRegistryParentStopPlaceInput,
  StopRegistryStopPlaceOrganisationRelationshipType,
} from '../../../../../../generated/graphql';
import { EnrichedParentStopPlace } from '../../../../../../types';
import { KnownValueKey, patchKeyValues } from '../../../../../../utils';
import { useUpdateTerminal } from '../../../Common';
import { TerminalOwnerFormOutputState } from './terminalOwnerSchema';

type UpdateTerminalOwnerInputs = {
  readonly terminal: EnrichedParentStopPlace;
  readonly state: TerminalOwnerFormOutputState;
};

function mapFormStateToInput({
  terminal,
  state,
}: UpdateTerminalOwnerInputs): StopRegistryParentStopPlaceInput {
  const { id } = terminal;

  const organisations = compact(terminal.organisations)
    .map((org) => pick(org, 'organisationRef', 'relationshipType'))
    .filter(
      (it) =>
        it.relationshipType !==
        StopRegistryStopPlaceOrganisationRelationshipType.Owner,
    )
    .concat(
      state.ownerRef
        ? {
            organisationRef: state.ownerRef,
            relationshipType:
              StopRegistryStopPlaceOrganisationRelationshipType.Owner,
          }
        : [],
    );

  return {
    id,
    organisations: organisations.length ? organisations : [null],
    keyValues: patchKeyValues(terminal, [
      {
        key: KnownValueKey.OwnerContractId,
        values: [state.contractId ?? ''],
      },
      { key: KnownValueKey.OwnerNote, values: [state.note ?? ''] },
    ]),
  };
}

export function useUpdateTerminalOwner() {
  const { updateTerminal, defaultErrorHandler } = useUpdateTerminal();

  const updateOwner = useCallback(
    async (inputs: UpdateTerminalOwnerInputs) => {
      const input = mapFormStateToInput(inputs);
      return updateTerminal(input);
    },
    [updateTerminal],
  );

  return {
    updateOwner,
    defaultErrorHandler,
  };
}
