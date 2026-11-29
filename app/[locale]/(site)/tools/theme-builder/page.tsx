import { MarketingBreadcrumb } from "@/components/marketing/breadcrumb";
import { MarketingHeroBand } from "@/components/marketing/hero-band";
import { MarketingCardIllustration } from "@/components/marketing/card-illustration";
import { localizePageMetadata } from "@/lib/i18n/metadata";
import { useCopy } from "@/lib/i18n/use-copy";
import { Link } from "@/lib/i18n/navigation";
import type { Metadata } from "next";
import { ArrowRight, BookOpen, Check, LockKeyhole } from "lucide-react";
import { SiteButton as Button } from "@/components/site-button";

import { Container } from "@/components/container";
import { UiSectionNav } from "@/components/marketing/ui-section-nav";
import { PageHero } from "@/components/marketing/page-hero";
import { MarketingSectionShell } from "@/components/marketing/section-shell";
import { ThemeBuilder } from "@/components/theme-builder/theme-builder";
import styles from "@/components/marketing/catalogue-hub.module.css";
import {
  THEME_BUILDER_DESCRIPTION,
  THEME_BUILDER_PATH,
  THEME_BUILDER_TITLE,
} from "@/components/theme-builder/theme-builder-launch";

const metadata: Metadata = {
  title: { absolute: THEME_BUILDER_TITLE },
  description: THEME_BUILDER_DESCRIPTION,
  alternates: {
    canonical: THEME_BUILDER_PATH,
  },
  openGraph: {
    title: THEME_BUILDER_TITLE,
    description: THEME_BUILDER_DESCRIPTION,
    url: THEME_BUILDER_PATH,
    siteName: "PyColors",
    type: "website",
    images: ["/seo/og-main.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: THEME_BUILDER_TITLE,
    description: THEME_BUILDER_DESCRIPTION,
    images: ["/seo/twitter-main.png"],
  },
};

export default function ThemeBuilderPage() {
  const tSite = useCopy();

  return (
    <main
      id="content"
      tabIndex={-1}
      className={`bg-background text-foreground ${styles.cataloguePage} ${styles.themeProductPage}`}
    >
      <MarketingHeroBand tone="cool">
        <Container
          className={`marketing-page-intro ${styles.themeImmersiveIntro}`}
        >
          <UiSectionNav
            active="themes"
            breadcrumb={<MarketingBreadcrumb route="/tools/theme-builder" />}
          />
          <div className={styles.themeImmersiveGrid}>
            <div className={styles.themeImmersiveCopy}>
              <PageHero
                className={styles.themeImmersiveHero}
                variant="compact"
                align="left"
                badges={[{ label: "Theme Builder", variant: "outline" }]}
                title={tSite("Your brand. Your theme.")}
                description={tSite(
                  "Turn your brand color into a complete light and dark theme. Try it on real PyColors components, then take the tokens into your app.",
                )}
                contentClassName="mx-0 max-w-2xl"
              />
              <Button
                asChild
                variant="outline"
                className={`w-fit shrink-0 rounded-full ${styles.themeGuideAction}`}
              >
                <Link href="/docs/ui/theming">
                  <BookOpen aria-hidden="true" />
                  {tSite("Theming guide")}
                </Link>
              </Button>
            </div>
            <div className={styles.themeImmersiveVisual}>
              <MarketingCardIllustration kind="tokens" />
            </div>
          </div>
          <div
            className={`mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted-foreground ${styles.proofStrip} ${styles.themeProductProof}`}
          >
            <span className="inline-flex items-center gap-2">
              <Check className="size-3.5" aria-hidden="true" />
              {tSite("Free, no account needed")}
            </span>
            <span className="inline-flex items-center gap-2">
              <Check className="size-3.5" aria-hidden="true" />
              {tSite("Light and dark included")}
            </span>
            <span className="inline-flex items-center gap-2">
              <LockKeyhole className="size-3.5" aria-hidden="true" />
              {tSite("Your colors stay in your browser")}
            </span>
          </div>
        </Container>
      </MarketingHeroBand>

      <MarketingSectionShell
        aria-label={tSite("Theme customization workspace")}
        spacing="compact"
        width="full"
        className={`pb-12 lg:pb-16 ${styles.themeWorkspaceChapter} ${styles.themeImmersiveWorkspace}`}
      >
        <Container>
          <div className={styles.themeWorkbenchFrame}>
            <ThemeBuilder />
          </div>
        </Container>
      </MarketingSectionShell>

      <section className="border-t border-border-subtle">
        <Container className={`py-10 lg:py-14 ${styles.themeGuideContainer}`}>
          <div
            className={`grid gap-5 lg:grid-cols-2 ${styles.guideCards} ${styles.themeGuideCards} ${styles.themeImmersiveGuides}`}
          >
            <section aria-labelledby="theme-builder-integration-heading">
              <p className="text-xs font-medium text-muted-foreground">
                {tSite("From preview to product")}
              </p>
              <h2
                id="theme-builder-integration-heading"
                className="mt-2 text-xl font-semibold tracking-heading"
              >
                {tSite("Make it part of your app.")}
              </h2>
              <ol className="mt-5 list-decimal space-y-3 pl-5 text-sm leading-6 text-muted-foreground">
                <li>
                  {tSite("Install ")}
                  <code>@pycolors/tokens</code> {tSite(" and import")}
                  {tSite(" ")}
                  <code>@pycolors/tokens/tokens.css</code>{" "}
                  {tSite(" once in your global stylesheet.")}
                </li>
                <li>
                  {tSite(
                    "Paste your generated overrides after that import. Keep the existing Tailwind v4 ",
                  )}
                  <code>@theme inline</code> {tSite(" bridge.")}
                </li>
                <li>
                  {tSite("Use semantic utilities and public ")}
                  <code>@pycolors/ui</code>
                  {tSite(" ")}
                  {tSite("imports, then check your screens in both modes.")}
                </li>
              </ol>
              <Link
                href="/docs/ui/theming"
                className={`mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring ${styles.themeImmersiveGuideLink}`}
              >
                {tSite("Read the theming guide")}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </section>
            <section
              aria-labelledby="theme-builder-limitations-heading"
              className="border-t border-border-subtle pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8"
            >
              <p className="text-xs font-medium text-muted-foreground">
                {tSite("Before you ship")}
              </p>
              <h2
                id="theme-builder-limitations-heading"
                className="mt-2 text-xl font-semibold tracking-heading"
              >
                {tSite("Review it in context.")}
              </h2>
              <p className="mt-4 text-sm leading-6 text-muted-foreground">
                {tSite(
                  "Theme Builder is contrast-aware, not an accessibility certification. Review generated values in the real interface before shipping.",
                )}
              </p>
              <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm leading-6 text-muted-foreground">
                <li>
                  {tSite("Brand perception across your product and audience.")}
                </li>
                <li>{tSite("Complete component and page context.")}</li>
                <li>
                  {tSite("Color-vision deficiencies and non-color cues.")}
                </li>
                <li>{tSite("States communicated only by color.")}</li>
                <li>{tSite("Real focus, hover, and disabled contexts.")}</li>
              </ul>
            </section>
          </div>
        </Container>
      </section>
    </main>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return localizePageMetadata(metadata, "/tools/theme-builder", locale);
}
