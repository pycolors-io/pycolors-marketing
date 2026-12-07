import { localizePageMetadata } from "@/lib/i18n/metadata";
import { useCopy } from "@/lib/i18n/use-copy";
import { Link } from "@/lib/i18n/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, Layers3 } from "lucide-react";

import { Container } from "@/components/container";
import { Breadcrumb } from "@/components/seo/breadcrumb";
import {
  getAllCategories,
  getPostsByCategory,
  normalizeTaxonomy,
} from "@/lib/blog/utils";

import { MarketingLinkButton } from "@/components/marketing/cta-panel";
import frame from "@/components/marketing/framed-page.module.css";
import blog from "../blog-framed.module.css";
import { Card, cn } from "@pycolors/ui";

const metadata: Metadata = {
  title: "Next.js SaaS Engineering Categories",
  description:
    "Browse engineering categories across Next.js SaaS architecture, billing systems, authentication, UI engineering, product UX, design systems, and production-ready implementation patterns.",
  alternates: {
    canonical: "/blog/categories",
  },

  openGraph: {
    title: "Next.js SaaS Engineering Categories",
    description:
      "Explore engineering categories covering SaaS architecture, UI systems, billing flows, developer experience, and production-ready Next.js implementation patterns.",
    url: "/blog/categories",
    images: ["/seo/og-main.png"],
  },

  twitter: {
    card: "summary_large_image",
    title: "Next.js SaaS Engineering Categories",
    description:
      "Engineering categories across SaaS architecture, UI systems, billing, product UX, and modern Next.js development.",
    images: ["/seo/twitter-main.png"],
  },
};

export default function BlogCategoriesPage() {
  const tSite = useCopy();

  const categories = getAllCategories(tSite.locale);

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
                { label: "Categories", href: "/blog/categories" },
              ]}
            />
            <p className={frame.eyebrow}>
              <Layers3 className="size-3.5" aria-hidden="true" />
              {tSite("Categories")}
            </p>
            <h1 className={cn(frame.heroTitle, blog.heroTitle)}>
              {tSite("Explore blog categories")}
              <span className={blog.heroSubtitle}>
                {tSite("by product surface and technical domain.")}
              </span>
            </h1>
            <p className={frame.heroDescription}>
              {tSite(
                "Browse PyColors writing by topic to go deeper into SaaS architecture, product UX, implementation patterns, frontend systems, and production-ready engineering decisions.",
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
            </div>
            <ul className={blog.topicList}>
              <li>{tSite("SaaS Architecture")}</li>
              <li>{tSite("Billing")}</li>
              <li>{tSite("Next.js")}</li>
              <li>{tSite("Design Systems")}</li>
              <li>{tSite("Product Engineering")}</li>
            </ul>
          </header>

          <section className={frame.band} aria-labelledby="categories-heading">
            <span className={frame.cross} aria-hidden="true" />
            <div className={blog.bandHeader}>
              <div>
                <h2 id="categories-heading">{tSite("All categories")}</h2>
                <p>
                  {tSite(
                    "Each category groups articles around the same implementation logic, product surface, or engineering concern.",
                  )}
                </p>
              </div>
            </div>

            {categories.length > 0 ? (
              <div className={blog.cells}>
                <div className={blog.cellGrid}>
                  {categories.map((category) => {
                    const posts = getPostsByCategory(category, tSite.locale);

                    return (
                      <Card key={category} className={blog.cell}>
                        <h3>{tSite(category)}</h3>
                        <p className={frame.cellText}>
                          {tSite("Explore articles related to ")}
                          {tSite(category).toLocaleLowerCase(tSite.locale)}{" "}
                          {tSite(
                            " and adjacent implementation decisions across SaaS product engineering.",
                          )}
                        </p>
                        <p className={blog.count}>
                          {tSite(posts.length)} {tSite(" article")}
                          {tSite(posts.length > 1 ? "s" : "")}
                        </p>
                        <Link
                          href={`/blog/categories/${normalizeTaxonomy(category)}`}
                          className={frame.textLink}
                        >
                          {tSite("View category")}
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
  return localizePageMetadata(metadata, "/blog/categories", locale);
}
