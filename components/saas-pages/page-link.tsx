"use client";

import type { ComponentProps } from "react";
import { trackMoneyPathEvent } from "@/lib/analytics";
import { catalogSurface, type CategoryId } from "@/lib/blocks/measurement";
import { Link } from "@/lib/i18n/navigation";
import type { SaasPage } from "@/lib/saas-pages";

// The gallery and the hosted Starter demo are outside the Block identity
// list. Keep the URL, locale, scenario and palette out of the event.
export function PageLink({
  entry,
  ...props
}: ComponentProps<typeof Link> & {
  entry?: { slug: SaasPage["slug"]; category: CategoryId };
}) {
  return (
    <Link
      {...props}
      onClick={() =>
        trackMoneyPathEvent({
          event: "catalog_engagement",
          status: entry ? "entry" : "demo",
          catalogSurface: catalogSurface(window.location.pathname),
          entryId: entry?.slug ?? null,
          categoryId: entry?.category ?? null,
          access: entry ? "free" : "pro",
          packId: null,
          accessFilter: null,
          targetProduct: entry ? null : "starter-pro",
        })
      }
    />
  );
}
