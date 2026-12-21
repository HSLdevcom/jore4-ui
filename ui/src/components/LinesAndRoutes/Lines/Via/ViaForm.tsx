import { zodResolver } from '@hookform/resolvers/zod';
import { FC, useRef } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { JourneyPatternScheduledStopPointInJourneyPattern } from '../../../../generated/graphql';
import { defaultLocalizedString } from '../../../../utils';
import { SimpleButton } from '../../../common/Buttons';
import {
  buildFormDefaultValues,
  localizedStringRequired,
  submitFormByRef,
} from '../../../common/Forms';
import { useDirtyFormBlockNavigation } from '../../../common/Forms/NavigationBlocker';
import { InputField } from '../../../common/Inputs';
import { Row } from '../../../common/LayoutComponents';

export const schema = z.object({
  viaPointName: localizedStringRequired,
  viaPointShortName: localizedStringRequired,
  isViaPoint: z.boolean(),
});

export type FormInputState = z.input<typeof schema>;
export type FormOutputState = z.output<typeof schema>;

type ViaFormProps = {
  readonly defaultValues?: FormInputState;
  readonly className?: string;
  readonly onSubmit: (state: FormOutputState) => void;
  readonly onRemove: () => void;
  readonly onCancel: () => void;
};

const testIds = {
  finnishName: 'ViaForm::finnishName',
  swedishName: 'ViaForm::swedishName',
  englishName: 'ViaForm::englishName',
  finnishShortName: 'ViaForm::finnishShortName',
  swedishShortName: 'ViaForm::swedishShortName',
  englishShortName: 'ViaForm::englishShortName',
  saveButton: 'ViaForm::saveButton',
  removeButton: 'ViaForm::removeButton',
};

export function mapStopJourneyPatternToFormState(
  stopInfo: JourneyPatternScheduledStopPointInJourneyPattern,
): FormInputState {
  return buildFormDefaultValues(schema, {
    isViaPoint: stopInfo.is_via_point,
    viaPointName: defaultLocalizedString(stopInfo.via_point_name_i18n),
    viaPointShortName: defaultLocalizedString(
      stopInfo.via_point_short_name_i18n,
    ),
  });
}

export const ViaForm: FC<ViaFormProps> = ({
  defaultValues,
  className,
  onSubmit,
  onCancel,
  onRemove,
}) => {
  const { t } = useTranslation();
  const formRef = useRef<ExplicitAny>(null);

  const methods = useForm({
    defaultValues,
    resolver: zodResolver(schema),
  });
  useDirtyFormBlockNavigation(methods.formState, 'ViaForm');

  const { handleSubmit } = methods;

  const onSave = () => {
    submitFormByRef(formRef);
  };

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        ref={formRef}
        className={className}
      >
        <Row className="mb-5">
          <InputField<FormInputState>
            className="flex-1"
            type="text"
            translationPrefix="viaModal"
            fieldPath="viaPointName.fi_FI"
            testId={testIds.finnishName}
            required
          />
        </Row>
        <Row className="mb-5">
          <InputField<FormInputState>
            className="flex-1"
            type="text"
            translationPrefix="viaModal"
            fieldPath="viaPointShortName.fi_FI"
            testId={testIds.finnishShortName}
            required
          />
        </Row>
        <Row className="mb-5">
          <InputField<FormInputState>
            className="flex-1"
            type="text"
            translationPrefix="viaModal"
            fieldPath="viaPointName.sv_FI"
            testId={testIds.swedishName}
            required
          />
        </Row>
        <Row className="mb-5">
          <InputField<FormInputState>
            className="flex-1"
            type="text"
            translationPrefix="viaModal"
            fieldPath="viaPointShortName.sv_FI"
            testId={testIds.swedishShortName}
            required
          />
        </Row>
        <Row className="mb-5">
          <InputField<FormInputState>
            className="flex-1"
            type="text"
            translationPrefix="viaModal"
            fieldPath="viaPointName.en_US"
            testId={testIds.englishName}
          />
        </Row>
        <Row className="mb-5">
          <InputField<FormInputState>
            className="flex-1"
            type="text"
            translationPrefix="viaModal"
            fieldPath="viaPointShortName.en_US"
            testId={testIds.englishShortName}
          />
        </Row>
        <Row className="gap-4">
          <SimpleButton onClick={onCancel} inverted>
            {t(($) => $.cancel)}
          </SimpleButton>
          <SimpleButton
            disabled={!defaultValues?.isViaPoint}
            onClick={onRemove}
            inverted
            testId={testIds.removeButton}
          >
            {t(($) => $.viaModal.removeViaInfo)}
          </SimpleButton>
          <SimpleButton onClick={onSave} testId={testIds.saveButton}>
            {t(($) => $.viaModal.setViaInfo)}
          </SimpleButton>
        </Row>
      </form>
    </FormProvider>
  );
};
