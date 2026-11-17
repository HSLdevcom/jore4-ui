import {
  RouteDirectionEnum,
  RouteTypeOfLineEnum,
} from '@hsl/jore4-test-db-manager/dist/CypressSpecExports';
import { createSimplePageObject } from '../createSimplePageObject';
import {
  MultiselectDropDown,
  Pagination,
  PriorityFilter,
  SearchForDropdown,
  TransportationModeFilter,
} from '../shared-components';

type Direction = RouteDirectionEnum | '1' | '2' | 1 | 2;
export type RouteRowID = {
  readonly label: string;
  readonly variant?: number | null;
  readonly direction?: Direction | null;
};

function mapDirectionToSymbol(direction: Direction | string) {
  switch (direction) {
    case 1:
    case '1':
    case RouteDirectionEnum.Outbound:
      return '1';

    case 2:
    case '2':
    case RouteDirectionEnum.Inbound:
      return '2';

    default:
      throw new TypeError(
        `mapDirectionToSymbol not implemented for direction: ${direction}`,
      );
  }
}

const routePrefix = 'RouteSearch::Results::Route';
function getRow(id: string | RouteRowID) {
  if (typeof id === 'string') {
    const testId = `${routePrefix}::${id}`;
    return cy.getByTestId(testId);
  }

  const { label, variant, direction } = id;
  const uniqueLabel = Number.isInteger(variant) ? `${label}_${variant}` : label;

  if (direction) {
    const identifier = `${uniqueLabel}_${mapDirectionToSymbol(direction)}`;
    return cy.getByTestId(`${routePrefix}::${identifier}`);
  }

  return cy.get(`[data-testid^="RouteSearch::Results::Route::${uniqueLabel}"]`);
}

const BaseRouteSearchRouteRow = createSimplePageObject(
  'RouteSearch::Results::Route',
  [
    'RouteSearch::Results::Route::Select',

    'RouteSearch::Results::Route::AlertPopover',

    'RouteSearch::Results::Route::RouteLabel::Label',
    'RouteSearch::Results::Route::RouteLabel::Variant',
    'RouteSearch::Results::Route::Direction',
    'RouteSearch::Results::Route::NameFi',

    'RouteSearch::Results::Route::LinkToTimetables',

    'RouteSearch::Results::Route::Validity',
    'RouteSearch::Results::Route::LastChanged',
    'RouteSearch::Results::Route::LastChangedBy',

    'RouteSearch::Results::Route::OpenOnMap',
  ],
);

const RouteSearchRouteRow = {
  ...BaseRouteSearchRouteRow,
  getRow,
  withinRow(
    id: string | RouteRowID,
    withinRoute: (route: typeof BaseRouteSearchRouteRow) => void,
  ) {
    getRow(id).within(() => withinRoute(BaseRouteSearchRouteRow));
  },
};

const RouteSearchLineRow = createSimplePageObject(
  'RouteSearch::Results::Line',
  [
    'RouteSearch::Results::Line::SelectAll',
    'RouteSearch::Results::Line::LabelAndName',
    'RouteSearch::Results::Line::ValidityPeriod',
    'RouteSearch::Results::Line::LastChanged',
  ],
  (base) => ({
    ...base,
    getLine(label: string) {
      return cy.getByTestId(`RouteSearch::Results::Line::${label}`);
    },
    withinLine(label: string, withinLine: (line: typeof base) => void) {
      return cy
        .getByTestId(`RouteSearch::Results::Line::${label}`)
        .within(() => withinLine(base));
    },
    withinLineRoute(
      label: string,
      routeId: string | RouteRowID,
      withinRoute: (route: typeof BaseRouteSearchRouteRow) => void,
    ) {
      return cy
        .getByTestId(`RouteSearch::Results::RoutesOfLine::${label}`)
        .within(() => RouteSearchRouteRow.withinRow(routeId, withinRoute));
    },
  }),
);

export const RouteSearch = createSimplePageObject(
  'RouteSearch',
  [
    // Page Header Section
    'RouteSearch::Title',

    'RouteSearch::CloseButton',
    'RouteSearch::CreateLineButton',
    'RouteSearch::ImportButton',
    'RouteSearch::SettingsButton',

    // Page Search Filters
    'RouteSearch::BasicFilters::ObservationDateFilter',
    'RouteSearch::BasicFilters::Query::searchInput',
    'RouteSearch::BasicFilters::Query::searchButton',
    'RouteSearch::BasicFilters::ExtraFilters::chevronToggle',

    'RouteSearch::ExtraFilters::expandedSearchButton',

    // Page Result Section
    'RouteSearch::Results::LoadingSearchResults',
    'RouteSearch::Results::FailedToLoadReason',
    'RouteSearch::Results::RefetchButton',

    'RouteSearch::Results::SelectAllButton',
    'RouteSearch::Results::ResultCount',
    'RouteSearch::Results::SelectedCount',
    'RouteSearch::Results::ExportToHastus',

    'RouteSearch::Results::Ungrouped',
    'RouteSearch::Results::LineSearchResults',
  ],
  (base) => ({
    ...base,

    basicFilters: {
      ...base.basicFilters,

      searchForDropdown: new SearchForDropdown(
        'RouteSearch::BasicFilters::SearchFor',
      ),
    },

    extraFilters: {
      ...base.extraFilters,

      transportationModeFilter: new TransportationModeFilter(
        'RouteSearch::ExtraFilters',
      ),

      typesOfLinesFilter: new MultiselectDropDown<RouteTypeOfLineEnum>(
        'RouteSearch::ExtraFilters::TypesOfLinesFilter',
      ),

      priorityFilter: new PriorityFilter('RouteSearch::ExtraFilters'),
    },

    results: {
      ...base.results,

      pagination: Pagination,

      route: RouteSearchRouteRow,
      line: RouteSearchLineRow,
    },
  }),
);
