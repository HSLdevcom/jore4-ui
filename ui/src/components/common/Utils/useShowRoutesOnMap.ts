import { gql, useApolloClient } from '@apollo/client';
import type { LineString } from 'geojson';
import merge from 'lodash/merge';
import {
  GetLineRouteShapeForMapDocument,
  GetLineRouteShapeForMapQuery,
  GetLineRouteShapeForMapQueryVariables,
  GetRouteMapParamsDocument,
  GetRouteMapParamsQuery,
  GetRouteMapParamsQueryVariables,
  LineTableRowFragment,
  RouteMapParamsFragment,
} from '../../../generated/graphql';
import { useObservationDateQueryParam } from '../../../hooks';
import {
  applyTimeAndPriorityFiltersAction,
  resetMapState,
  setSelectedRouteIdAction,
  useAppDispatch,
} from '../../../redux';
import { Priority, temporaryPriorities } from '../../../types/enums';
import { isDateInRange } from '../../../utils/time';
import {
  DisplayedRouteParams,
  OpenMapViewPortParams,
  defaultDisplayedRouteParams,
} from '../../Map/Types';
import { useNavigateToMap } from './useNavigateToMap';

type RouteMapParams = Omit<RouteMapParamsFragment, '__typename'>;

const GQL_ROUTE_MAP_PARAMS = gql`
  fragment RouteMapParams on route_route {
    route_id
    label
    route_shape
    validity_start
    validity_end
    priority
  }
`;

const GQL_LINE_MAP_PARAMS = gql`
  fragment LineMapParams on route_line {
    line_id
    label
    validity_start
    validity_end
  }
`;

const GQL_GET_LINE_ROUTE_SHAPE_FOR_MAP = gql`
  query GetLineRouteShapeForMap($lineId: uuid!) {
    routes: route_route(
      limit: 1
      where: { on_line_id: { _eq: $lineId }, route_shape: { _is_null: false } }
    ) {
      route_id
      route_shape
    }
  }
`;

const GQL_GET_ROUTE_MAP_PARAMS = gql`
  query GetRouteMapParams($routeId: uuid!) {
    route: route_route_by_pk(route_id: $routeId) {
      ...RouteMapParams
    }
  }
`;

function getFirstCoordinatesFromLineString(routeShape: LineString) {
  const [firstLineStringCoordinates] = routeShape.coordinates;
  const [longitude, latitude] = firstLineStringCoordinates;

  return { longitude, latitude };
}

/* This is a temporary solution to get the coordinates from route to position the map
 * to opened route
 * After react-map-gl v7 we should have a trivial way of centering the map
 */
function getRouteShapeFirstCoordinates(
  route: Pick<RouteMapParams, 'route_shape'> | undefined | null,
) {
  const routeShape = route?.route_shape;

  if (routeShape?.type === 'LineString') {
    return getFirstCoordinatesFromLineString(routeShape);
  }

  return { longitude: undefined, latitude: undefined };
}

type ShowRoutesOnMapParams = {
  readonly viewPort: OpenMapViewPortParams | undefined;
  readonly displayedRoute: Partial<DisplayedRouteParams>;
  readonly validityStart: Temporal.PlainDate;
  readonly validityEnd: Temporal.PlainDate | null | undefined;
  readonly priorities?: ReadonlyArray<Priority>;
  readonly showSelectedDaySituation?: boolean;
};

