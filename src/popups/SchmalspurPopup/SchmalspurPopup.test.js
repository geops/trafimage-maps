import React from "react";
import { Provider } from "react-redux";
import { render, screen } from "@testing-library/react";
import { Feature } from "ol";
import { MapboxLayer } from "mobility-toolbox-js/ol";
import SchmalspurPopup from ".";
import SchmalspurLayer from "../../layers/SchmalspurLayer";

describe("SchmalspurPopup", () => {
  let store;

  beforeEach(() => {
    store = global.mockStore({
      map: {},
      app: { i18n: global.i18n },
    });
  });

  test("displays info", () => {
    global.i18n.addResourceBundle("de", "translation", {
      "zur Webseite von": "zur Webseite von {{operator}}",
    });
    const layer = new SchmalspurLayer({
      mapboxLayer: new MapboxLayer({ url: "https://foo" }),
    });
    layer.tuInfos = {
      50: {
        long_name: "long_name",
        name: "foo",
        url_de: "https://foo.de",
      },
    };
    render(
      <Provider store={store}>
        <SchmalspurPopup
          feature={
            new Feature({
              isb_tu_nummer: "50",
              mail: "mail",
              phone: "phone",
            })
          }
          layer={layer}
        />
      </Provider>,
    );
    expect(screen.getByText("long_name")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Phone" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Mail" })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "zur Webseite von foo" }),
    ).toHaveAttribute("href", "https://foo.de");
    expect(screen.getByRole("link", { name: "phone" })).toHaveAttribute(
      "href",
      "tel:phone",
    );
    expect(screen.getByRole("link", { name: "mail" })).toHaveAttribute(
      "href",
      "mailto:mail",
    );
  });
});
