import { useTranslation } from 'react-i18next';
import {
  MapEntityType,
  selectShowMapEntityTypes,
  setShowMapEntityTypeAction,
  useAppAction,
  useAppSelector,
} from '../../../redux';
import { FilterItem } from './types';

type InitialFilterItem = {
  readonly type: MapEntityType;
  readonly label: string;
  readonly disabled: boolean;
};

type MapEntityTypeFilters = {
  readonly infoTypes: ReadonlyArray<FilterItem>;
  readonly stopTypes: ReadonlyArray<FilterItem>;
  readonly networkTypes: ReadonlyArray<FilterItem>;
};

function useInitialFilterInfo() {
  const { t } = useTranslation();

  const initialInfoTypes: ReadonlyArray<InitialFilterItem> = [
    {
      type: MapEntityType.StopLabel,
      label: t(($) => $.filters.mapEntityType.stopLabel),
      disabled: false,
    },
    {
      type: MapEntityType.InfoSpot,
      label: t(($) => $.filters.mapEntityType.infoSpot),
      disabled: true,
    },
  ];

  const initialStopTypes: ReadonlyArray<InitialFilterItem> = [
    {
      type: MapEntityType.Stop,
      label: t(($) => $.filters.mapEntityType.stop),
      disabled: false,
    },
    {
      type: MapEntityType.StopArea,
      label: t(($) => $.filters.mapEntityType.stopArea),
      disabled: false,
    },
    {
      type: MapEntityType.Terminal,
      label: t(($) => $.filters.mapEntityType.terminal),
      disabled: false,
    },
  ];

  const initialNetworkTypes: ReadonlyArray<InitialFilterItem> = [
    {
      type: MapEntityType.BusNetwork,
      label: t(($) => $.filters.mapEntityType.busNetwork),
      disabled: false,
    },
    {
      type: MapEntityType.TramNetwork,
      label: t(($) => $.filters.mapEntityType.tramNetwork),
      disabled: false,
    },
    {
      type: MapEntityType.MetroNetwork,
      label: t(($) => $.filters.mapEntityType.metroNetwork),
      disabled: false,
    },
    {
      type: MapEntityType.TrainNetwork,
      label: t(($) => $.filters.mapEntityType.trainNetwork),
      disabled: false,
    },
    {
      type: MapEntityType.FerryNetwork,
      label: t(($) => $.filters.mapEntityType.ferryNetwork),
      disabled: false,
    },
  ];

  return { initialInfoTypes, initialStopTypes, initialNetworkTypes };
}

export function useMapEntityTypeFilters(): MapEntityTypeFilters {
  const showMapEntityType = useAppSelector(selectShowMapEntityTypes);
  const setShowMapEntityType = useAppAction(setShowMapEntityTypeAction);

  const { initialInfoTypes, initialStopTypes, initialNetworkTypes } =
    useInitialFilterInfo();

  const mapToProperFilter: (item: InitialFilterItem) => FilterItem = ({
    type,
    label,
    disabled,
  }) => ({
    id: `filter-${type}`,
    isActive: showMapEntityType[type],
    toggleFunction: (shown) =>
      setShowMapEntityType({ entityType: type, shown }),
    label,
    disabled,
  });

  return {
    infoTypes: initialInfoTypes.map(mapToProperFilter),
    stopTypes: initialStopTypes.map(mapToProperFilter),
    networkTypes: initialNetworkTypes.map(mapToProperFilter),
  };
}
