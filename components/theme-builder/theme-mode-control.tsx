import { useCopy } from "@/lib/i18n/use-copy";
import type { ReactNode } from "react";
import styles from "./theme-mode-control.module.css";
import type { ThemeMode } from "@pycolors/color-engine";

type ThemeModeControlProps = Readonly<{
  idPrefix?: string;
  action?: ReactNode;
  value: ThemeMode;
  onChange: (mode: ThemeMode) => void;
}>;

const MODE_OPTIONS: readonly ThemeMode[] = ["light", "dark"];

export function ThemeModeControl({
  idPrefix = "theme-builder-mode",
  value,
  onChange,
  action,
}: ThemeModeControlProps) {
  const tSite = useCopy();

  return (
    <div className={styles.controls}>
      <fieldset className={styles.fieldset}>
        <legend className="sr-only">{tSite("Preview mode")}</legend>
        <div
          className={styles.modes}
          role="radiogroup"
          aria-label={tSite("Preview mode")}
        >
          {MODE_OPTIONS.map((mode) => (
            <label key={mode} className={styles.option}>
              <input
                id={`${idPrefix}-${mode}`}
                name={idPrefix}
                type="radio"
                value={mode}
                checked={value === mode}
                onChange={() => onChange(mode)}
                className="sr-only"
              />
              <span>{tSite(mode === "light" ? "Light" : "Dark")}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}
