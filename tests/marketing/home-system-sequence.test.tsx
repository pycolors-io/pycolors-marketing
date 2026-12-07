import * as React from "react";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { HomeSystemSequence } from "@/components/marketing/home-system-sequence";
import { setSiteStyle } from "@/lib/use-site-style";
import { SITE_STYLE_STORAGE_KEY } from "@/lib/product-style";

const captures = {
  components: "UI library capture",
  blocks: "Public Block capture",
  application: "Starter Free capture",
};

const labels = {
  components: "UI components",
  blocks: "Reusable blocks",
  application: "Application starters",
  preview: "Illustrative composition",
};

let reducedMotion = false;
let trackTop = 1000;
let pinHeight = 500;
let nextFrame = 0;
let frames: Map<number, FrameRequestCallback>;
let resizeObserverCallback: ResizeObserverCallback | undefined;
const preferenceListeners = new Set<() => void>();
const observe = vi.fn();
const disconnect = vi.fn();
const addPreferenceListener = vi.fn((_event: string, callback: () => void) =>
  preferenceListeners.add(callback),
);
const removePreferenceListener = vi.fn((_event: string, callback: () => void) =>
  preferenceListeners.delete(callback),
);
const pinTop = 80;

beforeEach(() => {
  setSiteStyle("signature");
  reducedMotion = false;
  trackTop = 1000;
  pinHeight = 500;
  nextFrame = 0;
  frames = new Map();
  resizeObserverCallback = undefined;
  preferenceListeners.clear();
  observe.mockClear();
  disconnect.mockClear();
  addPreferenceListener.mockClear();
  removePreferenceListener.mockClear();
  vi.stubGlobal("innerWidth", 800);
  vi.stubGlobal("innerHeight", 900);
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
    const id = ++nextFrame;
    frames.set(id, callback);
    return id;
  });
  vi.spyOn(window, "cancelAnimationFrame").mockImplementation((id) => {
    frames.delete(id);
  });
  const preference = window.matchMedia("");
  vi.spyOn(window, "matchMedia").mockReturnValue({
    ...preference,
    get matches() {
      return reducedMotion;
    },
    addEventListener: addPreferenceListener,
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
  const computedStyle = window.getComputedStyle.bind(window);
  vi.spyOn(window, "getComputedStyle").mockImplementation((element, pseudo) => {
    const style = computedStyle(element, pseudo);
    if (element.hasAttribute("data-home-system-pin")) style.top = `${pinTop}px`;
    return style;
  });
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
    function (this: HTMLElement) {
      const isTrack = this.hasAttribute("data-home-system-track");
      return new DOMRect(
        0,
        isTrack ? trackTop : pinTop,
        1100,
        isTrack ? Number.parseFloat(this.style.height) || pinHeight : pinHeight,
      );
    },
  );
});

