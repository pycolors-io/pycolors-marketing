"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import { Button, NativeSelect, Skeleton } from "@pycolors/ui";
import type { ThemeMode } from "@pycolors/color-engine";
import {
  CircleAlert,
  CreditCard,
  Inbox,
  LayoutDashboard,
  LockKeyhole,
  Maximize2,
  Minimize2,
  Monitor,
  RotateCcw,
  Smartphone,
  Tablet,
  Users,
} from "lucide-react";
import { paletteDeclarations } from "@/components/marketing/product-style-preview";
import { DemoPaletteControls } from "@/components/marketing/demo-palette-controls";
import { ThemeModeControl } from "@/components/theme-builder/theme-mode-control";
import { ResponsiveSidebar } from "@/content/blocks/app-shells/responsive-sidebar";
import { EmptyStatePanel } from "@/content/blocks/feedback/empty-state-panel";
import {
  DEFAULT_DEMO_PALETTE,
  demoPaletteState,
  demoPaletteTokens,
  type DemoPalette,
} from "@/lib/demo-palette";
import { useCopy } from "@/lib/i18n/use-copy";
import {
  pageHref,
  saasPages,
  type PageState,
  type SaasPage,
} from "@/lib/saas-pages";
import { useEffectiveTheme } from "@/lib/use-effective-theme";
import { Billing } from "./billing";
import { Dashboard } from "./dashboard";
import { Team } from "./team";
import styles from "./page-preview.module.css";

const sizes = [
  { label: "Desktop", icon: Monitor, width: "100%" },
  { label: "Tablet", icon: Tablet, width: "768px" },
  { label: "Mobile", icon: Smartphone, width: "390px" },
] as const;
const icons = { dashboard: LayoutDashboard, team: Users, billing: CreditCard };
const subscribe = () => () => {};
const labels = {
  default: "Default",
  loading: "Loading",
  empty: "Empty",
  error: "Error",
  failed: "Payment failed",
  denied: "Permission denied",
} satisfies Record<PageState, string>;

function Scenario({
  page,
  state,
  recover,
}: {
  page: SaasPage;
  state: PageState;
  recover: () => void;
}) {
  const t = useCopy();
  if (state === "loading")
    return (
      <div className="space-y-4">
        <p role="status" className="text-sm">
          {t("Loading sample data…")}
        </p>
        <Skeleton className="h-24 motion-reduce:animate-none" />
        <Skeleton className="h-40 motion-reduce:animate-none" />
        <Button type="button" onClick={recover}>
          {t("Finish loading")}
        </Button>
      </div>
    );
  if (state === "empty" || state === "error" || state === "denied") {
    const Icon =
      state === "empty" ? Inbox : state === "error" ? CircleAlert : LockKeyhole;
    return (
      <EmptyStatePanel
        id="page-feedback"
        heading={t(page.nav)}
        icon={<Icon />}
        title={t(
          state === "empty"
            ? page.empty
            : state === "denied"
              ? "Only workspace admins can manage members"
              : "Could not load this workspace",
        )}
        ariaLive="polite"
        primaryAction={
          <Button type="button" onClick={recover}>
            {t(
              state === "error"
                ? "Try again"
                : state === "denied"
                  ? "Simulate admin access"
                  : "Load sample data",
            )}
          </Button>
        }
      />
    );
  }
  switch (page.id) {
    case "dashboard":
      return <Dashboard />;
    case "team":
      return <Team />;
    case "billing":
      return <Billing failed={state === "failed"} onRecover={recover} />;
  }
}

