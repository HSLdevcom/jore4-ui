import { useTranslation } from 'react-i18next';
import {
  StopRegistryStopPlaceInput,
  useUpdateStopPlaceMutation,
} from '../../../../../generated/graphql';
import { StopWithDetails } from '../../../../../types';
import { showDangerToastWithError } from '../../../../../utils';
import {
  ExternalLinksFormOutputState,
  ExternalLinksOutputState,
} from '../../../Components/ExternalLinks/schema';

type EditTiamatParams = {
  readonly state: ExternalLinksFormOutputState;
  readonly stop: StopWithDetails;
};

function mapExternalLinkFormToInput(externalLink: ExternalLinksOutputState) {
  return {
    name: externalLink.name,
    location: externalLink.location,
  };
}

function mapStopEditChangesToTiamatDbInput({
  state,
  stop,
}: EditTiamatParams): StopRegistryStopPlaceInput {
  const stopPlaceId = stop.stop_place?.id;
  const stopPlaceQuayId = stop.stop_place_ref;

  const externalLinksInput = state.externalLinks
    .filter((s) => !s.toBeDeleted)
    .map(mapExternalLinkFormToInput);

  return {
    id: stopPlaceId,
    quays: [
      {
        id: stopPlaceQuayId,
        externalLinks: externalLinksInput.length ? externalLinksInput : [null],
      },
    ],
  };
}

function prepareEditForTiamatDb({ state, stop }: EditTiamatParams) {
  return {
    input: mapStopEditChangesToTiamatDbInput({
      state,
      stop,
    }),
  };
}

export function useEditStopExternalLinks() {
  const { t } = useTranslation();
  const [updateStopPlaceMutation] = useUpdateStopPlaceMutation();

  const updateTiamatStopPlace = async (editParams: EditTiamatParams) => {
    const changesToTiamatDb = prepareEditForTiamatDb(editParams);
    await updateStopPlaceMutation({
      variables: changesToTiamatDb,
      refetchQueries: [
        'GetStopDetails',
        'GetLatestQuayChange',
        'GetStopChangeHistory',
      ],
    });
  };

  const saveStopPlaceExternalLinks = async ({
    state,
    stop,
  }: {
    state: ExternalLinksFormOutputState;
    stop: StopWithDetails;
  }) => {
    await updateTiamatStopPlace({
      state,
      stop,
    });
  };

  // default handler that can be used to show error messages as toast
  // in case an exception is thrown
  const defaultErrorHandler = (err: Error) => {
    showDangerToastWithError(
      t(($) => $.errors.saveFailed),
      err,
    );
  };

  return {
    saveStopPlaceExternalLinks,
    defaultErrorHandler,
  };
}
