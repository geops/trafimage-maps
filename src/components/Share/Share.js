import React from "react";
import { useMatomo } from "@jonkoops/matomo-tracker-react";
import { useSelector } from "react-redux";
import { TiImage } from "react-icons/ti";
import { FaEnvelope } from "react-icons/fa";
import CanvasSaveButton from "react-spatial/components/CanvasSaveButton";
import { IconButton } from "@mui/material";
import useTranslation from "../../utils/useTranslation";
import SharePermalinkButton from "../SharePermalinkButton";
import {
  TRACK_SHARE_DL_ACTION,
  TRACK_SHARE_MAIL_ACTION,
  TRACK_SHARE_PERMALINK_ACTION,
} from "../../utils/constants";
import { generateExtraData } from "../../utils/exportUtils";
import { trackEvent } from "../../utils/trackingUtils";
import getSharePermalink from "../../utils/getSharePermalink";

const getMailHref = (drawIds) =>
  `mailto:?body=${encodeURIComponent(
    getSharePermalink(window.location.href, drawIds),
  )}`;

function handleTracking(
  topic,
  matomoCategory,
  matomoTrackFunc,
  title,
  t,
  action = "action",
  variant,
  value,
) {
  matomoTrackFunc({
    category: topic?.key,
    action: matomoCategory,
  });
  trackEvent(
    {
      eventType: action,
      componentName: "share button",
      label: t(title),
      location: t(topic?.name, { lng: "de" }),
      variant: variant || t(title, { lng: "de" }),
      value,
    },
    topic,
  );
}

function Share() {
  const map = useSelector((state) => state.app.map);
  const layers = useSelector((state) => state.map.layers);
  const activeTopic = useSelector((state) => state.app.activeTopic);
  const drawIds = useSelector((state) => state.app.drawIds);
  const { t } = useTranslation();
  const { trackEvent: trackMatomoEvent } = useMatomo();

  return (
    <div className="wkp-share">
      <SharePermalinkButton
        buttonProps={{
          onClick: () => {
            handleTracking(
              activeTopic,
              TRACK_SHARE_PERMALINK_ACTION,
              trackMatomoEvent,
              "Permalink generieren",
              t,
            );
          },
        }}
      />
      <CanvasSaveButton
        map={map}
        extraData={generateExtraData(layers)}
        onSaveStart={(mapp) => {
          handleTracking(
            activeTopic,
            TRACK_SHARE_DL_ACTION,
            trackMatomoEvent,
            "Karte als Bild speichern",
            t,
            "download",
            "PNG export",
            `${window.document.title.replace(/ /g, "_").toLowerCase()}.png`,
          );
          return Promise.resolve(mapp);
        }}
      >
        <IconButton
          className="rs-canvas-save-button"
          title={t("Karte als Bild speichern")}
          size="large"
        >
          <TiImage focusable={false} />
        </IconButton>
      </CanvasSaveButton>
      <IconButton
        className="ta-mail-icon"
        href={getMailHref(drawIds)}
        title={t("Per Email versenden")}
        target="_blank"
        tabIndex={0}
        onClick={({ currentTarget }) => {
          currentTarget.setAttribute("href", getMailHref(drawIds));
          handleTracking(
            activeTopic,
            TRACK_SHARE_MAIL_ACTION,
            trackMatomoEvent,
            "Per Email versenden",
            t,
          );
        }}
        data-testid="wkp-share-per-email-versenden"
      >
        <FaEnvelope focusable={false} style={{ fontSize: 23 }} />
      </IconButton>
    </div>
  );
}

export default React.memo(Share);
