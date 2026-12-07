import { MarketingBreadcrumb } from "@/components/marketing/breadcrumb";
import { localizePageMetadata } from "@/lib/i18n/metadata";
import { useCopy } from "@/lib/i18n/use-copy";
import { Link } from "@/lib/i18n/navigation";
import type { Metadata } from "next";
import { ArrowRight, BookOpen, Check, LockKeyhole } from "lucide-react";

import { Container } from "@/components/container";
import { UiSectionNav } from "@/components/marketing/ui-section-nav";
import { ThemeBuilder } from "@/components/theme-builder/theme-builder";
import styles from "@/components/marketing/catalogue-hub.module.css";
import { MarketingLinkButton } from "@/components/marketing/cta-panel";
import frame from "@/components/marketing/framed-page.module.css";
import framed from "./theme-builder-framed.module.css";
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
      data-mono-accent="tool"
      tabIndex={-1}
      className={`${frame.page} ${frame.medium} ${styles.cataloguePage} ${styles.themeProductPage}`}
    >
      <Container>
        <div className={frame.frame}>
          <header className={`${frame.hero} ${framed.hero}`}>
            <div className={framed.nav}>
              <UiSectionNav
                active="themes"
                breadcrumb={
                  <MarketingBreadcrumb route="/tools/theme-builder" />
                }
              />
            </div>
            <h1 className={frame.heroTitle}>
              {tSite("Build a theme from one color.")}
            </h1>
            <p className={frame.heroDescription}>
              {tSite(
                "Choose a palette or bring your brand color. Try it on PyColors components and export the tokens for your project.",
              )}
            </p>
            <div className={frame.heroActions}>
              <MarketingLinkButton>
                <a href="#theme-builder-workspace">
                  {tSite("Create a theme")}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </a>
              </MarketingLinkButton>
              <MarketingLinkButton variant="outline">
                <Link href="/docs/ui/theming">
                  <BookOpen className="size-4" aria-hidden="true" />
                  {tSite("Theming guide")}
                </Link>
              </MarketingLinkButton>
            </div>
          </header>

          <section
            aria-label={tSite("Theme customization workspace")}
            className={`${frame.band} ${framed.workspace}`}
          >
            <span className={frame.cross} aria-hidden="true" />
            <ThemeBuilder />
            <div className={framed.proof}>
              <span>
                <Check className="size-3.5" aria-hidden="true" />
                {tSite("Free, no account needed")}
              </span>
              <span>
                <Check className="size-3.5" aria-hidden="true" />
                {tSite("Light and dark included")}
              </span>
              <span>
                <LockKeyhole className="size-3.5" aria-hidden="true" />
                {tSite("Your colors stay in your browser")}
              </span>
            </div>
          </section>

          <div className={`${frame.band} ${frame.capabilityGrid}`}>
            <span className={frame.cross} aria-hidden="true" />
            <section
              aria-labelledby="theme-builder-integration-heading"
              className={frame.capability}
            >
              <p className={frame.cellLabel}>
                {tSite("From preview to product")}
              </p>
              <h2
                id="theme-builder-integration-heading"
                className={framed.cellTitle}
              >
                {tSite("Make it part of your app.")}
              </h2>
              <ol className={framed.steps}>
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
              <Link href="/docs/ui/theming" className={frame.textLink}>
                {tSite("Read the theming guide")}
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </section>
            <section
              aria-labelledby="theme-builder-limitations-heading"
              className={frame.capability}
            >
              <p className={frame.cellLabel}>{tSite("Before you ship")}</p>
              <h2
                id="theme-builder-limitations-heading"
                className={framed.cellTitle}
              >
                {tSite("Review it in context.")}
              </h2>
              <p className={frame.cellText}>
                {tSite(
                  "Theme Builder is contrast-aware, not an accessibility certification. Review generated values in the real interface before shipping.",
                )}
              </p>
              <ul className={framed.checklist}>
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
  return localizePageMetadata(metadata, "/tools/theme-builder", locale);
}
