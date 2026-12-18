import isEmpty from 'lodash/isEmpty';
import { StopsDatabaseQuayNewestVersionBoolExp } from '../../../../generated/graphql';
import { knownPriorityValues } from '../../../../types/enums';
import {
  AllOptionEnum,
  NullOptionEnum,
  buildOptionalSearchConditionGqlFilter,
  queryToLike,
} from '../../../../utils';
import { ResultSelection } from '../../../common/Search/ResultSelection';
import { buildSearchStopByLabelOrNameFilter } from '../../Utils/buildSearchStopByLabelOrNameFilter';
import {
  InfoSpotSizeOutput,
  SearchBy,
  StopSearchFiltersOutput,
} from '../Types';

function toTiamatDBEnumCase(str: string) {
  return str.toUpperCase();
}

function buildAddressLikeFilter(
  value: string,
): StopsDatabaseQuayNewestVersionBoolExp {
  return { street_address: { _ilike: value } };
}

function buildSearchStopsQueryFilter(
  filters: StopSearchFiltersOutput,
): StopsDatabaseQuayNewestVersionBoolExp {
  if (filters.searchBy === SearchBy.LabelOrName) {
    return buildSearchStopByLabelOrNameFilter(filters.query);
  }

  if (filters.searchBy === SearchBy.Address) {
    return buildOptionalSearchConditionGqlFilter<
      string,
      StopsDatabaseQuayNewestVersionBoolExp
    >(queryToLike(filters.query), buildAddressLikeFilter);
  }

  return {};
}

function buildElyNumberFilter(
  value: string,
): StopsDatabaseQuayNewestVersionBoolExp {
  return { ely_code: { _ilike: value } };
}

function buildSearchStopsMunicipalityFilter({
  municipalities,
}: StopSearchFiltersOutput): StopsDatabaseQuayNewestVersionBoolExp {
  if (municipalities.includes(AllOptionEnum.All)) {
    return {};
  }

  return {
    stop_place: {
      topographic_place: {
        name_value: { _in: municipalities },
      },
    },
  };
}

function buildSearchStopsObservationDateFilter({
  observationDate,
}: StopSearchFiltersOutput): StopsDatabaseQuayNewestVersionBoolExp {
  return {
    validity_start: { _lte: observationDate },
    _or: [
      { validity_end: { _gte: observationDate } },
      { validity_end: { _is_null: true } },
    ],
  };
}

function buildSearchStopsPriorityFilter({
  priorities,
}: StopSearchFiltersOutput): StopsDatabaseQuayNewestVersionBoolExp {
  const allSelected =
    knownPriorityValues.length === priorities.length &&
    knownPriorityValues.every((prio) => priorities.includes(prio));

  if (allSelected) {
    return {};
  }

  return { priority: { _in: priorities } };
}

function buildTransportationModeFilter({
  transportationMode,
}: StopSearchFiltersOutput): StopsDatabaseQuayNewestVersionBoolExp {
  if (transportationMode.includes(AllOptionEnum.All)) {
    return {};
  }

  return {
    _or: transportationMode.map(toTiamatDBEnumCase).map((mode) => ({
      transport_modes: { _contains: mode },
    })),
  };
}

function buildStopStateFilter({
  stopState,
}: StopSearchFiltersOutput): StopsDatabaseQuayNewestVersionBoolExp {
  if (stopState.includes(AllOptionEnum.All)) {
    return {};
  }

  return { stop_state: { _in: stopState } };
}

function buildShelterFilter({
  shelter,
}: StopSearchFiltersOutput): StopsDatabaseQuayNewestVersionBoolExp {
  if (shelter.includes(AllOptionEnum.All)) {
    return {};
  }

  if (shelter.includes(NullOptionEnum.Null)) {
    return {
      _not: {
        equipments: { installed: { dtype: { _eq: 'ShelterEquipment' } } },
      },
    };
  }

  return {
    equipments: {
      installed: {
        dtype: { _eq: 'ShelterEquipment' },
        shelter_type: { _in: shelter.map(toTiamatDBEnumCase) },
      },
    },
  };
}

function buildElectricityFilter({
  electricity,
}: StopSearchFiltersOutput): StopsDatabaseQuayNewestVersionBoolExp {
  if (electricity.includes(AllOptionEnum.All)) {
    return {};
  }

  if (electricity.includes(NullOptionEnum.Null)) {
    return {
      _or: [
        // Has no shelter at all
        {
          _not: {
            equipments: { installed: { dtype: { _eq: 'ShelterEquipment' } } },
          },
        },
        // Or no shelters with electricity
        {
          _not: {
            equipments: {
              installed: {
                dtype: { _eq: 'ShelterEquipment' },
                shelter_electricity: { _is_null: false },
              },
            },
          },
        },
      ],
    };
  }

  return {
    equipments: {
      installed: {
        dtype: { _eq: 'ShelterEquipment' },
        shelter_electricity: { _in: electricity.map(toTiamatDBEnumCase) },
      },
    },
  };
}

