"use client";

import { useRef, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  ArrowUp,
  ChevronDown,
  LayoutGrid,
  Search,
  SearchX,
  X,
} from "lucide-react";
import { SiteButton } from "@/components/site-button";
import { Link } from "@/lib/i18n/navigation";
import { useCopy } from "@/lib/i18n/use-copy";
import familyStyles from "../ui-directory.module.css";
import styles from "./components.module.css";

type ComponentGroup = {
  id: string;
  title: string;
  description: string;
  icon: ReactNode;
  entries: { name: string; slug: string; title: string; specimen: ReactNode }[];
};

function searchKey(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[\s_-]+/g, "");
}

export function ComponentBrowser({ groups }: { groups: ComponentGroup[] }) {
  const t = useCopy();
  const catalog = useRef<HTMLElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const search = searchKey(query);
  const matches = groups.map((group) => {
    const matchesGroup = [group.id, group.title].some((value) =>
      searchKey(value).includes(search),
    );
    return {
      ...group,
      entries: matchesGroup
        ? group.entries
        : group.entries.filter((entry) =>
            [entry.name, entry.slug, entry.title].some((value) =>
              searchKey(value).includes(search),
            ),
          ),
    };
  });
  const visible = matches.filter(
    (group) => group.entries.length && (!category || group.id === category),
  );
  const count = visible.reduce((sum, group) => sum + group.entries.length, 0);
  const categories = [
    {
      id: "",
      title: t("All components"),
      icon: <LayoutGrid aria-hidden="true" />,
      count: matches.reduce((sum, group) => sum + group.entries.length, 0),
    },
    ...matches.map((group) => ({
      id: group.id,
      title: group.title,
      icon: group.icon,
      count: group.entries.length,
    })),
  ];

  // The filters remain reachable while reading further down the gallery.
  function showResultsStart() {
    const element = catalog.current;
    if (element && element.getBoundingClientRect().top < 0) {
      element.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }

  function chooseCategory(id: string) {
    setCategory(id);
    showResultsStart();
  }

  function changeSearch(value: string) {
    setQuery(value);
    showResultsStart();
  }

  return (
    <section
      data-graphite-panel="surface"
      data-mono-accent="ui"
      id="component-catalog"
      tabIndex={-1}
      aria-label={t("UI Components")}
      className={styles.browser}
      ref={catalog}
    >
      <div
        className={styles.tools}
        role="search"
        aria-label={t("Search components")}
      >
        <div className={styles.search}>
          <Search aria-hidden="true" />
          <input
            ref={searchInput}
            type="search"
            aria-label={t("Search components")}
            value={query}
            onChange={(event) => changeSearch(event.target.value)}
            placeholder={t("Search components")}
            aria-controls="component-results"
          />
          {query && (
            <button
              type="button"
              aria-label={t("Clear search")}
              onClick={() => {
                changeSearch("");
                searchInput.current?.focus();
              }}
            >
              <X aria-hidden="true" />
            </button>
          )}
        </div>
        <div
          className={styles.categories}
          role="group"
          aria-label={t("Categories")}
        >
          <p aria-hidden="true">{t("Categories")}</p>
          {categories.map((item) => (
            <button
              key={item.id}
              type="button"
              className={familyStyles.familyColor}
              data-family={item.id}
              aria-pressed={category === item.id}
              aria-controls="component-results"
              onClick={() => chooseCategory(item.id)}
            >
              {item.icon} <span>{item.title}</span>{" "}
              <span aria-hidden="true" className={styles.filterCount}>
                {item.count}
              </span>
              <span className="sr-only">
                {t(
                  item.count === 1 ? "{count} component" : "{count} components",
                  {
                    count: item.count,
                  },
                )}
              </span>
            </button>
          ))}
        </div>
        <label className={styles.select}>
          <span className="sr-only">{t("Category")}</span>
          <select
            value={category}
            onChange={(event) => chooseCategory(event.target.value)}
            aria-controls="component-results"
          >
            {categories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.id ? item.title : t("All categories")} ({item.count})
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden="true" />
        </label>
        <span className={styles.count} role="status">
          {t(count === 1 ? "{count} component" : "{count} components", {
            count,
          })}
        </span>
      </div>
      <div id="component-results" className={styles.results}>
        {visible.map((group) => (
          <section
            key={group.id}
            data-family={group.id}
            className={`${styles.group} ${familyStyles.familyColor}`}
            aria-labelledby={group.id}
          >
            <header className={styles.groupHeader}>
              <span className={styles.groupIcon}>{group.icon}</span>
              <div>
                <h2 id={group.id} tabIndex={-1}>
                  {group.title}
                </h2>
                <p>{group.description}</p>
              </div>
              <a href="#component-catalog" className={styles.filtersReturn}>
                {t("Search components")}{" "}
                <ArrowUp size={13} aria-hidden="true" />
              </a>
            </header>
            <ul className={styles.grid}>
              {group.entries.map(({ slug, title, specimen }) => (
                <li key={slug} className={styles.card}>
                  <div className={`${styles.stage} pycolors-product-preview`}>
                    {specimen}
                  </div>
                  <h3>
                    <Link href={`/docs/ui/${slug}`} data-mono-product-link>
                      {title}
                      <span className={styles.docLink} aria-hidden="true">
                        {t("Docs")}
                        <ArrowUpRight />
                      </span>
                    </Link>
                  </h3>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {count === 0 && (
          <div className={styles.empty}>
            <SearchX aria-hidden="true" />
            <h2>{t("No matching components")}</h2>
            <SiteButton
              variant="outline"
              type="button"
              onClick={() => {
                setQuery("");
                chooseCategory("");
                searchInput.current?.focus();
              }}
            >
              {t("Reset filters")}
            </SiteButton>
          </div>
        )}
      </div>
    </section>
  );
}
