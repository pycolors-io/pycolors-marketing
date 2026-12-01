"use client";

import { useState, useSyncExternalStore } from "react";
import { useTheme } from "fumadocs-ui/provider/base";
import type { SerializedThemeResult, ThemeMode } from "@pycolors/color-engine";
import { ThemeModeControl } from "@/components/theme-builder/theme-mode-control";
import { UiWorkspacePreview } from "./ui-workspace-preview";
import { UiConversationPreview } from "./ui-conversation-preview";

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export function UiLivePreview({
  modes,
}: Readonly<{ modes: SerializedThemeResult["modes"] }>) {
  const { resolvedTheme } = useTheme();
  const hydrated = useSyncExternalStore(
    subscribe,
    clientSnapshot,
    serverSnapshot,
  );
  const [selectedMode, setSelectedMode] = useState<ThemeMode>();
  const mode =
    selectedMode ?? (hydrated && resolvedTheme === "dark" ? "dark" : "light");

  return (
    <UiWorkspacePreview
      theme={modes[mode]}
      mode={mode}
      modeControl={
        <ThemeModeControl
          idPrefix="ui-showcase-mode"
          value={mode}
          onChange={setSelectedMode}
        />
      }
    >
      <UiConversationPreview />
    </UiWorkspacePreview>
  );
}
