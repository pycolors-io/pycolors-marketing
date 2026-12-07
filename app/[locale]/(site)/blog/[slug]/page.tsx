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
import reading from "@/components/marketing/reading-layout.module.css";
import { ArticleCTA } from "@/components/blog/article-cta";
import { ArticlePagination } from "@/components/blog/article-pagination";
import { ArticleToc } from "@/components/blog/article-toc";
import { BlogFeaturedArticle } from "@/components/blog/blog-index-article";
import { getBlogMDXComponents } from "@/components/blog/mdx-components";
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
import frame from "@/components/marketing/framed-page.module.css";
import { cn } from "@pycolors/ui";
import blog from "../blog-framed.module.css";

type PageProps = {
  readonly params: Promise<{
    readonly slug: string;
    readonly locale: "en" | "fr";
  }>;
};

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
      className={cn(frame.page, frame.medium, styles.page, resourceStyles.page)}
      data-resource-page="blog-article"
    >
      <Container>
        <JsonLd id="article-jsonld" data={generateArticleJsonLd(post)} />
        <div className={frame.frame}>
          <div className={cn(blog.articleHero, reading.intro)}>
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
          <div className={cn(frame.band, blog.reading)}>
            <span className={frame.cross} aria-hidden="true" />
            {toc.length > 0 ? (
              <aside
                aria-label={tSite("Article navigation")}
                className={blog.toc}
              >
                <ArticleToc items={toc} />
              </aside>
            ) : null}
            <div className={blog.readingMain}>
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
              <div className={blog.continue}>
                <p>{tSite("Continue reading")}</p>
                <ArticlePagination
                  previous={adjacentPosts.previous}
                  next={adjacentPosts.next}
                />
                <Link href="/blog" className={cn(frame.textLink, "mt-4")}>
                  <ArrowLeft className="size-3.5" aria-hidden="true" />
                  {tSite("Back to all articles")}
                </Link>
              </div>
            </div>
          </div>
          {relatedPosts.length > 0 ? (
            <section
              className={cn(frame.band, blog.related)}
              aria-labelledby="related-articles-title"
            >
              <span className={frame.cross} aria-hidden="true" />
              <div className={blog.bandHeader}>
                <div>
                  <h2 id="related-articles-title">
                    {tSite("More on this topic.")}
                  </h2>
                  <p>
                    {tSite(
                      "Continue with related architecture decisions and implementation notes.",
                    )}
                  </p>
                </div>
                <Link href="/guides" className={frame.textLink}>
                  {tSite("Explore practical guides")}
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
              <div className={blog.cells}>
                <div className={blog.cellGrid}>
                  {relatedPosts.map((related) => (
                    <BlogFeaturedArticle key={related.slug} post={related} />
                  ))}
                </div>
              </div>
            </section>
          ) : null}
        </div>
      </Container>
    </main>
  );
}
