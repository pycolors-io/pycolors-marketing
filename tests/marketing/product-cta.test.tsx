import { fireEvent, render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import StarterFreePage from "@/app/[locale]/(site)/starters/free/page";
import TemplatesPage from "@/app/[locale]/(site)/templates/page";
import KitebasePage from "@/app/[locale]/(site)/templates/kitebase/page";
import NaAiTemplatePage from "@/app/[locale]/(site)/templates/na-ai-landing/page";
import UiPage from "@/app/[locale]/(site)/ui/page";
import { CatalogMeasurement } from "@/components/analytics/catalog-measurement";
import { catalogEntries } from "@/lib/blocks/discovery";
import { localizedHref } from "@/lib/i18n/routing";
import { storePrivacyConsent } from "@/lib/privacy-consent";
import en from "@/messages/en.json";
import fr from "@/messages/fr.json";

vi.unmock("next-intl");
vi.unmock("@/lib/i18n/use-copy");
vi.unmock("@/lib/i18n/navigation");

const browser = window as Window & { dataLayer?: unknown[] };
const templateLinks = { "/ui": "ui", "/starters/pro": "starter-pro" } as const;
const pages = [
  {
    path: "/ui",
    Page: UiPage,
    surface: "ui",
    products: {
      "/templates/kitebase": "templates",
      "/starters/pro": "starter-pro",
    },
    ignored: ["#conversation-primitives", "/starters/free"],
  },
  {
    path: "/templates",
    Page: TemplatesPage,
    surface: "templates",
    products: { "/blocks": "blocks" },
    ignored: ["/pricing", "/starters"],
  },
  {
    path: "/templates/kitebase",
    Page: KitebasePage,
    surface: "templates",
    products: templateLinks,
    ignored: ["/starters/free", "https://kitebase.pycolors.io"],
  },
  {
    path: "/templates/na-ai-landing",
    Page: NaAiTemplatePage,
    surface: "templates",
    products: templateLinks,
    ignored: ["#template-preview", "/tools/theme-builder"],
  },
  {
    path: "/starters/free",
    Page: StarterFreePage,
    surface: "starter",
    products: {
      ...templateLinks,
      "/blocks": "blocks",
      "/starters/pro#free-vs-pro": "starter-pro",
    },
    ignored: ["/docs/starter", "https://starter-demo.pycolors.io"],
  },
] as const;

afterEach(() => {
  localStorage.clear();
  history.replaceState(null, "", "/");
  delete browser.dataLayer;
  vi.unstubAllGlobals();
});

describe.each(["en", "fr"] as const)("%s product links", (locale) => {
  it.each(pages)(
    "measures each eligible CTA once on $path",
    ({ Page, path, surface, products, ignored }) => {
      vi.stubGlobal("fetch", vi.fn());
      // The UI preview contains a Radix checkbox which measures its native input.
      vi.stubGlobal(
        "ResizeObserver",
        class {
          observe() {}
          unobserve() {}
          disconnect() {}
        },
      );
      history.replaceState(
        null,
        "",
        localizedHref(path, locale) + "?ref=private#private",
      );
      const { container } = render(
        <NextIntlClientProvider
          locale={locale}
          timeZone="UTC"
          messages={locale === "fr" ? fr : en}
        >
          <div onClickCapture={(event) => event.preventDefault()}>
            <CatalogMeasurement entries={catalogEntries} />
            <Page />
          </div>
        </NextIntlClientProvider>,
      );
      function click(href: string) {
        const target = localizedHref(href, locale);
        const link = container.querySelector(`a[href="${target}"]`);
        if (!link) throw new Error(`Missing product journey link: ${target}`);
        fireEvent.click(link);
      }

      const destinations = Object.keys(products);
      destinations.forEach(click);
      storePrivacyConsent("accepted");
      ignored.forEach(click);
      expect(browser.dataLayer).toBeUndefined();
      destinations.forEach(click);
      storePrivacyConsent("denied");
      destinations.forEach(click);
      expect(browser.dataLayer).toStrictEqual(
        Object.values(products).map((targetProduct) => ({
          event: "catalog_engagement",
          status: "product",
          catalogSurface: surface,
          targetProduct,
          entryId: null,
          categoryId: null,
          access: null,
          packId: null,
          accessFilter: null,
        })),
      );
    },
  );
});
