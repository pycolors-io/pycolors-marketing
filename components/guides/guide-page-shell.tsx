import { useCopy } from "@/lib/i18n/use-copy";
import type { ReactNode } from "react";
import { Link } from "@/lib/i18n/navigation";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { Badge } from "@pycolors/ui";
import { Container } from "@/components/container";
import { GraphiteTitle } from "@/components/marketing/graphite-title";
import { MarketingHeroBand } from "@/components/marketing/hero-band";
import { Breadcrumb } from "@/components/seo/breadcrumb";
import type { BreadcrumbItem } from "@/lib/seo/breadcrumb";
import { OnThisPageInline, type TocItem } from "./on-this-page-inline";
import resourceStyles from "@/components/marketing/resource-editorial.module.css";
import styles from "./guide-article.module.css";

type GuideLink = Readonly<{ title: string; href: string }>;
type GuidePageShellProps = Readonly<{
  badge?: string;
  title: string;
  titleAccent: string;
  description: string;
  tags?: string[];
  toc: TocItem[];
  children: ReactNode;
  breadcrumb?: BreadcrumbItem[];
  documentation?: GuideLink;
  relatedGuides?: readonly GuideLink[];
}>;

/** Shared reading layout for the eight public marketing guides. */
export function GuidePageShell({
  badge = "Guide",
  title,
  titleAccent,
  description,
  tags = ["Next.js", "SaaS"],
  toc,
  children,
  breadcrumb,
  documentation,
  relatedGuides = [],
}: GuidePageShellProps) {
  const tSite = useCopy();

  const items = breadcrumb?.length
    ? breadcrumb
    : [
        { label: "Home", href: "/" },
        { label: "Guides", href: "/guides" },
        { label: title, href: "#" },
      ];
  return (
    <main
      id="content"
      tabIndex={-1}
      className={`${styles.page} ${resourceStyles.page} bg-background text-foreground`}
      data-resource-page="guide"
    >
      <MarketingHeroBand tone="warm" data-graphite-intro>
        <Container className={`marketing-page-intro ${styles.heroContainer}`}>
          <Breadcrumb className={styles.breadcrumb} items={items} />
          <header className={`${styles.heroHeader} ${resourceStyles.hero}`}>
            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <Badge
                variant="outline"
                className="rounded-[5px] px-2.5 py-1 text-[11px]"
              >
                {tSite(badge)}
              </Badge>
              {tags.map((tag) => (
                <span key={tag}>{tSite(tag)}</span>
              ))}
              <span aria-hidden="true">/</span>
              <span>
                {tSite(toc.length)} {tSite(" sections")}
              </span>
            </div>
            <h1
              id="guide-title"
              className="mt-5 max-w-4xl text-balance font-brand text-3xl font-semibold leading-tight tracking-[-0.04em] sm:text-4xl lg:text-5xl"
            >
              <GraphiteTitle phrase={titleAccent} tone="teal">
                {tSite(title)}
              </GraphiteTitle>
            </h1>
            <p className="mt-5 max-w-3xl text-[15px] leading-7 text-muted-foreground sm:text-base sm:leading-8">
              {tSite(description)}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-1">
              <Link href="/guides" className={styles.textLink}>
                <ArrowLeft className="size-3.5" aria-hidden="true" />{" "}
                {tSite(" All guides")}
              </Link>
              {documentation ? (
                <Link href={documentation.href} className={styles.textLink}>
                  <BookOpen className="size-3.5" aria-hidden="true" />
                  {tSite(" ")}
                  {tSite(documentation.title)}
                </Link>
              ) : null}
            </div>
          </header>
        </Container>
      </MarketingHeroBand>
      <Container className={styles.contentContainer}>
        <div
          data-graphite-panel="surface"
          className="grid items-start gap-8 pt-8 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-12 xl:gap-20"
        >
          <aside className="min-w-0 lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1">
            <OnThisPageInline
              items={toc.map((item) => ({ ...item, label: tSite(item.label) }))}
            />
          </aside>
          <article
            aria-labelledby="guide-title"
            className={`${styles.body} min-w-0 lg:col-start-1 lg:row-start-1`}
          >
            {tSite(children)}
            {relatedGuides.length ? (
              <section
                aria-labelledby="related-guides-title"
                className="border-t border-border-subtle pt-10 sm:pt-12"
              >
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                  {tSite("Continue reading")}
                </p>
                <h2
                  id="related-guides-title"
                  className={`${resourceStyles.heading} mt-3 text-2xl font-semibold tracking-heading`}
                >
                  {tSite("Connect the next part of your product.")}
                </h2>
                <div
                  className={`${styles.relatedGuides} mt-6 grid gap-4 sm:grid-cols-2`}
                >
                  {relatedGuides.map((guide) => (
                    <Link
                      key={guide.href}
                      href={guide.href}
                      data-resource-tone="plain"
                      className={`${styles.relatedGuide} ${resourceStyles.panel} group flex flex-col justify-between gap-6 rounded-[5px] border border-border-subtle p-5 transition-colors hover:bg-surface-muted/30 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring`}
                    >
                      <h3 className="text-base font-medium leading-7">
                        {tSite(guide.title)}
                      </h3>
                      <span
                        className="flex items-center justify-between text-xs text-muted-foreground"
                        aria-hidden="true"
                      >
                        {tSite("Read guide ")}
                        <ArrowRight className="size-4" />
                      </span>
                    </Link>
                  ))}
                </div>
              </section>
            ) : null}
          </article>
        </div>
      </Container>
    </main>
  );
}
