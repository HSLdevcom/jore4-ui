import { zodResolver } from '@hookform/resolvers/zod';
import { FC, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { RouteAllFieldsFragment } from '../../../../../generated/graphql';
import { Priority } from '../../../../../types/enums';
import { today } from '../../../../../utils/time';
import {
  PriorityForm,
  buildFormDefaultValues,
  priorityFormSchema,
} from '../../../../common/Forms';
import { useDirtyFormBlockNavigation } from '../../../../common/Forms/NavigationBlocker';
import { ObservationDateInput } from '../../../../common/Inputs';
import { Column, Row } from '../../../../common/LayoutComponents';
import { ChooseRouteDropdown } from './ChooseRouteDropdown';

type TemplateRouteSelectorProps = {
  readonly value?: UUID;
  readonly onChange: (newValue: RouteAllFieldsFragment) => void;
};

const testIds = {
  container: 'TemplateRouteSelector::container',
  observationDateInput: 'TemplateRouteSelector::observationDateInput',
  chooseRouteDropdown: 'TemplateRouteSelector::chooseRouteDropdown',
};

export const TemplateRouteSelector: FC<TemplateRouteSelectorProps> = ({
  value,
  onChange,
}) => {
  const { t } = useTranslation();

  // PriorityForm uses a FormState.
  // However our parent component already has one with "priority" field,
  // which we don't want to mess with, so need to create a new one.
  const methods = useForm({
    defaultValues: buildFormDefaultValues(priorityFormSchema, {
      priority: Priority.Standard,
    }),
    resolver: zodResolver(priorityFormSchema),
  });
  useDirtyFormBlockNavigation(methods.formState, 'TemplateRouteSelector');

  const [observationDate, setObservationDate] = useState(today);

  return (
    <div
      data-testid={testIds.container}
      className="relative w-full rounded-md border border-light-grey bg-background px-3 py-4"
    >
      <FormProvider {...methods}>
        <h3 className="mb-4">{t(($) => $.routes.searchTemplate)}</h3>
        <Row className="mb-4">
          <PriorityForm hiddenPriorities={[]} />
        </Row>
        <Column className="mb-4">
          <ObservationDateInput
            value={observationDate}
            onChange={setObservationDate}
            testId={testIds.observationDateInput}
            className="flex-1"
          />
        </Column>
        <label htmlFor="choose-route-combobox">
          {t(($) => $.routes.label)}
        </label>
        <Row className="mb-4">
          <ChooseRouteDropdown
            value={value}
            onChange={onChange}
            date={observationDate}
            priorities={[methods.getValues('priority')]}
            testId={testIds.chooseRouteDropdown}
          />
        </Row>
      </FormProvider>
    </div>
  );
};
