import React, { useEffect, useState, useMemo, useCallback } from "react";
import { useSelector, useDispatch, useStore } from "react-redux";
import PropTypes from "prop-types";
import { EventConsumer } from "@geops/create-react-web-component";
import BaseLayerSwitcher from "react-spatial/components/BaseLayerSwitcher";
import useTranslation from "../../utils/useTranslation";
import ResizeHandler from "../ResizeHandler";
import { setScreenDimensions } from "../../model/app/actions";
import MainDialog from "../MainDialog";
import Map from "../Map";
import Menu from "../Menu";
import FeatureMenu from "../FeatureMenu";
import TrackerMenu from "../../menus/TrackerMenu";
import ShareMenu from "../../menus/ShareMenu";
import DrawMenu from "../../menus/DrawMenu";
import ExportMenu from "../../menus/ExportMenu";
import Permalink from "../Permalink";
import Header from "../Header";
import Footer from "../Footer";
import MapControls from "../MapControls";
import Popup from "../Popup";
import Search from "../Search";
import TopicTelephoneInfos from "../TopicTelephoneInfos";
import TopicsMenu from "../TopicsMenu";
import Overlay from "../Overlay";
import { ChevronLeftIcon } from "../../img/sbbIcons";
import { trackEvent } from "../../utils/trackingUtils";
import { focusElement } from "../../utils/focus";

const defaultElements = {
  header: false,
  footer: false,
  menu: false,
  permalink: false,
  popup: false,
  mapControls: false,
  geolocationButton: false,
  baseLayerSwitcher: false,
  shareMenu: false,
  drawMenu: false,
  trackerMenu: false,
  featureMenu: false,
  exportMenu: false,
  search: false,
  overlay: false,
  menuToggler: false,
};

const propTypes = {
  /**
   * History object from react-router
   * @private
   */
  history: PropTypes.shape({
    push: PropTypes.func,
    replace: PropTypes.func,
  }),
};

