"use client";

import { useTheme } from "fumadocs-ui/provider/base";

/** next-themes resolves the saved preference independently of a forced theme. */
export function useEffectiveTheme() {
  const { forcedTheme, resolvedTheme } = useTheme();
  return forcedTheme ?? resolvedTheme;
}
