import * as React from "react";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { renderToString } from "react-dom/server";
import { BLOCKS_CATALOG } from "@/lib/blocks/catalog";
import { uiComponentCount } from "@/lib/docs/ui-component-groups";
import { localizedAlternates } from "@/lib/i18n/routes";
import HomePage, {
  generateMetadata as getLocalizedMetadata0,
} from "../../app/[locale]/(site)/page";
import { PRODUCT_DISPLAY } from "../../lib/products/public-catalog";
import { STARTER_PRO_SERVICES } from "../../lib/products/starter-pro-services";
import { UI_VERSION } from "../../lib/version";
import {
  LATEST_MARKETING_RELEASE,
  MARKETING_RELEASE_HREF,
} from "../../lib/marketing-release";

const metadata = await getLocalizedMetadata0({
  params: Promise.resolve({ locale: "en" }),
});

vi.mock("@/lib/api/client", () => ({ createStarterProCheckout: vi.fn() }));

// Section headings in reading order: showcases, then the bento. The shared
// footer promotion is the page's closing invitation.
const headings = [
  "Choose the infrastructure your project needs.",
  "Explore the application experience.",
  "Your next application. Web, Mobile, or both.",
  "Your brand. Your interface.",
  "Custom software, built around your business.",
  "Start with what your project needs now.",
];
const [
  infrastructureHeading,
  freeHeading,
  connectedHeading,
  themeHeading,
  servicesHeading,
  startHeading,
] = headings;

// The three bento cells: one full-height cell, then two stacked cells.
const shippedCells = [
  [
    `${PRODUCT_DISPLAY["starter-pro"].name} Commercial SaaS foundation`,
    "/starters/pro",
  ],
  ["Blocks Public, copyable sections", "/blocks"],
  [
    "PyColors UI Pro · Projects Explore the Projects pack in private preview.",
    "/ui-pro/projects",
  ],
];

