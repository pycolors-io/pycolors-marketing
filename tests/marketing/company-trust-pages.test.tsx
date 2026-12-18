import * as React from "react";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import Link from "next/link";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { axe } from "vitest-axe";

import AboutPage, {
  generateMetadata as getLocalizedMetadata0,
} from "../../app/[locale]/(site)/about/page";
import OpenSourcePage, {
  generateMetadata as getLocalizedMetadata1,
} from "../../app/[locale]/(site)/open-source/page";
import RoadmapPage, {
  generateMetadata as getLocalizedMetadata2,
} from "../../app/[locale]/(site)/roadmap/page";
import ChangelogPage, {
  generateMetadata as getLocalizedMetadata3,
} from "../../app/[locale]/(site)/changelog/page";
import { PageHero } from "../../components/marketing/page-hero";

const aboutMetadata = await getLocalizedMetadata0({
  params: Promise.resolve({ locale: "en" }),
});

const openSourceMetadata = await getLocalizedMetadata1({
  params: Promise.resolve({ locale: "en" }),
});

const roadmapMetadata = await getLocalizedMetadata2({
  params: Promise.resolve({ locale: "en" }),
});

const changelogMetadata = await getLocalizedMetadata3({
  params: Promise.resolve({ locale: "en" }),
});

const pages = [
  ["about", AboutPage, aboutMetadata, "Ship credible SaaS products faster."],
  [
    "open-source",
    OpenSourcePage,
    openSourceMetadata,
    "Read the code. Build with confidence.",
  ],
  [
    "roadmap",
    RoadmapPage,
    roadmapMetadata,
    "The work ahead. The progress so far.",
  ],
  ["changelog", ChangelogPage, changelogMetadata, "Changelog"],
] as const;

