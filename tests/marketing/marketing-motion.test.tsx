import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MarketingMotion } from "@/components/marketing/marketing-motion";

const route = vi.hoisted(() => ({ pathname: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => route.pathname }));

type Entry = Pick<IntersectionObserverEntry, "target" | "isIntersecting">;
type Observer = {
  callback: (entries: Entry[]) => void;
  observe: ReturnType<typeof vi.fn>;
  unobserve: ReturnType<typeof vi.fn>;
  disconnect: ReturnType<typeof vi.fn>;
};

const observers: Observer[] = [];
let reduced = false;
let preference: MediaQueryList;

beforeEach(() => {
  observers.length = 0;
  reduced = false;
  route.pathname = "/";
  preference = Object.assign(new EventTarget(), {
    matches: false,
    media: "(prefers-reduced-motion: reduce)",
    onchange: null,
    addListener() {},
    removeListener() {},
  }) as MediaQueryList;
  Object.defineProperty(preference, "matches", { get: () => reduced });
  vi.spyOn(window, "matchMedia").mockReturnValue(preference);
  vi.stubGlobal("innerHeight", 800);
  vi.stubGlobal("innerWidth", 1200);
  vi.stubGlobal(
    "IntersectionObserver",
    vi.fn(function (callback: Observer["callback"]) {
      const observer = {
        callback,
        observe: vi.fn(),
        unobserve: vi.fn(),
        disconnect: vi.fn(),
      };
      observers.push(observer);
      return observer;
    }),
  );
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
    function (this: HTMLElement) {
      return new DOMRect(0, Number(this.dataset.top ?? "1000"), 400, 150);
    },
  );
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function Frame({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div data-marketing-design="editorial">
      <MarketingMotion />
      {children}
    </div>
  );
}

function enter(element: Element) {
  act(() => {
    observers.at(-1)!.callback([{ target: element, isIntersecting: true }]);
  });
}

function setReduced(value: boolean) {
  reduced = value;
  act(() => preference.dispatchEvent(new Event("change")));
}

describe("progressive marketing motion", () => {
  it("reveals offscreen cards once without hiding the initially visible title", () => {
    const { unmount } = render(
      <Frame>
        <header className="site-frame">
          <h2>Site navigation</h2>
        </header>
        <h1 data-top="100">Product</h1>
        <section>
          <header data-marketing-reveal>
            <h2>Section introduction</h2>
          </header>
          <div>
            <article>
              <h3>First card</h3>
              <a href="/ui">Explore UI</a>
            </article>
            <article>
              <h3>Second card</h3>
            </article>
            <article>
              <h3>Third card</h3>
            </article>
          </div>
        </section>
      </Frame>,
    );
    const title = screen.getByRole("heading", { name: "Product" });
    const cards = screen.getAllByRole("article");
    expect(title).toHaveAttribute("data-marketing-motion", "visible");
    expect(
      screen
        .getByRole("heading", { name: "Section introduction" })
        .closest("header"),
    ).toHaveAttribute("data-marketing-motion", "pending");
    expect(
      screen.getByRole("heading", { name: "Section introduction" }),
    ).not.toHaveAttribute("data-marketing-motion");
    expect(
      screen.getByRole("heading", { name: "Site navigation" }),
    ).not.toHaveAttribute("data-marketing-motion");
    expect(observers[0]!.observe).not.toHaveBeenCalledWith(title);
    expect(
      cards.map((card) =>
        card.style.getPropertyValue("--marketing-motion-delay"),
      ),
    ).toEqual(["0ms", "40ms", "80ms"]);
    for (const card of cards) {
      expect(card).toHaveAttribute("data-marketing-motion", "pending");
      expect(card).toHaveAttribute("data-marketing-motion-kind", "card");
      expect(card.querySelector("h3")).not.toHaveAttribute(
        "data-marketing-motion",
      );
    }
    enter(cards[0]!);
    expect(cards[0]).toHaveAttribute("data-marketing-motion", "visible");
    expect(observers[0]!.unobserve).toHaveBeenCalledWith(cards[0]);
    fireEvent.animationEnd(cards[0]!);
    expect(cards[0]).not.toHaveAttribute("data-marketing-motion");
    expect(cards[0]!.style.getPropertyValue("--marketing-motion-delay")).toBe(
      "",
    );
    expect(cards[0]).toHaveAttribute("data-marketing-motion-kind", "card");
    unmount();
    expect(cards[0]).not.toHaveAttribute("data-marketing-motion-kind");
  });

  it("leaves hero, forms, live regions and interactive previews untouched", () => {
    render(
      <Frame>
        <section data-home-hero>
          <h1>Hero</h1>
          <figure>Hero capture</figure>
        </section>
        <section data-marketing-motion="off">
          <h2>Existing motion</h2>
        </section>
        <form>
          <h2>Checkout</h2>
          <button type="submit">Pay</button>
        </form>
        <article aria-label="Form card">
          <form>
            <label>
              Name
              <input />
            </label>
          </form>
        </article>
        <dialog open>
          <h2>Dialog</h2>
        </dialog>
        <div aria-live="polite">
          <h2>Status</h2>
        </div>
        <div data-product-preview="starter-pro">
          <article>
            <h3>Product data</h3>
          </article>
        </div>
        <article>
          <h1>Article title</h1>
          <h2>Article section</h2>
          <figure>Reading illustration</figure>
        </article>
      </Frame>,
    );
    for (const name of [
      "Hero",
      "Existing motion",
      "Checkout",
      "Dialog",
      "Status",
      "Product data",
    ]) {
      expect(screen.getByRole("heading", { name })).not.toHaveAttribute(
        "data-marketing-motion",
      );
    }
    expect(
      screen.getByRole("article", { name: "Form card" }),
    ).not.toHaveAttribute("data-marketing-motion");
    const articleTitle = screen.getByRole("heading", { name: "Article title" });
    expect(articleTitle).toHaveAttribute("data-marketing-motion", "pending");
    expect(articleTitle.closest("article")).not.toHaveAttribute(
      "data-marketing-motion",
    );
    expect(screen.getByText("Reading illustration")).toHaveAttribute(
      "data-marketing-motion-kind",
      "media",
    );
  });

  it("immediately restores content when keyboard focus enters a pending card", () => {
    render(
      <Frame>
        <article>
          <h3>Card</h3>
          <a href="/ui">Explore</a>
        </article>
      </Frame>,
    );
    const card = screen.getByRole("article");
    expect(card).toHaveAttribute("data-marketing-motion", "pending");
    act(() => screen.getByRole("link", { name: "Explore" }).focus());
    expect(screen.getByRole("link", { name: "Explore" })).toHaveFocus();
    expect(card).not.toHaveAttribute("data-marketing-motion");
    expect(observers[0]!.unobserve).toHaveBeenCalledWith(card);
  });

  it("restores all content on reduced-motion changes and observes again only when enabled", () => {
    reduced = true;
    render(
      <Frame>
        <h2>Section</h2>
        <figure>Preview</figure>
      </Frame>,
    );
    const heading = screen.getByRole("heading", { name: "Section" });
    const figure = screen.getByText("Preview");
    expect(heading).not.toHaveAttribute("data-marketing-motion");
    expect(observers).toHaveLength(0);
    setReduced(false);
    expect(heading).toHaveAttribute("data-marketing-motion", "pending");
    expect(figure).toHaveAttribute("data-marketing-motion-kind", "media");
    setReduced(true);
    expect(heading).not.toHaveAttribute("data-marketing-motion");
    expect(figure).not.toHaveAttribute("data-marketing-motion-kind");
    expect(heading.style.getPropertyValue("--marketing-motion-delay")).toBe("");
    expect(observers[0]!.disconnect).toHaveBeenCalledOnce();
  });

  it("cleans the previous route and unmount without erasing a pre-existing inline delay", () => {
    const remove = vi.spyOn(preference, "removeEventListener");
    const { rerender, unmount } = render(
      <Frame>
        <figure
          style={{ "--marketing-motion-delay": "25ms" } as React.CSSProperties}
        >
          First page
        </figure>
      </Frame>,
    );
    const previous = screen.getByText("First page");
    route.pathname = "/ui";
    rerender(
      <Frame>
        <h2>Next page</h2>
      </Frame>,
    );
    expect(previous).not.toHaveAttribute("data-marketing-motion");
    expect(previous).not.toHaveAttribute("data-marketing-motion-kind");
    expect(previous.style.getPropertyValue("--marketing-motion-delay")).toBe(
      "25ms",
    );
    expect(observers[0]!.disconnect).toHaveBeenCalledOnce();
    const heading = screen.getByRole("heading", { name: "Next page" });
    expect(heading).toHaveAttribute("data-marketing-motion", "pending");
    unmount();
    expect(heading).not.toHaveAttribute("data-marketing-motion");
    expect(observers[1]!.disconnect).toHaveBeenCalledOnce();
    expect(remove).toHaveBeenCalledTimes(2);
  });

  it("keeps server content usable when intersection observation is unavailable", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    render(
      <Frame>
        <h1>Product</h1>
        <figure>Preview</figure>
      </Frame>,
    );
    expect(
      screen.getByRole("heading", { name: "Product" }),
    ).not.toHaveAttribute("data-marketing-motion");
    expect(screen.getByText("Preview")).not.toHaveAttribute(
      "data-marketing-motion-kind",
    );
    expect(observers).toHaveLength(0);
  });
});
