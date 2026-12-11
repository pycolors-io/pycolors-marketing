import type { SiteLocale } from "@/lib/i18n/routing";
import {
  MOBILE_WELCOME_CAPTURE,
  PRODUCT_PREVIEW_MEDIA,
  WEB_PROJECT_CAPTURE,
} from "./product-preview-media";
import { projectsPackHref, projectsScreenshot } from "./projects-catalog";
import { PRODUCT_DISPLAY } from "./public-catalog";

function capture(src: string, width: number, height: number) {
  return { src, width, height };
}

export function getHomeProductMosaic(locale: SiteLocale) {
  return [
    {
      id: "starter-pro",
      label: "Starter Pro Web",
      href: PRODUCT_DISPLAY["starter-pro"].href,
      images: [
        capture(
          "/images/starters/pro/web-dashboard-landscape-dark.webp",
          1440,
          1000,
        ),
        capture(WEB_PROJECT_CAPTURE, 2880, 2000),
        capture("/images/starters/pro/billing-emerald-2x.png", 2880, 2000),
      ],
    },
    {
      id: "blocks",
      label: "Blocks",
      href: "/blocks",
      images: [
        capture(
          `/images/blocks/onboarding-checklist-${locale}-light.webp`,
          1164,
          836,
        ),
        capture(`/images/blocks/pricing-plans-${locale}-dark.webp`, 960, 582),
        capture(`/images/blocks/stats-overview-${locale}-light.webp`, 960, 582),
      ],
    },
    {
      id: "na-ai-landing",
      label: "NA-AI Landing",
      href: PRODUCT_DISPLAY["na-ai-landing"].href,
      images: [
        capture(PRODUCT_PREVIEW_MEDIA["na-ai-landing"].dark, 1440, 960),
        capture(
          "/templates/na-ai/na-ai-analytics-workspace-light.webp",
          2880,
          2000,
        ),
        capture("/templates/na-ai/pricing-preview.webp", 1440, 960),
      ],
    },
    {
      id: "ui-pro-projects",
      label: "PyColors UI Pro · Projects",
      href: projectsPackHref,
      images: [
        capture(projectsScreenshot("project-board-card", locale), 948, 622),
        capture(
          projectsScreenshot("project-overview-card", locale),
          1440,
          1060,
        ),
        capture(projectsScreenshot("project-roadmap", locale), 1200, 760),
      ],
    },
    {
      id: "starter-pro-mobile",
      label: "Starter Pro Mobile",
      href: PRODUCT_DISPLAY["starter-pro-mobile"].href,
      images: [capture(MOBILE_WELCOME_CAPTURE, 750, 1631)],
    },
  ] as const;
}
