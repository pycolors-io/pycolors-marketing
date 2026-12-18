"use client";

import { useCopy } from "@/lib/i18n/use-copy";
import { Link } from "@/lib/i18n/navigation";
import {
  APPEARANCE_DEFAULTS,
  APPEARANCE_RADII,
  type AppearancePreferences,
  type AppearancePalette,
} from "@/lib/appearance-contract";
import { createStarterProAppearanceFile } from "./starter-pro-appearance-file";
import { useState } from "react";
import { ArrowRight, Code2 } from "lucide-react";
import { useEffectiveTheme } from "@/lib/use-effective-theme";

import {
  serializeTheme,
  type ExportFormat,
  type SerializedThemeResult,
} from "@pycolors/color-engine";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  cn,
} from "@pycolors/ui";
import { SiteButton as Button } from "@/components/site-button";

import { CopyButton } from "./copy-button";
import { DownloadButton } from "./download-button";
import { PLOTLY_EXAMPLE } from "./plotly-example";
import { PythonGuideLink } from "./python-guide-link";
import { createThemeDesignFile } from "./theme-design-file";
import type { ThemeFile } from "./theme-file";
import { HighlightedThemeCode } from "./theme-code-highlighter";
import type {
  ThemeCodeColorScheme,
  ThemeCodeLanguage,
} from "./theme-code-highlighter-types";
import { THEME_BUILDER_CTA_LINKS } from "./theme-builder-launch";
import {
  createTypographyCss,
  DEFAULT_THEME_FONT,
  type ThemeFont,
} from "./theme-typography";

type ThemeOutputProps = Readonly<{
  theme: SerializedThemeResult;
  font?: ThemeFont;
  appearance?: AppearancePreferences;
  presetId?: AppearancePalette | null;
  previewMode?: "light" | "dark";
}>;

type OutputArtifact = ThemeFile & Readonly<{ error?: string }>;

function outputArtifact(
  theme: SerializedThemeResult,
  format: ExportFormat,
): OutputArtifact {
  const result = serializeTheme(theme, format);
  if (result.ok) {
    const base = theme.input.slug ?? "pycolors-theme";
    const names: Record<ExportFormat, string> = {
      css: base,
      "tailwind-v4": `${base}.tailwind`,
      json: `${base}.tokens`,
      python: "theme",
    };
    return {
      content: result.value.content,
      mediaType: result.value.mediaType,
      fileName: names[format] + result.value.suggestedFileExtension,
    };
  }

  return {
    content: "",
    mediaType: "text/plain",
    fileName: "",
    error: result.errors.map((error) => error.message).join(" "),
  };
}

type CodePanelProps = Readonly<{
  title: string;
  content: string;
  language?: ThemeCodeLanguage;
  active: boolean;
  colorScheme: ThemeCodeColorScheme;
}>;

function CodePanel({
  title,
  content,
  language,
  active,
  colorScheme,
}: CodePanelProps) {
  const tSite = useCopy();

  return (
    <div
      data-theme-builder-code-panel
      className="min-w-0 overflow-hidden rounded-[5px] border border-border-subtle bg-white text-black dark:border-white/15 dark:bg-black dark:text-white"
    >
      <div className="flex flex-col gap-3 border-b border-border-subtle px-4 py-3 sm:flex-row sm:items-center sm:justify-between dark:border-white/15">
        <div className="space-y-0.5">
          <p className="text-sm font-medium">{tSite(title)}</p>
          <p className="text-xs text-muted-foreground dark:text-white/65">
            {tSite("Complete output for light and dark modes.")}
          </p>
        </div>
      </div>
      <pre
        data-theme-builder-code
        tabIndex={0}
        aria-label={
          language
            ? tSite("{value0} output. Selectable code.", { value0: title })
            : tSite("{value0} output. Selectable text.", { value0: title })
        }
        className="max-h-105 max-w-full overflow-auto p-4 font-mono text-xs leading-6 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        {language ? (
          <HighlightedThemeCode
            content={content}
            language={language}
            active={active}
            colorScheme={colorScheme}
          />
        ) : (
          <code>{content}</code>
        )}
      </pre>
    </div>
  );
}

