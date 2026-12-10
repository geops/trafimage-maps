import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { ThemeProvider } from "@mui/material";
import SearchToggle from "./SearchToggle";
import theme from "../../themes/default";
import { SET_SEARCH_OPEN } from "../../model/app/actions";

const getStore = (searchOpen) =>
  global.mockStore({
    app: {
      i18n: global.i18n,
      t: global.i18n.t,
      searchOpen,
      searchInfoOpen: false,
    },
  });

const renderToggle = (store) => (
  <ThemeProvider theme={theme}>
    <Provider store={store}>
      <SearchToggle>
        <input aria-label="search" />
      </SearchToggle>
    </Provider>
  </ThemeProvider>
);

describe("SearchToggle", () => {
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

  test("focuses the input when the search opens and the toggle button when it closes.", () => {
    const { rerender } = render(renderToggle(getStore(false)));
    const toggleButton = screen.getByRole("button", { name: "Suchen" });
    toggleButton.focus();

    rerender(renderToggle(getStore(true)));
    expect(screen.getByLabelText("search")).toHaveFocus();

    rerender(renderToggle(getStore(false)));
    expect(screen.getByRole("button", { name: "Suchen" })).toHaveFocus();
  });

  test("closes the search with Esc, unless a child has handled the event.", () => {
    const store = getStore(true);
    render(renderToggle(store));
    const input = screen.getByLabelText("search");

    input.addEventListener("keydown", (evt) => evt.preventDefault(), {
      once: true,
    });
    fireEvent.keyDown(input, { key: "Escape" });
    expect(store.getActions()).toEqual([]);

    fireEvent.keyDown(input, { key: "Escape" });
    expect(store.getActions()).toEqual([
      { type: SET_SEARCH_OPEN, data: false },
    ]);
  });
});
