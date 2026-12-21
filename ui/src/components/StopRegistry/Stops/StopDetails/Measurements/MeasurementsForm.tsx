import { zodResolver } from '@hookform/resolvers/zod';
import { ForwardRefRenderFunction, forwardRef } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  StopRegistryGuidanceType,
  StopRegistryMapType,
  StopRegistryPedestrianCrossingRampType,
  StopRegistryShelterWidthType,
  StopRegistryStopType,
} from '../../../../../generated/graphql';
import {
  mapStopRegistryGuidanceTypeToUiName,
  mapStopRegistryMapTypeToUiName,
  mapStopRegistryPedestrianCrossingRampTypeToUiName,
  mapStopRegistryShelterWidthTypeToUiName,
  mapStopRegistryStopTypeToUiName,
} from '../../../../../utils/i18n';
import {
  EnumDropdown,
  NullableBooleanDropdown,
} from '../../../../common/Dropdowns';
import { FormActionButtons } from '../../../../common/Forms';
import { useDirtyFormBlockNavigation } from '../../../../common/Forms/NavigationBlocker';
import { InputElement, InputField } from '../../../../common/Inputs';
import {
  Column,
  HorizontalSeparator,
  Row,
} from '../../../../common/LayoutComponents';
import {
  MeasurementsFormInputState,
  MeasurementsFormOutputState,
  measurementsFormSchema,
} from './schema';

const testIds = {
  container: 'MeasurementsForm::container',
  stopType: 'MeasurementsForm::stopType',
  curvedStop: 'MeasurementsForm::curvedStop',
  shelterType: 'MeasurementsForm::shelterType',
  shelterLaneDistance: 'MeasurementsForm::shelterLaneDistance',
  curbBackOfRailDistance: 'MeasurementsForm::curbBackOfRailDistance',
  stopAreaSideSlope: 'MeasurementsForm::stopAreaSideSlope',
  stopAreaLengthwiseSlope: 'MeasurementsForm::stopAreaLengthwiseSlope',
  structureLaneDistance: 'MeasurementsForm::structureLaneDistance',
  stopElevationFromRailTop: 'MeasurementsForm::stopElevationFromRailTop',
  stopElevationFromSidewalk: 'MeasurementsForm::stopElevationFromSidewalk',
  lowerCleatHeight: 'MeasurementsForm::lowerCleatHeight',
  curbDriveSideOfRailDistance: 'MeasurementsForm::curbDriveSideOfRailDistance',
  endRampSlope: 'MeasurementsForm::endRampSlope',
  serviceAreaWidth: 'MeasurementsForm::serviceAreaWidth',
  serviceAreaLength: 'MeasurementsForm::serviceAreaLength',
  pedestrianCrossingRampType: 'MeasurementsForm::pedestrianCrossingRampType',
  stopAreaSurroundingsAccessible:
    'MeasurementsForm::stopAreaSurroundingsAccessible',
  guidanceType: 'MeasurementsForm::guidanceType',
  mapType: 'MeasurementsForm::mapType',
  platformEdgeWarningArea: 'MeasurementsForm::platformEdgeWarningArea',
  sidewalkAccessibleConnection:
    'MeasurementsForm::sidewalkAccessibleConnection',
  guidanceStripe: 'MeasurementsForm::guidanceStripe',
  serviceAreaStripes: 'MeasurementsForm::serviceAreaStripes',
  guidanceTiles: 'MeasurementsForm::guidanceTiles',
};

type MeasurementsFormComponentProps = {
  readonly className?: string;
  readonly defaultValues: MeasurementsFormInputState;
  readonly onSubmit: (state: MeasurementsFormOutputState) => void;
  readonly onCancel: () => void;
  readonly testIdPrefix: string;
};

const MeasurementsFormComponent: ForwardRefRenderFunction<
  ExplicitAny,
  MeasurementsFormComponentProps
