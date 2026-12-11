import { localizePageMetadata } from "@/lib/i18n/metadata";
import { getCopy } from "@/lib/i18n/server-copy";
import { Link } from "@/lib/i18n/navigation";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, Layers3 } from "lucide-react";

import { EmptyState, cn } from "@pycolors/ui";

import { Container } from "@/components/container";
import { Breadcrumb } from "@/components/seo/breadcrumb";
import { BlogList } from "@/components/blog/blog-list";

import {
  getAllCategories,
  getPostsByCategory,
  normalizeTaxonomy,
} from "@/lib/blog/utils";

import { MarketingLinkButton } from "@/components/marketing/cta-panel";
import frame from "@/components/marketing/framed-page.module.css";
import blog from "../../blog-framed.module.css";

type PageProps = {
  readonly params: Promise<{
    readonly category: string;
    readonly locale: "en" | "fr";
  }>;
};

export async function generateStaticParams() {
  return getAllCategories().map((category) => ({
    category: normalizeTaxonomy(category),
  }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { category, locale } = await params;
  const categories = getAllCategories(locale);

  const matchedCategory = categories.find(
    (item) => normalizeTaxonomy(item) === category,
  );

  if (!matchedCategory) {
    return {
      title: "Category not found",
    };
  }

  const metadata: Metadata = {
    title: `${matchedCategory} Blog Articles`,
    description: `Technical articles from PyColors about ${matchedCategory.toLowerCase()} and related SaaS implementation decisions.`,
    alternates: {
      canonical: `/blog/categories/${category}`,
    },
    openGraph: {
      title: `${matchedCategory} · Blog · PyColors`,
      description: `Technical articles from PyColors about ${matchedCategory.toLowerCase()} and related SaaS implementation decisions.`,
      url: `/blog/categories/${category}`,
      images: ["/seo/og-main.png"],
    },
    twitter: {
      card: "summary_large_image",
      title: `${matchedCategory} · Blog · PyColors`,
      description: `Technical articles from PyColors about ${matchedCategory.toLowerCase()} and related SaaS implementation decisions.`,
      images: ["/seo/twitter-main.png"],
    },
  };
  if (locale === "fr") {
    const t = await getCopy(locale);
    const name = t(matchedCategory);
    metadata.title = `Articles : ${name}`;
    metadata.description = `Articles techniques PyColors sur ${name}, l’architecture et la réalisation de produits SaaS.`;
    metadata.openGraph = {
      ...metadata.openGraph,
      title: metadata.title,
      description: metadata.description,
    };
    metadata.twitter = {
      ...metadata.twitter,
      title: metadata.title,
      description: metadata.description,
    };
  }
  return localizePageMetadata(metadata, `/blog/categories/${category}`, locale);
}

export default async function BlogCategoryPage({ params }: PageProps) {
  const tSite = await getCopy();

  const { category, locale } = await params;

  const categories = getAllCategories(locale);

  const matchedCategory = categories.find(
    (item) => normalizeTaxonomy(item) === category,
  );

  if (!matchedCategory) {
    notFound();
  }

  const posts = getPostsByCategory(matchedCategory, locale);

  return (
    <main
      id="content"
      tabIndex={-1}
      className={cn(frame.page, frame.medium)}
      data-resource-page="blog-taxonomy"
    >
      <Container>
        <div className={frame.frame}>
          <header className={frame.hero}>
            <Breadcrumb
              className={frame.breadcrumb}
              items={[
                { label: "Home", href: "/" },
                { label: "Blog", href: "/blog" },
                {
                  label: matchedCategory,
                  href: `/blog/categories/${category}`,
                },
              ]}
            />
            <p className={frame.eyebrow}>
              <Layers3 className="size-3.5" aria-hidden="true" />
              {tSite("Category")}
            </p>
            <h1 className={cn(frame.heroTitle, blog.heroTitle)}>
              {tSite(matchedCategory)}
              <span className={blog.heroSubtitle}>
                {tSite("blog articles.")}
              </span>
            </h1>
            <p className={frame.heroDescription}>
              {tSite("Focused technical articles connected to") +
                tSite(" ") +
                tSite(matchedCategory).toLocaleLowerCase(tSite.locale) +
                tSite(
                  ", product structure, implementation tradeoffs, and production-ready SaaS engineering decisions inside PyColors.",
                )}
            </p>
            <div className={frame.heroActions}>
              <MarketingLinkButton>
                <Link href="/blog">
                  <ArrowLeft className="size-4" aria-hidden="true" />
                  {tSite("Back to Blog")}
                </Link>
              </MarketingLinkButton>
              <MarketingLinkButton variant="outline">
                <Link href="/guides">{tSite("Browse Guides")}</Link>
              </MarketingLinkButton>
              <MarketingLinkButton variant="outline">
                <Link href="/starters/free">{tSite("Starter Free")}</Link>
              </MarketingLinkButton>
            </div>
            <ul className={blog.topicList}>
              <li>{tSite(matchedCategory)}</li>
              <li>{tSite("SaaS")}</li>
              <li>{tSite("Architecture")}</li>
              <li>{tSite("Implementation")}</li>
              <li>{tSite("Product Engineering")}</li>
            </ul>
          </header>

          <section
            className={cn(frame.band, frame.ctaBand)}
            aria-labelledby="category-context-heading"
          >
            <span className={frame.cross} aria-hidden="true" />
            <div>
              <h2 id="category-context-heading" className={blog.ctaTitle}>
                {tSite("Why this category matters")}
              </h2>
              <p className={frame.cellText}>
                {tSite(
                  "This category groups articles around the same product surface, engineering concern, or implementation domain so readers can explore a topic with stronger continuity and less noise.",
                )}
              </p>
            </div>
            <div className={frame.ctaActions}>
              <MarketingLinkButton variant="outline">
                <Link href="/guides">{tSite("View Guides")}</Link>
              </MarketingLinkButton>
              <MarketingLinkButton variant="outline">
                <Link href="/upgrade">{tSite("Explore PRO")}</Link>
              </MarketingLinkButton>
            </div>
          </section>

          <section
            className={frame.band}
            aria-labelledby="category-articles-heading"
          >
            <div className={blog.bandHeader}>
              <div>
                <h2 id="category-articles-heading">
                  {tSite("Articles in this category")}
                </h2>
                <p>
                  {tSite(
                    "A focused set of articles around the same technical and product domain.",
                  )}
                </p>
              </div>
              <Link href="/blog" className={frame.textLink}>
                {tSite("All articles")}
                <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
              </Link>
            </div>

            {posts.length > 0 ? (
              <div className={blog.cells}>
                <BlogList posts={posts} />
              </div>
            ) : (
              <div className={blog.empty}>
                <EmptyState
                  title={tSite("No posts yet")}
                  description={tSite(
                    "This category exists, but no article is published yet.",
                  )}
                />
              </div>
            )}
          </section>
        </div>
      </Container>
    </main>
  );
}
