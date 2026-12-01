"use client";

import { useCopy } from "@/lib/i18n/use-copy";
import { useSyncExternalStore } from "react";
import {
  resolveSitePalette,
  SITE_PALETTE_STORAGE_KEY,
  type SitePalette,
} from "@/lib/site-palette";
import styles from "./footer.module.css";

const PALETTE_CHANGE_EVENT = "pycolors:site-palette-change";
export const PALETTE_OPTIONS = [
  { value: "pycolors", label: "PyColors" },
  { value: "monochrome", label: "Monochrome" },
] as const;

function getPalette() {
  return resolveSitePalette(
    document.documentElement.getAttribute("data-site-palette"),
  );
}

function getServerPalette() {
  return null;
}

function subscribe(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key !== null && event.key !== SITE_PALETTE_STORAGE_KEY) return;
    document.documentElement.dataset.sitePalette = resolveSitePalette(
      event.newValue,
    );
    onChange();
  }

  window.addEventListener(PALETTE_CHANGE_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(PALETTE_CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function setSitePalette(palette: SitePalette) {
  document.documentElement.dataset.sitePalette = palette;
  try {
    window.localStorage.setItem(SITE_PALETTE_STORAGE_KEY, palette);
  } catch {
    // The current page can still switch when browser storage is unavailable.
  }
  window.dispatchEvent(new Event(PALETTE_CHANGE_EVENT));
}

export function useSitePalette() {
  return useSyncExternalStore(subscribe, getPalette, getServerPalette);
}

export function FooterPalette() {
  const tSite = useCopy();

  const palette = useSitePalette();

  return (
    <div
      role="group"
      aria-label={tSite("Site palette")}
      className={styles.palette}
    >
      {PALETTE_OPTIONS.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          aria-label={tSite(label)}
          title={tSite(label)}
          aria-pressed={palette === value}
          disabled={palette === null}
          onClick={() => setSitePalette(value)}
        >
          <span
            aria-hidden="true"
            data-palette-swatch={value}
            className={styles.paletteSwatch}
          />
          <span className={styles.paletteLabel}>{tSite(label)}</span>
        </button>
      ))}
    </div>
  );
}