describe("product homepage", () => {
  it("introduces the product library beside a left-aligned hero", () => {
    const { container } = render(<HomePage />);
    const hero = within(
      container.querySelector<HTMLElement>("[data-home-hero]")!,
    );
    const heading = hero.getByRole("heading", { level: 1 });
    const marks = container.querySelectorAll(
      "[data-home-hero] svg[data-pycolors-mark]",
    );
    expect(marks).toHaveLength(1);
    expect(marks[0]).toHaveAttribute("aria-hidden", "true");
    expect(marks[0]).toHaveAttribute("focusable", "false");
    expect(
      [...heading.querySelectorAll("[data-home-heading]")].map((title) => [
        title.getAttribute("data-home-heading"),
        title.textContent,
      ]),
    ).toEqual([
      ["signature", "Build your SaaS. Launch sooner."],
      ["mono", "Build your next SaaS, one screen at a time."],
    ]);
    expect(
      hero.getByRole("link", { name: `@pycolors/ui v${UI_VERSION}` }),
    ).toHaveAttribute("href", "/ui");
    const inventory = hero.getByRole("navigation", {
      name: "Browse the library",
    });
    expect(
      within(inventory)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual([
      "/ui/components",
      "/blocks?access=free#block-catalog",
      "/ui-pro",
    ]);
    const [components, blocks] = within(inventory).getAllByRole("link");
    expect(components).toHaveTextContent(`${uiComponentCount} UI Components`);
    expect(blocks).toHaveTextContent(`${BLOCKS_CATALOG.length} public blocks`);
  });

  it("connects the catalogue strip to the featured Web showcase", () => {
    const { container } = render(<HomePage />);
    const hero = container.querySelector<HTMLElement>("[data-home-hero]")!;
    const families = within(hero).getByRole("navigation", { name: "Catalog" });
    expect(
      within(families)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual(["/ui/components", "/blocks", "/ui/examples", "/templates"]);
    const infrastructure = screen.getByRole("region", {
      name: infrastructureHeading,
    });
    const preview = infrastructure.querySelector("figure")!;
    expect(
      families.compareDocumentPosition(preview) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      within(preview).getByRole("link", { name: "Explore demo" }),
    ).toHaveAttribute("href", "/demo#demo-pro");
  });

  it("hands off to the product tour without embedding a video on the homepage", () => {
    const { container } = render(<HomePage />);
    expect(
      screen.getByRole("link", { name: "Watch the product tour" }),
    ).toHaveAttribute("href", "/starters/pro#product-tour");
    expect(container.querySelector("video")).toBeNull();
    expect(container.querySelector("iframe")).toBeNull();
  });

  it("presents genuine light and dark product captures with their demonstration-data boundary", () => {
    render(<HomePage />);
    const showcase = screen.getByRole("img", {
      name: "Starter Pro Web dashboard on desktop and phone.",
    });
    const preview = showcase.closest("figure")!;
    expect(preview.querySelector("figcaption")).toHaveTextContent(
      "Starter Pro Web on desktop and phone. Both dashboards show the same sample workspace.",
    );
    for (const [device, screenName] of [
      ["desktop", "web-dashboard-landscape"],
      ["rear-phone", "web-login-portrait"],
      ["front-phone", "web-dashboard-portrait"],
    ]) {
      const images = showcase.querySelectorAll(`[data-device="${device}"] img`);
      expect(Array.from(images, (img) => img.getAttribute("src"))).toEqual([
        `/images/starters/pro/${screenName}-light.webp`,
        `/images/starters/pro/${screenName}-dark.webp`,
      ]);
    }
    expect(within(preview).getByText("Starter Pro Web")).toBeInTheDocument();
    expect(
      within(preview).getByRole("link", { name: "Explore demo" }),
    ).toHaveAttribute("href", "/demo#demo-pro");
    expect(within(preview).queryByRole("button")).toBeNull();
  });

  it("prioritizes products and starters before the complementary Theme Builder", () => {
    render(<HomePage />);
    const main = screen.getByRole("main");
    expect(main).toHaveAttribute("id", "content");
    expect(main).toHaveAttribute("tabindex", "-1");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Build your next SaaS, one screen at a time.",
    );
    expect(
      screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent),
    ).toEqual(headings);
    const bands = Array.from(main.children).filter((el) =>
      el.matches("section.marketing-section, aside"),
    );
    expect(bands).toHaveLength(headings.length);
    bands.forEach((band, index) =>
      expect(band).toHaveAccessibleName(headings[index]),
    );
    expect(screen.queryByRole("table", { name: "Projects" })).toBeNull();
    expect(screen.getByRole("region", { name: startHeading })).toHaveAttribute(
      "id",
      "start-with-pycolors",
    );
    for (const obsolete of [
      "home-product-ladder-heading",
      "home-saas-builders-heading",
      "home-template-heading",
      "home-starter-free-heading",
      "home-workflow-heading",
    ]) {
      expect(document.getElementById(obsolete)).toBeNull();
    }
  });

  it("keeps exactly two hero actions and three single-destination bento cells", () => {
    render(<HomePage />);
    const hero = screen.getByRole("heading", { level: 1 }).closest("section")!;
    expect(
      hero
        .closest("[data-home-hero]")!
        .querySelectorAll('a[href="#start-with-pycolors"]'),
    ).toHaveLength(1);
    expect(
      within(hero)
        .getAllByRole("link")
        .map((a) => [a.textContent?.trim(), a.getAttribute("href")]),
    ).toEqual([
      ["Choose your starting point", "#start-with-pycolors"],
      ["Explore Starter Free", "/starters/free"],
    ]);
    const lines = within(hero).getAllByRole("listitem");
    expect(lines.map((line) => line.textContent)).toEqual([
      "Public UI foundation",
      "Source you can inspect",
      "Free starting point",
    ]);
    expect(within(hero).queryByRole("button")).toBeNull();
    const shipped = screen.getByRole("region", { name: startHeading });
    const release = within(shipped).getByRole("complementary", {
      name: "Latest release",
    });
    expect(within(release).getByRole("link")).toHaveAttribute(
      "href",
      MARKETING_RELEASE_HREF,
    );
    expect(release).toHaveTextContent(`v${LATEST_MARKETING_RELEASE.version}`);
    const bento = within(within(shipped).getByRole("list")).getAllByRole(
      "listitem",
    );
    expect(bento).toHaveLength(shippedCells.length);
    shippedCells.forEach(([name, href], index) => {
      const links = within(bento[index]!).getAllByRole("link");
      expect(links).toHaveLength(1);
      expect(links[0]).toHaveAccessibleName(name);
      expect(links[0]).toHaveAttribute("href", href);
      const visual = links[0]!.querySelector('[aria-hidden="true"]');
      expect(visual).not.toBeNull();
      expect(links[0]!.firstElementChild).toBe(visual);
      expect(visual).toContainElement(
        visual!.querySelector('[data-browser-appearance="safari"]'),
      );
      expect(visual!.querySelector("[data-device-title]")!.textContent).toBe(
        `pycolors.io${href}`,
      );
    });
    expect(document.getElementById("home-next-heading")).toBeNull();
  });

  it("presents Mobile and Fullstack as source licences between the Web and Theme Builder showcases", () => {
    render(<HomePage />);
    const products = screen.getByRole("region", { name: connectedHeading });
    const infrastructure = screen.getByRole("region", {
      name: infrastructureHeading,
    });
    const theme = screen.getByRole("region", { name: themeHeading });
    expect(products).toHaveAttribute("id", "starter-pro-mobile");
    expect(
      infrastructure.compareDocumentPosition(products) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      products.compareDocumentPosition(theme) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    for (const slug of [
      "starter-pro-mobile",
      "starter-pro-fullstack",
    ] as const) {
      expect(products).toHaveTextContent(PRODUCT_DISPLAY[slug].name);
    }
    expect(products).toHaveTextContent("Compatible backend included");
    expect(within(products).getAllByRole("link")).toHaveLength(1);
    expect(
      within(products).getByRole("link", { name: "Compare source licences" }),
    ).toHaveAttribute("href", "/pricing#source-licences");
    expect(within(products).queryByRole("button")).toBeNull();
    expect(products.textContent).not.toMatch(/Coming soon|Now available/);
  });

  it("shows each product’s own screen in its showcase and in the bento", () => {
    const { container } = render(<HomePage />);
    const captureIn = (name: string) =>
      Array.from(
        screen
          .getByRole("region", { name })
          .querySelectorAll("[data-home-capture]"),
        (capture) => capture.getAttribute("data-home-capture"),
      );
    expect(captureIn(freeHeading)).toEqual(["starter-free"]);
    expect(captureIn(connectedHeading)).toEqual(["fullstack"]);
    expect(captureIn(themeHeading)).toEqual(["theme-builder"]);
    for (const capture of container.querySelectorAll("[data-home-capture]")) {
      expect(capture).toHaveAttribute("role", "img");
      expect(capture).toHaveAccessibleName();
      expect(
        capture.querySelector('[data-browser-appearance="safari"]'),
      ).not.toBeNull();
    }
    for (const image of container.querySelectorAll("[data-home-capture] img"))
      expect(decodeURIComponent(image.getAttribute("src")!)).not.toContain(
        "/concepts/",
      );
    const infrastructure = screen.getByRole("region", {
      name: infrastructureHeading,
    });
    expect(infrastructure).toHaveAttribute("id", "infrastructure");
    const free = screen.getByRole("region", { name: freeHeading });
    const stories = [
      within(free).getByRole("article", { name: "PyColors Starter Free" }),
      within(infrastructure).getByRole("article", {
        name: PRODUCT_DISPLAY["starter-pro"].name,
      }),
    ];
    expect(
      container.querySelectorAll("[data-home-capture=starter-free]"),
    ).toHaveLength(1);
    expect(
      within(free).getByRole("img", {
        name: "Starter Free dashboard with example projects and metrics",
      }),
    ).toBeVisible();
    expect(
      within(infrastructure).getByRole("img", {
        name: "Starter Pro Web dashboard on desktop and phone.",
      }),
    ).toBeVisible();
    expect(stories[0]).toHaveTextContent(
      "Mock authentication, payments & data",
    );
    expect(stories[1]).toHaveTextContent(
      "Validated ZIP, guides & operational checks",
    );
  });

  it("offers one clear handoff to the complete Theme Builder without a second editor", () => {
    render(<HomePage />);
    const section = screen.getByRole("region", { name: themeHeading });
    expect(within(section).getAllByRole("link")).toHaveLength(1);
    expect(
      within(section).getByRole("link", { name: "Open Theme Builder" }),
    ).toHaveAttribute("href", "/tools/theme-builder");
    expect(
      screen.getAllByRole("link", { name: "Open Theme Builder" }),
    ).toHaveLength(1);
    expect(section).toHaveTextContent("light and dark themes");
    expect(section).toHaveTextContent("export the CSS tokens");
    expect(section).toHaveTextContent("Free · No account needed");
    expect(within(section).queryByRole("button")).toBeNull();
    expect(within(section).queryByRole("textbox")).toBeNull();
    expect(within(section).queryByRole("tablist")).toBeNull();
    expect(
      screen.queryByRole("button", { name: "Open Team workspace" }),
    ).toBeNull();
    expect(
      screen.queryByText("Synthetic demo data.", { exact: false }),
    ).toBeNull();
  });

  it("keeps one discreet handoff per showcase and the purchase action", () => {
    render(<HomePage />);
    for (const href of [
      "/ui",
      "/ui/components",
      "/ui/examples",
      "/templates",
      "/ui-pro",
      "/ui-pro/projects",
      "/blocks",
      "/demo#demo-pro",
      "/starters/pro#product-tour",
      "/pricing#source-licences",
      "/tools/theme-builder",
      "/services",
      "/starters/free",
      "/starters/pro",
    ]) {
      expect(document.querySelector(`main a[href="${href}"]`)).not.toBeNull();
    }
    const production = screen.getByRole("region", {
      name: infrastructureHeading,
    });
    const free = screen.getByRole("region", { name: freeHeading });
    expect(
      within(free).getByRole("link", { name: "Open the Starter Free demo" }),
    ).toHaveAttribute("href", "https://starter-demo.pycolors.io");
    expect(free).toHaveTextContent("mocked auth, payments and data");
    expect(production).toHaveTextContent(
      "Configure and validate for production.",
    );
    expect(
      screen.getAllByRole("button", {
        name: `Buy Starter Pro — ${PRODUCT_DISPLAY["starter-pro"].priceLabel}`,
      }),
    ).toHaveLength(1);
    expect(
      within(production).getByRole("button", { name: /Buy Starter Pro/ }),
    ).toBeVisible();
    for (const name of [infrastructureHeading, freeHeading, connectedHeading]) {
      expect(
        within(screen.getByRole("region", { name })).getAllByRole("link")
          .length,
      ).toBeLessThanOrEqual(2);
    }
  });

  it("provides a clear project-quote handoff after the product showcases", () => {
    render(<HomePage />);
    const implementation = screen.getByRole("complementary", {
      name: servicesHeading,
    });
    expect(implementation).toHaveTextContent("written proposal");
    expect(within(implementation).getAllByRole("link")).toHaveLength(1);
    expect(
      within(implementation).getByRole("link", {
        name: "Explore our services",
      }),
    ).toHaveAttribute("href", "/services");
    const process = within(implementation).getByRole("list", {
      name: "Implementation process",
    });
    expect(within(process).getAllByRole("listitem")).toHaveLength(3);
    for (const service of Object.values(STARTER_PRO_SERVICES))
      expect(implementation).toHaveTextContent(service.title);
  });

  it("drifts a wall of product captures whose loop copies stay out of reach", () => {
    render(<HomePage />);
    const mosaic = screen.getByRole("navigation", { name: "Product previews" });
    const hero = document.querySelector("[data-home-hero]")!;
    expect(
      hero.compareDocumentPosition(mosaic) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    const links = within(mosaic).getAllByRole("link");
    expect(links.length).toBeGreaterThanOrEqual(15);
    expect(new Set(links.map((link) => link.getAttribute("href")))).toEqual(
      new Set([
        "/starters/pro",
        "/starters/free",
        "/starters/mobile",
        "/blocks",
        "/ui-pro/projects",
        "/templates/na-ai-landing",
        "/tools/theme-builder",
      ]),
    );
    for (const link of links) {
      expect(link).toHaveAccessibleName();
      expect(link).not.toHaveAttribute("tabindex");
      for (const image of link.querySelectorAll("img"))
        expect(image).toHaveAttribute("alt", "");
    }
    const copies = mosaic.querySelectorAll('[aria-hidden="true"] a');
    expect(copies).toHaveLength(links.length);
    for (const copy of copies) expect(copy).toHaveAttribute("tabindex", "-1");
  });

  it("keeps metadata and breadcrumb identity and meaningful initial server markup", () => {
    expect(metadata).toEqual({
      title: {
        absolute: "PyColors — Build your SaaS. Launch sooner.",
      },
      description:
        "Build your SaaS. Launch sooner. React and Next.js components, reusable blocks and application starters built on one shared design system.",
      alternates: {
        canonical: "https://pycolors.io",
        languages: localizedAlternates("home", "en").languages,
      },
      openGraph: {
        locale: "en_US",
        alternateLocale: "fr_FR",
        title: "PyColors — Build your SaaS. Launch sooner.",
        description:
          "Build your SaaS. Launch sooner. React and Next.js components, reusable blocks and application starters built on one shared design system.",
        url: "https://pycolors.io",
        siteName: "PyColors",
        type: "website",
        images: ["/seo/og-main.png"],
      },
      twitter: {
        card: "summary_large_image",
        title: "PyColors — Build your SaaS. Launch sooner.",
        description:
          "Build your SaaS. Launch sooner. React and Next.js components, reusable blocks and application starters built on one shared design system.",
        images: ["/seo/twitter-main.png"],
      },
    });
    const html = renderToString(<HomePage />);
    for (const text of [
      "Your brand. Your interface.",
      "Your next application. Web, Mobile, or both.",
      "Open Theme Builder",
      "/tools/theme-builder",
      "CSS tokens",
      "start-with-pycolors",
    ])
      expect(html).toContain(text);
    render(<HomePage />);
    expect(
      JSON.parse(document.getElementById("home-breadcrumb")!.textContent!),
    ).toEqual({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: "https://pycolors.io/",
        },
      ],
    });
  });

  it("passes automated accessibility checks with descriptive native controls", async () => {
    const { container } = render(<HomePage />);
    expect(await axe(container)).toHaveNoViolations();
    for (const icon of container.querySelectorAll("svg"))
      expect(icon.closest('[aria-hidden="true"]')).not.toBeNull();
  });
});
