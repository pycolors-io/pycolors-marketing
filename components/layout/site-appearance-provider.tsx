"use client";

import {
  RootProvider,
  type RootProviderProps,
} from "fumadocs-ui/provider/next";
import { lazy, useEffect } from "react";
import { usePathname } from "next/navigation";
import {
  getSiteStyle,
  useSiteStyle,
  watchStoredSiteStyle,
} from "@/lib/use-site-style";

const DocsSearchDialog = lazy(
  () => import("@/components/docs/docs-search-dialog"),
);

export function SiteAppearanceProvider({
  children,
  i18n,
  standalonePreviewPattern,
}: Pick<RootProviderProps, "children" | "i18n"> & {
  standalonePreviewPattern?: string;
}) {
  // The head script already chose the edition. Give next-themes the same
  // snapshot on its first client render so it cannot briefly apply saved dark.
  const siteStyle = useSiteStyle(getSiteStyle);
  const pathname = usePathname();
  const fixed =
    siteStyle === "signature" &&
    !(
      standalonePreviewPattern &&
      new RegExp(standalonePreviewPattern).test(pathname ?? "")
    );
  useEffect(watchStoredSiteStyle, []);
  return (
    <RootProvider
      i18n={i18n}
      search={{ SearchDialog: DocsSearchDialog }}
      theme={{
        defaultTheme: "system",
        forcedTheme: fixed ? "light" : undefined,
        hotKey: fixed ? false : "d",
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
