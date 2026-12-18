import { FC, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Visible } from '../../../common/LayoutComponents';
import { LoadingWrapper } from '../../../common/Loaders';
import {
  ResultSelection,
  useGroupedResultSelection,
} from '../../../common/Search/ResultSelection';
import {
  LoadingStopsErrorRow,
  SelectableStopSearchResultStopsTable,
} from '../Components';
import { PgIdTypeOutput, SortingInfo, StopSearchHistoryState } from '../Types';
import { useStopSearchRouterState } from '../Utils';
import { RouteInfoRow } from './RouteInfoRow';
import { FindStopByLineRouteInfo } from './useFindLinesByStopSearch';
import { useGetStopResultsByRouteId } from './useGetStopResultsByRouteId';

const testIds = {
  container: (id: UUID) => `StopSearchByLine::route::${id}`,
  loader: 'StopSearch::GroupedStops::loader',
};

type RouteStopsTableProps = {
  readonly className?: string;
  // Enable asynchronous rendering of the result tables on the background.
  // Aka, do not lock up the ui.
  readonly lineTransitionInProgress: boolean;
  readonly observationDate: Temporal.PlainDate;
  readonly route: FindStopByLineRouteInfo;
  readonly sortingInfo: SortingInfo;
  readonly selection: ResultSelection;
};

export const RouteStopsTable: FC<RouteStopsTableProps> = ({
  className,
  lineTransitionInProgress,
  observationDate,
  route,
  sortingInfo,
  selection,
}) => {
  const { t } = useTranslation();

  const { error, loading, refetch, stops } = useGetStopResultsByRouteId(
    route.route_id,
    sortingInfo.sortOrder,
  );

  const { setHistoryState } = useStopSearchRouterState();
  const { onRegisterNewGroup, onBatchUpdateSelection, onToggleSelection } =
    useGroupedResultSelection<StopSearchHistoryState, PgIdTypeOutput>(
      setHistoryState,
    );

  useEffect(() => {
    onRegisterNewGroup(
      route.route_id,
      stops.map((stop) => stop.netexId),
    );
  }, [onRegisterNewGroup, route.route_id, stops]);

  return (
    <div className={className} data-testid={testIds.container(route.route_id)}>
      <RouteInfoRow
        route={route}
        onBatchUpdateSelection={onBatchUpdateSelection}
        selection={selection}
        stops={stops}
      />
      <Visible visible={!!error}>
        <LoadingStopsErrorRow
          className="ml-[calc(3rem+1px)]"
          error={error}
          refetch={refetch}
        />
      </Visible>
      <LoadingWrapper
        testId={testIds.loader}
        className="ml-[calc(3rem+1px)] flex justify-center border border-light-grey p-8"
        loadingText={t(($) => $.search.searching)}
        loading={lineTransitionInProgress || (loading && stops.length === 0)}
      >
        <Visible visible={!lineTransitionInProgress && stops.length > 0}>
          <SelectableStopSearchResultStopsTable
            observationDate={observationDate}
            stops={stops}
            onToggleSelection={onToggleSelection}
            selection={selection}
          />
        </Visible>
      </LoadingWrapper>
    </div>
  );
};
