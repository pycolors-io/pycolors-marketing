import { useCopy } from "@/lib/i18n/use-copy";
import type { ReactNode } from "react";
import { Link } from "@/lib/i18n/navigation";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { cn } from "@pycolors/ui";
import { Container } from "@/components/container";
import { GraphiteTitle } from "@/components/marketing/graphite-title";
import { Breadcrumb } from "@/components/seo/breadcrumb";
import type { BreadcrumbItem } from "@/lib/seo/breadcrumb";
import { OnThisPageInline, type TocItem } from "./on-this-page-inline";
import frame from "@/components/marketing/framed-page.module.css";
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
      className={cn(frame.page, frame.medium, styles.page)}
      data-resource-page="guide"
    >
      <Container>
        <div className={frame.frame}>
          <header className={cn(frame.hero, styles.hero)}>
            <Breadcrumb
              className={cn(frame.breadcrumb, styles.breadcrumb)}
              items={items}
            />
            <p className={cn(frame.eyebrow, styles.heroMeta)}>
              <span className={styles.heroBadge}>{tSite(badge)}</span>
              {tags.map((tag) => (
                <span key={tag}>{tSite(tag)}</span>
              ))}
              <span aria-hidden="true">/</span>
              <span>
                {tSite(toc.length)} {tSite(" sections")}
              </span>
            </p>
            <h1 id="guide-title" className={cn(frame.heroTitle, styles.title)}>
              <GraphiteTitle phrase={titleAccent} tone="teal">
                {tSite(title)}
              </GraphiteTitle>
            </h1>
            <p className={frame.heroDescription}>{tSite(description)}</p>
            <div className={cn(frame.heroActions, styles.heroLinks)}>
              <Link href="/guides" className={frame.textLink}>
                <ArrowLeft className="size-3.5" aria-hidden="true" />{" "}
                {tSite(" All guides")}
              </Link>
              {documentation ? (
                <Link href={documentation.href} className={frame.textLink}>
                  <BookOpen className="size-3.5" aria-hidden="true" />
                  {tSite(" ")}
                  {tSite(documentation.title)}
                </Link>
              ) : null}
            </div>
          </header>

          <div className={cn(frame.band, styles.reading)}>
            <span className={frame.cross} aria-hidden="true" />
            <aside className={styles.toc}>
              <OnThisPageInline
                items={toc.map((item) => ({
                  ...item,
                  label: tSite(item.label),
                }))}
              />
            </aside>
            <article aria-labelledby="guide-title" className={styles.body}>
              {tSite(children)}
            </article>
          </div>

          {relatedGuides.length ? (
            <section
              aria-labelledby="related-guides-title"
              className={cn(frame.band, frame.split)}
            >
              <span className={frame.cross} aria-hidden="true" />
              <div className={frame.splitIntro}>
                <p className={frame.eyebrow}>{tSite("Continue reading")}</p>
                <h2 id="related-guides-title" className={styles.relatedTitle}>
                  {tSite("Connect the next part of your product.")}
                </h2>
              </div>
              <ul className={styles.relatedGuides}>
                {relatedGuides.map((guide) => (
                  <li key={guide.href}>
                    <Link href={guide.href} className={styles.relatedGuide}>
                      <h3>{tSite(guide.title)}</h3>
                      <span aria-hidden="true">
                        {tSite("Read guide ")}
                        <ArrowRight className="size-4" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </Container>
    </main>
  );
}
