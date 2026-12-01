import React from "react";
import { render, screen } from "@testing-library/react";
import { CloseIcon, PenAddIcon, PenIcon, PhoneIcon } from "./sbbIcons";

test("keeps a decorative icon out of the button's accessible name", () => {
  render(
    <button type="button" aria-label="Schliessen">
      <CloseIcon alt="" />
    </button>,
  );

  const button = screen.getByRole("button", { name: "Schliessen" });
  const icon = button.querySelector("svg");
  expect(icon).toHaveAttribute("focusable", "false");
  expect(icon).toHaveAttribute("aria-hidden", "true");
});

test("exposes alternative text as an SVG name and forwards focusable", () => {
  render(<PhoneIcon alt="Phone" focusable />);

  const icon = screen.getByRole("img", { name: "Phone" });
  expect(icon).toHaveAttribute("focusable", "true");
  expect(icon).not.toHaveAttribute("alt");
});

test("the add icon uses the same full-size SBB pen with a plus badge", () => {
  render(
    <>
      <PenIcon alt="Stift" />
      <PenAddIcon alt="Stift mit Plus" />
    </>,
  );

  const pen = screen.getByRole("img", { name: "Stift" });
  const [base, badge] = screen.getByRole("img", {
    name: "Stift mit Plus",
  }).children;
  expect(base).toHaveTextContent(pen.textContent);
  expect(base).toHaveAttribute("width", "24");
  expect(base).toHaveAttribute("height", "24");
  expect(badge).toHaveTextContent("plus-small.svg");
});
