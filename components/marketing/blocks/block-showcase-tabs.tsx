"use client";

import { useCopy } from "@/lib/i18n/use-copy";
import {
  Code2,
  ExternalLink,
  Maximize2,
  Minimize2,
  Monitor,
  PanelsTopLeft,
  RotateCcw,
  SlidersHorizontal,
  Smartphone,
  Tablet,
} from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import {
  ProductStyleControls,
  ProductStylePreview,
  ProductStyleSurface,
  useProductPalette,
} from "@/components/marketing/product-style-preview";
import { demoPaletteSearch } from "@/lib/demo-palette";
import type { BlockId } from "@/lib/blocks/measurement";
import type { BlockSource } from "@/lib/blocks/source";
import { BlockReferenceLinks } from "./block-catalog-example";
import { BlockSourceExplorer } from "./block-source-explorer";
import styles from "./block-showcase.module.css";

type View = "preview" | "source";
type Viewport = "desktop" | "tablet" | "mobile";

const views: readonly View[] = ["preview", "source"];
const viewports = [
  { id: "desktop", label: "Desktop", width: "100%", icon: Monitor },
  { id: "tablet", label: "Tablet", width: "768px", icon: Tablet },
  { id: "mobile", label: "Mobile", width: "390px", icon: Smartphone },
] as const satisfies readonly {
  id: Viewport;
  label: string;
  width: string;
  icon: typeof Monitor;
}[];

const tabletSimulationClassName = [
  "[&_[data-slot=pricing-plans-list]]:!grid-cols-2",
  "[&_[data-slot=stats-overview-metrics]]:!grid-cols-2",
  "[&_[data-slot=workspace-invitation]]:!flex-col",
  "[&_[data-slot=audit-log-panel]>div:first-child]:!flex-col",
  "[&_[data-slot=audit-log-event]_article]:!flex-col",
].join(" ");

const mobileSimulationClassName = [
  "[&_[data-slot=pricing-plans-list]]:!grid-cols-1",
  "[&_[data-slot=stats-overview-metrics]]:!grid-cols-1",
  "[&_[data-slot=billing-overview-panel]>dl]:!grid-cols-1",
  "[&_[data-slot=billing-overview-panel]>div:last-child]:!flex-col",
  "[&_[data-slot=payment-method-panel]>header>div]:!flex-col",
  "[&_[data-slot=payment-method-panel]>dl]:!grid-cols-1",
  "[&_[data-slot=payment-method-panel]>div:last-child]:!flex-col",
  "[&_[data-slot=workspace-members-panel]>div:first-child]:!flex-col",
  "[&_[data-slot=workspace-member]]:!flex-col",
  "[&_[data-slot=workspace-invitations-panel]>div:first-child]:!flex-col",
  "[&_[data-slot=workspace-invitation]]:!flex-col",
  "[&_[data-slot=audit-log-panel]>div:first-child]:!flex-col",
  "[&_[data-slot=audit-log-panel]>div:first-child>div:last-child]:!flex-col",
  "[&_[data-slot=audit-log-event]_article]:!flex-col",
  "[&_[data-slot=settings-panel-section]]:!grid-cols-1",
  "[&_[data-slot=settings-panel-section]>div:last-child]:!grid-cols-1",
  "[&_[data-slot=settings-panel-field]]:!col-span-1",
  "[&_[data-slot=settings-panel-actions]]:!flex-col",
  "[&_[data-slot=settings-panel-actions]>button]:!w-full",
  "[&_[data-slot=data-table-query]>div:first-child]:!flex-col",
  "[&_[data-slot=data-table-pagination]]:!flex-col",
  "[&_[data-slot=responsive-sidebar-desktop]]:!hidden",
  "[&_[data-slot=responsive-sidebar-mobile-trigger]]:!inline-flex",
].join(" ");

const simulatedPreviewStyles = `
[data-preview-layout="tablet"] [data-slot="audit-log-panel"] > div:first-child,
[data-preview-layout="mobile"] [data-slot="audit-log-panel"] > div:first-child,
[data-preview-layout="tablet"] [data-slot="audit-log-event"] > article,
[data-preview-layout="mobile"] [data-slot="audit-log-event"] > article {
  flex-direction: column !important;
}

[data-preview-layout="mobile"] input,
[data-preview-layout="mobile"] textarea,
[data-preview-layout="mobile"] select {
  box-sizing: border-box;
  min-width: 0 !important;
  max-width: 100% !important;
  width: 100% !important;
}
`;

function getSimulationClassName(viewport: Viewport) {
  if (viewport === "mobile") return mobileSimulationClassName;
  if (viewport === "tablet") return tabletSimulationClassName;
  return "";
}

