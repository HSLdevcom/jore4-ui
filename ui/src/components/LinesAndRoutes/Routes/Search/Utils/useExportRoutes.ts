import { ApolloClient, gql, useApolloClient } from '@apollo/client';
import { AxiosError } from 'axios';
import compact from 'lodash/compact';
import first from 'lodash/first';
import last from 'lodash/last';
import uniq from 'lodash/uniq';
import without from 'lodash/without';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import {
  exportRoutesToHastus,
  extractErrorType,
  getExportErrorBody,
} from '../../../../../api/hastus';
import {
  ResolveAllSearchResultRouteIdsDocument,
  ResolveAllSearchResultRouteIdsQuery,
  ResolveAllSearchResultRouteIdsQueryVariables,
  ResolveRouteDetailsForExportDocument,
  ResolveRouteDetailsForExportQuery,
  ResolveRouteDetailsForExportQueryVariables,
  RouteDetailsForExportFragment as RouteDetailsForExport,
  RouteDirectionEnum,
} from '../../../../../generated/graphql';
import {
  Operation,
  openSingleErrorModalAction,
  useLoader,
} from '../../../../../redux';
import { showDangerToast } from '../../../../../utils';
import {
  mapHastusErrorTypeToErrorMessage,
  mapPriorityToUiName,
} from '../../../../../utils/i18n';
import { ResultSelection } from '../../../../common/Search/ResultSelection';
import { RouteSearchFiltersOutput } from '../Types';
import { routeSearchFiltersToDBArgs } from './routeSearchFiltersToDBArgs';

const GQL_RESOLVE_ALL_SEARCH_RESULT_ROUTE_IDS = gql`
  query ResolveAllSearchResultRouteIds($args: route_search_for_routes_args!) {
    routes: route_search_for_routes(args: $args) {
      route_id
    }
  }
`;

const GQL_RESOLVE_ROUTE_DETAILS_FOR_EXPORT = gql`
  query ResolveRouteDetailsForExport($routes: [uuid!]!) {
    routes: route_route(where: { route_id: { _in: $routes } }) {
      ...RouteDetailsForExport
    }
  }

  fragment RouteDetailsForExport on route_route {
    route_id
    unique_label
    direction

    journeyPatterns: route_journey_patterns {
      journey_pattern_id

      stopPoints: scheduled_stop_point_in_journey_patterns(
        order_by: [{ scheduled_stop_point_sequence: asc }]
      ) {
        journey_pattern_id
        scheduled_stop_point_sequence
        is_used_as_timing_point
      }
    }
  }
`;

function directionToText({ direction }: RouteDetailsForExport) {
  if (direction === RouteDirectionEnum.Outbound) {
    return '1️⃣';
  }

  if (direction === RouteDirectionEnum.Inbound) {
    return '2️⃣';
  }

  return direction;
}

class SelectedRoutesNotExportable extends Error {
  routes: ReadonlyArray<RouteDetailsForExport>;

  routeIdentifiers: ReadonlyArray<string>;

  constructor(routes: ReadonlyArray<RouteDetailsForExport>) {
    const routeIdentifiers = routes.map(
      (route) => `${route.unique_label} ${directionToText(route)}`,
    );

    super(
      `Trying to export routes with missing TimingPoints: ${routeIdentifiers.join(', ')}`,
    );

    this.routes = routes;
    this.routeIdentifiers = routeIdentifiers;
  }
}

function assertRoutesAreExportable(
  routes: ReadonlyArray<RouteDetailsForExport>,
) {
  const invalidRoutes = routes.filter((route) => {
    const stopPoints = route.journeyPatterns.at(0)?.stopPoints;

    const firstStop = first(stopPoints);
    const lastStop = last(stopPoints);

    return (
      !firstStop?.is_used_as_timing_point || !lastStop?.is_used_as_timing_point
    );
  });

  if (invalidRoutes.length > 0) {
    throw new SelectedRoutesNotExportable(invalidRoutes);
  }

  return routes;
}

