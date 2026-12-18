import { MarketingBreadcrumb } from "@/components/marketing/breadcrumb";
import { localizePageMetadata } from "@/lib/i18n/metadata";
import { useCopy } from "@/lib/i18n/use-copy";
import { Link } from "@/lib/i18n/navigation";
import type { Metadata } from "next";
import {
  ArrowRight,
  ArrowUpRight,
  AppWindow,
  Code2,
  LayoutGrid,
  Layers3,
  MessageSquare,
  MousePointer2,
  Palette,
  PanelsTopLeft,
  PanelTop,
  ShieldCheck,
  Table2,
  Terminal,
  TextCursorInput,
} from "lucide-react";
import { SiteButton as Button } from "@/components/site-button";
import { SCALE_STEPS } from "@pycolors/color-engine";
import { DynamicCodeBlock } from "fumadocs-ui/components/dynamic-codeblock";
import { Container } from "@/components/container";
import { PageHero } from "@/components/marketing/page-hero";
import { MarketingSectionHeader } from "@/components/marketing/section-header";
import { MarketingCheckItem } from "@/components/marketing/check-item";
import { UiSectionNav } from "@/components/marketing/ui-section-nav";
import { MarketingSectionNav } from "@/components/marketing/section-nav";
import { UiLivePreview } from "@/components/marketing/ui-live-preview";
import { CopyableCommand } from "@/components/docs/copyable-command";
import { createThemeBuilderState } from "@/components/theme-builder/theme-builder-state";
import { UI_VERSION, formatVersion } from "@/lib/version";
import { UI_EXPLORER_URL } from "@/lib/docs/ui-explorer";
import { uiComponentGroups } from "@/lib/docs/ui-component-groups";
import { cn } from "@pycolors/ui";
import styles from "@/components/marketing/catalogue-hub.module.css";
import frame from "@/components/marketing/framed-page.module.css";
import framed from "./ui-framed.module.css";
import directoryStyles from "./ui-directory.module.css";
import { ComponentSpecimen } from "./components/component-specimen";
import { UiGuideDirectory } from "./ui-guide-directory";
import { UiProjectsShowcase } from "./ui-projects-showcase";
import { UiProjectPlayground } from "./ui-project-playground";

const title = "PyColors UI — Open-source React library";
const description =
  "PyColors UI is an open-source library of accessible components and color tokens for tables, forms and chat interfaces.";
const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/ui" },
  openGraph: {
    title,
    description,
    url: "/ui",
    siteName: "PyColors",
    type: "website",
    images: ["/seo/og-main.png"],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/seo/twitter-main.png"],
  },
};

const componentGroups = [
  {
    title: "Actions",
    preview: "button",
    icon: MousePointer2,
    description: "Make the next step clear.",
    links: [
      ["Button", "button"],
      ["Dropdown Menu", "dropdown-menu"],
      ["Tabs", "tabs"],
    ],
  },
  {
    title: "Forms",
    preview: "input",
    icon: TextCursorInput,
    description: "Collect input with clear feedback.",
    links: [
      ["Input", "input"],
      ["Checkbox", "checkbox"],
      ["Textarea", "textarea"],
      ["Password Input", "password-input"],
      ["NativeSelect", "native-select"],
    ],
  },
  {
    title: "Overlays",
    preview: "dialog",
    icon: PanelsTopLeft,
    description: "Keep focused tasks in context.",
    links: [
      ["Dialog", "dialog"],
      ["Sheet", "sheet"],
    ],
  },
  {
    title: "Data",
    preview: "table",
    icon: Table2,
    description: "Organize records and navigation.",
    links: [
      ["Table", "table"],
      ["Pagination", "pagination"],
    ],
  },
  {
    title: "Feedback",
    preview: "alert",
    icon: MessageSquare,
    description: "Show progress, results, and next steps.",
    links: [
      ["Alert", "alert"],
      ["Toast", "toast"],
      ["Empty State", "empty-state"],
      ["Skeleton", "skeleton"],
    ],
  },
  {
    title: "Structure",
    preview: "card",
    icon: LayoutGrid,
    description: "Give every screen a shared language.",
    links: [
      ["Card", "card"],
      ["Badge", "badge"],
      ["Separator", "separator"],
    ],
  },
] as const;

