import { useCopy } from "@/lib/i18n/use-copy";
import { Link } from "@/lib/i18n/navigation";
import { Clock3 } from "lucide-react";

import { Badge, Card, cn } from "@pycolors/ui";
import { SiteButton as Button } from "@/components/site-button";
import { formatDate } from "@/lib/blog/utils";
import { BlogPost } from "@/types/blog";
import resourceStyles from "@/components/marketing/resource-editorial.module.css";

type ArticleCardProps = {
  readonly post: BlogPost;
};

const focusRing =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function ArticleCard({ post }: ArticleCardProps) {
  const tSite = useCopy();

  return (
    <Card
      data-resource-tone="plain"
      className={`${resourceStyles.panel} group flex h-full flex-col justify-between rounded-lg border border-border-subtle p-6 shadow-none transition-colors hover:border-border`}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant="outline"
            className="rounded-md border-border-subtle bg-transparent text-[11px]"
          >
            {tSite(post.category)}
          </Badge>

          {post.featured ? (
            <Badge className="rounded-md text-[11px]">
              {tSite("Featured")}
            </Badge>
          ) : null}
        </div>

        <div className="space-y-2.5">
          <h3 className="font-brand text-base font-semibold leading-snug tracking-normal text-foreground">
            <Link href={post.url} className={cn("outline-none", focusRing)}>
              {tSite(post.title)}
            </Link>
          </h3>

          <p className="line-clamp-3 text-sm leading-7 text-muted-foreground">
            {tSite(post.description)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span>{tSite(formatDate(post.date, tSite.locale))}</span>

          {post.readingTime ? (
            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
              {tSite(post.readingTime)}
            </span>
          ) : null}
        </div>
      </div>

      <div className="mt-6">
        <Button
          asChild
          size="sm"
          variant="outline"
          className={cn(
            "rounded-full font-medium transition-colors group-hover:border-primary/40",
            focusRing,
          )}
        >
          <Link href={post.url}>{tSite("Read article")}</Link>
        </Button>
      </div>
    </Card>
  );
}
