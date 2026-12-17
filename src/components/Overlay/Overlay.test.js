import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { ThemeProvider } from "@mui/material";
import { Map } from "ol";
import Overlay from "./Overlay";
import theme from "../../themes/default";
import { SET_FEATURE_INFO } from "../../model/app/actions";

const featureInfo = [{ layer: { get: () => null }, features: [{}] }];

const getStore = (info) =>
  global.mockStore({
    app: {
      i18n: global.i18n,
      t: global.i18n.t,
      activeTopic: { key: "test" },
      featureInfo: info,
      map: new Map({}),
      screenWidth: "xl",
    },
  });

const renderOverlay = (store) => (
  <ThemeProvider theme={theme}>
    <Provider store={store}>
      <button type="button">outside</button>
      <Overlay elements={{}}>
        <button className="wkp-feature-information-title" type="button">
          title
        </button>
      </Overlay>
    </Provider>
  </ThemeProvider>
);

describe("Overlay", () => {
  let getClientRects;

  beforeEach(() => {
    // jsdom has no layout, so isFocusable() would always be false.
    getClientRects = jest
      .spyOn(HTMLElement.prototype, "getClientRects")
      .mockReturnValue([{}]);
  });

  afterEach(() => {
    getClientRects.mockRestore();
  });

  test("moves the focus into the sidebar, closes it with Esc and restores the focus.", () => {
    const { rerender } = render(renderOverlay(getStore()));
    const outside = screen.getByText("outside");
    outside.focus();

    const store = getStore(featureInfo);
    rerender(renderOverlay(store));
    const title = screen.getByText("title");
    expect(title).toHaveFocus();
    // Not modal: the rest of the app stays accessible.
    expect(outside.closest("[aria-hidden='true']")).toBeNull();

    fireEvent.keyDown(title, { key: "Escape" });
    expect(
      store.getActions().filter(({ type }) => type === SET_FEATURE_INFO),
    ).toEqual([{ type: SET_FEATURE_INFO, data: [] }]);

    rerender(renderOverlay(getStore([])));
    expect(screen.queryByText("title")).toBeNull();
    expect(outside).toHaveFocus();
  });
});
