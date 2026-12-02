"use client";

import {
  RootProvider,
  type RootProviderProps,
} from "fumadocs-ui/provider/next";

export function SiteAppearanceProvider({
  children,
  i18n,
}: Pick<RootProviderProps, "children" | "i18n">) {
  return (
    <RootProvider
      i18n={i18n}
      theme={{
        defaultTheme: "system",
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
