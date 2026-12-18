import { useTranslation } from 'react-i18next';
import {
  StopRegistryCycleStorageType,
  StopRegistryShelterCondition,
  StopRegistryShelterElectricity,
  StopRegistryShelterType,
  StopRegistryStopPlaceInput,
  useUpdateStopPlaceMutation,
} from '../../../../../generated/graphql';
import { StopWithDetails } from '../../../../../types';
import { showDangerToast } from '../../../../../utils';
import { getQuayIdsFromStopExcept } from '../../Queries';
import { ShelterOutputState, SheltersFormOutputState } from './schema';

type EditTiamatParams = {
  readonly state: SheltersFormOutputState;
  readonly stop: StopWithDetails;
};

const enclosedShelterTypes = [
  StopRegistryShelterType.Glass,
  StopRegistryShelterType.Steel,
];

function mapShelterFormToInput(shelter: ShelterOutputState) {
  const enclosed = !!(
    shelter.shelterType && shelter.shelterType in enclosedShelterTypes
  );

  return {
    id: shelter.shelterNetexId,
    enclosed,
    // Leaving stepFree unset because it looks like it isn't used for anything important in Tiamat.
    // Could maybe deduce from accessibility properties, but that would mean we would need to
    // update shelters whenever those change = added complexity = not worth.
    stepFree: null,
    shelterNumber: shelter.shelterNumber,
    shelterType: shelter.shelterType
      ? (shelter.shelterType as StopRegistryShelterType)
      : null,
    shelterElectricity: shelter.shelterElectricity
      ? (shelter.shelterElectricity as StopRegistryShelterElectricity)
      : null,
    shelterLighting: shelter.shelterLighting,
    shelterCondition: shelter.shelterCondition
      ? (shelter.shelterCondition as StopRegistryShelterCondition)
      : null,
    timetableCabinets: shelter.timetableCabinets,
    trashCan: shelter.trashCan,
    shelterHasDisplay: shelter.shelterHasDisplay,
    bicycleParking: shelter.bicycleParking,
    leaningRail: shelter.leaningRail,
    outsideBench: shelter.outsideBench,
    shelterFasciaBoardTaping: shelter.shelterFasciaBoardTaping,
    shelterExternalId: shelter.shelterExternalId,
  };
}

function mapStopEditChangesToTiamatDbInput({
  state,
  stop,
}: EditTiamatParams): StopRegistryStopPlaceInput {
  const stopPlaceId = stop.stop_place?.id;
  const stopPlaceQuayId = stop.stop_place_ref;
  const otherQuays = getQuayIdsFromStopExcept(stop, stopPlaceQuayId);

  const sheltersInput = state.shelters
    .filter((s) => !s.toBeDeleted)
    .map(mapShelterFormToInput);
  const hasBicycleParking = sheltersInput.some((s) => s.bicycleParking);

  return {
    id: stopPlaceId,
    quays: [
      ...otherQuays,
      {
        id: stopPlaceQuayId,
        placeEquipments: {
          shelterEquipment: sheltersInput.length ? sheltersInput : [null],
          cycleStorageEquipment: hasBicycleParking
            ? [
                {
                  // Use "Other" since we don't know the specific type
                  cycleStorageType: StopRegistryCycleStorageType.Other,
                },
              ]
            : [null],
        },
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

export function useEditStopShelters() {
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

  const saveStopPlaceShelters = async ({
    state,
    stop,
  }: {
    state: SheltersFormOutputState;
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
    showDangerToast(`${t(($) => $.errors.saveFailed)}, ${err}`);
  };

  return {
    saveStopPlaceShelters,
    defaultErrorHandler,
  };
}
