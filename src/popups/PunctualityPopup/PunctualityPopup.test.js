import { render, screen } from "@testing-library/react";
import Feature from "ol/Feature";
import React from "react";
import { Provider } from "react-redux";
import TralisLayer from "../../layers/TralisLayer";
import PunctualityPopup from "./PunctualityPopup";

test("uses the vehicle type's default text color for the route icon", () => {
  const layer = new TralisLayer({
    api: {
      subscribeStopSequence: (_trainId, callback) =>
        callback({
          content: [{ shortName: "42", type: "Bus", stations: [] }],
        }),
      unsubscribeStopSequence: jest.fn(),
    },
  });
  const feature = new Feature({ train_id: "train-42" });
  const store = global.mockStore({ app: {} });

  render(
    <Provider store={store}>
      <PunctualityPopup feature={feature} layer={layer} />
    </Provider>,
  );

  expect(screen.getByText("42").style.color).toBe("rgb(255, 255, 255)");
});
