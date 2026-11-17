import { none } from '../../../../../../utils';
import { ResultSelection } from '../../../../../common/Search/ResultSelection';

export function areAllRoutesSelected(
  selection: ResultSelection,
  routeIds: ReadonlyArray<string>,
) {
  if (selection.selectionState === 'ALL_SELECTED') {
    return true;
  }

  if (selection.selectionState === 'NONE_SELECTED') {
    return false;
  }

  if (routeIds.length === 0) {
    return false;
  }

  if (selection.included.length) {
    return routeIds.every((routeId) => selection.included.includes(routeId));
  }

  return none((routeId) => selection.excluded.includes(routeId), routeIds);
}