describe("company and trust pages", () => {
  for (const [route, Page, metadata, title] of pages) {
    it(`${route} retains its canonical, breadcrumb data, one H1 and a reachable main landmark`, () => {
      render(<Page />);
      const main = screen.getByRole("main");
      expect(main).toHaveAttribute("id", "content");
      expect(main).toHaveAttribute("tabindex", "-1");
      expect(within(main).getAllByRole("heading", { level: 1 })).toHaveLength(
        1,
      );
      expect(within(main).getByRole("heading", { level: 1 })).toHaveTextContent(
        title,
      );
      expect(metadata.alternates?.canonical).toBe(`/${route}`);
      expect(metadata.openGraph?.url).toBe(`/${route}`);
      if (route === "about") {
        const index = within(main).getByRole("navigation", {
          name: /page sections/i,
        });
        for (const link of within(index).getAllByRole("link")) {
          const target = document.getElementById(
            (link as HTMLAnchorElement).hash.slice(1),
          );
          expect(target).toHaveAttribute("tabindex", "-1");
          expect(target).toHaveAccessibleName();
        }
      }
      const breadcrumb = JSON.parse(
        document.getElementById("breadcrumb-jsonld")!.textContent!,
      );
      expect(
        breadcrumb.itemListElement.map((item: { item: string }) => item.item),
      ).toEqual(["https://pycolors.io/", `https://pycolors.io/${route}`]);
      for (const link of within(main).getAllByRole("link")) {
        expect(link).toHaveAccessibleName();
        expect(link).toHaveAttribute("href");
        expect(link.querySelector("a,button")).toBeNull();
        if (link.getAttribute("target") === "_blank") {
          expect(link).toHaveAttribute("rel", "noreferrer noopener");
        }
      }
    });

    // The complete Changelog history needs a bounded scan budget on CI.
    // Keep the other page scans and functional checks on their existing deadlines.
    const accessibilityTimeout = route === "changelog" ? 45_000 : 15_000;
    it(
      `${route} has no automated accessibility violations across the full page`,
      async () => {
        const { container } = render(<Page />);
        container.querySelectorAll("details").forEach((details) => {
          details.open = true;
        });
        expect(await axe(container)).toHaveNoViolations();
      },
      accessibilityTimeout,
    );
  }

  it("connects the About ecosystem to available products with clear scope", () => {
    render(<AboutPage />);
    const products = within(
      screen.getByRole("list", { name: "PyColors products" }),
    ).getAllByRole("listitem");
    const expected = [
      ["PyColors UI", "/ui", "Open source"],
      ["Blocks", "/blocks", "Free"],
      ["Theme Builder", "/tools/theme-builder", "Free tool"],
      ["Starter Free", "/starters/free", "Open source"],
      ["Starter Pro", "/starters/pro", "Commercial"],
      ["Templates", "/templates", "Commercial"],
    ];
    expect(products).toHaveLength(expected.length);
    expected.forEach(([name, href, availability], i) => {
      const product = within(products[i]!);
      expect(product.getByRole("heading", { level: 3 })).toHaveTextContent(
        name!,
      );
      expect(product.getByRole("link")).toHaveAttribute("href", href);
      expect(product.getByText(availability!, { exact: true })).toBeVisible();
    });
    expect(products[3]).toHaveTextContent(
      "Auth, billing and product data are mocked",
    );
    expect(products[4]).toHaveTextContent(
      "Configure your services, add product logic and validate before launch",
    );
    expect(screen.getByRole("link", { name: "View examples" })).toHaveAttribute(
      "href",
      "/ui/examples",
    );
    expect(
      screen.getByRole("link", { name: "Explore patterns" }),
    ).toHaveAttribute("href", "/ui/patterns");
    expect(
      screen.getByRole("link", { name: "Read the guides" }),
    ).toHaveAttribute("href", "/guides");
    expect(
      screen.getByRole("heading", { name: "What has shipped", level: 3 }),
    ).toBeVisible();
    expect(
      screen.getByRole("heading", { name: "What is planned", level: 3 }),
    ).toBeVisible();
    expect(
      screen.getByText(
        /Planned items are not part of the current product scope/,
      ),
    ).toBeVisible();
    expect(
      screen.getByRole("link", { name: "View changelog" }),
    ).toHaveAttribute("href", "/changelog");
    expect(screen.getByRole("link", { name: "View roadmap" })).toHaveAttribute(
      "href",
      "/roadmap",
    );
  });

  it("keeps founder attribution and reachable About destinations", () => {
    render(<AboutPage />);
    expect(screen.getByText("Patrice Parny", { exact: true })).toBeVisible();
    expect(screen.getByText("Founder of PyColors")).toBeVisible();
    const ids = [...document.querySelectorAll("[id]")].map((node) => node.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const link of within(screen.getByRole("main")).getAllByRole("link")) {
      const href = link.getAttribute("href")!;
      if (href.startsWith("#")) {
        expect(document.getElementById(href.slice(1))).toHaveAccessibleName();
        continue;
      }
      if (!href.startsWith("/")) continue;
      const route = href.split("#")[0]!;
      const candidates = route.startsWith("/docs/")
        ? [
            resolve("content", `${route.slice(1)}.mdx`),
            resolve("content", route.slice(1), "index.mdx"),
          ]
        : route === "/docs"
          ? [resolve("app/[locale]/docs/[[...slug]]/page.tsx")]
          : [resolve("app/[locale]/(site)", route.slice(1), "page.tsx")];
      expect(candidates.some(existsSync), href).toBe(true);
    }
  });

  it("keeps all seven repositories, their categories, safe links and license boundary", () => {
    render(<OpenSourcePage />);
    const repositories = screen.getByRole("region", {
      name: "The code behind the ecosystem.",
    });
    const articles = within(repositories).getAllByRole("article");
    expect(articles).toHaveLength(7);
    const expected = [
      ["pycolors-ui", "UI components"],
      ["pycolors-tokens", "Design tokens"],
      ["pycolors-eslint-config", "Code quality"],
      ["pycolors-typescript-config", "Type checking"],
      ["pycolors-starter-free", "Frontend demo"],
      ["pycolors-marketing", "Marketing & docs"],
      ["kitebase-landing", "Free template"],
    ];
    expected.forEach(([name, category], i) => {
      const link = within(articles[i]!).getByRole("link", {
        name: `View ${name} on GitHub (opens in a new tab)`,
      });
      expect(link).toHaveAttribute(
        "href",
        `https://github.com/pycolors-io/${name}`,
      );
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noreferrer noopener");
      expect(articles[i]).toHaveTextContent(category!);
      expect(articles[i]).toHaveAccessibleName();
    });
    expect(articles[4]).toHaveTextContent(
      "Auth, billing and product data are mocked",
    );
    expect(
      screen.getByText(
        /Public repositories are governed by their repository licenses/,
      ),
    ).toBeVisible();
    const commercial = screen.getByRole("region", {
      name: "Start with more already connected.",
    });
    expect(
      within(commercial).getByRole("link", { name: "Starter Pro" }),
    ).toHaveAttribute("href", "/starters/pro");
    expect(
      within(commercial).getByRole("link", { name: "NA-AI Landing" }),
    ).toHaveAttribute("href", "/templates/na-ai-landing");
    expect(commercial).toHaveTextContent(
      "Configure, customize and validate before launch.",
    );
    expect(screen.queryByText(/shipping weekly|weekly shipping/i)).toBeNull();
    for (const link of within(screen.getByRole("main")).getAllByRole("link")) {
      const href = link.getAttribute("href")!;
      if (href.startsWith("#")) {
        expect(document.getElementById(href.slice(1))).toHaveAccessibleName();
      } else if (href.startsWith("/")) {
        const candidates = href.startsWith("/docs/")
          ? [
              resolve("content", `${href.slice(1)}.mdx`),
              resolve("content", href.slice(1), "index.mdx"),
            ]
          : [resolve("app/[locale]/(site)", href.slice(1), "page.tsx")];
        expect(candidates.some(existsSync), href).toBe(true);
      }
    }
  });

  it("preserves all milestone groups and distinguishes active, planned and shipped work", () => {
    const { container } = render(<RoadmapPage />);
    const totals = within(
      screen.getByRole("list", { name: "Roadmap status totals" }),
    ).getAllByRole("listitem");
    expect(totals).toHaveLength(4);
    ["Now", "Next", "Later", "Shipped"].forEach((status, index) => {
      expect(totals[index]).toHaveTextContent(status);
      expect(totals[index]).toHaveTextContent(String([3, 3, 0, 102][index]));
      const href = within(totals[index]!)
        .getByRole("link")
        .getAttribute("href")!;
      const target = document.getElementById(href.slice(1));
      expect(target).toHaveAccessibleName();
      expect(target).toHaveAttribute("tabindex", "-1");
    });
    const disclosures = [...container.querySelectorAll("details")];
    expect(disclosures).toHaveLength(14);
    expect(disclosures[0]).toHaveAttribute("open");
    expect(disclosures[0]?.querySelector("summary")).toHaveTextContent(
      "December 2026",
    );
    disclosures
      .slice(1)
      .forEach((details) => expect(details).not.toHaveAttribute("open"));
    disclosures.forEach((details) => {
      details.open = true;
    });
    const groups = [
      "Release Week",
      "January 2026",
      "February 2026",
      "March 2026",
      "April 2026",
      "May 2026",
      "June 2026",
      "July 2026",
      "August 2026",
      "September 2026",
      "October 2026",
      "November 2026",
      "December 2026",
      "H1 2026",
    ];
    const historyRows = groups.flatMap((name) =>
      Array.from(screen.getByRole("list", { name }).children),
    );
    expect(historyRows).toHaveLength(102);
    historyRows.forEach((row) =>
      expect(
        within(row as HTMLElement).getByText("Shipped", { exact: true }),
      ).toBeVisible(),
    );
    const activeRows = ["Now", "Next"].flatMap((status) =>
      within(
        screen.getByRole("list", { name: `${status} roadmap items` }),
      ).getAllByRole("listitem"),
    );
    const rows = [...activeRows, ...historyRows];
    expect(rows).toHaveLength(108);
    expect(
      rows
        .map(
          (row) =>
            within(row as HTMLElement).getByRole("heading", { level: 3 })
              .textContent,
        )
        .sort(),
    ).toEqual([...roadmapTitles].sort());
    for (const [title, status] of reviewedRoadmap) {
      const card = screen
        .getByRole("heading", { level: 3, name: title })
        .closest("li")!;
      expect(within(card).getByText(status, { exact: true })).toBeVisible();
      expect(
        within(card).getAllByText(/^(Now|Next|Later|Shipped)$/),
      ).toHaveLength(1);
    }
    const hostedDemo = within(screen.getByRole("list", { name: "June 2026" }))
      .getByRole("heading", { level: 3, name: "Starter Pro hosted demo" })
      .closest("li")!;
    expect(
      within(hostedDemo).getByText("Shipped", { exact: true }),
    ).toBeVisible();
    expect(
      screen.getByText(/Package-based distribution remains planned/),
    ).toBeVisible();
    expect(
      screen.getByText(/No longer-term items are listed yet/),
    ).toBeVisible();
    expect(
      screen.getByText(/It is not a contractual delivery promise/),
    ).toBeVisible();
  });

  it("keeps every historical release in order, with its date, status, title, detail link and highlights", () => {
    render(<ChangelogPage />);
    const list = screen.getByRole("list", { name: "Release history" });
    expect(list.tagName).toBe("OL");
    const articles = within(list).getAllByRole("article");
    expect(articles).toHaveLength(releases.length);
    releases.forEach(([version, date, title, href], i) => {
      const article = articles[i]!;
      expect(within(article).getByText(version, { exact: true })).toBeVisible();
      expect(article.querySelector("time")).toHaveAttribute("datetime", date);
      expect(
        within(article).getByRole("heading", { level: 2 }),
      ).toHaveTextContent(title);
      expect(
        within(article).getByText("Stable", { exact: true }),
      ).toBeVisible();
      expect(within(article).getAllByRole("link")[0]).toHaveAttribute(
        "href",
        href,
      );
      const notes = article.querySelector("details")!;
      expect(notes.open).toBe(false);
      expect(notes.querySelector("summary")).toHaveTextContent(
        `Release notes for ${version}`,
      );
      notes.open = true;
      expect(within(article).getAllByRole("list").length).toBeGreaterThan(0);
    });
  });

  it("finds the Kitebase release by product and links to the free template", () => {
    render(<ChangelogPage />);
    fireEvent.change(
      screen.getByRole("combobox", { name: "Product mentioned" }),
      {
        target: { value: "kitebase" },
      },
    );
    const history = screen.getByRole("list", { name: "Release history" });
    const release = within(history).getByRole("article");
    expect(release).toHaveAttribute("id", "release-v1-36-0");
    expect(
      within(release).getByRole("link", { name: "Explore Kitebase" }),
    ).toHaveAttribute("href", "/templates/kitebase");
  });

  it("finds the Starter Pro editions release by product and version", () => {
    render(<ChangelogPage />);
    expect(
      screen.getByRole("link", { name: "Versions by product" }),
    ).toHaveAttribute("href", "/product-releases");
    fireEvent.change(
      screen.getByRole("combobox", { name: "Product mentioned" }),
      {
        target: { value: "starter-pro" },
      },
    );
    fireEvent.change(
      screen.getByRole("searchbox", { name: "Search release notes" }),
      {
        target: { value: "v1.35.0" },
      },
    );
    const history = screen.getByRole("list", { name: "Release history" });
    expect(within(history).getByRole("article")).toHaveAttribute(
      "id",
      "release-v1-35-0",
    );
  });

  it("links every archive month and release permalink to a unique, focusable entry", () => {
    const { container } = render(<ChangelogPage />);
    const archive = screen.getByRole("navigation", { name: "Release archive" });
    const monthLinks = within(within(archive).getByRole("list")).getAllByRole(
      "link",
    );
    const months = [...new Set(releases.map(([, date]) => date.slice(0, 7)))];
    expect(monthLinks).toHaveLength(months.length);
    monthLinks.forEach((link, index) => {
      const month = months[index]!;
      const entries = releases.filter(([, date]) => date.startsWith(month));
      expect(link).toHaveTextContent(
        `${entries.length} ${entries.length === 1 ? "release" : "releases"}`,
      );
      const target = container.querySelector(link.getAttribute("href")!)!;
      expect(target.tagName).toBe("ARTICLE");
      expect(target).toHaveAttribute("tabindex", "-1");
      expect(target.querySelector("time")).toHaveAttribute(
        "datetime",
        entries[0]![1],
      );
    });
    const permalinks = screen.getAllByRole("link", {
      name: /^Permanent link to /,
    });
    expect(permalinks).toHaveLength(releases.length);
    expect(
      new Set(permalinks.map((link) => link.getAttribute("href"))).size,
    ).toBe(releases.length);
    permalinks.forEach((link) => {
      expect(container.querySelector(link.getAttribute("href")!)).toBe(
        link.closest("article"),
      );
    });
    expect(
      screen.getByRole("link", { name: "Read the latest release" }),
    ).toHaveAttribute("href", permalinks[0]!.getAttribute("href"));
  });

  it("keeps the shared hero undecorated and preserves content in compact introductions", () => {
    const props = {
      title: "Company",
      description: "Existing description",
      actions: <Link href="/docs">Read docs</Link>,
      extra: <p>Existing context</p>,
    };
    const { container, rerender } = render(<PageHero {...props} />);
    expect(container.querySelectorAll('[aria-hidden="true"]')).toHaveLength(0);
    rerender(<PageHero {...props} variant="compact" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Company",
    );
    expect(screen.getByText("Existing description")).toBeVisible();
    expect(screen.getByText("Existing context")).toBeVisible();
    expect(screen.getByRole("link", { name: "Read docs" })).toHaveAttribute(
      "href",
      "/docs",
    );
    expect(container.querySelector('[aria-hidden="true"]')).toBeNull();
  });
});

