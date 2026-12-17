import React from "react";
import { render, fireEvent } from "@testing-library/react";
import { Provider } from "react-redux";
import { Map, View } from "ol";
import { ThemeProvider } from "@mui/material";
import { MatomoProvider } from "@jonkoops/matomo-tracker-react";
import theme from "../../themes/default";
import Share from ".";
import { getNetzkarteLayers } from "../../config/ch.sbb.netzkarte";

describe("Share", () => {
  let store;
  let mapElement;
  delete global.window.location;
  global.window = Object.create(window);
  global.window.location = { hostname: "wkp-dev.foo" };

  beforeEach(() => {
    mapElement = document.createElement("div");
    mapElement.tabIndex = 1;
    mapElement.tabindex = 1;
    document.body.appendChild(mapElement);
    store = global.mockStore({
      map: {
        layers: getNetzkarteLayers(),
      },
      app: {
        i18n: global.i18n,
        t: global.i18n.t,
        map: new Map({ target: mapElement, view: new View({}) }),
        activeTopic: {
          key: "test",
        },
        language: "de",
        appBaseUrl: "https://maps.trafimage.ch",
      },
    });
  });

  afterEach(() => {
    document.body.removeChild(mapElement);
  });

  test("should show only the permalink, PNG export and mail in that order", () => {
    const { container } = render(
      <MatomoProvider value={{}}>
        <ThemeProvider theme={theme}>
          <Provider store={store}>
            <Share />
          </Provider>
        </ThemeProvider>
      </MatomoProvider>,
    );
    expect(
      Array.from(container.querySelectorAll("button, a"), (item) => item.title),
    ).toEqual([
      global.i18n.t("Permalink generieren"),
      global.i18n.t("Karte als Bild speichern"),
      global.i18n.t("Per Email versenden"),
    ]);
  });

  test("shares the current drawing by email without its edit ID", () => {
    const state = store.getState();
    const drawStore = global.mockStore({
      ...state,
      app: {
        ...state.app,
        drawIds: { admin_id: "edit", file_id: "view" },
      },
    });
    const mailBody = (link) => new URL(link.href).searchParams.get("body");

    window.location.href = "https://wkp-dev.foo/?draw.id=edit&z=8";
    try {
      const { getByTestId } = render(
        <MatomoProvider value={{ trackEvent: jest.fn() }}>
          <ThemeProvider theme={theme}>
            <Provider store={drawStore}>
              <Share />
            </Provider>
          </ThemeProvider>
        </MatomoProvider>,
      );
      const link = getByTestId("wkp-share-per-email-versenden");
      expect(mailBody(link)).toBe("https://wkp-dev.foo/?draw.id=view&z=8");

      window.location.href = "https://wkp-dev.foo/?draw.id=edit&z=9";
      link.addEventListener("click", (event) => event.preventDefault());
      fireEvent.click(link);
      expect(mailBody(link)).toBe("https://wkp-dev.foo/?draw.id=view&z=9");
    } finally {
      delete window.location.href;
    }
  });

  describe("should send track event on click", () => {
    let matomo;
    let container;

    beforeEach(() => {
      matomo = {
        pushInstruction: jest.fn(),
        trackPageView: jest.fn(),
        trackEvent: jest.fn(),
      };
      const wrapper = render(
        <MatomoProvider value={matomo}>
          <ThemeProvider theme={theme}>
            <Provider store={store}>
              <Share />
            </Provider>
          </ThemeProvider>
        </MatomoProvider>,
      );
      container = wrapper.container;
      window.digitalDataLayer = [];
    });

    test("on permalink button", () => {
      fireEvent.click(container.querySelector(".wkp-permalink-bt button"));
      expect(matomo.trackEvent).toBeCalledWith({
        action: "clickSharePermalink",
        category: "test",
      });
      expect(window.digitalDataLayer[0].event.eventInfo.variant).toMatch(
        /Permalink generieren/i,
      );
    });

    test("on mail button", () => {
      fireEvent.click(container.querySelector(".ta-mail-icon"));
      expect(matomo.trackEvent).toBeCalledWith({
        action: "clickShareMail",
        category: "test",
      });
      expect(window.digitalDataLayer[0].event.eventInfo.variant).toMatch(
        /Per Email versenden/i,
      );
    });

    test("on download button", () => {
      fireEvent.click(container.querySelector(".rs-canvas-save-button"));
      expect(matomo.trackEvent).toBeCalledWith({
        action: "clickShareDownload",
        category: "test",
      });
      expect(window.digitalDataLayer[0].event.eventInfo.variant).toMatch(
        /PNG export/i,
      );
    });
  });
});
