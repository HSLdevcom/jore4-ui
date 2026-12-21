import { zodResolver } from '@hookform/resolvers/zod';
import compact from 'lodash/compact';
import { ForwardRefRenderFunction, forwardRef } from 'react';
import {
  DefaultValues,
  FieldNamesMarkedBoolean,
  FormProvider,
  useForm,
} from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { twMerge } from 'tailwind-merge';
import {
  ReusableComponentsVehicleModeEnum,
  ServicePatternScheduledStopPointInsertInput,
  ServicePatternScheduledStopPointSetInput,
  StopRegistryNameType,
  StopRegistryQuayInput,
} from '../../../../../generated/graphql';
import {
  Operation,
  selectIsTimingPlaceModalOpen,
  useAppSelector,
  useLoader,
} from '../../../../../redux';
import { StopPlaceState } from '../../../../../types/stop-registry';
import {
  KnownValueKey,
  mapPointToGeoJSON,
  mapPointToStopRegistryGeoJSON,
  mapToValidityPeriod,
  patchKeyValues,
} from '../../../../../utils';
import { parseDate } from '../../../../../utils/time';
import {
  FormActionButtons,
  mapDateInputToValidityEnd,
} from '../../../../common/Forms';
import { useDirtyFormBlockNavigation } from '../../../../common/Forms/NavigationBlocker';
import { ValidationError } from '../../../../common/Inputs';
import { Visible } from '../../../../common/LayoutComponents';
import { CreateTimingPlaceModal } from '../../../../StopRegistry/Stops/Common';
import {
  MISSING_ID,
  StopFormInputState,
  StopFormOutputState,
  stopFormSchema,
} from '../../../../StopRegistry/Stops/Common/StopForm';
import { CreateChanges, CreateStopPointInput, EditChanges } from '../../Types';
import {
  useDefaultErrorHandler,
  usePrepareCreate,
  usePrepareEdit,
} from '../../utils';
import {
  Location,
  PublicCodeAndArea,
  VersionInfo,
  useStopAreaValidityConflict,
} from './index';

type StopFormStateStopPointMappedSetInput = Omit<
  ServicePatternScheduledStopPointInsertInput,
  'located_on_infrastructure_link_id' | 'direction'
>;

function mapFormStateToStopPointSetInput(
  state: StopFormOutputState,
): StopFormStateStopPointMappedSetInput {
  return {
    measured_location: mapPointToGeoJSON(state),
    label: state.publicCode.value,
    priority: state.priority,
    validity_start: parseDate(state.validityStart),
    validity_end: mapDateInputToValidityEnd(
      state.validityEnd,
      state.indefinite,
    ),
    timing_place_id: state.timingPlaceId ?? null,
  };
}

function mapFormStateToStopPointCreateInput(
  state: StopFormOutputState,
): CreateStopPointInput {
  const vehicleMode =
    state.vehicleMode ?? ReusableComponentsVehicleModeEnum.Bus;

  return {
    ...mapFormStateToStopPointSetInput(state),
    vehicle_mode_on_scheduled_stop_point: {
      data: [
        {
          vehicle_mode: vehicleMode,
        },
      ],
    },
  };
}

function mapFormStateToQuayKeyValues(
  state: StopFormOutputState,
): Array<{ key: string; values: string[] }> {
  return compact([
    {
      key: KnownValueKey.ImportedId,
      values: [
        `${state.publicCode.value}-${state.validityStart}-${state.priority}`,
      ],
    },
    { key: KnownValueKey.Priority, values: [state.priority.toString(10)] },
    { key: KnownValueKey.ValidityStart, values: [state.validityStart] },
    state.validityEnd && !state.indefinite
      ? {
          key: KnownValueKey.ValidityEnd,
          values: [state.validityEnd],
        }
      : undefined,
    { key: KnownValueKey.StopState, values: [StopPlaceState.InOperation] },
  ]);
}

function mapFormStateToQuayInput(
  state: StopFormOutputState,
): StopRegistryQuayInput {
  return {
    geometry: mapPointToStopRegistryGeoJSON(state),
    publicCode: state.publicCode.value,
    description: {
      lang: 'fin',
      value: state.locationFin,
    },
    alternativeNames: [
      {
        nameType: StopRegistryNameType.Other,
        name: { lang: 'swe', value: state.locationSwe },
      },
    ],
    keyValues: mapFormStateToQuayKeyValues(state),
    versionComment: state.reasonForChange !== '' ? state.reasonForChange : null,
  };
}

