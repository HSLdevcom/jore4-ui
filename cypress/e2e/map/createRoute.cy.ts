import {
  Priority,
  ReusableComponentsVehicleModeEnum,
  RouteDirectionEnum,
  RouteTypeOfLineEnum,
  StopAreaInput,
  StopInsertInput,
  StopRegistryGeoJsonInput,
  StopRegistryGeoJsonType,
  StopRegistryTransportModeType,
  minimalQuayKeyValues,
} from '@hsl/jore4-test-db-manager/dist/CypressSpecExports';
import {
  buildInfraLinksAlongRoute,
  buildStopsOnInfraLinks,
  getClonedBaseDbResources,
  stopCoordinatesByLabel,
  testInfraLinkExternalIds,
} from '../../datasets/base';
import { Tag } from '../../enums';
import {
  ConfirmationDialog,
  LineChangeHistory,
  LineDetailsPage,
  LineRoutesOverlay,
  MapFooter,
  MapPage,
  RouteRow,
  RouteStopsOverlay,
  RouteStopsOverlayRow,
  StopsNeedingUpdateModal,
  Toast,
} from '../../pageObjects';
import { UUID } from '../../types';
import { SupportedResources, insertToDbHelper, mapAt } from '../../utils';
import { InsertedStopRegistryIds } from '../utils';

const baseDbResources = getClonedBaseDbResources();

function constructStopRegistryEntriesForBaseDbResourceStopPoints(
  stopPoints: ReadonlyArray<StopInsertInput> = [],
) {
  return stopPoints.map<StopAreaInput>(
    ({ label, measured_location: location }) => {
      const geometry: StopRegistryGeoJsonInput = {
        coordinates: location.coordinates.slice(0, 2),
        type: StopRegistryGeoJsonType.Point,
      };

      return {
        organisations: null,
        StopArea: {
          name: { value: label, lang: 'fin' },
          privateCode: { value: `A-${label}`, type: 'HSL/TEST' },
          geometry,
          transportMode: StopRegistryTransportModeType.Bus,
          quays: [
            {
              privateCode: { value: label, type: 'HSL/TEST' },
              publicCode: label,
              geometry,
              keyValues: minimalQuayKeyValues.slice(),
            },
          ],
        },
      };
    },
  );
}

const rootOpts: Cypress.SuiteConfigOverrides = {
  tags: [Tag.Routes, Tag.Map],
  scrollBehavior: 'bottom',
};

function expectVisibleOptionsToMatchLineIds(
  options: JQuery<HTMLElement>,
  lineIds: string[],
) {
  const visibleOptionIds = [...options]
    .map((option) => option.getAttribute('data-testid'))
    .map((testId) => testId?.split('::option::')[1]);

  expect(lineIds).to.include.members(visibleOptionIds);
}

function assertLineOptionsMatchVehicleMode(
  vehicleMode: ReusableComponentsVehicleModeEnum,
) {
  const lineIds = baseDbResources.lines
    .filter((line) => line.primary_vehicle_mode === vehicleMode)
    .map((line) => line.line_id as string);

  cy.getByTestId('RoutePropertiesFormComponent::chooseLineDropdown').click();

  cy.get('[role="option"]').should(($options) => {
    expectVisibleOptionsToMatchLineIds($options, lineIds);
  });

  cy.getByTestId('RoutePropertiesFormComponent::chooseLineDropdown').click();
}

