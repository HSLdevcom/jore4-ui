import { UnknownAction, combineReducers } from '@reduxjs/toolkit';
import { errorModalReducer } from './slices/errorModal';
import { loaderReducer } from './slices/loader';
import { mapDepotStopEditorReducer } from './slices/mapDepotStopEditor';
import { mapFilterReducer } from './slices/mapFilter';
import { mapModalReducer } from './slices/mapModal';
import { mapRouteEditorReducer } from './slices/mapRouteEditor';
import { mapStopAreaEditorReducer } from './slices/mapStopAreaEditor';
import { mapStopEditorReducer } from './slices/mapStopEditor';
import { mapTerminalEditorReducer } from './slices/mapTerminalEditor';
import { modalsReducer } from './slices/modals';
import { timetableReducer } from './slices/timetable';
import { timetableVersionPanelReducer } from './slices/timetableVersionPanel';
import { loginFailedAction, userReducer } from './slices/user';

const appReducer = combineReducers({
  loader: loaderReducer,
  mapStopAreaEditor: mapStopAreaEditorReducer,
  mapStopEditor: mapStopEditorReducer,
  mapDepotStopEditor: mapDepotStopEditorReducer,
  mapTerminalEditor: mapTerminalEditorReducer,
  mapRouteEditor: mapRouteEditorReducer,
  mapFilter: mapFilterReducer,
  mapModal: mapModalReducer,
  errorModal: errorModalReducer,
  user: userReducer,
  modals: modalsReducer,
  timetable: timetableReducer,
  timetableVersionPanel: timetableVersionPanelReducer,
});

export function rootReducer(state: ExplicitAny, action: UnknownAction) {
  if (action.type === loginFailedAction.type) {
    // Setting state to undefined is the correct way for resetting state:
    // https://stackoverflow.com/a/35641992
    state = undefined; // eslint-disable-line no-param-reassign
  }

  return appReducer(state, action);
}
