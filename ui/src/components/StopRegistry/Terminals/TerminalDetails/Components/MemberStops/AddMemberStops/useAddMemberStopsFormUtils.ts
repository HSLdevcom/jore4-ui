import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  MemberStopQuayDetailsFragment,
  MemberStopStopPlaceDetailsFragment,
} from '../../../../../../../generated/graphql';
import { Operation, useLoader } from '../../../../../../../redux';
import { EnrichedParentStopPlace } from '../../../../../../../types';
import {
  KnownValueKey,
  findKeyValue,
  notNullish,
  showDangerToastWithError,
  showSuccessToast,
} from '../../../../../../../utils';
import { mapToISODate } from '../../../../../../../utils/time';
import { buildFormDefaultValues } from '../../../../../../common/Forms';
import { useDirtyFormBlockNavigation } from '../../../../../../common/Forms/NavigationBlocker';
import { SelectedStopOutput } from '../../../../../Components/SelectMemberStops/common';
import { useEditMembersOfTerminal } from '../../../../Common';
import {
  TerminalAddStopsFormInputState,
  TerminalAddStopsFormOutputState,
  terminalAddStopsFormSchema,
} from './schema';

function mapQuayToSelectedStop(
  terminal: EnrichedParentStopPlace,
  stopPlace: MemberStopStopPlaceDetailsFragment,
  quay: MemberStopQuayDetailsFragment,
): SelectedStopOutput {
  const validityStart = mapToISODate(
    findKeyValue(quay, KnownValueKey.ValidityStart),
  );
  const validityEnd = mapToISODate(
    findKeyValue(quay, KnownValueKey.ValidityEnd),
  );

  return {
    stopPlaceId: stopPlace?.id ?? '',
    stopPlaceParentId: terminal.id ?? null,
    name: stopPlace?.name?.value ?? '',
    quayId: quay?.id ?? '',
    publicCode: quay?.publicCode ?? '',
    validityStart: validityStart ?? '',
    validityEnd: validityEnd ?? '',
    indefinite: !validityEnd,
  };
}

function mapTerminalDataToFormState(
  terminal: EnrichedParentStopPlace,
): TerminalAddStopsFormInputState {
  return buildFormDefaultValues(terminalAddStopsFormSchema, {
    selectedStops:
      terminal.children
        ?.filter(notNullish)
        .flatMap(
          (child) =>
            child.quays
              ?.filter(notNullish)
              .map((quay) => mapQuayToSelectedStop(terminal, child, quay)) ??
            [],
        ) ?? [],
  });
}

export function useAddMemberStopsFormUtils(terminal: EnrichedParentStopPlace) {
  const { t } = useTranslation();

  const { setIsLoading } = useLoader(Operation.ModifyTerminal);
  const { editMembersOfTerminal } = useEditMembersOfTerminal();

  const defaultValues = useMemo(
    () => mapTerminalDataToFormState(terminal),
    [terminal],
  );

  const methods = useForm<
    TerminalAddStopsFormInputState,
    unknown,
    TerminalAddStopsFormOutputState
  >({
    defaultValues,
    resolver: zodResolver(terminalAddStopsFormSchema),
  });

  useDirtyFormBlockNavigation(methods.formState, 'TerminalMemberStopsForm');

  const onFormSubmit = async (
    state: TerminalAddStopsFormOutputState,
    onSuccess: () => void,
    onError: () => void,
  ) => {
    setIsLoading(true);

    try {
      await editMembersOfTerminal({
        terminal,
        selectedStops: state.selectedStops,
      });

      showSuccessToast(t(($) => $.terminalDetails.stops.editSuccess));
      onSuccess();
    } catch (err) {
      showDangerToastWithError(
        t(($) => $.terminalDetails.errors.editMemberStops),
        err,
      );
      onError();
    }

    setIsLoading(false);
  };

  return {
    methods,
    onFormSubmit,
  };
}
