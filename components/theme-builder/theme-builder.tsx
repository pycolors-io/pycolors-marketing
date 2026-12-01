"use client";

import { useCopy } from "@/lib/i18n/use-copy";
import {
  APPEARANCE_DEFAULTS,
  type AppearancePreferences,
} from "@/lib/appearance-contract";
import { THEME_BUILDER_PRESETS } from "./theme-presets";
import { ThemeAppearanceControls } from "./theme-appearance-controls";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowDown,
  Check,
  ChevronDown,
  LockKeyhole,
  Maximize2,
  Minimize2,
  RotateCcw,
  SlidersHorizontal,
  Type,
} from "lucide-react";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  cn,
} from "@pycolors/ui";
import { SiteButton as Button } from "@/components/site-button";

import { ThemeInputs } from "./theme-inputs";
import { ThemeQuality } from "./theme-quality";
import { ThemePalette, type ThemePaletteSelection } from "./theme-palette";
import {
  ThemeComponentsPreview,
  INITIAL_THEME_COMPONENTS_STATE,
} from "./theme-components-preview";
import { ThemeOutput } from "./theme-output";
import { ThemePreview, INITIAL_THEME_PREVIEW_VIEW } from "./theme-preview";
import { ThemeModeControl } from "./theme-mode-control";
import { ThemeConfigurationControls } from "./theme-configuration-controls";
import {
  DEFAULT_THEME_FONT,
  THEME_FONTS,
  type ThemeFont,
} from "./theme-typography";
import {
  createThemeBuilderState,
  resetThemeBuilderState,
  selectThemeBuilderMode,
  selectThemeBuilderPreset,
  updateThemeBuilderField,
} from "./theme-builder-state";

const PREVIEW_TABS = ["dashboard", "components", "palette"] as const;
type PreviewTab = (typeof PREVIEW_TABS)[number];

