import type { Metadata } from "next";
import { cn } from "@pycolors/ui";
import Image from "next/image";
import { ArrowDownRight, ArrowRight, BookOpen } from "lucide-react";
import { Container } from "@/components/container";
import { MarketingBreadcrumb } from "@/components/marketing/breadcrumb";
import { MarketingLinkButton } from "@/components/marketing/cta-panel";
import frame from "@/components/marketing/framed-page.module.css";
import { UiSectionNav } from "@/components/marketing/ui-section-nav";
import {
  catalogAccessOptions,
  catalogEntries,
  catalogGroups,
  parseCatalogAccess,
  type CatalogAccess,
} from "@/lib/blocks/discovery";
import { localizePageMetadata } from "@/lib/i18n/metadata";
import { Link } from "@/lib/i18n/navigation";
import { useCopy } from "@/lib/i18n/use-copy";
import { CompositionThumbnail } from "../ui-pro/composition-thumbnail";
import { BlockCatalogCard, ProCatalogCard } from "./catalog-cards";
import directory from "./directory.module.css";
import framed from "./blocks-framed.module.css";

const title = "PyColors Blocks — Free and Pro React compositions";
const description =
  "Browse free React Blocks and PyColors UI Pro compositions. Try the interfaces, copy public source and explore the Projects source licence.";

const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/blocks" },
  openGraph: {
    title,
    description,
    url: "/blocks",
    siteName: "PyColors",
    type: "website",
    images: ["/seo/og-main.png"],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/seo/twitter-main.png"],
  },
};

const accessCounts = {
  all: catalogEntries.length,
  free: catalogEntries.filter((entry) => entry.access === "free").length,
  pro: catalogEntries.filter((entry) => entry.access === "pro").length,
};
const table = catalogEntries.find((entry) => entry.id === "data/data-table");
const board = catalogEntries.find((entry) => entry.id === "project-board");
const additionalPilotBlocks = catalogEntries.flatMap((entry) =>
  entry.access === "free" && entry.id !== table?.id && "nextStep" in entry.block
    ? [entry]
    : [],
);

function CategoryTile({
  group,
  access,
}: {
  group: ReturnType<typeof catalogGroups>[number];
  access: CatalogAccess;
}) {
  const t = useCopy();
  const first = group.entries[0]!;
  const categoryHref = `/blocks/${group.slug}${access === "all" ? "" : `?access=${access}`}`;
  return (
    <li id={`category-${group.slug}`} className={directory.tile}>
      <div className={directory.capture} aria-hidden="true">
        {access === "pro" && first.access === "pro" ? (
          <CompositionThumbnail
            entry={first.composition}
            locale={t.locale}
            alt=""
          />
        ) : (
          <div className={directory.screen}>
            {(["light", "dark"] as const).map((theme) => (
              <Image
                key={theme}
                alt=""
                fill
                sizes="(min-width: 62rem) 27vw, (min-width: 40rem) 42vw, 85vw"
                className={
                  theme === "light" ? "dark:hidden" : "hidden dark:block"
                }
                src={`/images/blocks/${group.cover}-${t.locale}-${theme}.webp`}
              />
            ))}
          </div>
        )}
      </div>
      <div className={directory.tileText}>
        <div className={directory.tileHeading}>
          <h3>
            {" "}
            <Link
              href={categoryHref}
              data-catalog-action="category"
              data-catalog-category={group.slug}
              aria-describedby={`tile-${group.slug}-description`}
              prefetch={false}
            >
              {t(group.label)}
            </Link>
          </h3>
          <span className={directory.count}>
            {group.entries.length}{" "}
            {t(group.entries.length === 1 ? "example" : "examples")}
          </span>
        </div>
        <p id={`tile-${group.slug}-description`}>{t(group.description)}</p>
        <ArrowRight
          size={16}
          aria-hidden="true"
          className={directory.tileArrow}
        />
      </div>
    </li>
  );
}

