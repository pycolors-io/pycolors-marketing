import * as React from "react";
import { renderToString } from "react-dom/server";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { MarketingScrollStory } from "@/components/marketing/marketing-scroll-story";

let reduced = false;
let trackTop = 1000;
let stageHeight = 500;
let frame: FrameRequestCallback | undefined;
let onPreferenceChange: (() => void) | undefined;
const disconnect = vi.fn();
const originalScroll = Object.getOwnPropertyDescriptor(
  HTMLElement.prototype,
  "scrollTo",
);
const originalUrl = window.location.href;
const scrollTo = vi.fn(function (this: HTMLElement, options: ScrollToOptions) {
  this.scrollLeft = options.left ?? 0;
  fireEvent.scroll(this);
});

const labels = {
  hint: "Explorer les sections",
  previous: "Section précédente",
  next: "Section suivante",
  gallery: "Galerie des composants",
};

function Fixture() {
  return (
    <>
      <MarketingScrollStory count={3} labels={labels}>
        {["Actions", "Forms", "Data"].map((name) => (
          <article
            id={`pattern-${name.toLowerCase()}`}
            key={name}
            tabIndex={-1}
            aria-label={name}
            data-scroll-story-item
          >
            <h3>{name}</h3>
            <a href={`/docs/ui/${name.toLowerCase()}`}>{name} docs</a>
          </article>
        ))}
      </MarketingScrollStory>
      <section id="other-section">
        <h2>Other section</h2>
      </section>
    </>
  );
}

beforeEach(() => {
  reduced = false;
  trackTop = 1000;
  stageHeight = 500;
  frame = undefined;
  onPreferenceChange = undefined;
  disconnect.mockClear();
  scrollTo.mockClear();
  window.history.replaceState(null, "", originalUrl);
  vi.stubGlobal("innerWidth", 1440);
  vi.stubGlobal("innerHeight", 900);
  vi.stubGlobal("scrollY", 0);
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
    frame = callback;
    return 1;
  });
  vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {
    frame = undefined;
  });
  const preference = window.matchMedia("");
  vi.spyOn(window, "matchMedia").mockReturnValue({
    ...preference,
    get matches() {
      return reduced;
    },
    addEventListener: vi.fn((_, listener) => {
      onPreferenceChange = listener as () => void;
    }),
    removeEventListener: vi.fn(),
  });
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe = vi.fn();
      disconnect = disconnect;
    },
  );
  vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(900);
  vi.spyOn(Element.prototype, "scrollWidth", "get").mockReturnValue(1740);
  Object.defineProperty(HTMLElement.prototype, "scrollTo", {
    configurable: true,
    value: scrollTo,
  });
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
    function (this: HTMLElement) {
      if (this.hasAttribute("data-scroll-story-item")) {
        const rail = this.closest('[role="group"]') as HTMLElement;
        const index = Array.from(
          rail.querySelectorAll("[data-scroll-story-item]"),
        ).indexOf(this);
        return new DOMRect(index * 420 - rail.scrollLeft, 0, 400, stageHeight);
      }
      return new DOMRect(
        0,
        this.hasAttribute("data-scroll-story-track") ? trackTop : 0,
        900,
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
  window.history.replaceState(null, "", originalUrl);
});

function flush() {
  act(() => {
    const callback = frame;
    frame = undefined;
    callback?.(0);
  });
}

