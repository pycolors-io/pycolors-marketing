import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { HomeProductJourney } from "../../components/marketing/home-product-journey";

let reducedMotion = false;
let journeyTop = 1000;
let stageHeight = 600;
let frame: FrameRequestCallback | undefined;
let resizeObserverCallback: ResizeObserverCallback | undefined;
let onPreferenceChange: (() => void) | undefined;
const disconnect = vi.fn();
const observe = vi.fn();
const removePreferenceListener = vi.fn();
const originalScroll = Object.getOwnPropertyDescriptor(
  HTMLElement.prototype,
  "scrollTo",
);
const scrollTo = vi.fn(function (this: HTMLElement, options: ScrollToOptions) {
  this.scrollLeft = Math.max(
    0,
    Math.min(options.left ?? 0, this.scrollWidth - this.clientWidth),
  );
  fireEvent.scroll(this);
});

beforeEach(() => {
  reducedMotion = false;
  journeyTop = 1000;
  stageHeight = 600;
  frame = undefined;
  resizeObserverCallback = undefined;
  onPreferenceChange = undefined;
  vi.stubGlobal("innerWidth", 800);
  vi.stubGlobal("innerHeight", 900);
  vi.stubGlobal("scrollY", 0);
  vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
    frame = callback;
    return 1;
  });
  vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {
    frame = undefined;
  });
  disconnect.mockClear();
  observe.mockClear();
  removePreferenceListener.mockClear();
  scrollTo.mockClear();
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  Object.defineProperty(HTMLElement.prototype, "scrollTo", {
    configurable: true,
    value: scrollTo,
  });
  const preference = window.matchMedia("");
  vi.spyOn(window, "matchMedia").mockReturnValue({
    ...preference,
    get matches() {
      return reducedMotion;
    },
    addEventListener: vi.fn((_, listener) => {
      onPreferenceChange = listener as () => void;
    }),
    removeEventListener: removePreferenceListener,
  });
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: ResizeObserverCallback) {
        resizeObserverCallback = callback;
      }
      observe = observe;
      disconnect = disconnect;
    },
  );
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
    function (this: HTMLElement) {
      if (this.hasAttribute("data-home-product")) {
        const rail = this.closest('[role="group"]') as HTMLElement;
        const index = Array.from(
          rail.querySelectorAll("[data-home-product]"),
        ).indexOf(this);
        const inset =
          Number.parseFloat(window.getComputedStyle(rail).paddingInlineStart) ||
          0;
        return new DOMRect(
          100 + inset + index * 420 - rail.scrollLeft,
          0,
          400,
          600,
        );
      }
      return new DOMRect(
        100,
        this.className.includes("productJourneyTrack") ? journeyTop : 0,
        450,
        stageHeight,
      );
    },
  );
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  if (originalScroll)
    Object.defineProperty(HTMLElement.prototype, "scrollTo", originalScroll);
  else Reflect.deleteProperty(HTMLElement.prototype, "scrollTo");
});

function flush() {
  act(() => {
    const callback = frame;
    frame = undefined;
    callback?.(0);
  });
}
function renderJourney() {
  const result = render(
    <HomeProductJourney
      introduction={<h2>Products</h2>}
      footer={<p>One system.</p>}
      count={3}
    >
      <ol>
        {["Template", "UI", "Pro"].map((name) => (
          <li key={name} data-home-product>
            <a href="/starters">{name}</a>
          </li>
        ))}
      </ol>
    </HomeProductJourney>,
  );
  const rail = screen.getByRole("group", { name: "Explore the products" });
  Object.defineProperty(rail, "clientWidth", {
    configurable: true,
    value: 450,
  });
  Object.defineProperty(rail, "scrollWidth", {
    configurable: true,
    value: 1260,
  });
  fireEvent(window, new Event("resize"));
  flush();
  return {
    ...result,
    rail,
    stage: rail.parentElement!,
    journey: rail.parentElement!.parentElement!,
    next: screen.getByRole("button", { name: "Next product" }),
    previous: screen.getByRole("button", { name: "Previous product" }),
  };
}

