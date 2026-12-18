"use client";

import { useEffect } from "react";
import { isCatalogControlAvailable } from "./catalog-control";
import { hasAnalyticsConsent, trackMoneyPathEvent } from "@/lib/analytics";
import {
  catalogActions as actions,
  catalogFilters as filters,
  catalogProducts as products,
} from "@/lib/analytics-contract";
import {
  catalogSurface,
  type CatalogIdentity,
  isCategoryId,
  isEntryId,
} from "@/lib/blocks/measurement";

// Overlapping catalogue projections can observe the same native click.
const measuredClicks = new WeakSet<MouseEvent>();

export function CatalogMeasurement({
  entries,
}: {
  entries: readonly CatalogIdentity[];
}) {
  useEffect(() => {
    const categories = new Set(entries.map((entry) => entry.category));
    const byId = new Map(entries.map((entry) => [entry.id, entry]));
    function track(event: MouseEvent) {
      const node =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>(
              "a[data-catalog-action],button[data-catalog-action]",
            )
          : null;
      if (
        !node ||
        measuredClicks.has(event) ||
        !isCatalogControlAvailable(node) ||
        !hasAnalyticsConsent() ||
        node.getAttribute("aria-selected") === "true"
      )
        return;
      if (
        node instanceof HTMLAnchorElement &&
        node.origin !== window.location.origin
      )
        return;
      const action = actions.find(
        (item) => item === node.dataset.catalogAction,
      );
      if (!action) return;
      const id =
        node.closest<HTMLElement>("[data-catalog-id]")?.dataset.catalogId;
      const entry = id ? byId.get(id) : undefined;
      if (id && !entry) return;
      const entryId = entry?.id ?? null;
      if (entryId !== null && !isEntryId(entryId)) return;
      const category = entry?.category ?? node.dataset.catalogCategory;
      if (
        category !== undefined &&
        (!isCategoryId(category) || !categories.has(category))
      )
        return;
      const filter = filters.find(
        (item) => item === node.dataset.catalogFilter,
      );
      const product = products.find(
        (item) => item === node.dataset.catalogProduct,
      );
      if (
        (action === "category" && !category) ||
        (action === "filter" && !filter) ||
        (action === "product" && !product)
      )
        return;
      const pack = entry
        ? entry.pack
        : node.closest('[data-catalog-pack="projects"]')
          ? "projects"
          : null;
      measuredClicks.add(event);
      trackMoneyPathEvent({
        event: "catalog_engagement",
        status: action,
        catalogSurface: catalogSurface(window.location.pathname),
        entryId,
        categoryId: category ?? null,
        access: entry?.access ?? null,
        packId: pack,
        accessFilter: filter ?? null,
        targetProduct: product ?? null,
      });
    }
    document.addEventListener("click", track, true);
    return () => document.removeEventListener("click", track, true);
  }, [entries]);
  return null;
}
