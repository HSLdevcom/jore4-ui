import identity from 'lodash/identity';
import { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { twMerge } from 'tailwind-merge';
import { PagingInfo } from '../../../../types';
import { SearchPageSortingInfo } from '../SearchPageRouterState';
import { SortByButton } from './SortByButton';
import { SetSortingInfo } from './types';

type WithoutGroupOnlyFields = {
  readonly groupOnlyFields?: never;
  readonly setPagingInfo?: never;
};

type WithGroupOnlyFields<SortByT extends string> = {
  readonly groupOnlyFields: ReadonlyArray<SortByT>;
  readonly setPagingInfo: (pagingInfo: PagingInfo) => void;
};

export type SortResultsByBaseProps<SortByT extends string> = {
  readonly className?: string;
  readonly setSortingInfo: SetSortingInfo<SortByT>;
  readonly sortingInfo: SearchPageSortingInfo<SortByT>;
  readonly supportedFields: ReadonlyArray<SortByT>;
  readonly trEnum: (sortBy: SortByT) => ReactNode;
  readonly enumMapper?: (sortBy: SortByT) => SortByT;
};

export type SortResultsByWithGroupOnlyProps<SortByT extends string> =
  SortResultsByBaseProps<SortByT> & WithGroupOnlyFields<SortByT>;
export type SortResultsByWithoutGroupOnlyProps<SortByT extends string> =
  SortResultsByBaseProps<SortByT> & WithoutGroupOnlyFields;

export type SortResultsByProps<SortByT extends string> =
  | SortResultsByWithGroupOnlyProps<SortByT>
  | SortResultsByWithoutGroupOnlyProps<SortByT>;

export const SortResultsBy = <SortByT extends string>({
  className,
  groupOnlyFields,
  setPagingInfo,
  setSortingInfo,
  sortingInfo: { sortBy: activeOrder, sortOrder },
  supportedFields,
  trEnum,
  enumMapper = identity,
}: SortResultsByProps<SortByT>): ReactElement => {
  const { t } = useTranslation();

  const actualOrder = enumMapper(activeOrder);

  return (
    <div className={twMerge('flex gap-4', className)}>
      <p className="font-bold">{t(($) => $.stopRegistrySearch.sortOrder)}</p>
      {supportedFields.map((sortBy) => (
        <SortByButton<SortByT>
          key={sortBy}
          content={trEnum(sortBy)}
          enumMapper={enumMapper}
          isActive={actualOrder === sortBy}
          setSortingInfo={setSortingInfo}
          sortBy={sortBy}
          sortOrder={sortOrder}
          {...(groupOnlyFields
            ? {
                groupOnly: groupOnlyFields.includes(sortBy),
                setPagingInfo,
              }
            : { groupOnly: false })}
        />
      ))}
    </div>
  );
};
