"use client";

import { Analytics } from "@vercel/analytics/react";
import { useState } from "react";
import { THEME_BUILDER_PATH } from "@/components/theme-builder/theme-builder-launch";
import { ConsentGatedGtm } from "./consent-gated-gtm";

/** Demo links open in a separate document. Never initialize automatic URL
 * collection there or on the editor document restored from a shared theme. */
export function SiteAnalytics({ gtmId }: { gtmId?: string }) {
  // Keep the decision for the lifetime of the document. Scripts loaded on an
  // internal navigation would otherwise still be running after History Back.
  const [privateDocument] = useState(() => {
    if (typeof window === "undefined") return false;
    const { pathname, hash } = window.location;
    const path = pathname.replace(/^\/(en|fr)\//, "/").replace(/\/$/, "");
    return (
      path === THEME_BUILDER_PATH + "/demo" ||
      (path === THEME_BUILDER_PATH && hash.startsWith("#theme="))
    );
  });
  if (privateDocument) return null;
  return (
    <>
      <ConsentGatedGtm gtmId={gtmId} />
      <Analytics />
    </>
  );
}
