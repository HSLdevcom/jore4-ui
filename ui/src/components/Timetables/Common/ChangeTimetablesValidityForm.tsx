import { zodResolver } from '@hookform/resolvers/zod';
import { FC, useRef } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { SimpleButton } from '../../common/Buttons';
import { requiredString, submitFormByRef } from '../../common/Forms';
import { useDirtyFormBlockNavigation } from '../../common/Forms/NavigationBlocker';
import { InputField } from '../../common/Inputs';
import {
  FormColumn,
  FormRow,
  Row,
  Visible,
} from '../../common/LayoutComponents';
import { AffectedRouteLabels } from './AffectedRouteLabels';

export const schema = z.object({
  validityStart: requiredString.regex(/[0-9]{4}-[0-9]{2}-[0-9]{2}/),
  validityEnd: requiredString.regex(/[0-9]{4}-[0-9]{2}-[0-9]{2}/),
});

export type FormInputState = z.input<typeof schema>;
export type FormOutputState = z.output<typeof schema>;

type ChangeTimetablesValidityFormProps = {
  readonly defaultValues?: Partial<FormInputState>;
  readonly className?: string;
  readonly onSubmit: (state: FormOutputState) => void;
  readonly onCancel: () => void;
  readonly affectedRouteLabels: ReadonlyArray<string>;
};

const testIds = {
  saveButton: 'ChangeTimetablesValidityForm::saveButton',
  startDateInput: 'ChangeTimetablesValidityForm::startDateInput',
  endDateInput: 'ChangeTimetablesValidityForm::endDateInput',
};

export const ChangeTimetablesValidityForm: FC<
  ChangeTimetablesValidityFormProps
> = ({ defaultValues, className, onSubmit, onCancel, affectedRouteLabels }) => {
  const { t } = useTranslation();
  const formRef = useRef<ExplicitAny>(null);

  const methods = useForm<FormInputState>({
    defaultValues,
    resolver: zodResolver(schema),
  });
  useDirtyFormBlockNavigation(
    methods.formState,
    'ChangeTimetablesValidityForm',
  );

  const { handleSubmit } = methods;

  const onSave = () => submitFormByRef(formRef);

  return (
    <FormProvider {...methods}>
      <form
        id="confirm-timetables-import-form"
        className={className}
        onSubmit={handleSubmit(onSubmit)}
        ref={formRef}
      >
        <h3 className="mb-6">
          {t(($) => $.changeTimetablesValidityModal.validity)}
        </h3>
        <FormColumn>
          <FormRow mdColumns={2}>
            <InputField<FormInputState>
              type="date"
              translationPrefix="validityPeriod"
              fieldPath="validityStart"
              testId={testIds.startDateInput}
            />
            <InputField<FormInputState>
              type="date"
              translationPrefix="validityPeriod"
              fieldPath="validityEnd"
              testId={testIds.endDateInput}
            />
          </FormRow>
        </FormColumn>
        <Visible visible={affectedRouteLabels.length > 1}>
          <AffectedRouteLabels
            affectedRouteLabels={affectedRouteLabels}
            text={t(
              ($) => $.changeTimetablesValidityModal.noticeChangesInRoutes,
            )}
          />
        </Visible>
        <Row className="mt-6 justify-end gap-4">
          <SimpleButton onClick={onCancel} inverted>
            {t(($) => $.cancel)}
          </SimpleButton>
          <SimpleButton testId={testIds.saveButton} onClick={onSave}>
            {t(($) => $.save)}
          </SimpleButton>
        </Row>
      </form>
    </FormProvider>
  );
};
