"use client";

import { useCopy } from "@/lib/i18n/use-copy";
import {
  APPEARANCE_DEFAULTS,
  type AppearancePreferences,
} from "@/lib/appearance-contract";

import * as React from "react";
import { ChevronDown, FolderOpen, Link2, Save, X } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastViewport,
} from "@pycolors/ui";
import { SiteButton as Button } from "@/components/site-button";
import type { ThemeBuilderState } from "./theme-builder-state";
import type { ThemeFont } from "./theme-typography";
import { downloadThemeFile } from "./theme-file";
import { copyThemeOutput } from "./copy-button";
import { createThemeShareLink, readThemeShareLink } from "./theme-share-link";
import {
  createThemeConfigurationFile,
  MAX_THEME_CONFIGURATION_BYTES,
  THEME_CONFIGURATION_SIZE_ERROR,
  parseThemeConfiguration,
  type RestoredThemeConfiguration,
} from "./theme-configuration";

export function ThemeConfigurationControls({
  state,
  font,
  appearance = APPEARANCE_DEFAULTS,
  onRestore,
}: Readonly<{
  state: ThemeBuilderState;
  font: ThemeFont;
  appearance?: AppearancePreferences;
  onRestore: (configuration: RestoredThemeConfiguration) => void;
}>) {
  const tSite = useCopy();

  const input = React.useRef<HTMLInputElement>(null);
  const operation = React.useRef(0);
  const currentEditor = React.useRef({ state, font, appearance, onRestore });
  const [manualLink, setManualLink] = React.useState<{
    url: string;
    state: ThemeBuilderState;
    appearance: AppearancePreferences;
    font: ThemeFont;
  } | null>(null);
  const [reading, setReading] = React.useState(false);
  const [notice, setNotice] = React.useState({
    message: "",
    error: false,
    id: 0,
  });
  const [noticeOpen, setNoticeOpen] = React.useState(false);
  const hasErrors =
    Object.keys(state.fieldErrors).length > 0 || !!state.generationError;
  React.useEffect(
    () => () => {
      operation.current += 1;
    },
    [],
  );
  React.useEffect(() => {
    currentEditor.current = { state, font, appearance, onRestore };
  }, [state, font, appearance, onRestore]);

  function showNotice(next: { message: string; error: boolean }) {
    setNotice((previous) => ({ ...next, id: previous.id + 1 }));
    setNoticeOpen(true);
  }

  const lastHash = React.useRef<string | null>(null);
  React.useEffect(() => {
    function sync() {
      const { hash } = window.location;
      if (hash === lastHash.current) return;
      lastHash.current = hash;
      const restored = readThemeShareLink(hash);
      if (!restored) return;
      if (!restored.ok) {
        showNotice({ message: restored.message, error: true });
        return;
      }
      operation.current += 1;
      setReading(false);
      currentEditor.current.onRestore(restored.value);
      showNotice({ message: "Shared theme opened.", error: false });
      const workspace = document.getElementById("theme-builder-workspace");
      workspace?.focus({ preventScroll: true });
      workspace?.scrollIntoView?.();
    }
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  async function shareConfiguration() {
    let url: string | null;
    try {
      const configuration = createThemeConfigurationFile(
        state,
        font,
        appearance,
      );
      url = createThemeShareLink(window.location.href, configuration.content);
    } catch {
      showNotice({
        message: "The theme link could not be created.",
        error: true,
      });
      return;
    }
    if (!url) {
      showNotice({
        message:
          "This theme is too large to share by link. Save the configuration as a file.",
        error: true,
      });
      return;
    }
    try {
      if ((await copyThemeOutput(url)).kind === "success") {
        setManualLink(null);
        showNotice({ message: "Theme link copied.", error: false });
        return;
      }
    } catch {
      // Some browser policies block access to the clipboard object itself.
    }
    setManualLink({ url, state, font, appearance });
    showNotice({
      message: "Select the link to copy it manually.",
      error: false,
    });
  }

  function saveConfiguration() {
    try {
      downloadThemeFile(createThemeConfigurationFile(state, font, appearance));
      showNotice({
        message:
          "Configuration download requested. Keep the file to reopen your theme.",
        error: false,
      });
    } catch {
      showNotice({
        message: "The configuration could not be downloaded. Please try again.",
        error: true,
      });
    }
  }

  async function openConfiguration(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    const current = ++operation.current;
    if (file.size > MAX_THEME_CONFIGURATION_BYTES) {
      showNotice({
        message: THEME_CONFIGURATION_SIZE_ERROR,
        error: true,
      });
      setReading(false);
      return;
    }
    setReading(true);
    setNoticeOpen(false);
    try {
      const result = parseThemeConfiguration(await file.text());
      if (current !== operation.current) return;
      if (
        currentEditor.current.state !== state ||
        currentEditor.current.font !== font ||
        currentEditor.current.appearance !== appearance
      ) {
        showNotice({
          message:
            "Your settings changed while this file was opening. Open it again to apply the configuration.",
          error: true,
        });
        return;
      }
      if (!result.ok) {
        showNotice({ message: result.message, error: true });
        return;
      }
      onRestore(result.value);
      showNotice({
        message:
          "Configuration opened. Theme and appearance settings restored.",
        error: false,
      });
    } catch {
      if (current === operation.current)
        showNotice({
          message: "This file could not be read. Your theme has not changed.",
          error: true,
        });
    } finally {
      if (current === operation.current) setReading(false);
    }
  }

  return (
    <div
      role="group"
      aria-label={tSite("Theme configuration")}
      className="flex min-w-0 flex-col gap-2"
    >
      <div className="flex items-center gap-1.5 sm:flex-wrap sm:gap-2">
        <input
          ref={input}
          type="file"
          accept=".json,application/json"
          aria-label={tSite("Open theme configuration file")}
          hidden
          onChange={openConfiguration}
        />
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="min-w-11 rounded-[5px] sm:hidden"
              disabled={reading}
            >
              {tSite("File")}
              <ChevronDown aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" collisionPadding={8}>
            <DropdownMenuItem
              className="min-h-11"
              onSelect={() => input.current?.click()}
              disabled={reading}
            >
              <FolderOpen aria-hidden="true" />
              {tSite("Open configuration")}
            </DropdownMenuItem>
            <DropdownMenuItem
              className="min-h-11"
              onSelect={saveConfiguration}
              disabled={hasErrors || reading}
            >
              <Save aria-hidden="true" />
              {tSite("Save configuration")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="hidden rounded-[5px] sm:inline-flex"
          disabled={reading}
          onClick={() => input.current?.click()}
        >
          <FolderOpen aria-hidden="true" />
          {tSite(reading ? "Opening…" : "Open configuration")}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="hidden rounded-[5px] sm:inline-flex"
          disabled={hasErrors || reading}
          aria-describedby={
            hasErrors ? "theme-configuration-invalid" : undefined
          }
          onClick={saveConfiguration}
        >
          <Save aria-hidden="true" />
          {tSite("Save configuration")}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-[5px]"
          disabled={hasErrors || reading}
          aria-describedby={
            hasErrors ? "theme-configuration-invalid" : undefined
          }
          aria-label={[tSite("Share"), tSite("Copy theme link")].join(" — ")}
          onClick={shareConfiguration}
        >
          <Link2 aria-hidden="true" />
          <span className="sm:hidden">{tSite("Share")}</span>
          <span className="hidden sm:inline">{tSite("Copy theme link")}</span>
        </Button>
      </div>
      {manualLink &&
      manualLink.state === state &&
      manualLink.appearance === appearance &&
      manualLink.font === font ? (
        <label className="grid w-0 min-w-full gap-1 text-xs">
          {tSite("Theme link")}
          <input
            type="text"
            readOnly
            value={manualLink.url}
            onFocus={(event) => event.currentTarget.select()}
            className="h-9 min-w-0 rounded border border-input bg-background px-2 text-sm focus-visible:outline-2 focus-visible:outline-ring"
          />
        </label>
      ) : null}
      {hasErrors ? (
        <p
          id="theme-configuration-invalid"
          className="w-0 min-w-full text-xs text-muted-foreground"
        >
          {tSite(
            "Finish the highlighted fields before saving a configuration.",
          )}
        </p>
      ) : null}
      <ToastProvider>
        <Toast
          key={notice.id}
          open={noticeOpen}
          onOpenChange={setNoticeOpen}
          role={notice.error ? "alert" : "status"}
          variant={notice.error ? "destructive" : "default"}
          duration={notice.error ? Infinity : 6000}
          className="rounded-[5px]"
        >
          <ToastDescription className="min-w-0 text-sm leading-6">
            {tSite(notice.message)}
          </ToastDescription>
          <ToastClose asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="shrink-0"
              aria-label={tSite("Dismiss configuration notification")}
            >
              <X aria-hidden="true" />
            </Button>
          </ToastClose>
        </Toast>
        <ToastViewport
          label={tSite("Theme configuration notifications")}
          className="fixed right-4 bottom-4 z-50 m-0 flex w-96 max-w-[calc(100vw-2rem)] list-none flex-col gap-2 p-0 outline-none"
        />
      </ToastProvider>
    </div>
  );
}
