import Map from "ol/Map";
import View from "ol/View";
import StationsLayer from "./StationsLayer";

const { Evented } = jest.requireActual("maplibre-gl");

describe("StationsLayer", () => {
  let map;
  let mbMap;
  let layer;

  beforeEach(() => {
    map = new Map({ view: new View({ center: [0, 0], zoom: 1 }) });
    const mapboxLayer = { map };
    layer = new StationsLayer({ name: "stations", mapboxLayer });
    layer.attachToMap(map);
    mbMap = new Evented();
    mbMap.getSource = () => ({});
    mapboxLayer.mbMap = mbMap;
  });

  test("ignores a pending datarendered event of the previous extent on moveend.", () => {
    const onDataRendered = jest.fn();
    layer.on("datarendered", onDataRendered);

    // The source has been updated for the current extent.
    layer.onIdle();
    // The extent changes before the updated source has been rendered.
    map.dispatchEvent("moveend");

    // The source is updated for the new extent but not yet rendered.
    mbMap.fire("idle");
    expect(layer.ready).toBe(false);
    expect(onDataRendered).not.toHaveBeenCalled();

    mbMap.fire("idle");
    expect(layer.ready).toBe(true);
    expect(onDataRendered).toHaveBeenCalledTimes(1);
  });
});
