import { ReactElement, ReactNode } from 'react';
import { FaChevronDown, FaChevronUp } from 'react-icons/fa';
import { twMerge } from 'tailwind-merge';
import { PagingInfo, SortOrder, defaultPagingInfo } from '../../../../types';
import { Visible } from '../../LayoutComponents';
import { SetSortingInfo } from './types';

const testIds = {
  button: (value: string) => `SortByButton::${value}`,
};

function reverseSortingOrder(sortOrder: SortOrder): SortOrder {
  if (sortOrder === SortOrder.ASCENDING) {
    return SortOrder.DESCENDING;
  }

  return SortOrder.ASCENDING;
}

const iconClassName = 'text-tweaked-brand';

type ProperSortable = {
  readonly groupOnly?: false;
  readonly setPagingInfo?: (pagingInfo: PagingInfo) => void;
};

type GroupOnly = {
  readonly groupOnly: true;
  readonly setPagingInfo: (pagingInfo: PagingInfo) => void;
};

type SortByButtonProps<SortByT extends string> = {
  readonly className?: string;
  readonly content: ReactNode;
  readonly enumMapper: (sortBy: SortByT) => SortByT;
  readonly isActive: boolean;
  readonly setSortingInfo: SetSortingInfo<SortByT>;
  readonly sortBy: SortByT;
  readonly sortOrder: SortOrder;
} & (ProperSortable | GroupOnly);

export const SortByButton = <SortByT extends string>({
  className,
  content,
  enumMapper,
  groupOnly,
  isActive,
  setPagingInfo,
  setSortingInfo,
  sortBy,
  sortOrder,
}: SortByButtonProps<SortByT>): ReactElement => {
  const setToOnClick = enumMapper(sortBy);

  const onClick = () => {
    setSortingInfo((p) => {
      if (groupOnly) {
        return { sortBy: setToOnClick, sortOrder: SortOrder.ASCENDING };
      }

      if (setToOnClick === enumMapper(p.sortBy)) {
        return {
          sortBy: setToOnClick,
          sortOrder: reverseSortingOrder(p.sortOrder),
        };
      }

      return { sortBy: setToOnClick, sortOrder: p.sortOrder };
    });

    if (groupOnly) {
      setPagingInfo(defaultPagingInfo);
    }
  };

  return (
    <button
      className={twMerge(
        'flex items-center gap-2',
        isActive ? 'underline' : '',
        className,
      )}
      type="button"
      onClick={onClick}
      data-testid={testIds.button(sortBy)}
      data-element-type="SortByButton"
      data-is-active={isActive}
      data-sort-direction={groupOnly ? 'groupOnly' : sortOrder}
    >
      <span>{content}</span>

      <Visible visible={!groupOnly}>
        {sortOrder === SortOrder.ASCENDING ? (
          <FaChevronDown className={iconClassName} aria-hidden />
        ) : (
          <FaChevronUp className={iconClassName} aria-hidden />
        )}
      </Visible>
    </button>
  );
};
