"use client";

import { useCopy } from "@/lib/i18n/use-copy";
import { useSyncExternalStore } from "react";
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
import { resolveSitePalette } from "@/lib/site-palette";
import {
  FooterPalette,
  PALETTE_OPTIONS,
  setSitePalette,
  useSitePalette,
} from "./footer-palette";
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

const subscribe = () => () => {};
const getSnapshot = () => true;
const getServerSnapshot = () => false;

export function HeaderAppearanceMenu() {
  const t = useCopy();
  const { theme, setTheme } = useTheme();
  const palette = useSitePalette();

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
        className="w-48 max-h-(--radix-dropdown-menu-content-available-height) overflow-y-auto motion-reduce:animate-none"
      >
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
        <DropdownMenuSeparator />
        <DropdownMenuLabel className="text-foreground">
          {t("Site palette")}
        </DropdownMenuLabel>
        <DropdownMenuRadioGroup
          aria-label={t("Site palette")}
          value={palette ?? ""}
          onValueChange={(value) => setSitePalette(resolveSitePalette(value))}
        >
          {PALETTE_OPTIONS.map(({ value, label }) => (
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
  // Footer controls render before the saved preference is available.
  const mounted = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  return (
    <div className={styles.preferences}>
      <FooterPalette />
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
            aria-pressed={mounted && theme === value}
            disabled={!mounted}
            onClick={() => setTheme(value)}
          >
            <Icon className="size-3.5" aria-hidden="true" />
            <span className={styles.appearanceLabel} aria-hidden="true">
              {tSite(shortLabel)}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
