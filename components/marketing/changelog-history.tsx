"use client";

import { Input, NativeSelect } from "@pycolors/ui";
import { Search } from "lucide-react";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { flushSync } from "react-dom";
import styles from "./changelog-history.module.css";

type HistoryProps = Readonly<{
  entries: readonly Readonly<{
    id: string;
    products: readonly string[];
    searchText: string;
    row: ReactNode;
  }>[];
  products: readonly Readonly<{ key: string; label: string }>[];
  listClassName: string;
  labels: Readonly<{
    history: string;
    search: string;
    placeholder: string;
    product: string;
    allProducts: string;
    clear: string;
    noResults: string;
    release: string;
    releases: string;
  }>;
}>;

function searchKey(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

const subscribe = () => () => undefined;
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export function ChangelogHistory({
  entries,
  products,
  listClassName,
  labels,
}: HistoryProps) {
  const [query, setQuery] = useState("");
  const [product, setProduct] = useState("");
  const listId = useId();
  const search = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const hydrated = useSyncExternalStore(
    subscribe,
    clientSnapshot,
    serverSnapshot,
  );

  const terms = searchKey(query).split(/\s+/).filter(Boolean);
  const searchActive = terms.length > 0;
  const [searchIndex, setSearchIndex] = useState<{
    entries: HistoryProps["entries"];
    texts: Map<string, string>;
  }>();
  const indexedEntries = searchIndex?.entries;
  const attachList = useCallback(
    (element: HTMLOListElement | null) => {
      list.current = element;
      if (!element || !searchActive || indexedEntries === entries) return;
      // Closed notes already ship as HTML. Index them locally on the first search.
      const texts = new Map<string, string>();
      entries.forEach((entry, index) => {
        const details = element.children[index]?.querySelector("details");
        texts.set(
          entry.id,
          searchKey(entry.searchText + " " + (details?.textContent ?? "")),
        );
      });
      setSearchIndex({ entries, texts });
    },
    [entries, indexedEntries, searchActive],
  );
  const filtered = Boolean(product || terms.length);
  const matches = filtered
    ? entries.filter((entry) => {
        if (product && !entry.products.includes(product)) return false;
        if (!terms.length) return true;
        const text =
          (indexedEntries === entries && searchIndex?.texts.get(entry.id)) ||
          searchKey(entry.searchText);
        return terms.every((term) => text.includes(term));
      })
    : entries;
  const visible = new Set(matches.map((entry) => entry.id));
  const last = matches.at(-1)?.id;

  function clearSearch() {
    setQuery("");
    setProduct("");
  }

  useEffect(() => {
    if (!filtered) return;

    function revealRelease(hash: string) {
      // Release slugs are canonical ASCII identifiers produced by releaseId.
      const target = document.getElementById(hash.slice(1));
      if (
        !target ||
        !list.current?.contains(target) ||
        !target.closest("li[hidden]")
      )
        return;
      // The target must be visible before the browser performs its fragment jump.
      flushSync(clearSearch);
      return target;
    }

    function onClick(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.shiftKey
      )
        return;
      const link =
        event.target instanceof Element
          ? event.target.closest<HTMLAnchorElement>("a[href]")
          : null;
      if (
        !link ||
        link.hasAttribute("download") ||
        (link.target && link.target !== "_self") ||
        !link.hash ||
        link.origin !== location.origin ||
        link.pathname !== location.pathname ||
        link.search !== location.search
      )
        return;
      revealRelease(link.hash);
    }

    function onHashChange() {
      const target = revealRelease(window.location.hash);
      if (target) {
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: "start" });
      }
    }

    document.addEventListener("click", onClick);
    window.addEventListener("hashchange", onHashChange);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, [filtered]);

  return (
    <div data-changelog-history="" className={styles.history}>
      <fieldset disabled={!hydrated} className={styles.filters}>
        <legend className="sr-only">{labels.history}</legend>
        <Input
          ref={search}
          type="search"
          label={labels.search}
          placeholder={labels.placeholder}
          leftIcon={<Search size={16} aria-hidden="true" />}
          value={query}
          aria-controls={listId}
          onChange={(event) => setQuery(event.target.value)}
        />
        <div className={styles.product}>
          <label htmlFor={`${listId}-product`}>{labels.product}</label>
          <NativeSelect
            id={`${listId}-product`}
            value={product}
            aria-controls={listId}
            onChange={(event) => setProduct(event.target.value)}
          >
            <option value="">{labels.allProducts}</option>
            {products.map((item) => (
              <option key={item.key} value={item.key}>
                {item.label}
              </option>
            ))}
          </NativeSelect>
        </div>
      </fieldset>
      <div className={styles.feedback}>
        <p role="status" aria-atomic="true">
          {filtered && <>{matches.length} / </>}
          {entries.length}{" "}
          {entries.length === 1 ? labels.release : labels.releases}
        </p>
        {filtered && (
          <button
            type="button"
            onClick={() => {
              clearSearch();
              search.current?.focus();
            }}
          >
            {labels.clear}
          </button>
        )}
      </div>
      {!matches.length && <p className={styles.empty}>{labels.noResults}</p>}
      <ol
        ref={attachList}
        id={listId}
        className={listClassName}
        aria-label={labels.history}
      >
        {entries.map((entry) => (
          <li
            key={entry.id}
            hidden={!visible.has(entry.id)}
            data-history-end={entry.id === last ? "" : undefined}
          >
            {entry.row}
          </li>
        ))}
      </ol>
    </div>
  );
}