export function useShowRoutesOnMap(observationDate: Temporal.PlainDate) {
  const dispatch = useAppDispatch();
  const navigateToMap = useNavigateToMap();
  const apollo = useApolloClient();

  const showRoutesOnMap = ({
    viewPort,
    displayedRoute,
    validityStart,
    validityEnd,
    priorities = [Priority.Standard, ...temporaryPriorities],
    showSelectedDaySituation = true,
  }: ShowRoutesOnMapParams) => {
    // Use observation date from list view by default. If observation date
    // is outside validity, make observation validity start date, so map is not empty.

    const newObservationDate = isDateInRange(
      observationDate,
      validityStart,
      validityEnd,
    )
      ? observationDate
      : validityStart;

    dispatch(resetMapState());
    dispatch(
      applyTimeAndPriorityFiltersAction({
        priorities,
        showSelectedDaySituation,
      }),
    );
    navigateToMap({
      viewPort,
      displayedRoute: merge({}, defaultDisplayedRouteParams, displayedRoute, {
        routePriorities: priorities,
        showSelectedDaySituation,
      }),
      filters: {
        observationDate: newObservationDate,
      },
    });
  };

  const showRoutesOnMapByLabel = (route: RouteMapParams) => {
    const { latitude, longitude } = getRouteShapeFirstCoordinates(route);

    showRoutesOnMap({
      displayedRoute: { routeLabels: [route.label] },
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      validityStart: route.validity_start!,
      validityEnd: route.validity_end,
      viewPort: latitude && longitude ? { latitude, longitude } : undefined,
    });

    // Automatically select the route on map
    // to highlight it and its stops and to view route info in overlay
    // without user having to click route geometry first.
    dispatch(setSelectedRouteIdAction(route.route_id));
  };

  const showRoutesOnMapByLineLabel = async (line: LineTableRowFragment) => {
    const { data } = await apollo.query<
      GetLineRouteShapeForMapQuery,
      GetLineRouteShapeForMapQueryVariables
    >({
      query: GetLineRouteShapeForMapDocument,
      variables: { lineId: line.line_id },
    });
    const { latitude, longitude } = getRouteShapeFirstCoordinates(
      data?.routes.at(0),
    );

    // Draft routes are filtered out by the "show situation on the selected
    // date" mode, so it has to be turned off for draft lines.
    const isDraft = line.priority === Priority.Draft;

    showRoutesOnMap({
      displayedRoute: {
        lineLabel: line.label,
      },
      priorities: isDraft
        ? [Priority.Draft]
        : [Priority.Standard, ...temporaryPriorities],
      showSelectedDaySituation: !isDraft,
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      validityStart: line.validity_start!,
      validityEnd: line.validity_end,
      viewPort: latitude && longitude ? { latitude, longitude } : undefined,
    });
  };

  const showRouteOnMapById = (route: RouteMapParams) => {
    const { latitude, longitude } = getRouteShapeFirstCoordinates(route);

    showRoutesOnMap({
      displayedRoute: {
        routeId: route.route_id,
      },
      priorities: [Priority.Standard, ...temporaryPriorities, Priority.Draft],
      showSelectedDaySituation: false,
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      validityStart: route.validity_start!,
      validityEnd: route.validity_end,
      viewPort: latitude && longitude ? { latitude, longitude } : undefined,
    });

    // Automatically select the route on map
    // to highlight it and its stops and to view route info in overlay
    // without user having to click route geometry first.
    dispatch(setSelectedRouteIdAction(route.route_id));
  };

  /**
   * Shows the route on map by id if it is a draft route. Otherwise shows the route
   * by label (both directions).
   */
  const showRouteOnMap = (route: RouteMapParams) => {
    if (route.priority === Priority.Draft) {
      showRouteOnMapById(route);
    } else {
      showRoutesOnMapByLabel(route);
    }
  };

  const showRouteOnMapByID = async (routeId: UUID) => {
    const {
      data: { route },
    } = await apollo.query<
      GetRouteMapParamsQuery,
      GetRouteMapParamsQueryVariables
    >({
      query: GetRouteMapParamsDocument,
      variables: { routeId },
    });

    if (route) {
      showRouteOnMap(route);
    }
  };

  return {
    showRoutesOnMapByLineLabel,
    showRouteOnMap,
    showRouteOnMapByID,
  };
}

export function useShowRoutesOnMapCompat() {
  const { observationDate } = useObservationDateQueryParam({
    initialize: false,
  });
  return useShowRoutesOnMap(observationDate);
}
