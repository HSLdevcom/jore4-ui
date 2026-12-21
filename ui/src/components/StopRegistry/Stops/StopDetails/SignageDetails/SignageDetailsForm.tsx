import { zodResolver } from '@hookform/resolvers/zod';
import { ForwardRefRenderFunction, forwardRef } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { StopPlaceSignType } from '../../../../../types/stop-registry';
import { mapStopPlaceSignTypeToUiName } from '../../../../../utils/i18n';
import { EnumDropdown } from '../../../../common/Dropdowns';
import { FormActionButtons } from '../../../../common/Forms';
import { useDirtyFormBlockNavigation } from '../../../../common/Forms/NavigationBlocker';
import { InputElement, InputField } from '../../../../common/Inputs';
import { Column, Row } from '../../../../common/LayoutComponents';
import {
  SignageDetailsFormInputState,
  SignageDetailsFormOutputState,
  signageDetailsFormSchema,
} from './schema';

const testIds = {
  numberOfFrames: 'SignageDetailsForm::numberOfFrames',
  replacesRailSign: 'SignageDetailsForm::replacesRailSign',
  signType: 'SignageDetailsForm::signType',
  signageInstructionExceptions:
    'SignageDetailsForm::signageInstructionExceptions',
};

type SignageDetailsFormProps = {
  readonly className?: string;
  readonly defaultValues: SignageDetailsFormInputState;
  readonly onSubmit: (state: SignageDetailsFormOutputState) => void;
  readonly onCancel: () => void;
  readonly testIdPrefix: string;
};

const SignageDetailsFormComponent: ForwardRefRenderFunction<
  ExplicitAny,
  SignageDetailsFormProps
> = ({ className, defaultValues, onSubmit, onCancel, testIdPrefix }, ref) => {
  const { t } = useTranslation();
  const methods = useForm<
    SignageDetailsFormInputState,
    unknown,
    SignageDetailsFormOutputState
  >({
    defaultValues,
    resolver: zodResolver(signageDetailsFormSchema),
  });
  useDirtyFormBlockNavigation(methods.formState, 'SignageDetailsForm');
  const { handleSubmit } = methods;

  return (
    <FormProvider {...methods}>
      <form className={className} onSubmit={handleSubmit(onSubmit)} ref={ref}>
        <Row className="flex-wrap gap-10">
          <Column className="shrink gap-y-5">
            <Row className="flex-wrap gap-8">
              <InputField<SignageDetailsFormInputState>
                translationPrefix="stopDetails.signs"
                fieldPath="signType"
                testId={testIds.signType}

                inputElementRenderer={(props) => (
                  <EnumDropdown<StopPlaceSignType>
                    enumType={StopPlaceSignType}
                    placeholder={t(($) => $.stopDetails.signs.signType)}
                    uiNameMapper={(value) =>
                      mapStopPlaceSignTypeToUiName(t, value)
                    }
                    {...props}
                  />
                )}
              />
              <InputField<SignageDetailsFormInputState>
                type="number"
                translationPrefix="stopDetails.signs"
                min={0}
                fieldPath="numberOfFrames"
                inputClassName="w-1/2"
                testId={testIds.numberOfFrames}
              />
            </Row>
            <Row className="flex-wrap gap-8">
              <label
                htmlFor="replacesRailSign"
                className="inline-flex font-normal"
              >
                <InputElement<SignageDetailsFormInputState>
                  type="checkbox"
                  id="replacesRailSign"
                  fieldPath="replacesRailSign"
                  className="mr-2 h-6 w-6"
                  testId={testIds.replacesRailSign}
                />
                {t(($) => $.stopDetails.signs.replacesRailSign)}
              </label>
            </Row>
          </Column>
          <Column className="h-auto grow">
            <InputField<SignageDetailsFormInputState>
              translationPrefix="stopDetails.signs"
              fieldPath="signageInstructionExceptions"
              testId={testIds.signageInstructionExceptions}
              className="h-full"
              type="textarea"
            />
          </Column>
        </Row>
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

export const SignageDetailsForm = forwardRef(SignageDetailsFormComponent);
