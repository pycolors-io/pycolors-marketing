"use client";

import { useCopy } from "@/lib/i18n/use-copy";
import { Link } from "@/lib/i18n/navigation";
import {
  Monitor,
  Moon,
  Palette,
  SlidersHorizontal,
  Sun,
  SunMoon,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@pycolors/ui";
import { useTheme } from "fumadocs-ui/provider/base";
import { useSyncExternalStore } from "react";
import { isProductStyle, PRODUCT_STYLE_NAMES } from "@/lib/product-style";
import { setSiteStyle, useSiteStyle } from "@/lib/use-site-style";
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

export function HeaderAppearanceMenu() {
  const t = useCopy();
  const { theme, setTheme, forcedTheme } = useTheme();
  const siteStyle = useSiteStyle();

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          data-slot="header-appearance-trigger"
          aria-label={t("Appearance")}
          title={t("Appearance")}
        >
          <SunMoon
            aria-hidden="true"
            className="in-[[data-marketing-style=signature]]:hidden"
          />
          <Palette
            aria-hidden="true"
            className="hidden in-[[data-marketing-style=signature]]:block"
          />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        collisionPadding={12}
        aria-label={t("Appearance")}
        className="w-48 max-h-(--radix-dropdown-menu-content-available-height) overflow-y-auto motion-reduce:animate-none!"
      >
        {!forcedTheme && (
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
            <DropdownMenuSeparator />
          </>
        )}
        <DropdownMenuLabel className="text-foreground">
          {t("Site style")}
        </DropdownMenuLabel>
        <DropdownMenuRadioGroup
          aria-label={t("Site style")}
          value={siteStyle}
          onValueChange={(value) => {
            if (isProductStyle(value)) setSiteStyle(value);
          }}
        >
          {Object.entries(PRODUCT_STYLE_NAMES).map(([value, name]) => (
            <DropdownMenuRadioItem
              key={value}
              value={value}
              onSelect={(event) => event.preventDefault()}
              className="min-h-9 cursor-pointer text-[13px] pointer-coarse:min-h-11"
            >
              {name}
              <span
                aria-hidden="true"
                data-style-swatch={value}
                className={`ms-auto size-2.5 rounded-full ring-1 ring-foreground/20 ${value === "mono" ? "bg-neutral-900 dark:bg-neutral-100" : "bg-(--site-accent-light) dark:bg-(--site-accent-dark)"}`}
              />
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          asChild
          className="min-h-9 cursor-pointer text-[13px] pointer-coarse:min-h-11"
        >
          <Link href="/tools/theme-builder#theme-builder-workspace">
            <SlidersHorizontal
              aria-hidden="true"
              className="size-3.5 text-muted-foreground"
            />
            {t("Open Theme Builder")}
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// Match the server markup until the saved preference can be read on the client.
const subscribe = () => () => undefined;
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export function AppearanceControls() {
  const tSite = useCopy();
  const { theme, setTheme, forcedTheme } = useTheme();
  const hydrated = useSyncExternalStore(
    subscribe,
    clientSnapshot,
    serverSnapshot,
  );
  if (hydrated && forcedTheme) return null;

  return (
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
          disabled={!hydrated}
          aria-pressed={hydrated && theme === value}
          onClick={() => setTheme(value)}
        >
          <Icon className="size-3.5" aria-hidden="true" />
          <span className={styles.appearanceLabel} aria-hidden="true">
            {tSite(shortLabel)}
          </span>
        </button>
      ))}
    </div>
  );
}
