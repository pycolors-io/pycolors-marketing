import * as React from "react";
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
import { renderToString } from "react-dom/server";

import { HeaderAppearanceMenu } from "@/components/appearance-controls";
import { SiteHeader } from "@/components/layout/site-header";
import * as navigation from "@/lib/layout.shared";
import { setSiteStyle } from "@/lib/use-site-style";
import {
  MOBILE_BROWSE_NAV_ITEMS,
  PRODUCT_MENU_DEMO,
  PRODUCT_MENU_GROUPS,
  PRODUCT_MENU_QUICK_LINKS,
  PRIMARY_NAV_ITEMS,
  PYCOLORS_NAV_ITEMS,
  RESOURCE_MENU_GROUPS,
  RESOURCE_MENU_ITEMS,
  RESOURCE_NAV_ITEMS,
  baseOptions,
  layoutLinks,
} from "@/lib/layout.shared";
import {
  PRODUCT_DISPLAY,
  STARTER_FREE_PRICE_LABEL,
} from "@/lib/products/public-catalog";

const route = vi.hoisted(() => ({ pathname: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => route.pathname }));
vi.mock("next/link", () => ({
  default: (props: React.ComponentProps<"a">) => <a {...props} />,
}));
const appearance = vi.hoisted(() => ({
  theme: "system",
  resolvedTheme: "light",
  setTheme: vi.fn(),
}));
vi.mock("fumadocs-ui/provider/base", () => ({ useTheme: () => appearance }));

let onBreakpointChange: (() => void) | undefined;
const media = {
  matches: true,
  addEventListener: vi.fn((_event: string, handler: () => void) => {
    onBreakpointChange = handler;
  }),
  removeEventListener: vi.fn(),
};

function Fixture({
  docsLinks,
}: {
  docsLinks?: { label: string; href: string }[];
}) {
  // Stop jsdom's unsupported document navigation after the real link handler.
  return (
    <div
      onClick={(event) => {
        if ((event.target as HTMLElement).closest("a")) event.preventDefault();
      }}
    >
      <SiteHeader docsLinks={docsLinks} />
      <main id="content">
        <h1>Example page</h1>
        <a href="/outside">Outside navigation</a>
      </main>
    </div>
  );
}
function trigger() {
  return screen.getByRole("button", { name: "Products" });
}
function panel() {
  return document.getElementById(trigger().getAttribute("aria-controls")!)!;
}
function openProducts() {
  fireEvent.click(trigger());
  return within(panel());
}
function resourcesTrigger() {
  return screen.getByRole("button", { name: "Resources" });
}
function resourcesPanel() {
  return document.getElementById(
    resourcesTrigger().getAttribute("aria-controls")!,
  )!;
}
function openResources() {
  fireEvent.click(resourcesTrigger());
  return within(resourcesPanel());
}
function resize(desktop: boolean) {
  act(() => {
    media.matches = desktop;
    onBreakpointChange?.();
  });
}

beforeEach(() => {
  window.localStorage.clear();
  appearance.setTheme.mockClear();
  appearance.theme = "system";
  appearance.resolvedTheme = "light";
  route.pathname = "/";
  media.matches = true;
  media.addEventListener.mockClear();
  media.removeEventListener.mockClear();
  onBreakpointChange = undefined;
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => media),
  );
});
afterEach(async () => {
  cleanup();
  vi.useRealTimers();
  // Radix restores focus on the next task after the modal unmounts.
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  vi.unstubAllGlobals();
  document.body.style.overflow = "";
});

it("uses the scrolled surface only while the page is below the top", () => {
  vi.stubGlobal("scrollY", 0);
  render(<Fixture />);
  const header = screen.getByRole("banner");
  expect(header).not.toHaveAttribute("data-scrolled");

  vi.stubGlobal("scrollY", 1);
  fireEvent.scroll(window);
  expect(header).toHaveAttribute("data-scrolled", "true");

  vi.stubGlobal("scrollY", 0);
  fireEvent.scroll(window);
  expect(header).not.toHaveAttribute("data-scrolled");
});

it("detects the scroll position when it mounts", () => {
  vi.stubGlobal("scrollY", 128);
  render(<Fixture />);
  expect(screen.getByRole("banner")).toHaveAttribute("data-scrolled", "true");
});

it("keeps four desktop entries and moves catalogue shortcuts into Products", () => {
  render(<Fixture />);
  const nav = screen.getByRole("navigation", { name: "Primary" });
  const products = trigger();
  try {
    for (const style of ["mono"] as const) {
      act(() => setSiteStyle(style));
      expect(
        within(nav).queryByRole("group", { name: "Products" }),
      ).not.toBeInTheDocument();
      expect(
        within(nav).queryByRole("link", { name: "SaaS starters" }),
      ).not.toBeInTheDocument();
      expect(
        [...nav.children].map(
          (item) =>
            item.querySelector("button")?.textContent ?? item.textContent,
        ),
      ).toEqual(["Products", "Docs", "Resources", "Pricing"]);
      expect(trigger()).toBe(products);
      openProducts();
      for (const href of [
        "/starters",
        "/ui/components",
        "/blocks",
        "/templates",
        "/ui-pro",
      ]) {
        expect(panel().querySelector(`a[href="${href}"]`)).toBeVisible();
      }
      fireEvent.click(products);
    }
  } finally {
    act(() => setSiteStyle("mono"));
  }
});

