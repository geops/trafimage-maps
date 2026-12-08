import React from "react";
import { act, render, screen } from "@testing-library/react";
import Collapsible from "./Collapsible";

describe("Collapsible", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test("doesn't render the children when initially collapsed, so they can't be focused.", () => {
    render(
      <Collapsible isCollapsed>
        <button type="button">child</button>
      </Collapsible>,
    );
    expect(screen.queryByText("child")).toBeNull();
  });

  test("removes the children at the end of the transition, even if re-rendered in between.", () => {
    const { rerender } = render(
      <Collapsible isCollapsed={false} transitionDuration={300}>
        <button type="button">child</button>
      </Collapsible>,
    );
    expect(screen.getByText("child")).toBeInTheDocument();

    rerender(
      <Collapsible isCollapsed transitionDuration={300}>
        <button type="button">child</button>
      </Collapsible>,
    );
    act(() => {
      jest.advanceTimersByTime(200);
    });
    rerender(
      <Collapsible isCollapsed transitionDuration={300}>
        <button type="button">child2</button>
      </Collapsible>,
    );
    expect(screen.getByText("child2")).toBeInTheDocument();
    act(() => {
      jest.advanceTimersByTime(100);
    });
    expect(screen.queryByText("child2")).toBeNull();

    rerender(
      <Collapsible isCollapsed={false} transitionDuration={300}>
        <button type="button">child2</button>
      </Collapsible>,
    );
    act(() => {
      jest.advanceTimersByTime(0);
    });
    expect(screen.getByText("child2")).toBeInTheDocument();
  });
});
