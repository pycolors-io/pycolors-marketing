import { localizePageMetadata } from "@/lib/i18n/metadata";
import { getCopy } from "@/lib/i18n/server-copy";
import { Link } from "@/lib/i18n/navigation";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, Hash } from "lucide-react";

import { EmptyState, cn } from "@pycolors/ui";

import { Container } from "@/components/container";
import { Breadcrumb } from "@/components/seo/breadcrumb";
import { BlogList } from "@/components/blog/blog-list";

import { getAllTags, getPostsByTag, normalizeTaxonomy } from "@/lib/blog/utils";

import { MarketingLinkButton } from "@/components/marketing/cta-panel";
import frame from "@/components/marketing/framed-page.module.css";
import blog from "../../blog-framed.module.css";

type PageProps = {
  readonly params: Promise<{
    readonly tag: string;
    readonly locale: "en" | "fr";
  }>;
};

export async function generateStaticParams() {
  return getAllTags().map((tag) => ({
    tag: normalizeTaxonomy(tag),
  }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { tag, locale } = await params;
  const tags = getAllTags(locale);

  const matchedTag = tags.find((item) => normalizeTaxonomy(item) === tag);

  if (!matchedTag) {
    return {
      title: "Tag not found",
    };
  }

  const metadata: Metadata = {
    title: `${matchedTag} Articles`,
    description: `Technical articles from PyColors tagged with ${matchedTag}.`,
    alternates: {
      canonical: `/blog/tags/${tag}`,
    },
    openGraph: {
      title: `${matchedTag} · Blog · PyColors`,
      description: `Technical articles from PyColors tagged with ${matchedTag}.`,
      url: `/blog/tags/${tag}`,
      images: ["/seo/og-main.png"],
    },
    twitter: {
      card: "summary_large_image",
      title: `${matchedTag} · Blog · PyColors`,
      description: `Technical articles from PyColors tagged with ${matchedTag}.`,
      images: ["/seo/twitter-main.png"],
    },
  };
  if (locale === "fr") {
    const t = await getCopy(locale);
    const name = t(matchedTag);
    metadata.title = `Articles sur ${name}`;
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
  return localizePageMetadata(metadata, `/blog/tags/${tag}`, locale);
}

export default async function BlogTagPage({ params }: PageProps) {
  const tSite = await getCopy();

  const { tag, locale } = await params;

  const tags = getAllTags(locale);
  const matchedTag = tags.find((item) => normalizeTaxonomy(item) === tag);

  if (!matchedTag) {
    notFound();
  }

  const posts = getPostsByTag(matchedTag, locale);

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
                { label: matchedTag, href: `/blog/tags/${tag}` },
              ]}
            />
            <p className={frame.eyebrow}>
              <Hash className="size-3.5" aria-hidden="true" />
              {tSite("Tag")}
            </p>
            <h1 className={cn(frame.heroTitle, blog.heroTitle)}>
              {tSite(matchedTag)}
              <span className={blog.heroSubtitle}>{tSite("tag archive.")}</span>
            </h1>
            <p className={frame.heroDescription}>
              {tSite(
                "Explore articles that reference the same implementation topic, framework, or product concept across the PyColors engineering and SaaS product system.",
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
              <li>{tSite(matchedTag)}</li>
              <li>{tSite("Product-first")}</li>
              <li>{tSite("Technical")}</li>
              <li>{tSite("SaaS")}</li>
              <li>{tSite("Implementation")}</li>
            </ul>
          </header>

          <section
            className={cn(frame.band, frame.ctaBand)}
            aria-labelledby="tag-context-heading"
          >
            <span className={frame.cross} aria-hidden="true" />
            <div>
              <h2 id="tag-context-heading" className={blog.ctaTitle}>
                {tSite("Why this tag exists")}
              </h2>
              <p className={frame.cellText}>
                {tSite(
                  "Tags help connect related technical ideas across categories, so readers can follow a narrower topic through multiple article angles and implementation contexts.",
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
            aria-labelledby="tag-articles-heading"
          >
            <div className={blog.bandHeader}>
              <div>
                <h2 id="tag-articles-heading">
                  {tSite("Articles with this tag")}
                </h2>
                <p>
                  {tSite(
                    "A narrower set of articles linked by the same technical topic.",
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
                    "This tag exists, but no article is published yet.",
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
