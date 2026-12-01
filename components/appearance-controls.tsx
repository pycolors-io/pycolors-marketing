"use client";

import { useCopy } from "@/lib/i18n/use-copy";
import { Monitor, Moon, Sun, SunMoon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@pycolors/ui";
import { useTheme } from "fumadocs-ui/provider/base";
import { FooterPalette } from "./footer-palette";
import { useSitePalette } from "./site-palette-preference";
import styles from "./footer.module.css";

const OPTIONS = [
  { value: "light", label: "Light theme", shortLabel: "Light", icon: Sun },
  { value: "dark", label: "Dark theme", shortLabel: "Dark", icon: Moon },
  {
    value: "system",
    label: "System theme",
    shortLabel: "System",
    icon: Monitor,
  },
] as const;

const graphiteModeLabel = "Graphite uses dark mode.";

export function HeaderAppearanceMenu() {
  const t = useCopy();
  const { theme, setTheme } = useTheme();
  const { palette, options, select } = useSitePalette();

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          data-slot="header-appearance-trigger"
          aria-label={t("Appearance")}
          title={t("Appearance")}
        >
          <SunMoon aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        collisionPadding={12}
        aria-label={t("Appearance")}
        className="w-48 max-h-(--radix-dropdown-menu-content-available-height) overflow-y-auto motion-reduce:animate-none!"
      >
        {palette === "graphite" || palette === null ? (
          <DropdownMenuLabel className="flex items-center gap-2 text-xs font-normal text-muted-foreground">
            <Moon className="size-3.5 shrink-0" aria-hidden="true" />
            {t(graphiteModeLabel)}
          </DropdownMenuLabel>
        ) : (
          <>
            <DropdownMenuLabel className="text-foreground">
              {t("Color theme")}
            </DropdownMenuLabel>
            <DropdownMenuRadioGroup
              aria-label={t("Color theme")}
              value={theme}
              onValueChange={setTheme}
            >
              {OPTIONS.map(({ value, shortLabel, icon: Icon }) => (
                <DropdownMenuRadioItem
                  key={value}
                  value={value}
                  onSelect={(event) => event.preventDefault()}
                  className="min-h-9 cursor-pointer text-[13px] pointer-coarse:min-h-11"
                >
                  <Icon
                    aria-hidden="true"
                    className="size-3.5 text-muted-foreground"
                  />
                  {t(shortLabel)}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuLabel className="text-foreground">
          {t("Site palette")}
        </DropdownMenuLabel>
        <DropdownMenuRadioGroup
          aria-label={t("Site palette")}
          value={palette ?? ""}
          onValueChange={select}
        >
          {options.map(({ value, label }) => (
            <DropdownMenuRadioItem
              key={value}
              value={value}
              onSelect={(event) => event.preventDefault()}
              className="min-h-9 cursor-pointer text-[13px] pointer-coarse:min-h-11"
            >
              <span
                aria-hidden="true"
                className="inline-grid size-3.5 place-items-center"
              >
                <span
                  data-palette-swatch={value}
                  className={styles.paletteSwatch}
                />
              </span>
              {t(label)}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function AppearanceControls() {
  const tSite = useCopy();
  const { theme, setTheme } = useTheme();
  const { palette } = useSitePalette();

  return (
    <div className={styles.preferences}>
      <FooterPalette />
      {palette === "graphite" || palette === null ? (
        <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <Moon className="size-3.5 shrink-0" aria-hidden="true" />
          {tSite(graphiteModeLabel)}
        </p>
      ) : (
        <div
          role="group"
          aria-label={tSite("Color theme")}
          className={styles.appearance}
        >
          {OPTIONS.map(({ value, label, shortLabel, icon: Icon }) => (
            <button
              key={value}
              type="button"
              aria-label={tSite(label)}
              title={tSite(label)}
              aria-pressed={theme === value}
              onClick={() => setTheme(value)}
            >
              <Icon className="size-3.5" aria-hidden="true" />
              <span className={styles.appearanceLabel} aria-hidden="true">
                {tSite(shortLabel)}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
