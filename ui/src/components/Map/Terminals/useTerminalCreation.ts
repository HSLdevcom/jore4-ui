import { useTranslation } from 'react-i18next';
import {
  MapEntityEditorViewState,
  MapEntityType,
  Operation,
  setEditedTerminalDataAction,
  setMapTerminalViewStateAction,
  setSelectedTerminalIdAction,
  useAppAction,
  useLoader,
} from '../../../redux';
import { showSuccessToast } from '../../../utils';
import { TerminalFormOutputState } from '../../StopRegistry/Terminals/TerminalDetails/Components/BasicDetails/Edit/schema';
import { useEnsureMapEntityTypeVisible } from '../Utils/useEnsureMapEntityTypeVisible';
import { useSetMapObservationDate } from '../Utils/useSetObservationDate';
import { useCreateTerminal } from './useCreateTerminal';

export function useTerminalCreation() {
  const { t } = useTranslation();

  const { createTerminal, defaultErrorHandler } = useCreateTerminal();

  const { setIsLoading } = useLoader(Operation.ModifyTerminal);

  const setEditedTerminalData = useAppAction(setEditedTerminalDataAction);
  const setSelectedTerminalId = useAppAction(setSelectedTerminalIdAction);
  const setMapTerminalViewState = useAppAction(setMapTerminalViewStateAction);

  const setMapObservationDate = useSetMapObservationDate();
  const ensureMapEntityTypeVisible = useEnsureMapEntityTypeVisible();

  const doCreateTerminal = async (state: TerminalFormOutputState) => {
    setIsLoading(true);

    try {
      const createdTerminal = await createTerminal({
        state,
      });

      showSuccessToast(t(($) => $.terminal.saveSuccess));
      ensureMapEntityTypeVisible(MapEntityType.Terminal);
      setMapObservationDate(createdTerminal);
      setEditedTerminalData(createdTerminal ?? undefined);
      setSelectedTerminalId(createdTerminal?.id ?? undefined);
      setMapTerminalViewState(MapEntityEditorViewState.POPUP);
    } catch (err) {
      defaultErrorHandler(err as Error, state);
    }

    setIsLoading(false);
  };

  return {
    doCreateTerminal,
  };
}
