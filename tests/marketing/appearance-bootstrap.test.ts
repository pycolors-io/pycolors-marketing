// @vitest-environment node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { runInNewContext } from "node:vm";
import { describe, expect, it, vi } from "vitest";
import { DEFAULT_SITE_STYLE } from "@/lib/marketing-styles";
import { standalonePreviewPattern } from "@/lib/blocks/catalog";
import {
  PRODUCT_STYLE_NAMES,
  SITE_STYLE_STORAGE_KEY,
} from "@/lib/product-style";

const script = readFileSync(
  resolve(import.meta.dirname, "../../public/site-appearance.js"),
  "utf8",
);

function bootstrap(
  saved: string | null,
  systemDark: boolean,
  {
    storageBlocked = false,
    legacyPalette = "monochrome",
    marketingStyle = "",
    siteStyle = "",
    scriptSettings = true,
    pathname = "/",
  } = {},
) {
  const values = new Map([
    ["pycolors:site-palette:v1", legacyPalette],
    ["pycolors:ui-pro-palette:v1", "slate"],
    ["pycolors:marketing-style:v1", marketingStyle],
    [SITE_STYLE_STORAGE_KEY, siteStyle],
  ]);
  if (saved !== null) values.set("theme", saved);
  const getItem = vi.fn((key: string) => {
    if (storageBlocked) throw new Error("Storage blocked");
    return values.get(key) ?? null;
  });
  const classes = new Set(["light", "font-geist"]);
  const root = {
    dataset: {
      sitePalette: "graphite",
      marketingStyle: DEFAULT_SITE_STYLE,
      siteStyle: DEFAULT_SITE_STYLE,
    },
    style: { colorScheme: "" },
    classList: {
      remove: (...values: string[]) =>
        values.forEach((value) => classes.delete(value)),
      add: (value: string) => classes.add(value),
    },
  };
  runInNewContext(script, {
    document: {
      documentElement: root,
      currentScript: scriptSettings
        ? {
            dataset: {
              storageKey: SITE_STYLE_STORAGE_KEY,
              styles: Object.keys(PRODUCT_STYLE_NAMES).join(" "),
              standalonePreviewPath: standalonePreviewPattern,
            },
          }
        : null,
    },
    matchMedia: () => ({ matches: systemDark }),
    location: { pathname },
    localStorage: { getItem },
  });
  return { root, classes, getItem };
}

describe("appearance before hydration", () => {
  it.each([
    ["light", true, "light"],
    ["dark", false, "dark"],
    ["system", true, "dark"],
    ["system", false, "light"],
    [null, true, "dark"],
    [null, false, "light"],
  ] as const)(
    "resolves %s with system dark=%s",
    (saved, systemDark, expected) => {
      const { root, classes } = bootstrap(saved, systemDark);
      expect(root.style.colorScheme).toBe(expected);
      expect(classes).toEqual(new Set(["font-geist", expected]));
      expect(root.dataset.sitePalette).toBe("graphite");
    },
  );

  it.each(["monochrome", "pycolors", "slate"])(
    "ignores the former %s site palette and scoped UI Pro preference",
    (legacyPalette) => {
      const { root, getItem } = bootstrap("light", true, { legacyPalette });
      expect(getItem.mock.calls).toEqual([["theme"], [SITE_STYLE_STORAGE_KEY]]);
      expect(root.dataset.sitePalette).toBe("graphite");
      expect(root.style.colorScheme).toBe("light");
    },
  );

  it.each(Object.keys(PRODUCT_STYLE_NAMES))(
    "sets the saved %s palette, layout and effective mode before hydration",
    (siteStyle) => {
      const { root, classes } = bootstrap("dark", false, { siteStyle });
      expect(root.dataset.siteStyle).toBe(siteStyle);
      expect(root.dataset.marketingStyle).toBe(siteStyle);
      expect(classes).toContain(siteStyle === "signature" ? "light" : "dark");
    },
  );
  it.each([
    ["/fr/docs/ui", "light"],
    ["/fr/url-inconnue", "light"],
    ["/blocks", "light"],
    ["/fr/blocks/account/unknown/preview", "light"],
    ["/fr/blocks/account/onboarding-checklist/preview", "dark"],
    ["/blocks/account/onboarding-checklist/preview/", "dark"],
  ] as const)(
    "resolves Signature on %s with a dark system",
    (pathname, expected) => {
      const { root, classes } = bootstrap("system", true, {
        siteStyle: "signature",
        pathname,
      });
      expect(root.style.colorScheme).toBe(expected);
      expect(classes).toEqual(new Set(["font-geist", expected]));
    },
  );
  it.each([
    { siteStyle: "unknown" },
    { siteStyle: "azur", storageBlocked: true },
    { siteStyle: "horizon", scriptSettings: false },
  ])("retains the document fallback for %o", (options) => {
    const { dataset } = bootstrap("system", false, options).root;
    expect(dataset.siteStyle).toBe("mono");
    expect(dataset.marketingStyle).toBe(dataset.siteStyle);
  });

  it.each(["studio", "signature", "horizon", "azur", "mono", "", "slate"])(
    "keeps the Monochrome identity with the old preference %s",
    (marketingStyle) => {
      const { root } = bootstrap("dark", false, { marketingStyle });
      expect(root.dataset.marketingStyle).toBe("mono");
      expect(root.dataset.sitePalette).toBe("graphite");
      expect(root.style.colorScheme).toBe("dark");
    },
  );

  it.each([
    [false, "light"],
    [true, "dark"],
  ] as const)(
    "uses the OS preference (dark=%s) when storage is blocked",
    (systemDark, expected) => {
      const { root, classes } = bootstrap("light", systemDark, {
        storageBlocked: true,
        marketingStyle: "studio",
      });
      expect(root.style.colorScheme).toBe(expected);
      expect(classes).toEqual(new Set(["font-geist", expected]));
      expect(root.dataset.sitePalette).toBe("graphite");
      expect(root.dataset.marketingStyle).toBe("mono");
    },
  );
});
