import * as React from "react";
import Link from "next/link";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";

import { MarketingLinkButton } from "../../components/marketing/cta-panel";
import { BLOCK_CATEGORIES, BLOCKS_CATALOG } from "../../lib/blocks/catalog";
import { catalogEntries } from "../../lib/blocks/discovery";
import type { BlockSource } from "../../lib/blocks/source";

vi.mock("@/lib/blocks/source.server", () => ({
  readBlockSource: () => ({
    directory: "src/components/blocks/example",
    files: [
      {
        path: "index.tsx",
        language: "tsx",
        content: "export default function CanonicalBlock() { return null; }",
      },
    ],
  }),
}));

vi.mock("@/components/marketing/blocks/block-catalog-preview", () => ({
  BlockCatalogPreview: () => <div data-testid="block-preview" />,
}));

vi.mock("@/components/marketing/blocks/block-showcase-tabs", () => ({
  BlockShowcaseTabs: ({ source }: Readonly<{ source: BlockSource }>) => (
    <div
      data-testid="block-showcase"
      data-source-length={source.files[0].content.length}
    >
      Preview Code
    </div>
  ),
}));

const { default: BlocksPage, generateMetadata } =
  await import("../../app/[locale]/(site)/blocks/page");
function catalogPage(access?: string) {
  return BlocksPage({ searchParams: Promise.resolve({ access }) });
}
const metadata = await generateMetadata({
  params: Promise.resolve({ locale: "en" }),
});

const sectionNames = [
  "Choose the interface you need next",
  "Need the complete application foundation?",
];

function getHero() {
  const hero = screen.getByRole("heading", { level: 1 }).closest("section");
  if (!hero) throw new Error("The shared PageHero section is missing");
  return hero;
}

function expectLinkButton(link: HTMLElement, primary: boolean) {
  expect(link.tagName).toBe("A");
  expect(link).toHaveAttribute("data-slot", "button");
  expect(link).toHaveClass(
    "min-h-8.5",
    "max-sm:min-h-11",
    "h-auto",
    "whitespace-normal",
  );
  expect(link).toHaveClass("rounded-full", "focus-visible:ring-[3px]");
  expect(link).not.toHaveAttribute("role", "button");
  if (primary) {
    expect(link).toHaveClass("bg-primary", "text-primary-foreground");
  } else {
    expect(link).toHaveClass("border", "border-border", "bg-transparent");
    expect(link).not.toHaveClass("bg-primary");
  }
}

