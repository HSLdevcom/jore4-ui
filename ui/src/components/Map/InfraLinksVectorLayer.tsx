import { FC } from 'react';
import { Layer, Source } from 'react-map-gl/maplibre';
import { ReusableComponentsVehicleSubmodeEnum } from '../../generated/graphql';
import { theme } from '../../generated/theme';
import { getInfraLinksMVTUrl } from './ApolloProtocol';

const { colors } = theme;

const BUS_INFRA_TILES_URL = getInfraLinksMVTUrl(
  ReusableComponentsVehicleSubmodeEnum.GenericBus,
);

const TRAM_INFRA_TILES_URL = getInfraLinksMVTUrl(
  ReusableComponentsVehicleSubmodeEnum.GenericTram,
);

const METRO_INFRA_TILES_URL = getInfraLinksMVTUrl(
  ReusableComponentsVehicleSubmodeEnum.GenericMetro,
);

const TRAIN_INFRA_TILES_URL = getInfraLinksMVTUrl(
  ReusableComponentsVehicleSubmodeEnum.GenericTrain,
);

const FERRY_INFRA_TILES_URL = getInfraLinksMVTUrl(
  ReusableComponentsVehicleSubmodeEnum.GenericFerry,
);

type InfraLinksVectorLayerProps = {
  readonly enableInfraLinkLayer: boolean;
  readonly showBusNetwork: boolean;
  readonly showTramNetwork: boolean;
  readonly showMetroNetwork: boolean;
  readonly showTrainNetwork: boolean;
  readonly showFerryNetwork: boolean;
};

export const InfraLinksVectorLayer: FC<InfraLinksVectorLayerProps> = ({
  enableInfraLinkLayer,
  showBusNetwork,
  showTramNetwork,
  showMetroNetwork,
  showTrainNetwork,
  showFerryNetwork,
}) => {
  if (!enableInfraLinkLayer) {
    return null;
  }

  return (
    <>
      {/* Bus network infrastructure links. */}
      <Source id="dr_linkki_bus" type="vector" tiles={[BUS_INFRA_TILES_URL]}>
        <Layer
          {...{
            id: 'digiroad_r_links_bus',
            type: 'line',
            source: 'dr_linkki_bus',
            'source-layer': 'links',
            layout: {
              'line-join': 'round',
              'line-cap': 'round',
            },
            paint: {
              'line-color': colors.tweakedBrand,
              'line-width': 5,
              'line-opacity': showBusNetwork ? 0.6 : 0,
            },
          }}
        />
      </Source>

      {/* Tram network infrastructure links. */}
      <Source id="mml_linkki_tram" type="vector" tiles={[TRAM_INFRA_TILES_URL]}>
        <Layer
          {...{
            id: 'mml_links_tram',
            type: 'line',
            source: 'tram_links',
            'source-layer': 'links',
            layout: {
              'line-join': 'round',
              'line-cap': 'round',
            },
            paint: {
              'line-color': colors.hslTramDarkGreen,
              'line-width': 5,
              'line-opacity': showTramNetwork ? 0.5 : 0,
            },
          }}
        />
      </Source>

      <Source
        id="mml_linkki_metro"
        type="vector"
        tiles={[METRO_INFRA_TILES_URL]}
      >
        <Layer
          {...{
            id: 'mml_links_metro',
            type: 'line',
            source: 'mml_linkki_metro',
            'source-layer': 'links',
            layout: {
              'line-join': 'round',
              'line-cap': 'round',
            },
            paint: {
              'line-color': colors.routes.metro,
              'line-width': 5,
              'line-opacity': showMetroNetwork ? 0.5 : 0,
            },
          }}
        />
      </Source>

      <Source
        id="mml_linkki_train"
        type="vector"
        tiles={[TRAIN_INFRA_TILES_URL]}
      >
        <Layer
          {...{
            id: 'mml_links_train',
            type: 'line',
            source: 'mml_linkki_train',
            'source-layer': 'links',
            layout: {
              'line-join': 'round',
              'line-cap': 'round',
            },
            paint: {
              'line-color': colors.routes.train,
              'line-width': 5,
              'line-opacity': showTrainNetwork ? 0.5 : 0,
            },
          }}
        />
      </Source>

      <Source
        id="mml_linkki_ferry"
        type="vector"
        tiles={[FERRY_INFRA_TILES_URL]}
      >
        <Layer
          {...{
            id: 'mml_links_ferry',
            type: 'line',
            source: 'mml_linkki_ferry',
            'source-layer': 'links',
            layout: {
              'line-join': 'round',
              'line-cap': 'round',
            },
            paint: {
              'line-color': colors.hslFerryBlue,
              'line-width': 5,
              'line-opacity': showFerryNetwork ? 0.5 : 0,
            },
          }}
        />
      </Source>
    </>
  );
};
