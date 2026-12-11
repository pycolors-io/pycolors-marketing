import {
  SEMANTIC_ROLES,
  type SerializedThemeResult,
} from "@pycolors/color-engine";

import {
  APPEARANCE_RADII,
  type AppearancePreferences,
} from "@/lib/appearance-contract";
import type { ThemeFile } from "./theme-file";
import {
  DEFAULT_THEME_FONT,
  THEME_FONTS,
  type ThemeFont,
} from "./theme-typography";

export function createThemeDesignFile(
  theme: SerializedThemeResult,
  fontId: ThemeFont["id"],
  radius: AppearancePreferences["radius"],
  translate: (text: string) => string,
): ThemeFile {
  const font =
    THEME_FONTS.find(({ id }) => id === fontId) ?? DEFAULT_THEME_FONT;
  const { light, dark } = theme.modes;
  const modeName = {
    light: translate("Light mode"),
    dark: translate("Dark mode"),
  };
  const roles = SEMANTIC_ROLES.map((role) => {
    const color = light.semantic[role];
    const darkColor = dark.semantic[role];
    return `| \`--${role}\` | \`${color.srgbHex}\` / \`${color.oklch}\` | \`${darkColor.srgbHex}\` / \`${darkColor.oklch}\` |`;
  });
  const result = {
    pass: translate("Meets target"),
    fail: translate("Needs review"),
  };
  const checks = theme.contrasts.map(
    (check) =>
      `| ${modeName[check.mode]} | \`--${check.foregroundRole}\` / \`--${check.backgroundRole}\` | ${check.ratio.toFixed(2)}:1 | ${check.target.minimumRatio}:1 | ${result[check.status]} |`,
  );

  const content = [
    "# DESIGN.md",
    "",
    translate("Brand guide generated from the current Theme Builder export."),
    "",
    `## ${translate("Color tokens")}`,
    "",
    translate(
      "Use the semantic CSS variables in components. The table shows the sRGB fallback and OKLCH value for each mode.",
    ),
    "",
    `| ${translate("Token")} | ${modeName.light} | ${modeName.dark} |`,
    "| --- | --- | --- |",
    ...roles,
    "",
    `## ${translate("Typography and radius")}`,
    "",
    `- ${translate("Typeface")} ${font.label}`,
    `- \`--font-sans\` · \`${font.family}\``,
    `- \`--radius\` · \`${APPEARANCE_RADII[radius]}\``,
    font.asset
      ? `- ${translate("Font asset")} \`${font.asset}\` · ${font.weight}`
      : `- ${translate("Use the system font stack. No font file is needed.")}`,
    "",
    `## ${translate("Focus and contrast")}`,
    "",
    translate(
      "Use the ring token for visible keyboard focus. Preserve the focus indicator on interactive controls and check it on each surrounding surface.",
    ),
    "",
    `| ${translate("Mode")} | ${translate("Foreground / background")} | ${translate("Ratio")} | ${translate("Target")} | ${translate("Result")} |`,
    "| --- | --- | ---: | ---: | --- |",
    ...checks,
    "",
    `## ${translate("Visual checks before shipping")}`,
    "",
    `- ${translate("Review real screens in light and dark mode, including hover, disabled and error states.")}`,
    `- ${translate("Navigate the complete flow by keyboard. Check visible focus, overlays and contrast over actual content.")}`,
    `- ${translate("These token-pair measurements are a starting point. Verify accessibility in the finished interface.")}`,
    "",
  ].join("\n");

  return { content, fileName: "DESIGN.md", mediaType: "text/markdown" };
}
