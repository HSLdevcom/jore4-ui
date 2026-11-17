import { Dispatch, FC, SetStateAction } from 'react';
import { twMerge } from 'tailwind-merge';
import { SortingInfo } from '../Types';
import { ResultCountHeader } from './ResultCountHeader';
import { SortRouteResultsBy } from './SortRouteResultsBy';

type LineCountAndSortingRowProps = {
  readonly className?: string;
  readonly resultCount: number;
  readonly sortingInfo: SortingInfo;
  readonly setSortingInfo: Dispatch<SetStateAction<SortingInfo>>;
};

export const LineCountAndSortingRow: FC<LineCountAndSortingRowProps> = ({
  className,
  resultCount,
  setSortingInfo,
  sortingInfo,
}) => {
  return (
    <div className={twMerge('flex items-center gap-5', className)}>
      <ResultCountHeader resultCount={resultCount} />

      <div className="grow" />

      <SortRouteResultsBy
        setSortingInfo={setSortingInfo}
        sortingInfo={sortingInfo}
      />
    </div>
  );
};
