import { MarketingBreadcrumb } from "@/components/marketing/breadcrumb";
import { Badge } from "@pycolors/ui";
import { localizePageMetadata } from "@/lib/i18n/metadata";
import { useCopy } from "@/lib/i18n/use-copy";
import type { Metadata } from "next";
import { Link } from "@/lib/i18n/navigation";
import {
  ArrowRight,
  ArrowUp,
  Boxes,
  ArrowUpRight,
  Copy,
  Eye,
  Layers3,
} from "lucide-react";

import { Container } from "@/components/container";
import { UiSectionNav } from "@/components/marketing/ui-section-nav";
import { BlockCatalogPreview } from "@/components/marketing/blocks/block-catalog-preview";
import { BlockShowcaseTabs } from "@/components/marketing/blocks/block-showcase-tabs";
import {
  MarketingActionGroup,
  MarketingCtaPanel,
  MarketingLinkButton,
} from "@/components/marketing/cta-panel";
import { PageHero } from "@/components/marketing/page-hero";
import presentation from "@/components/marketing/presentation.module.css";
import { MarketingSectionHeader } from "@/components/marketing/section-header";
import { MarketingSectionShell } from "@/components/marketing/section-shell";
import {
  catalogAccessOptions,
  catalogEntries,
  catalogGroups,
  type CatalogAccess,
  type CatalogEntry,
} from "@/lib/blocks/discovery";
import { CompositionThumbnail } from "../ui-pro/composition-thumbnail";
import discovery from "./discovery.module.css";
import { readBlockSource } from "@/lib/blocks/source.server";
import { SiteText } from "@/components/site-text";
import styles from "@/components/marketing/catalogue-hub.module.css";
import heroSurface from "@/components/marketing/hero-surface.module.css";

const title = "PyColors Blocks — Free and Pro React compositions";
const description =
  "Browse free React Blocks and PyColors UI Pro compositions by use. Try the interfaces, copy public source and explore the Projects private preview.";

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

const cardActionClassName =
  "inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-[5px] border border-border-subtle bg-background px-3 py-2 text-xs font-medium text-foreground transition-colors hover:border-border hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none";

const proofItems = [
  {
    id: "compositions",
    icon: Layers3,
    title: (
      <>
        {accessCounts.free} <SiteText text="free Blocks" />
      </>
    ),
    description: "Try the live examples and copy their public React source.",
  },
  {
    id: "categories",
    icon: Eye,
    title: (
      <>
        {catalogGroups("all").length} <SiteText text="product categories" />
      </>
    ),
    description: "Find the interface your product needs next.",
  },
  {
    id: "source",
    icon: Copy,
    title: (
      <>
        {accessCounts.pro} <SiteText text="UI Pro compositions" />
      </>
    ),
    description: "Explore the Projects pack in private preview.",
  },
] as const;