function TopicElements({ history = null }) {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const activeTopic = useSelector((state) => state.app.activeTopic);
  const staticFilesUrl = useSelector((state) => state.app.staticFilesUrl);

  const loginUrl = useSelector((state) => state.app.loginUrl);
  const map = useSelector((state) => state.app.map);
  const store = useStore();
  const [tabFocus, setTabFocus] = useState(false);
  const [node, setNode] = useState(null);

  useEffect(() => {
    const unfocusTab = () => setTabFocus(false);
    const focusTab = (e) => e.which === 9 && setTabFocus(true);
    document.addEventListener("mousedown", unfocusTab);
    document.addEventListener("keydown", focusTab);
    return function cleanup() {
      document.removeEventListener("mousedown", unfocusTab);
      document.removeEventListener("keydown", focusTab);
    };
  });

  const elements = useMemo(() => {
    const disabled = new URL(window.location.href).searchParams.get("disabled");
    const elts = activeTopic?.elements || defaultElements;
    if (disabled) {
      disabled.split(",").forEach((element) => {
        // Backward compatibility
        if (element === "spyLayer") {
          elts.baseLayerSwitcher = false;
        }
        // Backward compatibility
        if (element === "header") {
          elts.search = false;
          elts.telephoneInfos = false;
        }
        elts[element] = false;
      });
    }

    return elts;
  }, [activeTopic]);

  const baseLayers = useMemo(() => {
    return (activeTopic?.layers || []).filter((layer) =>
      layer.get("isBaseLayer"),
    );
  }, [activeTopic]);

  // We define the images for the base layers using staticFilesUrl because they are too big to be encoded in base64.
  // so when using in the web component (see angular example) the app is able to get them.
  // Images are stored in the gitlab project.
  const baseLayerImages = useMemo(() => {
    const imgs = {};
    baseLayers.forEach((layer) => {
      imgs[layer.key] = `${staticFilesUrl}/img/baselayer/${layer.get(
        "previewImage",
      )}.jpg`;
    });
    return imgs;
  }, [baseLayers, staticFilesUrl]);

  const topicClassName = useMemo(() => {
    let classNamee = "";
    if (activeTopic?.key) {
      classNamee = activeTopic.key.toLowerCase().replaceAll(".", "-");
    }
    return classNamee;
  }, [activeTopic]);

  const className = useMemo(() => {
    const classNames = ["tm-trafimage-maps", topicClassName];

    if (elements.header) {
      classNames.push("header");
    }

    if (elements.menu) {
      classNames.push("menu");
    }

    if (elements.mapControls) {
      classNames.push("map-controls");
    }

    // The ResizeHandler adds the tm-w-* and tm-h-* classes directly to the
    // node, a new className (e.g. topic change) would remove them until the
    // next resize. Then the collapsed search would be visible for a moment
    // and steal the focus of the search toggle button (autoFocus of the
    // input), see SearchToggle. The values are read without subscribing to
    // them, re-rendering all the elements on resize causes a ResizeObserver
    // loop error.
    const { screenWidth, screenHeight } = store.getState().app;
    if (screenWidth) {
      classNames.push(`tm-w-${screenWidth}`);
    }

    if (screenHeight) {
      classNames.push(`tm-h-${screenHeight}`);
    }

    return classNames.join(" ");
  }, [topicClassName, elements, store]);

  const barrierFreeClassName = useMemo(() => {
    const classNames = ["tm-barrier-free"];

    if (!tabFocus) {
      classNames.push("tm-no-focus");
    }
    return classNames.join(" ");
  }, [tabFocus]);

  const onResize = useCallback(
    (entries, width, height) => {
      dispatch(setScreenDimensions({ width, height }));
    },
    [dispatch],
  );

  // Keyboard accessibility: Esc closes the base layer switcher (react-spatial
  // doesn't support it) and the focus goes back to its opener button.
  const closeBaseLayerSwitcherOnEscape = useCallback((evt) => {
    const switcher = evt.currentTarget.querySelector(
      ".rs-base-layer-switcher.rs-open",
    );
    if (evt.key !== "Escape" || !switcher) {
      return;
    }
    evt.preventDefault();
    switcher.querySelector(".rs-base-layer-switcher-close-btn")?.click();
    focusElement(switcher.querySelector(".rs-opener"));
  }, []);

  if (!activeTopic) {
    return null;
  }

  return (
    <div
      className={className}
      // Using useRef, it breaks the doc. ref.current is always null.
      ref={(elt) => {
        if (node !== elt) {
          setNode(elt);
        }
      }}
    >
      {node && (
        <ResizeHandler
          observe={node}
          forceUpdate={elements.header}
          onResize={onResize}
        />
      )}
      {/*
        Keyboard accessibility: the DOM order of the elements below defines
        the Tab order, so it follows the visual reading order:
        menu (top left) > search > header (login, language) > map >
        map controls > sidebar (overlay) > base layer switcher > footer.
        The stacking order is handled with z-index in the css, don't reorder
        these elements to fix a visual overlap. See docs/accessibility.md.
      */}
      <div className={barrierFreeClassName}>
        <Permalink history={history} readOnly={!elements.permalink} />
        <Menu>
          {elements.menu && (
            <TopicsMenu>
              {elements.exportMenu && <ExportMenu />}
              {elements.drawMenu && <DrawMenu />}
              {elements.shareMenu && <ShareMenu />}
            </TopicsMenu>
          )}
          {elements.featureMenu && <FeatureMenu />}
          {elements.trackerMenu && <TrackerMenu />}
          {activeTopic?.menu}
        </Menu>
        {elements.search && <Search />}
        {elements.header && <Header loginUrl={loginUrl} />}
        {elements.header && <TopicTelephoneInfos />}
        <EventConsumer>
          {(dispatcher) => (
            <Map
              map={map}
              maxZoom={activeTopic.maxZoom}
              dispatchHtmlEvent={dispatcher}
            />
          )}
        </EventConsumer>
        {elements.popup && <Popup />}
        {elements.mapControls && (
          <MapControls
            menuToggler={elements.menuToggler}
            geolocation={elements.geolocationButton}
            fitExtent={elements.fitExtent}
            floorSwitcher={elements.floorSwitcher}
          >
            {activeTopic.mapControls}
          </MapControls>
        )}
        {elements.overlay && <Overlay elements={elements} />}
        {elements.baseLayerSwitcher && (
          // The keydown events come from the buttons of the base layer switcher.
          // eslint-disable-next-line jsx-a11y/no-static-element-interactions
          <div onKeyDown={closeBaseLayerSwitcherOnEscape}>
            <BaseLayerSwitcher
              layers={baseLayers}
              titles={{
                button: t("Baselayerwechsel"),
                openSwitcher: t("Baselayer-Menu öffnen"),
                closeSwitcher: t("Baselayer-Menu schliessen"),
              }}
              layerImages={baseLayerImages}
              closeButtonImage={<ChevronLeftIcon />}
              t={t}
              onLayerButtonClick={(e, layer) => {
                if (layer) {
                  trackEvent(
                    {
                      eventType: "action",
                      componentName: "layer switch button",
                      label: t(layer.key),
                      location: t(activeTopic.name, { lng: "de" }),
                      variant: t(layer.name || layer.key, { lng: "de" }),
                    },
                    activeTopic,
                  );
                }
              }}
            />
          </div>
        )}
        {elements.footer && <Footer />}
        {activeTopic?.customElements}
        <MainDialog />
      </div>
    </div>
  );
}

TopicElements.propTypes = propTypes;

export default React.memo(TopicElements);
