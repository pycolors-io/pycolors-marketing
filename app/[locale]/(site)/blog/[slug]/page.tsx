import resourceStyles from "@/components/marketing/resource-editorial.module.css";
import { localizePageMetadata } from "@/lib/i18n/metadata";
import { getCopy } from "@/lib/i18n/server-copy";
import { Link } from "@/lib/i18n/navigation";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Container } from "@/components/container";
import { Breadcrumb } from "@/components/seo/breadcrumb";
import { JsonLd } from "@/components/seo/json-ld";
import { ArticleHeader } from "@/components/blog/article-header";
import { ArticleCTA } from "@/components/blog/article-cta";
import { ArticlePagination } from "@/components/blog/article-pagination";
import { ArticleToc } from "@/components/blog/article-toc";
import { BlogFeaturedArticle } from "@/components/blog/blog-index-article";
import { getBlogMDXComponents } from "@/components/blog/mdx-components";
import { MarketingSectionShell } from "@/components/marketing/section-shell";
import { MarketingSectionHeader } from "@/components/marketing/section-header";
import {
  getAdjacentPosts,
  getAllSlugs,
  getPostBySlug,
  getPostMetaBySlug,
  getRelatedPosts,
} from "@/lib/blog/utils";
import {
  createArticleMetadata,
  generateArticleJsonLd,
} from "@/lib/seo/article";
import styles from "@/components/blog/blog-article.module.css";
import heroSurface from "@/components/marketing/hero-surface.module.css";

type PageProps = {
  readonly params: Promise<{
    readonly slug: string;
    readonly locale: "en" | "fr";
  }>;
};
const textLink =
  "inline-flex min-h-11 items-center gap-2 rounded-[5px] text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

export async function generateStaticParams() {
  return getAllSlugs().map((slug) => ({
    slug,
  }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug, locale } = await params;
  const post = getPostMetaBySlug(slug, locale);

  if (!post) {
    return {
      title: "Post not found",
    };
  }

  return localizePageMetadata(
    createArticleMetadata(post),
    `/blog/${slug}`,
    locale,
  );
}

export default async function BlogPostPage({ params }: PageProps) {
  const tSite = await getCopy();

  const { slug, locale } = await params;
  const page = getPostBySlug(slug, locale);
  const post = getPostMetaBySlug(slug, locale);
  if (!page || !post) notFound();

  const MDX = page.data.body;
  const relatedPosts = getRelatedPosts(slug, 3, locale);
  const adjacentPosts = getAdjacentPosts(slug, locale);
  const toc = page.data.toc.filter((item) => item.depth === 2);

  return (
    <main
      id="content"
      tabIndex={-1}
      className={`${styles.page} ${resourceStyles.page} bg-background text-foreground`}
      data-resource-page="blog-article"
    >
      <Container className="pb-16">
        <JsonLd id="article-jsonld" data={generateArticleJsonLd(post)} />
        <div
          className={`marketing-page-intro ${resourceStyles.intro} ${heroSurface.surface}`}
          data-graphite-intro
          data-hero-surface="diffuse"
        >
          <Breadcrumb
            className={`${styles.breadcrumb} mb-6`}
            items={[
              { label: "Home", href: "/" },
              { label: "Blog", href: "/blog" },
              { label: post.title, href: post.url },
            ]}
          />
          <ArticleHeader
            title={tSite(post.title)}
            description={tSite(post.description)}
            author={post.author}
            date={post.date}
            readingTime={post.readingTime}
            tags={post.tags}
            shareUrl={post.url}
            category={post.category}
          />
        </div>
        <div
          data-graphite-panel="surface"
          className={`grid items-start gap-8 pt-8 sm:pt-10 ${toc.length > 0 ? "lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-12 xl:gap-20" : "max-w-4xl"}`}
        >
          {toc.length > 0 ? (
            <aside
              aria-label={tSite("Article navigation")}
              className="min-w-0 lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1"
            >
              <ArticleToc items={toc} />
            </aside>
          ) : null}
          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            <article
              aria-labelledby="article-title"
              className={`${styles.body} blog-prose prose dark:prose-invert`}
            >
              <MDX components={getBlogMDXComponents()} />
            </article>
            {post.cta ? (
              <div className="mt-12 sm:mt-16">
                <ArticleCTA cta={post.cta} />
              </div>
            ) : null}
            <div className="mt-10 border-t border-border-subtle pt-8">
              <p className="mb-5 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                {tSite("Continue reading")}
              </p>
              <ArticlePagination
                previous={adjacentPosts.previous}
                next={adjacentPosts.next}
              />
              <Link href="/blog" className={`${textLink} mt-4`}>
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                {tSite("Back to all articles")}
              </Link>
            </div>
          </div>
        </div>
        {relatedPosts.length > 0 ? (
          <MarketingSectionShell
            width="full"
            className="mt-14 border-t border-border-subtle sm:mt-16"
            aria-labelledby="related-articles-title"
          >
            <MarketingSectionHeader
              className={resourceStyles.heading}
              titleId="related-articles-title"
              align="center"
              title={tSite("More on this topic.")}
              description={tSite(
                "Continue with related architecture decisions and implementation notes.",
              )}
              action={
                <Link href="/guides" className={textLink}>
                  {tSite("Explore practical guides")}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              }
            />
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {relatedPosts.map((related) => (
                <BlogFeaturedArticle key={related.slug} post={related} />
              ))}
            </div>
          </MarketingSectionShell>
        ) : null}
      </Container>
    </main>
  );
}
