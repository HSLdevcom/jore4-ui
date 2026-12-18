import {
  ReusableComponentsVehicleModeEnum,
  useUpdateStopPointMutation,
} from '../../../../generated/graphql';
import { mapPointToGeoJSON } from '../../../../utils';
import { parseDate } from '../../../../utils/time';
import { mapDateInputToValidityEnd } from '../../../common/Forms';
import { useGetStopLinkAndDirection } from '../utils';
import { DepotStopFormOutputState } from './DepotStopFormSchema';

export function useEditDepotStop() {
  const getStopLinkAndDirection = useGetStopLinkAndDirection();
  const [updateStopPointMutation] = useUpdateStopPointMutation({
    awaitRefetchQueries: true,
    refetchQueries: ['GetMapDepotStops'],
  });

  return async (depotStopId: string, state: DepotStopFormOutputState) => {
    const measuredLocation = mapPointToGeoJSON(state);

    const { closestLink, direction } = await getStopLinkAndDirection({
      stopLocation: measuredLocation,
      vehicleMode: ReusableComponentsVehicleModeEnum.Tram,
    });

    await updateStopPointMutation({
      variables: {
        stopId: depotStopId,
        changes: {
          label: state.label,
          measured_location: measuredLocation,
          located_on_infrastructure_link_id: closestLink.infrastructure_link_id,
          direction,
          validity_start: parseDate(state.validityStart),
          validity_end: mapDateInputToValidityEnd(
            state.validityEnd,
            state.indefinite,
          ),
          timing_place_id: state.timingPlaceId ?? null,
        },
      },
    });
  };
}
