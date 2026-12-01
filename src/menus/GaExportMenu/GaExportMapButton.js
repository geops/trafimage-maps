import React, { useEffect, useState, useCallback } from "react";
import { useSelector } from "react-redux";
import { unByKey } from "ol/Observable";
import { DownloadIcon } from "../../img/sbbIcons";
import useTranslation from "../../utils/useTranslation";
import MapButton from "../../components/MapButton";
import GaExportMenu from "./GaExportMenu";
import useHasScreenSize from "../../utils/useHasScreenSize";

const useVisibleLayer = (layers) => {
  const [visible, setVisible] = useState(false);
  const getVisible = useCallback(() => {
    setVisible(layers.some((l) => l.get("visible")));
  }, [layers]);
  useEffect(() => {
    getVisible();
    const listeners = layers.map((l) => l.on("change:visible", getVisible));
    return () => unByKey(listeners);
  }, [layers, getVisible]);
  return visible;
};

function GaExportMapButton() {
  const isMobile = useHasScreenSize();
  const { t } = useTranslation();
  const [showMenu, setShowMenu] = useState(false);
  const layers = useSelector((state) => state.map.layers);
  const exportableLayers = layers.filter((layer) => layer.get("isExportable"));
  const showButton = useVisibleLayer(exportableLayers);

  if (isMobile || !showButton) {
    return null;
  }

  return (
    <>
      <MapButton
        onClick={() => setShowMenu(!showMenu)}
        style={{ padding: 10, color: "#444" }}
        title={t("Karte als PDF exportieren")}
      >
        <DownloadIcon />
      </MapButton>
      {showMenu && <GaExportMenu onClose={() => setShowMenu(false)} />}
    </>
  );
}

export default GaExportMapButton;
