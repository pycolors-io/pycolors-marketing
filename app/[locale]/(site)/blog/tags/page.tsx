import { localizePageMetadata } from "@/lib/i18n/metadata";
import { useCopy } from "@/lib/i18n/use-copy";
import { Link } from "@/lib/i18n/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, Hash } from "lucide-react";

import { Container } from "@/components/container";
import { Breadcrumb } from "@/components/seo/breadcrumb";

import { getAllTags, getPostsByTag, normalizeTaxonomy } from "@/lib/blog/utils";

import { MarketingLinkButton } from "@/components/marketing/cta-panel";
import frame from "@/components/marketing/framed-page.module.css";
import blog from "../blog-framed.module.css";
import { Card, cn } from "@pycolors/ui";

const metadata: Metadata = {
  title: "Next.js SaaS Engineering Topics",
  description:
    "Explore technical topics across Next.js SaaS architecture, authentication, billing systems, UI engineering, product UX, developer experience, and production-ready implementation patterns.",
  alternates: {
    canonical: "/blog/tags",
  },

  openGraph: {
    title: "Next.js SaaS Engineering Topics",
    description:
      "Browse technical topics covering SaaS architecture, billing, UI systems, developer experience, and modern Next.js engineering.",
    url: "/blog/tags",
    images: ["/seo/og-main.png"],
  },

  twitter: {
    card: "summary_large_image",
    title: "Next.js SaaS Engineering Topics",
    description:
      "Technical topics across SaaS architecture, UI systems, billing, and modern Next.js engineering.",
    images: ["/seo/twitter-main.png"],
  },
};

export default function BlogTagsPage() {
  const tSite = useCopy();

  const tags = getAllTags(tSite.locale);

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
                { label: "Tags", href: "/blog/tags" },
              ]}
            />
            <p className={frame.eyebrow}>
              <Hash className="size-3.5" aria-hidden="true" />
              {tSite("Tags")}
            </p>
            <h1 className={cn(frame.heroTitle, blog.heroTitle)}>
              {tSite("Explore blog topics")}
              <span className={blog.heroSubtitle}>
                {tSite("across SaaS, engineering, and product design.")}
              </span>
            </h1>
            <p className={frame.heroDescription}>
              {tSite(
                "Tags help you explore specific technical ideas across multiple articles — from Next.js architecture and SaaS billing to UI systems, developer experience, and product strategy.",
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
              <li>{tSite("SaaS")}</li>
              <li>{tSite("Next.js")}</li>
              <li>{tSite("Product UX")}</li>
              <li>{tSite("Design Systems")}</li>
              <li>{tSite("Architecture")}</li>
            </ul>
          </header>

          <section className={frame.band} aria-labelledby="tags-heading">
            <span className={frame.cross} aria-hidden="true" />
            <div className={blog.bandHeader}>
              <div>
                <h2 id="tags-heading">{tSite("All tags")}</h2>
                <p>
                  {tSite(
                    "Each tag groups articles connected to the same implementation topic, product concern, or engineering pattern.",
                  )}
                </p>
              </div>
            </div>

            {tags.length > 0 ? (
              <div className={blog.cells}>
                <div className={blog.cellGrid}>
                  {tags.map((tag) => {
                    const posts = getPostsByTag(tag, tSite.locale);

                    return (
                      <Card key={tag} className={blog.cell}>
                        <h3>#{tSite(tag)}</h3>
                        <p className={frame.cellText}>
                          {tSite("Articles connected to the ")}
                          {tSite(tag)}{" "}
                          {tSite(
                            " topic and adjacent implementation decisions across SaaS, frontend architecture, and product engineering.",
                          )}
                        </p>
                        <p className={blog.count}>
                          {tSite(posts.length)} {tSite(" article")}
                          {tSite(posts.length > 1 ? "s" : "")}
                        </p>
                        <Link
                          href={`/blog/tags/${normalizeTaxonomy(tag)}`}
                          className={frame.textLink}
                        >
                          {tSite("View tag")}
                          <ArrowRight
                            className="size-3.5 shrink-0"
                            aria-hidden="true"
                          />
                        </Link>
                      </Card>
                    );
                  })}
                </div>
              </div>
            ) : null}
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
  return localizePageMetadata(metadata, "/blog/tags", locale);
}
