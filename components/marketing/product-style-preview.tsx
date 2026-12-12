"use client";

import {
  createContext,
  useContext,
  useId,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { DemoPaletteControls } from "@/components/marketing/demo-palette-controls";
import {
  DEFAULT_DEMO_PALETTE,
  demoPaletteState,
  demoPaletteThemeBuilderHref,
  demoPaletteTokens,
  type DemoPalette,
} from "@/lib/demo-palette";

/**
 * Product previews (Blocks, UI playground) are themed with Theme Builder
 * palettes. Each preview owns its palette: choosing one never restyles the
 * site, and the same palette can be opened in the Theme Builder.
 */
const ProductPaletteContext = createContext<{
  palette: DemoPalette;
  setPalette: (palette: DemoPalette) => void;
} | null>(null);

export function ProductStylePreview({
  initialPalette = DEFAULT_DEMO_PALETTE,
  children,
}: Readonly<{ initialPalette?: DemoPalette; children: ReactNode }>) {
  const [palette, setPalette] = useState(initialPalette);
  return (
    <ProductPaletteContext.Provider value={{ palette, setPalette }}>
      {children}
    </ProductPaletteContext.Provider>
  );
}

function usePaletteSelection() {
  const selection = useContext(ProductPaletteContext);
  if (!selection)
    throw new Error("Wrap product previews in <ProductStylePreview>.");
  return selection;
}

export function useProductPalette(): DemoPalette {
  return usePaletteSelection().palette;
}

export function paletteDeclarations(tokens: Readonly<Record<string, string>>) {
  return Object.entries(tokens)
    .map(([name, color]) => `${name}:${color};`)
    .join("");
}

/** Both modes are rendered as scoped CSS, so server and client markup match
 *  and the palette follows the color theme without a flash. */
function usePaletteScope() {
  const { palette } = usePaletteSelection();
  const scope = useId();
  const css = useMemo(() => {
    const state = demoPaletteState(palette);
    if (!state) return "";
    const { light, dark } = demoPaletteTokens(state);
    const target = `[data-product-palette-scope="${scope}"]`;
    return (
      `${target}{${paletteDeclarations(light)}--chart-1:var(--primary);color-scheme:light;}` +
      `.dark ${target}{${paletteDeclarations(dark)}color-scheme:dark;}`
    );
  }, [palette, scope]);
  return {
    css,
    attributes: {
      // The mono specimen supplies the non-palette roles (charts, status).
      "data-product-style": "mono",
      "data-product-palette":
        palette.kind === "preset" ? palette.id : palette.color,
      "data-product-palette-scope": scope,
    } as const,
  };
}

/** Attributes for an element outside the surface (a portalled dialog) that
 *  must render with the same palette. */
export function useProductPaletteSurface() {
  return usePaletteScope().attributes;
}

export function ProductStyleSurface({
  children,
  className,
}: Readonly<{ children: ReactNode; className?: string }>) {
  const { css, attributes } = usePaletteScope();
  return (
    <div {...attributes} className={className}>
      <style>{css}</style>
      {children}
    </div>
  );
}

export function ProductStyleControls() {
  const { palette, setPalette } = usePaletteSelection();
  const state = useMemo(() => demoPaletteState(palette), [palette]);
  // The link opens the light preview so server and client markup match.
  const themeBuilderHref = state
    ? demoPaletteThemeBuilderHref(state, "light")
    : null;
  return (
    <DemoPaletteControls
      value={palette}
      onChange={setPalette}
      themeBuilderHref={themeBuilderHref}
    />
  );
}
