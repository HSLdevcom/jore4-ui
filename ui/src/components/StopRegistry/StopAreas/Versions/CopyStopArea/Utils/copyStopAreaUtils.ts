import compact from 'lodash/compact';
import omit from 'lodash/omit';
import { StopRegistryQuayInput } from '../../../../../../generated/graphql';
import { EnrichedStopPlace } from '../../../../../../types';
import {
  ElementWithKeyValues,
  KnownValueKey,
  findKeyValue,
  patchKeyValues,
} from '../../../../../../utils';
import { mapToISODate, parseDate } from '../../../../../../utils/time';
import { mapStopPlaceToInput } from '../../../StopAreaDetails/mapStopPlaceToInput';
import { CutDirection } from '../../CutStopAreaValidity';
import {
  CopyStopAreaInvalidDateRangeError,
  StopAreaVersionFormOutputState,
} from '../../Types';
import { StopRegistryStopAreaCopyInput } from '../types';

// Checks if the given object is valid at any point during the specified period
function isObjectValidDuringPeriod(
  object: ElementWithKeyValues,
  validityStart: string,
  validityEnd?: string,
): boolean {
  const objectValidityStart = findKeyValue(object, KnownValueKey.ValidityStart);
  const objectValidityEnd = findKeyValue(object, KnownValueKey.ValidityEnd);

  // Should not be possible to have object without validity start
  if (!objectValidityStart) {
    return false;
  }

  const objectStart = parseDate(objectValidityStart);
  const objectEnd = parseDate(objectValidityEnd);

  const periodStart = parseDate(validityStart);
  const periodEnd = parseDate(validityEnd);

  if (
    (objectEnd && Temporal.PlainDate.compare(objectEnd, periodStart) < 0) ||
    (periodEnd && Temporal.PlainDate.compare(objectStart, periodEnd) > 0)
  ) {
    return false;
  }

  return true;
}

function determineNewQuayEndDate(
  validityEnd: string | undefined,
  quayValidityEnd: string | null,
): string | null {
  if (!validityEnd) {
    // If state validity end is not set, retain original quay end date (do nothing)
    return quayValidityEnd;
  }

  if (!quayValidityEnd || quayValidityEnd > validityEnd) {
    // If quay is indefinite or its end is after the new end, set to new end
    return validityEnd;
  }

  // If quay end is before or equal to new end, keep original
  return quayValidityEnd;
}

function setInputQuayValidityDates(
  quay: StopRegistryQuayInput,
  validityStart: string,
  validityEnd?: string,
): StopRegistryQuayInput {
  const quayValidityStart = findKeyValue(quay, KnownValueKey.ValidityStart);
  const quayValidityEnd = findKeyValue(quay, KnownValueKey.ValidityEnd);
  if (!quayValidityStart) {
    // Should not be possible
    throw new Error('Quay must have a validity start date.');
  }

  // Determine if we need to update validityStart
  const shouldUpdateValidityStart = quayValidityStart < validityStart;

  // Determine new validityEnd for quay
  const newValidityEnd = determineNewQuayEndDate(validityEnd, quayValidityEnd);

  return {
    ...quay,
    keyValues: patchKeyValues(
      quay,
      compact([
        shouldUpdateValidityStart
          ? {
              key: KnownValueKey.ValidityStart,
              values: [validityStart],
            }
          : null,
        newValidityEnd
          ? {
              key: KnownValueKey.ValidityEnd,
              values: [newValidityEnd],
            }
          : null,
      ]),
    ).filter((kv) =>
      kv?.key !== KnownValueKey.ValidityEnd ? true : !!newValidityEnd,
    ),
  };
}