/** An abstract composition, separate from the real interactive catalog. */
function BlocksComposition() {
  return (
    <div className={styles.blocksComposition} aria-hidden="true">
      <svg viewBox="0 0 720 660" fill="none" focusable="false">
        <defs>
          <filter
            id="blocks-art-shadow"
            x="-50%"
            y="-50%"
            width="200%"
            height="220%"
          >
            <feDropShadow
              dx="0"
              dy="24"
              stdDeviation="18"
              floodColor="#191423"
              floodOpacity="0.16"
            />
          </filter>
          <pattern
            id="blocks-art-grid"
            width="36"
            height="36"
            patternUnits="userSpaceOnUse"
          >
            <path d="M36 0H0V36" stroke="currentColor" strokeOpacity="0.07" />
          </pattern>
        </defs>
        <circle
          cx="365"
          cy="330"
          r="266"
          stroke="currentColor"
          strokeOpacity="0.12"
        />
        <circle
          cx="365"
          cy="330"
          r="218"
          stroke="currentColor"
          strokeOpacity="0.08"
        />
        <path
          d="M365 28V632M62 330H668"
          stroke="currentColor"
          strokeOpacity="0.1"
          strokeDasharray="4 8"
        />
        <g filter="url(#blocks-art-shadow)">
          <g transform="rotate(-19 360 260)">
            <rect
              x="159"
              y="92"
              width="382"
              height="320"
              rx="24"
              fill="var(--blocks-art-plum)"
            />
            <rect
              x="181"
              y="116"
              width="338"
              height="270"
              rx="12"
              fill="url(#blocks-art-grid)"
            />
            <path
              d="M208 322V246L276 272L339 184L406 218L478 149"
              stroke="white"
              strokeWidth="9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="478" cy="149" r="13" fill="white" />
          </g>
          <g transform="rotate(-7 330 345)">
            <rect
              x="104"
              y="234"
              width="420"
              height="274"
              rx="24"
              fill="var(--blocks-art-sun)"
            />
            <circle
              cx="170"
              cy="302"
              r="24"
              stroke="var(--blocks-art-ink)"
              strokeWidth="8"
            />
            <path
              d="M220 292H362M220 316H310M145 370H463M145 404H463M145 438H365"
              stroke="var(--blocks-art-ink)"
              strokeOpacity="0.3"
              strokeWidth="12"
              strokeLinecap="round"
            />
          </g>
          <g transform="rotate(11 420 424)">
            <rect
              x="238"
              y="304"
              width="368"
              height="280"
              rx="24"
              fill="var(--blocks-art-paper)"
            />
            <rect
              x="238.5"
              y="304.5"
              width="367"
              height="279"
              rx="23.5"
              stroke="var(--blocks-art-ink)"
              strokeOpacity="0.12"
            />
            <path
              d="M239 350H606"
              stroke="var(--blocks-art-ink)"
              strokeOpacity="0.12"
            />
            {[268, 283, 298].map((cx) => (
              <circle
                key={cx}
                cx={cx}
                cy="328"
                r="4"
                fill="var(--blocks-art-ink)"
                fillOpacity="0.3"
              />
            ))}
            <rect
              x="265"
              y="376"
              width="142"
              height="82"
              rx="12"
              fill="var(--blocks-art-ink)"
            />
            <path
              d="M287 397H327M287 435H365"
              stroke="white"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <rect
              x="424"
              y="376"
              width="154"
              height="82"
              rx="12"
              fill="var(--blocks-art-plum)"
              fillOpacity="0.15"
            />
            <path
              d="M448 433L470 410L492 420L549 394"
              stroke="var(--blocks-art-plum)"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M270 487H569M270 514H569M270 541H468"
              stroke="var(--blocks-art-ink)"
              strokeOpacity="0.15"
              strokeWidth="8"
              strokeLinecap="round"
            />
          </g>
        </g>
        <circle cx="596" cy="182" r="35" fill="var(--blocks-art-ink)" />
        <path
          d="M583 195L609 169M585 169H609V193"
          stroke="white"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="128" cy="548" r="13" fill="var(--blocks-art-plum)" />
        <path
          d="M80 148H104M92 136V160M620 555H644M632 543V567"
          stroke="currentColor"
          strokeWidth="2"
        />
      </svg>
    </div>
  );
}

function BlockCatalogCard({
  entry,
}: Readonly<{ entry: Extract<CatalogEntry, { access: "free" }> }>) {
  const tSite = useCopy();
  const { block } = entry;
  const blockId = block.id.split("/")[1];
  const source = readBlockSource(block);

  return (
    <article
      className="space-y-4"
      data-catalog-id={entry.id}
      data-catalog-access={entry.access}
      data-catalog-category={entry.category}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-3xl">
          <p className={discovery.meta}>
            {tSite("Free")} · {tSite("Public source")}
          </p>
          <h4 className="text-lg font-semibold tracking-subheading sm:text-xl">
            <Link
              href={entry.href}
              data-catalog-action="entry"
              className={styles.blockTitleLink}
            >
              {tSite(block.title)} <ArrowUpRight aria-hidden="true" />
            </Link>
          </h4>
          <p className="mt-2 max-w-3xl text-sm leading-7 text-muted-foreground">
            {tSite(block.description)}
          </p>
        </div>

        <Link
          aria-label={tSite("Open {value0} documentation", {
            value0: tSite(block.title),
          })}
          className={cardActionClassName}
          data-catalog-action="guide"
          href={entry.guideHref}
        >
          {tSite("Documentation")}{" "}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
      <BlockShowcaseTabs
        preview={<BlockCatalogPreview blockId={blockId} headingLevel={5} />}
        previewHref={tSite.href(entry.demoHref)}
        source={source}
      />
    </article>
  );
}

