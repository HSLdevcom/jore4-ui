import { StopRegistryTransportModeType } from '@hsl/jore4-test-db-manager/dist/CypressSpecExports';
import pick from 'lodash/pick';
import { getClonedBaseDbResources } from '../datasets/base';
import { Tag } from '../enums';
import { RouteSearch } from '../pageObjects';
import { insertToDbHelper } from '../utils';

const dbResources = pick(getClonedBaseDbResources(), 'lines', 'routes');

const rootTags: Cypress.SuiteConfigOverrides = { tags: [Tag.Search] };
describe('Verify that route and line search works', rootTags, () => {
  beforeEach(() => {
    cy.task('resetDbs');
    insertToDbHelper(dbResources);
    cy.setupTests();
    cy.mockLogin();
    cy.visit('/routes');
  });

  // Waiting for Line search to be implemented

  it(
    'Searches for a line with exact label',
    { tags: [Tag.Lines, Tag.Smoke] },
    () => {
      RouteSearch.basicFilters.searchForDropdown.openSearchForDropdown();
      RouteSearch.basicFilters.searchForDropdown.selectSearchFor('Linjat');
      RouteSearch.basicFilters.query.getSearchInput().type('9999{enter}');

      RouteSearch.results.getResultCount().should('contain', '1 hakutulos');

      RouteSearch.results.line.withinLine('9999', (line) =>
        line.getLabelAndName().should('contain', 'line 9999'),
      );
      RouteSearch.results.line.getLine('9998').should('not.exist');
    },
  );

  // Waiting for Line search to be implemented

  it('Searches for lines with an asterisk', { tags: [Tag.Lines] }, () => {
    RouteSearch.basicFilters.searchForDropdown.openSearchForDropdown();
    RouteSearch.basicFilters.searchForDropdown.selectSearchFor('Linjat');
    RouteSearch.basicFilters.query.getSearchInput().type('9*{enter}');

    RouteSearch.results.getResultCount().should('contain', '3 hakutulosta');

    RouteSearch.results.line.getLine('901').shouldBeVisible();
    RouteSearch.results.line.getLine('9999').shouldBeVisible();
    RouteSearch.results.line.getLine('9888').shouldBeVisible();

    RouteSearch.results.line.getLine('8888').should('not.exist');
    RouteSearch.results.line.getLine('8889').should('not.exist');
  });

  it(
    'Searches for a route with an exact label',
    { tags: [Tag.Routes, Tag.Smoke] },
    () => {
      RouteSearch.basicFilters.query.getSearchInput().type('1999{enter}');

      RouteSearch.results.getResultCount().should('contain', '1 hakutulos');

      RouteSearch.results.line.withinLineRoute('9999', '1999_2', (route) =>
        route.routeLabel.getLabel().shouldBeVisible().and('contain', '1999'),
      );
    },
  );

  it('Searches for routes with an asterisk', { tags: Tag.Routes }, () => {
    RouteSearch.basicFilters.query.getSearchInput().type('1*{enter}');

    RouteSearch.results.getResultCount().should('contain', '3 hakutulosta');

    RouteSearch.results.route.withinRow('1999_2', (route) =>
      route.routeLabel.getLabel().shouldBeVisible().and('contain', '1999'),
    );
    RouteSearch.results.route.withinRow('1888_2', (route) =>
      route.routeLabel.getLabel().shouldBeVisible().and('contain', '1888'),
    );
    RouteSearch.results.route.withinRow('1112_1', (route) =>
      route.routeLabel.getLabel().shouldBeVisible().and('contain', '1112'),
    );
  });

  it(
    'Should show valid results according to the observation date',
    { tags: [Tag.Lines, Tag.Routes] },
    () => {
      RouteSearch.basicFilters.query.getSearchInput().type('*');
      RouteSearch.basicFilters
        .getObservationDateFilter()
        .clearAndType('2024-04-01');
      RouteSearch.basicFilters.query.getSearchButton().click();

      RouteSearch.results.route.getRow('2333_2').shouldBeVisible();
      RouteSearch.results.route.getRow('1111_1').should('not.exist');
    },
  );

  it(
    'Should show valid results according to the selected transportation modes',
    { tags: [Tag.Lines, Tag.Routes] },
    () => {
      // Search Tram routes
      RouteSearch.basicFilters.query.getSearchInput().type('*');
      RouteSearch.basicFilters.extraFilters.getChevronToggle().click();
      RouteSearch.extraFilters.transportationModeFilter.setSelected(
        StopRegistryTransportModeType.Bus,
        false,
      );
      RouteSearch.extraFilters.transportationModeFilter.setSelected(
        StopRegistryTransportModeType.Tram,
        true,
      );
      RouteSearch.basicFilters.query.getSearchButton().click();

      // Tram route only visible
      RouteSearch.results.getResultCount().should('contain', '1 hakutulos');
      RouteSearch.results.route.getRow('1112_1').shouldBeVisible();

      // Search Bus routes
      RouteSearch.extraFilters.transportationModeFilter.setSelected(
        StopRegistryTransportModeType.Bus,
        true,
      );
      RouteSearch.extraFilters.transportationModeFilter.setSelected(
        StopRegistryTransportModeType.Tram,
        false,
      );
      RouteSearch.basicFilters.query.getSearchButton().click();

      // Tram route not in results
      RouteSearch.results.getResultCount().should('contain', '4 hakutulosta');
      RouteSearch.results.route.getRow('1112_1').should('not.exist');
    },
  );
});
