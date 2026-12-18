import identity from 'lodash/identity';
import { FC, PropsWithChildren, createContext, useContext } from 'react';
import { parseDate } from '../../../../../utils/time';
import {
  SearchPageUrlFlatState,
  defaultSearchPageNoneSelectedHistoryState,
  makeDefaultValues,
  makeDeserializers,
  makeSerializers,
  useSearchPageRouterState,
} from '../../../../common/Search/SearchPageRouterState';
import {
  UrlStateDeserializers,
  UrlStateSerializers,
  parsePriorities,
  parseZodEnumArrayWithAllOption,
  serializeArray,
  toEnum,
} from '../../../../common/Utils/typedRouterState';
import {
  RouteSearchFiltersOutput,
  SearchFor,
  SortRoutesBy,
  defaultFilters,
  defaultSortingInfo,
  routeSearchFiltersSchema,
} from '../Types';

type RouteSearchUrlFlatState = SearchPageUrlFlatState<
  RouteSearchFiltersOutput,
  SortRoutesBy
>;

const filterSerializers: UrlStateSerializers<RouteSearchFiltersOutput> = {
  query: identity,
  searchFor: identity,
  observationDate: (date) => date.toString(),
  priorities: serializeArray,
  transportationModes: serializeArray,
  typesOfLines: serializeArray,
};

const serializers: UrlStateSerializers<RouteSearchUrlFlatState> =
  makeSerializers(filterSerializers);

const parseTransportationModes = parseZodEnumArrayWithAllOption(
  routeSearchFiltersSchema.shape.transportationModes,
);

const parseTypesOfLines = parseZodEnumArrayWithAllOption(
  routeSearchFiltersSchema.shape.typesOfLines,
);

const filterDeserializers: UrlStateDeserializers<RouteSearchFiltersOutput> = {
  query: identity,
  searchFor: toEnum(Object.values(SearchFor)),
  observationDate: parseDate,
  priorities: parsePriorities,
  transportationModes: parseTransportationModes,
  typesOfLines: parseTypesOfLines,
};

const deserializers: UrlStateDeserializers<RouteSearchUrlFlatState> =
  makeDeserializers(filterDeserializers, Object.values(SortRoutesBy));

const defaultValues: RouteSearchUrlFlatState = makeDefaultValues(
  defaultFilters,
  defaultSortingInfo.sortBy,
);

function useRouteSearchRouterStateImpl() {
  return useSearchPageRouterState<RouteSearchFiltersOutput, SortRoutesBy>(
    serializers,
    deserializers,
    defaultValues,
    defaultSearchPageNoneSelectedHistoryState,
  );
}

const routeSearchRouterStateContext = createContext<ReturnType<
  typeof useRouteSearchRouterStateImpl
> | null>(null);

export const RouteSearchRouterStateContextProvider: FC<PropsWithChildren> = ({
  children,
}) => {
  return (
    <routeSearchRouterStateContext.Provider
      value={useRouteSearchRouterStateImpl()}
    >
      {children}
    </routeSearchRouterStateContext.Provider>
  );
};

export function useRouteSearchRouterState() {
  const context = useContext(routeSearchRouterStateContext);
  if (!context) {
    throw new Error('RouteSearchRouterStateContext not found!');
  }

  return context;
}
