"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import {
  DEFAULT_SITE_PALETTE,
  LEGACY_UI_PRO_PALETTE_STORAGE_KEY,
  resolveSitePalette,
  SITE_PALETTE_STORAGE_KEY,
  type SitePalette,
} from "@/lib/site-palette";

const changeEvent = "pycolors:site-palette-change";
const options = [
  { value: "graphite", label: "Graphite" },
  { value: "pycolors", label: "PyColors" },
  { value: "monochrome", label: "Monochrome" },
] as const;

// A failed write still applies throughout this document's client navigations.
let unsaved: SitePalette | null = null;

function readPreference(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function applyPalette(palette: SitePalette) {
  if (document.documentElement.dataset.sitePalette === palette) return;
  document.documentElement.dataset.sitePalette = palette;
  window.dispatchEvent(new Event(changeEvent));
}

function syncFromStorage() {
  applyPalette(
    unsaved ??
      resolveSitePalette(
        readPreference(SITE_PALETTE_STORAGE_KEY),
        readPreference(LEGACY_UI_PRO_PALETTE_STORAGE_KEY),
      ),
  );
}

function subscribe(onChange: () => void) {
  window.addEventListener(changeEvent, onChange);
  return () => window.removeEventListener(changeEvent, onChange);
}

function getPalette() {
  return document.documentElement.dataset.sitePalette ?? DEFAULT_SITE_PALETTE;
}

const getServerPalette = () => null;

// The head script resolves stored preferences before hydration. The provider
// must use that value on its first client render to preserve the painted theme.
function getBootstrapPalette() {
  return typeof document === "undefined" ? DEFAULT_SITE_PALETTE : getPalette();
}

export function useDocumentPalette() {
  return useSyncExternalStore(subscribe, getPalette, getBootstrapPalette);
}

export function SitePaletteScope() {
  useLayoutEffect(() => {
    syncFromStorage();
    function onStorage({ key, storageArea }: StorageEvent) {
      if (
        key !== null &&
        key !== SITE_PALETTE_STORAGE_KEY &&
        key !== LEGACY_UI_PRO_PALETTE_STORAGE_KEY
      )
        return;
      if (storageArea && storageArea !== window.localStorage) return;
      if (key === null || key === SITE_PALETTE_STORAGE_KEY) unsaved = null;
      syncFromStorage();
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  return null;
}

function select(value: string) {
  const option = options.find((item) => item.value === value);
  if (!option) return;
  try {
    window.localStorage.setItem(SITE_PALETTE_STORAGE_KEY, option.value);
    unsaved = null;
  } catch {
    unsaved = option.value;
  }
  applyPalette(option.value);
}

export function useSitePalette() {
  const palette = useSyncExternalStore(subscribe, getPalette, getServerPalette);
  return { palette, options, select };
}