describe("Desktop navigation hover", () => {
  beforeEach(() => vi.useFakeTimers());

  function advance(ms: number) {
    act(() => vi.advanceTimersByTime(ms));
  }

  it.each(["Products", "Resources"])(
    "opens %s after intentional hover, tolerates the panel gap and closes after leaving",
    (name) => {
      render(<Fixture />);
      const button = screen.getByRole("button", { name });
      const content = document.getElementById(
        button.getAttribute("aria-controls")!,
      )!;
      const outside = screen.getByRole("link", { name: "Outside navigation" });
      act(() => outside.focus());
      fireEvent.pointerEnter(button, { pointerType: "mouse" });
      advance(119);
      expect(content).not.toBeVisible();
      advance(1);
      expect(content).toBeVisible();
      expect(outside).toHaveFocus();

      // Crossing the eight-pixel gap must not dismiss the panel.
      fireEvent.pointerLeave(button, { pointerType: "mouse" });
      advance(100);
      expect(content).toBeVisible();
      fireEvent.pointerEnter(content, { pointerType: "mouse" });
      advance(250);
      expect(content).toBeVisible();
      fireEvent.pointerLeave(content, { pointerType: "mouse" });
      advance(150);
      expect(content).toBeVisible();
      advance(50);
      expect(content).not.toBeVisible();
      expect(outside).toHaveFocus();
    },
  );

  it("switches menus on hover at once and keeps a just-hovered menu open on click", () => {
    render(<Fixture />);
    fireEvent.pointerEnter(trigger(), { pointerType: "mouse" });
    advance(120);
    fireEvent.pointerLeave(trigger(), { pointerType: "mouse" });
    fireEvent.pointerEnter(resourcesTrigger(), { pointerType: "mouse" });
    expect(resourcesPanel()).toBeVisible();
    expect(panel()).not.toBeVisible();
    fireEvent.click(resourcesTrigger(), { detail: 1 });
    expect(resourcesPanel()).toBeVisible();
    advance(400);
    fireEvent.click(resourcesTrigger(), { detail: 1 });
    expect(resourcesPanel()).not.toBeVisible();
  });

  it("opens with ArrowDown and moves focus to the first destination", () => {
    render(<Fixture />);
    act(() => trigger().focus());
    fireEvent.keyDown(trigger(), { key: "ArrowDown" });
    expect(panel()).toBeVisible();
    expect(within(panel()).getAllByRole("link")[0]).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(panel()).not.toBeVisible();
    expect(trigger()).toHaveFocus();
  });

  it("ignores a quick pass over a trigger", () => {
    render(<Fixture />);
    fireEvent.pointerEnter(trigger(), { pointerType: "mouse" });
    advance(25);
    fireEvent.pointerLeave(trigger(), { pointerType: "mouse" });
    advance(300);
    expect(panel()).not.toBeVisible();
  });

  it("keeps the newly hovered menu open after the previous menu's close delay", () => {
    render(<Fixture />);
    fireEvent.pointerEnter(trigger(), { pointerType: "mouse" });
    advance(120);
    fireEvent.pointerLeave(trigger(), { pointerType: "mouse" });
    fireEvent.pointerEnter(resourcesTrigger(), { pointerType: "mouse" });
    advance(50);
    expect(panel()).not.toBeVisible();
    expect(resourcesPanel()).toBeVisible();
    advance(300);
    expect(resourcesPanel()).toBeVisible();
  });

  it.each(["touch", "pen"])(
    "uses explicit activation for %s pointers",
    (pointerType) => {
      render(<Fixture />);
      fireEvent.pointerEnter(trigger(), { pointerType });
      advance(300);
      expect(panel()).not.toBeVisible();
      fireEvent.click(trigger());
      expect(panel()).toBeVisible();
    },
  );

  it("does not use emulated mouse hover on devices without a fine hover pointer", () => {
    vi.mocked(window.matchMedia).mockImplementation((query) =>
      query.includes("hover")
        ? ({ ...media, matches: false } as unknown as MediaQueryList)
        : (media as unknown as MediaQueryList),
    );
    render(<Fixture />);
    fireEvent.pointerEnter(trigger(), { pointerType: "mouse" });
    advance(300);
    expect(panel()).not.toBeVisible();
    openProducts();
    expect(panel()).toBeVisible();
  });

  it("dismisses hover with Escape without moving focus and cancels pending hover", () => {
    render(<Fixture />);
    const outside = screen.getByRole("link", { name: "Outside navigation" });
    act(() => outside.focus());
    fireEvent.pointerEnter(trigger(), { pointerType: "mouse" });
    advance(50);
    fireEvent.keyDown(outside, { key: "Escape" });
    expect(panel()).not.toBeVisible();
    expect(outside).toHaveFocus();
    advance(300);
    expect(panel()).not.toBeVisible();
    fireEvent.pointerLeave(trigger(), { pointerType: "mouse" });
    fireEvent.pointerEnter(trigger(), { pointerType: "mouse" });
    fireEvent.keyDown(outside, { key: "Escape" });
    advance(300);
    expect(panel()).not.toBeVisible();
  });

  it("cancels pending hover on clicks and outside interactions", () => {
    render(<Fixture />);
    fireEvent.pointerEnter(trigger(), { pointerType: "mouse" });
    fireEvent.click(trigger(), { detail: 1 });
    expect(panel()).toBeVisible();
    fireEvent.click(trigger(), { detail: 1 });
    advance(300);
    expect(panel()).not.toBeVisible();
    fireEvent.pointerLeave(trigger(), { pointerType: "mouse" });
    fireEvent.pointerEnter(trigger(), { pointerType: "mouse" });
    fireEvent.pointerDown(screen.getByRole("heading", { level: 1 }));
    advance(300);
    expect(panel()).not.toBeVisible();
  });

  it("preserves keyboard-opened menus and focused panel controls on pointer exit", () => {
    render(<Fixture />);
    act(() => trigger().focus());
    openProducts();
    fireEvent.pointerLeave(trigger(), { pointerType: "mouse" });
    advance(300);
    expect(panel()).toBeVisible();
    const link = within(panel()).getByRole("link", {
      name: /^UI Library\b/,
    });
    act(() => link.focus());
    fireEvent.pointerLeave(panel(), { pointerType: "mouse" });
    advance(300);
    expect(panel()).toBeVisible();
    expect(link).toHaveFocus();
    fireEvent.keyDown(link, { key: "Escape" });
    expect(panel()).not.toBeVisible();
    expect(trigger()).toHaveFocus();
  });

  it("cancels delayed opening on navigation, mobile layout and unmount", () => {
    const { rerender, unmount } = render(<Fixture />);
    fireEvent.pointerEnter(trigger(), { pointerType: "mouse" });
    route.pathname = "/blog";
    rerender(<Fixture />);
    advance(300);
    expect(panel()).not.toBeVisible();
    fireEvent.pointerLeave(trigger(), { pointerType: "mouse" });
    fireEvent.pointerEnter(trigger(), { pointerType: "mouse" });
    resize(false);
    advance(300);
    resize(true);
    expect(panel()).not.toBeVisible();
    fireEvent.pointerLeave(trigger(), { pointerType: "mouse" });
    fireEvent.pointerEnter(trigger(), { pointerType: "mouse" });
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("Marketing product discovery navigation", () => {
  it("exposes the saved theme independently of the resolved color at desktop and mobile widths", () => {
    appearance.resolvedTheme = "dark";
    const { rerender } = render(<Fixture />);
    const trigger = screen.getByRole("button", { name: "Appearance" });
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    const theme = within(screen.getByRole("group", { name: "Color theme" }));
    expect(theme.getAllByRole("menuitemradio")).toHaveLength(3);
    expect(
      theme.getByRole("menuitemradio", { name: "System", checked: true }),
    ).toBeVisible();
    for (const [label, value] of [
      ["Light", "light"],
      ["Dark", "dark"],
      ["System", "system"],
    ] as const) {
      fireEvent.click(theme.getByRole("menuitemradio", { name: label }));
      expect(appearance.setTheme).toHaveBeenLastCalledWith(value);
      appearance.theme = value;
      rerender(<Fixture />);
      expect(
        theme.getByRole("menuitemradio", { name: label, checked: true }),
      ).toBeVisible();
    }
    resize(false);
    expect(screen.getByRole("button", { name: "Appearance" })).toBe(trigger);
    expect(screen.queryByRole("group", { name: "Site palette" })).toBeNull();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("renders a stable, closed appearance menu before preferences are available", () => {
    const fragment = document.createElement("div");
    fragment.innerHTML = renderToString(<HeaderAppearanceMenu />);
    const trigger = within(fragment).getByRole("button", {
      name: "Appearance",
    });
    expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(fragment.querySelector("[aria-checked]")).toBeNull();
  });

  it("pairs the decorative mark with the wordmark in the accessible global home link", () => {
    render(<Fixture />);
    const brand = screen.getByRole("link", { name: "PyColors" });
    expect(brand).toHaveAttribute("href", "/");
    expect(brand.querySelector("[data-brand-symbol]")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    expect(brand.querySelector("[data-brand-wordmark]")).toHaveTextContent(
      "Pycolors",
    );
    expect(brand.querySelectorAll("svg")).toHaveLength(1);
  });

  it("groups products into three columns with quick links and a demo action", () => {
    route.pathname = "/ui/components";
    render(<Fixture />);
    const products = openProducts();
    expect(PRODUCT_MENU_GROUPS.map((group) => group.title)).toEqual([
      "PyColors Starters",
      "PyColors UI",
      "PyColors Templates",
    ]);
    for (const group of PRODUCT_MENU_GROUPS)
      expect(group.items).toHaveLength(4);
    const items = PRODUCT_MENU_GROUPS.flatMap((group) => group.items);
    expect(items.map((item) => item.href)).toEqual([
      "/starters/pro",
      "/starters/mobile",
      "/starters/fullstack",
      "/starters/free",
      "/ui",
      "/ui/components",
      "/blocks",
      "/ui-pro",
      "/templates/na-ai-landing",
      "/templates/kitebase",
      "/templates",
      "/docs/templates",
    ]);
    for (const item of [
      ...items,
      ...PRODUCT_MENU_QUICK_LINKS,
      PRODUCT_MENU_DEMO,
    ]) {
      expect(
        products
          .getAllByRole("link", {
            name: new RegExp(item.label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
          })
          .some((link) => link.getAttribute("href") === item.href),
      ).toBe(true);
    }
    for (const group of PRODUCT_MENU_GROUPS) {
      const rows = within(
        products.getByRole("list", { name: group.title }),
      ).getAllByRole("listitem");
      expect(
        rows.map((row) => within(row).getByRole("link").getAttribute("href")),
      ).toEqual(group.items.map((item) => item.href));
    }
    const interfaceLinks = within(
      products.getByRole("list", { name: "PyColors UI" }),
    );
    const library = interfaceLinks.getByRole("link", {
      name: /^UI Library\b/,
    });
    const catalog = interfaceLinks.getByRole("link", {
      name: /^Components\b/,
    });
    expect(catalog).toHaveAttribute("href", "/ui/components");
    expect(catalog).toHaveAttribute("aria-current", "page");
    expect(library).not.toHaveAttribute("aria-current");
    expect(
      interfaceLinks.getByRole("link", { name: /^Projects · UI Pro/ }),
    ).toHaveAttribute("href", "/ui-pro");
    expect(
      products.getByRole("link", {
        name: "All Templates Explore website templates.",
      }),
    ).toHaveAttribute("href", "/templates");
    expect(products.getAllByRole("link")).toHaveLength(17);
    expect(
      new Set(
        products.getAllByRole("link").map((link) => link.getAttribute("href")),
      ).size,
    ).toBe(17);
    expect(panel()).not.toHaveTextContent(
      /PyColors AI|Coming soon|AI Starter Pro|Admin Pro|Python Starter Pro|Knowledge Base|Data Analyst|Agents Pro/i,
    );
    const quickLinks = within(
      products.getByRole("list", { name: "Quick links" }),
    );
    expect(
      quickLinks.getAllByRole("link").map((link) => link.getAttribute("href")),
    ).toEqual(PRODUCT_MENU_QUICK_LINKS.map((item) => item.href));
    expect(
      quickLinks.getByRole("link", { name: "Theme Builder" }),
    ).toHaveAttribute("href", "/tools/theme-builder");
    expect(
      products.getByRole("link", { name: PRODUCT_MENU_DEMO.label }),
    ).toHaveAttribute("href", PRODUCT_MENU_DEMO.href);
    expect(
      products.queryByRole("link", { name: "Pricing" }),
    ).not.toBeInTheDocument();
    expect(products.getByRole("link", { name: "Examples" })).toHaveAttribute(
      "href",
      "/ui/examples",
    );
    expect(items.find((item) => item.href === "/starters/pro")).toMatchObject({
      label: "Starter Pro Web",
      badge: {
        kind: "price",
        label: PRODUCT_DISPLAY["starter-pro"].priceLabel,
      },
    });
    expect(
      items.find((item) => item.href === "/templates/na-ai-landing"),
    ).toMatchObject({
      label: "NA-AI Landing",
      badge: {
        kind: "price",
        label: PRODUCT_DISPLAY["na-ai-landing"].priceLabel,
      },
    });
    expect(items.find((item) => item.href === "/starters/free")?.badge).toEqual(
      {
        kind: "price",
        label: STARTER_FREE_PRICE_LABEL,
      },
    );
    expect(products.queryByRole("menu")).not.toBeInTheDocument();
    expect(products.queryByRole("menuitem")).not.toBeInTheDocument();
    expect(trigger()).not.toHaveAttribute("aria-haspopup");
    const primary = within(screen.getByRole("navigation", { name: "Primary" }));
    expect(primary.queryByRole("link", { name: "Services" })).toBeNull();
    expect(
      screen.getByRole("link", { name: "Explore the demos" }),
    ).toHaveAttribute("href", "/demo");
    // The starters overview moved from the bar into the open Products menu.
    expect(
      products.getByRole("link", { name: /^Compare Starters/ }),
    ).toHaveAttribute("href", "/starters");
    for (const item of PRIMARY_NAV_ITEMS) {
      if ("href" in item) {
        expect(
          primary
            .getAllByRole("link", { name: item.label })
            .every((link) => link.getAttribute("href") === item.href),
        ).toBe(true);
      } else {
        expect(primary.getByRole("button", { name: item.label })).toBeVisible();
      }
    }
  });

  it("renders a fourth family in both layouts from configuration alone", () => {
    const example = (index: number) => ({
      ...PRODUCT_MENU_GROUPS[0]!.items[0],
      label: `Fixture ${index}`,
      href: `/fixture/${index}`,
    });
    const fourth: navigation.ProductMenuGroup = {
      id: "ai",
      title: "Test family",
      items: [example(1), example(2), example(3), example(4)],
    };
    const groups = vi
      .spyOn(navigation, "PRODUCT_MENU_GROUPS", "get")
      .mockReturnValue([...PRODUCT_MENU_GROUPS, fourth]);
    try {
      render(<Fixture />);
      const products = openProducts();
      const checkFamily = (root: ReturnType<typeof within>) => {
        const family = within(root.getByRole("list", { name: fourth.title }));
        expect(
          family.getAllByRole("link").map((link) => link.getAttribute("href")),
        ).toEqual(fourth.items.map((item) => item.href));
      };
      checkFamily(products);
      resize(false);
      fireEvent.click(
        screen.getByRole("button", { name: "Open navigation menu" }),
      );
      const dialog = within(screen.getByRole("dialog"));
      fireEvent.click(dialog.getByRole("button", { name: "Products" }));
      checkFamily(dialog);
    } finally {
      groups.mockRestore();
    }
  });

  it("starts hidden, does not open on focus, and toggles on the first click", () => {
    render(<Fixture />);
    act(() => trigger().focus());
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(panel()).not.toBeVisible();
    expect(
      screen.queryByRole("link", { name: /^UI Library\b/ }),
    ).not.toBeInTheDocument();
    fireEvent.click(trigger());
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(panel()).toBeVisible();
    fireEvent.click(trigger());
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(panel()).not.toBeVisible();
  });

  it("selects a theme from the keyboard and returns focus on Escape", async () => {
    render(<Fixture />);
    const appearanceTrigger = screen.getByRole("button", {
      name: "Appearance",
    });
    appearanceTrigger.focus();
    fireEvent.keyDown(appearanceTrigger, { key: "ArrowDown" });
    const menu = within(screen.getByRole("menu", { name: "Appearance" }));
    const dark = menu.getByRole("menuitemradio", { name: "Dark" });
    act(() => dark.focus());
    fireEvent.keyDown(dark, { key: "Enter" });
    expect(appearance.setTheme).toHaveBeenLastCalledWith("dark");
    fireEvent.keyDown(dark, { key: "Escape" });
    await waitFor(() => expect(appearanceTrigger).toHaveFocus());
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("closes on Escape and restores focus to the disclosure trigger", () => {
    render(<Fixture />);
    const products = openProducts();
    const link = products.getByRole("link", { name: /^UI Library\b/ });
    act(() => link.focus());
    fireEvent.keyDown(link, { key: "Escape" });
    expect(trigger()).toHaveFocus();
    expect(panel()).not.toBeVisible();
  });

  it("keeps focus inside the panel on pointer movement and closes when focus leaves without stealing it", () => {
    render(<Fixture />);
    const link = openProducts().getByRole("link", { name: /^UI Library\b/ });
    act(() => link.focus());
    fireEvent.mouseLeave(panel());
    expect(panel()).toBeVisible();
    expect(link).toHaveFocus();
    const outside = screen.getByRole("link", { name: "Outside navigation" });
    act(() => outside.focus());
    expect(panel()).not.toBeVisible();
    expect(outside).toHaveFocus();
  });

  it("closes on outside pointer interaction and releases the document listener", () => {
    const remove = vi.spyOn(document, "removeEventListener");
    const { container } = render(<Fixture />);
    const backdrop = container.querySelector(
      '[data-slot="navigation-backdrop"]',
    )!;
    expect(backdrop).not.toBeVisible();
    openProducts();
    expect(backdrop).toBeVisible();
    fireEvent.pointerDown(screen.getByRole("heading", { level: 1 }));
    expect(panel()).not.toBeVisible();
    expect(backdrop).not.toBeVisible();
    openResources();
    expect(backdrop).toBeVisible();
    fireEvent.keyDown(resourcesTrigger(), { key: "Escape" });
    expect(backdrop).not.toBeVisible();
    expect(remove.mock.calls.some(([name]) => name === "pointerdown")).toBe(
      true,
    );
    remove.mockRestore();
  });

  it.each([
    ["/ui/examples", "/ui/examples"],
    ["/ui/components", "/ui/components"],
    ["/blocks", "/blocks"],
    ["/ui-pro", "/ui-pro"],
    ["/ui-pro/projects", "/ui-pro"],
    ["/templates/kitebase", "/templates/kitebase"],
    ["/templates/na-ai-landing", "/templates/na-ai-landing"],
    ["/tools/theme-builder", "/tools/theme-builder"],
    ["/templates", "/templates"],
  ])(
    "keeps only the most-specific product destination current at %s",
    (path, destination) => {
      route.pathname = `${path}/details`;
      render(<Fixture />);
      expect(trigger()).toHaveAttribute("data-active", "true");
      openProducts();
      const current = panel().querySelectorAll('[aria-current="page"]');
      expect(current).toHaveLength(1);
      expect(current[0]).toHaveAttribute("href", destination);
    },
  );

  it.each([
    "/starters",
    "/starters/pro",
    "/starters/mobile",
    "/starters/fullstack",
    "/starters/free",
  ])(
    "highlights Products and identifies the current starter at %s",
    (pathname) => {
      route.pathname = pathname;
      render(<Fixture />);
      const primary = within(
        screen.getByRole("navigation", { name: "Primary" }),
      );
      expect(trigger()).toHaveAttribute("data-active", "true");
      expect(primary.queryAllByRole("link", { current: "page" })).toEqual([]);
      openProducts();
      expect(primary.getByRole("link", { current: "page" })).toHaveAttribute(
        "href",
        pathname,
      );
    },
  );

  it.each([
    { path: "/pricing", label: "Pricing" },
    { path: "/pricing/details", label: "Pricing" },
    { path: "/docs", label: "Docs" },
    { path: "/docs/ui/button", label: "Docs" },
  ])("highlights only the primary destination at $path", ({ path, label }) => {
    route.pathname = path;
    render(<Fixture />);
    const primary = within(screen.getByRole("navigation", { name: "Primary" }));
    const current = primary.getByRole("link", { name: label });
    expect(current).toHaveAttribute("aria-current", "page");
    expect(primary.getAllByRole("link", { current: "page" })).toEqual([
      current,
    ]);
    expect(trigger()).not.toHaveAttribute("data-active");

    openProducts();
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(primary.getAllByRole("link", { current: "page" })).toEqual([
      current,
    ]);
    expect(trigger()).not.toHaveAttribute("data-active");
    fireEvent.keyDown(trigger(), { key: "Escape" });
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(trigger()).not.toHaveAttribute("data-active");
    expect(current).toHaveAttribute("aria-current", "page");
  });

  it("groups the Explorer and editorial pages in Resources with a single desktop panel open", () => {
    render(<Fixture />);
    expect(resourcesPanel()).not.toBeVisible();
    expect(
      screen.queryByRole("link", { name: /^Guides/ }),
    ).not.toBeInTheDocument();
    openProducts();
    const resources = openResources();
    expect(panel()).not.toBeVisible();
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(resourcesTrigger()).toHaveAttribute("aria-expanded", "true");
    expect(RESOURCE_MENU_ITEMS.map((item) => item.label)).toEqual([
      "Docs",
      "Guides",
      "UI Explorer",
      "Demos",
      "Blog",
      "Changelog",
      "Product releases",
      "Roadmap",
    ]);
    for (const item of RESOURCE_MENU_ITEMS) {
      expect(
        resources.getByRole("link", { name: new RegExp(`^${item.label}`) }),
      ).toHaveAttribute("href", item.href);
    }
    for (const group of RESOURCE_MENU_GROUPS) {
      const links = within(
        resources.getByRole("list", { name: group.title }),
      ).getAllByRole("link");
      expect(links.map((link) => link.getAttribute("href"))).toEqual(
        group.items.map((item) => item.href),
      );
    }
    const company = within(resources.getByRole("list", { name: "Company" }));
    expect(
      company.getAllByRole("link").map((link) => link.getAttribute("href")),
    ).toEqual(PYCOLORS_NAV_ITEMS.map((item) => item.href));
    const explorer = resources.getByRole("link", {
      name: "UI Explorer Try component variants and states",
    });
    expect(explorer).toHaveAttribute("href", "https://ui.pycolors.io/");
    expect(explorer).toHaveAttribute("target", "_blank");
    expect(explorer).toHaveAttribute("rel", "noopener noreferrer");
    expect(explorer).toHaveAccessibleDescription("Opens in a new tab");
    const github = company.getByRole("link", { name: "GitHub" });
    expect(github).toHaveAttribute("target", "_blank");
    expect(github).toHaveAttribute("rel", "noreferrer noopener");
    expect(resources.queryByRole("menu")).not.toBeInTheDocument();
    openProducts();
    expect(resourcesPanel()).not.toBeVisible();
    expect(panel()).toBeVisible();
    openResources();
    fireEvent.click(resourcesTrigger());
    expect(resourcesPanel()).not.toBeVisible();
    expect(panel()).not.toBeVisible();
  });

  it("returns focus to Resources on Escape and dismisses on outside focus or pointer interaction", () => {
    render(<Fixture />);
    const guides = openResources().getByRole("link", { name: /^Guides/ });
    act(() => guides.focus());
    fireEvent.keyDown(guides, { key: "Escape" });
    expect(resourcesPanel()).not.toBeVisible();
    expect(resourcesTrigger()).toHaveFocus();
    openResources();
    act(() => guides.focus());
    const outside = screen.getByRole("link", { name: "Outside navigation" });
    act(() => outside.focus());
    expect(resourcesPanel()).not.toBeVisible();
    expect(outside).toHaveFocus();
    openResources();
    fireEvent.pointerDown(
      screen.getByRole("heading", { name: "Example page" }),
    );
    expect(resourcesPanel()).not.toBeVisible();
  });

  it.each([
    ["/demo", "/demo"],
    ["/services", "/services"],
    ["/services/implementation", "/services"],
    ["/guides/getting-started", "/guides"],
    ["/blog/product-update", "/blog"],
    ["/changelog", "/changelog"],
    ["/product-releases", "/product-releases"],
    ["/roadmap", "/roadmap"],
    ["/open-source", "/open-source"],
    ["/about", "/about"],
    ["/contact", "/contact"],
  ])(
    "marks the Resources destination at %s without highlighting Products",
    (path, href) => {
      route.pathname = path;
      render(<Fixture />);
      expect(resourcesTrigger()).toHaveAttribute("data-active", "true");
      expect(trigger()).not.toHaveAttribute("data-active");
      openResources();
      const current = resourcesPanel().querySelectorAll(
        '[aria-current="page"]',
      );
      expect(current).toHaveLength(1);
      expect(current[0]).toHaveAttribute("href", href);
    },
  );

  it("preserves modifier-clicks in Resources and closes on same-tab links, route changes and responsive changes", () => {
    const { rerender } = render(<Fixture />);
    const guides = openResources().getByRole("link", { name: /^Guides/ });
    fireEvent.click(guides, { metaKey: true });
    expect(resourcesPanel()).toBeVisible();
    fireEvent.click(guides, { ctrlKey: true });
    expect(resourcesPanel()).toBeVisible();
    fireEvent.click(guides);
    expect(resourcesPanel()).not.toBeVisible();
    openResources();
    route.pathname = "/blog";
    rerender(<Fixture />);
    expect(resourcesPanel()).not.toBeVisible();
    openResources();
    act(() => guides.focus());
    resize(false);
    expect(resourcesPanel()).not.toBeVisible();
    expect(
      screen.getByRole("button", { name: "Open navigation menu" }),
    ).toHaveFocus();
  });

  it("closes on route changes and preserves modifier-click and native anchors", () => {
    const { rerender } = render(<Fixture />);
    const link = openProducts().getByRole("link", { name: /^UI Library\b/ });
    fireEvent.click(link, { ctrlKey: true });
    expect(panel()).toBeVisible();
    fireEvent.click(link, { metaKey: true });
    expect(panel()).toBeVisible();
    expect(link.tagName).toBe("A");
    route.pathname = "/blocks";
    rerender(<Fixture />);
    expect(panel()).not.toBeVisible();
    openProducts();
    fireEvent.click(
      within(panel()).getByRole("link", { name: /^UI Library\b/ }),
    );
    expect(panel()).not.toBeVisible();
  });

  it("opens a modal with the same products, resources and supplied docs links, then restores focus", async () => {
    media.matches = false;
    render(
      <Fixture
        docsLinks={[
          { label: "Install UI", href: "/docs/ui/installation" },
          { label: "Components shortcut", href: "/ui/components" },
          { label: "Theme Builder shortcut", href: "/tools/theme-builder" },
          { label: "Compare starters", href: "/starters" },
          { label: "Demos", href: "/demo" },
        ]}
      />,
    );
    const open = screen.getByRole("button", { name: "Open navigation menu" });
    act(() => open.focus());
    fireEvent.click(open);
    const dialog = await screen.findByRole("dialog", {
      name: "Explore PyColors",
    });
    const nav = within(dialog);
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toBeVisible();
    // Products and Resources start collapsed unless they hold the current page.
    for (const name of ["Products", "Resources"]) {
      const section = nav.getByRole("button", { name });
      expect(section).toHaveAttribute("aria-expanded", "false");
      fireEvent.click(section);
      expect(section).toHaveAttribute("aria-expanded", "true");
    }
    const destinations = new Set(
      nav.getAllByRole("link").map((link) => link.getAttribute("href")),
    );
    for (const item of [
      ...PRODUCT_MENU_GROUPS.flatMap((group) => group.items),
      ...MOBILE_BROWSE_NAV_ITEMS,
      ...RESOURCE_NAV_ITEMS,
    ])
      expect(destinations.has(item.href)).toBe(true);
    expect(nav.queryByRole("link", { name: "SaaS starters" })).toBeNull();
    expect(nav.getByRole("link", { name: "Compare Starters" })).toHaveAttribute(
      "href",
      "/starters",
    );
    expect(dialog.querySelectorAll('a[href="/starters"]')).toHaveLength(1);
    expect(dialog.querySelectorAll('a[href="/demo"]')).toHaveLength(1);
    const productNavigation = within(
      nav.getByRole("navigation", { name: "Products" }),
    );
    const mobileProducts = productNavigation.getAllByRole("link");
    expect(mobileProducts.map((link) => link.getAttribute("href"))).toEqual([
      ...PRODUCT_MENU_GROUPS.flatMap((group) =>
        group.items.map((item) => item.href),
      ),
      ...PRODUCT_MENU_QUICK_LINKS.map((item) => item.href),
      PRODUCT_MENU_DEMO.href,
    ]);
    expect(mobileProducts).toHaveLength(17);
    const interfaceList = within(
      productNavigation.getByRole("list", { name: "PyColors UI" }),
    );
    expect(
      interfaceList
        .getAllByRole("listitem")
        .map((row) => within(row).getByRole("link").getAttribute("href")),
    ).toEqual(["/ui", "/ui/components", "/blocks", "/ui-pro"]);
    expect(
      interfaceList.getByRole("link", { name: "Components" }),
    ).toHaveAttribute("href", "/ui/components");
    expect(dialog.querySelectorAll('a[href="/ui/components"]')).toHaveLength(1);
    const themeBuilder = productNavigation.getByRole("link", {
      name: "Theme Builder",
    });
    expect(themeBuilder).toHaveAccessibleDescription("Python & Plotly");
    expect(themeBuilder).toHaveAttribute("href", "/tools/theme-builder");
    expect(
      within(themeBuilder.closest("ul")!)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual(PRODUCT_MENU_QUICK_LINKS.map((item) => item.href));
    expect(
      dialog.querySelectorAll('a[href="/tools/theme-builder"]'),
    ).toHaveLength(1);
    expect(nav.getAllByRole("link", { name: "Services" })).toHaveLength(1);
    const resourceNavigation = within(
      nav.getByRole("navigation", { name: "Resources" }),
    );
    expect(
      resourceNavigation.getByRole("link", { name: "Services" }),
    ).toHaveAttribute("href", "/services");
    expect(
      resourceNavigation.queryByRole("link", { name: "Demos" }),
    ).not.toBeInTheDocument();
    expect(
      nav.getByRole("link", { name: "Explore the demos" }),
    ).toHaveAttribute("href", "/demo");
    expect(nav.getByRole("link", { name: "Install UI" })).toHaveAttribute(
      "href",
      "/docs/ui/installation",
    );
    expect(nav.getByRole("link", { name: "GitHub" })).toHaveAttribute(
      "target",
      "_blank",
    );
    expect(nav.getByRole("link", { name: "GitHub" })).toHaveAttribute(
      "rel",
      "noreferrer noopener",
    );
    expect(
      screen.queryByRole("link", { name: "Outside navigation" }),
    ).not.toBeInTheDocument();
    expect(getComputedStyle(document.body).overflow).toBe("hidden");
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    await waitFor(() => expect(open).toHaveFocus());
    expect(getComputedStyle(document.body).overflow).not.toBe("hidden");
  });

  it.each([
    "/ui/examples",
    "/ui/components",
    "/tools/theme-builder",
    "/starters",
    "/starters/pro",
    "/starters/free",
    "/templates/kitebase",
    "/pricing",
    "/demo",
  ])(
    "keeps %s directly accessible and current in mobile navigation",
    async (href) => {
      media.matches = false;
      route.pathname = href;
      render(<Fixture />);
      fireEvent.click(
        screen.getByRole("button", { name: "Open navigation menu" }),
      );
      const dialog = await screen.findByRole("dialog");
      expect(
        within(dialog).getByRole("link", { current: "page" }),
      ).toHaveAttribute("href", href);
      expect(
        within(dialog).getByRole("link", { name: "Pricing" }),
      ).toHaveAttribute("href", "/pricing");
    },
  );

  it("dismisses mobile navigation on an ordinary link or route change, while modifier-click keeps it open", async () => {
    media.matches = false;
    const { rerender } = render(<Fixture />);
    fireEvent.click(
      screen.getByRole("button", { name: "Open navigation menu" }),
    );
    const dialog = await screen.findByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Products" }));
    const link = within(dialog).getByRole("link", { name: "UI Library" });
    fireEvent.click(link, { metaKey: true });
    expect(dialog).toBeVisible();
    fireEvent.click(link);
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Open navigation menu" }),
    );
    route.pathname = "/blocks";
    rerender(<Fixture />);
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  });

  it("releases the modal and restores a visible focus target when resized to desktop", async () => {
    media.matches = false;
    render(<Fixture />);
    fireEvent.click(
      screen.getByRole("button", { name: "Open navigation menu" }),
    );
    await screen.findByRole("dialog");
    resize(true);
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    await waitFor(() => expect(trigger()).toHaveFocus());
    expect(getComputedStyle(document.body).overflow).not.toBe("hidden");
    const link = openProducts().getByRole("link", { name: /^UI Library\b/ });
    act(() => link.focus());
    resize(false);
    expect(panel()).not.toBeVisible();
    expect(
      screen.getByRole("button", { name: "Open navigation menu" }),
    ).toHaveFocus();
  });

  it("cleans scroll locks and listeners on unmount and keeps disclosure IDs unique", async () => {
    media.matches = false;
    document.body.style.overflow = "scroll";
    const { unmount } = render(<Fixture />);
    fireEvent.click(
      screen.getByRole("button", { name: "Open navigation menu" }),
    );
    await screen.findByRole("dialog");
    unmount();
    await waitFor(() =>
      expect(getComputedStyle(document.body).overflow).toBe("scroll"),
    );
    expect(media.removeEventListener).toHaveBeenCalledWith(
      "change",
      onBreakpointChange,
    );
    render(
      <>
        <SiteHeader />
        <SiteHeader />
      </>,
    );
    const ids = Array.from(
      document.querySelectorAll("[id]"),
      (element) => element.id,
    );
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("preserves the documentation layout contract", () => {
    expect(baseOptions()).toMatchObject({
      nav: { enabled: false, transparentMode: "none" },
      searchToggle: { enabled: false },
      themeSwitch: { enabled: false },
    });
    expect(
      layoutLinks.map((item) => ("url" in item ? item.url : undefined)),
    ).toEqual(
      PRIMARY_NAV_ITEMS.flatMap((item) => ("href" in item ? [item.href] : [])),
    );
  });

  it("has no axe violations in closed, disclosed and modal states", async () => {
    const { container } = render(<Fixture />);
    await expect(axe(container)).resolves.toHaveNoViolations();
    openProducts();
    await expect(axe(container)).resolves.toHaveNoViolations();
    fireEvent.click(trigger());
    openResources();
    await expect(axe(container)).resolves.toHaveNoViolations();
    fireEvent.click(resourcesTrigger());
    media.matches = false;
    fireEvent.click(
      screen.getByRole("button", { name: "Open navigation menu" }),
    );
    const dialog = await screen.findByRole("dialog");
    await expect(axe(dialog)).resolves.toHaveNoViolations();
    fireEvent.click(within(dialog).getByRole("button", { name: "Products" }));
    await expect(axe(dialog)).resolves.toHaveNoViolations();
  });
});
