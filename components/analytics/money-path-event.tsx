"use client";

import * as React from "react";

import { trackMoneyPathEvent } from "@/lib/analytics";
import type { PageView } from "@/lib/analytics-contract";

export function MoneyPathPageEvent(view: PageView) {
  const lastView = React.useRef<string | null>(null);

  React.useEffect(() => {
    const key =
      view.event === "checkout_success_viewed" ||
      view.event === "claim_page_viewed"
        ? JSON.stringify([
            view.event,
            view.status,
            view.productSlug,
            view.productName,
          ])
        : view.event;
    if (lastView.current === key) return;
    // Remember even a denied view before React can replay this effect.
    lastView.current = key;
    trackMoneyPathEvent(view);
  }, [view]);

  return null;
}
