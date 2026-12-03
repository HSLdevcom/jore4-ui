import { gql, useApolloClient } from '@apollo/client';
import { useCallback } from 'react';
import { GetStagingVehicleScheduleFramesQuery } from '../../../../../generated/graphql';
import { selectUser, useAppSelector } from '../../../../../redux';

const GET_STAGING_VEHICLE_SCHEDULE_FRAMES = gql`
  query GetStagingVehicleScheduleFrameIds($userId: String!) {
    timetables {
      timetables_vehicle_schedule_vehicle_schedule_frame(
        where: { priority: { _eq: 40 }, user_id: { _eq: $userId } }
      ) {
        vehicle_schedule_frame_id
      }
    }
  }
`;

export function useGetStagingVehicleScheduleFrameIds() {
  const apollo = useApolloClient();
  const { userInfo } = useAppSelector(selectUser);
  const userId = userInfo?.id;

  const fetchStagingVehicleFrameIds = useCallback(async () => {
    if (!userId) {
      return [];
    }

    const { data } = await apollo.query<
      GetStagingVehicleScheduleFramesQuery,
      { userId: string }
    >({
      query: GET_STAGING_VEHICLE_SCHEDULE_FRAMES,
      variables: { userId },
    });

    const stagedVehicleScheduleFrameIds =
      data.timetables?.timetables_vehicle_schedule_vehicle_schedule_frame.map(
        (frame) => frame.vehicle_schedule_frame_id,
      );

    return stagedVehicleScheduleFrameIds ?? [];
  }, [apollo, userId]);

  return { fetchStagingVehicleFrameIds };
}