const exportTabs = [
  "css",
  "tailwind-v4",
  "json",
  "design-md",
  "python",
] as const;
type ExportTab = (typeof exportTabs)[number];
const pythonFiles = ["theme", "plotly"] as const;
type PythonFile = (typeof pythonFiles)[number];

const EXPORT_FORMAT_LABELS: Record<ExportTab, string> = {
  css: "CSS",
  "tailwind-v4": "Tailwind v4",
  json: "JSON",
  "design-md": "DESIGN.md",
  python: "Python",
};

const CODE_LANGUAGES: Record<ExportTab, ThemeCodeLanguage | undefined> = {
  css: "css",
  "tailwind-v4": "css",
  json: "json",
  "design-md": undefined,
  python: "python",
};

type IntegrationStep = string | Readonly<{ instruction: string; code: string }>;

const INTEGRATION_STEPS: Record<ExportTab, readonly IntegrationStep[]> = {
  css: [
    "Keep the PyColors token import in your global stylesheet.",
    "Paste the generated override after that import so it wins predictably.",
    "Review one light and one dark product screen before committing.",
  ],
  "tailwind-v4": [
    "Import @pycolors/tokens/tokens.css once in your global stylesheet.",
    "Place the generated override after the import and keep the existing @theme inline bridge.",
    "Use semantic utilities and PyColors UI components normally.",
  ],
  json: [
    "Store this evidence alongside your design-token source of truth.",
    "Consume the serialized modes and semantic roles without rebuilding values.",
    "Keep the contrast records available for design review and regression checks.",
  ],
  "design-md": [
    "Keep DESIGN.md beside your theme files.",
    "Use the semantic colors and typography from the guide.",
    "Review the focus and contrast checks in your finished interface.",
  ],
  python: [
    "Save theme.py next to your script.",
    { instruction: "Import both modes.", code: "from theme import THEMES" },
    {
      instruction: "Read a color by mode and role.",
      code: 'THEMES["dark"]["primary"]',
    },
  ],
};

const PLOTLY_STEPS: readonly IntegrationStep[] = [
  {
    instruction: "Set up Plotly in that folder on macOS or Linux.",
    code: "python3 -m venv .venv\nsource .venv/bin/activate\npython -m pip install plotly",
  },
  {
    instruction: "Run the command for your preferred mode.",
    code: "python plotly_example.py --mode light\npython plotly_example.py --mode dark",
  },
  {
    instruction: "Open the matching report offline in your browser.",
    code: "report-light.html\nreport-dark.html",
  },
];

function isExportTab(value: string): value is ExportTab {
  return (exportTabs as readonly string[]).includes(value);
}