export function mapToStopAreaCopyInput(
  stopArea: EnrichedStopPlace,
  state: StopAreaVersionFormOutputState,
): StopRegistryStopAreaCopyInput {
  const input = mapStopPlaceToInput(stopArea);
  const transportMode = stopArea.transportMode ?? input.transportMode;

  // Set new validity dates to the keyvalues
  const keyValues = patchKeyValues(
    stopArea,
    compact([
      {
        key: KnownValueKey.ValidityStart,
        values: [state.validityStart],
      },
      state.validityEnd
        ? {
            key: KnownValueKey.ValidityEnd,
            values: [state.validityEnd],
          }
        : null,
    ]),
  ).filter((kv) =>
    kv?.key !== KnownValueKey.ValidityEnd ? true : !state.indefinite,
  );

  const allQuays = compact(input.quays);
  const onlyQuaysValidDuringPeriod = allQuays.filter((quay) =>
    isObjectValidDuringPeriod(quay, state.validityStart, state.validityEnd),
  );

  const filteredQuays = onlyQuaysValidDuringPeriod.map((quay) =>
    setInputQuayValidityDates(quay, state.validityStart, state.validityEnd),
  );

  return {
    ...omit(input, 'id'),
    transportMode,
    keyValues,
    versionComment: state.reasonForChange,
    quays: filteredQuays.length > 0 ? filteredQuays : undefined,
  };
}

function addDaysToISODate(date: string, addDays: number): string {
  return mapToISODate(parseDate(date).add({ days: addDays }));
}

function determineCutEndDate(
  stopArea: EnrichedStopPlace,
  state: StopAreaVersionFormOutputState,
): string | null {
  if (!stopArea.validityEnd) {
    return addDaysToISODate(state.validityStart, -1);
  }

  const minDate =
    state.validityStart < stopArea.validityEnd
      ? state.validityStart
      : stopArea.validityEnd;
  return addDaysToISODate(minDate, -1);
}

type CutDatesResult = {
  readonly cutStart: string;
  readonly cutEnd: string | null;
  readonly cutDirection: CutDirection;
  readonly requiresConfirmation: boolean;
};

// Resolves current stop area validity cut dates and performs validation
export function determineCutDatesForCurrentStopArea(
  stopArea: EnrichedStopPlace,
  state: StopAreaVersionFormOutputState,
): CutDatesResult {
  if (!stopArea.validityStart) {
    // Should not be possible
    throw new Error('Cannot copy stop area without validity start date.');
  }

  // If state start is earlier than current start, use state end date as start date
  if (state.validityStart <= stopArea.validityStart) {
    // Stop area is being cut from the beginning
    // - New start date will be the state end date + 1
    // - New end date will the current end date

    if (!state.validityEnd) {
      throw new CopyStopAreaInvalidDateRangeError(
        'Cannot create a copy of stop area that would have earlier start date than current version and no end date.',
      );
    }

    // State end date must be before current end date (if set)
    if (!!stopArea.validityEnd && state.validityEnd >= stopArea.validityEnd) {
      throw new CopyStopAreaInvalidDateRangeError(
        'Cannot create a copy of stop area that would leave the current version completely under it.',
      );
    }

    return {
      cutStart: addDaysToISODate(state.validityEnd, 1),
      cutEnd: stopArea.validityEnd ?? null,
      cutDirection: 'start',
      requiresConfirmation: true,
    };
  }

  // The copied version starts after the current version has ended.
  // Set end to one day before the new start date as it will cut any possible quays
  // that are set to be valid even after the stop area end date
  if (!!stopArea.validityEnd && state.validityStart > stopArea.validityEnd) {
    return {
      cutStart: stopArea.validityStart,
      cutEnd: addDaysToISODate(state.validityStart, -1),
      cutDirection: 'end',
      requiresConfirmation: false,
    };
  }

  // Othwerwise, start day will stay the same and end date will be
  // the earlier of stop area end date and state end date
  return {
    cutStart: stopArea.validityStart,
    cutEnd: determineCutEndDate(stopArea, state),
    cutDirection: 'end',
    requiresConfirmation: true,
  };
}
