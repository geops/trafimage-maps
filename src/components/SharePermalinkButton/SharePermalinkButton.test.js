import React from "react";
import { Provider } from "react-redux";

import { fireEvent, render, waitFor } from "@testing-library/react";
import { ThemeProvider } from "@mui/material";
import theme from "../../themes/default";
import SharePermalinkButton from ".";

describe("SharePermalinkButton", () => {
  let store;
  const originalUrl = window.location.href;

  afterEach(() => {
    window.history.replaceState(null, "", originalUrl);
  });

  test("should match snapshot.", async () => {
    store = global.mockStore({
      map: {},
      app: { i18n: global.i18n, drawIds: {} },
    });

    const component = render(
      <ThemeProvider theme={theme}>
        <Provider store={store}>
          <SharePermalinkButton />
        </Provider>
      </ThemeProvider>,
    );

    // Remove act warning in logs
    await waitFor(() => {
      return false;
    });
    expect(
      component.container.querySelectorAll(".wkp-permalink-bt").length,
    ).toBe(1);
    expect(component.container.querySelectorAll("button").length).toBe(1);
  });

  test.each([
    ["draw.id", { admin_id: "edit", file_id: "view" }],
    ["wkp.draw", { admin_id: "edit", file_id: "view" }],
    ["draw.id", { file_id: "view" }],
    ["draw.id", { admin_id: "edit" }],
  ])(
    "separates the share and edit links for %s (%j)",
    async (param, drawIds) => {
      window.history.replaceState(
        null,
        "",
        `/edit?${param}=${drawIds.admin_id || drawIds.file_id}&lang=de`,
      );
      const drawEditLink = "https://example.com/edit-link";
      store = global.mockStore({
        app: { i18n: global.i18n, drawIds, drawEditLink },
      });

      const { getByTitle, getAllByRole, queryByText } = render(
        <ThemeProvider theme={theme}>
          <Provider store={store}>
            <SharePermalinkButton />
          </Provider>
        </ThemeProvider>,
      );

      fireEvent.click(getByTitle("Permalink generieren"));

      const [shareInput, editInput] = getAllByRole("textbox");
      await waitFor(() => {
        expect(shareInput).not.toHaveValue("");
        if (drawIds.admin_id) {
          expect(editInput).toHaveValue(drawEditLink);
        }
      });
      const shareUrl = new URL(shareInput.value);
      expect(shareUrl.pathname).toBe("/edit");
      expect(shareUrl.searchParams.get("lang")).toBe("de");
      expect(shareUrl.searchParams.get(param)).toBe(drawIds.file_id || null);
      if (!drawIds.admin_id) {
        expect(queryByText("Link zum Editieren:")).not.toBeInTheDocument();
      }
    },
  );
});
