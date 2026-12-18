import { StopInfoTimingPlaceInfoFragment } from '../../../../generated/graphql';
import { RequiredNonNullableKeys } from '../../../../types';
import { StopFormOutputState } from '../../../StopRegistry/Stops/Common/StopForm';

export type ExistingStopFormState = RequiredNonNullableKeys<
  StopFormOutputState,
  | 'publicCode'
  | 'quayId'
  | 'stopId'
  | 'stopArea'
  | 'latitude'
  | 'longitude'
  | 'priority'
  | 'validityStart'
>;

export type StopInfoForEditingOnMap = {
  readonly formState: ExistingStopFormState;
  readonly timingPlaceInfo: StopInfoTimingPlaceInfoFragment | null;
  readonly closestPointOnInfraLink: GeoJSON.Point | null;
};
