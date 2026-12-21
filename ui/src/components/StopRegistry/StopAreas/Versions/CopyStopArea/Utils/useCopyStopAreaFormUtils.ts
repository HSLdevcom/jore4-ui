import { ApolloError } from '@apollo/client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useObservationDateQueryParam } from '../../../../../../hooks';
import { Operation, useLoader } from '../../../../../../redux';
import { EnrichedStopPlace } from '../../../../../../types';
import { showToast } from '../../../../../../utils';
import { getApolloErrorMessage } from '../../../../../../utils/apolloErrors';
import { mapToISODate } from '../../../../../../utils/time';
import { buildFormDefaultValues } from '../../../../../common/Forms';
import { useDirtyFormBlockNavigation } from '../../../../../common/Forms/NavigationBlocker';
import {
  FailedToResolveExistingShelter,
  FailedToResolveNewShelters,
} from '../../../../Stops/StopDetails/StopVersion/Errors';
import {
  CopyStopAreaInvalidDateRangeError,
  CopyStopAreaSuccessResult,
  OverlappingMultipleStopAreaVersions,
  StopAreaEditWouldMakeRouteInvalidError,
  StopAreaInsertFailed,
  StopAreaVersionFormInputState,
  StopAreaVersionFormOutputState,
  StopPlacesInsertFailed,
  stopAreaVersionSchema,
} from '../../Types';
import { CopyStopAreaCutConfirmationModalState } from '../types';
import { useCopyStopArea } from './useCopyStopArea';

function useDefaultValues(): StopAreaVersionFormInputState {
  const { observationDate } = useObservationDateQueryParam();

  return useMemo(() => {
    return buildFormDefaultValues(stopAreaVersionSchema, {
      indefinite: false,
      validityStart: mapToISODate(observationDate),
      validityEnd: '',
      reasonForChange: null,
    });
  }, [observationDate]);
}

function extractMessageFromError(error: unknown) {
  if (error instanceof ApolloError) {
    return getApolloErrorMessage(error);
  }

  if (error instanceof Error) {
    return error.message;
  }

  return JSON.stringify(error, null, 0);
}

function extractNestedOrTopLevelMessage(error: unknown) {
  if (error instanceof Error && error.cause) {
    return extractMessageFromError(error.cause);
  }

  return extractMessageFromError(error);
}

function useErrorHandler() {
  const { t } = useTranslation();

  const resolveErrorMessage = (error: unknown) => {
    if (error instanceof OverlappingMultipleStopAreaVersions) {
      return t(
        ($) =>
          $.stopAreaDetails.version.errors.overlappingMultipleStopAreaVersions,
        {
          reason: extractNestedOrTopLevelMessage(error),
        },
      );
    }

    if (error instanceof StopAreaEditWouldMakeRouteInvalidError) {
      return t(
        ($) =>
          $.stopAreaDetails.version.errors
            .stopAreaEditWouldMakeRouteInvalidError,
      );
    }

    if (error instanceof StopPlacesInsertFailed) {
      return t(($) => $.stopAreaDetails.version.errors.stopPlacesInsertFailed, {
        reason: extractNestedOrTopLevelMessage(error),
      });
    }

    if (error instanceof FailedToResolveNewShelters) {
      return t(
        ($) => $.stopAreaDetails.version.errors.failedToResolveNewShelters,
        {
          reason: extractNestedOrTopLevelMessage(error),
        },
      );
    }

    if (error instanceof StopAreaInsertFailed) {
      return t(($) => $.stopAreaDetails.version.errors.stopAreaInsertFailed, {
        reason: extractNestedOrTopLevelMessage(error),
      });
    }

    if (error instanceof FailedToResolveExistingShelter) {
      return t(
        ($) => $.stopAreaDetails.version.errors.failedToResolveExistingShelter,
        {
          reason: extractNestedOrTopLevelMessage(error),
        },
      );
    }

    if (error instanceof CopyStopAreaInvalidDateRangeError) {
      return t(
        ($) =>
          $.stopAreaDetails.version.errors.copyStopAreaInvalidDateRangeError,
      );
    }

    return extractMessageFromError(error);
  };

  return (error: unknown) => {
    showToast({
      message: t(($) => $.stopAreaDetails.version.errors.copy, {
        reason: resolveErrorMessage(error),
      }),
      type: 'danger',
      className: 'whitespace-pre',
    });
  };
}

export function useCopyStopAreaFormUtils(
  stopArea: EnrichedStopPlace,
  onCopyCreated: (result: CopyStopAreaSuccessResult) => void,
) {
  const { t } = useTranslation();

  const [cutConfirmationState, setCutConfirmationState] =
    useState<CopyStopAreaCutConfirmationModalState | null>(null);
  const { setIsLoading } = useLoader(Operation.SaveStop);
  const copyStopArea = useCopyStopArea();

  const defaultValues = useDefaultValues();

  const methods = useForm({
    defaultValues,
    resolver: zodResolver(stopAreaVersionSchema),
    mode: 'all',
  });
  useDirtyFormBlockNavigation(methods.formState, 'CopyStopAreaForm');

  const handleError = useErrorHandler();

  const handleSuccess = (result: CopyStopAreaSuccessResult) => {
    showToast({
      message: t(($) => $.stopAreaDetails.version.copy.success),
      type: 'success',
      className: 'whitespace-pre',
    });
    onCopyCreated(result);
  };

  const onFormSubmit = async (state: StopAreaVersionFormOutputState) => {
    setIsLoading(true);

    try {
      const copyResponse = await copyStopArea({
        state,
        stopArea,
        cutConfirmed: false,
      });

      // Cut confirmation is required
      if (copyResponse.showCutConfirmationModal) {
        setCutConfirmationState({
          currentVersion: {
            start: stopArea.validityStart ?? '',
            end: stopArea.validityEnd ?? null,
            cutDirection: copyResponse.currentVersionCutDirection,
          },
          newVersion: {
            start: state.validityStart,
            end: state.validityEnd ?? null,
          },
        });
      } else {
        handleSuccess(copyResponse);
      }
    } catch (err: unknown) {
      handleError(err);
    } finally {
      setIsLoading(false);
    }
  };

  const onCutConfirmationSubmit = async (
    state: StopAreaVersionFormOutputState,
  ) => {
    setIsLoading(true);

    try {
      const copyResponse = await copyStopArea({
        state,
        stopArea,
        cutConfirmed: true,
      });

      if (copyResponse.showCutConfirmationModal) {
        // Should not be possible
        throw new Error('Unexpected result after copy operation');
      }

      handleSuccess(copyResponse);
    } catch (err: unknown) {
      handleError(err);
    } finally {
      setCutConfirmationState(null);
      setIsLoading(false);
    }
  };

  return {
    methods,
    cutConfirmationState,
    cancelCutConfirmation: () => setCutConfirmationState(null),
    onFormSubmit,
    onCutConfirmationSubmit,
  };
}
