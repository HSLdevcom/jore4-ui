import { FC } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { InputLabel, ValidationErrorList } from '../Inputs';
import { Column } from '../LayoutComponents';
import { AutomaticallyResizingTextArea } from './AutomaticallyResizingTextArea';

export const reasonForChangeFormSchema = z.object({
  reasonForChange: z.string().max(254).nullable().optional(),
});

export type ReasonForChangeFormInputState = z.input<
  typeof reasonForChangeFormSchema
>;
export type ReasonForChangeFormOutputState = z.output<
  typeof reasonForChangeFormSchema
>;

const testIds = {
  reasonForChange: 'ReasonForChangeForm::reasonForChange',
  characterLimitReached: 'ReasonForChangeForm::characterLimitReached',
};

type ReasonForChangeFormProps = {
  readonly className?: string;
};

export const ReasonForChangeForm: FC<ReasonForChangeFormProps> = ({
  className,
}) => {
  const { t } = useTranslation();
  const { watch } = useFormContext<ReasonForChangeFormInputState>();

  const translationPrefix = 'reasonForChangeForm';
  const fieldPath = 'reasonForChange';
  const id = `${translationPrefix}.${fieldPath}`;

  const reasonForChangeValue = watch(fieldPath);
  const characterCount = reasonForChangeValue?.length ?? 0;

  return (
    <Column className={className}>
      <InputLabel fieldPath={fieldPath} translationPrefix={translationPrefix} />
      <AutomaticallyResizingTextArea
        id={id}
        fieldPath={fieldPath}
        testId={testIds.reasonForChange}
        maxLength={254}
      />
      {characterCount >= 254 && (
        <p
          className="mt-2 text-sm font-bold text-hsl-red"
          data-testid={testIds.characterLimitReached}
        >
          {t(($) => $.reasonForChangeForm.characterLimit)}
        </p>
      )}
      <ValidationErrorList fieldPath={fieldPath} />
    </Column>
  );
};
