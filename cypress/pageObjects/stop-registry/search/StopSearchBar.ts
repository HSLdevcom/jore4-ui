import { StopRegistryShelterType } from '@hsl/jore4-test-db-manager/dist/CypressSpecExports';
import {
  MultiselectDropDown,
  PriorityFilter,
  SearchForDropdown,
  TransportationModeFilter,
} from '../../shared-components';
import { SearchCriteriaRadioButtons } from './SearchCriteriaRadioButtons';

export class StopSearchBar {
  static municipality = new MultiselectDropDown(
    'StopSearchBar::municipalitiesFilter',
  );

  static electricity = new MultiselectDropDown(
    'StopSearchBar::electricityFilter',
  );

  static infoSpots = new MultiselectDropDown('StopSearchBar::infoSpotsFilter');

  static priority = new PriorityFilter('StopSearchBar');

  static searchCriteriaRadioButtons = new SearchCriteriaRadioButtons();

  static searchForDropdown = new SearchForDropdown(
    'StopSearchBar::SearchForDropdown',
  );

  static shelters = new MultiselectDropDown<StopRegistryShelterType>(
    'StopSearchBar::shelterFilter',
  );

  static stopState = new MultiselectDropDown('StopSearchBar::stopStateFilter');

  static stopOwner = new MultiselectDropDown('StopSearchBar::stopOwnerFilter');

  static transportationMode = new TransportationModeFilter('StopSearchBar');

  static getObservationDateInput() {
    return cy.getByTestId('StopSearchBar::observationDateInput');
  }

  static getSearchInput() {
    return cy.getByTestId('StopSearchBar::searchInput');
  }

  static getElyInput() {
    return cy.getByTestId('StopSearchBar::elyInput');
  }

  static getExpandToggle() {
    return cy.getByTestId('StopSearchBar::chevronToggle');
  }

  static getSearchButton() {
    return cy.getByTestId('StopSearchBar::searchButton');
  }
}
