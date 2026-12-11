"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, ChevronDown, Search, SearchX } from "lucide-react";
import { Button, Input } from "@pycolors/ui";
import { Link } from "@/lib/i18n/navigation";
import { useCopy } from "@/lib/i18n/use-copy";
import type { UiComponentSlug } from "@/lib/docs/ui-component-groups";
import styles from "./ui-directory.module.css";

type GuideGroup = {
  id: string;
  title: string;
  description: string;
  icon: ReactNode;
  specimen: ReactNode;
  example: UiComponentSlug;
  links: { label: string; slug: UiComponentSlug }[];
};

function searchKey(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[\s_-]+/g, "");
}

export function UiGuideDirectory({ groups }: { groups: GuideGroup[] }) {
  const t = useCopy();
  const resultsId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [family, setFamily] = useState("");
  const term = searchKey(query);
  const results = groups
    .filter((group) => !family || group.id === family)
    .map((group) => {
      const wholeFamily =
        searchKey(group.title).includes(term) ||
        searchKey(group.id).includes(term);
      const links = wholeFamily
        ? group.links
        : group.links.filter(
            ({ label, slug }) =>
              searchKey(label).includes(term) || searchKey(slug).includes(term),
          );
      return { ...group, links };
    })
    .filter((group) => group.links.length > 0);
  const count = results.reduce((sum, group) => sum + group.links.length, 0);

  return (
    <div>
      <div
        role="search"
        aria-label={t("Search component guides")}
        className={styles.filters}
      >
        <Input
          ref={inputRef}
          className={styles.searchField}
          type="search"
          aria-label={t("Find a component guide")}
          placeholder={t("Find a component guide")}
          leftIcon={<Search size={16} aria-hidden="true" />}
          value={query}
          aria-controls={resultsId}
          onChange={(event) => setQuery(event.target.value)}
        />
        <label className={styles.familySelect}>
          <span className="sr-only">{t("Component family")}</span>
          <select
            value={family}
            aria-controls={resultsId}
            onChange={(event) => setFamily(event.target.value)}
          >
            <option value="">{t("All families")}</option>
            {groups.map((group) => (
              <option value={group.id} key={group.id}>
                {group.title} ({group.links.length})
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden="true" size={15} />
        </label>
        <span className={styles.total} role="status">
          {t(count === 1 ? "{count} guide" : "{count} guides", { count })}
        </span>
      </div>
      <div id={resultsId}>
        {count > 0 ? (
          <ul className={styles.directory} data-mono-accent="ui">
            {results.map((group) => (
              <li
                key={group.id}
                className={`${styles.family} ${styles.familyColor}`}
                data-family={group.id}
              >
                <div className={styles.familyIntro}>
                  <div className={styles.familyHeading}>
                    {group.icon}
                    <h3>{group.title}</h3>
                  </div>
                  <p className={styles.familyDescription}>
                    {group.description}
                  </p>
                </div>
                {group.links.some(({ slug }) => slug === group.example) && (
                  <div
                    className={`${styles.specimen} pycolors-product-preview`}
                    data-specimen={group.example}
                  >
                    {group.specimen}
                  </div>
                )}
                <ul className={styles.guideLinks}>
                  {group.links.map(({ label, slug }) => (
                    <li key={slug}>
                      <Link href={`/docs/ui/${slug}`} data-mono-product-link>
                        {label}
                        <ArrowUpRight aria-hidden="true" size={12} />
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        ) : (
          <div className={styles.empty}>
            <SearchX aria-hidden="true" size={22} />
            <p>{t("No matching guides")}</p>
            <Button
              size="sm"
              variant="outline"
              type="button"
              onClick={() => {
                setFamily("");
                setQuery("");
                inputRef.current?.focus();
              }}
            >
              {t("Reset filters")}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
