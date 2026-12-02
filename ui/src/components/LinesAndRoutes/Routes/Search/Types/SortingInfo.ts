import { SortOrder } from '../../../../../types';
import { SortRoutesBy } from './SortRoutesBy';

export type SortingInfo = {
  readonly sortBy: SortRoutesBy;
  readonly sortOrder: SortOrder;
};

export const defaultSortingInfo: SortingInfo = {
  sortBy: SortRoutesBy.LABEL,
  sortOrder: SortOrder.ASCENDING,
};