function isSizeObject(
  value: StopSearchFiltersOutput['infoSpots'][number],
): value is InfoSpotSizeOutput {
  return typeof value === 'object';
}

function buildInfoSpotsFilter({
  infoSpots,
}: StopSearchFiltersOutput): StopsDatabaseQuayNewestVersionBoolExp {
  if (infoSpots.includes(AllOptionEnum.All)) {
    return {};
  }

  if (infoSpots.includes(NullOptionEnum.Null)) {
    // Aka, where does not exist
    return { _not: { info_spot_locations: {} } };
  }

  return {
    info_spot_locations: {
      info_spot: {
        _or: infoSpots.filter(isSizeObject).map(({ width, height }) => ({
          width: { _eq: width },
          height: { _eq: height },
        })),
      },
    },
  };
}

function buildStopOwnerFilter({
  stopOwner,
}: StopSearchFiltersOutput): StopsDatabaseQuayNewestVersionBoolExp {
  if (stopOwner.includes(AllOptionEnum.All)) {
    return {};
  }

  return { stop_owner: { _in: stopOwner } };
}

function buildStopPlacesFilter({
  stopPlaces,
}: StopSearchFiltersOutput): StopsDatabaseQuayNewestVersionBoolExp {
  if (stopPlaces.length === 0) {
    return {};
  }

  return {
    _or: [
      { stop_place_id: { _in: stopPlaces } },
      { stopPlaceParent: { stop_place_id: { _in: stopPlaces } } },
    ],
  };
}

function buildQuayIdsFilter({
  quayIds,
}: StopSearchFiltersOutput): StopsDatabaseQuayNewestVersionBoolExp {
  if (quayIds.length === 0) {
    return {};
  }

  return {
    netex_id: { _in: quayIds },
  };
}

export function buildSearchStopsGqlQueryVariables(
  filters: StopSearchFiltersOutput,
  ...extraConditions: ReadonlyArray<StopsDatabaseQuayNewestVersionBoolExp>
): StopsDatabaseQuayNewestVersionBoolExp {
  const queryFilter = buildSearchStopsQueryFilter(filters);

  const elyNumberFilter = buildOptionalSearchConditionGqlFilter<
    string,
    StopsDatabaseQuayNewestVersionBoolExp
  >(queryToLike(filters.elyNumber), buildElyNumberFilter);

  const municipalityFilter = buildSearchStopsMunicipalityFilter(filters);
  const observationDateFilter = buildSearchStopsObservationDateFilter(filters);
  const priorityFilter = buildSearchStopsPriorityFilter(filters);
  const transportationModeFilter = buildTransportationModeFilter(filters);
  const stopStateFilter = buildStopStateFilter(filters);
  const shelterFilter = buildShelterFilter(filters);
  const electricityFilter = buildElectricityFilter(filters);
  const infoSpotsFilter = buildInfoSpotsFilter(filters);
  const stopOwnerFilter = buildStopOwnerFilter(filters);
  const stopPlacesFilter = buildStopPlacesFilter(filters);
  const quayIdsFilter = buildQuayIdsFilter(filters);

  return {
    _and: [
      queryFilter,
      elyNumberFilter,
      municipalityFilter,
      observationDateFilter,
      priorityFilter,
      transportationModeFilter,
      stopStateFilter,
      shelterFilter,
      electricityFilter,
      infoSpotsFilter,
      stopOwnerFilter,
      stopPlacesFilter,
      quayIdsFilter,
      ...extraConditions,
    ].filter((filter) => !isEmpty(filter)),
  };
}

export function filtersAndResultSelectionToQueryVariables(
  filters: StopSearchFiltersOutput,
  { selectionState, excluded, included }: ResultSelection,
  ...extraConditions: ReadonlyArray<StopsDatabaseQuayNewestVersionBoolExp>
): StopsDatabaseQuayNewestVersionBoolExp {
  if (selectionState === 'NONE_SELECTED') {
    throw new Error(
      "Unexpected selection state. Can't lookup stops if nothing is selected!",
    );
  }

  if (selectionState === 'ALL_SELECTED') {
    return buildSearchStopsGqlQueryVariables(filters, ...extraConditions);
  }

  if (excluded.length) {
    return buildSearchStopsGqlQueryVariables(
      filters,
      { _not: { netex_id: { _in: excluded } } },
      ...extraConditions,
    );
  }

  return { _and: [{ netex_id: { _in: included } }, ...extraConditions] };
}
