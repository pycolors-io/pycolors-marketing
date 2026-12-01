export type SitePalette = "graphite" | "pycolors" | "monochrome";

export const DEFAULT_SITE_PALETTE = "graphite";
export const SITE_PALETTE_STORAGE_KEY = "pycolors:site-palette:v1";
// Older releases stored a separate palette for the UI Pro collection.
export const LEGACY_UI_PRO_PALETTE_STORAGE_KEY = "pycolors:ui-pro-palette:v1";

export function resolveSitePalette(
  sitePreference: string | null,
  legacyUiProPreference: string | null,
): SitePalette {
  for (const value of [sitePreference, legacyUiProPreference]) {
    if (value === "slate") return "graphite";
    if (value === "graphite" || value === "pycolors" || value === "monochrome")
      return value;
  }
  return DEFAULT_SITE_PALETTE;
}
