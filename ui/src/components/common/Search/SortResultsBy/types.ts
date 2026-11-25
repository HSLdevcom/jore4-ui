import { Dispatch, SetStateAction } from 'react';
import { SearchPageSortingInfo } from '../SearchPageRouterState';

export type SetSortingInfo<SortByT extends string> = Dispatch<
  SetStateAction<SearchPageSortingInfo<SortByT>>
>;
