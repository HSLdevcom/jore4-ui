import { Priority } from '@hsl/jore4-test-db-manager/dist/CypressSpecExports';
import {
  buildInfraLinksAlongRoute,
  buildStopsOnInfraLinks,
  getClonedBaseDbResources,
  testInfraLinkExternalIds,
} from '../datasets/base';
import { Tag } from '../enums';
import {
  LineDetailsPage,
  LineRouteList,
  Navbar,
  RouteSearch,
  TimingSettingsForm,
  Toast,
} from '../pageObjects';
import { UUID } from '../types';
import { SupportedResources, insertToDbHelper, today } from '../utils';

const exportDate = today().toString();
const exportFilePath = `${Cypress.config(
  'downloadsFolder',
)}/901_Perusversio_${exportDate}.csv`;

const comparisonRouteExportFilePath = `${Cypress.config(
  'fixturesFolder',
)}/hastusExport/comparison-export-901-route.csv`;

describe('Hastus export', { tags: [Tag.HastusExport] }, () => {
  let dbResources: SupportedResources;
  const baseDbResources = getClonedBaseDbResources();

  before(() => {
    cy.task<UUID[]>(
      'getInfrastructureLinkIdsByExternalIds',
      testInfraLinkExternalIds,
    ).then((infraLinkIds) => {
      const stops = buildStopsOnInfraLinks(infraLinkIds);

      const infraLinksAlongRoute = buildInfraLinksAlongRoute(infraLinkIds);

      dbResources = {
        ...baseDbResources,
        stops,
        infraLinksAlongRoute,
      };
    });
  });

  beforeEach(() => {
    cy.task('resetDbs');
    cy.task('emptyDownloadsFolder');
    insertToDbHelper(dbResources);
    cy.setupTests();
    cy.mockLogin();
  });

  describe('Success cases', () => {
    // TODO: Add another route to the line. Currently this practically tests the same thing as
    // 'should export route', since there is only one route within this line. So should skip until
    // we have more data.
    it('Should export a line', { tags: [Tag.Lines, Tag.Smoke] }, () => {
      cy.visit('/routes/search?query=901&priorities=10');

      RouteSearch.results.line.withinLine('901', (line) => {
        line.getSelectAll().should('not.be.checked');
        line.getSelectAll().click();
        line.getSelectAll().should('be.checked');
      });

      RouteSearch.results.getExportToHastus().click();
      cy.wait('@hastusExport').its('response.statusCode').should('equal', 200);
      cy.readFile(exportFilePath).then((exportedFile) => {
        cy.readFile(comparisonRouteExportFilePath).should('eq', exportedFile);
      });
    });

    it('Should export a route', { tags: [Tag.Routes] }, () => {
      // Skip searching via UI
      cy.visit('/routes/search?query=901&priorities=10');

      RouteSearch.results.line.withinLineRoute('901', '901_1', (row) => {
        row.getSelect().should('not.be.checked');
        row.getSelect().click();
        row.getSelect().should('be.checked');
      });

      RouteSearch.results.getExportToHastus().click();
      cy.wait('@hastusExport').its('response.statusCode').should('equal', 200);
      cy.readFile(exportFilePath).then((exportedFile) => {
        cy.readFile(comparisonRouteExportFilePath).should('eq', exportedFile);
      });
    });
  });

  describe('Fail cases, first and/or last stop are not used as timing points', () => {
    it(
      'should show an error, when the first stop is not a timing point',
      { tags: [Tag.Routes] },
      () => {
        const { lineRouteListItem } = LineRouteList;
        const { routeRow, routeStopListItem } = lineRouteListItem;
        LineDetailsPage.visit(baseDbResources.lines[0].line_id);

        LineRouteList.getNthLineRouteListItem(0).within(() => {
          routeRow.getToggleAccordionButton().click();

          // Open E2E001 timing settings
          lineRouteListItem
            .getNthRouteStopListItem(0)
            .within(() => routeStopListItem.getStopActionsDropdown().click());
        });
        routeStopListItem.stopActionsDropdown
          .getOpenTimingSettingsButton()
          .click();

        // Set route 901 (outbound) first stop to not be used as timing point
        TimingSettingsForm.getIsUsedAsTimingPointCheckbox().should(
          'be.checked',
        );
        TimingSettingsForm.getIsUsedAsTimingPointCheckbox().click();
        TimingSettingsForm.getSavebutton().click();

        Navbar.getRoutesAndLinesLink().click();
        RouteSearch.basicFilters.extraFilters.getChevronToggle().click();
        RouteSearch.extraFilters.priorityFilter.setSelection(Priority.Standard);
        RouteSearch.basicFilters.query.getSearchInput().type('901{enter}');

        RouteSearch.results.line.withinLineRoute('901', '901_1', (row) => {
          row.getSelect().should('not.be.checked');
          row.getSelect().click();
          row.getSelect().should('be.checked');
        });

        RouteSearch.results.getExportToHastus().click();
        Toast.expectDangerToast(
          'Seuraavia reittejä ei voida viedä: 901 1️⃣. Ensimmäisen ja viimeisen pysäkin täytyy olla asetettuna käyttämään Hastus-paikkaa.',
        );
      },
    );

    it(
      'should show an error, when the last stop is not a timing point',
      { tags: [Tag.Routes] },
      () => {
        const { lineRouteListItem } = LineRouteList;
        const { routeRow, routeStopListItem } = lineRouteListItem;
        LineDetailsPage.visit(baseDbResources.lines[0].line_id);

        LineRouteList.getNthLineRouteListItem(0).within(() => {
          routeRow.getToggleAccordionButton().click();

          // Open E2E005 timing settings
          lineRouteListItem
            .getNthRouteStopListItem(4)
            .within(() => routeStopListItem.getStopActionsDropdown().click());
        });
        routeStopListItem.stopActionsDropdown
          .getOpenTimingSettingsButton()
          .click();

        TimingSettingsForm.getIsUsedAsTimingPointCheckbox().should(
          'be.checked',
        );
        TimingSettingsForm.getIsUsedAsTimingPointCheckbox().click();
        TimingSettingsForm.getSavebutton().click();

        Navbar.getRoutesAndLinesLink().click();
        RouteSearch.basicFilters.extraFilters.getChevronToggle().click();
        RouteSearch.extraFilters.priorityFilter.setSelection(Priority.Standard);
        RouteSearch.basicFilters.query.getSearchInput().type('901{enter}');

        RouteSearch.results.line.withinLineRoute('901', '901_1', (row) => {
          row.getSelect().should('not.be.checked');
          row.getSelect().click();
          row.getSelect().should('be.checked');
        });

        RouteSearch.results.getExportToHastus().click();
        Toast.expectDangerToast(
          'Seuraavia reittejä ei voida viedä: 901 1️⃣. Ensimmäisen ja viimeisen pysäkin täytyy olla asetettuna käyttämään Hastus-paikkaa.',
        );
      },
    );

    it(
      'should show an error, when neither the last stop nor the first stop is a timing point',
      { tags: [Tag.Routes] },
      () => {
        const { lineRouteListItem } = LineRouteList;
        const { routeRow, routeStopListItem } = lineRouteListItem;
        LineDetailsPage.visit(baseDbResources.lines[0].line_id);

        LineRouteList.getNthLineRouteListItem(0).within(() => {
          routeRow.getToggleAccordionButton().click();

          // Open E2E001 timing settings
          lineRouteListItem
            .getNthRouteStopListItem(0)
            .within(() => routeStopListItem.getStopActionsDropdown().click());
        });
        routeStopListItem.stopActionsDropdown
          .getOpenTimingSettingsButton()
          .click();

        TimingSettingsForm.getIsUsedAsTimingPointCheckbox().should(
          'be.checked',
        );
        TimingSettingsForm.getIsUsedAsTimingPointCheckbox().click();
        TimingSettingsForm.getSavebutton().click();

        LineRouteList.getNthLineRouteListItem(0).within(() => {
          // Open E2E005 timing settings
          lineRouteListItem
            .getNthRouteStopListItem(4)
            .within(() => routeStopListItem.getStopActionsDropdown().click());
        });
        routeStopListItem.stopActionsDropdown
          .getOpenTimingSettingsButton()
          .click();

        // Set route 901 (outbound) last stop to not be used as timing point
        TimingSettingsForm.getIsUsedAsTimingPointCheckbox().should(
          'be.checked',
        );
        TimingSettingsForm.getIsUsedAsTimingPointCheckbox().click();
        TimingSettingsForm.getSavebutton().click();

        Navbar.getRoutesAndLinesLink().click();
        RouteSearch.basicFilters.extraFilters.getChevronToggle().click();
        RouteSearch.extraFilters.priorityFilter.setSelection(Priority.Standard);
        RouteSearch.basicFilters.query.getSearchInput().type('901{enter}');

        RouteSearch.results.line.withinLineRoute('901', '901_1', (row) => {
          row.getSelect().should('not.be.checked');
          row.getSelect().click();
          row.getSelect().should('be.checked');
        });

        RouteSearch.results.getExportToHastus().click();
        Toast.expectDangerToast(
          'Seuraavia reittejä ei voida viedä: 901 1️⃣. Ensimmäisen ja viimeisen pysäkin täytyy olla asetettuna käyttämään Hastus-paikkaa.',
        );
      },
    );
  });
});
