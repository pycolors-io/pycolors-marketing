import * as React from "react";
import Link from "next/link";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { FrameworkProvider } from "fumadocs-core/framework";
import {
  SidebarDrawerContent,
  SidebarProvider,
} from "fumadocs-ui/components/sidebar/base";

import { DocsHeader } from "@/components/docs-header";
import {
  PRODUCT_MENU_DEMO,
  PRODUCT_MENU_GROUPS,
  PRODUCT_MENU_QUICK_LINKS,
  PYCOLORS_NAV_ITEMS,
  RESOURCE_MENU_ITEMS,
} from "@/lib/layout.shared";

const route = vi.hoisted(() => ({ pathname: "/docs" }));
vi.mock("next/navigation", () => ({ usePathname: () => route.pathname }));
vi.mock("next/link", () => ({
  default: (props: React.ComponentProps<"a">) => <a {...props} />,
}));
vi.mock("fumadocs-ui/layouts/shared/slots/search-trigger", () => ({
  FullSearchTrigger: (props: React.ComponentProps<"button">) => (
    <button type="button" {...props}>
      Search documentation
    </button>
  ),
  SearchTrigger: (props: React.ComponentProps<"button">) => (
    <button type="button" {...props}>
      Search documentation
    </button>
  ),
}));
const appearance = vi.hoisted(() => ({
  theme: "system",
  resolvedTheme: "light",
  setTheme: vi.fn(),
}));
vi.mock("fumadocs-ui/provider/base", () => ({ useTheme: () => appearance }));

let viewportWidth = 1440;
const listeners = new Set<() => void>();
function resize(width: number) {
  act(() => {
    viewportWidth = width;
    for (const listener of listeners) listener();
  });
}
function Fixture() {
  return (
    <FrameworkProvider
      usePathname={() => route.pathname}
      useParams={() => ({})}
      useRouter={() => ({ push: vi.fn(), refresh: vi.fn() })}
    >
      <SidebarProvider>
        <div
          onClick={(event) => {
            if ((event.target as HTMLElement).closest("a"))
              event.preventDefault();
          }}
        >
          <DocsHeader />
          <SidebarDrawerContent>
            <nav aria-label="Documentation articles">
              <Link href="/docs/ui/button">Button article</Link>
            </nav>
          </SidebarDrawerContent>
          <main id="content">
            <h1>Documentation page</h1>
            <a href="/outside">Outside link</a>
          </main>
        </div>
      </SidebarProvider>
    </FrameworkProvider>
  );
}
function trigger(name = "Products") {
  return screen.getByRole("button", { name });
}
function panel(name = "Products") {
  return document.getElementById(trigger(name).getAttribute("aria-controls")!)!;
}
function openDesktop(name = "Products") {
  fireEvent.click(trigger(name));
  return within(panel(name));
}
function openMobile() {
  resize(390);
  const button = trigger("Open navigation menu");
  fireEvent.click(button);
  return {
    button,
    dialog: screen.getByRole("dialog", { name: "Explore PyColors" }),
  };
}

beforeEach(() => {
  window.localStorage.clear();
  appearance.setTheme.mockClear();
  route.pathname = "/docs";
  viewportWidth = 1440;
  listeners.clear();
  vi.stubGlobal("matchMedia", (query: string): MediaQueryList => ({
    media: query,
    get matches() {
      if (query.includes("width < 768px")) return viewportWidth < 768;
      if (query.includes("min-width: 64rem")) return viewportWidth >= 1024;
      return query.includes("hover: hover");
    },
    onchange: null,
    addListener() {},
    removeListener() {},
    addEventListener(
      _event: string,
      listener: EventListenerOrEventListenerObject | null,
    ) {
      if (typeof listener === "function") listeners.add(listener as () => void);
    },
    removeEventListener(
      _event: string,
      listener: EventListenerOrEventListenerObject | null,
    ) {
      if (typeof listener === "function")
        listeners.delete(listener as () => void);
    },
    dispatchEvent: () => true,
  }));
});
afterEach(async () => {
  cleanup();
  vi.useRealTimers();
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  vi.unstubAllGlobals();
  document.body.style.overflow = "";
});

