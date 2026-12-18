import { FC, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { EnrichedParentStopPlace } from '../../../../types';
import {
  TerminalFormInputState,
  TerminalFormOutputState,
} from '../../../StopRegistry/Terminals/TerminalDetails/Components/BasicDetails/Edit/schema';
import { mapTerminalDataToFormState } from '../../../StopRegistry/Terminals/TerminalDetails/Components/BasicDetails/Edit/TerminalDetailsEdit';
import { CustomOverlay } from '../../CustomOverlay';
import { MapModal } from '../../MapModal';
import { useGetNextPrivateCode } from '../../Utils/useGetNextPrivateCode';
import { TerminalForm } from './TerminalForm';

const testIds = {
  modal: 'EditTerminalModal',
};

function useGetDefaultValues(
  editedTerminal: EnrichedParentStopPlace,
): () => Promise<TerminalFormInputState> {
  const getNextPrivateCode = useGetNextPrivateCode(true);

  return useMemo(() => {
    const baseDefaultValues = mapTerminalDataToFormState(editedTerminal);

    if (editedTerminal.id) {
      const promisedData = Promise.resolve(baseDefaultValues);
      return () => promisedData;
    }

    const promisedData: Promise<TerminalFormInputState> =
      getNextPrivateCode().then((privateCode) => ({
        ...baseDefaultValues,
        privateCode,
      }));

    return () => promisedData;
  }, [editedTerminal, getNextPrivateCode]);
}

type EditTerminalModalProps = {
  readonly editedTerminal: EnrichedParentStopPlace;
  readonly onCancel: () => void;
  readonly onClose: () => void;
  readonly onSubmit: (changes: TerminalFormOutputState) => void;
};

export const EditTerminalModal: FC<EditTerminalModalProps> = ({
  editedTerminal,
  onCancel,
  onClose,
  onSubmit,
}) => {
  const { t } = useTranslation();

  const formRef = useRef<HTMLFormElement | null>(null);

  const getDefaultValues = useGetDefaultValues(editedTerminal);

  const heading = editedTerminal?.name ?? t(($) => $.map.createNewTerminal);

  return (
    <CustomOverlay
      className="min-h-full w-[calc(450px+(2*1.25rem))]"
      position="top-left"
    >
      <MapModal
        className="pointer-events-auto flex max-h-full flex-col"
        headerClassName="items-center px-4 py-4 *:text-xl"
        bodyClassName="mx-0 my-0 flex"
        testId={testIds.modal}
        onClose={onClose}
        heading={heading}
        navigationContext="TerminalForm"
      >
        <TerminalForm
          defaultValues={getDefaultValues}
          onSubmit={onSubmit}
          onCancel={onCancel}
          testIdPrefix={testIds.modal}
          className="min-h-0"
          ref={formRef}
        />
      </MapModal>
    </CustomOverlay>
  );
};