export function PagePreview({ page }: { page: SaasPage }) {
  const t = useCopy();
  const siteTheme = useEffectiveTheme();
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const [selectedMode, setMode] = useState<ThemeMode>();
  const mode =
    selectedMode ?? (hydrated && siteTheme === "dark" ? "dark" : "light");
  const [palette, setPalette] = useState<DemoPalette>(DEFAULT_DEMO_PALETTE);
  const tokens = useMemo(() => {
    const theme = demoPaletteState(palette);
    return theme ? demoPaletteTokens(theme) : null;
  }, [palette]);
  const [size, setSize] = useState<(typeof sizes)[number]>(sizes[0]);
  const [state, setState] = useState<PageState>("default");
  const [revision, setRevision] = useState(0);
  const [notice, setNotice] = useState("");
  const preview = useRef<HTMLElement>(null);
  const [fullscreen, setFullscreen] = useState(false);
  useEffect(() => {
    function sync() {
      setFullscreen(Boolean(document.fullscreenElement));
    }
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else {
        // The mobile sidebar renders its Sheet in a portal under the document.
        await document.documentElement.requestFullscreen();
        preview.current?.scrollIntoView();
      }
    } catch {
      setNotice(t("Fullscreen is unavailable."));
    }
  }
  function reset() {
    setSize(sizes[0]);
    setMode(undefined);
    setPalette(DEFAULT_DEMO_PALETTE);
    setState("default");
    setRevision((value) => value + 1);
    setNotice(t("Preview reset."));
  }
  function recover() {
    setState("default");
    if (state === "failed")
      setNotice(t("Simulated payment successful. Subscription active."));
    else {
      setNotice(t("Sample data loaded."));
      document.getElementById("page-workspace")?.focus();
    }
  }

  return (
    <section
      aria-label={t("Interactive preview")}
      ref={preview}
      className={styles.preview}
    >
      <div className={styles.toolbar}>
        <label className={styles.scenario}>
          {t("Demo state")}
          <NativeSelect
            id="page-scenario"
            value={state}
            className="h-9 text-sm"
            onChange={(event) => {
              const next = page.states.find(
                (value) => value === event.target.value,
              );
              if (next) {
                setState(next);
                setNotice("");
              }
            }}
          >
            {page.states.map((value) => (
              <option key={value} value={value}>
                {t(
                  value === "default" && page.id === "billing"
                    ? "Active"
                    : labels[value],
                )}
              </option>
            ))}
          </NativeSelect>
        </label>
        <DemoPaletteControls value={palette} onChange={setPalette} />
        <div className={styles.actions}>
          <ThemeModeControl
            idPrefix="page-mode"
            value={mode}
            onChange={setMode}
          />
          <div className={styles.sizes}>
            {sizes.map((item) => (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                key={item.label}
                aria-label={t(item.label)}
                title={t(item.label)}
                aria-pressed={item === size}
                onClick={() => setSize(item)}
              >
                <item.icon aria-hidden="true" />
              </Button>
            ))}
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={t("Reset preview")}
            title={t("Reset preview")}
            onClick={reset}
          >
            <RotateCcw aria-hidden="true" />
          </Button>
          {hydrated && document.fullscreenEnabled && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={toggleFullscreen}
              title={t(fullscreen ? "Exit fullscreen" : "Enter fullscreen")}
              aria-label={t(
                fullscreen ? "Exit fullscreen" : "Enter fullscreen",
              )}
            >
              {fullscreen ? (
                <Minimize2 aria-hidden="true" />
              ) : (
                <Maximize2 aria-hidden="true" />
              )}
            </Button>
          )}
        </div>
      </div>
      <div className="flex flex-wrap justify-between gap-x-4 border-b border-border-subtle px-4 py-2 text-xs text-muted-foreground">
        <span>
          {t(
            "Local simulation · April 2026 · Sample data resets when you leave this page.",
          )}
        </span>
        <span role="status">{notice}</span>
      </div>
      <div className={styles.canvas}>
        <div
          className={styles.workspace}
          style={
            {
              width: size.width,
              colorScheme: mode,
              ...tokens?.[mode],
            } as CSSProperties
          }
          data-product-style="mono"
          data-page-preview={mode}
        >
          {/* The Block portals its mobile Sheet to body. Scope the palette to
               the open workspace trigger, leaving site menus untouched. */}
          {tokens && (
            <style>{`body:has([data-page-preview] [data-slot="responsive-sidebar-mobile-trigger"][aria-expanded="true"]) [data-slot="responsive-sidebar-mobile"]{${paletteDeclarations(tokens[mode])}color-scheme:${mode};}`}</style>
          )}
          <ResponsiveSidebar
            key={revision}
            activeItemId={page.id}
            className="min-h-0"
            contentId="page-workspace"
            contentAs="div"
            brand={
              <span className="font-semibold tracking-tight">Northstar</span>
            }
            headerTitle={
              <span className="font-semibold tracking-tight">
                {t(page.nav)}
              </span>
            }
            navigationLabel={t("Sample workspace")}
            mobileTitle="Northstar"
            mobileTriggerLabel={t("Open workspace navigation")}
            mobileDescription={t("Choose a sample page.")}
            skipToContentLabel={t("Skip to workspace content")}
            items={saasPages.map((item) => {
              const Icon = icons[item.id];
              return {
                id: item.id,
                label: t(item.nav),
                icon: <Icon size={16} />,
                href: t.href(pageHref(item)),
              };
            })}
          >
            <div className={styles.body}>
              <Scenario state={state} page={page} recover={recover} />
            </div>
          </ResponsiveSidebar>
        </div>
      </div>
    </section>
  );
}
