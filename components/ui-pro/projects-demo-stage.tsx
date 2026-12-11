"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ExternalLink,
  Maximize2,
  Minimize2,
  Monitor,
  Moon,
  RotateCcw,
  SlidersHorizontal,
  Smartphone,
  Tablet,
} from "lucide-react";
import { TabsContent } from "@pycolors/ui";
import { DemoPaletteControls } from "@/components/marketing/demo-palette-controls";
import {
  DEFAULT_DEMO_PALETTE,
  demoPaletteState,
  demoPaletteThemeBuilderHref,
  demoPaletteTokens,
  type DemoPalette,
} from "@/lib/demo-palette";
import { useEffectiveTheme } from "@/lib/use-effective-theme";
import { useCopy } from "@/lib/i18n/use-copy";
import { trackProjects } from "./projects-events";
import styles from "./projects-experience.module.css";

const widths = [
  { width: "100%", label: "Desktop", icon: Monitor },
  { width: "768px", label: "Tablet", icon: Tablet },
  { width: "360px", label: "Mobile", icon: Smartphone },
] as const;

type StageProps = {
  url: string;
  pending?: boolean;
  priority?: boolean;
  preview: boolean;
  inertPreview?: boolean;
  tabs: ReactNode;
  action?: ReactNode;
  frameTitle?: string;
  fallback?: ReactNode;
  children?: ReactNode;
};

/**
 * The demo is themed with a Theme Builder palette (or the visitor's brand
 * color). The choice is local to this demo and never restyles the site.
 */
