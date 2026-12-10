import Feature from "ol/Feature";
import { getTopics, getTopicsFromAppName } from "../topics";

test("enables punctuality regions by default only in the reduced embed", () => {
  const [embed] = getTopicsFromAppName("puenktlichkeitsregionen");
  const topics = getTopics();
  const infrastructure = topics.wkp.find(
    ({ key }) => key === "ch.sbb.infrastruktur",
  );
  const punctuality = infrastructure.layers.find(
    ({ name }) => name === "ch.sbb.pue_regionen",
  );
  const [basemap, embeddedLayer] = embed.layers;

  expect(embed.layers).toHaveLength(2);
  expect(embed.elements).toMatchObject({
    header: false,
    search: false,
    drawMenu: false,
    popup: true,
    overlay: true,
  });
  expect(basemap.get("isBaseLayer")).toBe(true);
  expect(embeddedLayer.name).toBe(punctuality.name);
  expect(embeddedLayer.mapboxLayer).toBe(basemap);
  expect(embeddedLayer.visible).toBe(true);
  expect(embeddedLayer.get("popupComponent")).toBe("PueRegionenPopup");
  expect(punctuality.visible).toBe(false);
});

test("loads the same style from the configured tile server for the topic and embed", () => {
  const topics = getTopics();
  const infrastructure = topics.wkp.find(
    ({ key }) => key === "ch.sbb.infrastruktur",
  );
  const mainBasemap = infrastructure.layers[0];
  const [embedBasemap] = topics.puenktlichkeitsregionen[0].layers;

  mainBasemap.setStyleConfig("https://tiles.example.com", "test-key", "key");
  embedBasemap.setStyleConfig("https://tiles.example.com", "test-key", "key");

  expect(mainBasemap.styleUrl).toBe(
    "https://tiles.example.com/styles/basemap_infra_bright_ch.sbb.pue_regionen/style.json?key=test-key",
  );
  expect(embedBasemap.styleUrl).toBe(mainBasemap.styleUrl);
});

test("shows only the punctuality sidebar when a station and another layer overlap", () => {
  const infrastructure = getTopics().wkp.find(
    ({ key }) => key === "ch.sbb.infrastruktur",
  );
  const stationLayer = infrastructure.layers.find(
    ({ name }) => name === "ch.sbb.pue_regionen",
  );
  const otherLayerInfo = {
    layer: { name: "other" },
    features: [new Feature()],
  };
  const station = new Feature({ pue_uic: 8503000 });
  const differentStation = new Feature({ pue_uic: 8507003 });
  const stationInfo = {
    layer: stationLayer,
    features: [station, new Feature({ pue_uic: 8503000 }), differentStation],
  };

  expect(
    infrastructure.modifyFeatureInfo([otherLayerInfo, stationInfo]),
  ).toEqual([{ layer: stationLayer, features: [station, differentStation] }]);
  const noStation = [otherLayerInfo, { ...stationInfo, features: [] }];
  expect(infrastructure.modifyFeatureInfo(noStation)).toBe(noStation);
});

test("toggles the punctuality overlay but queries only its station symbols", async () => {
  const infrastructure = getTopics().wkp.find(
    ({ key }) => key === "ch.sbb.infrastruktur",
  );
  const layer = infrastructure.layers.find(
    ({ name }) => name === "ch.sbb.pue_regionen",
  );
  const ids = [
    "pue_regionen.lines",
    "pue_regionen.stations.highlight",
    "pue_regionen.stations",
  ];
  const styleLayers = [
    { id: "railways" },
    ...ids.map((id) => ({
      id,
      metadata: { "general.filter": "punctuality_regions" },
    })),
  ];
  const mbMap = {
    getStyle: () => ({ layers: styleLayers }),
    getLayer: (id) => styleLayers.find((style) => style.id === id),
    setLayoutProperty: jest.fn(),
    setFeatureState: jest.fn(),
    isStyleLoaded: () => true,
  };
  const stationSource = {
    source: "ch.sbb.pue_regionen",
    sourceLayer: "pue_regionen_nodes",
  };
  const station = new Feature({ mapboxFeature: stationSource });
  station.setId(42);
  layer.mapboxLayer.mbMap = mbMap;
  layer.mapboxLayer.getFeatureInfoAtCoordinate = jest
    .fn()
    .mockResolvedValue({ features: [station] });

  layer.visible = true;
  layer.applyLayoutVisibility();
  expect(mbMap.setLayoutProperty.mock.calls).toEqual(
    ids.map((id) => [id, "visibility", "visible"]),
  );

  const { features } = await layer.getFeatureInfoAtCoordinate([0, 0]);
  expect(layer.get("isQueryable")).toBe(true);
  expect(layer.get("popupComponent")).toBe("PueRegionenPopup");
  expect(layer.mapboxLayer.getFeatureInfoAtCoordinate).toHaveBeenCalledWith(
    [0, 0],
    { layers: ["pue_regionen.stations"], validate: false },
  );
  layer.hover(features);
  layer.hover([]);
  expect(mbMap.setFeatureState.mock.calls).toEqual([
    [{ ...stationSource, id: 42 }, { hover: true }],
    [{ ...stationSource, id: 42 }, { hover: false }],
  ]);
});
