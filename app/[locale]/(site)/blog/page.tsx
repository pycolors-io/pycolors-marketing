import resourceStyles from "@/components/marketing/resource-editorial.module.css";
import { MarketingBreadcrumb } from "@/components/marketing/breadcrumb";
import { localizePageMetadata } from "@/lib/i18n/metadata";
import { useCopy } from "@/lib/i18n/use-copy";
import { Link } from "@/lib/i18n/navigation";
import type { Metadata } from "next";
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen } from "lucide-react";

import { SiteButton as Button } from "@/components/site-button";
import { PRODUCT_DISPLAY } from "@/lib/products/public-catalog";
import { Container } from "@/components/container";
import {
  BlogArticleRow,
  BlogFeaturedArticle,
} from "@/components/blog/blog-index-article";
import { BlogSidebar } from "@/components/blog/blog-sidebar";
import { PageHero } from "@/components/marketing/page-hero";
import { MarketingHeroBand } from "@/components/marketing/hero-band";
import { BuyStarterProButton } from "@/components/pricing/buy-starter-pro-button";
import {
  getAllCategories,
  getAllPosts,
  getAllTags,
  getFeaturedPosts,
} from "@/lib/blog/utils";
import { MarketingSectionShell } from "@/components/marketing/section-shell";
import { MarketingSectionHeader } from "@/components/marketing/section-header";
import styles from "@/components/blog/blog-index.module.css";

const textLink =
  "inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

const metadata: Metadata = {
  title: "Next.js SaaS Engineering Blog",
  description:
    "Technical articles about Next.js SaaS architecture, authentication, billing systems, UI engineering, design systems, product UX, and production-ready implementation decisions.",
  alternates: {
    canonical: "/blog",
  },

  openGraph: {
    title: "Next.js SaaS Engineering Blog",
    description:
      "Technical writing from PyColors about SaaS architecture, UI systems, billing flows, product UX, and production-ready Next.js engineering.",
    url: "/blog",
    siteName: "PyColors",
    type: "website",
    images: ["/seo/og-main.png"],
  },

  twitter: {
    card: "summary_large_image",
    title: "Next.js SaaS Engineering Blog",
    description:
      "Technical articles about SaaS architecture, UI systems, billing, product UX, and modern Next.js engineering.",
    images: ["/seo/twitter-main.png"],
  },
};