export function ProjectsDemoStage({
  url,
  pending = false,
  priority = false,
  preview,
  inertPreview = false,
  tabs,
  action,
  frameTitle,
  fallback,
  children,
}: StageProps) {
  const t = useCopy();
  const resolvedTheme = useEffectiveTheme();
  const [palette, setPalette] = useState<DemoPalette>(DEFAULT_DEMO_PALETTE);
  const paletteState = useMemo(() => demoPaletteState(palette), [palette]);
  const paletteTokens = useMemo(
    () => (paletteState ? demoPaletteTokens(paletteState) : null),
    [paletteState],
  );
  const [width, setWidth] = useState<(typeof widths)[number]["width"]>("100%");
  const [appearance, setAppearance] = useState<{
    url: string;
    theme: "light" | "dark";
    palettes: boolean;
  } | null>(null);
  const theme = appearance?.url === url ? appearance.theme : null;
  const ready = theme !== null;
  const supportsPalettes = ready && appearance?.palettes === true;
  const [full, setFull] = useState(false);
  const [fullscreenAvailable, setFullscreenAvailable] = useState(false);
  const [failedFullscreen, setFailedFullscreen] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [unavailableUrl, setUnavailableUrl] = useState<string | null>(null);
  const controlsId = useId();
  const controls = useRef<HTMLDivElement>(null);
  const optionsButton = useRef<HTMLButtonElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const [nearbyUrl, setNearbyUrl] = useState<string | null>(null);
  const confirmedFrame = useRef<HTMLIFrameElement | null>(null);
  const loadedFrame = useRef<HTMLIFrameElement | null>(null);
  const readyTimer = useRef<number | undefined>(undefined);
  const fullscreenButton = useRef<HTMLButtonElement>(null);
  const unavailable = Boolean(url) && url === unavailableUrl;
  const source = url && !unavailable ? new URL(url) : null;
  const origin = source?.origin;
  const component = source?.searchParams.get("component");
  // These two examples open a dialog on mount. Keep its initial focus inside
  // the hidden frame until the demo sends its ready message.
  const opensDialog =
    component === "project-details" || component === "project-editor";
  const requested = priority || nearbyUrl === url;
  if (source) source.searchParams.set("host", window.location.origin);

  const waitForDemo = useCallback(
    (currentFrame: HTMLIFrameElement, delay: number) => {
      if (confirmedFrame.current === currentFrame) return;
      window.clearTimeout(readyTimer.current);
      readyTimer.current = window.setTimeout(() => {
        if (
          frame.current === currentFrame &&
          confirmedFrame.current !== currentFrame
        )
          setUnavailableUrl(url);
      }, delay);
    },
    [url],
  );

  useEffect(() => {
    const element = canvas.current;
    if (!origin || priority || !element) return;
    if (!window.IntersectionObserver) {
      function stop() {
        window.removeEventListener("scroll", checkPosition);
        window.removeEventListener("resize", checkPosition);
      }
      const checkPosition = () => {
        const bounds = element.getBoundingClientRect();
        if (
          bounds.height &&
          bounds.bottom >= -400 &&
          bounds.top <= window.innerHeight + 400
        ) {
          setNearbyUrl(url);
          stop();
        }
      };
      window.addEventListener("scroll", checkPosition, { passive: true });
      window.addEventListener("resize", checkPosition);
      checkPosition();
      return stop;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setNearbyUrl(url);
          observer.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [origin, priority, url]);

  useEffect(() => {
    setAppearance(null);
    if (!origin) return;
    function receive(event: MessageEvent) {
      const currentFrame = frame.current;
      if (
        !currentFrame ||
        event.origin !== origin ||
        event.source !== currentFrame.contentWindow
      )
        return;
      if (
        event.data?.type === "pycolors-projects:theme" &&
        (event.data.theme === "light" || event.data.theme === "dark")
      ) {
        confirmedFrame.current = currentFrame;
        window.clearTimeout(readyTimer.current);
        setAppearance({
          url,
          theme: event.data.theme,
          palettes: event.data.palettes === true,
        });
      }
    }
    window.addEventListener("message", receive);
    return () => {
      window.removeEventListener("message", receive);
      window.clearTimeout(readyTimer.current);
      confirmedFrame.current = null;
      loadedFrame.current = null;
    };
  }, [origin, url]);

  // Follow the site's theme when the frame is ready. A theme change made
  // inside the demo only updates its toolbar and keeps its workspace mounted.
  useEffect(() => {
    if (
      ready &&
      origin &&
      (resolvedTheme === "light" || resolvedTheme === "dark")
    )
      confirmedFrame.current?.contentWindow?.postMessage(
        {
          type: "pycolors-projects:theme",
          theme: resolvedTheme,
          ...(supportsPalettes && paletteTokens && { palette: paletteTokens }),
        },
        origin,
      );
  }, [ready, origin, resolvedTheme, supportsPalettes, paletteTokens]);

  // A native lazy frame can finish loading before it approaches the viewport.
  // Its existing handshake deadline takes precedence over a navigation timeout.
  useEffect(() => {
    const currentFrame = frame.current;
    if (
      origin &&
      requested &&
      currentFrame &&
      loadedFrame.current !== currentFrame
    )
      waitForDemo(currentFrame, 20000);
  }, [origin, requested, waitForDemo]);

  useEffect(() => {
    if (!optionsOpen) return;
    function closeOutside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !controls.current?.contains(event.target)
      )
        setOptionsOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [optionsOpen]);

  useEffect(() => {
    setFullscreenAvailable(Boolean(document.fullscreenEnabled));
    function syncFullscreen() {
      const active = document.fullscreenElement === stage.current;
      if (full && !active) {
        const button = optionsButton.current?.offsetWidth
          ? optionsButton
          : fullscreenButton;
        button.current?.focus();
      }
      setFull(active);
    }
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () =>
      document.removeEventListener("fullscreenchange", syncFullscreen);
  }, [full]);

  async function toggleFullscreen() {
    try {
      if (full) await document.exitFullscreen();
      else await stage.current?.requestFullscreen();
      setFailedFullscreen(false);
    } catch {
      setFailedFullscreen(true);
    }
  }

  function closeOptions() {
    setOptionsOpen(false);
    optionsButton.current?.focus();
  }

  const fullscreenLabel = full ? t("Exit full screen") : t("Full screen");
  const standalone = url ? new URL(url) : null;
  if (standalone && supportsPalettes && paletteTokens) {
    standalone.searchParams.set("palette", JSON.stringify(paletteTokens));
    standalone.searchParams.set("theme", theme);
  }
  const themeBuilderHref =
    supportsPalettes && paletteState
      ? demoPaletteThemeBuilderHref(paletteState, theme ?? "light")
      : null;
  const viewport =
    pending || source ? (
      <>
        {failedFullscreen && (
          <p className={styles.note} role="status">
            {t(
              "Full screen is unavailable. You can open the demo in a new tab.",
            )}
          </p>
        )}
        <div
          ref={canvas}
          className={styles.canvas}
          role={theme ? undefined : "group"}
          aria-busy={!theme}
          aria-label={
            theme ? undefined : (frameTitle ?? t("Interactive Projects demo"))
          }
        >
          {!theme && (
            <div className={styles.poster} aria-hidden="true" inert>
              {fallback ?? (
                <span className={styles.loading}>{t("Loading")}</span>
              )}
            </div>
          )}
          {source &&
            (!opensDialog || requested || !window.IntersectionObserver) && (
              <iframe
                key={url}
                ref={frame}
                title={frameTitle ?? t("Interactive Projects demo")}
                src={source.href}
                loading={priority || opensDialog ? "eager" : "lazy"}
                hidden={opensDialog && !theme}
                inert={!theme && !opensDialog}
                aria-hidden={!theme || undefined}
                referrerPolicy="no-referrer"
                sandbox="allow-scripts allow-same-origin allow-forms"
                onLoad={(event) => {
                  loadedFrame.current = event.currentTarget;
                  waitForDemo(event.currentTarget, 8000);
                }}
                onError={() => setUnavailableUrl(url)}
                className={styles.frame}
                style={{ width }}
              />
            )}
        </div>
        {!action && (
          <p className={styles.note}>
            {t(
              "Preview widths fit the available space. Projects and searches reset on reload. Saved views stay in this browser until reset.",
            )}
          </p>
        )}
      </>
    ) : (
      <>
        <p className={styles.note} role="status">
          {t("The interactive preview is unavailable.")}
        </p>
        {unavailable && (
          <button
            className={styles.action}
            type="button"
            onClick={() => {
              setAppearance(null);
              setUnavailableUrl(null);
              stage.current?.focus();
            }}
          >
            <RotateCcw aria-hidden="true" />
            {t("Retry")}
          </button>
        )}
        {fallback}
      </>
    );
  return (
    <div ref={stage} tabIndex={-1} className={styles.demoStage}>
      <div className={styles.bar}>
        {tabs}
        {((preview && source) || full) && (
          <div
            className={styles.controls}
            ref={controls}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget))
                setOptionsOpen(false);
            }}
            onKeyDown={(event) => {
              if (optionsOpen && event.key === "Escape") {
                event.preventDefault();
                event.stopPropagation();
                closeOptions();
              }
            }}
          >
            <button
              ref={optionsButton}
              className={styles.optionsToggle}
              type="button"
              aria-expanded={optionsOpen}
              aria-controls={controlsId}
              aria-label={t("Preview options")}
              title={t("Preview options")}
              onClick={() => setOptionsOpen(!optionsOpen)}
            >
              <SlidersHorizontal aria-hidden="true" />
            </button>
            <div
              id={controlsId}
              role="group"
              aria-label={t("Preview options")}
              className={styles.controlActions}
              data-open={optionsOpen}
              onClick={(event) => {
                if (
                  optionsOpen &&
                  event.target instanceof Element &&
                  event.target.closest("button, a")
                )
                  closeOptions();
              }}
            >
              {preview && source && (
                <>
                  <div
                    className={styles.widths}
                    role="group"
                    aria-label={t("Preview width")}
                  >
                    {widths.map(({ width: size, label, icon: Icon }) => {
                      const name = t("{value0} preview", { value0: t(label) });
                      return (
                        <button
                          type="button"
                          key={size}
                          aria-label={name}
                          title={name}
                          aria-pressed={width === size}
                          onClick={() => setWidth(size)}
                        >
                          <Icon aria-hidden="true" />
                          <span className={styles.optionLabel}>{t(label)}</span>
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    aria-label={t("Dark mode")}
                    title={t("Dark mode")}
                    aria-pressed={theme === "dark"}
                    disabled={theme === null}
                    onClick={() =>
                      frame.current?.contentWindow?.postMessage(
                        {
                          type: "pycolors-projects:theme",
                          theme: theme === "dark" ? "light" : "dark",
                        },
                        source.origin,
                      )
                    }
                  >
                    <Moon aria-hidden="true" />
                    <span className={styles.optionLabel}>{t("Dark mode")}</span>
                  </button>
                  <a
                    aria-label={t("Open demo in a new tab")}
                    title={t("Open demo in a new tab")}
                    href={standalone?.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackProjects("demo")}
                  >
                    <ExternalLink aria-hidden="true" />
                    <span className={styles.optionLabel}>
                      {t("Open demo in a new tab")}
                    </span>
                  </a>
                </>
              )}
              {fullscreenAvailable && (
                <button
                  type="button"
                  ref={fullscreenButton}
                  aria-label={fullscreenLabel}
                  title={fullscreenLabel}
                  onClick={toggleFullscreen}
                >
                  {full ? (
                    <Minimize2 aria-hidden="true" />
                  ) : (
                    <Maximize2 aria-hidden="true" />
                  )}
                  <span className={styles.optionLabel}>{fullscreenLabel}</span>
                </button>
              )}
              {preview && source && (
                <button
                  type="button"
                  aria-label={t("Reset Projects demo")}
                  title={t("Reset Projects demo")}
                  disabled={theme === null}
                  onClick={() =>
                    frame.current?.contentWindow?.postMessage(
                      { type: "pycolors-projects:reset" },
                      source.origin,
                    )
                  }
                >
                  <RotateCcw aria-hidden="true" />
                  <span className={styles.optionLabel}>
                    {t("Reset Projects demo")}
                  </span>
                </button>
              )}
            </div>
          </div>
        )}
        {action}
      </div>
      {preview && supportsPalettes && (
        <div className={styles.styleControls} inert={inertPreview}>
          <DemoPaletteControls
            value={palette}
            onChange={setPalette}
            themeBuilderHref={themeBuilderHref}
          />
        </div>
      )}
      {action ? (
        <div className={styles.panel} inert={inertPreview}>
          {viewport}
        </div>
      ) : (
        <TabsContent
          value="preview"
          forceMount
          hidden={!preview}
          className={styles.panel}
        >
          {viewport}
        </TabsContent>
      )}
      {children}
    </div>
  );
}
