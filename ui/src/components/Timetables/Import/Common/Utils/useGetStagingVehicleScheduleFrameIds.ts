import { gql } from '@apollo/client';
import { useCallback } from 'react';
import { useGetStagingVehicleScheduleFrameIdsQuery } from '../../../../../generated/graphql';
import { selectUser, useAppSelector } from '../../../../../redux';

const GQL_GET_STAGING_VEHICLE_SCHEDULE_FRAME_IDS = gql`
  query GetStagingVehicleScheduleFrameIds($userId: String!) {
    timetables {
      timetables_vehicle_schedule_vehicle_schedule_frame(
        # TODO: Fix after we have user roles in Hasura and filter valid rows there.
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
  const { data } = useGetStagingVehicleScheduleFrameIdsQuery({
    variables: userId ? { userId } : undefined,
    skip: !userId,
  });

  const fetchStagingVehicleFrameIds = useCallback(async () => {
    if (!userId) {
      return [];
    }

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
  }, [data, userId]);

  return { fetchStagingVehicleFrameIds };
}
