import { ApolloError } from '@apollo/client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  Operation,
  closeCutStopVersionValidityModalAction,
  openCutStopVersionValidityModalAction,
  useAppDispatch,
  useLoader,
} from '../../../../../../redux';
import { StopWithDetails } from '../../../../../../types';
import { log, showToast } from '../../../../../../utils';
import { getApolloErrorMessage } from '../../../../../../utils/apolloErrors';
import { padToTwoDigits, parseDate } from '../../../../../../utils/time';
import { useDirtyFormBlockNavigation } from '../../../../../common/Forms/NavigationBlocker';
import { FailedToCutOverlappingStopVersion } from '../Errors/FailedToCutOverlappingStopVersion';
import { QuayKeyValuesEditFailed } from '../Errors/QuayKeyValuesEditFailed';
import { ScheduledStopPointEditFailed } from '../Errors/ScheduledStopPointEditFailed';
import { UnableToCutOverlappingStopVersion } from '../Errors/UnableToCutOverlappingStopVersion';
import {
  StopVersionFormInputState,
  StopVersionFormOutputState,
  stopVersionSchema,
} from '../Types';
import { EditStopVersionResult } from '../Types/EditStopVersionResult';
import { OverlappingCutDatesResult } from '../Types/OverLappingCutDatesResult';
import { getOverlapCutDates } from './getOverlappingCutDates';
import { useEditStopValidityAndPriority } from './useEditStopValidityAndPriority';
import { useGetOverlappingStopVersions } from './useGetOverlappingStopVersions';

function useDefaultValues(
  originalStop: StopWithDetails,
): Omit<StopVersionFormInputState, 'priority'> {
  return useMemo(() => {
    const validityStart = originalStop.validity_start;
    const validityEnd = originalStop.validity_end;

    return {
      indefinite: originalStop.validity_end === null,
      validityStart: validityStart?.toString() ?? '',
      validityEnd: validityEnd?.toString() ?? '',
      reasonForChange: null,
    };
  }, [originalStop]);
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
    if (error instanceof ScheduledStopPointEditFailed) {
      return t(
        ($) => $.stopDetails.version.errors.failedToEditScheduledStopPoint,
        {
          reason: extractNestedOrTopLevelMessage(error),
        },
      );
    }

    if (error instanceof QuayKeyValuesEditFailed) {
      return t(($) => $.stopDetails.version.errors.failedToEditQuayKeyValues, {
        reason: extractNestedOrTopLevelMessage(error),
      });
    }

    if (error instanceof FailedToCutOverlappingStopVersion) {
      return t(
        ($) => $.stopDetails.version.errors.failedToCutOverlappingStopVersion,
        {
          reason: extractNestedOrTopLevelMessage(error),
        },
      );
    }

    if (error instanceof UnableToCutOverlappingStopVersion) {
      return t(
        ($) => $.stopDetails.version.errors.unableToCutOverlappingStopVersion,
        {
          reason: extractNestedOrTopLevelMessage(error),
        },
      );
    }

    return extractMessageFromError(error);
  };

  return (error: unknown) => {
    log.error('Failed to edit stop validity:', error);
    showToast({
      className: 'whitespace-pre-line',
      message: t(($) => $.stopDetails.version.errors.edit, {
        reason: resolveErrorMessage(error),
      }),
      type: 'danger',
    });
  };
}

