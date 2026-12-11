"use client";

import { ChevronDown, Search } from "lucide-react";
import {
  type ReactNode,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import styles from "./blog-archive.module.css";

type ArchiveProps = Readonly<{
  entries: readonly Readonly<{
    slug: string;
    category: string;
    month: string;
    searchText: string;
    row: ReactNode;
  }>[];
  categories: readonly Readonly<{ value: string; label: string }>[];
  labels: Readonly<{
    search: string;
    placeholder: string;
    category: string;
    allCategories: string;
    allArticles: string;
    newest: string;
    clear: string;
    noMatches: string;
    article: string;
    articles: string;
    more: string;
    fewer: string;
  }>;
}>;

function searchKey(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

const subscribe = () => () => undefined;
const clientSnapshot = () => true;
const serverSnapshot = () => false;
const INITIAL_ARTICLE_COUNT = 6;

// Article rows are rendered by the server, including on the first visit without JS.
export function BlogArchiveFilters({
  entries,
  categories,
  labels,
}: ArchiveProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const listId = useId();
  const hydrated = useSyncExternalStore(
    subscribe,
    clientSnapshot,
    serverSnapshot,
  );
  const words = searchKey(query).split(/\s+/).filter(Boolean);
  const filtered = Boolean(words.length || category);
  const visible = filtered
    ? entries.filter((entry) => {
        if (category && entry.category !== category) return false;
        const text = searchKey(entry.searchText);
        return words.every((word) => text.includes(word));
      })
    : entries;
  const rows = visible.map((entry, index) => (
    <li key={entry.slug}>
      {entry.month !== visible[index - 1]?.month && (
        <span className={styles.month}>{entry.month}</span>
      )}
      {entry.row}
    </li>
  ));
  const hasMore = !filtered && rows.length > INITIAL_ARTICLE_COUNT;

  function clearFilters() {
    setQuery("");
    setCategory("");
    search.current?.focus();
  }

  return (
    <div className={styles.archive} data-blog-archive="">
      <fieldset disabled={!hydrated} className={styles.controls}>
        <legend className="sr-only">{labels.search}</legend>
        <label className={styles.field}>
          <span>{labels.search}</span>
          <span className={styles.control}>
            <Search size={16} aria-hidden="true" />
            <input
              ref={search}
              type="search"
              value={query}
              placeholder={labels.placeholder}
              aria-controls={listId}
              onChange={(event) => setQuery(event.target.value)}
            />
          </span>
        </label>
        <label className={styles.field}>
          <span>{labels.category}</span>
          <span className={styles.control}>
            <select
              value={category}
              aria-controls={listId}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="">{labels.allCategories}</option>
              {categories.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown size={16} aria-hidden="true" />
          </span>
        </label>
      </fieldset>
      <div className={styles.meta}>
        <p role="status" aria-atomic="true">
          {filtered ? (
            <>
              {visible.length} / {entries.length}{" "}
              {entries.length === 1 ? labels.article : labels.articles}
            </>
          ) : (
            <>
              {labels.allArticles}{" "}
              <span className={styles.count}>{entries.length}</span>
            </>
          )}
        </p>
        {filtered ? (
          <button type="button" onClick={clearFilters}>
            {labels.clear}
          </button>
        ) : (
          <span>{labels.newest}</span>
        )}
      </div>
      <div id={listId}>
        {rows.length ? (
          <ul className={styles.rows} aria-labelledby="latest-title">
            {hasMore ? rows.slice(0, INITIAL_ARTICLE_COUNT) : rows}
          </ul>
        ) : (
          <p className={styles.empty}>{labels.noMatches}</p>
        )}
        {hasMore && (
          <details className={styles.moreArticles}>
            <summary>
              <span className={styles.expandLabel}>{labels.more}</span>
              <span className={styles.collapseLabel}>{labels.fewer}</span>
              <ChevronDown size={16} aria-hidden="true" />
            </summary>
            <ul className={styles.rows}>{rows.slice(INITIAL_ARTICLE_COUNT)}</ul>
          </details>
        )}
      </div>
    </div>
  );
}
