import type { ReactNode } from "react";
import { useCopy } from "@/lib/i18n/use-copy";
import { Link } from "@/lib/i18n/navigation";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Badge, Card, cn } from "@pycolors/ui";

import { formatDate } from "@/lib/blog/utils";
import type { BlogPost } from "@/types/blog";
import resourceStyles from "@/components/marketing/resource-editorial.module.css";
import styles from "./blog-index.module.css";

function ArticleByline({ post }: { readonly post: BlogPost }) {
  const tSite = useCopy();

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs leading-6 text-muted-foreground">
      {post.author ? <span>{tSite(post.author)}</span> : null}
      {post.author && post.readingTime ? (
        <span aria-hidden="true">·</span>
      ) : null}
      {post.readingTime ? <span>{tSite(post.readingTime)}</span> : null}
    </div>
  );
}

/** Covers and hands-on resources belong to the blog index. Related stories reuse the text card. */
export function BlogFeaturedArticle({
  post,
  lead = false,
  cover,
}: {
  readonly post: BlogPost;
  readonly lead?: boolean;
  readonly cover?: ReactNode;
}) {
  const tSite = useCopy();

  return (
    <article className={cn("h-full min-w-0", cover && styles.editionStory)}>
      <Card
        data-resource-tone={lead ? "ink" : "plain"}
        className={cn(
          styles.featuredArticle,
          cover && styles.editionCard,
          resourceStyles.panel,
          "group flex h-full flex-col justify-between rounded-lg border-border-subtle bg-background p-5 shadow-none hover:shadow-none sm:p-6 lg:p-8",
          lead && `${styles.leadArticle} p-6 sm:p-8 lg:p-10`,
        )}
      >
        {cover}
        <div className={styles.storyCopy}>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs leading-5 text-muted-foreground">
            {post.category ? (
              <Badge
                variant="outline"
                size="sm"
                className="border-border-subtle bg-background/60 px-2 text-[11px] font-medium"
              >
                {tSite(post.category)}
              </Badge>
            ) : null}
            <time dateTime={post.date}>
              {tSite(formatDate(post.date, tSite.locale))}
            </time>
          </div>
          <h3
            className={cn(
              "mt-4 text-balance font-brand text-lg font-semibold leading-snug tracking-subheading sm:text-xl",
              lead &&
                "mt-7 max-w-lg text-2xl leading-tight sm:text-3xl lg:text-4xl",
            )}
          >
            <Link href={post.url} className={styles.storyTitleLink}>
              {tSite(post.title)}
            </Link>
          </h3>
          <p
            className={cn(
              "mt-3 max-w-[60ch] text-pretty text-sm leading-7 text-muted-foreground",
              lead && "mt-5 max-w-lg sm:text-base sm:leading-8",
            )}
          >
            {tSite(post.description)}
          </p>
        </div>
        <div
          className={cn(
            styles.bylineRow,
            "mt-6 flex items-end justify-between gap-4 border-t border-border-subtle pt-5",
            lead && "mt-10 pt-6",
          )}
        >
          <ArticleByline post={post} />
          <span
            aria-hidden="true"
            className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border-subtle bg-background/60"
          >
            <ArrowRight className="size-4 transition-transform motion-safe:group-hover:translate-x-0.5" />
          </span>
        </div>
      </Card>
      {cover && post.cta ? (
        <Link href={post.cta.href} className={styles.storyResource}>
          {tSite(post.cta.label)} <ArrowUpRight aria-hidden="true" size={16} />
        </Link>
      ) : null}
    </article>
  );
}

/** A compact archive row keeps long titles and publication details readable. */
export function BlogArticleRow({ post }: { readonly post: BlogPost }) {
  const tSite = useCopy();

  return (
    <article>
      <div
        className={`${styles.articleRow} group grid gap-3 rounded-lg px-3 py-7 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-6 sm:px-5 sm:py-8`}
      >
        <time
          dateTime={post.date}
          className="text-xs leading-6 text-muted-foreground"
        >
          {tSite(formatDate(post.date, tSite.locale))}
        </time>
        <div className="min-w-0">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              {post.category ? (
                <p className="text-xs font-medium leading-6 text-muted-foreground">
                  {tSite(post.category)}
                </p>
              ) : null}
              <h3 className="mt-2 text-pretty font-brand text-lg font-semibold leading-snug tracking-subheading sm:text-xl">
                <Link href={post.url} className={styles.storyTitleLink}>
                  {tSite(post.title)}
                </Link>
              </h3>
            </div>
            <ArrowRight
              aria-hidden="true"
              className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-hover:text-foreground motion-safe:group-hover:translate-x-0.5"
            />
          </div>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-muted-foreground">
            {tSite(post.description)}
          </p>
          <div className="mt-3">
            <ArticleByline post={post} />
          </div>
        </div>
      </div>
    </article>
  );
}
