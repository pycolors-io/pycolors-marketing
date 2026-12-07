import * as React from "react";
import Link from "next/link";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { Footer, FooterPromotion } from "@/components/footer";
import { FooterAppearance } from "@/components/footer-appearance";
import { proDemoUrl } from "@/lib/pro-demo-url";
import { UI_VERSION, TOKENS_VERSION } from "@/lib/version";

const preference = vi.hoisted(() => ({ theme: "system", setTheme: vi.fn() }));
const navigation = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => navigation,
  usePathname: () => "/",
}));
vi.mock("fumadocs-ui/provider/base", () => ({ useTheme: () => preference }));
vi.mock("@/components/logo", () => ({
  Logo: () => (
    <Link href="/" aria-label="PyColors">
      pycolors
    </Link>
  ),
}));

beforeEach(() => {
  preference.theme = "system";
  preference.setTheme.mockClear();
  navigation.push.mockClear();
  vi.stubGlobal("scrollY", 1200);
  vi.spyOn(window, "matchMedia").mockImplementation((media) => ({
    media,
    matches: media === "(min-width: 48rem)",
    onchange: null,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent: () => true,
  }));
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

describe("marketing footer", () => {
  it("keeps every destination in the server-rendered directory and folds mobile groups progressively", () => {
    const server = document.createElement("div");
    server.innerHTML = renderToString(<Footer />);
    const serverGroups = server.querySelectorAll("details[data-footer-group]");
    const hrefs = Array.from(server.querySelectorAll("a"), (link) =>
      link.getAttribute("href"),
    );
    expect(serverGroups).toHaveLength(12);
    expect(hrefs).toHaveLength(107);
    for (const group of serverGroups) expect(group).toHaveAttribute("open");

    vi.mocked(window.matchMedia).mockReturnValue({
      ...window.matchMedia("(min-width: 48rem)"),
      matches: false,
    });
    const { container } = render(<Footer />);
    const groups = container.querySelectorAll<HTMLDetailsElement>(
      "details[data-footer-group]",
    );
    for (const group of groups) expect(group.open).toBe(false);
    expect(
      Array.from(container.querySelectorAll("a"), (link) =>
        link.getAttribute("href"),
      ),
    ).toEqual(hrefs);
    const products = screen.getByRole("navigation", {
      name: "Footer Products",
    });
    expect(
      within(products).getByRole("link", { name: "UI Library" }),
    ).not.toBeVisible();
    const summary = products.querySelector("summary")!;
    summary.focus();
    fireEvent.click(summary);
    expect(
      within(products).getByRole("link", { name: "UI Library" }),
    ).toBeVisible();
    expect(summary).toHaveFocus();
    expect(navigation.push).not.toHaveBeenCalled();
  });

  it("opens desktop groups on resize and never folds a focused link on mobile", () => {
    const listeners = new Set<() => void>();
    const desktop: MediaQueryList = {
      ...window.matchMedia("(min-width: 48rem)"),
      matches: false,
      addEventListener: vi.fn((_type, listener) =>
        listeners.add(listener as () => void),
      ),
      removeEventListener: vi.fn((_type, listener) =>
        listeners.delete(listener as () => void),
      ),
    };
    vi.mocked(window.matchMedia).mockReturnValue(desktop);
    const { container, unmount } = render(<Footer />);
    const groups = container.querySelectorAll<HTMLDetailsElement>(
      "details[data-footer-group]",
    );
    expect(listeners.size).toBe(12);
    act(() => {
      Object.assign(desktop, { matches: true });
      for (const listener of listeners) listener();
    });
    for (const group of groups) expect(group.open).toBe(true);
    const products = screen.getByRole("navigation", {
      name: "Footer Products",
    });
    const link = within(products).getByRole("link", { name: "UI Library" });
    link.focus();
    act(() => {
      Object.assign(desktop, { matches: false });
      for (const listener of listeners) listener();
    });
    expect(link).toHaveFocus();
    expect(link).toBeVisible();
    expect(Array.from(groups, (group) => group.open)).toEqual([
      true,
      ...Array(11).fill(false),
    ]);
    unmount();
    expect(listeners.size).toBe(0);
    expect(desktop.removeEventListener).toHaveBeenCalledTimes(12);
  });

  it("marks the portaled language menu as footer-only and restores trigger focus on Escape", async () => {
    render(<Footer />);
    const trigger = screen.getByRole("button", { name: "Language: English" });
    trigger.focus();
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    const menu = await screen.findByRole("menu");
    expect(menu).toHaveAttribute("data-variant", "footer");
    expect(menu).not.toHaveAttribute("data-native-navigation");
    for (const link of menu.querySelectorAll("a"))
      expect(link).toHaveAttribute("data-native-navigation");
    fireEvent.keyDown(menu, { key: "Escape" });
    await waitFor(() =>
      expect(screen.queryByRole("menu")).not.toBeInTheDocument(),
    );
    await waitFor(() => expect(trigger).toHaveFocus());
    expect(preference.setTheme).not.toHaveBeenCalled();
    expect(navigation.push).not.toHaveBeenCalled();
  });

  it("keeps product discovery, comparison, support and legal destinations reachable", () => {
    render(
      <>
        <FooterPromotion />
        <Footer />
      </>,
    );
    const footer = screen.getByRole("contentinfo", {
      name: "PyColors site footer",
    });
    expect(
      within(footer).getByRole("button", { name: "Language: English" }),
    ).toHaveTextContent("English");
    const invitation = screen.getByRole("region", {
      name: "Your next product starts here.",
    });
    expect(within(invitation).getByRole("heading", { level: 2 })).toBeVisible();
    expect(footer).not.toContainElement(invitation);
    expect(
      invitation.compareDocumentPosition(footer) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    const startingPoints = within(invitation).getByRole("navigation", {
      name: "Choose your starting point",
    });
    expect(
      within(startingPoints)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual(["/ui", "/blocks", "/templates", "/starters"]);
    expect(within(startingPoints).getByRole("list")).toBeVisible();
    expect(within(startingPoints).getAllByRole("listitem")).toHaveLength(4);
    for (const product of [
      "PyColors UI",
      "Blocks",
      "Templates",
      "SaaS starters",
    ]) {
      expect(
        within(startingPoints).getByRole("link", { name: new RegExp(product) }),
      ).toBeVisible();
    }
    for (const group of [
      "Products",
      "UI",
      "Blocks",
      "Design System",
      "Starter Free",
      "Starter Pro",
      "Templates",
      "Guides",
      "Registry",
      "Resources",
      "Compare",
      "Company",
    ]) {
      const nav = within(footer).getByRole("navigation", {
        name: `Footer ${group}`,
      });
      expect(
        within(nav).getByRole("heading", { name: group, level: 2 }),
      ).toBeVisible();
      expect(within(nav).getByRole("list")).toBeVisible();
    }
    const expected = [
      "/ui",
      "/blocks",
      "/tools/theme-builder",
      "/starters/free",
      "/starters/pro",
      "/templates",
      "/templates/na-ai-landing",
      "/starters/mobile",
      "/starters/fullstack",
      "/docs",
      "/demo",
      "/guides",
      "/ui/examples",
      "/ui/patterns",
      "/blog",
      "/product-releases",
      "/changelog",
      "/roadmap",
      "/pricing",
      "/starters",
      "/compare/build-vs-buy",
      "/upgrade",
      "/open-source",
      "/about",
      "/contact",
      "/orders/support",
      "/orders/recover",
      "/license",
      "/terms",
      "/privacy",
    ];
    const ui = within(footer).getByRole("navigation", { name: "Footer UI" });
    const uiLinks = within(ui).getAllByRole("link");
    expect(uiLinks.at(-2)).toHaveTextContent("AI Composer");
    expect(uiLinks.at(-1)).toHaveAccessibleName("View all components");
    expect(uiLinks.at(-1)).toHaveAttribute("href", "/ui/components");
    const blocks = within(footer).getByRole("navigation", {
      name: "Footer Blocks",
    });
    expect(
      within(blocks).getByRole("link", { name: "View all blocks" }),
    ).toHaveAttribute("href", "/blocks");
    const products = within(footer).getByRole("navigation", {
      name: "Footer Products",
    });
    expect(
      within(products).getByRole("link", { name: "PyColors UI Pro" }),
    ).toHaveAttribute("href", "/ui-pro");
    expect(
      within(products).getByRole("link", {
        name: "Starter Pro Mobile",
      }),
    ).toHaveAttribute("href", "/starters/mobile");
    const templates = within(footer).getByRole("navigation", {
      name: "Footer Templates",
    });
    expect(
      within(templates).getByRole("link", {
        name: "NA-AI Landing",
      }),
    ).toHaveAttribute("href", "/templates/na-ai-landing");
    const designSystem = within(footer).getByRole("navigation", {
      name: "Footer Design System",
    });
    expect(
      within(designSystem).getByRole("link", { name: "UI examples" }),
    ).toHaveAttribute("href", "/ui/examples");
    expect(
      within(designSystem).getByRole("link", { name: "Patterns" }),
    ).toHaveAttribute("href", "/ui/patterns");
    const links = within(footer).getAllByRole("link");
    const explorer = within(footer).getByRole("link", { name: "UI Explorer" });
    expect(explorer).toHaveAttribute("href", "https://ui.pycolors.io/");
    expect(explorer).toHaveAttribute("target", "_blank");
    expect(explorer).toHaveAttribute("rel", "noopener noreferrer");
    expect(explorer).toHaveAccessibleDescription("Opens in a new tab");
    expect(links.map((link) => link.getAttribute("href"))).toEqual(
      expect.arrayContaining(expected),
    );
    for (const href of expected.filter((href) => href !== "/docs")) {
      expect(
        existsSync(resolve("app/[locale]/(site)", href.slice(1), "page.tsx")),
        href,
      ).toBe(true);
    }
    for (const link of links) {
      expect(link).toHaveAccessibleName();
      expect(link.querySelector("a,button")).toBeNull();
    }
    expect(
      within(invitation).getByRole("link", { name: "Explore Starter Pro" }),
    ).toHaveAttribute("href", "/starters/pro");
    expect(
      within(invitation).getByRole("link", { name: "Compare products" }),
    ).toHaveAttribute("href", "/pricing");
    expect(
      within(footer).getByRole("link", { name: "Contact" }),
    ).toHaveAttribute("href", "/contact");
    const legal = within(footer).getByRole("navigation", {
      name: "Footer legal information",
    });
    expect(
      within(legal)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual(["/license", "/terms", "/privacy"]);
  });

  it("labels external repositories and connects version information to release history", () => {
    render(<Footer />);
    const repos = screen.getByRole("navigation", {
      name: "PyColors on GitHub",
    });
    expect(within(repos).getAllByRole("link")).toHaveLength(2);
    for (const link of within(repos).getAllByRole("link")) {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
      expect(link).toHaveAccessibleName(/opens in a new tab/);
    }
    expect(
      screen.getByRole("link", {
        name: `Release history: UI ${UI_VERSION}, Tokens ${TOKENS_VERSION}`,
      }),
    ).toHaveAttribute("href", "/changelog");
  });

  it("pairs each selected product example with its capture and demo", () => {
    render(<FooterPromotion />);
    const preview = within(screen.getByRole("figure"));
    const cases = [
      [
        "Dashboard",
        "Starter Pro Web",
        "Starter Pro dashboard with sample projects and workspace metrics",
        proDemoUrl() ?? "/demo#demo-pro",
      ],
      [
        "Onboarding",
        "PyColors Blocks",
        "Onboarding checklist",
        "/blocks/account/onboarding-checklist/preview",
      ],
      [
        "Template",
        "NA-AI Landing",
        "NA-AI Landing template homepage",
        "https://na-ai.pycolors.io",
      ],
    ] as const;
    expect(preview.getByRole("radio", { name: "Dashboard" })).toBeChecked();
    for (const [label, title, alt, href] of cases) {
      const radio = preview.getByRole("radio", { name: label });
      fireEvent.click(radio);
      expect(radio).toBeChecked();
      expect(preview.getByText(title)).toBeVisible();
      expect(preview.getAllByRole("img")).toHaveLength(1);
      expect(preview.getByRole("img", { name: alt })).toHaveAttribute(
        "loading",
        "lazy",
      );
      expect(preview.getByRole("link")).toHaveAttribute("href", href);
    }
  });

  it("changes the shared theme preference and exposes the selected option", () => {
    const { rerender } = render(<FooterAppearance />);
    const controls = screen.getByRole("group", { name: "Color theme" });
    for (const [value, label] of [
      ["light", "Light theme"],
      ["dark", "Dark theme"],
      ["system", "System theme"],
    ]) {
      const button = within(controls).getByRole("button", { name: label });
      fireEvent.click(button);
      expect(preference.setTheme).toHaveBeenLastCalledWith(value);
      preference.theme = value!;
      rerender(<FooterAppearance />);
      expect(button).toHaveAttribute("aria-pressed", "true");
      expect(
        within(controls).getAllByRole("button", { pressed: true }),
      ).toHaveLength(1);
    }
  });

  it("returns to the top when reselecting the current page, including the home logo", () => {
    const scroll = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    render(<Footer />);

    for (const [path, name] of [
      ["/terms", "Terms"],
      ["/", "PyColors"],
    ]) {
      window.history.replaceState(null, "", path!);
      vi.stubGlobal("scrollY", 1200);
      const link = screen.getByRole("link", { name });
      link.addEventListener("click", (event) => event.preventDefault());
      fireEvent.click(link);
      expect(scroll).toHaveBeenLastCalledWith({
        top: 0,
        left: 0,
        behavior: "smooth",
      });
      expect(navigation.push).not.toHaveBeenCalled();
      scroll.mockClear();
    }
  });

  it("preserves modified clicks, downloads, anchors and external links", () => {
    const scroll = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    window.history.replaceState(null, "", "/terms");
    render(<Footer />);
    const link = screen.getByRole("link", { name: "Terms" });
    link.addEventListener("click", (event) => event.preventDefault());

    for (const modifier of ["metaKey", "ctrlKey", "shiftKey", "altKey"]) {
      fireEvent.click(link, { [modifier]: true });
    }
    fireEvent.click(link, { button: 1 });
    link.setAttribute("target", "_blank");
    fireEvent.click(link);
    link.removeAttribute("target");
    link.setAttribute("download", "terms.html");
    fireEvent.click(link);
    link.removeAttribute("download");
    link.setAttribute("data-native-navigation", "");
    link.setAttribute("href", "/fr/conditions");
    fireEvent.click(link);
    link.removeAttribute("data-native-navigation");
    link.setAttribute("href", "/terms#company");
    fireEvent.click(link);
    link.setAttribute("href", "https://github.com/pycolors-io");
    fireEvent.click(link);
    expect(scroll).not.toHaveBeenCalled();
    expect(navigation.push).not.toHaveBeenCalled();
  });

  it("opens the destination immediately while starting the smooth return to the top", () => {
    const scroll = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    render(<Footer />);
    fireEvent.click(screen.getByRole("link", { name: "Contact" }));
    expect(scroll).toHaveBeenCalledWith({
      top: 0,
      left: 0,
      behavior: "smooth",
    });
    expect(navigation.push).toHaveBeenCalledExactlyOnceWith("/contact", {
      scroll: false,
    });
  });

  it("skips animation for reduced motion and navigates without a delay", () => {
    const scroll = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    vi.spyOn(window, "matchMedia").mockReturnValue({
      ...window.matchMedia("(prefers-reduced-motion: reduce)"),
      matches: true,
    });
    render(<Footer />);
    fireEvent.click(screen.getByRole("link", { name: "Pricing" }));
    expect(scroll).toHaveBeenCalledWith({
      top: 0,
      left: 0,
      behavior: "instant",
    });
    expect(navigation.push).toHaveBeenCalledExactlyOnceWith("/pricing", {
      scroll: false,
    });
  });

  it("renders stable controls on the server before the saved preference is known", () => {
    const html = renderToString(<FooterAppearance />);
    const container = document.createElement("div");
    container.innerHTML = html;
    const buttons = container.querySelectorAll("button");
    expect(
      Array.from(buttons, (button) => button.getAttribute("aria-label")),
    ).toEqual(["Light theme", "Dark theme", "System theme"]);
    for (const button of buttons) {
      expect(button).toHaveAttribute("disabled");
      expect(button).toHaveAttribute("aria-pressed", "false");
    }
  });

  it("has no automated accessibility violations", async () => {
    const { container } = render(
      <>
        <FooterPromotion />
        <Footer />
      </>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