const isDirtyMap: {
  readonly [
    key in keyof ServicePatternScheduledStopPointSetInput
  ]: ReadonlyArray<keyof StopFormOutputState>;
} = {
  measured_location: ['latitude', 'longitude'],
  priority: ['priority'],
  validity_start: ['validityStart'],
  validity_end: ['validityEnd', 'indefinite'],
  timing_place_id: ['timingPlaceId'],
};

// Only pick changed fields, needed to keep Tiamat happy when updating fields,
// not in Tiamat.
function pickChangedFieldsForPatch(
  input: ServicePatternScheduledStopPointSetInput,
  dirtyFields: Partial<Readonly<FieldNamesMarkedBoolean<StopFormInputState>>>,
): ServicePatternScheduledStopPointSetInput {
  const dirty = Object.entries(input).filter(([key]) => {
    const formKeys =
      isDirtyMap[key as keyof ServicePatternScheduledStopPointSetInput];
    if (formKeys) {
      return formKeys.some((formKey) => dirtyFields[formKey]);
    }

    // Label/PublicCode cannot be updated
    if (key === 'label') {
      return false;
    }

    return true;
  });

  return Object.fromEntries(dirty);
}

type DirtyFields = Partial<
  Readonly<FieldNamesMarkedBoolean<StopFormInputState>>
>;

function getGeometryPatch(
  { latitude, longitude }: DirtyFields,
  formState: StopFormOutputState,
): StopRegistryQuayInput {
  if (latitude || longitude) {
    return { geometry: mapPointToStopRegistryGeoJSON(formState) };
  }

  return {};
}

function getKeyValuesPatch(
  { priority, validityStart, validityEnd, indefinite }: DirtyFields,
  formState: StopFormOutputState,
): StopRegistryQuayInput {
  if (priority || validityStart || validityEnd || indefinite) {
    const filteredKeyValues = patchKeyValues(
      formState,
      mapFormStateToQuayKeyValues(formState),
    ).filter((kv) =>
      kv?.key !== KnownValueKey.ValidityEnd ? true : !formState.indefinite,
    );

    return {
      keyValues: filteredKeyValues,
    };
  }

  return {};
}

function getLocationPatch(
  { locationFin, locationSwe }: DirtyFields,
  formState: StopFormOutputState,
): StopRegistryQuayInput {
  const patchFin: StopRegistryQuayInput = {
    description: { lang: 'fin', value: formState.locationFin },
  };

  const patchSwe: StopRegistryQuayInput = {
    alternativeNames: [
      {
        nameType: StopRegistryNameType.Other,
        name: { lang: 'swe', value: formState.locationSwe },
      },
    ],
  };

  if (locationFin && locationSwe) {
    return { ...patchFin, ...patchSwe };
  }

  if (locationFin) {
    return patchFin;
  }

  if (locationSwe) {
    return patchSwe;
  }

  return {};
}

function getReasonForChangePatch(
  { reasonForChange }: DirtyFields,
  formState: StopFormOutputState,
): StopRegistryQuayInput {
  if (reasonForChange && formState.reasonForChange !== '') {
    return { versionComment: formState.reasonForChange };
  }

  return { versionComment: null };
}

function pickChangedFieldsForQuayPatch(
  dirtyFields: Partial<Readonly<FieldNamesMarkedBoolean<StopFormInputState>>>,
  formState: StopFormOutputState,
): StopRegistryQuayInput {
  return {
    ...getGeometryPatch(dirtyFields, formState),
    ...getKeyValuesPatch(dirtyFields, formState),
    ...getLocationPatch(dirtyFields, formState),
    ...getReasonForChangePatch(dirtyFields, formState),
  };
}

type StopFormProps = {
  readonly className?: string;
  readonly editing: boolean;
  readonly defaultValues: DefaultValues<StopFormInputState>;
  readonly onCancel: () => void;
  readonly testIdPrefix: string;
} & (
  | {
      readonly onSubmit: (changes: CreateChanges | EditChanges) => void;
      readonly submitState?: false | never;
    }
  | {
      readonly onSubmit: (
        changes: CreateChanges | EditChanges,
        state: StopFormOutputState,
      ) => void;
      readonly submitState: true;
    }
);

const StopFormComponent: ForwardRefRenderFunction<
  HTMLFormElement,
  StopFormProps
