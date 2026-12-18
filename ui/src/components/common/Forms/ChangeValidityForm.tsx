import { ReactNode } from 'react';
import { FieldValues, Path } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { TranslationKey } from '../../../i18n';
import { Priority } from '../../../types/enums';
import { InputField } from '../Inputs';
import { FormRow, Row } from '../LayoutComponents';
import { ChangeValidityFormOutputState } from './ChangeValidityForm.schema';
import { PriorityForm } from './PriorityForm';
import { ValidityPeriodForm } from './ValidityPeriodForm';

type VersionCommentFieldProps = {
  readonly translationPrefix: TranslationKey;
  readonly testId: string;
  readonly customTitlePath?: TranslationKey;
};

const testIds = { container: 'ChangeValidityForm::container' };

type ChangeValidityFormProps = {
  readonly className?: string;
  readonly hiddenPriorities?: ReadonlyArray<Priority>;
  readonly dateInputRowClassName?: string;
  readonly modalLayout?: boolean;
  readonly title?: string;
  readonly versionCommentField?: VersionCommentFieldProps;
  readonly validityPeriodError?: ReactNode;
};

/**
 * Component for selecting priority and validity period for an entity (e.g. line, route, stop).
 * Can be merged with other forms.
 */
export const ChangeValidityForm = <
  TFormState extends FieldValues = ChangeValidityFormOutputState,
>({
  className,
  hiddenPriorities,
  dateInputRowClassName,
  modalLayout = false,
  title,
  versionCommentField,
  validityPeriodError,
}: ChangeValidityFormProps) => {
  const { t } = useTranslation();

  return (
    <div className={className} data-testid={testIds.container}>
      <h3>{title ?? t(($) => $.saveChangesModal.validityPeriod)}</h3>
      <div className={modalLayout ? undefined : 'w-full lg:w-fit'}>
        {versionCommentField && (
          <FormRow className="mb-4 pt-6 md:gap-x-4" mdColumns={1} smColumns={1}>
            <InputField<TFormState>
              type="text"
              translationPrefix={versionCommentField.translationPrefix}
              customTitlePath={versionCommentField.customTitlePath}
              fieldPath={'versionComment' as Path<TFormState>}
              testId={versionCommentField.testId}
            />
          </FormRow>
        )}
        {modalLayout ? (
          <>
            <FormRow className="mb-4 pt-6">
              <PriorityForm hiddenPriorities={hiddenPriorities} />
            </FormRow>
            <ValidityPeriodForm dateInputRowClassName={dateInputRowClassName} />
          </>
        ) : (
          <Row className="mb-4 items-start gap-6 pt-2">
            <PriorityForm
              hiddenPriorities={hiddenPriorities}
              priorityButtonClassName="w-auto min-w-[128px] shrink-0 grow-0"
            />
            <ValidityPeriodForm dateInputRowClassName={dateInputRowClassName} />
          </Row>
        )}
        {validityPeriodError}
      </div>
    </div>
  );
};
