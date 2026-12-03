import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import Feature from "ol/Feature";
import { Layer } from "mobility-toolbox-js/ol";
import { Divider, Stack, Typography } from "@mui/material";
import { PUE_REGIONEN_LAYER_NAME } from "../utils/constants";

const groups = [
  [
    "pue_bahnhof",
    "pue_puenktlichkeit",
    "pue_region",
    "pue_isb",
    "pue_bezugszeitraum",
  ],
  ["pue_puenktlichkeit_rv", "pue_messungen_rv"],
  ["pue_puenktlichkeit_fv", "pue_messungen_fv"],
  ["pue_typ"],
];

// Promise of the "geops.pue_regionen.translations" metadata, keyed by TileJSON url.
const metadataTranslationsCache = {};

function useMetadataTranslations(layer) {
  // The source id matches the layer name, see the ch.sbb.pue_regionen style partial.
  const url = layer?.mapboxLayer?.mbMap?.getSource?.(
    PUE_REGIONEN_LAYER_NAME,
  )?.url;
  const [translations, setTranslations] = useState();

  useEffect(() => {
    if (!url) {
      return undefined;
    }
    metadataTranslationsCache[url] =
      metadataTranslationsCache[url] ||
      fetch(url)
        .then((response) => response.json())
        .then((tileJson) => tileJson?.["geops.pue_regionen.translations"] || {})
        .catch(() => {
          delete metadataTranslationsCache[url];
          return {};
        });

    let canceled = false;
    metadataTranslationsCache[url].then((data) => {
      if (!canceled) {
        setTranslations(data);
      }
    });
    return () => {
      canceled = true;
    };
  }, [url]);

  return translations;
}

function formatValue(value, field, language, t, translations) {
  if (["pue_region", "pue_isb", "pue_typ"].includes(field)) {
    return (
      translations?.[field]?.[value]?.[`text_${language}`] ||
      t(`ch.sbb.pue_regionen.${field}.${value}`, { defaultValue: value })
    );
  }

  if (field.startsWith("pue_messungen_")) {
    return new Intl.NumberFormat(language).format(value);
  }

  if (field.startsWith("pue_puenktlichkeit")) {
    const percent = /^(\d+(?:[,.](\d+))?)\s*%$/.exec(value);
    if (percent) {
      const [, number, decimals = ""] = percent;
      return new Intl.NumberFormat(language, {
        style: "percent",
        minimumFractionDigits: decimals.length,
      }).format(Number(number.replace(",", ".")) / 100);
    }
  }

  if (field === "pue_bezugszeitraum" && /^\d{4}-(0[1-9]|1[0-2])$/.test(value)) {
    return new Intl.DateTimeFormat(language, {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(`${value}-01T00:00:00Z`));
  }

  return value;
}

function PueRegionenPopup({ feature, layer, language = "de", t, descId }) {
  const translations = useMetadataTranslations(layer);

  return (
    <div id={descId} lang={language}>
      <Stack
        spacing={1}
        divider={<Divider />}
        sx={{ typography: "body1", overflowWrap: "anywhere" }}
      >
        {groups.map((fields) => {
          const rows = fields.flatMap((field) => {
            const rawValue = feature.get(field);
            const value =
              typeof rawValue === "string" ? rawValue.trim() : rawValue;
            if (value == null || value === "" || value === "-") {
              return [];
            }
            return [
              <div key={field}>
                <Typography component="dt" variant="h4">
                  {t(`ch.sbb.pue_regionen.${field}`)}
                </Typography>
                <Typography component="dd" variant="body1">
                  {formatValue(value, field, language, t, translations)}
                </Typography>
              </div>,
            ];
          });
          if (!rows.length) {
            return null;
          }

          return (
            <Stack key={fields[0]} component="dl" spacing={1} sx={{ m: 0 }}>
              {rows}
            </Stack>
          );
        })}
      </Stack>
    </div>
  );
}

PueRegionenPopup.propTypes = {
  feature: PropTypes.instanceOf(Feature).isRequired,
  layer: PropTypes.instanceOf(Layer),
  language: PropTypes.string,
  t: PropTypes.func.isRequired,
  descId: PropTypes.string,
};

export default PueRegionenPopup;