function BlocksDiscovery({ access }: { access: CatalogAccess | null }) {
  const tSite = useCopy();
  const categoryGroups = catalogGroups(access);
  const featured = access === "pro" ? board : table;
  const dataHref =
    access === "free" ? "/blocks/data?access=free" : "/blocks/data";
  return (
    <main
      id="content"
      tabIndex={-1}
      className={cn(
        "focus:outline-none",
        frame.page,
        frame.medium,
        directory.page,
        framed.page,
      )}
    >
      <Container>
        <div className={frame.frame}>
          <header className={cn(frame.hero, framed.hero)}>
            <div className={framed.heroNav}>
              <UiSectionNav
                active="blocks"
                breadcrumb={<MarketingBreadcrumb route="/blocks" />}
              />
            </div>
            <p className={frame.eyebrow}>{tSite("PyColors Blocks")}</p>
            <h1 className={cn(frame.heroTitle, framed.heroTitle)}>
              {tSite("React blocks")}
            </h1>
            <p className={frame.heroDescription}>
              {tSite(
                "Ready-made sections for your app. Try a free block, copy its React code, or explore a demo from the UI Pro Projects pack.",
              )}
            </p>
            <div className={frame.heroActions}>
              {featured && (
                <MarketingLinkButton>
                  <Link
                    href={
                      access === "pro"
                        ? featured.demoHref
                        : `${dataHref}#block-data-table`
                    }
                    data-catalog-action="demo"
                    data-catalog-id={featured.id}
                  >
                    {tSite(
                      access === "pro"
                        ? "Try the project board"
                        : "Try the data table",
                    )}
                    <ArrowDownRight aria-hidden="true" className="size-4" />
                  </Link>
                </MarketingLinkButton>
              )}
              <MarketingLinkButton variant="outline">
                <Link href="/docs/blocks" data-catalog-action="guide">
                  <BookOpen className="size-4" aria-hidden="true" />
                  {tSite("Integration guide")}
                </Link>
              </MarketingLinkButton>
              <Link href="/pages" className={frame.textLink}>
                {tSite("Explore SaaS pages")}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </header>
          <section
            id="block-catalog"
            aria-labelledby="blocks-catalog-title"
            tabIndex={-1}
            className={cn(frame.band, directory.directory, framed.catalog)}
          >
            <span className={frame.cross} aria-hidden="true" />
            <div className={cn(directory.catalogBar, framed.catalogBar)}>
              <h2 id="blocks-catalog-title">{tSite("Browse by category")}</h2>
              <nav
                aria-label={tSite("Filter by access")}
                className={directory.access}
              >
                {catalogAccessOptions.map(({ id, label }) => (
                  <Link
                    key={id}
                    href={
                      id === "all"
                        ? "/blocks#block-catalog"
                        : `/blocks?access=${id}#block-catalog`
                    }
                    aria-current={access === id ? "true" : undefined}
                    data-catalog-action="filter"
                    data-catalog-filter={id}
                    prefetch={false}
                  >
                    {tSite(label)} <span>{accessCounts[id]}</span>
                  </Link>
                ))}
              </nav>
            </div>
            {access && categoryGroups.length ? (
              <nav
                aria-label={tSite("Block categories")}
                className={framed.tilesNav}
              >
                <ul className={cn(directory.tiles, framed.tiles)}>
                  {categoryGroups.map((group) => (
                    <CategoryTile
                      key={group.slug}
                      group={group}
                      access={access}
                    />
                  ))}
                </ul>
              </nav>
            ) : (
              <div className={cn(directory.empty, framed.empty)}>
                <p>{tSite("No compositions match this filter.")}</p>
                <Link
                  href="/blocks#block-catalog"
                  data-catalog-action="filter"
                  data-catalog-filter="all"
                >
                  {tSite("Show all compositions")}{" "}
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            )}
          </section>
          {access && featured && (
            <section
              aria-labelledby="blocks-featured"
              className={cn(frame.band, framed.featured)}
            >
              <span className={frame.cross} aria-hidden="true" />
              <div
                className={cn(directory.featureHeading, framed.featureHeading)}
              >
                <h2 id="blocks-featured">{tSite("Try a block")}</h2>
                <Link
                  href={access === "pro" ? "/ui-pro#components" : dataHref}
                  className={frame.textLink}
                  data-catalog-action={
                    access === "pro" ? "product" : "category"
                  }
                  data-catalog-product={access === "pro" ? "ui-pro" : undefined}
                  data-catalog-category={access === "pro" ? undefined : "data"}
                >
                  {tSite(
                    access === "pro"
                      ? "Explore Projects in UI Pro"
                      : "All data blocks",
                  )}{" "}
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
              {featured.access === "free" ? (
                <div className="grid gap-8">
                  <BlockCatalogCard entry={featured} lead headingLevel={3} />
                  {additionalPilotBlocks.map((entry) => (
                    <BlockCatalogCard
                      key={entry.id}
                      entry={entry}
                      lead={false}
                      headingLevel={3}
                    />
                  ))}
                </div>
              ) : (
                <ProCatalogCard entry={featured} headingLevel={3} />
              )}
            </section>
          )}
          <section
            aria-labelledby="blocks-starters-title"
            className={cn(frame.band, frame.ctaBand)}
          >
            <span className={frame.cross} aria-hidden="true" />
            <div>
              <h2 id="blocks-starters-title" className={framed.ctaTitle}>
                {tSite("Need the complete application foundation?")}
              </h2>
              <p className={frame.leadText}>
                {tSite(
                  "Use Starter Pro to start an application with backend integrations. For a marketing website or landing page, explore the templates.",
                )}
              </p>
            </div>
            <div className={frame.ctaActions}>
              <MarketingLinkButton>
                <Link
                  href="/starters/pro"
                  data-catalog-action="product"
                  data-catalog-product="starter-pro"
                >
                  {tSite("Explore Starter Pro")}
                </Link>
              </MarketingLinkButton>
              <MarketingLinkButton variant="outline">
                <Link
                  href="/templates"
                  data-catalog-action="product"
                  data-catalog-product="templates"
                >
                  {tSite("Browse templates")}
                </Link>
              </MarketingLinkButton>
            </div>
          </section>
        </div>
      </Container>
    </main>
  );
}

export default async function BlocksPage({
  searchParams,
}: {
  searchParams: Promise<{ access?: string | string[] }>;
}) {
  const { access } = await searchParams;
  return <BlocksDiscovery access={parseCatalogAccess(access)} />;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return localizePageMetadata(metadata, "/blocks", locale);
}
