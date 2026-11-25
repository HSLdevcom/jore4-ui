import { TFunction } from 'i18next';
import { FC, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  SortResultsBy,
  SortResultsByBaseProps,
  SortResultsByProps,
  SortResultsByWithGroupOnlyProps,
} from '../../../common/Search';
import { SortStopsBy } from '../Types';

function trSortStopsBy(t: TFunction, value: SortStopsBy): ReactNode {
  switch (value) {
    case SortStopsBy.ADDRESS:
      return t(($) => $.stopRegistrySearch.sortBy.address);

    case SortStopsBy.LABEL:
      return t(($) => $.stopRegistrySearch.sortBy.label);

    case SortStopsBy.NAME:
      return t(($) => $.stopRegistrySearch.sortBy.name);

    case SortStopsBy.SEQUENCE_NUMBER:
      return t(($) => $.stopRegistrySearch.sortBy.sequenceNumber);

    case SortStopsBy.BY_STOP_AREA:
      return t(($) => $.stopRegistrySearch.sortBy.byStopArea);

    case SortStopsBy.BY_TERMINAL:
      return t(($) => $.stopRegistrySearch.sortBy.byTerminal);

    default:
      return null;
  }
}

type SortStopResultsByProps = Omit<
  SortResultsByProps<SortStopsBy>,
  'trEnum' | 'enumMapper'
> & {
  readonly mapDefaultTo: SortStopsBy;
};

export const SortStopResultsBy: FC<SortStopResultsByProps> = ({
  groupOnlyFields,
  mapDefaultTo,
  setPagingInfo,

  ...otherProps
}) => {
  const { t } = useTranslation();

  const baseProps: SortResultsByBaseProps<SortStopsBy> = {
    ...otherProps,
    trEnum: (sortBy) => trSortStopsBy(t, sortBy),
    enumMapper: (sortBy) =>
      sortBy === SortStopsBy.DEFAULT ? mapDefaultTo : sortBy,
  };

  const finalProps = groupOnlyFields
    ? ({
        ...baseProps,
        groupOnlyFields,
        setPagingInfo,
      } as SortResultsByWithGroupOnlyProps<SortStopsBy>)
    : baseProps;

  return <SortResultsBy {...finalProps} />;
};
