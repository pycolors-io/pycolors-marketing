import type { ComponentProps } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider, useLocale } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BlockCatalogCard } from "@/app/[locale]/(site)/blocks/catalog-cards";
import { CatalogMeasurement } from "@/components/analytics/catalog-measurement";
import { DocsCommercialLinks } from "@/components/analytics/docs-commercial-links";
import { BlockNextStep } from "@/components/marketing/blocks/block-next-step";
import { catalogEntries } from "@/lib/blocks/discovery";
import { localizedHref, type SiteLocale } from "@/lib/i18n/routing";
import { storePrivacyConsent } from "@/lib/privacy-consent";
import en from "@/messages/en.json";
import fr from "@/messages/fr.json";

const browser = window as Window & { dataLayer?: Record<string, unknown>[] };

vi.unmock("next-intl");
vi.unmock("@/lib/i18n/use-copy");

vi.mock("@/lib/i18n/navigation", () => ({
  Link: WrappedLink,
}));

function WrappedLink({ href, ...props }: ComponentProps<"a">) {
  const locale = useLocale() === "fr" ? "fr" : "en";
  return <a {...props} href={href ? localizedHref(href, locale) : href} />;
}

function show(locale: SiteLocale, child: React.ReactNode) {
  return render(
    <NextIntlClientProvider
      locale={locale}
      timeZone="UTC"
      messages={locale === "fr" ? fr : en}
    >
      <div
        onClick={(event) => {
          if (event.target instanceof Element && event.target.closest("a"))
            event.preventDefault();
        }}
      >
        {child}
      </div>
    </NextIntlClientProvider>,
  );
}

const journeys = [
  [
    "data/data-table",
    "projects",
    "/docs/guides/projects#saved-views-and-kanban",
    "Try saved views and Kanban in Projects",
    "Essayer les vues enregistrées et le Kanban dans Projects",
  ],
  [
    "account/workspace-members",
    "starter-pro",
    "/docs/starter-pro/local-development#explore-the-isolated-demo",
    "Explore member roles in Starter Pro Web",
    "Découvrir les rôles dans Starter Pro Web",
  ],
  [
    "commerce/billing-overview",
    "starter-pro",
    "/docs/starter-pro/billing-testing",
    "Open the Starter Pro Web Stripe guide",
    "Ouvrir le guide Stripe de Starter Pro Web",
  ],
] as const;

afterEach(() => {
  cleanup();
  localStorage.clear();
  history.replaceState(null, "", "/");
  delete browser.dataLayer;
});

describe.each(["en", "fr"] as const)("%s contextual Block links", (locale) => {
  it.each(journeys)(
    "measures one product event on each surface for %s",
    (id, product, destination, enLabel, frLabel) => {
      const entry = catalogEntries.find(
        (item) => item.access === "free" && item.id === id,
      );
      if (!entry || entry.access !== "free")
        throw new Error("Missing free Block");
      const label = locale === "fr" ? frLabel : enLabel;
      const cases = [
        { path: "/blocks", surface: "blocks" },
        { path: `/blocks/${entry.category}`, surface: "block-detail" },
        { path: entry.guideHref, surface: "block-docs" },
      ] as const;

      for (const { path, surface } of cases) {
        history.replaceState(null, "", localizedHref(path, locale));
        delete browser.dataLayer;
        storePrivacyConsent("denied");
        const mounted =
          surface === "block-docs"
            ? show(
                locale,
                <>
                  <DocsCommercialLinks locale={locale} page={path} />
                  <BlockNextStep blockId={id} inDocs />
                </>,
              )
            : show(
                locale,
                <>
                  <CatalogMeasurement entries={catalogEntries} />
                  <BlockCatalogCard entry={entry} lead />
                </>,
              );

        if (surface !== "block-docs") {
          expect(screen.queryByRole("link", { name: label })).toBeNull();
          fireEvent.click(screen.getByRole("tab", { name: "Code" }));
          expect(
            screen.getByRole("button", {
              name: locale === "fr" ? /zip/i : "Download complete block as ZIP",
            }),
          ).toBeEnabled();
        }

        const link = screen.getByRole("link", { name: label });
        expect(link).toHaveAttribute(
          "href",
          localizedHref(destination, locale),
        );
        fireEvent.click(link);
        expect(browser.dataLayer).toBeUndefined();

        storePrivacyConsent("accepted");
        fireEvent.click(link);
        const measured = browser.dataLayer;
        expect(measured).toEqual([
          {
            event: "catalog_engagement",
            status: "product",
            catalogSurface: surface,
            entryId: id,
            categoryId: entry.category,
            access: "free",
            packId: null,
            accessFilter: null,
            targetProduct: product,
          },
        ]);

        storePrivacyConsent("denied");
        fireEvent.click(link);
        expect(measured).toHaveLength(1);
        mounted.unmount();
      }
    },
  );
});

it("limits contextual actions to the three pilot Blocks", () => {
  const configuredIds = catalogEntries.flatMap((entry) =>
    entry.access === "free" && "nextStep" in entry.block ? [entry.id] : [],
  );
  expect(configuredIds.sort()).toEqual(journeys.map(([id]) => id).sort());
});
