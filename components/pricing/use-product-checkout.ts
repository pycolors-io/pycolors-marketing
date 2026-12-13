"use client";

import * as React from "react";
import { usePathname } from "next/navigation";

import { createCheckoutSession } from "@/lib/api/client";
import { navigateToCheckout } from "@/lib/api/checkout-navigation";
import { type CheckoutAction, publicProduct } from "@/lib/analytics-contract";
import { trackMoneyPathEvent } from "@/lib/analytics";

export function useProductCheckout(input: {
  productSlug: string;
  productName: string | null;
  email?: string;
  upgradeToken?: string;
  locale?: "en" | "fr";
}) {
  const pathname = usePathname();
  const key = JSON.stringify([
    pathname,
    input.productSlug,
    input.email,
    input.upgradeToken,
    input.locale,
  ]);
  const active = React.useRef<{
    key: string;
    controller: AbortController;
  } | null>(null);
  const [state, setState] = React.useState<{
    key: string;
    status: "idle" | "pending" | "failed";
  }>({ key, status: "idle" });
  // Reset on identity changes, including A → B → A on a persistent component.
  if (state.key !== key) setState({ key, status: "idle" });

  React.useLayoutEffect(() => {
    const abandon = () => {
      active.current?.controller.abort();
      active.current = null;
    };
    const onPageHide = () => {
      abandon();
      setState({ key, status: "idle" });
    };
    window.addEventListener("pagehide", onPageHide);
    return () => {
      abandon();
      window.removeEventListener("pagehide", onPageHide);
    };
  }, [key]);

  async function handleBuy() {
    // Synchronous guard: also covers activations before React commits disabled.
    if (active.current?.key === key) return;
    active.current?.controller.abort();
    const attempt = { key, controller: new AbortController() };
    active.current = attempt;
    setState({ key, status: "pending" });

    function track(action: CheckoutAction) {
      try {
        trackMoneyPathEvent({
          ...action,
          ...publicProduct(input.productSlug, input.productName),
          page: globalThis.location.pathname,
        });
      } catch {
        // Optional telemetry must never control purchase or recovery.
      }
    }

    track({ event: "buy_clicked" });
    try {
      const url = await createCheckoutSession(
        {
          productSlug: input.productSlug,
          email: input.email,
          ...(input.upgradeToken ? { upgradeToken: input.upgradeToken } : {}),
          ...(input.locale ? { locale: input.locale } : {}),
        },
        { signal: attempt.controller.signal },
      );
      if (active.current !== attempt || attempt.controller.signal.aborted)
        return;
      track({ event: "checkout_redirect_started" });
      navigateToCheckout(url);
    } catch {
      if (active.current !== attempt) return;
      active.current = null;
      setState({ key, status: "failed" });
      track({ event: "checkout_redirect_failed", status: "error" });
    }
  }

  return {
    handleBuy,
    isLoading: state?.key === key && state.status === "pending",
    hasError: state?.key === key && state.status === "failed",
  };
}
