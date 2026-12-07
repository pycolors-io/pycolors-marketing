import { ChevronDown } from "lucide-react";

import { normalizeTaxonomy } from "@/lib/blog/utils";
import { Link } from "@/lib/i18n/navigation";
import { useCopy } from "@/lib/i18n/use-copy";
import type { BlogPost } from "@/types/blog";
import styles from "./blog-index.module.css";

type BlogSidebarProps = {
  readonly categories: string[];
  readonly tags: string[];
  readonly posts: BlogPost[];
};

/** Permanent topic pages are available even when scripts are disabled. */
export function BlogSidebar({ categories, tags, posts }: BlogSidebarProps) {
  const tSite = useCopy();
  const uniqueTags = Array.from(
    new Map(tags.map((tag) => [normalizeTaxonomy(tag), tag])).values(),
  ).slice(0, 12);

  return (
    <aside className={styles.indexLinks} aria-label={tSite("Explore the blog")}>
      {categories.length > 0 ? (
        <details>
          <summary>
            {tSite("Browse by topic")}{" "}
            <ChevronDown size={14} aria-hidden="true" />
          </summary>
          <nav aria-label={tSite("Blog topics")}>
            {categories.map((category) => {
              const slug = normalizeTaxonomy(category);
              const count = posts.filter(
                (post) => normalizeTaxonomy(post.category) === slug,
              ).length;
              return (
                <Link key={slug} href={`/blog/categories/${slug}`}>
                  <span>{tSite(category)}</span>{" "}
                  <span
                    className={styles.count}
                    aria-label={tSite(
                      count === 1 ? "{value0} article" : "{value0} articles",
                      { value0: count },
                    )}
                  >
                    {count}
                  </span>
                </Link>
              );
            })}
          </nav>
        </details>
      ) : null}
      {uniqueTags.length > 0 ? (
        <details>
          <summary>
            {tSite("Explore tags")} <ChevronDown size={14} aria-hidden="true" />
          </summary>
          <nav aria-label={tSite("Blog tags")}>
            {uniqueTags.map((tag) => (
              <Link key={tag} href={`/blog/tags/${normalizeTaxonomy(tag)}`}>
                {tSite(tag)}
              </Link>
            ))}
          </nav>
        </details>
      ) : null}
      <Link href="/guides">{tSite("Practical guides")}</Link>
      <Link href="/docs">{tSite("Documentation")}</Link>
    </aside>
  );
}