afterEach(() => {
  cleanup();
  delete document.documentElement.dataset.marketingStyle;
  delete document.documentElement.dataset.siteStyle;
  localStorage.removeItem(SITE_STYLE_STORAGE_KEY);
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function flush() {
  act(() => {
    const pending = [...frames.values()];
    frames.clear();
    for (const callback of pending) callback(0);
  });
}

function renderSequence() {
  const result = render(
    <HomeSystemSequence labels={labels} captures={captures} />,
  );
  const track = result.container.querySelector<HTMLElement>(
    "[data-home-system-track]",
  )!;
  const pin = result.container.querySelector<HTMLElement>(
    "[data-home-system-pin]",
  )!;
  const scene = result.container.querySelector<HTMLElement>("[data-stage]")!;
  flush();
  return { ...result, track, pin, scene };
}

function scrollToProgress(track: HTMLElement, progress: number) {
  const travel = Number.parseFloat(track.style.height) - pinHeight;
  expect(travel).toBeGreaterThan(0);
  trackTop = pinTop - progress * travel;
  fireEvent.scroll(window);
  flush();
}

function expectStage(
  scene: HTMLElement,
  stage: keyof Omit<typeof labels, "preview">,
) {
  expect(scene).toHaveAttribute("data-stage", stage);
  expect(screen.getByRole("button", { name: labels[stage] })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(screen.getAllByRole("button", { pressed: true })).toHaveLength(1);
}

describe("home system composition", () => {
  it("lets visitors compose each layer with labelled native controls", () => {
    const { container } = render(
      <HomeSystemSequence labels={labels} captures={captures} />,
    );
    const group = screen.getByRole("group", { name: labels.preview });
    const buttons = within(group).getAllByRole("button");
    expect(buttons).toHaveLength(3);
    expect(buttons[0]).toHaveAttribute("aria-pressed", "true");
    for (const [stage, label] of Object.entries(labels).slice(0, 3)) {
      const button = within(group).getByRole("button", { name: label });
      fireEvent.click(button);
      expect(button).toHaveAttribute("aria-pressed", "true");
      expect(
        buttons.filter(
          (control) => control.getAttribute("aria-pressed") === "true",
        ),
      ).toHaveLength(1);
      expect(container.querySelector("[data-stage]")).toHaveAttribute(
        "data-stage",
        stage,
      );
    }
    buttons[0]!.focus();
    expect(buttons[0]).toHaveFocus();
    expect(buttons[0]).toHaveAttribute("type", "button");
  });

  it("renders localized controls and the product captures on the server", () => {
    const html = renderToString(
      <HomeSystemSequence
        captures={captures}
        labels={{
          components: "Composants UI",
          blocks: "Blocs réutilisables",
          application: "Starters applicatifs",
          preview: "Composition des écrans",
        }}
      />,
    );
    expect(html).toContain("Composants UI");
    expect(html).toContain("Blocs réutilisables");
    expect(html).toContain("Starters applicatifs");
    expect(html).toContain("Composition des écrans");
    expect(html).toContain('data-stage="components"');
    expect(html).not.toContain("Illustrative composition");
    expect(html).not.toContain('data-scroll-linked="true"');
  });

  it("exposes only the selected product capture and keeps the preview outside the interaction tree", async () => {
    const { container } = render(
      <HomeSystemSequence labels={labels} captures={captures} />,
    );
    const illustration = container.querySelector("[data-stage]")!;
    expect(
      illustration.querySelector('[aria-hidden="false"]'),
    ).toHaveTextContent(captures.components);
    expect(
      illustration.querySelectorAll('[data-layer][aria-hidden="true"]'),
    ).toHaveLength(2);
    expect(
      illustration.querySelector(
        "button, a, input, select, textarea, [tabindex]",
      ),
    ).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole("button", { name: labels.application }));
    expect(await axe(container)).toHaveNoViolations();
  });

  it("composes and expands with native desktop page scrolling in both directions", () => {
    vi.stubGlobal("innerWidth", 1440);
    const { track, scene } = renderSequence();
    expect(track).toHaveAttribute("data-scroll-story");
    expect(track).toHaveAttribute("data-scroll-linked", "true");
    expect(scene).toHaveAttribute("data-scroll-driven", "true");
    expectStage(scene, "components");

    scrollToProgress(track, 0.5);
    expectStage(scene, "blocks");
    expect(
      Number(scene.style.getPropertyValue("--sequence-compose")),
    ).toBeCloseTo(1);
    expect(
      Number(scene.style.getPropertyValue("--sequence-expand")),
    ).toBeCloseTo(0);

    scrollToProgress(track, 1.2);
    expectStage(scene, "application");
    expect(Number(scene.style.getPropertyValue("--sequence-compose"))).toBe(1);
    expect(Number(scene.style.getPropertyValue("--sequence-expand"))).toBe(1);

    scrollToProgress(track, 0.6);
    expectStage(scene, "blocks");
    expect(
      Number(scene.style.getPropertyValue("--sequence-expand")),
    ).toBeCloseTo(0.2);
    scrollToProgress(track, -0.2);
    expectStage(scene, "components");
    expect(Number(scene.style.getPropertyValue("--sequence-compose"))).toBe(0);
    expect(Number(scene.style.getPropertyValue("--sequence-expand"))).toBe(0);
    expect(fireEvent.wheel(scene, { deltaY: 300, cancelable: true })).toBe(
      true,
    );
    expect(
      fireEvent.wheel(scene, { deltaY: 300, ctrlKey: true, cancelable: true }),
    ).toBe(true);
    expect(window.scrollTo).not.toHaveBeenCalled();
    expect(track.querySelector("[aria-live]")).toBeNull();
  });

  it("keeps a visitor's selected layer while the controls retain keyboard focus", () => {
    vi.stubGlobal("innerWidth", 1440);
    const { track, scene } = renderSequence();
    const application = screen.getByRole("button", {
      name: labels.application,
    });
    act(() => application.focus());
    fireEvent.click(application);
    expectStage(scene, "application");
    expect(scene).not.toHaveAttribute("data-scroll-driven");
    expect(Number(scene.style.getPropertyValue("--sequence-expand"))).toBe(1);

    scrollToProgress(track, 0.5);
    fireEvent.resize(window);
    flush();
    expect(application).toHaveFocus();
    expectStage(scene, "application");

    const outside = document.createElement("button");
    outside.textContent = "Continue reading";
    document.body.append(outside);
    act(() => outside.focus());
    flush();
    expectStage(scene, "blocks");
    expect(scene).toHaveAttribute("data-scroll-driven", "true");
    outside.remove();
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it("preserves a pointer selection during measurement until the next page scroll", () => {
    vi.stubGlobal("innerWidth", 1440);
    const { track, scene } = renderSequence();
    const application = screen.getByRole("button", {
      name: labels.application,
    });
    // A click does not focus a button in every browser or input modality.
    fireEvent.click(application);
    expect(application).not.toHaveFocus();
    act(() => resizeObserverCallback?.([], {} as ResizeObserver));
    flush();
    expectStage(scene, "application");
    expect(scene).not.toHaveAttribute("data-scroll-driven");
    scrollToProgress(track, 0.5);
    expectStage(scene, "blocks");
    expect(scene).toHaveAttribute("data-scroll-driven", "true");
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it.each([
    ["mobile", 800, 900, false],
    ["reduced motion", 1440, 900, true],
    ["a short desktop viewport", 1440, 590, false],
  ] as const)(
    "keeps every layer manually available on %s",
    (_name, width, height, reduced) => {
      vi.stubGlobal("innerWidth", width);
      vi.stubGlobal("innerHeight", height);
      reducedMotion = reduced;
      const { track, scene } = renderSequence();
      expect(track).not.toHaveAttribute("data-scroll-linked");
      expect(track.style.height).toBe("");
      expect(scene).not.toHaveAttribute("data-scroll-driven");
      fireEvent.click(screen.getByRole("button", { name: labels.blocks }));
      expectStage(scene, "blocks");
      trackTop = -1000;
      fireEvent.scroll(window);
      flush();
      expectStage(scene, "blocks");
      expect(window.scrollTo).not.toHaveBeenCalled();
    },
  );

  it("rechecks the pin when screen size, content height or motion preferences change", () => {
    const { track, pin, scene } = renderSequence();
    expect(track).not.toHaveAttribute("data-scroll-linked");
    vi.stubGlobal("innerWidth", 1440);
    fireEvent.resize(window);
    flush();
    expect(track).toHaveAttribute("data-scroll-linked", "true");
    expect(observe).toHaveBeenCalledWith(pin);
    expect(observe).toHaveBeenCalledWith(track);

    pinHeight = 850;
    act(() => resizeObserverCallback?.([], {} as ResizeObserver));
    flush();
    expect(track).not.toHaveAttribute("data-scroll-linked");
    expect(track.style.height).toBe("");
    pinHeight = 500;
    act(() => resizeObserverCallback?.([], {} as ResizeObserver));
    flush();
    expect(track).toHaveAttribute("data-scroll-linked", "true");

    reducedMotion = true;
    act(() => preferenceListeners.forEach((callback) => callback()));
    flush();
    expect(track).not.toHaveAttribute("data-scroll-linked");
    expect(scene).not.toHaveAttribute("data-scroll-driven");
    expect(track.style.height).toBe("");
    reducedMotion = false;
    act(() => preferenceListeners.forEach((callback) => callback()));
    flush();
    expect(track).toHaveAttribute("data-scroll-linked", "true");
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it("adapts desktop scrolling to style changes while preserving manual selection", () => {
    vi.stubGlobal("innerWidth", 1440);
    setSiteStyle("mono");
    const { track, scene } = renderSequence();
    expect(track).not.toHaveAttribute("data-scroll-linked");
    expect(track.style.height).toBe("");
    fireEvent.click(screen.getByRole("button", { name: labels.blocks }));
    fireEvent.scroll(window);
    flush();
    expectStage(scene, "blocks");
    expect(scene).not.toHaveAttribute("data-scroll-driven");
    act(() => setSiteStyle("horizon"));
    flush();
    expect(track).toHaveAttribute("data-scroll-linked", "true");
    expectStage(scene, "blocks");
    act(() => setSiteStyle("azur"));
    flush();
    expectStage(scene, "blocks");
    act(() => setSiteStyle("mono"));
    flush();
    expect(track).not.toHaveAttribute("data-scroll-linked");
    expect(track.style.height).toBe("");
    expectStage(scene, "blocks");
  });

  it("cancels pending work, disconnects observers and removes listeners and scroll styles", () => {
    vi.stubGlobal("innerWidth", 1440);
    const added = vi.spyOn(window, "addEventListener");
    const removed = vi.spyOn(window, "removeEventListener");
    const { track, scene, unmount } = renderSequence();
    const listeners = added.mock.calls.filter(([event]) =>
      ["scroll", "resize"].includes(event),
    );
    expect(listeners.map(([event]) => event)).toEqual(
      expect.arrayContaining(["scroll", "resize"]),
    );
    fireEvent.scroll(window);
    const pending = [...frames.keys()];
    expect(pending).toHaveLength(1);
    unmount();
    expect(disconnect).toHaveBeenCalledOnce();
    for (const id of pending)
      expect(window.cancelAnimationFrame).toHaveBeenCalledWith(id);
    for (const [event, listener] of listeners)
      expect(
        removed.mock.calls.some(
          ([type, handler]) => type === event && handler === listener,
        ),
      ).toBe(true);
    expect(removePreferenceListener).toHaveBeenCalledWith(
      "change",
      addPreferenceListener.mock.calls[0]![1],
    );
    expect(preferenceListeners.size).toBe(0);
    expect(track.style.height).toBe("");
    expect(track).not.toHaveAttribute("data-scroll-linked");
    expect(scene).not.toHaveAttribute("data-scroll-driven");
    expect(scene.style.getPropertyValue("--sequence-compose")).toBe("");
    expect(scene.style.getPropertyValue("--sequence-expand")).toBe("");
    vi.mocked(window.requestAnimationFrame).mockClear();
    fireEvent.scroll(window);
    fireEvent.resize(window);
    flush();
    expect(window.requestAnimationFrame).not.toHaveBeenCalled();
  });
});
