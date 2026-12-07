"use client";

import { ArrowUpRight, ChevronDown } from "lucide-react";
import { useId } from "react";
import { useCopy } from "@/lib/i18n/use-copy";
import {
  DEFAULT_DEMO_BRAND_COLOR,
  DEMO_PALETTE_IDS,
  demoPaletteLabel,
  type DemoPalette,
} from "@/lib/demo-palette";
import styles from "./demo-palette-controls.module.css";

const BRAND_OPTION = "brand";

/** Palette choice for a product demo: Theme Builder palettes or a brand color. */
export function DemoPaletteControls({
  value,
  onChange,
  themeBuilderHref,
}: Readonly<{
  value: DemoPalette;
  onChange: (palette: DemoPalette) => void;
  themeBuilderHref?: string | null;
}>) {
  const t = useCopy();
  const colorId = useId();
  const selected = value.kind === "brand" ? BRAND_OPTION : value.id;

  return (
    <div className={styles.controls}>
      <label className={styles.field}>
        {t("Color palette")}
        <span className={styles.select}>
          <select
            value={selected}
            onChange={(event) => {
              const next = event.target.value;
              onChange(
                next === BRAND_OPTION
                  ? { kind: "brand", color: DEFAULT_DEMO_BRAND_COLOR }
                  : {
                      kind: "preset",
                      id: next as (typeof DEMO_PALETTE_IDS)[number],
                    },
              );
            }}
          >
            {DEMO_PALETTE_IDS.map((id) => (
              <option key={id} value={id}>
                {demoPaletteLabel({ kind: "preset", id })}
              </option>
            ))}
            <option value={BRAND_OPTION}>{t("Your brand color")}</option>
          </select>
          <ChevronDown aria-hidden="true" />
        </span>
      </label>
      {value.kind === "brand" ? (
        <span className={styles.field}>
          <label htmlFor={colorId}>{t("Brand color")}</label>
          <input
            id={colorId}
            type="color"
            value={value.color}
            className={styles.color}
            onChange={(event) =>
              onChange({ kind: "brand", color: event.target.value })
            }
          />
          <code className={styles.hex}>{value.color}</code>
        </span>
      ) : null}
      {themeBuilderHref ? (
        <a href={themeBuilderHref} className={styles.link}>
          {t("Open in Theme Builder")}
          <ArrowUpRight aria-hidden="true" />
        </a>
      ) : null}
    </div>
  );
}
