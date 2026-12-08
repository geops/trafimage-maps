import {
  MapsGeneralClass,
  MapsGeneralClassValues,
  MapsGeneralSubClass,
  MapsGeneralSubClassValues,
  MapsTrafimageFilter,
  MapsTrafimageFilterValues,
  STATIONS_SOURCE_ID,
} from "../../utils/constants";
import MapboxStyleLayer from "../MapboxStyleLayer";

/**
 * Layer for displaying blue stations circle on hover.
 * Extends {@link https://mobility-toolbox-js.geops.io/doc/class/build/ol/layers/MapboxStyleLayer%20js~MapboxStyleLayer%20html-offset-anchor}
 * @private
 * @class
 * @param {Object} [options] Layer options.
 */
class StationsLayer extends MapboxStyleLayer {
  constructor(options = {}) {
    super({
      styleLayersFilter: ({ metadata }) =>
        !!metadata &&
        metadata[MapsTrafimageFilter] === MapsTrafimageFilterValues.STATIONS,
      properties: {
        hideInLegend: true,
        popupComponent: "StationPopup",
        useOverlay: true,
        isQueryable: true,
      },
      ...options,
    });

    this.sourceId = STATIONS_SOURCE_ID;

    this.onIdle = this.onIdle.bind(this);
    this.onDataRendered = this.onDataRendered.bind(this);
    this.ready = false;
  }

  /**
   * @override
   */
  attachToMap(map) {
    super.attachToMap(map);

    this.olListenersKeys.push(
      this.on("change:visible", () => {
        this.ready = false;
        this.updateSource();
      }),
      this.map.on("moveend", () => {
        this.ready = false;
        const { mbMap } = this.mapboxLayer;
        // A pending "datarendered" belongs to the previous extent, the source
        // is only up to date again after the next onIdle call.
        mbMap?.off("idle", this.onDataRendered);
        mbMap?.once("idle", this.onIdle);
      }),
    );
  }

  /**
   * @override
   */
  detachFromMap(map) {
    super.detachFromMap(map);
    const { mbMap } = this.mapboxLayer;
    if (mbMap) {
      mbMap.off("idle", this.onIdle);
      mbMap.off("idle", this.onDataRendered);
      this.removeSource();
    }
  }

  /**
   * On Mapbox map load callback function. Add style sources then style layers.
   * @override
   */
  onLoad() {
    const { mbMap } = this.mapboxLayer;
    this.osmPointsLayers = mbMap
      .getStyle()
      .layers.filter(
        ({ metadata }) =>
          metadata &&
          metadata[MapsGeneralClass] === MapsGeneralClassValues.STATIONS &&
          metadata[MapsGeneralSubClass] !==
            MapsGeneralSubClassValues.STOP_POSITION &&
          metadata[MapsGeneralSubClass] !== MapsGeneralSubClassValues.SECTORS,
      )
      .map((layer) => layer.id);

    this.addSource();
    super.onLoad();
    this.updateSource();
    mbMap.once("idle", this.onIdle);
  }

  /**
   * Callback when the map is on idle state after a moveend event.
   */
  onIdle() {
    this.updateSource();

    // We warn the permalink and the stop finders that new data have been rendered.
    this.mapboxLayer.mbMap?.once("idle", this.onDataRendered);
  }

  /**
   * Callback when the updated source has been rendered.
   */
  onDataRendered() {
    this.ready = true;

    this.dispatchEvent({
      type: "datarendered",
      target: this,
    });
  }

  // Query the rendered stations then add them to the source.
  updateSource() {
    const { mbMap } = this.mapboxLayer;
    const source = mbMap?.getSource(this.sourceId);

    if (!this.osmPointsLayers || !source) {
      if (!source) {
        // eslint-disable-next-line no-console
        console.warn(
          "Source for stations layer not found, can't update source",
        );
      }
      return;
    }

    const osmPointsRendered = mbMap
      .queryRenderedFeatures({
        layers: this.osmPointsLayers,
      })
      .map((feat, index) => {
        const good = {
          id: index + 1,
          type: feat.type,
          properties: feat.properties,
          geometry: feat.geometry,
        };
        return good;
      });

    source.setData({
      type: "FeatureCollection",
      features: osmPointsRendered,
    });
  }

  // Add source for stations.
  addSource() {
    if (!this.mapboxLayer.mbMap) {
      return;
    }
    const { mbMap } = this.mapboxLayer;
    if (!mbMap.getSource(this.sourceId)) {
      mbMap.addSource(this.sourceId, {
        type: "geojson",
        data: {
          type: "FeatureCollection",
          features: [],
        },
      });
    }
  }

  // Remove source added by addSources().
  removeSource() {
    if (!this.mapboxLayer.mbMap) {
      return;
    }
    const { mbMap } = this.mapboxLayer;
    const source = mbMap.getSource(this.sourceId);
    if (source) {
      // Don't remove source just make it empty.
      // Because others layers during unmount still could rely on it.
      source.setData({
        type: "FeatureCollection",
        features: [],
      });
    }
  }

  // Deactivate highlight and select style.
  // eslint-disable-next-line class-methods-use-this
  highlight() {}

  // eslint-disable-next-line class-methods-use-this
  select() {}

  clone(newOptions) {
    return new StationsLayer({ ...this.options, ...newOptions });
  }
}

export default StationsLayer;
