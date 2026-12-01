"use client";

import { useCopy } from "@/lib/i18n/use-copy";
import { useSitePalette } from "./site-palette-preference";
import styles from "./footer.module.css";

export function FooterPalette() {
  const tSite = useCopy();

  const { palette, options, select } = useSitePalette();

  return (
    <div
      role="group"
      aria-label={tSite("Site palette")}
      className={styles.palette}
    >
      {options.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          aria-label={tSite(label)}
          title={tSite(label)}
          aria-pressed={palette === value}
          disabled={palette === null}
          onClick={() => select(value)}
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
