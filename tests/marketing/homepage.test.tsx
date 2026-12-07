import * as React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { renderToString } from "react-dom/server";
import { MARKETING_BRAND } from "@/lib/brand-identity";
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

const headings = [
  "Start with what your project needs now.",
  "Your next application. Web, Mobile, or both.",
  "From the interface to your implementation.",
  "Choose the infrastructure your project needs.",
  "A working example. A foundation to adapt.",
  "Your brand. Your interface.",
  "Inspect the project before you commit.",
  "Choose the foundation for your next step.",
];

const destinations = [
  ["Templates", "/templates/na-ai-landing"],
  ["PyColors UI", "/ui"],
  ["Blocks", "/blocks"],
  ["PyColors Starter Free", "/starters/free"],
  [PRODUCT_DISPLAY["starter-pro"].name, "/starters/pro"],
  [PRODUCT_DISPLAY["starter-pro-mobile"].name, "/starters/mobile"],
  [PRODUCT_DISPLAY["starter-pro-fullstack"].name, "/starters/fullstack"],
];

describe("product homepage", () => {
  it("introduces the product catalogue and links directly to the demo", () => {
    const { container } = render(<HomePage />);
    const hero = within(
      container.querySelector<HTMLElement>("[data-home-hero]")!,
    );
    const heading = hero.getByRole("heading", { level: 1 });
    const marks = container.querySelectorAll(
      `[data-home-hero] path[d="${MARKETING_BRAND.symbol.path}"]`,
    );
    expect(marks).toHaveLength(1);
    expect(marks[0]!.closest("svg")).toHaveAttribute("aria-hidden", "true");
    expect(marks[0]!.closest("svg")).toHaveAttribute("focusable", "false");
    expect(
      [...heading.querySelectorAll("[data-home-heading]")].map((title) => [
        title.getAttribute("data-home-heading"),
        title.textContent,
      ]),
    ).toEqual([
      ["signature", "Build your SaaS. Launch sooner."],
      ["mono", "Build your next SaaS, one screen at a time."],
      ["horizon", "Start with a working dashboard."],
      ["azur", "One workspace for your team and its projects."],
    ]);
    expect(
      hero.getByRole("link", { name: `@pycolors/ui v${UI_VERSION}` }),
    ).toHaveAttribute("href", "/ui");
    expect(
      hero.getByRole("link", { name: "Explore the demo" }),
    ).toHaveAttribute("href", "/demo");
    expect(
      hero.getByRole("link", { name: "Explore the products" }),
    ).toHaveAttribute("href", "#home-product-catalog");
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
  });

  it("connects the Azur workspace cover to the demo and three editorial destinations", () => {
    const { container } = render(<HomePage />);
    const hero = container.querySelector<HTMLElement>("[data-home-hero]")!;
    expect(within(hero).getByRole("heading", { level: 1 })).toHaveTextContent(
      "One workspace for your team and its projects.",
    );
    const updates = screen.getByRole("complementary", {
      name: "In the spotlight",
    });
    const links = within(updates).getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      MARKETING_RELEASE_HREF,
      "/pricing#source-licences",
      "/ui/components",
    ]);
    expect(links[0]).toHaveTextContent(LATEST_MARKETING_RELEASE.headline);
    expect(links[0]?.querySelector("time")).toHaveAttribute(
      "datetime",
      LATEST_MARKETING_RELEASE.dateISO,
    );
    const intro = hero.querySelector("h1")!.closest("section")!.parentElement!;
    expect(
      intro.querySelector('a[href="/demo#demo-pro"]'),
    ).toHaveAccessibleName("Explore demo");
  });

  it("makes each product preview reachable once and offers a native motion control", () => {
    render(<HomePage />);
    const mosaic = screen.getByRole("navigation", { name: "Product previews" });
    const links = within(mosaic).getAllByRole("link");
    const hrefs = links.map((link) => link.getAttribute("href"));
    expect(hrefs).toHaveLength(5);
    expect(new Set(hrefs)).toEqual(
      new Set([
        "/starters/pro",
        "/blocks",
        "/templates/na-ai-landing",
        "/ui-pro/projects",
        "/starters/mobile",
      ]),
    );
    for (const link of links) {
      expect(link).toHaveAccessibleName();
      const images = Array.from(link.querySelectorAll("img"));
      const windows = link.querySelectorAll(
        '[data-browser-appearance="safari"]',
      );
      expect(windows).toHaveLength(images.length);
      for (const image of images) {
        expect(image).toHaveAttribute("alt", "");
        expect(image.closest('[aria-hidden="true"]')).not.toBeNull();
        const frame = image.closest('[data-browser-appearance="safari"]');
        expect(frame?.querySelector("[data-device-title]")).toHaveTextContent(
          `pycolors.io${link.getAttribute("href")}`,
        );
      }
      const sources = images.map((image) => image.getAttribute("src"));
      if (link.getAttribute("href") === "/starters/mobile") {
        expect(sources).toHaveLength(1);
      } else {
        const group = Array.from(new Set(sources));
        expect(group.length).toBeGreaterThan(1);
        expect(sources).toEqual([...group, ...group]);
      }
    }
    const pause = screen.getByRole("checkbox", {
      name: "Pause gallery animation",
    });
    expect(pause).toBeInstanceOf(HTMLInputElement);
    expect(pause).toHaveAttribute("type", "checkbox");
    expect(pause).not.toBeChecked();
    fireEvent.click(pause);
    expect(pause).toBeChecked();
  });

  it("connects the product catalogue to the featured Web preview and the component directory", () => {
    const { container } = render(<HomePage />);
    const hero = container.querySelector<HTMLElement>("[data-home-hero]")!;
    const families = within(hero).getByRole("navigation", { name: "Catalog" });
    expect(
      within(families)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual(["/ui/components", "/blocks", "/ui/examples", "/templates"]);
    const preview = hero.querySelector("figure")!;
    expect(
      families.compareDocumentPosition(preview) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      within(preview).getByRole("link", { name: "Explore demo" }),
    ).toHaveAttribute("href", "/demo#demo-pro");
    const directory = screen.getByRole("navigation", {
      name: "Component guides",
    });
    expect(directory.closest("section")).toHaveAttribute("id", "what-you-get");
    const composition = screen.getByRole("group", {
      name: "Composition preview",
    });
    expect(
      composition.compareDocumentPosition(directory) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      within(directory).getByRole("link", { name: "Component playground" }),
    ).toHaveAttribute("href", "/ui/components");
  });

  it("pairs the Horizon headline with the product demo and pricing", () => {
    const { container } = render(<HomePage />);
    const hero = container.querySelector<HTMLElement>("[data-home-hero]")!;
    const phrase = within(hero).getByText("working dashboard.", {
      exact: true,
    });

    expect(phrase.parentElement).toHaveTextContent(
      "Start with a working dashboard.",
    );
    expect(phrase.closest("h1")).toBe(
      within(hero).getByRole("heading", { level: 1 }),
    );
    expect(hero.querySelector('a[href="/pricing"]')).toHaveAccessibleName(
      "View pricing",
    );
    const pricing = within(hero).getByRole("link", { name: "View pricing" });
    expect(
      within(pricing.parentElement!).getByRole("link", {
        name: "Explore demo",
      }),
    ).toHaveAttribute("href", "/demo");
  });

  it("connects source evaluation to the three setup guides before implementation services", () => {
    render(<HomePage />);
    const documentation = screen.getByRole("region", {
      name: "Choose your Starter Pro documentation.",
    });
    expect(within(documentation).getAllByRole("article")).toHaveLength(3);
    expect(
      within(documentation).getAllByRole("heading", { level: 4 }),
    ).toHaveLength(3);
    expect(within(documentation).getAllByRole("link")).toHaveLength(6);
    for (const slug of [
      "starter-pro",
      "starter-pro-mobile",
      "starter-pro-fullstack",
    ] as const) {
      const product = PRODUCT_DISPLAY[slug];
      expect(
        documentation.querySelector(`a[href="${product.docsHref}"]`),
      ).toHaveAccessibleName();
      expect(
        documentation.querySelector(`a[href="${product.href}"]`),
      ).toHaveAccessibleName();
    }
    expect(within(documentation).queryByRole("button")).toBeNull();
    const services = screen.getByRole("complementary", {
      name: "Custom software, built around your business.",
    });
    expect(
      documentation.compareDocumentPosition(services) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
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

  it("groups the six products by family with a native filter for the catalogue", () => {
    render(<HomePage />);
    const catalogue = within(
      screen.getByRole("region", { name: "Product catalogue" }),
    );
    const filters = within(
      catalogue.getByRole("group", { name: "Filter products by family" }),
    );
    const list = catalogue.getByRole("list");
    expect(list).toHaveAttribute("id", "home-product-list");

    const families = [
      ["All products", "all"],
      ["Starters", "starters"],
      ["Templates", "templates"],
      ["UI Pro", "ui-pro"],
    ];
    const radios = families.map(([name, value]) => {
      const radio = filters.getByRole("radio", { name });
      expect(radio).toBeInstanceOf(HTMLInputElement);
      expect(radio).toHaveAttribute("type", "radio");
      expect(radio).toHaveAttribute("value", value);
      expect(radio).toHaveAttribute("aria-controls", list.id);
      return radio;
    });
    expect(filters.getAllByRole("radio")).toEqual(radios);
    expect(filters.getAllByRole("radio", { checked: true })).toEqual([
      radios[0],
    ]);
    const rows = within(list).getAllByRole("listitem");
    expect(rows).toHaveLength(6);
    for (const [family, products] of [
      [
        "starters",
        [
          "Starter Pro Web",
          "Starter Pro Mobile",
          "Starter Pro Fullstack",
          "Starter Free",
        ],
      ],
      ["templates", ["NA-AI Landing"]],
      ["ui-pro", ["PyColors UI Pro · Projects"]],
    ] as const) {
      const familyRows = rows.filter(
        (row) => row.dataset.productFamily === family,
      );
      expect(
        familyRows.map(
          (row) => within(row).getByRole("heading", { level: 3 }).textContent,
        ),
      ).toEqual(products);
    }

    for (const radio of radios) {
      fireEvent.click(radio);
      expect(filters.getAllByRole("radio", { checked: true })).toEqual([radio]);
    }
  });

  it("pairs the six catalogue products with their own captures and demo destinations", () => {
    render(<HomePage />);
    const catalog = screen.getByRole("region", { name: "Product catalogue" });
    expect(catalog).toHaveAttribute("id", "home-product-catalog");
    expect(catalog).toHaveAttribute("tabindex", "-1");
    const articles = within(catalog).getAllByRole("article");
    const destinations = [
      ["/starters/pro", "/demo#demo-pro"],
      ["/templates/na-ai-landing", "https://na-ai.pycolors.io"],
      ["#home-projects-map", "/ui-pro/projects", "/ui-pro#preview"],
      ["/starters/mobile", "/demo#demo-mobile"],
      ["#home-fullstack-map", "/starters/fullstack", "/demo#demo-mobile"],
      ["/starters/free", "https://starter-demo.pycolors.io"],
    ];
    const productDetails = [
      { accent: "web", term: "Authentication", detail: "Better Auth" },
      { accent: "template", term: "Customization", detail: "config/site.ts" },
      { accent: "projects", term: "Integration", detail: "ProjectWorkspace" },
      {
        accent: "mobile",
        term: "Navigation",
        detail: "secure session storage",
      },
      { accent: "fullstack", term: "Backend", detail: "oRPC" },
      { accent: "free", term: "Local development", detail: "local storage" },
    ];
    expect(articles).toHaveLength(destinations.length);
    for (const [index, article] of articles.entries()) {
      const { accent, term, detail } = productDetails[index];
      expect(article).toHaveAttribute("data-mono-accent", accent);
      expect(within(article).getByRole("term")).toHaveTextContent(term);
      expect(within(article).getByRole("definition")).toHaveTextContent(detail);
      expect(
        within(article)
          .getAllByRole("link")
          .map((link) => link.getAttribute("href")),
      ).toEqual(destinations[index]);
      const captures = within(article).getAllByRole("img");
      const windows = article.querySelectorAll(
        '[data-browser-appearance="safari"]',
      );
      expect(windows).toHaveLength(1);
      for (const capture of captures) {
        expect(windows[0]).toContainElement(capture);
      }
      const screens = within(article).queryAllByRole("radio");
      if (accent === "mobile") {
        expect(captures).toHaveLength(1);
        expect(decodeURIComponent(captures[0].getAttribute("src")!)).toContain(
          "/starters/mobile/native-ios.webp",
        );
        expect(screens).toHaveLength(0);
        continue;
      }
      expect(screens).toHaveLength(2);
      expect(screens[0]).toBeChecked();
      expect(screens[1]).not.toBeChecked();
      for (const [view, control] of screens.entries()) {
        expect(
          document.getElementById(control.getAttribute("aria-controls")!),
        ).toContainElement(captures[view]);
      }
      expect(captures).toHaveLength(2);
      expect(captures[0].getAttribute("src")).not.toBe(
        captures[1].getAttribute("src"),
      );
    }
    const faq = screen.getByRole("region", {
      name: "Frequently asked questions",
    });
    expect(faq.querySelectorAll("details > summary")).toHaveLength(3);
  });

  it("links each resource preview to its directory and counts its public inventory", () => {
    render(<HomePage />);
    const guide = within(
      screen.getByRole("region", { name: "Already building your app?" }),
    );
    const links = guide.getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/ui/components",
      "/blocks",
      "/tools/theme-builder",
    ]);
    expect(links[0]).toHaveTextContent(`${uiComponentCount} public components`);
    expect(links[1]).toHaveTextContent(
      `${BLOCKS_CATALOG.length} public blocks`,
    );
    for (const link of links) expect(link.querySelector("img")).not.toBeNull();
  });

  it("links catalogue cards to diagrams that explain the integration and its documentation", () => {
    render(<HomePage />);
    const catalogue = within(
      screen.getByRole("region", { name: "Product catalogue" }),
    );
    for (const diagram of [
      {
        name: "How Projects connects to your app",
        link: "View the Projects diagram",
        sources: ["Your React app"],
        hub: "ProjectWorkspace",
        outputs: ["Project directory", "Project editor"],
        guide: "/docs/guides/projects",
      },
      {
        name: "Two clients, one Fullstack backend",
        link: "View the Fullstack diagram",
        sources: ["Next.js + React", "React Native + Expo"],
        hub: "Next.js · oRPC",
        outputs: ["Better Auth", "Prisma · PostgreSQL"],
        guide: "/docs/starter-pro/backend#architecture",
      },
    ]) {
      const figure = screen.getByRole("figure", { name: diagram.name });
      expect(
        catalogue.getByRole("link", { name: diagram.link }),
      ).toHaveAttribute("href", `#${figure.id}`);
      expect(figure).toHaveAttribute("tabindex", "-1");
      const nodes = (position: string) =>
        [
          ...figure.querySelectorAll(`[data-map-node="${position}"] strong`),
        ].map((node) => node.textContent);
      expect(nodes("source")).toEqual(diagram.sources);
      expect(nodes("hub")).toEqual([diagram.hub]);
      expect(nodes("output")).toEqual(diagram.outputs);
      expect(within(figure).getByRole("link")).toHaveAttribute(
        "href",
        diagram.guide,
      );
    }
  });

  it("takes readers from the catalogue to a working example and the three starter editions", () => {
    render(<HomePage />);
    const navigation = within(
      screen.getByRole("navigation", { name: "Explore the catalogue" }),
    );
    const lab = screen.getByRole("region", {
      name: "From preview to React code",
    });
    expect(
      navigation.getByRole("link", { name: "React playground" }),
    ).toHaveAttribute("href", `#${lab.id}`);
    const variant = within(lab).getByRole("combobox", {
      name: "Button variant",
    });
    fireEvent.change(variant, { target: { value: "outline" } });
    expect(lab.querySelector("pre code[tabindex]")).toHaveTextContent(
      'variant="outline"',
    );
    expect(lab).toHaveTextContent("pnpm add @pycolors/ui @pycolors/tokens");
    const editions = screen.getByRole("region", {
      name: "Compare Starter Pro editions",
    });
    expect(
      navigation.getByRole("link", { name: "Starter Pro editions" }),
    ).toHaveAttribute("href", `#${editions.id}`);
    const guideChapters = Array.from(lab.parentElement?.children ?? []);
    expect(
      guideChapters.map((chapter) => chapter.hasAttribute("data-mono-band")),
    ).toEqual([false, true, false, true, false, true]);
    expect(
      within(editions)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual(["/starters/pro", "/starters/mobile", "/starters/fullstack"]);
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
    ).toEqual([
      "In the spotlight",
      "Product catalogue",
      "How Projects connects to your app",
      "From preview to React code",
      "Already building your app?",
      "Compare Starter Pro editions",
      "Two clients, one Fullstack backend",
      "Frequently asked questions",
      ...headings,
    ]);
    const sections = Array.from(main.children).filter((el) =>
      el.matches("section.marketing-section"),
    );
    expect(sections).toHaveLength(headings.length);
    expect(sections[0]).toBe(screen.getByRole("region", { name: headings[0] }));
    expect(screen.queryByRole("table", { name: "Projects" })).toBeNull();
    expect(sections[4]).toBe(screen.getByRole("region", { name: headings[4] }));
    expect(sections[5]).toBe(screen.getByRole("region", { name: headings[5] }));
    expect(screen.getByRole("region", { name: headings[0] })).toHaveAttribute(
      "id",
      "start-with-pycolors",
    );
    expect(screen.getByRole("region", { name: headings[2] })).toHaveAttribute(
      "id",
      "what-you-get",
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

  it("keeps exactly two hero/final actions and situation-led rows with one canonical destination each", () => {
    render(<HomePage />);
    const hero = screen.getByRole("heading", { level: 1 }).closest("section")!;
    expect(hero).toHaveAttribute("data-hero-composition", "original");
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
    expect(
      hero.querySelector("p")!.textContent!.split(/\s+/).length,
    ).toBeLessThanOrEqual(35);
    expect(within(hero).queryByRole("button")).toBeNull();
    const rows = within(
      screen.getByRole("list", { name: "PyColors starting points" }),
    ).getAllByRole("listitem");
    expect(rows).toHaveLength(7);
    destinations.forEach(([name, href], i) => {
      expect(
        within(rows[i]!).getByRole("heading", { level: 3, name }),
      ).toBeVisible();
      expect(within(rows[i]!).getAllByRole("link")).toHaveLength(1);
      expect(within(rows[i]!).getByRole("link")).toHaveAttribute("href", href);
    });
    expect(rows[0]).toHaveTextContent(PRODUCT_DISPLAY["na-ai-landing"].name);
    const closing = screen.getByRole("region", { name: headings[7] });
    expect(
      within(closing)
        .getAllByRole("link")
        .map((a) => a.getAttribute("href")),
    ).toEqual(["#start-with-pycolors", "/starters/pro"]);
  });

  it("discovers Mobile and Fullstack as distinct source offers", () => {
    render(<HomePage />);
    const gallery = screen.getByRole("region", { name: headings[0] });
    expect(gallery).toHaveTextContent("One system. Seven entry points.");
    expect(within(gallery).getByText("01 / 07")).toBeVisible();
    const mobile = within(gallery)
      .getByRole("heading", {
        level: 3,
        name: PRODUCT_DISPLAY["starter-pro-mobile"].name,
      })
      .closest("li")!;
    expect(mobile).toHaveTextContent(
      PRODUCT_DISPLAY["starter-pro-mobile"].priceLabel,
    );
    expect(mobile).toHaveTextContent("React Native · Expo");
    expect(mobile).toHaveTextContent(
      "Native iOS and Android source with a compatible backend, configuration, database schema and setup guides. No Web purchase is required.",
    );
    expect(
      within(mobile).getByRole("link", { name: "Explore Starter Pro Mobile" }),
    ).toHaveAttribute("href", "/starters/mobile");
    expect(within(mobile).getAllByRole("link")).toHaveLength(1);
    expect(within(mobile).queryByRole("button")).toBeNull();
    const fullstack = within(gallery)
      .getByRole("heading", {
        level: 3,
        name: PRODUCT_DISPLAY["starter-pro-fullstack"].name,
      })
      .closest("li")!;
    expect(fullstack.querySelector("img")).toBeInTheDocument();
    expect(fullstack.querySelector("img")!.getAttribute("src")).not.toBe(
      mobile.querySelector("img")!.getAttribute("src"),
    );
  });

  it("shows each product’s own screen in the gallery and in the two infrastructure stories", () => {
    const { container } = render(<HomePage />);
    const gallery = screen.getByRole("region", { name: headings[0] });
    const screens = gallery.querySelectorAll("[data-home-capture]");
    expect(
      Array.from(screens, (screen) => screen.getAttribute("data-home-capture")),
    ).toEqual([
      "na-ai-landing",
      "ui",
      "blocks",
      "starter-free",
      "starter-pro",
      "mobile",
      "fullstack",
    ]);
    for (const screen of screens) {
      expect(screen.querySelectorAll("img").length).toBeGreaterThan(0);
      for (const image of screen.querySelectorAll("img")) {
        expect(image.alt).not.toBe("");
        expect(decodeURIComponent(image.src)).not.toContain("/concepts/");
      }
    }
    expect(screens[2]!.querySelector("img")!.src).toContain(
      "onboarding-checklist",
    );
    expect(screens[5]!.querySelector("img")!.src).toContain("native-ios");
    expect(screens[6]!.querySelectorAll("img")).toHaveLength(2);
    const infrastructure = screen.getByRole("region", { name: headings[3] });
    expect(infrastructure).toHaveAttribute("id", "infrastructure");
    const stories = [
      within(infrastructure).getByRole("article", {
        name: "PyColors Starter Free",
      }),
      within(infrastructure).getByRole("article", {
        name: PRODUCT_DISPLAY["starter-pro"].name,
      }),
    ];
    expect(stories).toHaveLength(2);
    expect(stories[0]).toHaveAccessibleName("PyColors Starter Free");
    expect(stories[1]).toHaveAccessibleName(
      PRODUCT_DISPLAY["starter-pro"].name,
    );
    expect(
      container.querySelectorAll("[data-product-preview=starter-free]"),
    ).toHaveLength(1);
    expect(
      container.querySelectorAll("[data-product-preview=starter-pro]"),
    ).toHaveLength(1);
    expect(stories[0]).toHaveTextContent(
      "Mock authentication, payments & data",
    );
    expect(stories[1]).toHaveTextContent(
      "Validated ZIP, guides & operational checks",
    );
  });

  it("offers one clear handoff to the complete Theme Builder without a second editor", () => {
    render(<HomePage />);
    const section = screen.getByRole("region", { name: headings[5] });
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

  it("features Mobile and Fullstack before implementation with distinct product and setup actions", () => {
    render(<HomePage />);
    const products = screen.getByRole("region", {
      name: "Your next application. Web, Mobile, or both.",
    });
    const gallery = screen.getByRole("region", { name: headings[0] });
    const foundations = screen.getByRole("region", { name: headings[2] });
    expect(
      gallery.compareDocumentPosition(products) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      products.compareDocumentPosition(foundations) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(products).toHaveAttribute("id", "starter-pro-mobile");
    expect(within(products).getAllByRole("article")).toHaveLength(2);
    for (const slug of [
      "starter-pro-mobile",
      "starter-pro-fullstack",
    ] as const) {
      const product = PRODUCT_DISPLAY[slug];
      const card = within(products).getByRole("article", {
        name: product.name,
      });
      expect(within(card).getByRole("heading", { level: 3 })).toHaveTextContent(
        product.name,
      );
      expect(card).toHaveTextContent(product.priceLabel);
      expect(card).toHaveTextContent("One-time payment · VAT included");
      expect(card).toHaveTextContent("Source licence");
      expect(
        card.querySelector(`a[href="${product.href}"]`),
      ).toHaveAccessibleName();
      expect(
        card.querySelector(`a[href="${product.docsHref}"]`),
      ).toHaveAccessibleName();
      expect(within(card).getAllByRole("link")).toHaveLength(2);
      expect(card.querySelector("figure figcaption")).toHaveTextContent("iOS");
    }
    expect(products).toHaveTextContent(
      "Mobile includes a compatible backend. Fullstack adds the Web interface with the same accounts and data.",
    );
    expect(
      within(products).getByRole("link", { name: "Compare source licences" }),
    ).toHaveAttribute("href", "/pricing#source-licences");
    expect(within(products).queryByRole("button")).toBeNull();
    expect(products.textContent).not.toMatch(/Coming soon|Now available/);
  });

  it("retains the documentation, product and trust handoffs", () => {
    render(<HomePage />);
    expect(
      screen.getByRole("link", { name: "Read the UI Explorer guide" }),
    ).toHaveAttribute("href", "/docs/ui/storybook");
    for (const href of [
      "/docs/ui/installation",
      "/docs/ui/accessibility",
      "/docs/ui/theming",
      "/docs/ui/composition",
      "/docs/ui/storybook",
      "/ui/patterns",
      "/ui/examples",
      "/docs/starter/installation",
      "/docs/starter/upgrade",
      "/docs/starter-pro/what-is-included",
      "/docs/starter-pro/getting-started",
      "/docs/starter-pro/delivery",
      "/pricing",
      "/roadmap",
      "/changelog",
      "/open-source",
      "/license",
      "/terms",
      "/privacy",
      "/orders/support",
    ]) {
      expect(document.querySelector(`main a[href="${href}"]`)).not.toBeNull();
    }
    const production = screen.getByRole("region", { name: headings[3] });
    expect(
      within(production).getByRole("link", {
        name: "Open the Starter Free demo",
      }),
    ).toHaveAttribute("href", "https://starter-demo.pycolors.io");
    expect(production).toHaveTextContent(
      "Authentication, payments and data are mocked.",
    );
    expect(production).toHaveTextContent(
      "configuration, integration and production checks",
    );
    expect(
      screen.getAllByRole("button", {
        name: `Buy Starter Pro — ${PRODUCT_DISPLAY["starter-pro"].priceLabel}`,
      }),
    ).toHaveLength(1);
    expect(
      within(production).getByRole("button", { name: /Buy Starter Pro/ }),
    ).toBeVisible();
  });

  it("provides a clear project-quote handoff alongside the starters", () => {
    render(<HomePage />);
    const production = screen.getByRole("region", { name: headings[3] });
    const implementation = within(production).getByRole("complementary", {
      name: "Custom software, built around your business.",
    });
    expect(implementation).toHaveTextContent("written proposal");
    expect(
      within(implementation).getByRole("link", {
        name: "Explore our services",
      }),
    ).toHaveAttribute("href", "/services");
    expect(implementation).toHaveTextContent(
      "Source licence and provider costs are separate.",
    );
    const process = within(implementation).getByRole("list", {
      name: "Implementation process",
    });
    expect(within(process).getAllByRole("listitem")).toHaveLength(3);
    const details = implementation.querySelector("details")!;
    const summary = within(implementation)
      .getByText("Explore implementation services")
      .closest("summary")!;
    expect(details.open).toBe(true);
    expect(
      within(implementation).getByRole("region", { name: "Guided setup" }),
    ).toBeVisible();
    fireEvent.click(summary);
    expect(details.open).toBe(false);
    fireEvent.click(summary);
    expect(details.open).toBe(true);
    for (const service of Object.values(STARTER_PRO_SERVICES)) {
      const offer = within(implementation).getByRole("region", {
        name: service.title,
      });
      expect(offer).toBeVisible();
      expect(offer).toHaveTextContent(service.priceLabel);
      expect(offer).toHaveTextContent(service.description);
      expect(offer).toHaveTextContent(service.deliverable);
      for (const highlight of service.highlights)
        expect(offer).toHaveTextContent(highlight);
      expect(
        within(offer).getByRole("link", { name: service.action }),
      ).toHaveAttribute("href", service.href);
    }
    expect(
      within(implementation).getByRole("link", {
        name: "Review scope & support",
      }),
    ).toHaveAttribute("href", "/docs/starter-pro/implementation-support");
  });

  it("supports purchase decisions with public source, a real demo and delivery guidance", () => {
    render(<HomePage />);
    const trust = screen.getByRole("region", { name: headings[6] });
    for (const [label, href] of [
      ["Explore PyColors UI", "/ui"],
      ["Open the Starter Free demo", "https://starter-demo.pycolors.io"],
      ["Understand purchase and delivery", "/docs/starter-pro/delivery"],
    ]) {
      expect(within(trust).getByRole("link", { name: label })).toHaveAttribute(
        "href",
        href,
      );
    }
    expect(trust).toHaveTextContent("mock authentication, payments and data");
    expect(trust).toHaveTextContent(
      "licence, included files, setup requirements and delivery process",
    );
    const infrastructure = screen.getByRole("region", { name: headings[3] });
    for (const name of [
      "Starter Free dashboard with example projects and metrics",
      "Starter Pro dashboard with sample projects and workspace metrics",
    ]) {
      expect(within(infrastructure).getByRole("img", { name })).toBeVisible();
    }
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
      "what-you-get",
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