> = (
  {
    className,
    editing,
    defaultValues,
    onSubmit,
    submitState,
    onCancel,
    testIdPrefix,
  },
  ref,
) => {
  const { t } = useTranslation();

  const methods = useForm<StopFormInputState, unknown, StopFormOutputState>({
    defaultValues,
    resolver: zodResolver(stopFormSchema),
  });
  useDirtyFormBlockNavigation(methods.formState, 'StopForm', {
    allowSearchChange: true, // Allow search change so that moving the map does not show the navigation blocked dialog
    allowStateChange: true, // Allow state change so that location state updates do not show the navigation blocked dialog
  });

  const {
    formState: { dirtyFields, errors },
    handleSubmit,
    setValue,
  } = methods;
  const missingId = errors.stopId?.message === MISSING_ID;

  const [validityStart, validityEnd, indefinite, stopArea] = methods.watch([
    'validityStart',
    'validityEnd',
    'indefinite',
    'stopArea',
  ]);
  const { hasConflict } = useStopAreaValidityConflict({
    stopArea,
    validityStart,
    validityEnd,
    indefinite,
  });
  const stopAreaValidityError =
    hasConflict && stopArea ? (
      <ValidationError
        fieldPath="stopAreaValidity"
        errorMessage={t(($) => $.stops.stopAreaValidityNotEnough, {
          validity: mapToValidityPeriod(
            t,
            parseDate(stopArea.validityStart),
            stopArea.validityEnd ? parseDate(stopArea.validityEnd) : null,
          ),
        })}
      />
    ) : null;

  const prepareEdit = usePrepareEdit();
  const defaultErrorHandler = useDefaultErrorHandler();
  const prepareCreate = usePrepareCreate();
  const { setIsLoading } = useLoader(Operation.SaveStop);
  const isTimingPlaceModalOpen = useAppSelector(selectIsTimingPlaceModalOpen);

  const onEdit = async (state: StopFormOutputState) => {
    // in case of editing, the stopId is valid
    if (!state.stopId || !state.quayId || !state.stopArea?.netexId) {
      throw new Error(
        `Expected form to have StopId(${state.stopId}), QuayId(${state.quayId}) and StopPlaceId(${state.stopArea?.netexId})!`,
      );
    }

    return prepareEdit({
      stopLabel: state.publicCode.value,
      stopId: state.stopId,
      stopPointPatch: pickChangedFieldsForPatch(
        mapFormStateToStopPointSetInput(state),
        dirtyFields,
      ),
      stopPlaceId: state.stopArea.netexId,
      quayId: state.quayId,
      quayPatch: pickChangedFieldsForQuayPatch(dirtyFields, state),
    });
  };

  const onCreate = async (state: StopFormOutputState) => {
    return prepareCreate({
      stopPoint: mapFormStateToStopPointCreateInput(state),
      quay: mapFormStateToQuayInput(state),
      // Typed as nullable, but refined to be non nullable after validation.
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      stopPlaceId: state.stopArea!.netexId,
    });
  };

  const onFormSubmit = async (state: StopFormOutputState) => {
    setIsLoading(true);
    try {
      const changes = state.stopId
        ? await onEdit(state)
        : await onCreate(state);
      setIsLoading(false);
      return submitState ? onSubmit(changes, state) : onSubmit(changes);
    } catch (err) {
      setIsLoading(false);
      return defaultErrorHandler(err as Error);
    }
  };

  const onTimingPlaceCreated = (timingPlaceId: UUID) => {
    setValue('timingPlaceId', timingPlaceId, {
      shouldDirty: true,
    });
  };

  return (
    <FormProvider {...methods}>
      <form
        className={twMerge('flex flex-col text-sm font-normal', className)}
        onSubmit={handleSubmit(onFormSubmit)}
        ref={ref}
      >
        <div className="min-h-0 overflow-auto">
          <PublicCodeAndArea
            className="p-4"
            publicCodeDisabled={editing}
            // Either editing or stop creating was initiated from a Stip Area.
            stopAreaDisabled={!!defaultValues.stopArea}
          />
          <Location className="p-4" />
          <VersionInfo
            className="border-t border-light-grey p-4"
            validityError={stopAreaValidityError}
          />

          {missingId ?? (
            <ValidationError
              errorMessage={t(($) => $.stops.missingIds)}
              fieldPath="stopId"
            />
          )}
        </div>
        <FormActionButtons
          onCancel={onCancel}
          testIdPrefix={testIdPrefix}
          isDisabled={
            !methods.formState.isDirty ||
            methods.formState.isSubmitting ||
            hasConflict
          }
          isSubmitting={methods.formState.isSubmitting}
          variant="modal"
        />
      </form>
      <Visible visible={isTimingPlaceModalOpen}>
        <CreateTimingPlaceModal onTimingPlaceCreated={onTimingPlaceCreated} />
      </Visible>
    </FormProvider>
  );
};

export const StopForm = forwardRef(StopFormComponent);