> = ({ className, defaultValues, onSubmit, onCancel, testIdPrefix }, ref) => {
  const { t } = useTranslation();
  const methods = useForm<
    MeasurementsFormInputState,
    unknown,
    MeasurementsFormOutputState
  >({
    defaultValues,
    resolver: zodResolver(measurementsFormSchema),
  });
  useDirtyFormBlockNavigation(methods.formState, 'MeasurementsForm');
  const { handleSubmit } = methods;

  return (
    <FormProvider {...methods}>
      <form
        data-testid={testIds.container}
        className={className}
        onSubmit={handleSubmit(onSubmit)}
        ref={ref}
      >
        <Column className="gap-4">
          <Row className="flex-wrap items-end gap-4">
            <InputField<MeasurementsFormInputState>
              translationPrefix="stopDetails.measurements"
              fieldPath="stopType"
              testId={testIds.stopType}

              inputElementRenderer={(props) => (
                <EnumDropdown<StopRegistryStopType>
                  enumType={StopRegistryStopType}
                  placeholder={t(($) => $.unknown)}
                  uiNameMapper={(value) =>
                    mapStopRegistryStopTypeToUiName(t, value)
                  }
                  includeNullOption
                  {...props}
                />
              )}
            />
            <InputField<MeasurementsFormInputState, boolean | null>
              translationPrefix="stopDetails.measurements"
              fieldPath="curvedStop"
              testId={testIds.curvedStop}

              inputElementRenderer={(props) => (
                <NullableBooleanDropdown
                  placeholder={t(($) => $.unknown)}
                  buttonClassName="min-w-32"
                  {...props}
                />
              )}
            />
            <InputField<MeasurementsFormInputState>
              translationPrefix="stopDetails.measurements"
              fieldPath="shelterType"
              testId={testIds.shelterType}

              inputElementRenderer={(props) => (
                <EnumDropdown<StopRegistryShelterWidthType>
                  enumType={StopRegistryShelterWidthType}
                  placeholder={t(($) => $.unknown)}
                  uiNameMapper={(value) =>
                    mapStopRegistryShelterWidthTypeToUiName(t, value)
                  }
                  includeNullOption
                  {...props}
                />
              )}
            />
            <InputField<MeasurementsFormInputState>
              type="number"
              translationPrefix="stopDetails.measurements"
              min={0}
              step="any"
              fieldPath="shelterLaneDistance"
              className="max-w-36"
              inputClassName="w-20"
              testId={testIds.shelterLaneDistance}
            />
            <InputField<MeasurementsFormInputState>
              type="number"
              translationPrefix="stopDetails.measurements"
              min={0}
              step="any"
              fieldPath="curbBackOfRailDistance"
              className="max-w-36"
              inputClassName="w-20"
              testId={testIds.curbBackOfRailDistance}
            />
          </Row>
          <Row className="flex-wrap items-end gap-4">
            <InputField<MeasurementsFormInputState>
              type="number"
              translationPrefix="stopDetails.measurements"
              step="any"
              fieldPath="stopAreaSideSlope"
              className="max-w-32"
              inputClassName="w-20"
              testId={testIds.stopAreaSideSlope}
            />
            <InputField<MeasurementsFormInputState>
              type="number"
              translationPrefix="stopDetails.measurements"
              min={0}
              step="any"
              fieldPath="stopAreaLengthwiseSlope"
              className="max-w-32"
              inputClassName="w-20"
              testId={testIds.stopAreaLengthwiseSlope}
            />
            <InputField<MeasurementsFormInputState>
              type="number"
              translationPrefix="stopDetails.measurements"
              min={0}
              step="any"
              fieldPath="structureLaneDistance"
              className="max-w-44"
              inputClassName="w-20"
              testId={testIds.structureLaneDistance}
            />
            <InputField<MeasurementsFormInputState>
              type="number"
              translationPrefix="stopDetails.measurements"
              min={0}
              step="any"
              fieldPath="stopElevationFromRailTop"
              className="max-w-40"
              inputClassName="w-20"
              testId={testIds.stopElevationFromRailTop}
            />
            <InputField<MeasurementsFormInputState>
              type="number"
              translationPrefix="stopDetails.measurements"
              min={0}
              step="any"
              fieldPath="stopElevationFromSidewalk"
              className="max-w-48"
              inputClassName="w-20"
              testId={testIds.stopElevationFromSidewalk}
            />
            <InputField<MeasurementsFormInputState>
              type="number"
              translationPrefix="stopDetails.measurements"
              min={0}
              step="any"
              fieldPath="lowerCleatHeight"
              className="max-w-24"
              testId={testIds.lowerCleatHeight}
            />
          </Row>
          <Row className="flex-wrap items-end gap-4">
            <InputField<MeasurementsFormInputState>
              type="number"
              translationPrefix="stopDetails.measurements"
              min={0}
              step="any"
              fieldPath="curbDriveSideOfRailDistance"
              className="max-w-44"
              inputClassName="w-20"
              testId={testIds.curbDriveSideOfRailDistance}
            />
            <InputField<MeasurementsFormInputState>
              type="number"
              translationPrefix="stopDetails.measurements"
              step="any"
              fieldPath="endRampSlope"
              className="max-w-20"
              inputClassName="w-20"
              testId={testIds.endRampSlope}
            />
            <InputField<MeasurementsFormInputState>
              type="number"
              translationPrefix="stopDetails.measurements"
              min={0}
              step="any"
              fieldPath="serviceAreaWidth"
              className="max-w-24"
              inputClassName="w-20"
              testId={testIds.serviceAreaWidth}
            />
            <InputField<MeasurementsFormInputState>
              type="number"
              translationPrefix="stopDetails.measurements"
              min={0}
              step="any"
              fieldPath="serviceAreaLength"
              className="max-w-24"
              inputClassName="w-20"
              testId={testIds.serviceAreaLength}
            />
            <InputField<MeasurementsFormInputState>
              translationPrefix="stopDetails.measurements"
              fieldPath="pedestrianCrossingRampType"
              testId={testIds.pedestrianCrossingRampType}

              inputElementRenderer={(props) => (
                <EnumDropdown<StopRegistryPedestrianCrossingRampType>
                  enumType={StopRegistryPedestrianCrossingRampType}
                  placeholder={t(($) => $.unknown)}
                  uiNameMapper={(value) =>
                    mapStopRegistryPedestrianCrossingRampTypeToUiName(t, value)
                  }
                  includeNullOption
                  {...props}
                />
              )}
            />
          </Row>
          <HorizontalSeparator />
          <Row className="flex-wrap items-end gap-4">
            <InputField<MeasurementsFormInputState, boolean | null>
              translationPrefix="stopDetails.measurements"
              fieldPath="stopAreaSurroundingsAccessible"
              testId={testIds.stopAreaSurroundingsAccessible}

              inputElementRenderer={(props) => (
                <NullableBooleanDropdown
                  placeholder={t(($) => $.unknown)}
                  buttonClassName="min-w-32"
                  translationKeys={{
                    true: ($) => $.stopDetails.measurements.accessible,
                    false: ($) => $.stopDetails.measurements.inaccessible,
                    null: ($) => $.unknown,
                  }}
                  {...props}
                />
              )}
            />
            <InputField<MeasurementsFormInputState>
              translationPrefix="stopDetails.measurements"
              fieldPath="guidanceType"
              testId={testIds.guidanceType}

              inputElementRenderer={(props) => (
                <EnumDropdown<StopRegistryGuidanceType>
                  enumType={StopRegistryGuidanceType}
                  placeholder={t(($) => $.unknown)}
                  uiNameMapper={(value) =>
                    mapStopRegistryGuidanceTypeToUiName(t, value)
                  }
                  includeNullOption
                  buttonClassName="min-w-32"
                  {...props}
                />
              )}
            />
            <InputField<MeasurementsFormInputState>
              translationPrefix="stopDetails.measurements"
              fieldPath="mapType"
              testId={testIds.mapType}

              inputElementRenderer={(props) => (
                <EnumDropdown<StopRegistryMapType>
                  enumType={StopRegistryMapType}
                  placeholder={t(($) => $.unknown)}
                  uiNameMapper={(value) =>
                    mapStopRegistryMapTypeToUiName(t, value)
                  }
                  includeNullOption
                  buttonClassName="min-w-32"
                  {...props}
                />
              )}
            />
          </Row>
          <Row className="flex-wrap items-end gap-4">
            <label
              htmlFor="sidewalkAccessibleConnection"
              className="inline-flex font-normal"
            >
              <InputElement<MeasurementsFormInputState>
                type="checkbox"
                id="sidewalkAccessibleConnection"
                fieldPath="sidewalkAccessibleConnection"
                className="mr-2 h-6 w-6"
                testId={testIds.sidewalkAccessibleConnection}
              />
              {t(
                ($) => $.stopDetails.measurements.sidewalkAccessibleConnection,
              )}
            </label>
            <label
              htmlFor="platformEdgeWarningArea"
              className="inline-flex font-normal"
            >
              <InputElement<MeasurementsFormInputState>
                type="checkbox"
                id="platformEdgeWarningArea"
                fieldPath="platformEdgeWarningArea"
                className="mr-2 h-6 w-6"
                testId={testIds.platformEdgeWarningArea}
              />
              {t(($) => $.stopDetails.measurements.platformEdgeWarningArea)}
            </label>
            <label htmlFor="guidanceStripe" className="inline-flex font-normal">
              <InputElement<MeasurementsFormInputState>
                type="checkbox"
                id="guidanceStripe"
                fieldPath="guidanceStripe"
                className="mr-2 h-6 w-6"
                testId={testIds.guidanceStripe}
              />
              {t(($) => $.stopDetails.measurements.guidanceStripe)}
            </label>
            <label
              htmlFor="serviceAreaStripes"
              className="inline-flex font-normal"
            >
              <InputElement<MeasurementsFormInputState>
                type="checkbox"
                id="serviceAreaStripes"
                fieldPath="serviceAreaStripes"
                className="mr-2 h-6 w-6"
                testId={testIds.serviceAreaStripes}
              />
              {t(($) => $.stopDetails.measurements.serviceAreaStripes)}
            </label>
            <label htmlFor="guidanceTiles" className="inline-flex font-normal">
              <InputElement<MeasurementsFormInputState>
                type="checkbox"
                id="guidanceTiles"
                fieldPath="guidanceTiles"
                className="mr-2 h-6 w-6"
                testId={testIds.guidanceTiles}
              />
              {t(($) => $.stopDetails.measurements.guidanceTiles)}
            </label>
          </Row>
        </Column>
        <FormActionButtons
          onCancel={onCancel}
          testIdPrefix={testIdPrefix}
          isDisabled={
            !methods.formState.isDirty || methods.formState.isSubmitting
          }
          isSubmitting={methods.formState.isSubmitting}
          variant="infoContainer"
        />
      </form>
    </FormProvider>
  );
};

export const MeasurementsForm = forwardRef(MeasurementsFormComponent);