// Public data frozen before the #631 composition migration. Update only with an intentional content change.
const roadmapTitles = [
  "PyColors Marketing v1.37.0",
  "PyColors Marketing v1.36.0",
  "PyColors Marketing v1.35.0",
  "Sandbox purchase and download checks",
  "Versioned archive preparation",
  "Engineering articles in English and French",
  "PyColors Marketing v1.34.0",
  "PyColors Marketing v1.33.0",
  "PyColors Marketing v1.32.0",
  "PyColors Marketing v1.31.0",
  "PyColors Marketing v1.30.0",
  "Verify the Starter Pro download",
  "Ship v1.0 — UI Core",
  "Docs quality pass",
  "Release hygiene",
  "Marketing site baseline",
  "Patterns docs v1",
  "Distribution loop v1",
  "UI Advanced v1",
  "Public packages",
  "Starter Free public alpha",
  "Starter docs v1",
  "Guides knowledge layer",
  "Patterns + Examples discovery layer",
  "PRO upgrade funnel",
  "Billing system v1",
  "Starter PRO auth foundation",
  "OAuth sign-in and sign-up UX",
  "Auth security hardening",
  "Starter Pro public commercial launch",
  "Secure claim, download, and access recovery",
  "Pricing route consolidation",
  "Reusable marketing hero system",
  "Premium docs navigation and header system",
  "Focused docs reading experience",
  "Starter Free documentation refinement",
  "Starter Pro production documentation expansion",
  "Marketing and pricing polish",
  "Premium brand, token, and conversion polish",
  "NA-AI Landing commercial template",
  "Multi-product commerce foundation",
  "Templates documentation system",
  "Blog editorial UX polish",
  "Reusable docs component system",
  "NA-AI Landing documentation expansion",
  "Documentation decision surfaces",
  "Starter Pro production architecture documentation",
  "Scalable token foundation",
  "Trusted Publishing infrastructure",
  "Commercial upgrade clarity",
  "Starter Pro buyer FAQ and launch responsibilities",
  "Starter Pro PWA foundation",
  "Public shell and safe-area layout system",
  "Local validation and billing testing docs",
  "Analytics, SEO, and recovery-path hardening",
  "Starter Pro release history and packaging",
  "Marketing proof and launch visibility",
  "Starter Pro conversion instrumentation",
  "Starter Pro buyer trust and purchase-flow clarity",
  "Starter Pro hosted demo",
  "Purchase-to-first-run video tutorial",
  "Traffic-readiness trust cleanup",
  "Starter Pro demo visibility and conversion proof",
  "@pycolors/ui v1.1.2 accessibility hardening",
  "@pycolors/ui production-readiness sprint",
  "Release catch-up and UI delivery cleanup",
  "@pycolors/tokens v1.2.2 contrast baseline",
  "Component standards and reliable delivery foundation",
  "PyColors Marketing v1.21.1",
  "PyColors UI adoption guidance",
  "Starter Pro purchase clarity",
  "PyColors Marketing v1.25.0",
  "Starter Pro purchase and recovery clarity",
  "Live PyColors UI evaluation",
  "Showcase-first product journey",
  "Product-specific setup guidance",
  "Interactive UI usage examples",
  "Design-system principles",
  "Semantic color and Toast readability",
  "PyColors Marketing v1.23.0",
  "Blocks discovery and complete-source documentation",
  "Pricing Plans Block",
  "Data Table empty-state actions",
  "PyColors Marketing v1.22.0",
  "PyColors Marketing v1.26.0",
  "Docs-based AI integration guidance",
  "Content-first blog and guide discovery",
  "Product-specific purchase recovery guidance",
  "PyColors UI v1.6.1 baseline",
  "PyColors Marketing v1.28.0",
  "Starter Free local product workflow",
  "Copyable AI Chat workflow",
  "Starter Pro evaluation and FAQ clarity",
  "PyColors Marketing v1.29.0",
  "Starter Free presentation and theme-aware gallery",
  "Starter Pro workspace clarity",
  "NA-AI template interaction and demo clarity",
  "Theme-aware product proof near pricing",
  "Schema expansion and reader compatibility guidance",
  "PyColors UI v1.7.0 baseline",
  "Reusable SaaS feature showcase system",
  "Upgrade Gate monetization patterns",
  "Starter Pro product-surface refinement",
  "Documentation modularity and decision systems",
  "Review the engineering blog pilot",
  "Template #2",
  "@pycolors/blocks",
  "Measure the path from docs to purchase",
] as const;
const reviewedRoadmap = [
  ["Verify the Starter Pro download", "Now"],
  ["Review the engineering blog pilot", "Now"],
  ["Purchase-to-first-run video tutorial", "Next"],
  ["Template #2", "Next"],
  ["@pycolors/blocks", "Next"],
  ["Starter Pro buyer FAQ and launch responsibilities", "Shipped"],
  ["Measure the path from docs to purchase", "Now"],
] as const;
const releases = [
  [
    "v1.37.0",
    "2026-12-18",
    "Python themes, Plotly reports and complete SaaS pages",
    "/tools/theme-builder",
  ],
  [
    "v1.36.0",
    "2026-12-11",
    "Build a launch site with Kitebase and share your theme",
    "/templates/kitebase",
  ],
  [
    "v1.35.0",
    "2026-11-27",
    "Choose a Starter Pro edition and follow its setup guide",
    "/starters/pro",
  ],
  [
    "v1.34.0",
    "2026-11-20",
    "Clearer navigation, more useful documentation",
    "/docs",
  ],
  [
    "v1.33.0",
    "2026-11-13",
    "Clearer reading paths, practical implementation guides",
    "/blog",
  ],
  [
    "v1.32.0",
    "2026-11-06",
    "Explore in your language, shape your project",
    "/services",
  ],
  [
    "v1.31.0",
    "2026-11-04",
    "From evaluation to implementation",
    "/starters/pro",
  ],
  [
    "v1.30.0",
    "2026-10-30",
    "A clearer workspace from the first step",
    "/starters/pro",
  ],
  [
    "v1.29.0",
    "2026-10-23",
    "Refined product experiences and clearer previews",
    "/starters",
  ],
  [
    "v1.28.0",
    "2026-10-16",
    "Local starter workflows and copyable AI chat patterns",
    "/docs/blocks/app-shells/ai-chat",
  ],
  [
    "v1.27.0",
    "2026-10-09",
    "Clearer navigation and interactive product discovery",
    "/blocks",
  ],
  [
    "v1.26.0",
    "2026-10-02",
    "Practical integration guidance and clearer product journeys",
    "/docs",
  ],
  ["v1.25.0", "2026-09-25", "Clearer product proof and purchase guidance", "/"],
  [
    "v1.24.0",
    "2026-09-18",
    "From setup to working UI examples",
    "/docs/getting-started",
  ],
  ["v1.23.0", "2026-09-11", "Discover, copy, and adapt Blocks", "/blocks"],
  [
    "v1.22.0",
    "2026-09-04",
    "A more practical path to implementation",
    "/tools/theme-builder",
  ],
  [
    "v1.21.1",
    "2026-08-14",
    "A clearer next step for product builders",
    "/docs/ui",
  ],
  [
    "v1.21.0",
    "2026-08-07",
    "Clearer guidance from adoption to upgrade",
    "/docs/ui",
  ],
  [
    "v1.20.0",
    "2026-07-31",
    "Tokens baseline folded into the product story",
    "/docs/design-system/tokens",
  ],
  [
    "v1.19.0",
    "2026-07-24",
    "Release catch-up and UI delivery cleanup",
    "/roadmap",
  ],
  [
    "v1.18.0",
    "2026-07-17",
    "UI quality standards and more reliable product delivery",
    "/roadmap",
  ],
  [
    "v1.1.2 (@pycolors/ui)",
    "2026-07-11",
    "@pycolors/ui accessibility hardening",
    "/docs/ui",
  ],
  [
    "v1.17.4",
    "2026-07-03",
    "Starter Pro demo visibility and conversion proof",
    "/starters/pro",
  ],
  [
    "v1.17.3",
    "2026-06-26",
    "Starter Pro buyer trust and purchase-flow clarity",
    "/starters/pro",
  ],
  [
    "v1.17.1",
    "2026-06-19",
    "NA-AI Landing checkout reliability fix",
    "/templates",
  ],
  [
    "v1.17.0",
    "2026-06-12",
    "Starter Pro PWA foundations, public shell, local validation docs, analytics, and launch visibility",
    "/starters/pro",
  ],
  [
    "v1.16.0",
    "2026-06-05",
    "Starter Pro product maturity, reusable SaaS patterns, premium docs polish, and conversion-ready platform refinement",
    "/docs",
  ],
  [
    "v1.15.0",
    "2026-05-29",
    "Starter Pro production documentation, scalable token architecture, npm Trusted Publishing, and stronger commercial positioning",
    "/docs",
  ],
  [
    "v1.14.0",
    "2026-05-22",
    "Documentation system consolidation, reusable docs components, NA-AI guidance, and clearer product decision paths",
    "/docs",
  ],
  [
    "v1.13.0",
    "2026-05-15",
    "NA-AI Landing launch, multi-product commerce, templates funnel, docs system cleanup, and blog polish",
    "/templates",
  ],
  [
    "v1.12.0",
    "2026-05-08",
    "Premium brand system, SaaS token architecture, marketing polish, and stronger Starter Free-to-Pro conversion",
    "/pricing",
  ],
  [
    "v1.11.0",
    "2026-05-01",
    "Premium documentation system, docs navigation polish, SaaS guides expansion, and stronger Free-to-Pro clarity",
    "/docs",
  ],
  [
    "v1.10.0",
    "2026-04-24",
    "Pricing route, product navigation, documentation UX, and Free-to-Pro conversion polish",
    "/pricing",
  ],
  [
    "v1.9.0",
    "2026-04-17",
    "Starter Pro public commercial launch, checkout flow, secure delivery, and conversion hardening",
    "/roadmap",
  ],
  [
    "v1.8.0",
    "2026-04-10",
    "Starter Pro security hardening, account security activity, premium auth UX, pricing clarity, and production-shaped app surfaces",
    "/roadmap",
  ],
  [
    "v1.7.0",
    "2026-04-03",
    "Starter Pro account management, OAuth UX, connected accounts, and in-session security flows",
    "/roadmap",
  ],
  [
    "v1.6.0",
    "2026-03-27",
    "Starter Pro auth foundation + transactional auth emails + marketing UX polish",
    "/roadmap",
  ],
  [
    "v1.5.0",
    "2026-03-20",
    "Blog platform + billing maturity + marketing clarity",
    "/blog",
  ],
  [
    "v1.4.0",
    "2026-03-13",
    "Starter Pro foundation + billing engine groundwork",
    "/roadmap",
  ],
  ["v1.3.0", "2026-03-06", "SaaS knowledge layer + PRO funnel", "/guides"],
  ["v1.2.2", "2026-02-27", "Trust foundation: Terms + Privacy", "/license"],
  [
    "v1.2.1",
    "2026-02-20",
    "Starter Free docs + marketing UX polish",
    "/docs/starter",
  ],
  [
    "v1.2.0",
    "2026-02-13",
    "Ecosystem public launch: Tokens + ESLint + Release Engine",
    "/docs",
  ],
  ["v1.1.2", "2026-02-06", "Starter foundations + release engine", "/roadmap"],
  ["v1.1.1", "2026-01-30", "Patterns docs + SEO polish", "/docs/patterns"],
  ["v1.1.0", "2026-01-23", "Advanced UI + product patterns", "/docs/ui"],
  ["v1.0.1", "2026-01-16", "Marketing & trust baseline", "/templates"],
  ["v1.0.0", "2026-01-09", "UI Core Foundation", "/roadmap"],
] as const;
