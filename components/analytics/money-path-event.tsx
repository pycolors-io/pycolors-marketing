"use client";

import * as React from "react";

import { trackMoneyPathEvent } from "@/lib/analytics";

type MoneyPathPageEventProps = {
  readonly event:
    | "checkout_cancel_viewed"
    | "checkout_success_viewed"
    | "claim_page_viewed"
    | "recovery_page_viewed";
  readonly productSlug?: string | null;
  readonly productName?: string | null;
  readonly page: string;
  readonly status?: string | null;
};

export function MoneyPathPageEvent({
  event,
  productSlug,
  productName,
  page,
  status,
}: MoneyPathPageEventProps) {
  const lastView = React.useRef<string | null>(null);

  React.useEffect(() => {
    const view =
      event === "recovery_page_viewed"
        ? { event, page, status }
        : { event, productSlug, productName, page, status };
    const key = JSON.stringify(view);
    if (lastView.current === key) return;
    // Remember even a denied view before React can replay this effect.
    lastView.current = key;
    trackMoneyPathEvent(view);
  }, [event, page, productName, productSlug, status]);

  return null;
}
