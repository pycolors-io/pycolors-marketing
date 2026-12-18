"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  ChevronDown,
  Columns3,
  Maximize2,
  Minimize2,
  PanelsTopLeft,
  RotateCcw,
  Table2,
} from "lucide-react";
import { cn, Tabs, TabsContent, TabsList, TabsTrigger } from "@pycolors/ui";
import { SiteButton as Button } from "@/components/site-button";
import { ProjectsDemoStage } from "@/components/ui-pro/projects-demo-stage";
import type { BlockSource } from "@/lib/blocks/source";
import {
  demoPaletteThemeBuilderHref,
  demoPaletteTokens,
} from "@/lib/demo-palette";
import { useCopy } from "@/lib/i18n/use-copy";
import { projectsDemoUrl } from "@/lib/products/projects-preview";
import { CopyDemoLink } from "./branded-demo-actions";
import {
  brandedDemoHref,
  defaultBrandedDemo,
  readBrandedDemoLink,
  type BrandedDemo,
} from "./branded-demo-link";
import { BrandedMarketing, BrandedTable } from "./branded-demo-surfaces";
import { THEME_BUILDER_PATH } from "./theme-builder-launch";
import { selectThemeBuilderMode } from "./theme-builder-state";
import { ThemeModeControl } from "./theme-mode-control";
import { findThemePreset } from "./theme-presets";

const SourceExplorer = dynamic(() =>
  import("@/components/marketing/blocks/block-source-explorer").then(
    (module) => module.BlockSourceExplorer,
  ),
);

function TableResources({
  source,
  nextStep,
}: {
  source: BlockSource;
  nextStep: ReactNode;
}) {
  const t = useCopy();
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-4 rounded-lg border border-border-subtle">
      <Button
        type="button"
        className="m-2 min-h-9"
        variant="ghost"
        aria-expanded={open}
        aria-controls="table-source"
        onClick={() => setOpen(!open)}
      >
        {t("Free code and ZIP")}
        <ChevronDown aria-hidden="true" className={cn(open && "rotate-180")} />
      </Button>
      <div id="table-source" hidden={!open}>
        {open && <SourceExplorer active source={source} />}
      </div>
      {nextStep}
    </div>
  );
}

type PreviewProps = Readonly<{
  demoOrigin: string | null;
  source: BlockSource;
  nextStep: ReactNode;
}>;

