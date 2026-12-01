"use client";

import {
  RootProvider,
  type RootProviderProps,
} from "fumadocs-ui/provider/next";
import {
  SitePaletteScope,
  useDocumentPalette,
} from "@/components/site-palette-preference";

export function SiteAppearanceProvider({
  children,
  i18n,
}: Pick<RootProviderProps, "children" | "i18n">) {
  const graphite = useDocumentPalette() === "graphite";
  return (
    <RootProvider
      i18n={i18n}
      theme={{
        forcedTheme: graphite ? "dark" : undefined,
        hotKey: graphite ? false : "d",
        defaultTheme: "system",
        enableSystem: true,
        attribute: "class",
        storageKey: "theme",
        // The render-blocking head script initializes the document.
        scriptProps: { type: "text/plain" },
      }}
    >
      <SitePaletteScope />
      {children}
    </RootProvider>
  );
}
