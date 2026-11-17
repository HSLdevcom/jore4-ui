import { TFunction } from 'i18next';
import { Dispatch, FC, ReactNode, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { SortResultsBy } from '../../../../common/Search';
import { SortRoutesBy, SortingInfo } from '../Types';

const supportedFields: ReadonlyArray<SortRoutesBy> =
  Object.values(SortRoutesBy);

function trSortRoutesBy(t: TFunction, value: SortRoutesBy): ReactNode {
  switch (value) {
    case SortRoutesBy.LABEL:
      return t(($) => $.routeSearch.sortBy.label);

    case SortRoutesBy.NAME:
      return t(($) => $.routeSearch.sortBy.name);

    case SortRoutesBy.VALIDITY_START:
      return t(($) => $.routeSearch.sortBy.validityStart);

    case SortRoutesBy.VALIDITY_END:
      return t(($) => $.routeSearch.sortBy.validityEnd);

    case SortRoutesBy.CHANGED:
      return t(($) => $.routeSearch.sortBy.changed);

    default:
      return null;
  }
}

type SortRouteResultsByProps = {
  readonly className?: string;
  readonly sortingInfo: SortingInfo;
  readonly setSortingInfo: Dispatch<SetStateAction<SortingInfo>>;
};

export const SortRouteResultsBy: FC<SortRouteResultsByProps> = ({
  className,
  setSortingInfo,
  sortingInfo,
}) => {
  const { t } = useTranslation();

  return (
    <SortResultsBy
      className={className}
      setSortingInfo={setSortingInfo}
      sortingInfo={sortingInfo}
      supportedFields={supportedFields}
      trEnum={(sortBy) => trSortRoutesBy(t, sortBy)}
    />
  );
};