describe("Blocks Marketing consistency", () => {
  it("keeps one main, one hero and labelled full-width sections", async () => {
    render(await catalogPage());
    const main = screen.getByRole("main");
    expect(screen.getAllByRole("main")).toHaveLength(1);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(main).toHaveAttribute("id", "content");
    expect(main).toHaveAttribute("tabindex", "-1");
    expect(getHero().querySelector(".max-w-5xl")).not.toBeNull();

    const sections = Array.from(main.children).filter(
      (element) => element.tagName === "SECTION",
    );
    expect(sections).toHaveLength(sectionNames.length);
    sectionNames.forEach((name, index) => {
      const section = screen.getByRole("region", { name });
      const heading = within(section).getByRole("heading", { level: 2 });
      expect(section).toBe(sections[index]);
      expect(section).toHaveAttribute("aria-labelledby", heading.id);
      expect(section).toHaveClass("border-t", "border-border-subtle");
      expect(section).toHaveClass("py-16", "lg:py-20");
      expect(section).not.toHaveClass("overflow-hidden");
    });
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(2);
  });

  it("gives hero actions primary-first native link semantics", async () => {
    render(await catalogPage());
    const links = within(getHero()).getAllByRole("link");
    expect(links).toHaveLength(2);
    const primary = within(getHero()).getByRole("link", {
      name: "Explore Blocks",
    });
    const secondary = within(getHero()).getByRole("link", {
      name: "Integration guide",
    });
    expect(links).toEqual([primary, secondary]);
    expect(primary).toHaveAttribute("href", "#block-catalog");
    expect(secondary).toHaveAttribute("href", "/docs/blocks");
    expectLinkButton(primary, true);
    expectLinkButton(secondary, false);
  });

  it("opens the public checklist from the matching theme and mobile captures", async () => {
    render(await catalogPage());
    const preview = screen.getByRole("link", {
      name: "Onboarding checklist Interactive preview",
    });
    const block = catalogEntries.find(
      (entry) => entry.id === "account/onboarding-checklist",
    );
    expect(preview).toHaveAttribute("href", block?.demoHref);
    for (const [index, theme] of ["light", "dark"].entries()) {
      const picture = preview.querySelectorAll("picture")[index];
      const file = `/images/blocks/onboarding-checklist-en-${theme}`;
      expect(picture?.querySelector("img")).toHaveAttribute(
        "src",
        `${file}.webp`,
      );
      expect(picture?.querySelector("source")).toHaveAttribute(
        "srcset",
        `${file}-mobile.webp`,
      );
    }
  });

  it("renders every canonical Block once with one documentation action and showcase", async () => {
    render(await catalogPage());
    const catalog = screen.getByRole("region", { name: sectionNames[0] });
    const articles = within(catalog).getAllByRole("article");
    expect(articles).toHaveLength(catalogEntries.length);
    expect(within(catalog).getAllByTestId("block-showcase")).toHaveLength(
      BLOCKS_CATALOG.length,
    );

    expect(
      within(catalog).getAllByText(/Browse by use or access/),
    ).toHaveLength(1);
    expect(
      within(catalog).getByRole("link", { name: "Changelog page" }),
    ).toHaveAttribute("href", "/blocks/marketing/changelog-page");

    BLOCKS_CATALOG.forEach((block) => {
      const heading = within(catalog).getByRole("heading", {
        name: block.title,
        level: 4,
      });
      const article = heading.closest("article");
      if (!article) throw new Error(`Missing catalog article for ${block.id}`);
      const scoped = within(article);
      expect(article.closest("section")).toHaveAccessibleName(block.category);
      expect(article).toHaveTextContent(block.description);
      expect(
        scoped.getByRole("link", {
          name: `Open ${block.title} documentation`,
        }),
      ).toHaveAttribute("href", block.href);
      expect(scoped.getByTestId("block-showcase")).toHaveTextContent(
        "Preview Code",
      );
    });
  });

  it("keeps ordered category navigation", async () => {
    render(await catalogPage());
    const catalog = screen.getByRole("region", { name: sectionNames[0] });
    expect(
      within(catalog).getByRole("link", { name: "Explore Projects in UI Pro" }),
    ).toHaveAttribute("href", "/ui-pro#components");
    const navigation = within(catalog).getByRole("navigation", {
      name: "Block categories",
    });
    const categoryLinks = within(navigation).getAllByRole("link");
    expect(categoryLinks).toHaveLength(BLOCK_CATEGORIES.length);

    BLOCK_CATEGORIES.forEach((category, index) => {
      expect(categoryLinks[index]).toHaveTextContent(category.label);
      expect(categoryLinks[index]).toHaveAttribute(
        "href",
        `#category-${category.slug}`,
      );
      const section = within(catalog).getByRole("region", {
        name: category.label,
      });
      const expectedCount = catalogEntries.filter(
        (entry) => entry.category === category.slug,
      ).length;
      expect(
        catalog.querySelectorAll(`a[href="#category-${category.slug}"]`),
      ).toHaveLength(1);
      expect(categoryLinks[index]).toHaveTextContent(String(expectedCount));
      expect(section).toHaveAttribute("id", `category-${category.slug}`);
      expect(section).toHaveAttribute("tabindex", "-1");
      expect(within(section).getAllByRole("article")).toHaveLength(
        expectedCount,
      );
    });
  });

  it.each(["free", "pro"] as const)(
    "shows only matching %s entries and the rights for that access",
    async (access) => {
      render(await catalogPage(access));
      const catalog = screen.getByRole("region", { name: sectionNames[0] });
      const visible = catalogEntries.filter((entry) => entry.access === access);
      const cards = within(catalog).getAllByRole("article");
      expect(cards.map((card) => card.dataset.catalogId).sort()).toEqual(
        visible.map((entry) => entry.id).sort(),
      );
      const filter = within(catalog).getByRole("navigation", {
        name: "Filter by access",
      });
      expect(
        within(filter).getByRole("link", { current: true }),
      ).toHaveAttribute("href", `/blocks?access=${access}#block-catalog`);
      for (const card of cards) {
        expect(card).toHaveAttribute("data-catalog-access", access);
        const entry = visible.find(
          (entry) => entry.id === card.dataset.catalogId,
        )!;
        if (entry.access === "pro") {
          expect(within(card).getByText("Pro")).toBeVisible();
          expect(
            within(card).getByRole("link", { name: entry.title }),
          ).toHaveAttribute("href", entry.href);
          const preview = within(card).getByRole("link", {
            name: `Try it: ${entry.title}`,
          });
          expect(preview).toHaveAttribute("href", entry.demoHref);
          expect(preview).toHaveAccessibleDescription("Pro Private preview");
          expect(within(card).getByRole("img")).toHaveAttribute(
            "src",
            `/images/ui-pro/${(entry.composition.cardPreview ?? entry.composition).file}.webp`,
          );
          expect(
            within(card).getByRole("link", { name: "Projects pack" }),
          ).toHaveAttribute("href", entry.packHref);
          expect(within(card).queryByTestId("block-showcase")).toBeNull();
        } else {
          expect(
            within(card).queryByText("Pro", {
              selector: '[data-slot="badge"]',
            }),
          ).toBeNull();
          expect(card).toHaveTextContent("Public source");
          expect(within(card).getByTestId("block-showcase")).toBeVisible();
        }
      }
    },
  );

  it("can recover from an unknown access filter without empty categories", async () => {
    render(await catalogPage("unknown"));
    const catalog = screen.getByRole("region", { name: sectionNames[0] });
    expect(within(catalog).queryByRole("article")).toBeNull();
    expect(
      within(catalog).queryByRole("navigation", { name: "Block categories" }),
    ).toBeNull();
    expect(
      within(catalog).getByRole("link", { name: "Show all compositions" }),
    ).toHaveAttribute("href", "/blocks#block-catalog");
  });

  it("keeps the Starter decision and closing action order", async () => {
    render(await catalogPage());
    const closing = screen.getByRole("region", { name: sectionNames[1] });
    const primary = within(closing).getByRole("link", {
      name: "Explore Starter Pro",
    });
    const secondary = within(closing).getByRole("link", {
      name: "Browse templates",
    });
    expect(within(closing).getAllByRole("link")).toEqual([primary, secondary]);
    expect(primary).toHaveAttribute("href", "/starters/pro");
    expect(secondary).toHaveAttribute("href", "/templates");
    expectLinkButton(primary, true);
    expectLinkButton(secondary, false);
    expect(metadata.alternates).toMatchObject({ canonical: "/blocks" });
  });

  it("keeps icons decorative and passes structural axe checks", async () => {
    const { container } = render(await catalogPage());
    const icons = container.querySelectorAll("svg");
    expect(icons.length).toBeGreaterThan(BLOCKS_CATALOG.length);
    icons.forEach((icon) => {
      expect(icon.closest('[aria-hidden="true"]')).not.toBeNull();
      expect(icon).not.toHaveAttribute("tabindex", "0");
    });
    const result = await axe(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(result).toHaveNoViolations();
  });
});

describe("MarketingLinkButton", () => {
  it("preserves the child Link, callback, ref and native focus", () => {
    const ref = React.createRef<HTMLAnchorElement>();
    const onClick = vi.fn();
    render(
      <MarketingLinkButton>
        <Link
          href="/docs/blocks"
          ref={ref}
          onClick={(event) => {
            event.preventDefault();
            onClick();
          }}
        >
          Browse source
        </Link>
      </MarketingLinkButton>,
    );
    const link = screen.getByRole("link", { name: "Browse source" });
    expect(ref.current).toBe(link);
    expect(link).toHaveAttribute("href", "/docs/blocks");
    expectLinkButton(link, true);
    link.focus();
    fireEvent.click(link);
    expect(onClick).toHaveBeenCalledOnce();
    expect(link).toHaveFocus();
  });

  it("preserves caller-owned external link attributes", () => {
    render(
      <MarketingLinkButton variant="outline">
        <a
          href="https://example.com/docs"
          target="_blank"
          rel="noopener noreferrer"
        >
          External guide
        </a>
      </MarketingLinkButton>,
    );
    const link = screen.getByRole("link", { name: "External guide" });
    expectLinkButton(link, false);
    expect(link).toHaveAttribute("href", "https://example.com/docs");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("allows long labels and merges caller geometry last", () => {
    const label = "Read the complete source-copy and integration documentation";
    render(
      <MarketingLinkButton className="px-8 rounded-lg">
        <Link href="/docs/blocks">{label}</Link>
      </MarketingLinkButton>,
    );
    const link = screen.getByRole("link", { name: label });
    expect(link).toHaveClass("max-w-full", "min-w-0", "whitespace-normal");
    expect(link).toHaveClass("h-auto", "min-h-8.5", "px-8", "rounded-lg");
    for (const token of ["px-6", "rounded-full", "rounded-md", "h-10"]) {
      expect(link).not.toHaveClass(token);
    }
  });
});