function FontFamilyControl({
  font,
  onChange,
}: {
  font: ThemeFont;
  onChange: (font: ThemeFont["id"]) => void;
}) {
  const tSite = useCopy();

  const id = React.useId();

  return (
    <div className="mt-5">
      <label id={`${id}-label`} htmlFor={id} className="text-sm font-medium">
        {tSite("Font family")}
      </label>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            aria-labelledby={`${id}-label ${id}-value`}
            aria-describedby={`${id}-help`}
            className="group mt-2 min-h-10 w-full justify-start gap-2.5 rounded-[4px] border-border-subtle bg-background px-3 text-sm font-normal data-[state=open]:bg-surface-muted"
          >
            <Type
              aria-hidden="true"
              className="size-4 shrink-0 text-muted-foreground"
            />
            <span id={`${id}-value`} className="truncate">
              {tSite(font.label)}
            </span>
            <ChevronDown
              aria-hidden="true"
              className="ml-auto size-3.5 shrink-0 text-muted-foreground transition-transform duration-150 group-data-[state=open]:rotate-180 motion-reduce:transition-none"
            />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          aria-label={tSite("Font family choices")}
          align="start"
          sideOffset={6}
          collisionPadding={12}
          className="max-h-[var(--radix-dropdown-menu-content-available-height)] w-[var(--radix-dropdown-menu-trigger-width)] min-w-0 overflow-y-auto rounded-[5px] border-border-subtle p-1 shadow-lg motion-reduce:animate-none"
        >
          <DropdownMenuRadioGroup
            value={font.id}
            onValueChange={(value) => {
              const selected = THEME_FONTS.find((item) => item.id === value);
              if (selected) onChange(selected.id);
            }}
          >
            {THEME_FONTS.map((item) => (
              <DropdownMenuRadioItem
                key={item.id}
                value={item.id}
                textValue={item.label}
                aria-label={tSite(item.label)}
                className="min-h-10 cursor-pointer gap-3 rounded-[3px] pr-3 data-[state=checked]:bg-surface-muted data-[state=checked]:font-medium max-sm:min-h-11"
                style={{ fontFamily: item.previewFamily }}
              >
                <span
                  aria-hidden="true"
                  className="w-6 shrink-0 text-base text-muted-foreground"
                >
                  {tSite("Aa")}
                </span>
                <span className="truncate">{tSite(item.label)}</span>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <p
        id={`${id}-help`}
        className="mt-1.5 text-xs leading-4 text-muted-foreground"
      >
        {tSite(
          "Preview your typeface. Typography CSS is available with your export.",
        )}
      </p>
    </div>
  );
}

const PREVIEW_TAB_LABELS: Record<PreviewTab, string> = {
  dashboard: "Dashboard",
  components: "Components",
  palette: "Palette",
};

function PreviewTabs() {
  const tSite = useCopy();

  return (
    <TabsList
      aria-label={tSite("Preview content")}
      className="h-10 max-w-full gap-0.5 rounded-[5px] border border-border-subtle bg-background p-0.5"
    >
      {PREVIEW_TABS.map((tab) => (
        <TabsTrigger
          key={tab}
          value={tab}
          className="min-h-8 rounded-[3px] px-2.5 text-xs data-[state=active]:bg-surface-muted data-[state=active]:text-foreground data-[state=active]:shadow-none"
        >
          {tSite(PREVIEW_TAB_LABELS[tab])}
        </TabsTrigger>
      ))}
    </TabsList>
  );
}

export function ThemeBuilder() {
  const tSite = useCopy();

  const [state, setState] = React.useState(createThemeBuilderState);
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [expanded, setExpanded] = React.useState(false);
  const [previewTab, setPreviewTab] = React.useState<PreviewTab>("dashboard");
  const [paletteSelection, setPaletteSelection] =
    React.useState<ThemePaletteSelection>({
      type: "semantic",
      role: "primary",
    });
  const [componentsView, setComponentsView] = React.useState(
    INITIAL_THEME_COMPONENTS_STATE,
  );
  const [appearance, setAppearance] =
    React.useState<AppearancePreferences>(APPEARANCE_DEFAULTS);
  const font =
    THEME_FONTS.find((item) => item.id === appearance.font) ??
    DEFAULT_THEME_FONT;
  const [previewView, setPreviewView] = React.useState(
    INITIAL_THEME_PREVIEW_VIEW,
  );
  const [inlineHeight, setInlineHeight] = React.useState(0);
  const inlinePreviewRef = React.useRef<HTMLDivElement>(null);
  const hasFieldErrors = Object.keys(state.fieldErrors).length > 0;
  const preview = state.generatedTheme.modes[state.previewMode];

  function renderPreview(fullScreen = false) {
    return (
      <TabsContent value={previewTab} className="mt-0 min-w-0">
        {previewTab === "palette" ? (
          <ThemePalette
            theme={preview}
            mode={state.previewMode}
            selection={paletteSelection}
            onSelect={setPaletteSelection}
          />
        ) : previewTab === "components" ? (
          <ThemeComponentsPreview
            theme={preview}
            mode={state.previewMode}
            fontFamily={font.previewFamily}
            appearance={appearance}
            view={componentsView}
            onViewChange={setComponentsView}
          />
        ) : (
          <ThemePreview
            mode={state.previewMode}
            theme={preview}
            fontFamily={font.previewFamily}
            appearance={appearance}
            view={previewView}
            onViewChange={setPreviewView}
            embedded
            fullScreen={fullScreen}
          />
        )}
      </TabsContent>
    );
  }

  function changeMode(mode: typeof state.previewMode) {
    setState((current) => selectThemeBuilderMode(current, mode));
  }

  return (
    <div className="space-y-6">
      <section
        id="theme-builder-workspace"
        tabIndex={-1}
        aria-label={tSite("Theme Builder workspace")}
        className="scroll-mt-[calc(var(--site-header-height,3.5rem)+1rem)] overflow-hidden rounded-xl border border-border-subtle bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle px-4 py-5 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div
              aria-hidden="true"
              className="grid h-11 w-10 shrink-0 grid-cols-[1.4fr_1fr] overflow-hidden rounded-lg border border-border-subtle"
            >
              <span
                className="row-span-2"
                style={{ backgroundColor: preview.semantic.primary.srgbHex }}
              />
              <span
                style={{ backgroundColor: preview.semantic.muted.srgbHex }}
              />
              <span
                style={{ backgroundColor: preview.semantic.background.srgbHex }}
              />
            </div>
            <div>
              <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
                {tSite("Theme workspace")}
              </h2>
              <p className="mt-1 max-w-prose text-sm text-muted-foreground">
                {tSite("Try your brand on a dashboard, then export its theme.")}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-start gap-2">
            <ThemeConfigurationControls
              state={state}
              font={font}
              appearance={appearance}
              onRestore={(configuration) => {
                setState(configuration.state);
                setAppearance(configuration.appearance);
              }}
            />
            <Button
              asChild
              size="sm"
              className="site-primary-action rounded-[5px]"
            >
              <a href="#theme-builder-export">
                {tSite("Export theme")}
                <ArrowDown aria-hidden="true" />
              </a>
            </Button>
          </div>
        </div>
        <div className="grid min-w-0 lg:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[16rem_minmax(0,1fr)]">
          <div className="border-b border-border-subtle px-4 py-3 lg:hidden">
            <Button
              type="button"
              variant="outline"
              className="w-full justify-between rounded-[5px]"
              aria-controls="theme-builder-settings-panel"
              aria-expanded={settingsOpen}
              onClick={() => setSettingsOpen((open) => !open)}
            >
              <span className="inline-flex items-center gap-2">
                <SlidersHorizontal aria-hidden="true" />
                {tSite("Theme settings")}
              </span>
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  "transition-transform motion-reduce:transition-none",
                  settingsOpen && "rotate-180",
                )}
              />
            </Button>
          </div>
          <aside
            id="theme-builder-settings-panel"
            aria-labelledby="theme-builder-settings-heading"
            className={cn(
              "min-w-0 border-b border-border-subtle bg-background p-4 lg:block lg:max-h-[min(56rem,calc(100dvh-8rem))] lg:overflow-y-auto lg:overscroll-contain lg:[scrollbar-width:thin] lg:border-r lg:border-b-0 lg:p-5",
              !settingsOpen && "hidden",
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <h3
                id="theme-builder-settings-heading"
                className="text-sm font-semibold"
              >
                {tSite("Customize your theme")}
              </h3>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="shrink-0 rounded-[5px]"
                aria-label={tSite("Reset theme")}
                onClick={() => {
                  setState(resetThemeBuilderState());
                  setAppearance(APPEARANCE_DEFAULTS);
                }}
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
              </Button>
            </div>
            <p className="mt-1 mb-5 text-xs leading-5 text-muted-foreground">
              {tSite(
                "Start with your brand color. Both modes update as you edit.",
              )}
            </p>
            <ThemeInputs
              draft={state.draft}
              errors={state.fieldErrors}
              onFieldChange={(field, value) =>
                setState((current) =>
                  updateThemeBuilderField(current, field, value),
                )
              }
            />
            <FontFamilyControl
              font={font}
              onChange={(value) =>
                setAppearance((current) => ({ ...current, font: value }))
              }
            />
            <ThemeAppearanceControls
              value={appearance}
              mode={state.previewMode}
              dashboard={previewTab === "dashboard"}
              onChange={(update) =>
                setAppearance((current) => ({ ...current, ...update }))
              }
            />
            {hasFieldErrors ? (
              <Alert
                variant="destructive"
                ariaLive="assertive"
                className="mt-4"
              >
                <AlertTitle>{tSite("Showing the last valid theme")}</AlertTitle>
                <AlertDescription>
                  {tSite(
                    "Correct the highlighted fields to update your preview and exports.",
                  )}
                </AlertDescription>
              </Alert>
            ) : null}
            {state.generationError ? (
              <Alert
                variant="destructive"
                ariaLive="assertive"
                className="mt-4"
              >
                <AlertTitle>
                  {tSite("Theme generation could not complete")}
                </AlertTitle>
                <AlertDescription>
                  {tSite(state.generationError)}
                </AlertDescription>
              </Alert>
            ) : null}
            <section
              aria-labelledby="theme-builder-presets-heading"
              className="mt-6 border-t border-border-subtle pt-5"
            >
              <h3
                id="theme-builder-presets-heading"
                className="text-xs font-medium"
              >
                {tSite("Or start with a preset")}
              </h3>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {THEME_BUILDER_PRESETS.map((preset) => {
                  const selected =
                    state.presetId === preset.value &&
                    state.draft.lightBackgroundColor.toLowerCase() ===
                      preset.draft.lightBackgroundColor;
                  return (
                    <button
                      key={preset.value}
                      type="button"
                      aria-pressed={selected}
                      title={tSite(preset.label)}
                      onClick={() =>
                        setState((current) =>
                          selectThemeBuilderPreset(current, preset.value),
                        )
                      }
                      className={cn(
                        "relative rounded-[5px] border p-2.5 text-left transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                        selected
                          ? "border-foreground bg-surface-muted"
                          : "border-border-subtle",
                      )}
                    >
                      <span aria-hidden="true" className="mb-2 flex gap-1">
                        {[
                          preset.draft.brandColor,
                          preset.draft.neutralColor,
                          preset.draft.lightBackgroundColor,
                        ].map((color, index) => (
                          <span
                            key={index}
                            className="size-3.5 rounded-[2px] border border-black/10"
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </span>
                      <span className="block text-[11px] font-medium leading-4">
                        {tSite(preset.label)}
                      </span>
                      {selected ? (
                        <Check
                          className="absolute top-2 right-2 size-3"
                          aria-hidden="true"
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </section>
            <p className="mt-5 flex items-start gap-2 text-[11px] leading-5 text-muted-foreground">
              <LockKeyhole
                aria-hidden="true"
                className="mt-1 size-3 shrink-0"
              />
              {tSite(
                "No account. No uploads. Save a configuration file to continue later.",
              )}
            </p>
          </aside>
          <div className="min-w-0 bg-surface-muted/30 p-3 sm:p-4">
            <Tabs
              value={previewTab}
              onValueChange={(value) => {
                if (PREVIEW_TABS.includes(value as PreviewTab))
                  setPreviewTab(value as PreviewTab);
              }}
            >
              <Dialog.Root
                open={expanded}
                onOpenChange={(open) => {
                  if (open)
                    setInlineHeight(
                      inlinePreviewRef.current?.getBoundingClientRect()
                        .height ?? 0,
                    );
                  setExpanded(open);
                }}
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                  {!expanded ? (
                    <PreviewTabs />
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      {tSite("Preview open in full screen")}
                    </span>
                  )}
                  <ThemeModeControl
                    value={state.previewMode}
                    onChange={changeMode}
                    action={
                      <Dialog.Trigger asChild>
                        <button
                          type="button"
                          aria-label={tSite("Open full screen preview")}
                        >
                          <Maximize2 size={14} aria-hidden="true" />
                          {tSite("Full screen")}
                        </button>
                      </Dialog.Trigger>
                    }
                  />
                </div>
                <div
                  ref={inlinePreviewRef}
                  className="overflow-hidden rounded-[5px] border border-border-subtle"
                  style={expanded ? { height: inlineHeight } : undefined}
                >
                  {tSite(!expanded ? renderPreview() : null)}
                </div>
                <Dialog.Portal>
                  <Dialog.Overlay className="fixed inset-0 z-50 bg-background" />
                  <Dialog.Content className="fixed inset-0 z-50 flex h-dvh min-w-0 flex-col overflow-hidden bg-background text-foreground outline-none">
                    <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border-subtle px-4 py-3 sm:px-6">
                      <div>
                        <Dialog.Title className="text-sm font-semibold">
                          {tSite("Theme preview")}
                        </Dialog.Title>
                        <Dialog.Description className="mt-1 text-xs text-muted-foreground">
                          {tSite("Your colors and typography · Live preview")}
                        </Dialog.Description>
                      </div>
                      {expanded ? <PreviewTabs /> : null}
                      <ThemeModeControl
                        idPrefix="theme-builder-fullscreen-mode"
                        value={state.previewMode}
                        onChange={changeMode}
                        action={
                          <Dialog.Close asChild>
                            <button type="button">
                              <Minimize2 size={14} aria-hidden="true" />
                              {tSite("Exit full screen")}
                            </button>
                          </Dialog.Close>
                        }
                      />
                    </div>
                    <div className="min-h-0 flex-1 overflow-auto overscroll-contain bg-surface-muted/30 p-2 sm:p-5">
                      <div className="mx-auto max-w-400 overflow-hidden rounded-[5px] border border-border-subtle">
                        {tSite(expanded ? renderPreview(true) : null)}
                      </div>
                    </div>
                  </Dialog.Content>
                </Dialog.Portal>
              </Dialog.Root>
            </Tabs>
          </div>
        </div>
      </section>
      <ThemeQuality theme={state.generatedTheme} />
      <ThemeOutput
        theme={state.generatedTheme}
        font={font}
        appearance={appearance}
        presetId={state.presetId}
        previewMode={state.previewMode}
      />
    </div>
  );
}