type ShowcaseProps = Readonly<{
  "data-graphite-panel"?: boolean;
  preview: ReactNode;
  previewHref: string;
  sourceHref: string;
  blockId: BlockId;
  source: BlockSource;
  sourceFooter?: ReactNode;
}>;

/** Each showcase owns its palette: choosing one never restyles the site. */
export function BlockShowcaseTabs(props: ShowcaseProps) {
  return (
    <ProductStylePreview>
      <BlockShowcaseContent {...props} />
    </ProductStylePreview>
  );
}

function BlockShowcaseContent({
  blockId,
  preview,
  previewHref,
  sourceHref,
  source,
  sourceFooter,
  "data-graphite-panel": graphitePanel,
}: ShowcaseProps) {
  const tSite = useCopy();
  const palette = useProductPalette();

  const id = useId();
  const previewSurfaceRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>("preview");
  const [viewport, setViewport] = useState<Viewport>("desktop");
  const [previewKey, setPreviewKey] = useState(0);
  const [fullscreenAvailable, setFullscreenAvailable] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [fullscreenError, setFullscreenError] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const options = useRef<HTMLDivElement>(null);
  const optionsButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setFullscreenAvailable(Boolean(document.fullscreenEnabled));
    function syncFullscreen() {
      const active = document.fullscreenElement === previewSurfaceRef.current;
      if (fullscreen && !active) {
        if (view === "source") {
          document.getElementById(`${id}-source-tab`)?.focus();
        } else {
          optionsButton.current?.focus();
        }
      }
      setFullscreen(active);
    }
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () =>
      document.removeEventListener("fullscreenchange", syncFullscreen);
  }, [fullscreen, id, view]);

  useEffect(() => {
    if (!optionsOpen) return;
    function closeOutside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !options.current?.contains(event.target)
      )
        setOptionsOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [optionsOpen]);

  const viewportWidth =
    viewports.find((item) => item.id === viewport)?.width ?? "100%";
  const previewPaddingClassName =
    viewport === "mobile"
      ? "p-3"
      : viewport === "tablet"
        ? "p-5"
        : "p-4 sm:p-6 lg:p-8";
  const simulationClassName = getSimulationClassName(viewport);

  async function toggleFullscreen() {
    if (!document.fullscreenEnabled || !previewSurfaceRef.current) return;
    try {
      if (document.fullscreenElement === previewSurfaceRef.current)
        await document.exitFullscreen();
      else await previewSurfaceRef.current.requestFullscreen();
      setFullscreenError(false);
    } catch {
      setFullscreenError(true);
    }
  }

  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
      return;
    }

    event.preventDefault();
    const currentIndex = views.indexOf(view);
    const nextView =
      event.key === "Home"
        ? views[0]
        : event.key === "End"
          ? views.at(-1)
          : views[
              (currentIndex +
                (event.key === "ArrowRight" ? 1 : -1) +
                views.length) %
                views.length
            ];

    if (nextView) {
      const tab = document.getElementById(`${id}-${nextView}-tab`);
      tab?.click();
      tab?.focus();
    }
  }

  function closeOptions() {
    setOptionsOpen(false);
    optionsButton.current?.focus();
  }

  const fullscreenLabel = fullscreen
    ? tSite("Exit full screen")
    : tSite("Enter fullscreen");
  const fullscreenControl = fullscreenAvailable && (
    <button
      type="button"
      className={styles.control}
      aria-label={fullscreenLabel}
      title={fullscreenLabel}
      onClick={toggleFullscreen}
    >
      {fullscreen ? (
        <Minimize2 aria-hidden="true" />
      ) : (
        <Maximize2 aria-hidden="true" />
      )}
      <span className={styles.optionLabel}>{fullscreenLabel}</span>
    </button>
  );

  return (
    <div
      ref={previewSurfaceRef}
      className={styles.showcase}
      data-graphite-panel={graphitePanel}
    >
      <style>{simulatedPreviewStyles}</style>
      <BlockReferenceLinks preview={previewHref} source={sourceHref} />
      <div className={styles.toolbar}>
        <div
          aria-label={tSite("Block view")}
          className={styles.tabs}
          role="tablist"
        >
          {views.map((item) => {
            const selected = view === item;
            const Icon = item === "source" ? Code2 : PanelsTopLeft;
            return (
              <button
                aria-controls={`${id}-${item}-panel`}
                aria-selected={selected}
                data-catalog-action={item === "source" ? "code" : "demo"}
                className={styles.tab}
                id={`${id}-${item}-tab`}
                key={item}
                onClick={() => {
                  setOptionsOpen(false);
                  setView(item);
                }}
                onKeyDown={onTabKeyDown}
                role="tab"
                tabIndex={selected ? 0 : -1}
                type="button"
              >
                <Icon aria-hidden="true" />
                {tSite(item === "source" ? "Code" : "Preview")}
              </button>
            );
          })}
        </div>

        {view === "preview" ? (
          <div
            className={styles.options}
            ref={options}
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
              type="button"
              className={`${styles.control} ${styles.optionsToggle}`}
              ref={optionsButton}
              aria-label={tSite("Preview options")}
              title={tSite("Preview options")}
              aria-expanded={optionsOpen}
              aria-controls={`${id}-options`}
              onClick={() => setOptionsOpen(!optionsOpen)}
            >
              <SlidersHorizontal aria-hidden="true" />
              <span>{tSite("Preview options")}</span>
            </button>
            <div
              className={styles.commands}
              hidden={!optionsOpen}
              id={`${id}-options`}
              role="group"
              aria-label={tSite("Preview options")}
              onClick={(event) => {
                if (
                  optionsOpen &&
                  event.target instanceof Element &&
                  event.target.closest("button, a")
                )
                  closeOptions();
              }}
            >
              <div className={styles.styleControls}>
                <ProductStyleControls />
              </div>
              <div
                role="group"
                aria-label={tSite("Preview viewport")}
                className={styles.viewports}
              >
                {viewports.map((item) => {
                  const Icon = item.icon;
                  const selected = viewport === item.id;
                  const name = tSite("{value0} preview", {
                    value0: tSite(item.label),
                  });
                  return (
                    <button
                      aria-label={name}
                      aria-pressed={selected}
                      className={styles.control}
                      key={item.id}
                      onClick={() => setViewport(item.id)}
                      title={name}
                      type="button"
                    >
                      <Icon aria-hidden="true" />
                      <span className={styles.optionLabel}>
                        {tSite(item.label)}
                      </span>
                    </button>
                  );
                })}
              </div>
              <a
                aria-label={tSite("Open preview in new tab")}
                className={styles.control}
                href={`${previewHref}?${demoPaletteSearch(palette)}`}
                data-catalog-action="demo"
                rel="noopener noreferrer"
                target="_blank"
                title={tSite("Open preview in new tab")}
              >
                <ExternalLink aria-hidden="true" />
                <span className={styles.optionLabel}>
                  {tSite("Open preview in new tab")}
                </span>
              </a>
              {fullscreenControl}
              <button
                aria-label={tSite("Reset preview")}
                className={styles.control}
                onClick={() => setPreviewKey((value) => value + 1)}
                title={tSite("Reset preview")}
                type="button"
              >
                <RotateCcw aria-hidden="true" />
                <span className={styles.optionLabel}>
                  {tSite("Reset preview")}
                </span>
              </button>
            </div>
          </div>
        ) : (
          <div className={styles.sourceMeta}>
            <span>
              {tSite(source.files.length)}{" "}
              {tSite(source.files.length === 1 ? "file" : "files")}
            </span>
            {fullscreen && fullscreenControl}
          </div>
        )}
      </div>

      <div
        aria-labelledby={`${id}-preview-tab`}
        hidden={view !== "preview"}
        id={`${id}-preview-panel`}
        role="tabpanel"
      >
        <ProductStyleSurface>
          <div className={`${styles.stage} overflow-auto p-3 sm:p-6 lg:p-8`}>
            <div
              className="mx-auto max-w-full overflow-auto rounded-[5px] bg-background text-foreground shadow-sm transition-[width] duration-200 motion-reduce:transition-none"
              data-viewport={viewport}
              key={previewKey}
              style={{ width: viewportWidth }}
            >
              <div
                className={`${previewPaddingClassName} ${simulationClassName}`}
                data-preview-layout={viewport}
              >
                {tSite(preview)}
              </div>
            </div>
          </div>
        </ProductStyleSurface>
      </div>

      {fullscreenError ? (
        <p role="status" className="px-4 py-2 text-xs text-muted-foreground">
          {tSite("Fullscreen unavailable. Open the preview in a new tab.")}
        </p>
      ) : null}

      <div
        aria-labelledby={`${id}-source-tab`}
        hidden={view !== "source"}
        id={`${id}-source-panel`}
        role="tabpanel"
      >
        <BlockSourceExplorer
          key={source.directory}
          blockId={blockId}
          source={source}
          active={view === "source"}
        />
        {sourceFooter}
      </div>
    </div>
  );
}
