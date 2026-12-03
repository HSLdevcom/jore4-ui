import { gql } from '@apollo/client';
import { useCallback } from 'react';
import {
  useGetStagingVehicleScheduleFrameIdsLazyQuery,
} from '../../../../../generated/graphql';
import { selectUser, useAppSelector } from '../../../../../redux';

const GQL_GET_STAGING_VEHICLE_SCHEDULE_FRAMES = gql`
  query GetStagingVehicleScheduleFrameIds($userId: String!) {
    timetables {
      # TODO: Enforce ownership in Hasura permissions once roles are available.
      timetables_vehicle_schedule_vehicle_schedule_frame(
        where: { priority: { _eq: 40 }, user_id: { _eq: $userId } }
      ) {
        vehicle_schedule_frame_id
      }
    }
  }
`;

export function useGetStagingVehicleScheduleFrameIds() {
  const { userInfo } = useAppSelector(selectUser);
  const userId = userInfo?.id;
  const [getStagingVehicleScheduleFrameIds] =
    useGetStagingVehicleScheduleFrameIdsLazyQuery();

  const fetchStagingVehicleFrameIds = useCallback(async () => {
    if (!userId) {
      return [];
    }

    const { data } = await getStagingVehicleScheduleFrameIds({
      variables: { userId },
    });

    if (!data) {
      throw new Error(
        'Staging vehicle schedule frame IDs were not returned by GraphQL',
      );
    }

    const stagedVehicleScheduleFrameIds =
      data.timetables?.timetables_vehicle_schedule_vehicle_schedule_frame.map(
        (frame) => frame.vehicle_schedule_frame_id,
      );

    return stagedVehicleScheduleFrameIds ?? [];
  }, [getStagingVehicleScheduleFrameIds, userId]);

  return { fetchStagingVehicleFrameIds };
}
