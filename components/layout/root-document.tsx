import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import clientKeys from "@/messages/client-keys.json";
import fr from "@/messages/fr.json";
import { docsUI } from "@/lib/i18n/docs";
import { DEFAULT_SITE_STYLE } from "@/lib/marketing-styles";
import { standalonePreviewPattern } from "@/lib/blocks/catalog";
import {
  PRODUCT_STYLE_NAMES,
  SITE_STYLE_STORAGE_KEY,
} from "@/lib/product-style";
import { Analytics } from "@vercel/analytics/react";

import "@/app/global.css";
import "@/app/mono.css";
import { geistSans, geistMono } from "@/app/fonts";
import { JsonLd } from "@/components/seo/json-ld";
import {
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
  SITE_DESCRIPTION,
  SITE_DEFAULT_OG_IMAGE,
  SITE_DEFAULT_TWITTER_IMAGE,
} from "@/lib/seo/website";
import { PrivacyConsentBanner } from "@/components/privacy/privacy-consent-banner";
import { SiteAppearanceProvider } from "@/components/layout/site-appearance-provider";
import { ConsentGatedGtm } from "@/components/privacy/consent-gated-gtm";

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;
const clientFrenchMessages = {
  site: Object.fromEntries(
    clientKeys.map((key) => [key, fr.site[key as keyof typeof fr.site]]),
  ),
};

export const baseMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  creator: SITE_NAME,
  publisher: SITE_NAME,
  icons: {
    icon: [
      { url: "/favicon.ico?v=17", sizes: "16x16 32x32 48x48" },
      { url: "/favicon.svg?v=17", type: "image/svg+xml" },
      { url: "/favicon.png?v=17", type: "image/png", sizes: "64x64" },
    ],
    apple: [{ url: "/apple-touch-icon.png?v=17", sizes: "180x180" }],
  },
  manifest: "/manifest.webmanifest?v=17",
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    images: [SITE_DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [SITE_DEFAULT_TWITTER_IMAGE],
  },
};

const siteJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      alternateName: ["PyColors UI", "pycolors.io"],
      inLanguage: ["en", "fr"],
      publisher: {
        "@id": `${SITE_URL}/#organization`,
      },
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/logo.png?v=17`,
        width: 512,
        height: 512,
      },
      sameAs: ["https://github.com/pycolors-io"],
    },
  ],
};

export function RootDocument({
  children,
  locale = "en",
}: {
  children: React.ReactNode;
  locale?: "en" | "fr";
}) {
  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable}`}
      data-scroll-behavior="smooth"
      data-site-palette="graphite"
      data-marketing-style={DEFAULT_SITE_STYLE}
      data-site-style={DEFAULT_SITE_STYLE}
    >
      {/* eslint-disable-next-line @next/next/no-head-element -- Resolve the saved appearance before the first paint. */}
      <head>
        <script
          id="site-appearance-init"
          src="/site-appearance.js"
          data-styles={Object.keys(PRODUCT_STYLE_NAMES).join(" ")}
          data-storage-key={SITE_STYLE_STORAGE_KEY}
          data-standalone-preview-path={standalonePreviewPattern}
          async
          blocking="render"
        />
        <JsonLd id="pycolors-site" data={siteJsonLd} />
      </head>

      <body className="flex min-h-screen flex-col">
        <NextIntlClientProvider
          locale={locale}
          timeZone="UTC"
          messages={locale === "fr" ? clientFrenchMessages : { site: {} }}
        >
          <SiteAppearanceProvider
            i18n={docsUI.provider(locale)}
            standalonePreviewPattern={standalonePreviewPattern}
          >
            {children}
            <ConsentGatedGtm gtmId={GTM_ID} />
            <PrivacyConsentBanner locale={locale} />
          </SiteAppearanceProvider>
          <Analytics />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
