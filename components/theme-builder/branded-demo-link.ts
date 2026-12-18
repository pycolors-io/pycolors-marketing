import {
  demoPaletteDraft,
  demoPaletteFromSearch,
  demoPaletteState,
} from "@/lib/demo-palette";
import { THEME_BUILDER_PATH } from "./theme-builder-launch";
import {
  createThemeBuilderState,
  restoreThemeBuilderState,
  type ThemeBuilderState,
} from "./theme-builder-state";
import { findThemePreset } from "./theme-presets";
import { readThemeShareLink } from "./theme-share-link";
import {
  DEFAULT_THEME_FONT,
  THEME_FONTS,
  type ThemeFont,
} from "./theme-typography";

export const BRANDED_DEMO_PATH = `${THEME_BUILDER_PATH}/demo`;
const MAX_DEMO_LENGTH = 256;

export type DemoView = "table" | "projects" | "marketing";
export type BrandedDemo = Readonly<{
  state: ThemeBuilderState;
  font: ThemeFont;
  view: DemoView;
}>;

export function defaultBrandedDemo(): BrandedDemo {
  return {
    state: createThemeBuilderState(),
    font: DEFAULT_THEME_FONT,
    view: "table",
  };
}

/** The fragment contains only the inputs needed to reproduce the preview. */
export function brandedDemoHref({
  state,
  font,
  view,
}: BrandedDemo): string | null {
  if (state.generationError || Object.keys(state.fieldErrors).length > 0)
    return null;

  const params = new URLSearchParams({ demo: "1" });
  const preset = state.presetId && findThemePreset(state.presetId);
  const { brandColor, neutralColor, lightBackgroundColor } =
    state.generatedTheme.input;
  if (preset) {
    params.set("palette", preset.value);
  } else {
    params.set("brand", brandColor.slice(1));
    if (neutralColor) params.set("neutral", neutralColor.slice(1));
  }
  // An absent override keeps the preset background. "auto" explicitly clears it.
  if (lightBackgroundColor !== (preset?.draft.lightBackgroundColor ?? null)) {
    params.set("background", lightBackgroundColor?.slice(1) ?? "auto");
  }
  params.set("font", font.id);
  params.set("mode", state.previewMode);
  params.set("view", view);
  return `${BRANDED_DEMO_PATH}#${params}`;
}

/** Invalid or ambiguous input returns null so the UI can offer a safe reset. */
export function readBrandedDemoLink(
  hash: string,
  search: string,
): BrandedDemo | null {
  if (!hash && !search) return defaultBrandedDemo();
  if (hash && search) return null;

  // Existing editor links have their own length limit and may contain private names.
  const legacy = readThemeShareLink(hash);
  if (legacy) {
    if (!legacy.ok) return null;
    const { state, font } = legacy.value;
    const restored = restoreThemeBuilderState(
      demoPaletteDraft(state),
      state.previewMode,
      state.presetId,
    );
    return restored.ok ? { state: restored.state, font, view: "table" } : null;
  }

  if (hash.length + search.length > MAX_DEMO_LENGTH) return null;
  if (search) {
    const params = new URLSearchParams(search);
    if (params.size !== 1) return null;
    const palette = demoPaletteFromSearch(
      params.get("palette"),
      params.get("brand"),
    );
    const state = palette && demoPaletteState(palette);
    return state ? { state, font: DEFAULT_THEME_FONT, view: "table" } : null;
  }

  if (!hash.startsWith("#demo=1&")) return null;
  const params = new URLSearchParams(hash.slice(1));
  const mode = params.get("mode");
  const view = params.get("view");
  const font = THEME_FONTS.find((item) => item.id === params.get("font"));
  if (
    !font ||
    (mode !== "light" && mode !== "dark") ||
    (view !== "table" && view !== "projects" && view !== "marketing")
  )
    return null;

  const preset = findThemePreset(params.get("palette") ?? "");
  const background = params.get("background");
  const restored = restoreThemeBuilderState(
    {
      name: preset?.draft.name ?? "Brand",
      brandColor: preset?.draft.brandColor ?? `#${params.get("brand") ?? ""}`,
      neutralColor:
        preset?.draft.neutralColor ??
        (params.has("neutral") ? `#${params.get("neutral")}` : ""),
      lightBackgroundColor:
        background === null
          ? (preset?.draft.lightBackgroundColor ?? "")
          : background === "auto"
            ? ""
            : `#${background}`,
    },
    mode,
    preset?.value ?? null,
  );
  if (!restored.ok) return null;
  const demo: BrandedDemo = { state: restored.state, font, view };
  // Reject duplicates, extra parameters, mixed palette/brand inputs and malformed escapes.
  return brandedDemoHref(demo) === BRANDED_DEMO_PATH + hash ? demo : null;
}
