import { SEMANTIC_ROLES } from "@pycolors/color-engine";
import {
  APPEARANCE_PALETTES,
  type AppearancePalette,
} from "@/lib/appearance-contract";
import {
  restoreThemeBuilderState,
  THEME_BUILDER_DEFAULTS,
  type ThemeBuilderDraft,
  type ThemeBuilderState,
} from "@/components/theme-builder/theme-builder-state";
import { createThemePreviewVariables } from "@/components/theme-builder/theme-preview-variables";
import { createThemeConfigurationFile } from "@/components/theme-builder/theme-configuration";
import { createThemeShareLink } from "@/components/theme-builder/theme-share-link";
import {
  DEFAULT_THEME_FONT,
  type ThemeFont,
} from "@/components/theme-builder/theme-typography";
import { findThemePreset } from "@/components/theme-builder/theme-presets";
import { THEME_BUILDER_PATH } from "@/components/theme-builder/theme-builder-launch";

/**
 * Product demos (UI Pro, Blocks, UI playground) are themed with the same
 * reviewed palettes as the Theme Builder and Starter Pro, or with a palette
 * generated from the visitor's brand color. What a demo shows is exactly what
 * the Theme Builder exports.
 */
export const DEMO_PALETTE_IDS = [
  "monochrome",
  "pycolors",
  "indigo-ledger",
  "emerald-console",
  "coral-signal",
  "arctic-cyan",
] as const satisfies readonly AppearancePalette[];

export type DemoPalette =
  | Readonly<{ kind: "preset"; id: AppearancePalette }>
  | Readonly<{ kind: "brand"; color: string }>;

export const DEFAULT_DEMO_PALETTE: DemoPalette = {
  kind: "preset",
  id: "monochrome",
};

/** Default brand color offered when a visitor switches to their own color. */
export const DEFAULT_DEMO_BRAND_COLOR = "#2563eb";

/** CSS custom properties for both modes, keyed like `--background`. */
export type DemoPaletteTokens = Readonly<{
  light: Readonly<Record<string, string>>;
  dark: Readonly<Record<string, string>>;
}>;

export const DEMO_TOKEN_NAMES: readonly string[] = SEMANTIC_ROLES.map(
  (role) => `--${role}`,
);

const HEX_COLOR = /^#[0-9a-f]{6}$/u;

export function demoPaletteLabel(palette: DemoPalette): string {
  if (palette.kind === "brand") return palette.color;
  return (
    APPEARANCE_PALETTES.find((item) => item.value === palette.id)?.label ??
    palette.id
  );
}

export function demoPaletteSwatches(id: AppearancePalette): readonly string[] {
  return APPEARANCE_PALETTES.find((item) => item.value === id)?.swatches ?? [];
}

/** Builds the Theme Builder state for a palette; null for an invalid color. */
export function demoPaletteState(
  palette: DemoPalette,
): ThemeBuilderState | null {
  if (palette.kind === "preset") {
    const preset = APPEARANCE_PALETTES.find(
      (item) => item.value === palette.id,
    );
    if (!preset) return null;
    const restored = restoreThemeBuilderState(
      preset.draft,
      "light",
      preset.value,
    );
    return restored.ok ? restored.state : null;
  }
  const color = palette.color.toLowerCase();
  if (!HEX_COLOR.test(color)) return null;
  const restored = restoreThemeBuilderState(
    { ...THEME_BUILDER_DEFAULTS, brandColor: color, name: "Brand" },
    "light",
    null,
  );
  return restored.ok ? restored.state : null;
}

export function demoPaletteTokens(state: ThemeBuilderState): DemoPaletteTokens {
  return {
    light: createThemePreviewVariables(state.generatedTheme.modes.light),
    dark: createThemePreviewVariables(state.generatedTheme.modes.dark),
  };
}

/** Only normalized colors and a public name may leave the editor via a demo. */
export function demoPaletteDraft(state: ThemeBuilderState): ThemeBuilderDraft {
  const { brandColor, neutralColor, lightBackgroundColor } =
    state.generatedTheme.input;
  const preset = state.presetId && findThemePreset(state.presetId);
  return {
    name: preset?.draft.name ?? "Brand",
    brandColor,
    neutralColor: neutralColor ?? "",
    lightBackgroundColor: lightBackgroundColor ?? "",
  };
}

/** Opens the same theme in the Theme Builder, ready to adjust and export.
 *  The link is relative so server and client render the same markup. */
export function demoPaletteThemeBuilderHref(
  state: ThemeBuilderState,
  mode: "light" | "dark",
  font: ThemeFont = DEFAULT_THEME_FONT,
): string | null {
  try {
    const file = createThemeConfigurationFile(
      { ...state, draft: demoPaletteDraft(state), previewMode: mode },
      font,
    );
    const base = "https://pycolors.invalid";
    const link = createThemeShareLink(base + THEME_BUILDER_PATH, file.content);
    return link ? link.slice(base.length) : null;
  } catch {
    return null;
  }
}

/** Accepts only known token names and six-digit hex colors. */
export function parseDemoPaletteTokens(
  value: unknown,
): DemoPaletteTokens | null {
  if (typeof value !== "object" || value === null) return null;
  const record = value as Record<string, unknown>;
  const modes: Record<string, Record<string, string>> = {};
  for (const mode of ["light", "dark"] as const) {
    const tokens = record[mode];
    if (typeof tokens !== "object" || tokens === null) return null;
    const entries = Object.entries(tokens as Record<string, unknown>);
    if (
      entries.length === 0 ||
      entries.some(
        ([name, color]) =>
          !DEMO_TOKEN_NAMES.includes(name) ||
          typeof color !== "string" ||
          !HEX_COLOR.test(color),
      )
    )
      return null;
    modes[mode] = Object.fromEntries(entries) as Record<string, string>;
  }
  return { light: modes.light!, dark: modes.dark! };
}

/** Reads `?palette=<id>` or `?brand=<hex>` from a preview link. */
export function demoPaletteFromSearch(
  palette: unknown,
  brand: unknown,
): DemoPalette | undefined {
  if (
    typeof palette === "string" &&
    APPEARANCE_PALETTES.some((item) => item.value === palette)
  )
    return { kind: "preset", id: palette as AppearancePalette };
  if (typeof brand === "string" && HEX_COLOR.test(brand.toLowerCase()))
    return { kind: "brand", color: brand.toLowerCase() };
  return undefined;
}

/** Search parameters that reopen the same palette in a standalone preview. */
export function demoPaletteSearch(palette: DemoPalette): string {
  return palette.kind === "preset"
    ? `palette=${palette.id}`
    : `brand=${encodeURIComponent(palette.color)}`;
}
