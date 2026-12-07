import { localizedHref, type SiteLocale } from "@/lib/i18n/routing";
import { SITE_URL } from "@/lib/seo/website";

const siteHost = new URL(SITE_URL).host;

export function getProductPreviewAddress(href: string, locale: SiteLocale) {
  return siteHost + localizedHref(href, locale);
}

/**
 * Verified, repository-owned product captures used in commercial discovery.
 * These are example interfaces, not evidence of customer activity or deployment.
 */
export const PRODUCT_PREVIEW_MEDIA = {
  "na-ai-landing": {
    light: "/templates/na-ai/landing-light.webp",
    dark: "/templates/na-ai/landing-dark.webp",
    alt: "NA-AI Landing template homepage",
    caption: "Landing page template · Demo",
  },
  "starter-free": {
    light: "/images/starters/free/product-preview/dashboard-light.png",
    dark: "/images/starters/free/product-preview/dashboard-dark.png",
    alt: "Starter Free dashboard with example projects and metrics",
    caption: "Runnable frontend · Mock data",
  },
  "starter-pro": {
    light: "/images/starters/pro/dashboard-pycolors-2x.png",
    dark: "/images/starters/pro/dashboard-dark-pycolors-2x.png",
    alt: "Starter Pro dashboard with sample projects and workspace metrics",
    caption: "SaaS foundation · Demo workspace",
  },
} as const;

export type ProductPreviewId = keyof typeof PRODUCT_PREVIEW_MEDIA;

/** The portrait is captured from the native iOS build, including in the bundle. */
export const MOBILE_WELCOME_CAPTURE = "/images/starters/mobile/native-ios.webp";
export const WEB_PROJECT_CAPTURE =
  "/images/starters/pro/project-work-coral-2x.png";
