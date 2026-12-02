import { ResultSelection } from '../../../../common/Search/ResultSelection';
import { WithId } from '../Types';

export function isRouteSelected(selection: ResultSelection, route: WithId) {
  if (selection.selectionState === 'ALL_SELECTED') {
    return true;
  }

  if (selection.selectionState === 'NONE_SELECTED') {
    return false;
  }

  if (selection.included.length) {
    return selection.included.includes(route.id);
  }

  if (selection.excluded.length) {
    return !selection.excluded.includes(route.id);
  }

  return false;
}