export function BrandedDemoPreview({
  demoOrigin,
  source,
  nextStep,
}: PreviewProps) {
  const t = useCopy();
  const { locale } = t;
  const root = useRef<HTMLElement>(null);
  const fullscreenButton = useRef<HTMLButtonElement>(null);
  const projectsTab = useRef<HTMLButtonElement>(null);
  const [demo, setDemo] = useState<BrandedDemo | null>(null);
  const [projectsUrl, setProjectsUrl] = useState("");
  const [notice, setNotice] = useState<
    "invalid" | "reset" | "fullscreen" | null
  >(null);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    function restore() {
      const parsed = readBrandedDemoLink(
        window.location.hash,
        window.location.search,
      );
      setDemo(parsed ?? defaultBrandedDemo());
      setNotice(parsed ? null : "invalid");
    }
    function syncFullscreen() {
      setFullscreen(document.fullscreenElement === root.current);
      fullscreenButton.current?.focus();
    }
    restore();
    setProjectsUrl(
      projectsDemoUrl(demoOrigin, locale, undefined, "list") ?? "",
    );
    window.addEventListener("hashchange", restore);
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => {
      window.removeEventListener("hashchange", restore);
      document.removeEventListener("fullscreenchange", syncFullscreen);
    };
  }, [demoOrigin, locale]);

  const tokens = useMemo(() => demo && demoPaletteTokens(demo.state), [demo]);
  const path = demo && brandedDemoHref(demo);
  const href = path && t.href(path);
  useEffect(() => {
    if (
      href &&
      window.location.pathname +
        window.location.search +
        window.location.hash !==
        href
    ) {
      window.history.replaceState(window.history.state, "", href);
    }
  }, [href, demo]);

  if (!demo || !tokens)
    return <main aria-busy="true" className="min-h-dvh bg-background" />;
  const { state, font, view } = demo;
  const mode = state.previewMode;
  const style: CSSProperties & Record<string, string> = {
    ...tokens[mode],
    colorScheme: mode,
    fontFamily: font.previewFamily,
    "--font-sans": font.previewFamily,
    "--font-brand": font.previewFamily,
  };
  const editor =
    demoPaletteThemeBuilderHref(state, mode, font) ?? THEME_BUILDER_PATH;
  const preset = state.presetId && findThemePreset(state.presetId);
  const views = [
    { id: "table", label: t("Data Table"), icon: Table2 },
    { id: "projects", label: t("Projects"), icon: Columns3 },
    { id: "marketing", label: t("Marketing"), icon: PanelsTopLeft },
  ] as const;
  const panel = cn(
    "mt-0 min-w-0 overflow-hidden rounded-xl border border-border-subtle bg-background text-foreground",
    mode === "dark" && "dark",
  );

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await root.current?.requestFullscreen();
    } catch {
      setNotice("fullscreen");
    }
  }
  function change(next: BrandedDemo) {
    setNotice(null);
    setDemo(next);
  }
  return (
    <main
      id="content"
      ref={root}
      data-site-shell="preview"
      className="min-h-dvh min-w-0 bg-background text-foreground fullscreen:overflow-y-auto motion-reduce:**:transition-none motion-reduce:**:animate-none"
    >
      <div className="mx-auto max-w-[1440px] px-3 pb-10 sm:px-6 lg:px-10">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle py-4 sm:py-5">
          <div className="flex items-center gap-3">
            <Button asChild variant="ghost" className="min-h-9">
              <a href={t.href(editor)} rel="noreferrer">
                <ArrowLeft aria-hidden="true" />
                {t("Theme Builder")}
              </a>
            </Button>
            <div className="border-l border-border pl-3">
              <h1 className="text-sm font-semibold">{t("Brand preview")}</h1>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                <span
                  aria-hidden="true"
                  className="size-2.5 shrink-0 rounded-full border border-foreground/10"
                  style={{ backgroundColor: tokens[mode]["--primary"] }}
                />
                {preset
                  ? t(preset.label)
                  : state.generatedTheme.input.brandColor}{" "}
                · {t(font.label)}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-start gap-2 max-sm:w-full max-sm:*:grow">
            <Button
              type="button"
              variant="ghost"
              className="min-h-9"
              onClick={() => {
                setDemo(defaultBrandedDemo());
                setNotice("reset");
              }}
            >
              <RotateCcw aria-hidden="true" />
              {t("Reset")}
            </Button>
            <CopyDemoLink key={href} href={href} />
          </div>
        </header>
        <p role="status" className={cn("text-sm", notice && "pt-3")}>
          {notice === "invalid" &&
            t("This demo link is invalid. The default theme is shown.")}
          {notice === "reset" &&
            t("Theme reset to Monochrome, Geist and light mode.")}
          {notice === "fullscreen" && t("Full screen is unavailable.")}
        </p>
        <Tabs
          value={view}
          onValueChange={(id) => {
            const selected = views.find((item) => item.id === id);
            if (selected) change({ ...demo, view: selected.id });
          }}
          className="min-w-0 gap-0"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 py-4 max-sm:*:w-full max-sm:[&_fieldset]:grow">
            <TabsList
              aria-label={t("Demo previews")}
              className="h-auto min-h-10 max-sm:*:flex-1"
            >
              {views.map(({ id, icon: Icon, label }) => (
                <TabsTrigger
                  key={id}
                  ref={id === "projects" ? projectsTab : undefined}
                  value={id}
                  className="min-h-8 gap-1.5 px-2 text-xs sm:px-3 sm:text-sm [@media(pointer:coarse)]:min-h-11"
                >
                  <Icon aria-hidden="true" className="hidden size-4 sm:block" />
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>
            <ThemeModeControl
              value={mode}
              onChange={(value) =>
                change({ ...demo, state: selectThemeBuilderMode(state, value) })
              }
              action={
                document.fullscreenEnabled && (
                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    ref={fullscreenButton}
                  >
                    {fullscreen ? (
                      <Minimize2 size={14} aria-hidden="true" />
                    ) : (
                      <Maximize2 size={14} aria-hidden="true" />
                    )}
                    {fullscreen ? t("Exit full screen") : t("Full screen")}
                  </button>
                )
              }
            />
          </div>
          <TabsContent value="table" className={panel} style={style}>
            <BrandedTable />
          </TabsContent>
          <TabsContent
            value="projects"
            className="mt-0 min-w-0 overflow-hidden rounded-xl border border-border-subtle"
          >
            <ProjectsDemoStage
              url={projectsUrl}
              preview
              priority
              tabs={null}
              brandPreview={{ tokens, mode, fontId: font.id }}
            />
          </TabsContent>
          <TabsContent value="marketing" className={panel} style={style}>
            <BrandedMarketing
              onPreviewProjects={() => {
                change({ ...demo, view: "projects" });
                projectsTab.current?.focus();
              }}
            />
          </TabsContent>
        </Tabs>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs leading-5 text-muted-foreground">
          <p>
            {t(
              "Sample data. Only colors, font, mode and the selected preview are shared.",
            )}
          </p>
          {view === "projects" && (
            <a
              className="rounded-sm font-medium text-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
              href={t.href("/ui-pro/projects#projects-licence")}
            >
              {t("Projects license and source access")}
            </a>
          )}
        </div>
        {view === "table" && (
          <TableResources source={source} nextStep={nextStep} />
        )}
      </div>
    </main>
  );
}
