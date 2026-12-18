"use client";

import { useEffect } from "react";
import { publicDocsPath, trackMoneyPathEvent } from "@/lib/analytics";
import { docsDestinations, isAllowed } from "@/lib/analytics-contract";
import { localizedHref, type SiteLocale } from "@/lib/i18n/routing";

const measuredClicks = new WeakSet<MouseEvent>();

export function DocsCommercialLinks({
  page,
  locale,
}: {
  page: string;
  locale: SiteLocale;
}) {
  useEffect(() => {
    const pagePath = publicDocsPath(page);
    if (!pagePath) return;
    const source = localizedHref(pagePath, locale);
    function trackClick(event: MouseEvent) {
      const link =
        event.target instanceof Element
          ? event.target.closest("a[href]")
          : null;
      if (
        !(link instanceof HTMLAnchorElement) ||
        measuredClicks.has(event) ||
        // Marked links belong to the catalogue, regardless of listener order.
        link.matches('[data-catalog-action], [aria-disabled="true"]') ||
        link.origin !== window.location.origin
      )
        return;
      const destination = link.pathname.replace(/\/$/, "");
      if (isAllowed(docsDestinations[locale], destination)) {
        measuredClicks.add(event);
        trackMoneyPathEvent({
          event: "docs_commercial_link_clicked",
          page: source,
          destination,
        });
      }
    }

    document.addEventListener("click", trackClick, true);
    return () => document.removeEventListener("click", trackClick, true);
  }, [locale, page]);

  return null;
}
