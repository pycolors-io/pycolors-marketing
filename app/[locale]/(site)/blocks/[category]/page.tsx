import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "@pycolors/ui";
import { Container } from "@/components/container";
import frame from "@/components/marketing/framed-page.module.css";
import { UiSectionNav } from "@/components/marketing/ui-section-nav";
import { Breadcrumb } from "@/components/seo/breadcrumb";
import { BLOCK_CATEGORIES } from "@/lib/blocks/catalog";
import {
  catalogAccessOptions,
  catalogGroups,
  parseCatalogAccess,
} from "@/lib/blocks/discovery";
import { localizePageMetadata } from "@/lib/i18n/metadata";
import { Link } from "@/lib/i18n/navigation";
import { getCopy } from "@/lib/i18n/server-copy";
import type { SiteLocale } from "@/lib/i18n/routing";
import { BlockCatalogCard, ProCatalogCard } from "../catalog-cards";
import { BlockCategoryIndex } from "../category-index";
import discovery from "../discovery.module.css";
import framed from "../blocks-framed.module.css";
import styles from "./category.module.css";

type RouteParams = Promise<{ locale: SiteLocale; category: string }>;
type PageProps = {
  params: RouteParams;
  searchParams: Promise<{ access?: string | string[] }>;
};

const groups = catalogGroups("all");

function findCategory(slug: string) {
  return groups.find((group) => group.slug === slug) ?? notFound();
}

export function generateStaticParams() {
  return BLOCK_CATEGORIES.map(({ slug }) => ({ category: slug }));
}

export async function generateMetadata({
  params,
}: Pick<PageProps, "params">): Promise<Metadata> {
  const { category, locale } = await params;
  const group = findCategory(category);
  const t = await getCopy(locale);
  return localizePageMetadata(
    {
      title: `${t(group.label)} · PyColors Blocks`,
      description: group.description,
      openGraph: { type: "website", images: ["/seo/og-main.png"] },
      twitter: {
        card: "summary_large_image",
        images: ["/seo/twitter-main.png"],
      },
    },
    `/blocks/${group.slug}`,
    locale,
  );
}

export default async function BlockCategoryPage({
  params,
  searchParams,
}: PageProps) {
  const [{ category, locale }, query] = await Promise.all([
    params,
    searchParams,
  ]);
  const group = findCategory(category);
  const t = await getCopy(locale);
  const access = parseCatalogAccess(query.access);
  const querySuffix =
    access === "pro" || access === "free" ? `?access=${access}` : "";
  const path = `/blocks/${group.slug}`;
  const counts = {
    all: group.entries.length,
    free: group.entries.filter((entry) => entry.access === "free").length,
    pro: group.entries.filter((entry) => entry.access === "pro").length,
  };
  const selection =
    access === "all"
      ? group
      : catalogGroups(access).find((item) => item.slug === category);
  const entries = selection?.entries ?? [];
  const free = entries
    .filter((entry) => entry.access === "free")
    .sort(
      (a, b) =>
        Number(b.id === "data/data-table") - Number(a.id === "data/data-table"),
    );
  const pro = entries.filter((entry) => entry.access === "pro");

  return (
    <main
      id="content"
      className={cn(
        "focus:outline-none",
        frame.page,
        frame.medium,
        styles.page,
        framed.page,
      )}
      tabIndex={-1}
      data-block-family={group.slug}
    >
      <Container>
        <div className={frame.frame}>
          <header className={cn(frame.hero, framed.hero)}>
            <div className={framed.heroNav}>
              <UiSectionNav
                active="blocks"
                breadcrumb={
                  <Breadcrumb
                    items={[
                      { label: "Home", href: t.href("/") },
                      {
                        label: "Blocks",
                        href: t.href("/blocks" + querySuffix),
                      },
                      { label: group.label, href: t.href(path) },
                    ]}
                  />
                }
              />
            </div>
            <p className={frame.eyebrow}>{t("PyColors Blocks")}</p>
            <h1 className={cn(frame.heroTitle, framed.heroTitle)}>
              {t(group.label)}
            </h1>
            <p className={frame.heroDescription}>
              {t(selection?.description ?? group.description)}
            </p>
          </header>
          <div className={cn(frame.band, styles.layout, framed.categoryLayout)}>
            <span className={frame.cross} aria-hidden="true" />
            <nav
              aria-label={t("Block categories")}
              className={styles.categories}
            >
              <Link
                href={`/blocks${querySuffix}#block-catalog`}
                className={styles.back}
              >
                <ArrowLeft size={15} aria-hidden="true" />{" "}
                {t("Browse all Blocks")}
              </Link>
              <BlockCategoryIndex
                label={t("Block categories")}
                count={groups.length}
              >
                <ul>
                  {groups.map((item) => {
                    const keepAccess = item.entries.some(
                      (entry) => entry.access === access,
                    );
                    return (
                      <li key={item.slug}>
                        <Link
                          href={`/blocks/${item.slug}${keepAccess ? querySuffix : ""}`}
                          aria-current={
                            item.slug === group.slug ? "page" : undefined
                          }
                          prefetch={false}
                          data-catalog-action="category"
                          data-catalog-category={item.slug}
                        >
                          {t(item.label)}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </BlockCategoryIndex>
            </nav>
            <section
              aria-labelledby="category-title"
              id="category-results"
              tabIndex={-1}
              className={styles.results}
            >
              <header className={styles.toolbar}>
                <h2 id="category-title">
                  {t("Compositions in this category")}
                </h2>
                <nav
                  className={styles.filters}
                  aria-label={t("Filter by access")}
                >
                  {catalogAccessOptions
                    .filter(
                      (option) => counts[option.id] > 0 || option.id === access,
                    )
                    .map(({ id, label }) => (
                      <Link
                        key={id}
                        href={`${path}${id === "all" ? "" : `?access=${id}`}#category-results`}
                        aria-current={access === id ? "true" : undefined}
                        prefetch={false}
                        data-catalog-action="filter"
                        data-catalog-filter={id}
                      >
                        {t(label)} <span>{counts[id]}</span>
                      </Link>
                    ))}
                </nav>
              </header>
              {free.length > 0 && (
                <div className={styles.free}>
                  {free.map((entry, index) => (
                    <BlockCatalogCard
                      key={entry.id}
                      entry={entry}
                      lead={index === 0}
                      headingLevel={3}
                    />
                  ))}
                </div>
              )}
              {pro.length > 0 && (
                <div className={discovery.proGrid}>
                  {pro.map((entry) => (
                    <ProCatalogCard
                      key={entry.id}
                      entry={entry}
                      headingLevel={3}
                    />
                  ))}
                </div>
              )}
              {entries.length === 0 && (
                <div className={discovery.empty}>
                  <p>{t("No compositions match this filter.")}</p>
                  <Link
                    href={path + "#category-results"}
                    data-catalog-action="filter"
                    data-catalog-filter="all"
                  >
                    {t("Show all compositions")}{" "}
                    <ArrowRight aria-hidden="true" size={14} />
                  </Link>
                </div>
              )}
            </section>
          </div>
        </div>
      </Container>
    </main>
  );
}
