import * as React from "react";
import Link from "next/link";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";

import { MarketingLinkButton } from "../../components/marketing/cta-panel";
import { catalogEntries, catalogGroups } from "../../lib/blocks/discovery";
import BlockCategoryPage from "../../app/[locale]/(site)/blocks/[category]/page";
import type { BlockSource } from "../../lib/blocks/source";
import { CatalogMeasurement } from "@/components/analytics/catalog-measurement";
import { BlockCatalogExample } from "@/components/marketing/blocks/block-catalog-example";
import { storePrivacyConsent } from "@/lib/privacy-consent";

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
  "Browse by category",
  "Need the complete application foundation?",
];

async function openShowcase(article: HTMLElement) {
  const summary = article.querySelector("summary");
  if (summary) fireEvent.click(summary);
  return within(article).findByTestId("block-showcase");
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
  it("keeps a secondary example mounted and its draft after it is collapsed", async () => {
    const { container } = render(
      <BlockCatalogExample lead={false} title="Form">
        <input aria-label="Example draft" />
      </BlockCatalogExample>,
    );
    const details = container.querySelector("details")!;
    const toggle = (open: boolean) =>
      act(() => {
        details.open = open;
        fireEvent(details, new Event("toggle"));
      });
    expect(screen.queryByRole("textbox")).toBeNull();
    toggle(true);
    const input = screen.getByRole("textbox", { name: "Example draft" });
    fireEvent.change(input, { target: { value: "Work in progress" } });
    toggle(false);
    toggle(true);
    expect(screen.getByRole("textbox", { name: "Example draft" })).toBe(input);
    expect(input).toHaveValue("Work in progress");
  });

  it("places the catalogue immediately after an introduction with working paths to the table and integration guide", async () => {
    render(await catalogPage());
    const main = screen.getByRole("main");
    const title = within(main).getByRole("heading", {
      name: "React blocks",
      level: 1,
    });
    const hero = title.closest("header")!;
    expect(
      within(hero).getByRole("link", { name: "Try the data table" }),
    ).toHaveAttribute("href", "/blocks/data#block-data-table");
    expect(
      within(hero).getByRole("link", { name: "Integration guide" }),
    ).toHaveAttribute("href", "/docs/blocks");
    const directory = within(main).getByRole("region", {
      name: sectionNames[0],
    });
    expect(directory.previousElementSibling).toBe(hero);
    expect(directory).toHaveAttribute("id", "block-catalog");
    expect(main.querySelectorAll("h1")).toHaveLength(1);
    expect(screen.getAllByTestId("block-showcase")).toHaveLength(1);
    expect(
      screen.getByTestId("block-showcase").closest("article"),
    ).toHaveAttribute("data-catalog-id", "data/data-table");
    for (const id of [
      "account/workspace-members",
      "commerce/billing-overview",
    ]) {
      expect(
        main.querySelector(`article[data-catalog-id="${id}"] > details`),
      ).not.toHaveAttribute("open");
    }
  });

  it.each(["all", "free", "pro"] as const)(
    "links only the %s categories with exact counts, useful descriptions and real previews",
    async (access) => {
      render(await catalogPage(access));
      const directory = screen.getByRole("region", { name: sectionNames[0] });
      const nav = within(directory).getByRole("navigation", {
        name: "Block categories",
      });
      const groups = catalogGroups(access);
      expect(within(nav).getAllByRole("link")).toHaveLength(groups.length);
      for (const group of groups) {
        const link = within(nav).getByRole("link", { name: group.label });
        expect(link).toHaveAccessibleDescription(group.description);
        expect(link).toHaveAttribute(
          "href",
          `/blocks/${group.slug}${access === "all" ? "" : `?access=${access}`}`,
        );
        expect(link.closest("li")).toHaveTextContent(
          String(group.entries.length),
        );
        expect(link.closest("li")).toHaveAttribute(
          "id",
          `category-${group.slug}`,
        );
        expect(link.closest("li")?.querySelector("img")).not.toBeNull();
      }
      const filters = within(directory).getByRole("navigation", {
        name: "Filter by access",
      });
      expect(
        within(filters).getByRole("link", { current: true }),
      ).toHaveAttribute(
        "href",
        access === "all"
          ? "/blocks#block-catalog"
          : `/blocks?access=${access}#block-catalog`,
      );
      if (access === "pro") {
        const board = catalogEntries.find(
          (entry) => entry.id === "project-board",
        )!;
        expect(
          screen.getByRole("link", { name: "Try the project board" }),
        ).toHaveAttribute("href", board.demoHref);
        expect(screen.queryByTestId("block-showcase")).toBeNull();
      }
    },
  );

  it("makes every free example and its source available inside its category and links Pro to the actual product", async () => {
    for (const group of catalogGroups("all")) {
      render(
        await BlockCategoryPage({
          params: Promise.resolve({ locale: "en", category: group.slug }),
          searchParams: Promise.resolve({}),
        }),
      );
      const cards = screen.getAllByRole("article");
      expect(cards).toHaveLength(group.entries.length);
      for (const entry of group.entries) {
        const heading = screen.getByRole("heading", {
          name: entry.title,
          level: 3,
        });
        const card = heading.closest("article")!;
        expect(card).toHaveAttribute("data-catalog-id", entry.id);
        expect(within(heading).getByRole("link")).toHaveAttribute(
          "href",
          entry.href,
        );
        expect(card).toHaveTextContent(entry.description);
        if (entry.access === "free") {
          expect(
            within(card).getByRole("link", {
              name: `Open ${entry.title} documentation`,
            }),
          ).toHaveAttribute("href", entry.guideHref);
          expect(
            card.querySelector('[data-catalog-action="source"]'),
          ).toHaveAttribute("href", entry.guideHref + "#copy-source");
          expect(await openShowcase(card)).toHaveTextContent("Preview Code");
        } else {
          const preview = within(card).getByRole("link", {
            name: `Preview — ${entry.title}`,
          });
          expect(preview).toHaveAttribute("href", entry.demoHref);
          expect(preview).toHaveAccessibleDescription("Pro Source licence");
          expect(
            card.querySelector('[data-catalog-action="source"]'),
          ).toBeNull();
        }
      }
      cleanup();
    }
  });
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
    expect(icons.length).toBeGreaterThan(0);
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

describe("Featured Block demo", () => {
  afterEach(() => {
    localStorage.clear();
    history.replaceState(null, "", "/");
    vi.unstubAllGlobals();
  });

  it.each(["all", "free", "pro"] as const)(
    "identifies the demo once per consented click with the %s filter",
    async (filter) => {
      const queue: unknown[] = [];
      vi.stubGlobal("dataLayer", queue);
      history.replaceState(null, "", `/blocks?access=${filter}#private`);
      render(
        <div onClickCapture={(event) => event.preventDefault()}>
          <CatalogMeasurement entries={catalogEntries} />
          {await catalogPage(filter)}
        </div>,
      );
      const pro = filter === "pro";
      const link = screen.getByRole("link", {
        name: pro ? "Try the project board" : "Try the data table",
      });
      const entryId = pro ? "project-board" : "data/data-table";
      expect(link).toHaveAttribute("data-catalog-id", entryId);
      fireEvent.click(link);
      expect(queue).toHaveLength(0);
      storePrivacyConsent("accepted");
      fireEvent.click(link);
      expect(queue).toHaveLength(1);
      storePrivacyConsent("denied");
      fireEvent.click(link);
      expect(queue).toStrictEqual([
        {
          event: "catalog_engagement",
          status: "demo",
          catalogSurface: "blocks",
          entryId,
          categoryId: pro ? "account" : "data",
          access: pro ? "pro" : "free",
          packId: pro ? "projects" : null,
          accessFilter: null,
          targetProduct: null,
        },
      ]);
    },
  );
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