const nextSteps = [
  {
    title: "Compose an assistant interface",
    accent: "ui",
    icon: MessageSquare,
    href: "#conversation-primitives",
    label: "Try conversation primitives",
  },
  {
    title: "Compose a screen",
    accent: "ui",
    icon: Layers3,
    href: "/ui/patterns",
    label: "Explore patterns",
  },
  {
    title: "Launch a landing page",
    accent: "template",
    icon: PanelTop,
    href: "/templates/kitebase",
    product: "templates",
    label: "Explore Kitebase, free",
  },
  {
    title: "Start with an app",
    accent: "free",
    icon: AppWindow,
    href: "/starters/free",
    label: "Explore Starter Free",
  },
  {
    title: "Connect the business layer",
    accent: "web",
    icon: ShieldCheck,
    href: "/starters/pro",
    product: "starter-pro",
    label: "Explore Starter Pro",
  },
] as const;

const textLink =
  "inline-flex min-h-11 items-center gap-2 text-sm font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const uiPageSections = [
  { href: "#ui-preview", label: "Preview" },
  { href: "#ui-components", label: "Components" },
  { href: "#ui-pro-components", label: "UI Pro" },
  { href: "#ui-themes", label: "Theme Builder" },
  { href: "#ui-install", label: "Installation" },
  { href: "#ui-next", label: "Next steps" },
] as const;

const saveButtonCode = `import { Button } from "@pycolors/ui";

export function SaveButton() {
  return <Button>Save changes</Button>;
}`;