export function useEditStopFormUtils(
  originalStop: StopWithDetails,
  onEditDone: (result: EditStopVersionResult) => void,
) {
  const { t } = useTranslation();

  const dispatch = useAppDispatch();
  const { setIsLoading } = useLoader(Operation.SaveStop);
  const editStopValidityAndPriority = useEditStopValidityAndPriority();
  const getOverlappingStopVersions = useGetOverlappingStopVersions();

  const defaultValues = useDefaultValues(originalStop);

  const methods = useForm<
    StopVersionFormInputState,
    unknown,
    StopVersionFormOutputState
  >({
    defaultValues,
    resolver: zodResolver(stopVersionSchema),
    mode: 'all',
  });
  useDirtyFormBlockNavigation(methods.formState, 'EditStopForm');

  const handleError = useErrorHandler();

  const handleSuccess = (result: EditStopVersionResult) => {
    showToast({
      className: 'whitespace-pre-line',
      message: t(($) => $.stopDetails.version.success.edit),
      type: 'success',
    });
    onEditDone(result);
  };

  const openDialogForNextOverlap = async (
    state: StopVersionFormOutputState,
    overlap: OverlappingCutDatesResult,
  ) => {
    const formatDate = (date?: Temporal.PlainDate) =>
      date
        ? `${padToTwoDigits(date.day)}.${padToTwoDigits(date.month)}.${date.year}`
        : undefined;

    try {
      if (overlap) {
        const currentVersion = overlap.currentVersion.indefinite
          ? `${formatDate(overlap.currentVersion.start)} -`
          : `${formatDate(overlap.currentVersion.start)} - ${formatDate(overlap.currentVersion.end)}`;
        const newVersion = state.indefinite
          ? `${formatDate(parseDate(state.validityStart))} -`
          : `${formatDate(parseDate(state.validityStart))} - ${formatDate(parseDate(state.validityEnd))}`;

        dispatch(
          openCutStopVersionValidityModalAction({
            currentVersion,
            newVersion,
            cutDate: overlap.newVersion?.cutToEnd
              ? (formatDate(overlap.newVersion?.end) ?? '')
              : (formatDate(overlap.newVersion?.start) ?? ''),
            isCutToEnd: overlap.newVersion?.cutToEnd ?? false,
          }),
        );
      }
    } catch (error) {
      handleError(error);
    }
  };

  const onFormSubmit = async (state: StopVersionFormOutputState) => {
    setIsLoading(true);

    const overlappingStopVersions = await getOverlappingStopVersions({
      stopLabel: originalStop.label,
      currentStopId: originalStop.quay?.id ?? '',
      priority: state.priority,
      fromDate: state.validityStart,
      toDate: state.validityEnd,
      indefinite: state.indefinite,
    });

    if (overlappingStopVersions.length > 0) {
      try {
        // Go through all the overlaps and check that there are no errors
        const cutDates = overlappingStopVersions.map((version) =>
          getOverlapCutDates(state, version),
        );

        await openDialogForNextOverlap(state, cutDates[0]);
      } catch (error) {
        handleError(error);
      }

      setIsLoading(false);
    } else {
      // Add reason for change here when implemented
      editStopValidityAndPriority(
        originalStop.stop_place_ref,
        state.priority,
        state.validityStart,
        state.validityEnd,
        state.indefinite,
        state.reasonForChange,
      )
        .then(handleSuccess)
        .catch(handleError);
    }

    setIsLoading(false);
  };

  const onCutConfirmationSubmit = async (state: StopVersionFormOutputState) => {
    setIsLoading(true);

    dispatch(closeCutStopVersionValidityModalAction());
    const overlappingStopVersions = await getOverlappingStopVersions({
      stopLabel: originalStop.label,
      currentStopId: originalStop.quay?.id ?? '',
      priority: state.priority,
      fromDate: state.validityStart,
      toDate: state.validityEnd,
      indefinite: state.indefinite,
    });

    if (overlappingStopVersions.length >= 1) {
      try {
        const versionToCut = overlappingStopVersions[0];
        let cutDates = getOverlapCutDates(state, versionToCut);

        if (cutDates.newVersion) {
          // Add reason for change here when implemented
          await editStopValidityAndPriority(
            versionToCut.stop_place_ref,
            versionToCut.priority,
            cutDates.newVersion.start.toString(),
            cutDates.newVersion.end?.toString(),
            cutDates.newVersion.indefinite,
            state.reasonForChange,
          );
        }

        // There are more overlaps, open the same dialog for the next overlap
        if (overlappingStopVersions.length > 1) {
          const nextVersionToRemove = overlappingStopVersions[1];
          cutDates = getOverlapCutDates(state, nextVersionToRemove);

          await openDialogForNextOverlap(state, cutDates);
          return;
        }
      } catch (error) {
        handleError(error);
        setIsLoading(false);
        return;
      }
    }

    // If there is no overlap remaining, just edit the stop validity
    // Add reason for change here when implemented
    await editStopValidityAndPriority(
      originalStop.stop_place_ref,
      state.priority,
      state.validityStart,
      state.validityEnd,
      state.indefinite,
      state.reasonForChange,
    )
      .then(handleSuccess)
      .catch(handleError);

    setIsLoading(false);
  };

  return {
    methods,
    onFormSubmit,
    onCutConfirmationSubmit,
  };
}
