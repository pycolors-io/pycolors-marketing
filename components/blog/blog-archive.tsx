import { ArrowRight, BookOpen } from "lucide-react";
import { normalizeTaxonomy } from "@/lib/blog/utils";
import { Link } from "@/lib/i18n/navigation";
import { useCopy } from "@/lib/i18n/use-copy";
import type { BlogPost } from "@/types/blog";
import { BlogArticleRow } from "./blog-index-article";
import { BlogArchiveFilters } from "./blog-archive-filters";
import styles from "./blog-archive.module.css";

export function BlogArchive({
  posts,
}: {
  readonly posts: readonly BlogPost[];
}) {
  const tSite = useCopy();

  if (!posts.length) {
    return (
      <div className={styles.empty}>
        <BookOpen size={20} aria-hidden="true" />
        <p>{tSite("No articles found yet.")}</p>
        <Link href="/guides">
          {tSite("Read the guides")} <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
    );
  }

  const monthFormat = new Intl.DateTimeFormat(tSite.locale, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const categories = new Map<string, string>();
  const entries = posts.map((post) => {
    const category = normalizeTaxonomy(post.category);
    const categoryLabel = tSite(post.category);
    if (category) categories.set(category, categoryLabel);
    return {
      slug: post.slug,
      category,
      month: monthFormat.format(new Date(post.date)),
      searchText: [
        tSite(post.title),
        tSite(post.description),
        categoryLabel,
        ...post.tags.map((tag) => tSite(tag)),
      ].join(" "),
      row: <BlogArticleRow post={post} />,
    };
  });

  return (
    <BlogArchiveFilters
      entries={entries}
      categories={Array.from(categories, ([value, label]) => ({
        value,
        label,
      })).sort((a, b) => a.label.localeCompare(b.label, tSite.locale))}
      labels={{
        search: tSite("Search articles"),
        placeholder: tSite("Title, topic or tag…"),
        category: tSite("Category"),
        allCategories: tSite("All categories"),
        allArticles: tSite("All articles"),
        newest: tSite("Newest first"),
        clear: tSite("Clear filters"),
        noMatches: tSite("No articles match these filters."),
        article: tSite("article"),
        articles: tSite("articles"),
        more: tSite("Show more articles"),
        fewer: tSite("Show fewer articles"),
      }}
    />
  );
}
