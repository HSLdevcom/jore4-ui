import { zodResolver } from '@hookform/resolvers/zod';
import { ForwardRefRenderFunction, forwardRef, useMemo } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Operation, useLoader } from '../../../../../../redux';
import { EnrichedParentStopPlace } from '../../../../../../types';
import { showSuccessToast } from '../../../../../../utils';
import {
  FormActionButtons,
  buildFormDefaultValues,
} from '../../../../../common/Forms';
import { useDirtyFormBlockNavigation } from '../../../../../common/Forms/NavigationBlocker';
import { InputField } from '../../../../../common/Inputs';
import { Column, FormRow } from '../../../../../common/LayoutComponents';
import { OwnerOrganizationFields } from './OwnerOrganisationFields';
import {
  TerminalOwnerFormInputState,
  TerminalOwnerFormOutputState,
  terminalOwnerSchema,
} from './terminalOwnerSchema';
import { useUpdateTerminalOwner } from './useUpdateTerminalOwner';

const testIds = {
  ownerRef: 'OwnerDetailsEdit::ownerRef',
  contractId: 'OwnerDetailsEdit::contractId',
  note: 'OwnerDetailsEdit::note',
};

function mapTerminalOwnerToFormState({
  owner,
}: EnrichedParentStopPlace): TerminalOwnerFormInputState {
  return buildFormDefaultValues(terminalOwnerSchema, {
    ownerRef: owner?.organizationRef,
    contractId: owner?.contractId,
    note: owner?.note,
  });
}

type OwnerDetailsEditProps = {
  readonly terminal: EnrichedParentStopPlace;
  readonly className?: string;
  readonly onFinishEditing: () => void;
  readonly onCancel: () => void;
  readonly testIdPrefix: string;
};

const OwnerDetailsEditImpl: ForwardRefRenderFunction<
  HTMLFormElement,
  OwnerDetailsEditProps
> = ({ terminal, className, onFinishEditing, onCancel, testIdPrefix }, ref) => {
  const { t } = useTranslation();

  const { updateOwner, defaultErrorHandler } = useUpdateTerminalOwner();
  const { setIsLoading } = useLoader(Operation.ModifyTerminal);
  const onSubmit = async (state: TerminalOwnerFormOutputState) => {
    setIsLoading(true);
    try {
      await updateOwner({ terminal, state });

      showSuccessToast(t(($) => $.terminalDetails.editSuccess));
      onFinishEditing();
    } catch (err) {
      defaultErrorHandler(err as Error, state);
    }
    setIsLoading(false);
  };

  const defaultValues = useMemo(
    () => mapTerminalOwnerToFormState(terminal),
    [terminal],
  );
  const methods = useForm({
    defaultValues,
    resolver: zodResolver(terminalOwnerSchema),
  });
  useDirtyFormBlockNavigation(methods.formState, 'TerminalDetailsEdit');

  const selectedOwnerRef = methods.watch('ownerRef') ?? null;
  const noOwner = String(selectedOwnerRef) === 'null';

  return (
    <FormProvider {...methods}>
      <form
        className={className}
        onSubmit={methods.handleSubmit(onSubmit)}
        ref={ref}
      >
        <FormRow xlColumns={4} mdColumns={2}>
          <OwnerOrganizationFields testId={testIds.ownerRef} />

          <Column>
            <InputField<TerminalOwnerFormInputState>
              type="text"
              translationPrefix="terminalDetails.owner"
              fieldPath="contractId"
              testId={testIds.contractId}
              disabled={noOwner}
            />
          </Column>

          <Column className="col-span-2">
            <InputField<TerminalOwnerFormInputState>
              type="textarea"
              translationPrefix="terminalDetails.owner"
              fieldPath="note"
              testId={testIds.note}
              disabled={noOwner}
              maxLength={255}
            />
          </Column>
        </FormRow>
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

export const OwnerDetailsEdit = forwardRef(OwnerDetailsEditImpl);