describe("Shared navigation in documentation", () => {
  it("changes the site theme from the main row without opening docs or site navigation", () => {
    resize(390);
    render(<Fixture />);
    fireEvent.keyDown(trigger("Appearance"), { key: "ArrowDown" });
    const menu = within(screen.getByRole("menu", { name: "Appearance" }));
    expect(
      within(menu.getByRole("group", { name: "Color theme" })).getAllByRole(
        "menuitemradio",
      ),
    ).toHaveLength(3);
    expect(menu.queryByRole("group", { name: "Site style" })).toBeNull();
    expect(
      menu.getByRole("menuitemradio", { name: "System", checked: true }),
    ).toBeVisible();
    fireEvent.click(menu.getByRole("menuitemradio", { name: "Dark" }));
    expect(appearance.setTheme).toHaveBeenCalledWith("dark");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(
      screen.getByRole("button", { name: "Browse documentation" }),
    ).toHaveAttribute("aria-expanded", "false");
  });

  it("uses the marketing brand and global navigation with search in the mobile Docs row", () => {
    render(<Fixture />);
    const logo = screen.getByRole("link", { name: "PyColors" });
    expect(logo).toHaveAttribute("href", "/");
    expect(logo).toHaveTextContent("PyColors");
    // Vercel-style brand: "PyColors / Docs", the section link leads to /docs.
    const brand = logo.closest("span")!.parentElement!;
    expect(within(brand).getByRole("link", { name: "Docs" })).toHaveAttribute(
      "href",
      "/docs",
    );
    expect(
      screen.queryByRole("link", { name: "PyColors Docs" }),
    ).not.toBeInTheDocument();
    const primary = screen.getByRole("navigation", { name: "Primary" });
    expect(
      [...primary.children].map(
        (item) => item.querySelector("button")?.textContent ?? item.textContent,
      ),
    ).toEqual(["Products", "Docs", "Resources", "Pricing"]);
    expect(
      within(primary).queryByRole("link", { name: "Demos" }),
    ).not.toBeInTheDocument();
    expect(within(primary).getByRole("link", { name: "Docs" })).toHaveAttribute(
      "href",
      "/docs",
    );
    expect(
      within(primary).getByRole("link", { name: "Pricing" }),
    ).toHaveAttribute("href", "/pricing");
    expect(
      screen.queryByRole("button", { name: "Docs" }),
    ).not.toBeInTheDocument();
    const globalRow = within(primary.parentElement!);
    expect(
      globalRow.queryByRole("button", { name: "Search documentation" }),
    ).not.toBeInTheDocument();
    expect(
      globalRow.queryByRole("button", { name: "Use with my AI" }),
    ).not.toBeInTheDocument();
    const docsRow = document.querySelector<HTMLElement>("[data-docs-context]")!;
    expect(screen.getByRole("banner")).not.toContainElement(docsRow);
    expect(
      screen.getByRole("link", { name: "Skip to content" }),
    ).toHaveAttribute("href", "#content");
    expect(
      [...docsRow.querySelectorAll("button")].map(
        (button) => button.textContent,
      ),
    ).toEqual(["Documentation", "Search documentation"]);
    expect(
      screen.getByRole("link", { name: "Explore the demos" }),
    ).toHaveAttribute("href", "/demo");
  });

  it("uses the same product and resource destinations as marketing", () => {
    render(<Fixture />);
    const products = openDesktop();
    expect(
      products.getAllByRole("link").map((link) => link.getAttribute("href")),
    ).toEqual([
      ...PRODUCT_MENU_GROUPS.flatMap((group) =>
        group.items.map((item) => item.href),
      ),
      ...PRODUCT_MENU_QUICK_LINKS.map((item) => item.href),
      PRODUCT_MENU_DEMO.href,
    ]);
    expect(
      within(products.getByRole("list", { name: "PyColors UI" })).getByRole(
        "link",
        { name: /^Components\b/ },
      ),
    ).toHaveAttribute("href", "/ui/components");
    expect(
      within(products.getByRole("list", { name: "Quick links" })).getByRole(
        "link",
        { name: "Theme Builder" },
      ),
    ).toHaveAttribute("href", "/tools/theme-builder");
    expect(
      products.queryByRole("link", { name: "Button article" }),
    ).not.toBeInTheDocument();
    const resources = openDesktop("Resources");
    expect(panel()).not.toBeVisible();
    expect(
      resources.getAllByRole("link").map((link) => link.getAttribute("href")),
    ).toEqual([
      ...RESOURCE_MENU_ITEMS.map((item) => item.href),
      ...PYCOLORS_NAV_ITEMS.map((item) => item.href),
    ]);
    expect(resources.getByRole("link", { name: /^Demos/ })).toHaveAttribute(
      "href",
      "/demo",
    );
    expect(resources.getByRole("link", { name: /^Services/ })).toHaveAttribute(
      "href",
      "/services",
    );
  });

  it.each(["/docs", "/docs/ui/button", "/docs/starter-pro/billing"])(
    "highlights only Docs in the global navigation at %s",
    (pathname) => {
      route.pathname = pathname;
      render(<Fixture />);
      const primary = within(
        screen.getByRole("navigation", { name: "Primary" }),
      );
      expect(primary.getAllByRole("link", { current: "page" })).toHaveLength(1);
      expect(primary.getByRole("link", { current: "page" })).toHaveAttribute(
        "href",
        "/docs",
      );
      expect(trigger()).not.toHaveAttribute("data-active");
      expect(trigger("Resources")).not.toHaveAttribute("data-active");
    },
  );

  it.each(["Products", "Resources"])(
    "keeps hover and Escape working for %s",
    (name) => {
      vi.useFakeTimers();
      render(<Fixture />);
      const outside = screen.getByRole("link", { name: "Outside link" });
      act(() => outside.focus());
      fireEvent.pointerEnter(trigger(name), { pointerType: "mouse" });
      act(() => vi.advanceTimersByTime(119));
      expect(panel(name)).not.toBeVisible();
      act(() => vi.advanceTimersByTime(1));
      expect(panel(name)).toBeVisible();
      expect(outside).toHaveFocus();
      fireEvent.pointerLeave(trigger(name), { pointerType: "mouse" });
      act(() => vi.advanceTimersByTime(100));
      fireEvent.pointerEnter(panel(name), { pointerType: "mouse" });
      act(() => vi.advanceTimersByTime(250));
      expect(panel(name)).toBeVisible();
      fireEvent.keyDown(outside, { key: "Escape" });
      expect(panel(name)).not.toBeVisible();
      expect(outside).toHaveFocus();
    },
  );

  it("keeps the theme picker and native navigation independent", () => {
    render(<Fixture />);
    fireEvent.keyDown(trigger("Appearance"), { key: "ArrowDown" });
    const themes = within(screen.getByRole("group", { name: "Color theme" }));
    const light = themes.getByRole("menuitemradio", { name: "Light" });
    fireEvent.click(light);
    expect(appearance.setTheme).toHaveBeenLastCalledWith("light");
    fireEvent.keyDown(light, { key: "Escape" });
    const products = openDesktop();
    const link = products.getByRole("link", { name: /^UI Library\b/ });
    fireEvent.click(link, { ctrlKey: true });
    expect(panel()).toBeVisible();
    fireEvent.click(link);
    expect(panel()).not.toBeVisible();
  });

  it("exposes the same global mobile menu while articles stay in the sidebar", async () => {
    render(<Fixture />);
    const { button, dialog } = openMobile();
    const nav = within(dialog);
    for (const href of [
      "/ui",
      "/ui/components",
      "/blocks",
      "/starters/free",
      "/starters/pro",
      "/templates/na-ai-landing",
      "/templates/kitebase",
      "/docs/templates",
      "/demo#demo-pro",
      "/tools/theme-builder",
      "/docs",
      "/pricing",
      "/guides",
      "/blog",
    ]) {
      expect(dialog.querySelector(`a[href="${href}"]`)).not.toBeNull();
    }
    expect(
      nav.queryByRole("link", { name: "Button article" }),
    ).not.toBeInTheDocument();
    expect(nav.getByRole("link", { name: "Docs" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    // Products and Resources are collapsed sections in the mobile sheet.
    fireEvent.click(nav.getByRole("button", { name: "Resources" }));
    expect(nav.getAllByRole("link", { name: "Services" })).toHaveLength(1);
    expect(nav.queryByRole("link", { name: "SaaS starters" })).toBeNull();
    expect(
      nav.getByRole("link", { name: "Explore the demos" }),
    ).toHaveAttribute("href", "/demo");
    fireEvent.click(nav.getByRole("button", { name: "Close" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    await waitFor(() => expect(button).toHaveFocus());
    expect(getComputedStyle(document.body).overflow).not.toBe("hidden");
  });

  it("marks Template Docs alone on nested template guides across layouts", () => {
    route.pathname = "/docs/templates/kitebase/setup";
    render(<Fixture />);
    openDesktop();
    const primary = within(screen.getByRole("navigation", { name: "Primary" }));
    expect(primary.getByRole("link", { current: "page" })).toHaveAttribute(
      "href",
      "/docs/templates",
    );
    const { dialog } = openMobile();
    expect(
      within(dialog).getByRole("link", { current: "page" }),
    ).toHaveAttribute("href", "/docs/templates");
  });

  it("opens the real article sidebar separately and closes it with Escape", () => {
    viewportWidth = 390;
    render(<Fixture />);
    const browse = trigger("Browse documentation");
    expect(browse).toHaveAttribute("aria-controls", "nd-sidebar-mobile");
    expect(browse).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(browse);
    expect(browse).toHaveAttribute("aria-expanded", "true");
    expect(document.getElementById("nd-sidebar-mobile")).toHaveAttribute(
      "data-state",
      "open",
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    const article = screen.getByRole("link", { name: "Button article" });
    act(() => article.focus());
    fireEvent.keyDown(article, { key: "Escape" });
    expect(browse).toHaveAttribute("aria-expanded", "false");
    expect(browse).toHaveFocus();
  });

  it("closes the article sidebar before opening global navigation and on route changes", () => {
    viewportWidth = 390;
    const { rerender } = render(<Fixture />);
    const browse = trigger("Browse documentation");
    fireEvent.click(browse);
    openMobile();
    expect(browse).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("dialog")).toBeVisible();
    fireEvent.click(
      within(screen.getByRole("dialog")).getByRole("button", { name: "Close" }),
    );
    fireEvent.click(browse);
    route.pathname = "/docs/ui/button";
    rerender(<Fixture />);
    expect(browse).toHaveAttribute("aria-expanded", "false");
  });

  it("uses the same desktop breakpoint and restores focus when layouts change", async () => {
    render(<Fixture />);
    const link = openDesktop().getByRole("link", { name: /^UI Library\b/ });
    act(() => link.focus());
    resize(1023);
    expect(panel()).not.toBeVisible();
    expect(trigger("Open navigation menu")).toHaveFocus();
    openMobile();
    resize(1024);
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    await waitFor(() => expect(trigger()).toHaveFocus());
  });

  it("passes axe with global panels, mobile navigation and article navigation", async () => {
    const { container } = render(<Fixture />);
    expect((await axe(container)).violations).toEqual([]);
    openDesktop();
    expect((await axe(container)).violations).toEqual([]);
    fireEvent.keyDown(trigger(), { key: "Escape" });
    openDesktop("Resources");
    expect((await axe(container)).violations).toEqual([]);
    openMobile();
    expect((await axe(document.body)).violations).toEqual([]);
  });
});