function ProCatalogCard({
  entry,
}: Readonly<{ entry: Extract<CatalogEntry, { access: "pro" }> }>) {
  const tSite = useCopy();
  const composition = entry.composition;
  return (
    <article
      className={discovery.proCard}
      data-catalog-id={entry.id}
      data-catalog-access={entry.access}
      data-catalog-category={entry.category}
      data-catalog-pack={entry.pack}
    >
      <Link
        href={entry.demoHref}
        data-catalog-action="demo"
        aria-label={tSite("Try it: {name}", { name: tSite(entry.title) })}
        aria-describedby={`${entry.id}-access`}
      >
        <span className={discovery.cardBar}>
          <span className={discovery.availability} id={`${entry.id}-access`}>
            <Badge
              variant="outline"
              size="sm"
              className={presentation.proBadge}
            >
              {tSite("Pro")}
            </Badge>{" "}
            {tSite("Private preview")}
          </span>
          <span className={discovery.previewAction}>
            <Eye aria-hidden="true" /> {tSite("Preview")}
          </span>
        </span>
        <CompositionThumbnail
          entry={composition}
          locale={tSite.locale}
          alt={tSite(composition.cardPreview?.alt ?? composition.alt)}
        />
      </Link>
      <div className={discovery.cardBody}>
        <h4>
          <Link href={entry.href} data-catalog-action="entry">
            {tSite(entry.title)} <ArrowUpRight aria-hidden="true" />
          </Link>
        </h4>
        <p>{tSite(entry.description)}</p>
        <Link
          href={entry.packHref}
          data-catalog-action="product"
          data-catalog-product="projects"
        >
          {tSite("Projects pack")} <ArrowRight aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

function BlocksDiscovery({ access }: { access: CatalogAccess | null }) {
  const tSite = useCopy();
  const categoryGroups = catalogGroups(access);

  return (
    <main
      id="content"
      tabIndex={-1}
      className={`${styles.cataloguePage} ${styles.blocksPage}`}
    >
      <Container
        className={`marketing-page-intro pt-24 pb-12 sm:pt-28 sm:pb-16 ${styles.productIntro} ${heroSurface.surface}`}
        data-hero-surface="diffuse"
      >
        <UiSectionNav
          active="blocks"
          breadcrumb={<MarketingBreadcrumb route="/blocks" />}
        />
        <PageHero
          data-graphite-intro
          className={`${styles.heroFrame} ${styles.splitHero} ${styles.blocksHero}`}
          background={<BlocksComposition />}
          variant="compact"
          align="left"
          contentClassName="mx-0"
          actions={
            <MarketingActionGroup align="left">
              <MarketingLinkButton>
                <Link href="#block-catalog">{tSite("Explore Blocks")}</Link>
              </MarketingLinkButton>
              <MarketingLinkButton variant="outline">
                <Link href="/docs/blocks" data-catalog-action="guide">
                  {tSite("Integration guide")}
                </Link>
              </MarketingLinkButton>
            </MarketingActionGroup>
          }
          badges={[
            {
              label: "PyColors Blocks",
              variant: "outline",
              icon: <Boxes className="h-3.5 w-3.5" aria-hidden="true" />,
            },
            { label: "Free and Pro", variant: "outline" },
          ]}
          description={tSite(
            "Find a React interface for your application. Copy the free Blocks or explore connected workflows from PyColors UI Pro.",
          )}
          maxWidth="5xl"
          title={tSite("Find your next interface.")}
          titleAccent={tSite("next interface")}
        />

        <div
          data-graphite-panel
          className={`mt-10 grid gap-4 md:grid-cols-3 ${styles.proofCards} ${styles.blocksProof}`}
        >
          {proofItems.map((item) => (
            <div className="bg-background p-5 sm:p-6" key={item.id}>
              <div className="flex items-start gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[5px] border border-border-subtle bg-background text-muted-foreground">
                  <item.icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{tSite(item.title)}</p>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    {tSite(item.description)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Container>

      <MarketingSectionShell
        divider="pattern"
        aria-labelledby="blocks-catalog-title"
        className={`scroll-mt-24 border-t border-border-subtle py-16 lg:py-20 ${styles.blocksCatalog}`}
        id="block-catalog"
        width="full"
      >
        <Container>
          <div className={discovery.catalogLayout}>
            <MarketingSectionHeader
              align="left"
              description={tSite(
                "Browse by use or access. Free Blocks include copyable source. Projects compositions have public demos and licensed source in private preview.",
              )}
              title={tSite("Choose the interface you need next")}
              titleId="blocks-catalog-title"
              className={`${styles.blocksHeading} ${discovery.catalogHeading}`}
              action={
                <MarketingLinkButton variant="outline">
                  <Link
                    href="/ui-pro#components"
                    data-catalog-action="product"
                    data-catalog-product="ui-pro"
                  >
                    {tSite("Explore Projects in UI Pro")}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </MarketingLinkButton>
              }
            />

            <nav
              aria-label={tSite("Filter by access")}
              className={discovery.access}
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
            {categoryGroups.length ? (
              <div
                className={`${styles.categoryNav} ${discovery.categoryIndex}`}
              >
                <p className={discovery.indexTitle} aria-hidden="true">
                  {tSite("Block categories")}
                </p>
                <nav aria-label={tSite("Block categories")}>
                  {categoryGroups.map(({ slug, label, entries }) => (
                    <a
                      key={slug}
                      href={`#category-${slug}`}
                      data-catalog-action="category"
                      data-catalog-category={slug}
                    >
                      {tSite(label)} <span>{entries.length}</span>
                    </a>
                  ))}
                </nav>
              </div>
            ) : (
              <div className={discovery.empty}>
                <p>{tSite("No compositions match this filter.")}</p>
                <Link
                  href="/blocks#block-catalog"
                  data-catalog-action="filter"
                  data-catalog-filter="all"
                >
                  {tSite("Show all compositions")}{" "}
                  <ArrowRight aria-hidden="true" />
                </Link>
              </div>
            )}

            <div className={`space-y-20 ${discovery.catalogResults}`}>
              {categoryGroups.map((category) => (
                <section
                  aria-labelledby={`category-${category.slug}-title`}
                  className={styles.blocksCategory}
                  id={`category-${category.slug}`}
                  key={category.slug}
                  tabIndex={-1}
                >
                  <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-5">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3
                        className={`text-[22px] font-semibold leading-snug tracking-subheading sm:text-2xl ${discovery.categoryTitle}`}
                        id={`category-${category.slug}-title`}
                      >
                        {tSite(category.label)}
                      </h3>
                      <span className="rounded-[5px] border border-border-subtle px-2 py-1 text-[11px] tabular-nums text-muted-foreground">
                        {tSite(category.entries.length)}
                        {tSite(" ")}
                        {tSite(
                          category.entries.length === 1
                            ? "composition"
                            : "compositions",
                        )}
                      </span>
                    </div>
                    <Link
                      className="inline-flex min-h-10 items-center gap-2 text-xs text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
                      href="#block-catalog"
                    >
                      {tSite("Back to categories")}
                      <ArrowUp className="size-3" aria-hidden="true" />
                    </Link>
                  </div>

                  {category.entries.some((entry) => entry.access === "pro") && (
                    <div className={discovery.proGrid}>
                      {category.entries.map(
                        (entry) =>
                          entry.access === "pro" && (
                            <ProCatalogCard entry={entry} key={entry.id} />
                          ),
                      )}
                    </div>
                  )}
                  <div className={`space-y-16 ${styles.blockCatalogEntries}`}>
                    {category.entries.map(
                      (entry) =>
                        entry.access === "free" && (
                          <BlockCatalogCard entry={entry} key={entry.id} />
                        ),
                    )}
                  </div>
                </section>
              ))}
            </div>
          </div>
        </Container>
      </MarketingSectionShell>

      <MarketingSectionShell
        aria-labelledby="blocks-starters-title"
        className="border-t border-border-subtle py-16 lg:py-20"
        width="full"
      >
        <Container>
          <div>
            <MarketingCtaPanel
              gradient="blue"
              actions={
                <MarketingActionGroup align="center">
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
                </MarketingActionGroup>
              }
              align="center"
              description={tSite(
                "Use Starter Pro to start an application with backend integrations. For a marketing website or landing page, explore the templates.",
              )}
              title={tSite("Need the complete application foundation?")}
              titleId="blocks-starters-title"
            />
          </div>
        </Container>
      </MarketingSectionShell>
    </main>
  );
}

export default async function BlocksPage({
  searchParams,
}: {
  searchParams: Promise<{ access?: string | string[] }>;
}) {
  const { access } = await searchParams;
  const filter =
    access === undefined || access === "all"
      ? "all"
      : access === "free" || access === "pro"
        ? access
        : null;
  return <BlocksDiscovery access={filter} />;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return localizePageMetadata(metadata, "/blocks", locale);
}
