import React from "react";
import { render, screen } from "@testing-library/react";
import Feature from "ol/Feature";
import { getInfrastrukturLayers } from "../config/ch.sbb.infrastruktur";
import { loadI18n } from "../i18n";
import PueRegionenPopup from "./PueRegionenPopup";

const i18n = loadI18n();

const tileJsonUrl = "https://tiles.test/data/ch.sbb.pue_regionen.json";
const metadata = {
  "geops.pue_regionen.translations": {
    pue_isb: {
      SBB: { text_de: "SBB", text_en: "SBB", text_fr: "CFF", text_it: "FFS" },
    },
    pue_typ: {
      nur_SBB: {
        text_de: "Nur SBB-Züge berücksichtigt.",
        text_en: "Only SBB trains are taken into account.",
        text_fr: "Seuls les trains des CFF sont pris en compte.",
        text_it: "Solo i treni delle FFS.",
      },
    },
  },
};

beforeEach(() => {
  global.fetch = global.fetch?.mock
    ? global.fetch
    : jest.fn().mockResolvedValue({
        json: () => Promise.resolve(metadata),
      });
});

function renderPopup(language, properties) {
  const layer = getInfrastrukturLayers().find(
    ({ name }) => name === "ch.sbb.pue_regionen",
  );
  layer.mapboxLayer.mbMap = {
    getSource: (id) =>
      id === "ch.sbb.pue_regionen" ? { url: tileJsonUrl } : undefined,
  };
  return render(
    <PueRegionenPopup
      feature={new Feature(properties)}
      layer={layer}
      language={language}
      t={i18n.getFixedT(language)}
    />,
  );
}

test.each([
  ["de", "Bahnhof", "Region Ost", "SBB", "Juni 2026", "93,3"],
  ["fr", "Gare", "Région Est", "CFF", "juin 2026", "93,3"],
  ["it", "Stazione", "Regione Est", "FFS", "giugno 2026", "93,3"],
  ["en", "Station", "Eastern region", "SBB", "June 2026", "93.3"],
])(
  "localizes station details and translates the operator from tile metadata in %s",
  async (language, stationLabel, region, operator, period, percentage) => {
    renderPopup(language, {
      pue_bahnhof: "Zürich HB",
      pue_region: "ROT",
      pue_isb: "SBB",
      pue_puenktlichkeit: "93,3%",
      pue_bezugszeitraum: "2026-06",
    });

    // The operator translation is fetched once from the TileJSON metadata,
    // then served from the module-level cache.
    expect(await screen.findByText(operator)).toBeInTheDocument();
    expect(global.fetch.mock.calls).toEqual([[tileJsonUrl]]);
    [stationLabel, "Zürich HB", region, period].forEach((value) => {
      expect(screen.getByText(value)).toBeInTheDocument();
    });
    expect(
      screen.getByText(
        (value) => value.replace(/\s/g, "") === `${percentage}%`,
      ),
    ).toBeInTheDocument();
  },
);

test("shows station details before one separator and punctuality details after it", async () => {
  const { container } = renderPopup("de", {
    pue_bahnhof: "Zürich HB",
    pue_region: "ROT",
    pue_isb: "SBB",
    pue_bezugszeitraum: "2026-06",
    pue_puenktlichkeit: "93,3%",
    pue_puenktlichkeit_rv: "92,3%",
    pue_messungen_rv: 3780,
    pue_puenktlichkeit_fv: "97,2%",
    pue_messungen_fv: 140,
    pue_typ: "nur_SBB",
  });

  await screen.findByText("Nur SBB-Züge berücksichtigt.");
  expect(
    Array.from(container.querySelectorAll("dt, hr"), (element) =>
      element.matches("hr") ? "separator" : element.textContent,
    ),
  ).toEqual([
    "Bahnhof",
    "Region",
    "Infrastrukturbetreiber",
    "separator",
    "Bezugszeitraum",
    "Pünktlichkeit",
    "Pünktlichkeit Regionalverkehr",
    "Anzahl Messungen Regionalverkehr",
    "Pünktlichkeit Fernverkehr",
    "Anzahl Messungen Fernverkehr",
    "Bemerkungen",
  ]);
});

test("omits unfilled fields and headings but retains zero measurements", async () => {
  renderPopup("en", {
    pue_region: "-",
    pue_isb: "BLS",
    pue_puenktlichkeit: "",
    pue_puenktlichkeit_rv: " ",
    pue_messungen_rv: 0,
    pue_puenktlichkeit_fv: null,
    pue_messungen_fv: 3780,
    pue_typ: "nur_SBB",
  });

  // The remarks translation is fetched from the TileJSON metadata.
  expect(
    await screen.findByText("Only SBB trains are taken into account."),
  ).toBeInTheDocument();
  [
    "Region",
    "Punctuality",
    "Regional traffic punctuality",
    "Long-distance traffic punctuality",
    "Reference period",
  ].forEach((label) => {
    expect(screen.queryByText(label)).not.toBeInTheDocument();
  });
  // BLS is missing from the metadata translations, the raw value is shown.
  expect(screen.getByText("BLS")).toBeInTheDocument();
  expect(screen.getByText("0")).toBeInTheDocument();
  expect(screen.getByText("3,780")).toBeInTheDocument();
});