export default function UiPage() {
  const tSite = useCopy();

  const { generatedTheme } = createThemeBuilderState();
  return (
    <main
      id="content"
      tabIndex={-1}
      className={cn(
        "bg-background text-foreground focus:outline-none",
        styles.cataloguePage,
        styles.uiPage,
        frame.page,
        frame.medium,
        framed.page,
      )}
    >
      <Container>
        <div className={frame.frame}>
          <header className={frame.hero}>
            <div className={framed.heroNav}>
              <UiSectionNav
                active="overview"
                breadcrumb={<MarketingBreadcrumb route="/ui" />}
              />
            </div>
            <div className={cn(styles.uiPackageMeta, framed.packageMeta)}>
              <a
                href="https://www.npmjs.com/package/@pycolors/ui"
                target="_blank"
                rel="noopener noreferrer"
                aria-description={tSite("Opens in a new tab")}
              >
                <code>@pycolors/ui</code>{" "}
                <span>{formatVersion(UI_VERSION)}</span>
              </a>
              <span>{tSite("MIT license")}</span>
              <a
                href="https://github.com/pycolors-io/pycolors-ui"
                target="_blank"
                rel="noopener noreferrer"
                aria-description={tSite("Opens in a new tab")}
              >
                GitHub
                <ArrowUpRight aria-hidden="true" className="size-3" />
              </a>
            </div>
            <PageHero
              className={framed.pageHero}
              composition="original"
              variant="compact"
              align="center"
              title="Build your React interface"
              titleAccent="React"
              description={tSite(description)}
              actionsClassName={styles.uiHeroActions}
              actions={
                <>
                  <Button asChild className="site-primary-action">
                    <Link href="/docs/ui/installation">
                      {tSite("Install PyColors UI")}
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </Button>
                  <a
                    href={UI_EXPLORER_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-description={tSite("Opens in a new tab")}
                    className={styles.uiHeroLink}
                  >
                    {tSite("UI Explorer")}
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                  <a href="#ui-preview" className={styles.uiHeroLink}>
                    {tSite("Live demo")}
                  </a>
                </>
              }
            />
          </header>
          <div className={cn(frame.band, framed.workbench)}>
            <span className={frame.cross} aria-hidden="true" />
            <div className={framed.playgroundCell}>
              <UiProjectPlayground />
            </div>
            <nav
              className={cn(directoryStyles.showroomIndex, framed.indexCell)}
              data-mono-accent="ui"
              aria-label={tSite("Browse components")}
            >
              <h2>{tSite("Browse components")}</h2>
              <ul>
                {uiComponentGroups.map(
                  ({ id, title, icon: Icon, components }) => (
                    <li
                      key={id}
                      className={directoryStyles.familyColor}
                      data-family={id}
                    >
                      <Link
                        href={`/ui/components#${id}`}
                        prefetch={false}
                        data-mono-product-link
                      >
                        <Icon aria-hidden="true" size={17} />
                        <span>
                          <strong>{tSite(title)}</strong>
                          <small>
                            {components
                              .slice(0, 3)
                              .map(([name]) => tSite(name))
                              .join(" · ")}
                          </small>
                        </span>
                        <ArrowUpRight aria-hidden="true" size={15} />
                      </Link>
                    </li>
                  ),
                )}
              </ul>
            </nav>
          </div>
          <div
            className={cn(
              styles.uiPreviewWorkspace,
              frame.band,
              framed.previewBand,
            )}
          >
            <span className={frame.cross} aria-hidden="true" />
            <div className={styles.uiProductBar}>
              <Container className={styles.uiProductBarInner}>
                <span className={styles.uiIndexLabel} aria-hidden="true">
                  {tSite("On this page")}
                </span>
                <MarketingSectionNav
                  items={uiPageSections.map((item) => ({
                    ...item,
                    label: tSite(item.label),
                  }))}
                  label="On this page"
                  classNames={{
                    sectionNavIndex: styles.uiNavSupplement,
                    sectionNavPosition: styles.uiNavSupplement,
                  }}
                />
              </Container>
            </div>

            <section
              id="ui-preview"
              tabIndex={-1}
              aria-label={tSite("Try PyColors UI")}
              className={`marketing-section marketing-section-divided ${styles.uiSection} ${styles.uiPreviewChapter}`}
            >
              <Container className={framed.previewContent}>
                <UiLivePreview modes={generatedTheme.modes} />
              </Container>
            </section>
          </div>

          <section
            id="ui-components"
            tabIndex={-1}
            aria-labelledby="ui-components-heading"
            className={cn(styles.uiSection, frame.band, framed.visualSection)}
          >
            <span className={frame.cross} aria-hidden="true" />
            <div>
              <MarketingSectionHeader
                align="left"
                titleId="ui-components-heading"
                className={framed.sectionHeader}
                title={tSite("Component guides")}
                description={tSite(
                  "Try an example, then open a component guide for its API and usage.",
                )}
                action={
                  <Link href="/ui/components" className={textLink}>
                    {tSite("Browse all components")}
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </Link>
                }
              />
              <UiGuideDirectory
                groups={componentGroups.map((group) => ({
                  id: group.title,
                  title: tSite(group.title),
                  description: tSite(group.description),
                  icon: <group.icon aria-hidden="true" size={16} />,
                  specimen: <ComponentSpecimen slug={group.preview} />,
                  example: group.preview,
                  links: group.links.map(([label, slug]) => ({
                    label: tSite(label),
                    slug,
                  })),
                }))}
              />
              <div className={directoryStyles.packRow}>
                <p>{tSite("Looking for project views and workflows?")}</p>
                <Link
                  href="/ui/components#projects-components"
                  className={textLink}
                >
                  {tSite("Explore Projects components in UI Pro")}
                  <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                </Link>
              </div>
            </div>
          </section>

          <div className={framed.wrapped}>
            <span className={frame.cross} aria-hidden="true" />
            <UiProjectsShowcase />
          </div>

          <section
            id="ui-themes"
            tabIndex={-1}
            aria-labelledby="ui-themes-heading"
            className={cn(styles.uiSection, frame.band, framed.flush)}
          >
            <span className={frame.cross} aria-hidden="true" />
            <div className={cn(framed.cells, styles.uiThemeFrame)}>
              <div
                className={cn(
                  "flex flex-col justify-center",
                  framed.cell,
                  styles.uiThemeIntro,
                )}
              >
                <Palette
                  aria-hidden="true"
                  className={cn(
                    "mb-4 size-5 text-muted-foreground",
                    framed.cellIcon,
                  )}
                />
                <p className="text-xs font-medium text-muted-foreground">
                  {tSite("Your colors, across every surface")}
                </p>
                <MarketingSectionHeader
                  align="left"
                  className="mt-2 mb-0"
                  titleId="ui-themes-heading"
                  title={tSite("Create your light and dark themes.")}
                  description={tSite(
                    "Choose your brand color, neutrals, and typography in Theme Builder. Explore the palette, try it on components or a dashboard, and export CSS or JSON for both modes.",
                  )}
                />
                <ul className={styles.uiThemeCapabilities}>
                  {["Brand colors", "Neutral surfaces", "Typography"].map(
                    (label) => (
                      <MarketingCheckItem key={label} className="text-xs">
                        {tSite(label)}
                      </MarketingCheckItem>
                    ),
                  )}
                </ul>
                <div className={styles.uiThemeActions}>
                  <Button
                    asChild
                    className={`site-primary-action ${styles.uiThemeAction}`}
                  >
                    <Link href="/tools/theme-builder">
                      {tSite("Open Theme Builder")}
                    </Link>
                  </Button>
                  <Link href="/docs/ui/theming" className={textLink}>
                    {tSite("Theming guide")}
                  </Link>
                </div>
              </div>
              <div className={styles.uiThemePreview}>
                <div className={styles.uiPaletteHeader}>
                  <p className="text-sm font-medium">
                    {tSite("One palette. Two modes.")}
                  </p>
                  <span className="text-xs text-muted-foreground">
                    {tSite("Violet preset")}
                  </span>
                </div>
                {(["light", "dark"] as const).map((mode) => (
                  <div
                    key={mode}
                    className={cn(styles.uiModeSample, framed.radius5)}
                    style={{
                      backgroundColor:
                        generatedTheme.modes[mode].semantic.background.srgbHex,
                      color:
                        generatedTheme.modes[mode].semantic.foreground.srgbHex,
                      borderColor:
                        generatedTheme.modes[mode].semantic.border.srgbHex,
                    }}
                  >
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <p className="text-sm font-medium">
                        {tSite(mode === "light" ? "Light mode" : "Dark mode")}
                      </p>
                      <span
                        className="text-[11px]"
                        style={{
                          color:
                            generatedTheme.modes[mode].semantic[
                              "muted-foreground"
                            ].srgbHex,
                        }}
                      >
                        {tSite("12 accent shades")}
                      </span>
                    </div>
                    <div
                      role="img"
                      aria-label={tSite(
                        "Twelve generated {value0}-mode accent shades",
                        { value0: mode },
                      )}
                      className="grid h-12 grid-cols-12 gap-1"
                    >
                      {SCALE_STEPS.map((step) => (
                        <span
                          key={step}
                          className="min-w-0 rounded-[3px] border border-black/10"
                          style={{
                            backgroundColor:
                              generatedTheme.modes[mode].scales.accent[step]
                                .srgbHex,
                          }}
                        />
                      ))}
                    </div>
                    <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3">
                      {(
                        [
                          ["background", "Surface color"],
                          ["foreground", "Text"],
                          ["primary", "Primary"],
                        ] as const
                      ).map(([role, label]) => (
                        <span
                          key={role}
                          className="inline-flex items-center gap-2 text-[11px]"
                        >
                          <span
                            aria-hidden="true"
                            className="size-3 rounded-full border"
                            style={{
                              backgroundColor:
                                generatedTheme.modes[mode].semantic[role]
                                  .srgbHex,
                              borderColor:
                                generatedTheme.modes[mode].semantic.border
                                  .srgbHex,
                            }}
                          />
                          {tSite(label)}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
                <p className={styles.uiPaletteNote}>
                  {tSite(
                    "Preview your palette and review color contrast in Theme Builder before using it in your app.",
                  )}
                </p>
              </div>
            </div>
          </section>

          <section
            id="ui-install"
            tabIndex={-1}
            aria-labelledby="ui-install-heading"
            className={cn(styles.uiSection, frame.band, framed.flush)}
          >
            <span className={frame.cross} aria-hidden="true" />
            <div className={cn(framed.cells, styles.uiInstallFrame)}>
              <div className={cn(framed.cell, styles.uiInstallIntro)}>
                <Terminal
                  aria-hidden="true"
                  className={cn(
                    "mb-4 size-5 text-muted-foreground",
                    framed.cellIcon,
                  )}
                />
                <p className="text-xs font-medium text-muted-foreground">
                  {tSite("From preview to your project")}
                </p>
                <MarketingSectionHeader
                  align="left"
                  className="mt-2 mb-0"
                  titleId="ui-install-heading"
                  title={tSite("Start with one component.")}
                  description={tSite(
                    "Add the components and tokens to your React or Next.js app. Follow the installation guide to configure Tailwind v4, then build your first screen.",
                  )}
                />
                <ol className={styles.uiInstallSteps}>
                  {[
                    {
                      title: "Install the packages",
                      detail: "Add the components and shared color tokens.",
                    },
                    {
                      title: "Connect your styles",
                      detail: "Load the token CSS and configure Tailwind v4.",
                    },
                    {
                      title: "Build your first screen",
                      detail: "Import a component and check both color modes.",
                    },
                  ].map((step, index) => (
                    <li key={step.title} className="flex items-start gap-4">
                      <span
                        className={cn(
                          "grid size-7 shrink-0 place-items-center rounded-[5px] border border-border-subtle bg-surface-muted/40 font-mono text-[11px] text-muted-foreground",
                          framed.radius5,
                        )}
                      >
                        {tSite(String(index + 1).padStart(2, "0"))}
                      </span>
                      <div>
                        <p className="text-sm font-medium leading-7">
                          {tSite(step.title)}
                        </p>
                        <p className="mt-0.5 text-xs leading-6 text-muted-foreground">
                          {tSite(step.detail)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
                <Link
                  href="/docs/ui/installation"
                  className={`${textLink} mt-7`}
                >
                  {tSite("Read the installation guide")}
                  {tSite("  ")}
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </div>
              <div className={styles.uiCodeStage}>
                <CopyableCommand
                  command="pnpm add @pycolors/ui @pycolors/tokens"
                  className={cn(styles.uiCommand, framed.radius5)}
                />
                <div className={styles.uiCodeBody}>
                  <DynamicCodeBlock
                    lang="tsx"
                    code={saveButtonCode}
                    options={{
                      themes: { light: "github-light", dark: "github-dark" },
                    }}
                    codeblock={{
                      title: "save-button.tsx",
                      icon: (
                        <Code2 aria-hidden="true" className="size-4 shrink-0" />
                      ),
                      allowCopy: true,
                      keepBackground: true,
                      className: cn(styles.uiCodeFigure, framed.radius5),
                      viewportProps: {
                        "aria-label": "Button usage example",
                        className: styles.uiCodeViewport,
                      },
                    }}
                  />
                  <div className={styles.uiCodeNote}>
                    {tSite(
                      "After the stylesheet setup in the installation guide.",
                    )}
                    {tSite("  ")}
                    <Link
                      href="/docs/ui/button"
                      className="font-medium text-foreground underline underline-offset-4"
                    >
                      {tSite("Button documentation")}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section
            id="ui-next"
            tabIndex={-1}
            aria-labelledby="ui-next-heading"
            className={cn(styles.uiSection, frame.band, framed.section)}
          >
            <span className={frame.cross} aria-hidden="true" />
            <div className={framed.split}>
              <MarketingSectionHeader
                align="left"
                className={cn(
                  directoryStyles.nextHeading,
                  framed.sectionHeader,
                )}
                titleId="ui-next-heading"
                title={tSite("Patterns, examples and starters")}
                action={
                  <Link href="/ui/examples" className={textLink}>
                    {tSite("See product examples")}
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </Link>
                }
              />
              <ul className={directoryStyles.paths}>
                {nextSteps.map((item) => (
                  <li key={item.href} data-mono-accent={item.accent}>
                    <item.icon aria-hidden="true" />
                    <h3>{tSite(item.title)}</h3>
                    <Link
                      href={item.href}
                      data-mono-product-link
                      data-catalog-action={
                        "product" in item ? "product" : undefined
                      }
                      data-catalog-product={
                        "product" in item ? item.product : undefined
                      }
                    >
                      {tSite(item.label)}
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      </Container>
    </main>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return localizePageMetadata(metadata, "/ui", locale);
}
