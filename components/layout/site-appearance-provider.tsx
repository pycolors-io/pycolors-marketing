"use client";

import {
  RootProvider,
  type RootProviderProps,
} from "fumadocs-ui/provider/next";
import { lazy, useEffect } from "react";
import { watchStoredSiteStyle } from "@/lib/use-site-style";

const DocsSearchDialog = lazy(
  () => import("@/components/docs/docs-search-dialog"),
);

export function SiteAppearanceProvider({
  children,
  i18n,
}: Pick<RootProviderProps, "children" | "i18n">) {
  useEffect(watchStoredSiteStyle, []);
  return (
    <RootProvider
      i18n={i18n}
      search={{ SearchDialog: DocsSearchDialog }}
      theme={{
        defaultTheme: "system",
        hotKey: "d",
        enableSystem: true,
        attribute: "class",
        storageKey: "theme",
        // The render-blocking head script initializes the document.
        scriptProps: { type: "text/plain" },
      }}
    >
      {children}
    </RootProvider>
  );
}
