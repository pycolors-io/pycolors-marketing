import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen, within } from "@testing-library/react";
import { afterAll, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import PatternsPage, {
  generateMetadata as getLocalizedMetadata0,
} from "@/app/[locale]/(site)/ui/patterns/page";

const metadata = await getLocalizedMetadata0({
  params: Promise.resolve({ locale: "en" }),
});

vi.hoisted(() =>
  vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "https://api.example.com"),
);
afterAll(() => vi.unstubAllEnvs());

const patterns = [
  ["Dashboard layout", "dashboard", "/docs/blocks/data/stats-overview"],
  ["Billing page", "billing", "/docs/blocks/commerce/billing-overview"],
  ["Settings page", "settings", "/docs/blocks/account/settings-panel"],
  ["Team management", "team", "/docs/blocks/account/workspace-members"],
  [
    "Application navigation",
    "shell",
    "/docs/blocks/app-shells/responsive-sidebar",
  ],
  ["Plan comparison", "upgrade", "/docs/blocks/commerce/pricing-plans"],
] as const;

describe("UI Patterns page", () => {
  it("preserves the canonical route, active UI navigation, and skip destination", () => {
    render(<PatternsPage />);
    expect(metadata.alternates?.canonical).toBe("/ui/patterns");
    expect(metadata.openGraph?.url).toBe("/ui/patterns");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "SaaS screen patterns",
    );
    expect(screen.getByRole("main")).toHaveAttribute("id", "content");
    expect(screen.getByRole("main")).toHaveAttribute("tabindex", "-1");
    const nav = screen.getByRole("navigation", {
      name: "PyColors UI navigation",
    });
    expect(
      within(nav).getByRole("button", { name: "Browse PyColors UI: Patterns" }),
    ).toHaveAttribute("aria-expanded", "false");
    expect(within(nav).getAllByRole("link")).toHaveLength(1);
    expect(
      screen.getByRole("link", { name: "Explore the patterns" }),
    ).toHaveAttribute("href", "#pattern-library");
    expect(document.getElementById("pattern-library")).toHaveAttribute(
      "tabindex",
      "-1",
    );
  });

  it("connects all six patterns to distinct, existing Block documentation", () => {
    render(<PatternsPage />);
    expect(screen.getAllByRole("article")).toHaveLength(patterns.length);
    const nav = screen.getByRole("navigation", { name: "Pattern categories" });
    for (const [title, id, docs] of patterns) {
      const article = screen.getByRole("article", { name: title });
      expect(article).toHaveAttribute("id", `pattern-${id}`);
      expect(article).toHaveAttribute("tabindex", "-1");
      expect(
        within(article).getByRole("heading", { level: 3 }),
      ).toHaveTextContent(title);
      expect(within(article).getByRole("link")).toHaveAttribute("href", docs);
      expect(within(article).getAllByRole("listitem")).toHaveLength(2);
      expect(within(nav).getByRole("link", { name: title })).toHaveAttribute(
        "href",
        `#pattern-${id}`,
      );
      expect(existsSync(resolve("content", `${docs.slice(1)}.mdx`))).toBe(true);
    }
  });

  it("links the dashboard preview to a recipe using three documented Blocks", () => {
    render(<PatternsPage />);
    const recipe = screen.getByRole("region", {
      name: "Assemble a workspace dashboard",
    });
    expect(
      screen.getByRole("link", { name: "See how to assemble it" }),
    ).toHaveAttribute("href", `#${recipe.id}`);
    expect(recipe).toHaveAttribute("tabindex", "-1");
    const steps = within(within(recipe).getByRole("list")).getAllByRole(
      "listitem",
    );
    const blocks = [
      ["ResponsiveSidebar", "/docs/blocks/app-shells/responsive-sidebar"],
      ["StatsOverview", "/docs/blocks/data/stats-overview"],
      ["DataTable", "/docs/blocks/data/data-table"],
    ] as const;
    expect(steps).toHaveLength(blocks.length);
    for (const [index, [name, path]] of blocks.entries()) {
      expect(within(steps[index]!).getByRole("link", { name })).toHaveAttribute(
        "href",
        path,
      );
      expect(existsSync(resolve("content", `${path.slice(1)}.mdx`))).toBe(true);
    }
  });

  it("shows captures of the documented public Blocks and links to the working resources", () => {
    const { container } = render(<PatternsPage />);
    for (const [title, , docs] of patterns) {
      const block = docs.split("/").at(-1);
      const article = screen.getByRole("article", { name: title });
      for (const theme of ["light", "dark"]) {
        const path = `/images/blocks/${block}-en-${theme}.webp`;
        expect(article.querySelector(`img[src="${path}"]`)).toHaveAttribute(
          "alt",
          "",
        );
        for (const locale of ["en", "fr"]) {
          expect(
            existsSync(
              resolve(
                "public/images/blocks",
                `${block}-${locale}-${theme}.webp`,
              ),
            ),
          ).toBe(true);
        }
      }
    }
    for (const link of screen.getAllByRole("link")) {
      expect(link).toHaveAccessibleName();
      expect(link.querySelector("button,a")).toBeNull();
      const href = link.getAttribute("href")!;
      expect(href).not.toBe("/examples");
      if (href.startsWith("#"))
        expect(container.querySelector(href)).not.toBeNull();
    }
    expect(screen.getByRole("link", { name: "View examples" })).toHaveAttribute(
      "href",
      "/ui/examples",
    );
    expect(
      screen.getByRole("link", { name: "Open Theme Builder" }),
    ).toHaveAttribute("href", "/tools/theme-builder");
    expect(
      screen.getByRole("link", { name: "Read the integration docs" }),
    ).toHaveAttribute("href", "/docs/blocks");
  });

  it("identifies the Starter Pro dashboard capture and the scope of the runnable examples", () => {
    render(<PatternsPage />);
    expect(screen.getByRole("main")).toHaveTextContent(
      "Dashboard preview · Sample data",
    );
    expect(
      screen.getByRole("img", {
        name: /Product studio dashboard with fictional projects/,
      }),
    ).toBeVisible();
    expect(
      screen.getByText("Authentication, billing, and product data are mocked."),
    ).toBeVisible();
    expect(
      screen.getByText(
        "Configure your services, add product logic, and validate before launch.",
      ),
    ).toBeVisible();
    expect(
      screen.getByText(
        /Your application supplies data, authentication, permissions, and payment behavior/,
      ),
    ).toBeVisible();
    expect(
      screen.getByRole("link", { name: "Explore Starter Free" }),
    ).toHaveAttribute("href", "/starters/free");
    expect(
      screen.getByRole("link", { name: "See what’s included" }),
    ).toHaveAttribute("href", "/starters/pro");
  });

  it("has no automated accessibility violations", async () => {
    const { container } = render(<PatternsPage />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