describe("shared marketing scroll story", () => {
  it("keeps server-rendered links and caller-provided labels accessible", async () => {
    const html = renderToString(<Fixture />);
    expect(html).toContain("Galerie des composants");
    expect(html).toContain("/docs/ui/forms");
    const { container } = render(<Fixture />);
    expect(screen.getAllByRole("article")).toHaveLength(3);
    expect(screen.getAllByRole("link")).toHaveLength(3);
    const rail = screen.getByRole("group", { name: labels.gallery });
    expect(rail).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("button", { name: labels.next })).toHaveAttribute(
      "aria-controls",
      rail.id,
    );
    // Native scrolling does not generate a live announcement for each card.
    expect(container.querySelector("[aria-live]")).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("pins fitting desktop cards, preserves wheel gestures and exposes keyboard navigation", () => {
    const { container } = render(<Fixture />);
    const track = container.querySelector<HTMLElement>(
      "[data-scroll-story-track]",
    )!;
    const rail = screen.getByRole("group", { name: labels.gallery });
    expect(track).toHaveAttribute("data-scroll-linked", "true");
    expect(track).toHaveStyle({ height: "1625px" });
    trackTop = -562.5;
    fireEvent.scroll(window);
    flush();
    expect(rail.scrollLeft).toBe(420);
    expect(screen.getByText("02 / 03")).toBeVisible();
    expect(fireEvent.wheel(rail, { deltaY: 400, cancelable: true })).toBe(true);
    expect(window.scrollTo).not.toHaveBeenCalled();
    fireEvent.keyDown(rail, { key: "End" });
    expect(window.scrollTo).toHaveBeenLastCalledWith({
      top: -562.5 + 1125,
      behavior: "smooth",
    });
    expect(screen.getByRole("button", { name: labels.next })).toBeDisabled();
  });

  it("keeps focused card links aligned with page progress without changing focus", () => {
    render(<Fixture />);
    const link = screen.getByRole("link", { name: "Forms docs" });
    const matches = link.matches.bind(link);
    // jsdom does not track keyboard modality for the focus-visible pseudo-class.
    vi.spyOn(link, "matches").mockImplementation((selector) =>
      selector === ":focus-visible" ? true : matches(selector),
    );
    act(() => link.focus());
    expect(link).toHaveFocus();
    expect(window.scrollTo).toHaveBeenLastCalledWith({
      top: 1562.5,
      behavior: "instant",
    });
    expect(screen.getByText("02 / 03")).toBeVisible();
    expect(link).toHaveAttribute("href", "/docs/ui/forms");
  });

  it("keeps pointer-focused links in place so their native click can complete", () => {
    render(<Fixture />);
    const link = screen.getByRole("link", { name: "Forms docs" });
    const matches = link.matches.bind(link);
    vi.spyOn(link, "matches").mockImplementation((selector) =>
      selector === ":focus-visible" ? false : matches(selector),
    );
    fireEvent.pointerDown(link);
    act(() => link.focus());
    expect(link).toHaveFocus();
    expect(window.scrollTo).not.toHaveBeenCalled();
    expect(scrollTo).not.toHaveBeenCalled();
    expect(link).toHaveAttribute("href", "/docs/ui/forms");
  });

  it("aligns initial and changed pattern fragments while ignoring unrelated or malformed fragments", () => {
    window.history.replaceState(null, "", "#pattern-data");
    render(<Fixture />);
    expect(window.scrollTo).toHaveBeenLastCalledWith({
      top: 2125,
      behavior: "instant",
    });
    expect(screen.getByText("03 / 03")).toBeVisible();
    window.history.replaceState(null, "", "#pattern-forms");
    fireEvent(window, new Event("hashchange"));
    expect(window.scrollTo).toHaveBeenLastCalledWith({
      top: 1562.5,
      behavior: "instant",
    });
    vi.mocked(window.scrollTo).mockClear();
    for (const hash of ["#other-section", "#%E0%A4%A"]) {
      window.history.replaceState(null, "", hash);
      fireEvent(window, new Event("hashchange"));
    }
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it("releases the pin for mobile, expanded content and reduced motion, and cleans listeners", () => {
    const { container, unmount } = render(<Fixture />);
    const track = container.querySelector<HTMLElement>(
      "[data-scroll-story-track]",
    )!;
    const rail = screen.getByRole("group", { name: labels.gallery });
    vi.stubGlobal("innerWidth", 800);
    fireEvent.resize(window);
    flush();
    expect(track).not.toHaveAttribute("data-scroll-linked");
    expect(track.style.height).toBe("");
    fireEvent.click(screen.getByRole("button", { name: labels.next }));
    expect(scrollTo).toHaveBeenLastCalledWith({
      left: 420,
      behavior: "smooth",
    });
    vi.stubGlobal("innerWidth", 1440);
    stageHeight = 1000;
    fireEvent.resize(window);
    flush();
    expect(track).not.toHaveAttribute("data-scroll-linked");
    stageHeight = 500;
    reduced = true;
    act(() => onPreferenceChange?.());
    flush();
    fireEvent.keyDown(rail, { key: "Home" });
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 0, behavior: "instant" });
    const removeRail = vi.spyOn(rail, "removeEventListener");
    const removeWindow = vi.spyOn(window, "removeEventListener");
    unmount();
    expect(disconnect).toHaveBeenCalledOnce();
    expect(removeRail).toHaveBeenCalledWith("focusin", expect.any(Function));
    expect(removeWindow).toHaveBeenCalledWith(
      "hashchange",
      expect.any(Function),
    );
    expect(rail.querySelector("[data-scroll-story-active]")).toBeNull();
  });
});
