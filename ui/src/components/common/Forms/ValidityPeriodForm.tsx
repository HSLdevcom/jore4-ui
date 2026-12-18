import { FC } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { InputField } from '../Inputs';
import { FormColumn, FormRow, Row } from '../LayoutComponents';
import { ValidityPeriodFormInputState } from './ValidityPeriodForm.schema';

const testIds = {
  startDateInput: 'ValidityPeriodForm::startDateInput',
  endDateInput: 'ValidityPeriodForm::endDateInput',
  indefiniteCheckbox: 'ValidityPeriodForm::indefiniteCheckbox',
};

type ValidityPeriodFormProps = {
  readonly className?: string;
  readonly dateInputRowClassName?: string;
};

/**
 * Component for selecting validity period for an entity (e.g. line, route, stop).
 * Can be merged with other forms.
 */
export const ValidityPeriodForm: FC<ValidityPeriodFormProps> = ({
  className,
  dateInputRowClassName,
}) => {
  const { t } = useTranslation();
  const { register, watch } = useFormContext<ValidityPeriodFormInputState>();

  const indefinite = watch('indefinite');

  return (
    <div className={className}>
      <FormColumn>
        <FormRow className={dateInputRowClassName} mdColumns={2}>
          <InputField<ValidityPeriodFormInputState>
            type="date"
            max="9999-12-31"
            translationPrefix="validityPeriod"
            fieldPath="validityStart"
            testId={testIds.startDateInput}
            required
          />
          <InputField<ValidityPeriodFormInputState>
            className={indefinite ? 'hidden' : ''}
            type="date"
            max="9999-12-31"
            translationPrefix="validityPeriod"
            fieldPath="validityEnd"
            testId={testIds.endDateInput}
            required={!indefinite}
          />
        </FormRow>
      </FormColumn>
      <Row>
        <label
          htmlFor="indefinite"
          className="mt-3.5 inline-flex items-center gap-3.5 font-normal"
        >
          <input
            type="checkbox"
            id="indefinite"
            {...register('indefinite', {})}
            className="h-6 w-6 shrink-0"
            data-testid={testIds.indefiniteCheckbox}
          />
          {t(($) => $.saveChangesModal.indefinite)}
        </label>
      </Row>
    </div>
  );
};
