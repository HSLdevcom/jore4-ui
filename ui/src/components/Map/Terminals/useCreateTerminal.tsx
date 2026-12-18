import { ApolloError, gql } from '@apollo/client';
import compact from 'lodash/compact';
import uniq from 'lodash/uniq';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  StopRegistryCreateMultiModalStopPlaceInput,
  StopRegistryGeoJsonType,
  StopRegistryNameType,
  useCreateTerminalMutation,
} from '../../../generated/graphql';
import { EnrichedParentStopPlace } from '../../../types';
import {
  KnownValueKey,
  mapPointToStopRegistryGeoJSON,
  showDangerToastWithError,
} from '../../../utils';
import { getEnrichedParentStopPlace } from '../../StopRegistry/Terminals/Common';
import { TerminalFormOutputState } from '../../StopRegistry/Terminals/TerminalDetails/Components/BasicDetails/Edit/schema';
import { useTerminalApolloErrorHandler } from '../../StopRegistry/Terminals/TerminalDetails/Utils/terminalErrorHandler';

const GQL_CREATE_TERMINAL = gql`
  mutation CreateTerminal(
    $input: stop_registry_createMultiModalStopPlaceInput!
  ) {
    stop_registry {
      createMultiModalStopPlace(input: $input) {
        ...ParentStopPlaceDetails
      }
    }
  }
`;

type CreateTerminalInputs = {
  readonly state: TerminalFormOutputState;
};

function mapFormStateToInput({
  state,
}: CreateTerminalInputs): StopRegistryCreateMultiModalStopPlaceInput {
  const uniqueChildStopPlaces = uniq(
    state.selectedStops.map((stop) => stop.stopPlaceId),
  );

  return {
    name: {
      value: state.name,
      lang: 'fin',
    },
    privateCode: {
      value: state.privateCode,
      type: 'HSL/JORE-4',
    },
    description: {
      value: state.description.value ?? '',
      lang: state.description.lang ?? 'fin',
    },
    geometry: mapPointToStopRegistryGeoJSON(state),
    stopPlaceIds: uniqueChildStopPlaces,
    validBetween: null,
    keyValues: compact([
      state.validityStart
        ? {
            key: KnownValueKey.ValidityStart,
            values: [state.validityStart],
          }
        : undefined,
      state.validityEnd
        ? {
            key: KnownValueKey.ValidityEnd,
            values: [state.validityEnd],
          }
        : undefined,
      state.terminalType
        ? {
            key: KnownValueKey.TerminalType,
            values: [state.terminalType],
          }
        : undefined,
      state.departurePlatforms
        ? {
            key: KnownValueKey.DeparturePlatforms,
            values: [state.departurePlatforms],
          }
        : undefined,
      state.arrivalPlatforms
        ? {
            key: KnownValueKey.ArrivalPlatforms,
            values: [state.arrivalPlatforms],
          }
        : undefined,
      state.loadingPlatforms
        ? {
            key: KnownValueKey.LoadingPlatforms,
            values: [state.loadingPlatforms],
          }
        : undefined,
      state.electricCharging
        ? {
            key: KnownValueKey.ElectricCharging,
            values: [state.electricCharging],
          }
        : undefined,
    ]).filter((kv) =>
      kv?.key !== KnownValueKey.ValidityEnd ? true : !state.indefinite,
    ),
    alternativeNames: [
      {
        name: { lang: 'swe', value: state.nameSwe },
        nameType: StopRegistryNameType.Translation,
      },
      {
        name: { lang: 'eng', value: state.nameEng },
        nameType: StopRegistryNameType.Translation,
      },
      {
        name: { lang: 'swe', value: state.abbreviationSwe },
        nameType: StopRegistryNameType.Other,
      },
      {
        name: { lang: 'fin', value: state.abbreviationFin },
        nameType: StopRegistryNameType.Other,
      },
      {
        name: { lang: 'eng', value: state.abbreviationEng },
        nameType: StopRegistryNameType.Other,
      },
      {
        name: { lang: 'fin', value: state.nameLongFin },
        nameType: StopRegistryNameType.Alias,
      },
      {
        name: { lang: 'swe', value: state.nameLongSwe },
        nameType: StopRegistryNameType.Alias,
      },
      {
        name: { lang: 'eng', value: state.nameLongEng },
        nameType: StopRegistryNameType.Alias,
      },
    ],
  };
}

function initializeTerminal(
  terminalLocation: GeoJSON.Point,
): EnrichedParentStopPlace {
  return {
    geometry: {
      coordinates: terminalLocation.coordinates,
      type: StopRegistryGeoJsonType.Point,
    },
  };
}

export function useCreateTerminal() {
  const { t } = useTranslation();
  const tryHandleApolloError = useTerminalApolloErrorHandler();
  const [createTerminalMutation] = useCreateTerminalMutation({
    awaitRefetchQueries: true,
    refetchQueries: ['GetStopTerminalsByLocation'],
  });

  const createTerminal = useCallback(
    async (inputs: CreateTerminalInputs) => {
      const input = mapFormStateToInput(inputs);
      const result = await createTerminalMutation({
        variables: { input },
      });

      return getEnrichedParentStopPlace(
        result.data?.stop_registry?.createMultiModalStopPlace,
      );
    },
    [createTerminalMutation],
  );

  const defaultErrorHandler = useCallback(
    (err: unknown, details?: TerminalFormOutputState) => {
      if (err instanceof ApolloError) {
        const isKnownError = tryHandleApolloError(err, details);
        if (isKnownError) {
          return;
        }
      }

      showDangerToastWithError(
        t(($) => $.errors.saveFailed),
        err,
      );
    },
    [t, tryHandleApolloError],
  );

  return {
    initializeTerminal,
    createTerminal,
    defaultErrorHandler,
  };
}
