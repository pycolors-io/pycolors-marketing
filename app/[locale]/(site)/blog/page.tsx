import { MarketingBreadcrumb } from "@/components/marketing/breadcrumb";
import { localizePageMetadata } from "@/lib/i18n/metadata";
import { useCopy } from "@/lib/i18n/use-copy";
import { Link } from "@/lib/i18n/navigation";
import type { Metadata } from "next";
import { ArrowDown, ArrowUpRight, Rss } from "lucide-react";

import { SiteButton as Button } from "@/components/site-button";
import { PRODUCT_DISPLAY } from "@/lib/products/public-catalog";
import { Container } from "@/components/container";
import { BlogFeaturedArticle } from "@/components/blog/blog-index-article";
import { BlogEditorialCover } from "@/components/blog/blog-editorial-cover";
import { BlogArchive } from "@/components/blog/blog-archive";
import { BlogSidebar } from "@/components/blog/blog-sidebar";
import { BuyStarterProButton } from "@/components/pricing/buy-starter-pro-button";
import {
  getAllCategories,
  getAllPosts,
  getAllTags,
  getFeaturedPosts,
} from "@/lib/blog/utils";
import { MarketingLinkButton } from "@/components/marketing/cta-panel";
import frame from "@/components/marketing/framed-page.module.css";
import styles from "@/components/blog/blog-index.module.css";
import { cn } from "@pycolors/ui";
import blog from "./blog-framed.module.css";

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
  const leadPost = featuredPosts[0];
  const categories = getAllCategories(tSite.locale);
  const tags = getAllTags(tSite.locale);

  return (
    <main
      id="content"
      tabIndex={-1}
      className={cn(frame.page, frame.medium, styles.page)}
      data-resource-page="blog"
    >
      <Container>
        <div className={frame.frame}>
          <header className={frame.hero}>
            <div className={frame.breadcrumb}>
              <MarketingBreadcrumb route="/blog" />
            </div>
            <h1 className={frame.heroTitle}>{tSite("The PyColors Blog")}</h1>
            <p className={frame.heroDescription}>
              {tSite(
                "How we build interfaces, debug React and ship SaaS products. Notes and working examples from the PyColors codebase.",
              )}
            </p>
            <div className={frame.heroActions}>
              <MarketingLinkButton>
                <Link
                  href={leadPost ? "#featured-articles" : "#latest-articles"}
                >
                  {tSite("Browse articles")}{" "}
                  <ArrowDown className="size-4" aria-hidden="true" />
                </Link>
              </MarketingLinkButton>
              <MarketingLinkButton variant="outline">
                <a
                  href={tSite.href("/blog/rss.xml")}
                  type="application/rss+xml"
                >
                  <Rss className="size-4" aria-hidden="true" />{" "}
                  {tSite("RSS feed")}
                </a>
              </MarketingLinkButton>
            </div>
          </header>

          {leadPost ? (
            <section
              id="featured-articles"
              tabIndex={-1}
              className={cn(frame.band, blog.featured)}
              aria-labelledby="featured-title"
            >
              <span className={frame.cross} aria-hidden="true" />
              <div className={blog.bandHeader}>
                <h2 id="featured-title">{tSite("Featured articles")}</h2>
                <Link href="#latest-articles" className={frame.textLink}>
                  {tSite("View all articles")}{" "}
                  <ArrowDown className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
              <div className={cn(styles.featuredGrid, blog.featuredGrid)}>
                {featuredPosts.map((post, index) => (
                  <BlogFeaturedArticle
                    key={post.slug}
                    post={post}
                    lead={index === 0}
                    cover={<BlogEditorialCover slug={post.slug} />}
                  />
                ))}
              </div>
            </section>
          ) : null}

          <section
            id="latest-articles"
            tabIndex={-1}
            className={cn(frame.band, blog.latest)}
            aria-labelledby="latest-title"
          >
            <span className={frame.cross} aria-hidden="true" />
            <div className={blog.bandHeader}>
              <h2 id="latest-title">{tSite("Latest articles")}</h2>
              <span className={blog.meta}>
                <span>
                  {posts.length}{" "}
                  {tSite(posts.length === 1 ? "article" : "articles")}
                </span>
                <span aria-hidden="true"> / </span>
                <span>
                  {categories.length}{" "}
                  {tSite(categories.length === 1 ? "topic" : "topics")}
                </span>
              </span>
            </div>
            <div className={blog.archive}>
              <BlogArchive posts={posts} />
            </div>
            <div className={blog.topics}>
              <BlogSidebar categories={categories} tags={tags} posts={posts} />
            </div>
          </section>

          <section className={frame.band} aria-labelledby="blog-next-title">
            <span className={frame.cross} aria-hidden="true" />
            <div className={blog.nextHeader}>
              <h2 id="blog-next-title" className={frame.sectionTitle}>
                {tSite("Build on what you learn.")}
              </h2>
              <p className={frame.sectionDescription}>
                {tSite(
                  "Explore the interface first, or start with connected SaaS foundations.",
                )}
              </p>
              <Link href="/pricing" className={frame.textLink}>
                {tSite("Compare the options")}{" "}
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
            <div className={blog.cells}>
              <div className={cn(blog.cellGrid, blog.twoUp)}>
                <div className={blog.nextCell}>
                  <p className={frame.cellLabel}>{tSite("Free")}</p>
                  <h3>{tSite("Starter Free")}</h3>
                  <p>
                    {tSite(
                      "Explore the dashboard, settings and product UI. Authentication and billing screens use mocked data.",
                    )}
                  </p>
                  <div>
                    <Button asChild variant="outline" className="rounded-md">
                      <Link href="/starters/free">
                        {tSite("Explore Starter Free")}
                      </Link>
                    </Button>
                  </div>
                </div>
                <div className={blog.nextCell}>
                  <p className={frame.cellLabel}>
                    {tSite("One-time purchase")}
                  </p>
                  <h3>{tSite("Starter Pro")}</h3>
                  <p>
                    {tSite(
                      "Build on Better Auth, Prisma and Stripe. Follow the setup guides to connect your own services.",
                    )}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                    <BuyStarterProButton
                      fullWidth={false}
                      label={tSite("Buy Starter Pro — {value0}", {
                        value0: PRODUCT_DISPLAY["starter-pro"].priceLabel,
                      })}
                    />
                    <Link
                      href="/starters/pro"
                      className={cn(frame.textLink, "text-muted-foreground")}
                    >
                      {tSite("See what’s included")}
                      {tSite("  ")}
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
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