describe("home product journey", () => {
  it("keeps all products and the story controls accessible", async () => {
    const { container, rail, next, previous } = renderJourney();
    expect(container.firstElementChild).toHaveAttribute("data-scroll-story");
    expect(rail).toHaveAttribute("tabindex", "0");
    expect(next).toHaveAttribute("aria-controls", rail.id);
    expect(previous).toHaveAttribute("aria-controls", rail.id);
    expect(
      Array.from(
        rail.querySelectorAll<HTMLElement>("[data-home-product]"),
        (card) => card.dataset.homeActive,
      ),
    ).toEqual(["true", "false", "false"]);
    expect(await axe(container)).toHaveNoViolations();
  });

  it("keeps links native and moves between products with buttons and keyboard", () => {
    const { rail } = renderJourney();
    expect(screen.getAllByRole("link")).toHaveLength(3);
    for (const link of screen.getAllByRole("link")) {
      expect(link).toHaveAttribute("href", "/starters");
    }
    expect(
      screen.getByRole("button", { name: "Previous product" }),
    ).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Next product" }));
    expect(scrollTo).toHaveBeenLastCalledWith({
      left: 420,
      behavior: "smooth",
    });
    fireEvent.click(screen.getByRole("button", { name: "Next product" }));
    expect(scrollTo).toHaveBeenLastCalledWith({
      left: 810,
      behavior: "smooth",
    });
    expect(screen.getByText("03 / 03")).toBeVisible();
    fireEvent(rail, new Event("scrollend"));
    flush();
    expect(screen.getByRole("button", { name: "Next product" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Previous product" }));
    expect(rail.scrollLeft).toBe(420);
    fireEvent.click(screen.getByRole("button", { name: "Previous product" }));
    expect(rail.scrollLeft).toBe(0);
    fireEvent.keyDown(rail, { key: "ArrowRight" });
    expect(rail.scrollLeft).toBe(420);
    fireEvent.keyDown(rail, { key: "ArrowLeft" });
    expect(rail.scrollLeft).toBe(0);
    fireEvent.keyDown(rail, { key: "End" });
    expect(scrollTo).toHaveBeenLastCalledWith({
      left: 810,
      behavior: "smooth",
    });
    expect(screen.getByRole("button", { name: "Next product" })).toBeDisabled();
    fireEvent.keyDown(rail, { key: "Home" });
    expect(rail.scrollLeft).toBe(0);
    scrollTo.mockClear();
    for (const modifier of ["altKey", "ctrlKey", "metaKey"]) {
      fireEvent.keyDown(rail, { key: "End", [modifier]: true });
    }
    const vertical = new KeyboardEvent("keydown", {
      key: "ArrowDown",
      bubbles: true,
      cancelable: true,
    });
    fireEvent(rail, vertical);
    expect(vertical.defaultPrevented).toBe(false);
    fireEvent.keyDown(screen.getByRole("link", { name: "Template" }), {
      key: "ArrowRight",
    });
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it("leaves vertical wheel scrolling to the page at every position in the rail", () => {
    const { rail } = renderJourney();
    for (const left of [0, 420, 810]) {
      rail.scrollLeft = left;
      fireEvent.scroll(rail);
      for (const deltaMode of [0, 1, 2]) {
        for (const deltaY of [-420, 420]) {
          expect(
            fireEvent.wheel(rail, { deltaY, deltaMode, cancelable: true }),
          ).toBe(true);
          expect(rail.scrollLeft).toBe(left);
        }
      }
    }
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it("leaves native trackpad, shifted wheel and browser zoom gestures untouched", () => {
    const { rail } = renderJourney();
    for (const gesture of [
      { deltaX: 300, deltaY: 10 },
      { deltaY: 300, shiftKey: true },
      { deltaY: 300, ctrlKey: true },
    ]) {
      expect(fireEvent.wheel(rail, { ...gesture, cancelable: true })).toBe(
        true,
      );
      expect(rail.scrollLeft).toBe(0);
    }
    rail.scrollLeft = 420;
    fireEvent.scroll(rail);
    flush();
    expect(screen.getByText("02 / 03")).toBeVisible();
    fireEvent.scroll(window);
    expect(rail.scrollLeft).toBe(420);
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it("uses instant navigation for reduced motion and measures resized rails", () => {
    const { rail } = renderJourney();
    reducedMotion = true;
    fireEvent.click(screen.getByRole("button", { name: "Next product" }));
    expect(scrollTo).toHaveBeenLastCalledWith({
      left: 420,
      behavior: "instant",
    });
    Object.defineProperty(rail, "clientWidth", {
      configurable: true,
      value: 840,
    });
    expect(observe).toHaveBeenCalledWith(rail);
    act(() => resizeObserverCallback?.([], {} as ResizeObserver));
    flush();
    expect(screen.getByRole("button", { name: "Next product" })).toBeDisabled();
  });

  it("maps desktop page progress to horizontal movement in both directions", () => {
    vi.stubGlobal("innerWidth", 1440);
    const { rail, journey, next } = renderJourney();
    expect(journey).toHaveAttribute("data-scroll-linked", "true");
    expect(journey.style.height).toBe("1725px");
    expect(rail.style.getPropertyValue("--journey-viewport-width")).toBe(
      "1440px",
    );
    journeyTop = -562.5;
    fireEvent.scroll(window);
    flush();
    expect(rail.scrollLeft).toBeCloseTo(405);
    expect(journey.style.getPropertyValue("--journey-progress")).toBe("0.5");
    expect(rail.querySelectorAll('[data-home-active="true"]')).toHaveLength(1);
    expect(rail.querySelector('[data-home-active="true"] a')).toHaveTextContent(
      "UI",
    );
    expect(screen.getByText("02 / 03")).toBeVisible();
    journeyTop = -281.25;
    fireEvent.scroll(window);
    flush();
    expect(rail.scrollLeft).toBeCloseTo(202.5);
    journeyTop = -1400;
    fireEvent.scroll(window);
    flush();
    expect(rail.scrollLeft).toBe(810);
    expect(journey.style.getPropertyValue("--journey-progress")).toBe("1");
    expect(next).toBeDisabled();
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it("synchronizes desktop controls and native horizontal gestures with page progress", () => {
    vi.stubGlobal("innerWidth", 1440);
    const { rail, next } = renderJourney();
    fireEvent.click(next);
    expect(window.scrollTo).toHaveBeenLastCalledWith({
      top: 1000 + (420 / 810) * 1125,
      behavior: "smooth",
    });
    expect(scrollTo).not.toHaveBeenCalled();
    fireEvent(window, new Event("scrollend"));
    journeyTop = -562.5;
    fireEvent.scroll(window);
    flush();
    fireEvent.wheel(rail, { deltaX: 95, cancelable: true });
    rail.scrollLeft = 500;
    fireEvent.scroll(rail);
    expect(window.scrollTo).toHaveBeenLastCalledWith({
      top: -562.5 + (500 / 810) * 1125,
      behavior: "instant",
    });
    fireEvent.keyDown(rail, { key: "End" });
    expect(window.scrollTo).toHaveBeenLastCalledWith({
      top: -562.5 + 1125,
      behavior: "smooth",
    });
  });

  it("keeps vertical wheel, browser zoom and focused product links untouched on desktop", () => {
    vi.stubGlobal("innerWidth", 1440);
    const { rail } = renderJourney();
    journeyTop = -562.5;
    fireEvent.scroll(window);
    flush();
    expect(fireEvent.wheel(rail, { deltaY: 300, cancelable: true })).toBe(true);
    expect(
      fireEvent.wheel(rail, { deltaY: 300, ctrlKey: true, cancelable: true }),
    ).toBe(true);
    const link = screen.getByRole("link", { name: "UI" });
    act(() => link.focus());
    expect(link).toHaveFocus();
    expect(rail.scrollLeft).toBe(405);
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it("releases the pin for reduced motion, short viewports and expanded content", () => {
    vi.stubGlobal("innerWidth", 1440);
    const { rail, stage, journey, next } = renderJourney();
    expect(observe).toHaveBeenCalledWith(stage);
    reducedMotion = true;
    act(() => onPreferenceChange?.());
    flush();
    expect(journey).not.toHaveAttribute("data-scroll-linked");
    expect(journey.style.height).toBe("");
    expect(journey.style.getPropertyValue("--journey-progress")).toBe("");
    fireEvent.click(next);
    expect(scrollTo).toHaveBeenLastCalledWith({
      left: 420,
      behavior: "instant",
    });
    reducedMotion = false;
    stageHeight = 1000;
    fireEvent.resize(window);
    flush();
    expect(journey).not.toHaveAttribute("data-scroll-linked");
    stageHeight = 600;
    fireEvent.resize(window);
    flush();
    expect(journey).toHaveAttribute("data-scroll-linked");
    journeyTop = -562.5;
    fireEvent.scroll(window);
    flush();
    stageHeight = 1200;
    act(() => resizeObserverCallback?.([], {} as ResizeObserver));
    flush();
    expect(journey).not.toHaveAttribute("data-scroll-linked");
    expect(window.scrollTo).toHaveBeenLastCalledWith({
      top: -562.5,
      behavior: "instant",
    });
    expect(rail.scrollLeft).toBe(405);
  });

  it("requires room for the sticky offset and overflowing cards", () => {
    vi.stubGlobal("innerWidth", 1440);
    const { rail, stage, journey } = renderJourney();
    stage.style.top = "64px";
    vi.stubGlobal("innerHeight", 680);
    fireEvent.resize(window);
    flush();
    expect(journey).not.toHaveAttribute("data-scroll-linked");
    vi.stubGlobal("innerHeight", 900);
    Object.defineProperty(rail, "scrollWidth", {
      configurable: true,
      value: 450,
    });
    fireEvent.resize(window);
    flush();
    expect(journey).not.toHaveAttribute("data-scroll-linked");
  });

  it("only adds a keyboard stop while the product list scrolls horizontally", () => {
    vi.stubGlobal("innerWidth", 1440);
    const { rail, journey } = renderJourney();
    journeyTop = -500;
    expect(journey).toHaveAttribute("data-scroll-linked");
    Object.defineProperty(rail, "scrollWidth", {
      configurable: true,
      value: rail.clientWidth,
    });
    act(() => resizeObserverCallback?.([], {} as ResizeObserver));
    flush();
    expect(rail).not.toHaveAttribute("tabindex");
    expect(journey).not.toHaveAttribute("data-scroll-linked");
    expect(fireEvent.keyDown(rail, { key: "Home" })).toBe(true);
    expect(scrollTo).not.toHaveBeenCalled();
    expect(window.scrollTo).not.toHaveBeenCalled();
    expect(screen.getAllByRole("link")).toHaveLength(3);

    Object.defineProperty(rail, "scrollWidth", {
      configurable: true,
      value: 1260,
    });
    act(() => resizeObserverCallback?.([], {} as ResizeObserver));
    flush();
    expect(rail).toHaveAttribute("tabindex", "0");
    expect(fireEvent.keyDown(rail, { key: "ArrowRight" })).toBe(false);
    expect(window.scrollTo).toHaveBeenCalled();
  });

  it("aligns navigation with the rail inset and allows interrupting a pending destination", () => {
    const { rail, next } = renderJourney();
    rail.style.paddingInlineStart = "120px";
    fireEvent.click(next);
    expect(scrollTo).toHaveBeenLastCalledWith({
      left: 420,
      behavior: "smooth",
    });
    fireEvent.click(next);
    fireEvent.pointerDown(rail);
    rail.scrollLeft = 420;
    fireEvent.scroll(rail);
    flush();
    expect(screen.getByText("02 / 03")).toBeVisible();
  });

  it("settles a reached destination without requiring browser scrollend support", () => {
    const { rail, next } = renderJourney();
    fireEvent.click(next);
    flush();
    expect(screen.getByText("02 / 03")).toBeVisible();
    rail.scrollLeft = 0;
    fireEvent.scroll(rail);
    flush();
    expect(screen.getByText("01 / 03")).toBeVisible();
    expect(rail.querySelector('[data-home-active="true"] a')).toHaveTextContent(
      "Template",
    );
  });

  it("disconnects observation and cancels pending measurements on unmount", () => {
    vi.stubGlobal("innerWidth", 1440);
    const { rail, journey, unmount } = renderJourney();
    const remove = vi.spyOn(rail, "removeEventListener");
    const removeWindow = vi.spyOn(window, "removeEventListener");
    fireEvent.resize(window);
    expect(frame).toBeDefined();
    unmount();
    expect(disconnect).toHaveBeenCalledOnce();
    expect(window.cancelAnimationFrame).toHaveBeenCalled();
    expect(frame).toBeUndefined();
    expect(remove).toHaveBeenCalledWith("scroll", expect.any(Function));
    expect(remove).toHaveBeenCalledWith("scrollend", expect.any(Function));
    for (const event of [
      "scroll",
      "scrollend",
      "wheel",
      "pointerdown",
      "resize",
    ]) {
      expect(removeWindow).toHaveBeenCalledWith(event, expect.any(Function));
    }
    expect(removePreferenceListener).toHaveBeenCalledWith(
      "change",
      expect.any(Function),
    );
    expect(journey).not.toHaveAttribute("data-scroll-linked");
    expect(journey.style.height).toBe("");
    expect(journey.style.getPropertyValue("--journey-progress")).toBe("");
    expect(rail.style.getPropertyValue("--journey-viewport-width")).toBe("");
    expect(rail.querySelector("[data-home-active]")).toBeNull();
    expect(fireEvent.wheel(rail, { deltaY: 420, cancelable: true })).toBe(true);
    expect(rail.scrollLeft).toBe(0);
  });

  it("remeasures a native rail on resize without ResizeObserver", () => {
    vi.stubGlobal("ResizeObserver", undefined);
    const { rail } = renderJourney();
    rail.scrollLeft = 420;
    fireEvent.resize(window);
    flush();
    expect(screen.getByText("02 / 03")).toBeVisible();
  });
});