export default function BlogPage() {
  const tSite = useCopy();

  const posts = getAllPosts(tSite.locale);
  const featuredPosts = getFeaturedPosts(3, tSite.locale);
  const [leadPost, ...supportingPosts] = featuredPosts;
  const categories = getAllCategories(tSite.locale);
  const tags = getAllTags(tSite.locale);

  return (
    <main
      id="content"
      tabIndex={-1}
      className={`${styles.page} ${resourceStyles.page} bg-background text-foreground`}
      data-resource-page="blog"
    >
      <MarketingHeroBand tone="cool">
        <Container className={`marketing-page-intro ${styles.heroContainer}`}>
          <MarketingBreadcrumb route="/blog" />
          <div className={styles.intro}>
            <PageHero
              data-graphite-intro
              className={resourceStyles.hero}
              variant="compact"
              align="center"
              contentClassName="mx-auto max-w-5xl"
              badges={[{ label: "Blog", variant: "outline" }]}
              title={tSite("Technical articles for developers")}
              titleAccent={tSite("Technical articles")}
              titleTone="teal"
              description={tSite(
                "Architecture decisions, implementation notes and lessons from building PyColors. Practical reading for your next SaaS product.",
              )}
              actions={
                <>
                  <Button
                    asChild
                    variant="default"
                    size="lg"
                    className={styles.introAction}
                  >
                    <Link
                      href={
                        leadPost ? "#featured-articles" : "#latest-articles"
                      }
                    >
                      {tSite("Browse articles")}
                      {tSite("  ")}
                      <ArrowDown className="size-4" aria-hidden="true" />
                    </Link>
                  </Button>
                  <Link
                    href="/guides"
                    className={`${textLink} ${styles.introSecondary}`}
                  >
                    {tSite("Explore guides")}
                    {tSite("  ")}
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </Link>
                </>
              }
            />
            <aside
              data-graphite-panel
              aria-label={tSite("About the blog")}
              className={`${styles.introNote} ${resourceStyles.panel} lg:mb-1`}
              data-resource-tone="plain"
            >
              <div
                className={styles.introArt}
                aria-hidden="true"
                data-editorial-art=""
              >
                <BookOpen className={styles.editorialMark} />
              </div>
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                {tSite("From the workbench")}
              </p>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                {tSite(
                  "The decisions behind the code, from interface details to production systems.",
                )}
              </p>
              <p className="mt-4 flex flex-wrap gap-x-3 gap-y-1 text-xs leading-6 text-muted-foreground">
                <span>
                  {tSite(posts.length)}{" "}
                  {tSite(posts.length === 1 ? "article" : "articles")}
                </span>
                <span aria-hidden="true">/</span>
                <span>
                  {tSite(categories.length)}
                  {tSite("  ")}
                  {tSite(categories.length === 1 ? "topic" : "topics")}
                </span>
              </p>
            </aside>
          </div>
        </Container>
      </MarketingHeroBand>
      <Container className={styles.pageContainer}>
        {leadPost ? (
          <MarketingSectionShell
            id="featured-articles"
            width="full"
            spacing="compact"
            className={`${styles.featuredChapter} scroll-mt-24`}
            aria-labelledby="featured-title"
          >
            <div
              className={`${resourceStyles.heading} mb-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 sm:mb-8`}
            >
              <h2
                id="featured-title"
                className="font-brand text-[28px] font-semibold leading-[1.2] tracking-heading sm:text-[32px] lg:text-4xl"
              >
                {tSite("Featured articles")}
              </h2>
              <Link
                href="#latest-articles"
                className={`${textLink} text-muted-foreground`}
              >
                {tSite("View all articles")}
                {tSite("  ")}
                <ArrowDown className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <div
              className={`grid gap-5 sm:gap-6 ${supportingPosts.length > 0 ? "lg:grid-cols-[1.15fr_1fr]" : ""}`}
            >
              <BlogFeaturedArticle post={leadPost} lead />
              {supportingPosts.length > 0 ? (
                <div
                  className={`${styles.supportingArticles} grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-1`}
                >
                  {supportingPosts.map((post) => (
                    <BlogFeaturedArticle key={post.slug} post={post} />
                  ))}
                </div>
              ) : null}
            </div>
          </MarketingSectionShell>
        ) : null}

        <MarketingSectionShell
          divider={leadPost ? undefined : "pattern"}
          id="latest-articles"
          width="full"
          className="scroll-mt-24"
          aria-labelledby="latest-title"
        >
          <MarketingSectionHeader
            className={resourceStyles.heading}
            titleId="latest-title"
            align="center"
            title={tSite("Latest articles")}
            description={tSite(
              "Explore the complete archive, or follow a topic that matters to your product.",
            )}
          />
          <div className="grid items-start gap-8 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-12">
            <BlogSidebar categories={categories} tags={tags} posts={posts} />
            <div
              className={`${styles.articleArchive} ${resourceStyles.panel}`}
              data-resource-tone="plain"
            >
              <div className="flex items-center justify-between gap-4 border-b border-border-subtle px-3 py-4 text-xs text-muted-foreground sm:px-5">
                <span>
                  {tSite("All articles")}
                  {tSite("  ")}
                  <span className="ml-2 font-mono">
                    {tSite(String(posts.length).padStart(2, "0"))}
                  </span>
                </span>
                <span>{tSite("Newest first")}</span>
              </div>
              {posts.length > 0 ? (
                <div className="divide-y divide-border-subtle">
                  {posts.map((post) => (
                    <BlogArticleRow key={post.slug} post={post} />
                  ))}
                </div>
              ) : (
                <div className="px-5 py-12">
                  <BookOpen
                    className="mb-4 size-5 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <p className="text-sm text-muted-foreground">
                    {tSite("No articles found yet.")}
                  </p>
                  <Link href="/guides" className={`${textLink} mt-3`}>
                    {tSite("Read the guides")}
                    {tSite("  ")}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </MarketingSectionShell>

        <MarketingSectionShell
          width="full"
          className="border-t border-border-subtle"
          aria-labelledby="blog-next-title"
        >
          <MarketingSectionHeader
            className={resourceStyles.heading}
            titleId="blog-next-title"
            align="center"
            title={tSite("Build on what you learn.")}
            description={tSite(
              "Explore the interface first, or start with connected SaaS foundations.",
            )}
            action={
              <Link href="/pricing" className={textLink}>
                {tSite("Compare the options")}{" "}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            }
          />
          <div
            className={`${styles.nextSteps} grid rounded-lg border border-border-subtle md:grid-cols-2`}
          >
            <div
              className={`${styles.nextStepCard} ${resourceStyles.panel}`}
              data-resource-tone="mint"
            >
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-brand text-lg font-semibold tracking-normal">
                  {tSite("Starter Free")}
                </h3>
                <span className="text-xs text-muted-foreground">
                  {tSite("Free")}
                </span>
              </div>
              <p className="mb-6 mt-3 max-w-md text-sm leading-7 text-muted-foreground">
                {tSite(
                  "Explore the dashboard, settings and product UI. Authentication and billing screens use mocked data.",
                )}
              </p>
              <div className="mt-auto">
                <Button asChild variant="outline" className="rounded-md">
                  <Link href="/starters/free">
                    {tSite("Explore Starter Free")}
                  </Link>
                </Button>
              </div>
            </div>
            <div
              className={`${styles.nextStepCard} ${resourceStyles.panel}`}
              data-resource-tone="ink"
            >
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-brand text-lg font-semibold tracking-normal">
                  {tSite("Starter Pro")}
                </h3>
                <span className="text-xs text-muted-foreground">
                  {tSite("One-time purchase")}
                </span>
              </div>
              <p className="mb-6 mt-3 max-w-md text-sm leading-7 text-muted-foreground">
                {tSite(
                  "Build on Better Auth, Prisma and Stripe. Follow the setup guides to connect your own services.",
                )}
              </p>
              <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2">
                <BuyStarterProButton
                  fullWidth={false}
                  label={tSite("Buy Starter Pro — {value0}", {
                    value0: PRODUCT_DISPLAY["starter-pro"].priceLabel,
                  })}
                />
                <Link
                  href="/starters/pro"
                  className={`${textLink} text-muted-foreground`}
                >
                  {tSite("See what’s included")}
                  {tSite("  ")}
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </MarketingSectionShell>
      </Container>
    </main>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return localizePageMetadata(metadata, "/blog", locale);
}