/** Display engine-owned export artifacts without rebuilding semantic values. */
export function ThemeOutput({
  theme,
  font = DEFAULT_THEME_FONT,
  appearance = APPEARANCE_DEFAULTS,
  presetId = null,
  previewMode = "light",
}: ThemeOutputProps) {
  const tSite = useCopy();

  const resolvedTheme = useEffectiveTheme();
  const [activeFormat, setActiveFormat] = useState<ExportTab>("css");
  const [pythonFile, setPythonFile] = useState<PythonFile>("theme");
  const [codeVisible, setCodeVisible] = useState(false);
  const themeArtifact: OutputArtifact =
    activeFormat === "design-md"
      ? createThemeDesignFile(theme, font.id, appearance.radius, tSite)
      : outputArtifact(theme, activeFormat);
  const error = themeArtifact.error;
  const isPlotly = activeFormat === "python" && pythonFile === "plotly";
  const activeArtifact = isPlotly ? PLOTLY_EXAMPLE : themeArtifact;
  const steps = isPlotly ? PLOTLY_STEPS : INTEGRATION_STEPS[activeFormat];
  const codeColorScheme: ThemeCodeColorScheme =
    resolvedTheme === "light" ? "light" : "dark";
  const activeFormatLabel = EXPORT_FORMAT_LABELS[activeFormat];
  const typographyCss =
    createTypographyCss(font) +
    `
:root {
  --radius: ${APPEARANCE_RADII[appearance.radius]};
}
`;
  const starterConfig = createStarterProAppearanceFile(
    theme,
    { ...appearance, font: font.id },
    presetId,
    previewMode,
  );
  const fileBase = theme.input.slug ?? "pycolors-theme";

  const actions = !error ? (
    <div
      key={isPlotly ? "plotly" : activeFormat}
      className={cn(
        "grid items-start gap-2 sm:flex sm:flex-wrap max-sm:[&_button]:w-full",
        !isPlotly && "grid-cols-[3fr_2fr] lg:shrink-0",
      )}
    >
      <DownloadButton
        file={themeArtifact}
        pythonDownload={
          activeFormat === "python" ? "theme_download_requested" : undefined
        }
        errorMessage={
          isPlotly
            ? "Download could not start. To copy theme.py, select Theme colors."
            : undefined
        }
        label={tSite("Download {value0}", {
          value0:
            activeFormat === "python"
              ? themeArtifact.fileName
              : activeFormatLabel,
        })}
      />
      {isPlotly ? (
        <DownloadButton
          file={PLOTLY_EXAMPLE}
          pythonDownload="plotly_download_requested"
          label={tSite("Download {value0}", {
            value0: PLOTLY_EXAMPLE.fileName,
          })}
        />
      ) : null}
      <CopyButton
        value={activeArtifact.content}
        label={
          isPlotly
            ? tSite("Copy Plotly example")
            : tSite("Copy {value0}", { value0: activeFormatLabel })
        }
        className="flex-col items-start gap-1.5"
        statusClassName="max-w-64 empty:sr-only"
        buttonClassName="rounded-[5px] border-foreground bg-foreground text-background hover:bg-foreground/90 hover:text-background"
      />
    </div>
  ) : null;

  return (
    <section
      id="theme-builder-export"
      tabIndex={-1}
      aria-labelledby="theme-builder-output-heading"
      className="min-w-0 scroll-mt-24 overflow-hidden rounded-[5px] border border-border-subtle bg-background"
    >
      <div className="flex flex-col gap-4 border-b border-border-subtle p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2
            id="theme-builder-output-heading"
            className="text-lg font-semibold tracking-tight"
          >
            {tSite("Export your theme")}
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            {tSite(
              "Color tokens for both modes, with separate font and radius CSS. Copy or download your files. Nothing is uploaded.",
            )}
          </p>
        </div>
        {activeFormat !== "python" ? actions : null}
      </div>
      <Tabs
        value={activeFormat}
        onValueChange={(value) => {
          if (isExportTab(value)) setActiveFormat(value);
        }}
        className="min-w-0 px-5 pt-5 sm:px-6 sm:pt-6"
      >
        <TabsList
          size="sm"
          aria-label={tSite("Export format")}
          className="h-auto max-w-full flex-wrap justify-start gap-1"
        >
          {exportTabs.map((format) => (
            <TabsTrigger
              key={format}
              value={format}
              size="sm"
              className="motion-reduce:transition-none max-sm:min-h-11 max-sm:grow max-sm:basis-1/4 max-sm:px-1 [@media(pointer:coarse)]:min-h-11"
            >
              {EXPORT_FORMAT_LABELS[format]}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="css">
          <p className="text-sm leading-6 text-muted-foreground">
            {tSite("CSS variables for ")}
            <code>:root</code> {tSite(" and ")}
            <code>.dark</code>
            {tSite(". Paste after your PyColors token import.")}
          </p>
        </TabsContent>
        <TabsContent value="tailwind-v4">
          <p className="text-sm leading-6 text-muted-foreground">
            {tSite("Use the existing Tailwind v4 semantic utilities and")}
            {tSite(" ")}
            <code>@theme inline</code> {tSite(" bridge with your new colors.")}
          </p>
        </TabsContent>
        <TabsContent value="json">
          <p className="text-sm leading-6 text-muted-foreground">
            {tSite(
              "Both modes, color scales, semantic roles, contrast checks, and generation notes in one file.",
            )}
          </p>
        </TabsContent>
        <TabsContent value="design-md">
          <p className="text-sm leading-6 text-muted-foreground">
            {tSite(
              "A Markdown guide to your colors, typography, focus and contrast checks.",
            )}
          </p>
        </TabsContent>
        <TabsContent value="python" tabIndex={-1}>
          <Tabs
            value={pythonFile}
            onValueChange={(value) => {
              if (value === "theme" || value === "plotly") setPythonFile(value);
            }}
          >
            <TabsList
              aria-label={tSite("Python file")}
              className="h-auto w-full justify-start gap-3 rounded-none border-b border-border-subtle bg-transparent p-0"
            >
              {pythonFiles.map((file) => (
                <TabsTrigger
                  key={file}
                  value={file}
                  size="sm"
                  className="rounded-none border-b-2 border-transparent px-2 whitespace-normal motion-reduce:transition-none data-[state=active]:border-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none max-sm:min-h-11 max-sm:flex-1 [@media(pointer:coarse)]:min-h-11"
                >
                  {tSite(file === "theme" ? "Theme colors" : "Plotly example")}
                </TabsTrigger>
              ))}
            </TabsList>
            {pythonFiles.map((file) => (
              <TabsContent
                key={file}
                value={file}
                tabIndex={-1}
                className="space-y-3"
              >
                <p className="text-sm leading-6 text-muted-foreground">
                  {tSite(
                    file === "plotly"
                      ? "Save both files in the same folder to create an interactive CSV quality report with sample data."
                      : "Use light and dark semantic colors as sRGB hex values in Python 3. No packages required.",
                  )}
                </p>
                {file === pythonFile ? actions : null}
                <PythonGuideLink />
              </TabsContent>
            ))}
          </Tabs>
        </TabsContent>
      </Tabs>

      {error ? (
        <Alert variant="destructive" ariaLive="assertive" className="m-5">
          <AlertTitle>{tSite("Export could not be prepared")}</AlertTitle>
          <AlertDescription>
            {activeFormat === "python"
              ? tSite("Check the theme colors and try exporting Python again.")
              : tSite(error)}
          </AlertDescription>
        </Alert>
      ) : (
        <div className="space-y-5 p-5 sm:p-6">
          <section
            aria-labelledby="theme-builder-integration-checklist-heading"
            className="border-y border-border-subtle py-5"
          >
            <h3
              id="theme-builder-integration-checklist-heading"
              className="text-xs font-medium"
            >
              {tSite("Integration checklist")}
            </h3>
            <ol
              className={cn(
                "mt-3 grid gap-4",
                isPlotly ? "lg:grid-cols-3" : "md:grid-cols-3",
              )}
            >
              {steps.map((step, index) => (
                <li
                  key={typeof step === "string" ? step : step.instruction}
                  className="flex gap-3 text-xs leading-5 text-muted-foreground"
                >
                  <span className="grid size-5 shrink-0 place-items-center rounded-full border border-border-subtle text-[10px] font-medium">
                    {tSite(index + 1)}
                  </span>
                  {typeof step === "string" ? (
                    <span>{tSite(step)}</span>
                  ) : (
                    <span className="min-w-0">
                      {tSite(step.instruction)}
                      <code className="block whitespace-pre-wrap wrap-anywhere text-foreground [font-variant-ligatures:none]">
                        {step.code}
                      </code>
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </section>

          <div>
            <Button
              type="button"
              variant="ghost"
              className="rounded-[5px]"
              aria-expanded={codeVisible}
              aria-controls="theme-builder-generated-code"
              onClick={() => setCodeVisible((visible) => !visible)}
            >
              <Code2 aria-hidden="true" />
              {tSite(
                codeVisible ? "Hide generated code" : "View generated code",
              )}
            </Button>
            <div
              id="theme-builder-generated-code"
              hidden={!codeVisible}
              className="mt-3"
            >
              <CodePanel
                key={isPlotly ? "plotly" : activeFormat}
                title={
                  isPlotly ? PLOTLY_EXAMPLE.fileName : tSite(activeFormatLabel)
                }
                content={activeArtifact.content}
                language={CODE_LANGUAGES[activeFormat]}
                active={codeVisible}
                colorScheme={codeColorScheme}
              />
            </div>
          </div>

          <section
            aria-labelledby="theme-builder-typography-heading"
            className="rounded-[5px] border border-border-subtle p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3
                  id="theme-builder-typography-heading"
                  className="text-sm font-medium"
                >
                  {tSite("Typography and radius")}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  {tSite(font.label)} ·{" "}
                  {tSite(APPEARANCE_RADII[appearance.radius])}{" "}
                  {tSite(" radius · Copy separately from your color tokens.")}
                </p>
              </div>
              <div className="flex flex-wrap items-start gap-2">
                <DownloadButton
                  file={{
                    content: typographyCss,
                    mediaType: "text/css",
                    fileName: `${fileBase}.typography.css`,
                  }}
                  label={tSite("Download typography CSS")}
                />
                <CopyButton
                  value={typographyCss}
                  label={tSite("Copy typography CSS")}
                  buttonClassName="rounded-[5px]"
                />
              </div>
            </div>
            {font.asset ? (
              <p className="mt-3 text-xs leading-5 text-muted-foreground">
                {tSite("Save the font in")}
                {tSite(" ")}
                <code className="break-all">public{font.asset}</code>
                {tSite(", then add this CSS after your token imports.")}
                {tSite(" ")}
                <a
                  href={font.asset}
                  download
                  className="font-medium text-foreground underline underline-offset-4"
                >
                  {tSite("Download font")}
                </a>
                {font.license ? (
                  <>
                    {tSite(" ")}·{tSite(" ")}
                    <a
                      href={font.license}
                      download
                      className="font-medium text-foreground underline underline-offset-4"
                    >
                      {tSite("Font license")}
                    </a>
                  </>
                ) : null}
              </p>
            ) : (
              <p className="mt-3 text-xs leading-5 text-muted-foreground">
                {tSite(
                  "Uses your visitor's system fonts. No font file is needed. Add this CSS after your token imports.",
                )}
              </p>
            )}
            <details className="mt-3">
              <summary className="w-fit cursor-pointer rounded text-xs font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
                {tSite("View typography CSS")}
              </summary>
              <pre
                tabIndex={0}
                aria-label="Typography CSS output"
                className="mt-3 overflow-auto rounded-[4px] border border-border-subtle bg-surface-muted p-4 font-mono text-xs leading-6 focus-visible:outline-2 focus-visible:outline-ring"
              >
                <code>{typographyCss}</code>
              </pre>
            </details>
          </section>

          <section
            aria-labelledby="theme-builder-starter-heading"
            className="rounded-[4px] border border-border-subtle p-4 sm:p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="max-w-xl">
                <h3
                  id="theme-builder-starter-heading"
                  className="text-sm font-medium"
                >
                  {tSite("Use in Starter Pro")}
                </h3>
                <p className="mt-2 text-xs leading-5 text-muted-foreground">
                  {tSite("Replace ")}
                  <code>config/appearance.ts</code>{" "}
                  {tSite(
                    " with this file, restart your app, then reset Customize to apply the product defaults. Colors, typography and dashboard settings are included.",
                  )}
                </p>
              </div>
              <DownloadButton
                file={starterConfig}
                label={tSite("Download Starter Pro config")}
              />
            </div>
          </section>

          <nav
            aria-label={tSite("Continue with your theme")}
            className="flex flex-col gap-x-6 gap-y-1 border-t border-border-subtle pt-4 sm:flex-row sm:flex-wrap"
          >
            {THEME_BUILDER_CTA_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="inline-flex min-h-11 items-center gap-2 text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                {tSite(link.label)}
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            ))}
          </nav>
        </div>
      )}
    </section>
  );
}