describe('Route creation', rootOpts, () => {
  let dbResources: SupportedResources;

  // Location where all test stops and routes are visible.
  const mapLocation = {
    lng: 24.929689228090112,
    lat: 60.16495016651525,
    zoom: 15,
  };

  // Location where tram test stops E2ER002-E2ER003 are visible.
  const tramMapLocation = {
    lng: 24.939645795,
    lat: 60.198116695,
    zoom: 15,
  };

  before(() => {
    cy.task<UUID[]>(
      'getInfrastructureLinkIdsByExternalIds',
      testInfraLinkExternalIds,
    ).then((infraLinkIds) => {
      const stops = buildStopsOnInfraLinks(infraLinkIds);

      const infraLinksAlongRoute = buildInfraLinksAlongRoute(infraLinkIds);

      dbResources = {
        ...baseDbResources,
        // Change the 901 line to be a Trunk Line
        lines: mapAt(baseDbResources.lines, 0, (line) => ({
          ...line,
          type_of_line: RouteTypeOfLineEnum.ExpressBusService,
        })),
        stops,
        infraLinksAlongRoute,
      };
    });
  });

  beforeEach(() => {
    cy.task('resetDbs');

    insertToDbHelper(dbResources);
    cy.task<InsertedStopRegistryIds>('insertStopRegistryData', {
      stopPlaces: constructStopRegistryEntriesForBaseDbResourceStopPoints(
        dbResources.stops,
      ),
    });

    cy.setupTests();
    cy.mockLogin();
  });

  it(
    'Should create a new bus route',
    { tags: [Tag.Smoke, Tag.Network] },
    () => {
      const versionComment = 'E2E create route reason';

      MapPage.map.visit(mapLocation);
      MapPage.map.waitForLoadToComplete();

      MapFooter.createRoute();
      assertLineOptionsMatchVehicleMode(ReusableComponentsVehicleModeEnum.Bus);

      MapPage.routePropertiesForm.fillRouteProperties({
        finnishName: 'Test route',
        label: '901Y',
        variant: '56',
        line: '901',
        direction: RouteDirectionEnum.Outbound,
        origin: {
          finnishName: 'Test origin FIN',
          finnishShortName: 'Test origin FIN shortName',
          swedishName: 'Test origin SWE',
          swedishShortName: 'Test origin SWE shortName',
          englishName: 'Test origin ENG',
          englishShortName: 'Test origin ENG shortName',
        },
        destination: {
          finnishName: 'Test destination FIN',
          finnishShortName: 'Test destination FIN shortName',
          swedishName: 'Test destination SWE',
          swedishShortName: 'Test destination SWE shortName',
          englishName: 'Test destination ENG',
          englishShortName: 'Test destination ENG shortName',
        },
        priority: Priority.Standard,
        versionComment,
        validityStartISODate: '2025-01-01',
        validityEndISODate: '2030-12-01',
      });

      MapPage.editRouteModal.save();

      MapPage.routePropertiesForm.getForm().should('not.exists');
      RouteStopsOverlay.getHeader().shouldBeVisible();
      MapPage.map.getLoader().should('not.exist');

      // Create a geometry for route that includes dataset stops E2E001,
      // (exclude E2E002) E2E003, E2E004 and E2E005
      // Wait until loading has finished before starting to click on the map
      MapPage.map.clickAtCoordinates(
        stopCoordinatesByLabel.E2E001[0],
        stopCoordinatesByLabel.E2E001[1],
      );
      MapPage.map.clickAtCoordinates(24.93559846081388, 60.16562893059165);
      MapPage.map.clickAtCoordinates(
        stopCoordinatesByLabel.E2E003[0],
        stopCoordinatesByLabel.E2E003[1],
      );
      MapPage.map.clickAtCoordinates(
        stopCoordinatesByLabel.E2E004[0],
        stopCoordinatesByLabel.E2E004[1],
      );
      MapPage.map.clickAtCoordinates(
        stopCoordinatesByLabel.E2E005[0],
        stopCoordinatesByLabel.E2E005[1],
      );
      // Click the last added node again to finish the route
      MapPage.map.clickAtCoordinates(
        stopCoordinatesByLabel.E2E005[0],
        stopCoordinatesByLabel.E2E005[1],
      );

      MapFooter.save();

      StopsNeedingUpdateModal.getModal().shouldBeVisible();
      ['E2E001', 'E2E003', 'E2E004', 'E2E005']
        .map(StopsNeedingUpdateModal.getStopLink)
        .forEach((link) => link.shouldBeVisible());
      StopsNeedingUpdateModal.getConfirmButton().click();

      MapPage.map.getLoader().should('exist');
      MapPage.map.getLoader().should('not.exist');

      Toast.expectSuccessToast('Reitti tallennettu');

      // Check from the line routes overlay that everything is correct
      LineRoutesOverlay.getHeader().should('contain', '901');
      LineRoutesOverlay.getRouteRow('901Y', RouteDirectionEnum.Outbound)
        .should('contain', '901Y 56')
        .and('contain', 'Test route');
      RouteStopsOverlay.getRouteStopsOverlayRows().should('have.length', 4);
      RouteStopsOverlay.getNthRouteStopsOverlayRow(0).shouldHaveText(
        'E2E001 E2E001',
      );
      RouteStopsOverlay.getNthRouteStopsOverlayRow(1).shouldHaveText(
        'E2E003 E2E003',
      );
      RouteStopsOverlay.getNthRouteStopsOverlayRow(2).shouldHaveText(
        'E2E004 E2E004',
      );
      RouteStopsOverlay.getNthRouteStopsOverlayRow(3).shouldHaveText(
        'E2E005 E2E005',
      );

      LineDetailsPage.visit(baseDbResources.lines[0].line_id);
      LineDetailsPage.getChangeHistoryLink().click();
      LineChangeHistory.changeHistoryTable.sectionHeader
        .getVersionComment()
        .should('be.visible')
        .and('contain', versionComment);
    },
  );

  it(
    'Should create a new route with temporary exception 2 priority',
    { tags: [Tag.Network] },
    () => {
      MapPage.map.visit(mapLocation);
      MapPage.map.waitForLoadToComplete();

      MapFooter.createRoute();
      cy.getByTestId('ChangeValidityForm::container').within(() => {
        cy.contains('button', 'Muut väliaikaiset prioriteetit').click();
      });

      MapPage.routePropertiesForm.fillRouteProperties({
        finnishName: 'Temporary exception route',
        label: '901Y',
        line: '901',
        direction: RouteDirectionEnum.Outbound,
        priority: Priority.TemporaryException2,
        versionComment: 'E2E create temporary exception route reason',
        validityStartISODate: '2025-01-01',
        validityEndISODate: '2030-12-01',
      });
      cy.getByTestId('ChangeValidityForm::container').within(() => {
        MapPage.routePropertiesForm.priorityForm.assertSelectedPriority(
          Priority.TemporaryException2,
        );
      });

      MapPage.editRouteModal.save();
      MapPage.routePropertiesForm.getForm().should('not.exist');
      RouteStopsOverlay.getHeader().shouldBeVisible();
      MapPage.map.waitForLoadToComplete();

      MapPage.map.clickAtCoordinates(
        stopCoordinatesByLabel.E2E001[0],
        stopCoordinatesByLabel.E2E001[1],
      );
      MapPage.map.clickAtCoordinates(
        stopCoordinatesByLabel.E2E002[0],
        stopCoordinatesByLabel.E2E002[1],
      );
      MapPage.map.clickAtCoordinates(
        stopCoordinatesByLabel.E2E002[0],
        stopCoordinatesByLabel.E2E002[1],
      );

      MapFooter.save();
      StopsNeedingUpdateModal.getConfirmButton().click();
      MapPage.map.getLoader().should('exist');
      MapPage.map.getLoader().should('not.exist');
      Toast.expectSuccessToast('Reitti tallennettu');

      LineDetailsPage.visit(baseDbResources.lines[0].line_id);
      RouteRow.getEditRouteButton('901Y', RouteDirectionEnum.Outbound).click();
      cy.getByTestId('ChangeValidityForm::container').within(() => {
        MapPage.routePropertiesForm.priorityForm.assertSelectedPriority(
          Priority.TemporaryException2,
        );
      });
    },
  );

  it('Should create a new tram route', { tags: [Tag.Network] }, () => {
    const versionComment = 'E2E create tram route reason';
    const tramLine = baseDbResources.lines.find(
      (line) => line.label === '8543',
    );

    MapPage.map.visit(tramMapLocation);
    MapPage.map.waitForLoadToComplete();

    MapFooter.createRoute(ReusableComponentsVehicleModeEnum.Tram);
    assertLineOptionsMatchVehicleMode(ReusableComponentsVehicleModeEnum.Tram);

    MapPage.routePropertiesForm.fillRouteProperties({
      finnishName: 'Test tram route',
      label: '1112Y',
      variant: '56',
      line: '8543',
      direction: RouteDirectionEnum.Outbound,
      origin: {
        finnishName: 'Test tram origin FIN',
        finnishShortName: 'Test tram origin FIN shortName',
        swedishName: 'Test tram origin SWE',
        swedishShortName: 'Test tram origin SWE shortName',
        englishName: 'Test tram origin ENG',
        englishShortName: 'Test tram origin ENG shortName',
      },
      destination: {
        finnishName: 'Test tram destination FIN',
        finnishShortName: 'Test tram destination FIN shortName',
        swedishName: 'Test tram destination SWE',
        swedishShortName: 'Test tram destination SWE shortName',
        englishName: 'Test tram destination ENG',
        englishShortName: 'Test tram destination ENG shortName',
      },
      priority: Priority.Standard,
      versionComment,
      validityStartISODate: '2025-01-01',
      validityEndISODate: '2030-12-01',
    });

    MapPage.editRouteModal.save();

    MapPage.routePropertiesForm.getForm().should('not.exists');
    RouteStopsOverlay.getHeader().shouldBeVisible();
    MapPage.map.waitForLoadToComplete();

    // Create a geometry for route that includes tram dataset stops E2ER002 and E2ER003.
    MapPage.map.clickAtCoordinates(24.9392, 60.19895);
    MapPage.map.clickAtCoordinates(
      stopCoordinatesByLabel.E2ER002[0],
      stopCoordinatesByLabel.E2ER002[1],
    );
    MapPage.map.clickAtCoordinates(
      stopCoordinatesByLabel.E2ER003[0],
      stopCoordinatesByLabel.E2ER003[1],
    );
    // Click the last added node again to finish the route
    MapPage.map.clickAtCoordinates(
      stopCoordinatesByLabel.E2ER003[0],
      stopCoordinatesByLabel.E2ER003[1],
    );

    MapFooter.save();

    MapPage.map.getLoader().should('exist');
    MapPage.map.getLoader().should('not.exist');

    Toast.expectSuccessToast('Reitti tallennettu');

    LineRoutesOverlay.getHeader().should('contain', '8543');
    LineRoutesOverlay.getRouteRow('1112Y', RouteDirectionEnum.Outbound)
      .should('contain', '1112Y 56')
      .and('contain', 'Test tram route');
    RouteStopsOverlay.getRouteStopsOverlayRows().should('have.length', 2);
    RouteStopsOverlay.getNthRouteStopsOverlayRow(0).shouldHaveText(
      'E2ER002 E2ER002',
    );
    RouteStopsOverlay.getNthRouteStopsOverlayRow(1).shouldHaveText(
      'E2ER003 E2ER003',
    );

    LineDetailsPage.visit(tramLine?.line_id);
    LineDetailsPage.getChangeHistoryLink().click();
    LineChangeHistory.changeHistoryTable.sectionHeader
      .getVersionComment()
      .should('be.visible')
      .and('contain', versionComment);
  });

  it('Should create a new tram dead run route', { tags: [Tag.Network] }, () => {
    const tramLine = baseDbResources.lines.find(
      (line) => line.label === '8543',
    );
    const depotStopLabel = 'D001';
    const depotStopCoordinates = [24.93364, 60.20096];

    MapPage.map.visit(tramMapLocation);
    MapPage.map.waitForLoadToComplete();

    MapPage.createDepotStopAtLocation({
      depotStopFormInfo: {
        label: depotStopLabel,
        latitude: String(depotStopCoordinates[1]),
        longitude: String(depotStopCoordinates[0]),
        validityStartISODate: '2022-01-01',
      },
      clickRelativePoint: { xPercentage: 50, yPercentage: 50 },
    });
    MapPage.gqlDepotStopShouldBeCreatedSuccessfully();
    MapPage.checkStopSubmitSuccessToast();
    MapPage.map.waitForLoadToComplete();

    MapFooter.createRoute(ReusableComponentsVehicleModeEnum.Tram);

    MapPage.routePropertiesForm.fillRouteProperties({
      finnishName: 'Test tram dead run',
      label: '1113Y',
      line: '8543',
      direction: RouteDirectionEnum.Outbound,
      origin: {
        finnishName: 'Test dead run origin FIN',
        finnishShortName: 'Test dead run origin FIN shortName',
        swedishName: 'Test dead run origin SWE',
        swedishShortName: 'Test dead run origin SWE shortName',
        englishName: 'Test dead run origin ENG',
        englishShortName: 'Test dead run origin ENG shortName',
      },
      destination: {
        finnishName: 'Test dead run destination FIN',
        finnishShortName: 'Test dead run destination FIN shortName',
        swedishName: 'Test dead run destination SWE',
        swedishShortName: 'Test dead run destination SWE shortName',
        englishName: 'Test dead run destination ENG',
        englishShortName: 'Test dead run destination ENG shortName',
      },
      priority: Priority.Standard,
      versionComment: 'E2E create tram dead run reason',
      validityStartISODate: '2025-01-01',
      validityEndISODate: '2030-12-01',
    });

    MapPage.routePropertiesForm
      .getIsDeadRunSwitch()
      .should('have.attr', 'aria-checked', 'false')
      .click()
      .should('have.attr', 'aria-checked', 'true');

    MapPage.editRouteModal.save();

    MapPage.routePropertiesForm.getForm().should('not.exists');
    RouteStopsOverlay.getHeader().shouldBeVisible();
    MapPage.map.waitForLoadToComplete();

    MapPage.map.clickAtCoordinates(24.94330578, 60.19672378);
    MapPage.map.clickAtCoordinates(
      stopCoordinatesByLabel.E2ER003[0],
      stopCoordinatesByLabel.E2ER003[1],
    );
    MapPage.map.clickAtCoordinates(
      stopCoordinatesByLabel.E2ER002[0],
      stopCoordinatesByLabel.E2ER002[1],
    );
    MapPage.map.clickAtCoordinates(
      depotStopCoordinates[0],
      depotStopCoordinates[1],
    );
    MapPage.map.clickAtCoordinates(
      depotStopCoordinates[0],
      depotStopCoordinates[1],
    );

    MapFooter.save();

    MapPage.map.getLoader().should('exist');
    MapPage.map.getLoader().should('not.exist');

    Toast.expectSuccessToast('Reitti tallennettu');

    LineRoutesOverlay.getRouteRow('1113Y', RouteDirectionEnum.Outbound)
      .should('contain', '1113Y')
      .and('contain', 'Test tram dead run');
    RouteStopsOverlay.getRouteStopsOverlayRows().should('have.length', 3);
    RouteStopsOverlay.getRouteStopsOverlayRows()
      .first()
      .shouldHaveText('E2ER003 E2ER003');
    RouteStopsOverlay.getRouteStopsOverlayRows()
      .last()
      .should('contain', depotStopLabel);

    LineDetailsPage.visit(tramLine?.line_id);
    RouteRow.getDeadRunIcon('1113Y', RouteDirectionEnum.Outbound)
      .should('be.visible')
      .and('have.attr', 'title', 'Siirtoajo');
  });

  it(
    'should warn and block saving when route validity exceeds line validity',
    { tags: [Tag.Network] },
    () => {
      MapPage.map.visit(mapLocation);
      MapPage.map.waitForLoadToComplete();

      MapFooter.createRoute();

      // Line 9999 is valid 2000-01-02 - 2054-12-24.
      MapPage.routePropertiesForm.fillRouteProperties({
        finnishName: 'Validity conflict route',
        label: '9999Y',
        line: '9999',
        direction: RouteDirectionEnum.Outbound,
        priority: Priority.Standard,
        validityStartISODate: '2001-01-01',
        validityEndISODate: '2060-01-01',
      });

      MapPage.routePropertiesForm.getLineValidityError().shouldBeVisible();
      MapPage.editRouteModal.getSaveButton().should('be.disabled');

      // Move the route's end date inside the line's validity period.
      MapPage.routePropertiesForm.changeValidityForm.validityPeriodForm.setEndDate(
        '2050-01-01',
      );

      MapPage.routePropertiesForm.getLineValidityError().should('not.exist');
      MapPage.editRouteModal.getSaveButton().should('be.enabled');
    },
  );

  ['empty', 'unfinished', 'finished'].forEach((drawingState) => {
    it(`should confirm cancelling a new route with ${drawingState} geometry`, () => {
      MapPage.map.visit(mapLocation);
      MapPage.map.waitForLoadToComplete();

      MapFooter.createRoute();
      MapPage.routePropertiesForm.fillRouteProperties({
        finnishName: 'Test route',
        label: '901Y',
        variant: '56',
        versionComment: 'E2E cancel create route reason',
        line: '901',
        direction: RouteDirectionEnum.Outbound,
        origin: {
          finnishName: 'Test origin FIN',
          finnishShortName: 'Test origin FIN shortName',
          swedishName: 'Test origin SWE',
          swedishShortName: 'Test origin SWE shortName',
          englishName: 'Test origin ENG',
          englishShortName: 'Test origin ENG shortName',
        },
        destination: {
          finnishName: 'Test destination FIN',
          finnishShortName: 'Test destination FIN shortName',
          swedishName: 'Test destination SWE',
          swedishShortName: 'Test destination SWE shortName',
          englishName: 'Test destination ENG',
          englishShortName: 'Test destination ENG shortName',
        },
        priority: Priority.Standard,
        validityStartISODate: '2025-01-01',
        validityEndISODate: '2030-12-01',
      });

      MapPage.editRouteModal.save();
      MapFooter.getMapFooter().should('not.exist');

      MapPage.map.waitForLoadToComplete();
      if (drawingState !== 'empty') {
        [
          stopCoordinatesByLabel.E2E001,
          stopCoordinatesByLabel.E2E003,
          stopCoordinatesByLabel.E2E005,
        ].forEach(([longitude, latitude]) => {
          MapPage.map.clickAtCoordinates(longitude, latitude);
        });
      }
      if (drawingState === 'finished') {
        const [longitude, latitude] = stopCoordinatesByLabel.E2E005;
        MapPage.map.clickAtCoordinates(longitude, latitude);
        MapPage.map.waitForLoadToComplete();
        RouteStopsOverlay.getHeader().should('contain', '901Y 56');
      }

      const cancelDrawing = () => {
        if (drawingState === 'finished') {
          MapFooter.cancel();
        } else {
          MapFooter.cancelAddMode();
        }
      };

      cancelDrawing();
      ConfirmationDialog.getCancelButton().click();
      ConfirmationDialog.getConfirmButton().should('not.exist');
      RouteStopsOverlay.getHeader().should('contain', '901Y 56');

      cancelDrawing();
      ConfirmationDialog.getConfirmButton()
        .should('have.text', 'Keskeytä')
        .click();
      ConfirmationDialog.getConfirmButton().should('not.exist');
      RouteStopsOverlay.getHeader().should('not.exist');
      MapFooter.getMapFooter().shouldBeVisible();
      MapFooter.createRoute();
      MapPage.routePropertiesForm.getLabelInput().should('have.value', '');
      MapPage.routePropertiesForm
        .getFinnishNameInput()
        .should('have.value', '');
      MapPage.routePropertiesForm.getVariantInput().should('have.value', '');
      MapPage.routePropertiesForm
        .getVersionCommentInput()
        .should('have.value', '');
    });
  });

  it(
    'Should create a new route and leave out one stop',
    { tags: [Tag.Network] },
    () => {
      MapPage.map.visit(mapLocation);

      MapPage.map.waitForLoadToComplete();
      MapFooter.createRoute();
      MapPage.routePropertiesForm.fillRouteProperties({
        finnishName: 'Test route',
        label: '901X',
        versionComment: 'E2E create route with removed stop reason',
        line: '901',
        direction: RouteDirectionEnum.Outbound,
        origin: {
          finnishName: 'Test origin FIN',
          finnishShortName: 'Test origin FIN shortName',
          swedishName: 'Test origin SWE',
          swedishShortName: 'Test origin SWE shortName',
          englishName: 'Test origin ENG',
          englishShortName: 'Test origin ENG shortName',
        },
        destination: {
          finnishName: 'Test destination FIN',
          finnishShortName: 'Test destination FIN shortName',
          swedishName: 'Test destination SWE',
          swedishShortName: 'Test destination SWE shortName',
          englishName: 'Test destination ENG',
          englishShortName: 'Test destination ENG shortName',
        },
        priority: Priority.Standard,
        validityStartISODate: '2025-01-01',
        validityEndISODate: '2030-12-01',
      });

      MapPage.editRouteModal.save();
      MapPage.map.getLoader().should('exist');

      // Create a geometry for route that includes dataset stops E2E001 - E2E004
      // Wait until loading has finished before starting to click on the map
      MapPage.map.getLoader().should('not.exist');
      MapPage.map.clickAtCoordinates(
        stopCoordinatesByLabel.E2E001[0],
        stopCoordinatesByLabel.E2E001[1],
      );
      MapPage.map.clickAtCoordinates(
        stopCoordinatesByLabel.E2E002[0],
        stopCoordinatesByLabel.E2E002[1],
      );
      MapPage.map.clickAtCoordinates(
        stopCoordinatesByLabel.E2E004[0],
        stopCoordinatesByLabel.E2E004[1],
      );
      // Click the last added node again to finish the route
      MapPage.map.clickAtCoordinates(
        stopCoordinatesByLabel.E2E004[0],
        stopCoordinatesByLabel.E2E004[1],
      );

      RouteStopsOverlay.getRouteStopsOverlayRows().should('have.length', 4);
      RouteStopsOverlay.getNthRouteStopsOverlayRow(0).shouldHaveText(
        'E2E001 E2E001',
      );
      RouteStopsOverlay.getNthRouteStopsOverlayRow(1).shouldHaveText(
        'E2E002 E2E002',
      );
      RouteStopsOverlay.getNthRouteStopsOverlayRow(2).shouldHaveText(
        'E2E003 E2E003',
      );
      RouteStopsOverlay.getNthRouteStopsOverlayRow(3).shouldHaveText(
        'E2E004 E2E004',
      );

      // Remove one stop (E2E003) from the journey pattern
      RouteStopsOverlay.getNthRouteStopsOverlayRow(2).within(() =>
        RouteStopsOverlayRow.getMenuButton().click(),
      );
      RouteStopsOverlayRow.getToggleStopInJourneyPatternButton()
        .contains('Poista reitin käytöstä')
        .click();

      MapFooter.save();

      StopsNeedingUpdateModal.getModal().shouldBeVisible();
      ['E2E001', 'E2E002', 'E2E004']
        .map(StopsNeedingUpdateModal.getStopLink)
        .forEach((link) => link.shouldBeVisible());
      StopsNeedingUpdateModal.getStopLink('E2E003').should('not.exist');
      StopsNeedingUpdateModal.getConfirmButton().click();

      Toast.expectSuccessToast('Reitti tallennettu');

      LineRoutesOverlay.getRouteRow('901X', RouteDirectionEnum.Outbound)
        .should('contain', '901X')
        .and('contain', 'Test route');
      RouteStopsOverlay.getRouteStopsOverlayRows().should('have.length', 3);
      RouteStopsOverlay.getNthRouteStopsOverlayRow(0).shouldHaveText(
        'E2E001 E2E001',
      );
      RouteStopsOverlay.getNthRouteStopsOverlayRow(1).shouldHaveText(
        'E2E002 E2E002',
      );
      RouteStopsOverlay.getNthRouteStopsOverlayRow(2).shouldHaveText(
        'E2E004 E2E004',
      );
    },
  );

  it(
    'Should not let the user create a route with only one stop',
    { tags: [Tag.Network] },
    () => {
      MapPage.map.visit(mapLocation);

      MapPage.map.waitForLoadToComplete();

      MapFooter.createRoute();
      MapPage.routePropertiesForm.fillRouteProperties({
        finnishName: 'Erronous route',
        label: '901F',
        versionComment: 'E2E invalid single-stop route reason',
        line: '901',
        direction: RouteDirectionEnum.Outbound,
        origin: {
          finnishName: 'Test origin FIN',
          finnishShortName: 'Test origin FIN shortName',
          swedishName: 'Test origin SWE',
          swedishShortName: 'Test origin SWE shortName',
          englishName: 'Test origin ENG',
          englishShortName: 'Test origin ENG shortName',
        },
        destination: {
          finnishName: 'Test destination FIN',
          finnishShortName: 'Test destination FIN shortName',
          swedishName: 'Test destination SWE',
          swedishShortName: 'Test destination SWE shortName',
          englishName: 'Test destination ENG',
          englishShortName: 'Test destination ENG shortName',
        },
        priority: Priority.Standard,
        validityStartISODate: '2022-01-01',
        validityEndISODate: '2025-12-01',
      });

      MapPage.editRouteModal.save();
      MapPage.map.getLoader().should('exist');

      // Create a geometry for route that includes dataset stops E2E001 and E2E002
      // Wait until loading has finished before starting to click on the map
      MapPage.map.getLoader().should('not.exist');
      MapPage.map.clickAtCoordinates(
        stopCoordinatesByLabel.E2E001[0],
        stopCoordinatesByLabel.E2E001[1],
      );
      MapPage.map.clickAtCoordinates(
        stopCoordinatesByLabel.E2E002[0],
        stopCoordinatesByLabel.E2E002[1],
      );
      // Click the last added node again to finish the route
      MapPage.map.clickAtCoordinates(
        stopCoordinatesByLabel.E2E002[0],
        stopCoordinatesByLabel.E2E002[1],
      );

      RouteStopsOverlay.getRouteStopsOverlayRows().should('have.length', 2);
      RouteStopsOverlay.getNthRouteStopsOverlayRow(0).shouldHaveText(
        'E2E001 E2E001',
      );
      RouteStopsOverlay.getNthRouteStopsOverlayRow(1).shouldHaveText(
        'E2E002 E2E002',
      );

      // Remove the other stop from the journey pattern
      RouteStopsOverlay.getNthRouteStopsOverlayRow(1).within(() =>
        RouteStopsOverlayRow.getMenuButton().click(),
      );
      RouteStopsOverlayRow.getToggleStopInJourneyPatternButton()
        .contains('Poista reitin käytöstä')
        .click();

      MapFooter.save();
      Toast.expectDangerToast(
        'Tallennus epäonnistui: Reitillä on oltava ainakin kaksi pysäkkiä.',
      );
    },
  );

  it(
    'Should create new route with an indefinite validity end date',
    { tags: [Tag.Network] },
    () => {
      MapPage.map.visit(mapLocation);

      MapPage.map.waitForLoadToComplete();

      MapFooter.createRoute();
      MapPage.routePropertiesForm.fillRouteProperties({
        finnishName: 'Indefinite end time route',
        label: '901I',
        versionComment: 'E2E indefinite route reason',
        line: '901',
        direction: RouteDirectionEnum.Outbound,
        origin: {
          finnishName: 'Test origin FIN',
          finnishShortName: 'Test origin FIN shortName',
          swedishName: 'Test origin SWE',
          swedishShortName: 'Test origin SWE shortName',
          englishName: 'Test origin ENG',
          englishShortName: 'Test origin ENG shortName',
        },
        destination: {
          finnishName: 'Test destination FIN',
          finnishShortName: 'Test destination FIN shortName',
          swedishName: 'Test destination SWE',
          swedishShortName: 'Test destination SWE shortName',
          englishName: 'Test destination ENG',
          englishShortName: 'Test destination ENG shortName',
        },
        priority: Priority.Standard,
        validityStartISODate: '2022-01-01',
        validityEndISODate: undefined, // == indefinite
      });

      MapPage.editRouteModal.save();
      MapPage.map.getLoader().should('exist');

      // Create a geometry for route that includes dataset stops E2E001
      // and E2E002
      // Wait until loading has finished before starting to click on the map
      MapPage.map.getLoader().should('not.exist');
      MapPage.map.clickAtCoordinates(
        stopCoordinatesByLabel.E2E001[0],
        stopCoordinatesByLabel.E2E001[1],
      );
      MapPage.map.clickAtCoordinates(
        stopCoordinatesByLabel.E2E002[0],
        stopCoordinatesByLabel.E2E002[1],
      );
      // Click the last added node again to finish the route
      MapPage.map.clickAtCoordinates(
        stopCoordinatesByLabel.E2E002[0],
        stopCoordinatesByLabel.E2E002[1],
      );

      MapFooter.save();

      StopsNeedingUpdateModal.getConfirmButton().click();

      MapPage.map.getLoader().should('exist');
      MapPage.map.getLoader().should('not.exist');

      Toast.expectSuccessToast('Reitti tallennettu');
    },
  );

  it(
    'Should create a new route using an existing route as a template',
    { tags: [Tag.Network] },
    () => {
      MapPage.map.visit(mapLocation);

      MapPage.map.waitForLoadToComplete();

      MapFooter.createRoute();

      // Use standard route 901 from dataset as template
      MapPage.routePropertiesForm.useTemplateRoute({
        priority: Priority.Standard,
        label: '901',
      });

      MapPage.routePropertiesForm.fillRouteProperties({
        label: '901T',
        finnishName: 'Based on template test route',
      });

      MapPage.editRouteModal.save();
      MapFooter.save();

      StopsNeedingUpdateModal.getConfirmButton().click();

      MapPage.map.getLoader().should('exist');
      MapPage.map.getLoader().should('not.exist');

      LineRoutesOverlay.getRouteRow('901T', RouteDirectionEnum.Outbound)
        .should('contain', '901T')
        .and('contain', 'Based on template test route');
      RouteStopsOverlay.getRouteStopsOverlayRows().should('have.length', 5);
      RouteStopsOverlay.getNthRouteStopsOverlayRow(0).shouldHaveText(
        'E2E001 E2E001',
      );
      RouteStopsOverlay.getNthRouteStopsOverlayRow(1).shouldHaveText(
        'E2E002 E2E002',
      );
      RouteStopsOverlay.getNthRouteStopsOverlayRow(2).shouldHaveText(
        'E2E003 E2E003',
      );
      RouteStopsOverlay.getNthRouteStopsOverlayRow(3).shouldHaveText(
        'E2E004 E2E004',
      );
      RouteStopsOverlay.getNthRouteStopsOverlayRow(4).shouldHaveText(
        'E2E005 E2E005',
      );
    },
  );

  it('Should display the newly created route in the line view on return from the map', () => {
    const lineId = baseDbResources.lines[0].line_id;

    cy.section('Open the line view; the new route is not yet displayed', () => {
      LineDetailsPage.visit(lineId);

      RouteRow.getRouteHeaderRow('901Y', RouteDirectionEnum.Outbound).should(
        'not.exist',
      );
    });

    cy.section('Open the map and fill in the route properties', () => {
      // Open the map from the line view, so that closing it navigates back here.
      LineDetailsPage.getCreateNewRouteButton().click();
      MapPage.map.waitForLoadToComplete();

      MapPage.routePropertiesForm.fillRouteProperties({
        finnishName: 'Returned route',
        label: '901Y',
        line: '901',
        direction: RouteDirectionEnum.Outbound,
        versionComment: 'E2E show created route on return reason',
        origin: {
          finnishName: 'Test origin FIN',
          finnishShortName: 'Test origin FIN shortName',
          swedishName: 'Test origin SWE',
          swedishShortName: 'Test origin SWE shortName',
          englishName: 'Test origin ENG',
          englishShortName: 'Test origin ENG shortName',
        },
        destination: {
          finnishName: 'Test destination FIN',
          finnishShortName: 'Test destination FIN shortName',
          swedishName: 'Test destination SWE',
          swedishShortName: 'Test destination SWE shortName',
          englishName: 'Test destination ENG',
          englishShortName: 'Test destination ENG shortName',
        },
        priority: Priority.Standard,
        validityStartISODate: '2022-01-01',
        validityEndISODate: '2030-12-01',
      });

      MapPage.editRouteModal.save();
      MapPage.map.getLoader().should('exist');
      MapPage.map.getLoader().should('not.exist');
    });

    cy.section('Draw and save a minimal valid route', () => {
      // Draw a minimal valid route (E2E001 -> E2E002).
      MapPage.map.clickAtCoordinates(
        stopCoordinatesByLabel.E2E001[0],
        stopCoordinatesByLabel.E2E001[1],
      );
      MapPage.map.clickAtCoordinates(
        stopCoordinatesByLabel.E2E002[0],
        stopCoordinatesByLabel.E2E002[1],
      );
      // Click the last added node again to finish the route.
      MapPage.map.clickAtCoordinates(
        stopCoordinatesByLabel.E2E002[0],
        stopCoordinatesByLabel.E2E002[1],
      );

      MapFooter.save();

      StopsNeedingUpdateModal.getConfirmButton().click();

      MapPage.map.getLoader().should('exist');
      MapPage.map.getLoader().should('not.exist');
      Toast.expectSuccessToast('Reitti tallennettu');
    });

    cy.section(
      'Close the map; the new route is now displayed in the line view',
      () => {
        MapPage.getCloseButton().click();

        RouteRow.getRouteHeaderRow(
          '901Y',
          RouteDirectionEnum.Outbound,
        ).shouldBeVisible();
        LineDetailsPage.lineRouteList.assertRouteDirection(
          '901Y',
          RouteDirectionEnum.Outbound,
        );
      },
    );
  });
});
