import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import DemoPage, {
  generateMetadata as getLocalizedMetadata0,
} from "@/app/[locale]/(site)/demo/page";

const metadata = await getLocalizedMetadata0({
  params: Promise.resolve({ locale: "en" }),
});

const analytics = vi.hoisted(() => ({ track: vi.fn() }));
vi.mock("@vercel/analytics", () => analytics);
afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("starter demo discovery", () => {
  it("prioritizes the connected Pro demo while keeping the Free frontend clearly separate", () => {
    vi.stubEnv("NEXT_PUBLIC_STARTER_PRO_DEMO_URL", "");
    render(<DemoPage />);
    expect(metadata.alternates).toMatchObject({ canonical: "/demo" });
    expect(screen.getByRole("main")).toHaveAttribute("id", "content");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    const free = screen.getByRole("article", { name: "Starter Free" });
    const pro = screen.getByRole("article", { name: "Starter Pro" });
    expect(free).toHaveTextContent("No real accounts, database or payments");
    expect(pro).toHaveTextContent("saved workspace changes");
    expect(pro).toHaveTextContent("No card, charge or subscription is created");
    expect(screen.getAllByRole("article")[0]).toBe(pro);
    expect(
      within(free).getByRole("link", { name: "Open Free demo" }),
    ).toHaveAttribute("href", "https://starter-demo.pycolors.io/");
    expect(
      within(pro).getByRole("link", { name: "Open Pro demo" }),
    ).toHaveAttribute(
      "href",
      "https://pro-demo.pycolors.io/demo?destination=%2Fdashboard",
    );
    expect(
      within(pro).queryByRole("link", { name: "Watch Pro tour" }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("puts a real product capture and the tracked demo action in the hero", () => {
    vi.stubEnv("NEXT_PUBLIC_STARTER_PRO_DEMO_URL", "");
    render(<DemoPage />);
    const capture = document.querySelector("[data-demo-hero]")!;
    const hero = capture.parentElement!;
    expect(within(hero).getByRole("heading", { level: 1 })).toHaveTextContent(
      "See it work. Make it yours.",
    );
    expect(
      within(hero).getByRole("link", { name: "Open Pro demo" }),
    ).toHaveAttribute(
      "href",
      "https://pro-demo.pycolors.io/demo?destination=%2Fdashboard",
    );
    const demo = capture.querySelector('[data-saas-showcase="demo"]')!;
    const desktop = demo.querySelector('[data-device="desktop"]')!;
    expect(desktop.innerHTML).toContain("demo-dashboard-indigo-light-2x.png");
    expect(desktop.innerHTML).toContain("demo-dashboard-indigo-dark-2x.png");
    expect(demo.querySelector('[data-device="front-phone"] img')).toBeTruthy();
    expect(demo.innerHTML).not.toContain("/images/starters/mobile/");
    expect(demo.innerHTML).not.toContain("/concepts/");
    expect(hero).toHaveTextContent("No signup");
    expect(hero).toHaveTextContent("2 hours");
    expect(hero).toHaveTextContent("Simulated");
    const navigation = within(hero).getByRole("navigation", {
      name: "Choose a starter demo",
    });
    const choices = within(navigation).getAllByRole("link");
    expect(choices.map((link) => link.getAttribute("href"))).toEqual([
      "#demo-pro",
      "#demo-mobile",
      "#demo-free",
      "#demo-template",
    ]);
    for (const link of choices) {
      expect(link.querySelector("img")).toHaveAttribute("alt", "");
      const target = document.querySelector(link.getAttribute("href")!);
      expect(target).toHaveAttribute("aria-labelledby");
      expect(target).toHaveAttribute("tabindex", "-1");
    }
    expect(
      screen.getByRole("link", { name: "Explore the source" }),
    ).toHaveAttribute("href", "/starters/pro#purchase");
  });

  it("shows the real native iOS capture and offers source discovery", () => {
    render(<DemoPage />);
    const mobile = screen.getByRole("article", { name: "Starter Pro Mobile" });
    expect(mobile).toHaveAttribute("id", "demo-mobile");
    expect(mobile).toHaveTextContent(
      "Native iOS and Android source with a compatible backend",
    );
    expect(mobile).toHaveTextContent("No Web purchase is required.");
    expect(mobile).toHaveTextContent("iOS simulator");
    expect(mobile).toHaveTextContent("own development environment");
    expect(
      within(mobile).getByRole("link", { name: "Explore Starter Pro Mobile" }),
    ).toHaveAttribute("href", "/starters/mobile");
    expect(
      within(mobile).getByRole("link", { name: "Mobile setup guide" }),
    ).toHaveAttribute("href", "/docs/starter-pro/mobile");
    expect(
      within(mobile).queryByRole("link", { name: /demo|TestFlight|Expo Go/i }),
    ).not.toBeInTheDocument();
    expect(
      within(mobile).getByRole("img", {
        name: "Starter Pro Mobile welcome screen on the iOS simulator",
      }),
    ).toBeVisible();
    expect(existsSync(resolve("content/docs/starter-pro/mobile.mdx"))).toBe(
      true,
    );
  });

  it.each([
    "https://evil.test/demo?token=secret",
    "javascript:alert(1)",
    "https://user:password@evil.test/demo",
    "http://remote.test",
    "https://example.test/unsupported",
  ])("never exposes an invalid Pro target: %s", (value) => {
    vi.stubEnv("NEXT_PUBLIC_STARTER_PRO_DEMO_URL", value);
    render(<DemoPage />);
    expect(
      screen.getAllByRole("link", { name: "Watch Pro tour" }),
    ).toHaveLength(2);
    expect(
      screen.queryByRole("link", { name: "Open Pro demo" }),
    ).not.toBeInTheDocument();
    expect(document.querySelector('nav a[href="#demo-pro"]')).toHaveTextContent(
      "Product tour",
    );
    expect(document.querySelector(`a[href="${value}"]`)).toBeNull();
  });

  it("opens the configured Pro deployment directly and measures only the demo click", () => {
    vi.stubEnv(
      "NEXT_PUBLIC_STARTER_PRO_DEMO_URL",
      "https://pro-demo.pycolors.io/demo",
    );
    render(<DemoPage />);
    const link = screen.getAllByRole("link", { name: "Open Pro demo" })[0]!;
    expect(link).toHaveAttribute(
      "href",
      "https://pro-demo.pycolors.io/demo?destination=%2Fdashboard",
    );
    expect(
      screen.queryByRole("link", { name: "Watch Pro tour" }),
    ).not.toBeInTheDocument();
    link.addEventListener("click", (event) => event.preventDefault());
    fireEvent.click(link);
    expect(analytics.track).toHaveBeenCalledExactlyOnceWith(
      "marketing_to_pro_demo_clicked",
    );
    expect(
      screen.getByRole("article", { name: "Starter Pro" }),
    ).toHaveTextContent("saved workspace changes stay private for two hours");
  });

  it("keeps all three journeys on the configured deployment with allowlisted destinations", () => {
    vi.stubEnv(
      "NEXT_PUBLIC_STARTER_PRO_DEMO_URL",
      "https://demo.example.test/demo",
    );
    render(<DemoPage />);
    for (const [name, destination] of [
      ["Explore dashboard", "/dashboard"],
      ["Explore team workflows", "/admin"],
      ["Preview billing", "/billing"],
    ]) {
      const link = screen.getByRole("link", { name });
      const target = new URL(link.getAttribute("href")!);
      expect(target.origin).toBe("https://demo.example.test");
      expect(target.pathname).toBe("/demo");
      expect(target.searchParams.get("destination")).toBe(destination);
      link.addEventListener("click", (event) => event.preventDefault());
      fireEvent.click(link);
    }
    expect(analytics.track).toHaveBeenCalledTimes(3);
  });

  it("uses existing labelled captures and valid product/comparison destinations", () => {
    vi.stubEnv("NEXT_PUBLIC_STARTER_PRO_DEMO_URL", "");
    render(<DemoPage />);
    for (const [region, product] of [
      ["Starter Pro Mobile", "mobile"],
      ["Starter Free", "free"],
    ]) {
      const offer = screen.getByRole("article", { name: region });
      expect(
        offer.querySelector(`[data-saas-showcase="${product}"] img`),
      ).toBeTruthy();
    }
    const images = document.querySelectorAll<HTMLImageElement>(
      "[data-saas-showcase] img",
    );
    for (const image of images) {
      expect(image).toHaveAttribute("alt");
      const src = new URL(image.src, "https://pycolors.io");
      const asset = src.searchParams.get("url") ?? src.pathname;
      expect(existsSync(resolve("public", asset.slice(1))), asset).toBe(true);
    }
    for (const link of screen.getAllByRole("link")) {
      expect(link).toHaveAccessibleName();
      expect(link.querySelector("a,button")).toBeNull();
      const href = link.getAttribute("href")!;
      if (href.startsWith("/docs/")) continue;
      if (href.startsWith("/"))
        expect(
          existsSync(
            resolve(
              "app/[locale]/(site)",
              href.split("#")[0]!.slice(1),
              "page.tsx",
            ),
          ),
          href,
        ).toBe(true);
    }
    expect(
      screen.getByRole("link", { name: "Compare Free and Pro" }),
    ).toHaveAttribute("href", "/starters");
  });

  it("adds the NA-AI frontend template with its preview, demo and product details", () => {
    render(<DemoPage />);
    const template = screen.getByRole("article", { name: "NA-AI Landing" });
    expect(
      within(template).getByRole("img", {
        name: "NA-AI Landing template homepage",
      }),
    ).toBeVisible();
    expect(template).toHaveTextContent("Landing page template · Demo");
    expect(
      within(template).getByRole("link", { name: "Open live demo" }),
    ).toHaveAttribute("href", "https://na-ai.pycolors.io");
    expect(
      within(template).getByRole("link", { name: "Explore NA-AI Landing" }),
    ).toHaveAttribute("href", "/templates/na-ai-landing");
    for (const image of template.querySelectorAll("img")) {
      const src = new URL(image.getAttribute("src")!, "https://pycolors.io");
      const asset = src.searchParams.get("url") ?? src.pathname;
      expect(existsSync(resolve("public", asset.slice(1))), asset).toBe(true);
    }
  });

  it.each(["", "https://pro-demo.pycolors.io/demo"])(
    "has no automated accessibility violations with configuration %s",
    async (value) => {
      vi.stubEnv("NEXT_PUBLIC_STARTER_PRO_DEMO_URL", value);
      const { container } = render(<DemoPage />);
      expect(await axe(container)).toHaveNoViolations();
    },
  );
});
