import maxBy from 'lodash/maxBy';
import minBy from 'lodash/minBy';
import { Dispatch, FC, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { DateRange } from '../../../../types';
import { areEqual } from '../../../../utils';
import {
  showDangerToastWithError,
  showSuccessToast,
} from '../../../../utils/toastService';
import {
  useCreateSubstituteOperatingPeriod,
  useDeleteSubstituteOperatingPeriod,
  useEditSubstituteOperatingPeriod,
  useGetOccasionalSubstituteOperatingPeriods,
} from '../Utils';
import { OccasionalSubstitutePeriodForm } from './OccasionalSubstitutePeriodForm';
import {
  CommonSubstitutePeriodType,
  FormOutputState,
  PeriodTypeOutput,
} from './OccasionalSubstitutePeriodForm.types';

function findEarliestDate(
  periods: ReadonlyArray<PeriodTypeOutput | CommonSubstitutePeriodType>,
) {
  const periodWithEarliestdate = minBy(periods, (period) => period.beginDate);
  return Temporal.PlainDate.from(periodWithEarliestdate?.beginDate ?? '');
}

function findLatestDate(
  periods: ReadonlyArray<PeriodTypeOutput | CommonSubstitutePeriodType>,
) {
  const periodWithlatestDate = maxBy(periods, (period) => period.endDate);
  return Temporal.PlainDate.from(periodWithlatestDate?.endDate ?? '');
}

type OccasionalSubstitutePeriodSectionProps = {
  readonly dateRange: DateRange;
  readonly setDateRange: Dispatch<SetStateAction<DateRange>>;
};

export const OccasionalSubstitutePeriodSection: FC<
  OccasionalSubstitutePeriodSectionProps
> = ({ dateRange, setDateRange }) => {
  const { t } = useTranslation();
  const {
    substitutePeriods: occasionalSubstituteOperatingPeriods,
    refetch,
    loading,
  } = useGetOccasionalSubstituteOperatingPeriods(dateRange);

  const createSubstituteOperatingPeriod = useCreateSubstituteOperatingPeriod();
  const editSubstituteOperatingPeriod = useEditSubstituteOperatingPeriod();
  const deleteSubstituteOperatingPeriod = useDeleteSubstituteOperatingPeriod();

  const onSubmit = async ({ periods }: FormOutputState) => {
    try {
      await deleteSubstituteOperatingPeriod(periods);
      await editSubstituteOperatingPeriod(periods);
      await createSubstituteOperatingPeriod(periods);

      setDateRange((prevRange) => {
        const newRange = {
          startDate: findEarliestDate(periods),
          endDate: findLatestDate(periods),
        };

        // Preserve object identity
        if (areEqual(prevRange, newRange)) {
          return prevRange;
        }

        return newRange;
      });

      await refetch();

      showSuccessToast(t(($) => $.timetables.settings.saveSuccess));
    } catch (err) {
      showDangerToastWithError(
        t(($) => $.errors.saveFailed),
        err,
      );
    }
  };

  return (
    <div className="pt-8">
      <h2>{t(($) => $.timetables.settings.occasionalSubstituteDays)}</h2>
      <OccasionalSubstitutePeriodForm
        onSubmit={onSubmit}
        loading={loading}
        periods={occasionalSubstituteOperatingPeriods}
      />
    </div>
  );
};
