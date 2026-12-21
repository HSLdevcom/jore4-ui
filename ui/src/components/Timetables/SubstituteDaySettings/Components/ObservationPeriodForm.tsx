import { zodResolver } from '@hookform/resolvers/zod';
import noop from 'lodash/noop';
import { Dispatch, FC, SetStateAction } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { MdWarning } from 'react-icons/md';
import { twJoin } from 'tailwind-merge';
import { z } from 'zod';
import { selectTimetable, useAppSelector } from '../../../../redux';
import { DateRange } from '../../../../types';
import { areEqual } from '../../../../utils';
import { parseDate } from '../../../../utils/time';
import { SimpleButton } from '../../../common/Buttons';
import { buildFormDefaultValues, requiredDate } from '../../../common/Forms';
import { InputField } from '../../../common/Inputs';
import { Row, Visible } from '../../../common/LayoutComponents';

const testIds = {
  startDate: 'ObservationPeriodForm::startDate',
  endDate: 'ObservationPeriodForm::endDate',
  filterButton: 'ObservationPeriodForm::filterButton',
  warningMessage: 'ObservationPeriodForm::warningMessage',
};

type WarningTextProps = {
  readonly warningMessage: string;
  readonly className?: string;
};

const WarningText: FC<WarningTextProps> = ({ warningMessage, className }) => {
  return (
    <Row className={twJoin('items-center', className)}>
      <MdWarning className="mr-2 inline text-lg text-grey" />
      <span className="text-grey" data-testid={testIds.warningMessage}>
        {warningMessage}
      </span>
    </Row>
  );
};

const DATE_ORDER = 'timeRange';
const RANGE_TOO_LONG = 'timeRangeTooLong';
// 100 years of 365 days, in days
const MAX_RANGE = 100 * 365;

function checkMaxDateRange(
  maxLength: number,
  startDate: string,
  endDate: string,
) {
  const actualDuration = parseDate(startDate).until(parseDate(endDate));

  return maxLength >= actualDuration.days;
}

const observationPeriodSchema = z
  .object({
    startDate: requiredDate,
    endDate: requiredDate,
  })
  .superRefine((state, context) => {
    if (state.endDate < state.startDate) {
      context.addIssue({
        code: 'custom',
        path: ['endDate'],
        message: DATE_ORDER,
      });
    } else if (!checkMaxDateRange(MAX_RANGE, state.startDate, state.endDate)) {
      context.addIssue({
        code: 'custom',
        path: ['endDate'],
        message: RANGE_TOO_LONG,
      });
    }
  });

type ObservationPeriodInputState = z.input<typeof observationPeriodSchema>;

function toDefaultValues(dateRange: DateRange): ObservationPeriodInputState {
  return buildFormDefaultValues(observationPeriodSchema, {
    startDate: dateRange.startDate.toString(),
    endDate: dateRange.endDate.toString(),
  });
}

type ObservationPeriodFormProps = {
  readonly dateRange: DateRange;
  readonly setDateRange: Dispatch<SetStateAction<DateRange>>;
};

export const ObservationPeriodForm: FC<ObservationPeriodFormProps> = ({
  dateRange,
  setDateRange,
}) => {
  const { t } = useTranslation();

  const {
    settings: {
      isOccasionalSubstitutePeriodFormDirty,
      isCommonSubstitutePeriodFormDirty,
    },
  } = useAppSelector(selectTimetable);

  const form = useForm({
    defaultValues: toDefaultValues(dateRange),
    resolver: zodResolver(observationPeriodSchema),
  });

  const onSubmit = form.handleSubmit((formValues) => {
    setDateRange((prevRange) => {
      const newRange = {
        startDate: parseDate(formValues.startDate),
        endDate: parseDate(formValues.endDate),
      };

      // Preserve object identity
      if (areEqual(prevRange, newRange)) {
        return prevRange;
      }

      return newRange;
    });
  });

  const formDisabled =
    isOccasionalSubstitutePeriodFormDirty || isCommonSubstitutePeriodFormDirty;

  return (
    <FormProvider {...form}>
      <form onSubmit={onSubmit}>
        <div className="grid grid-flow-row">
          <div className="row grid w-full grid-flow-col grid-cols-3 self-center">
            <div className="col col-span-3 flex items-start gap-8">
              <InputField<ObservationPeriodInputState>
                type="date"
                translationPrefix="timetables.observationPeriodForm"
                fieldPath="startDate"
                testId={testIds.startDate}
                disabled={formDisabled}
                required
              />
              <InputField<ObservationPeriodInputState>
                type="date"
                translationPrefix="timetables.observationPeriodForm"
                fieldPath="endDate"
                testId={testIds.endDate}
                disabled={formDisabled}
                required
              />
              <div className="flex self-end pb-2">
                <SimpleButton
                  type="submit"
                  onClick={noop}
                  testId={testIds.filterButton}
                  disabled={formDisabled}
                >
                  Suodata
                </SimpleButton>
              </div>
            </div>
          </div>
          <div className="row col-span-4 w-full items-start self-start text-left">
            <Visible visible={formDisabled}>
              <WarningText
                warningMessage={t(
                  ($) => $.timetables.observationPeriodForm.warningMessage,
                )}
              />
            </Visible>
          </div>
        </div>
      </form>
    </FormProvider>
  );
};
