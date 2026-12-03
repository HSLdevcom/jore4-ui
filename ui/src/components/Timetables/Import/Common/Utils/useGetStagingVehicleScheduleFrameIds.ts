import { useCallback } from 'react';
import { useGetStagingVehicleScheduleFrameIdsQuery } from '../../../../../generated/graphql';
import { selectUser, useAppSelector } from '../../../../../redux';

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