async function resolveAllSearchResultRouteIds(
  apollo: ApolloClient,
  filters: RouteSearchFiltersOutput,
) {
  const result = await apollo.query<
    ResolveAllSearchResultRouteIdsQuery,
    ResolveAllSearchResultRouteIdsQueryVariables
  >({
    query: ResolveAllSearchResultRouteIdsDocument,
    variables: { args: routeSearchFiltersToDBArgs(filters) },
  });

  return result.data.routes.map((route) => route.route_id);
}

async function resolveExportedRouteIds(
  apollo: ApolloClient,
  { selectionState, included, excluded }: ResultSelection,
  filters: RouteSearchFiltersOutput,
): Promise<Array<UUID>> {
  if (selectionState === 'NONE_SELECTED') {
    return [];
  }

  if (selectionState === 'SOME_SELECTED') {
    if (excluded.length === 0 && included.length === 0) {
      return [];
    }

    if (included.length > 0) {
      return included.slice();
    }
  }

  const allRouteIds = await resolveAllSearchResultRouteIds(apollo, filters);
  return compact(without(allRouteIds, ...excluded));
}

async function resolveRouteDetailsForExport(
  apollo: ApolloClient,
  resultSelection: ResultSelection,
  filters: RouteSearchFiltersOutput,
) {
  const routeIds = await resolveExportedRouteIds(
    apollo,
    resultSelection,
    filters,
  );

  const result = await apollo.query<
    ResolveRouteDetailsForExportQuery,
    ResolveRouteDetailsForExportQueryVariables
  >({
    query: ResolveRouteDetailsForExportDocument,
    variables: { routes: routeIds },
  });

  return assertRoutesAreExportable(result.data.routes);
}

function downloadFile(data: Blob, fileName: string) {
  // Create file link in browser's memory
  const href = URL.createObjectURL(data);

  // Create "a" HTML element with href to file & click
  const link = document.createElement('a');
  link.download = fileName;
  link.href = href;
  link.type = data.type;
  link.click();

  // Manual cleanup to deallocate the ObjectURL
  URL.revokeObjectURL(href);
}

function useErrorHandler() {
  const { t } = useTranslation();
  const dispatch = useDispatch();

  return async (error: unknown) => {
    if (error instanceof SelectedRoutesNotExportable) {
      showDangerToast(
        t(($) => $.export.notEligibleRoutesForExport, {
          routes: error.routeIdentifiers.join(', '),
        }),
      );
    } else if (error instanceof AxiosError) {
      const errorResponseBody = await getExportErrorBody(error);

      dispatch(
        openSingleErrorModalAction({
          errorModalTitle: t(($) => $.export.hastusErrorTitle),
          errorDetails: {
            details: mapHastusErrorTypeToErrorMessage(
              t,
              extractErrorType(errorResponseBody),
            ),
            additionalDetails: errorResponseBody?.reason ?? '',
          },
        }),
      );
    }
  };
}

export function useExportRoutes() {
  const { t } = useTranslation();
  const apollo = useApolloClient();

  const { setIsLoading } = useLoader(Operation.ExportRoute);
  const errorHandler = useErrorHandler();

  return async (
    resultSelection: ResultSelection,
    filters: RouteSearchFiltersOutput,
  ) => {
    try {
      setIsLoading(true);

      const routes = await resolveRouteDetailsForExport(
        apollo,
        resultSelection,
        filters,
      );
      const uniqueLabels = uniq(routes.map((route) => route.unique_label));

      const {
        priorities: [priority],
        observationDate,
      } = filters;
      const response = await exportRoutesToHastus({
        uniqueLabels,
        priority,
        observationDate,
      });

      const fileName = [
        uniqueLabels[0],
        mapPriorityToUiName(t, priority),
        filters.observationDate.toString(),
      ].join('_');

      downloadFile(response.data, `${fileName}.csv`);
    } catch (error) {
      await errorHandler(error);
    } finally {
      setIsLoading(false);
    }
  };
}
