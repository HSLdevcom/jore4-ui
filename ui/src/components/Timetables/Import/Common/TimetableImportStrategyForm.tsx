import { t } from 'i18next';
import { FC } from 'react';
import { z } from 'zod';
import { Row } from '../../../common/LayoutComponents';
import { RadioButton } from './RadioButton';

const testIds = {
  combineRadioButton: (prefix: string) => `${prefix}::combineRadioButton`,
  replaceRadioButton: (prefix: string) => `${prefix}::replaceRadioButton`,
};

type TimetableImportStrategyFormProps = {
  readonly testIdPrefix: string;
};

const TimetableImportStrategy = z.enum(['combine', 'replace']);
export type TimetableImportStrategyInput = z.input<
  typeof TimetableImportStrategy
>;
export type TimetableImportStrategyOutput = z.output<
  typeof TimetableImportStrategy
>;

export const timetableImportStrategyFormSchema = z.object({
  timetableImportStrategy: TimetableImportStrategy,
});

export const TimetableImportStrategyForm: FC<
  TimetableImportStrategyFormProps
> = ({ testIdPrefix }) => {
  return (
    <Row className="items-center gap-4">
      <Row className="items-center gap-2">
        <label
          htmlFor="timetableImportStrategy.replace"
          className="text-base font-normal"
        >
          {t(($) => $.confirmTimetablesImportModal.importStrategy.replace)}
        </label>
        <RadioButton
          fieldPath="timetableImportStrategy"
          id="timetableImportStrategy.replace"
          testId={testIds.replaceRadioButton(testIdPrefix)}
          value="replace"
        />
      </Row>
      <Row className="items-center gap-2">
        <label
          htmlFor="timetableImportStrategy.combine"
          className="text-base font-normal"
        >
          {t(($) => $.confirmTimetablesImportModal.importStrategy.combine)}
        </label>
        <RadioButton
          fieldPath="timetableImportStrategy"
          id="timetableImportStrategy.combine"
          testId={testIds.combineRadioButton(testIdPrefix)}
          value="combine"
        />
      </Row>
    </Row>
  );
};
