import type { ComponentProps } from "react";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  BlockCatalogCard,
  ProCatalogCard,
} from "@/app/[locale]/(site)/blocks/catalog-cards";
import CheckoutCancelPage from "@/app/[locale]/(site)/checkout/cancel/page";
import CheckoutSuccessPage from "@/app/[locale]/(site)/checkout/success/page";
import { CatalogMeasurement } from "@/components/analytics/catalog-measurement";
import { DocsCommercialLinks } from "@/components/analytics/docs-commercial-links";
import { IntegrationDemo } from "@/components/docs/integration-demo";
import { integrationGuide } from "@/lib/blocks/measurement";
import ProjectsPackPage from "@/app/[locale]/(site)/ui-pro/projects/page";
import { navigateToCheckout } from "@/lib/api/checkout-navigation";
import { catalogEntries } from "@/lib/blocks/discovery";
import { createCopy } from "@/lib/i18n/copy-core";
import { localizedHref, type SiteLocale } from "@/lib/i18n/routing";
import { storePrivacyConsent } from "@/lib/privacy-consent";
import en from "@/messages/en.json";
import fr from "@/messages/fr.json";

const browser = window as Window & { dataLayer?: Record<string, unknown>[] };
const settings = vi.hoisted(() => {
  process.env.NEXT_PUBLIC_API_BASE_URL = "https://api.example.invalid";
  return { locale: "en" as "en" | "fr" };
});

vi.unmock("next-intl");
vi.unmock("@/lib/i18n/use-copy");
vi.mock("@/lib/i18n/server-copy", () => ({
  getCopy: async () => copy(settings.locale),
}));
vi.mock("next/navigation", () => ({
  usePathname: () => window.location.pathname,
}));
vi.mock("next/link", () => ({
  default: (props: ComponentProps<"a">) => <a {...props} />,
}));
vi.mock("@/lib/i18n/navigation", () => ({
  Link: ({ href, ...props }: ComponentProps<"a">) => (
    <a
      href={href?.startsWith("/") ? localizedHref(href, settings.locale) : href}
      {...props}
    />
  ),
}));
vi.mock("@/lib/api/checkout-navigation", () => ({
  navigateToCheckout: vi.fn(),
}));

const blockIds = [
  "data/data-table",
  "account/workspace-members",
  "commerce/billing-overview",
];
const blocks = catalogEntries.filter(
  (entry) => entry.access === "free" && blockIds.includes(entry.id),
);
const projects = catalogEntries.find(
  (entry) => entry.access === "pro" && entry.id === "projects-list",
);
const sessionId = "cs_test_catalogue947";
const destination = `https://checkout.example.invalid/pay/${sessionId}`;
const customerEmail = "synthetic-buyer@example.invalid";
const privateValue = "synthetic-private-form-data";

function copy(locale: SiteLocale) {
  const messages = (locale === "fr" ? fr : en).site;
  const translate = Object.assign(
    (key: string) => messages[key as keyof typeof messages] ?? key,
    { has: (key: string) => Object.hasOwn(messages, key) },
  );
  return createCopy(locale, translate);
}

function at(path: string) {
  history.replaceState(null, "", localizedHref(path, settings.locale));
}

function show(element: React.ReactNode) {
  return render(
    <NextIntlClientProvider
      locale={settings.locale}
      timeZone="UTC"
      messages={settings.locale === "fr" ? fr : en}
    >
      <div
        onClick={(event) => {
          if (event.target instanceof Element && event.target.closest("a"))
            event.preventDefault();
        }}
      >
        {element}
      </div>
    </NextIntlClientProvider>,
  );
}

function events() {
  return browser.dataLayer ?? [];
}

afterEach(() => {
  cleanup();
  localStorage.clear();
  history.replaceState(null, "", "/");
  delete browser.dataLayer;
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe.each(["en", "fr"] as const)(
  "catalogue conversion signals (%s)",
  (locale) => {
    it.each([
      [
        "/docs/guides/projects",
        "/ui-pro/components/project-board#preview",
        /Kanban/,
      ],
      [
        "/docs/guides/workspace-invitations",
        "https://demo.example/demo?destination=%2Fadmin",
        locale === "fr" ? /équipes/ : /workspace management/,
      ],
      [
        "/docs/starter-pro/billing-testing",
        "https://demo.example/demo?destination=%2Fbilling",
        locale === "fr" ? /facturation/ : /billing/,
      ],
    ] as const)(
      "counts a single consented demo request from %s",
      (path, destination, name) => {
        vi.stubEnv(
          "NEXT_PUBLIC_STARTER_PRO_DEMO_URL",
          "https://demo.example/demo",
        );
        settings.locale = locale;
        at(path + "?private=value#private");
        const guide = integrationGuide(location.pathname);
        if (!guide) throw new Error("Missing integration guide");
        show(
          <>
            <CatalogMeasurement entries={catalogEntries} />
            <DocsCommercialLinks page={path} locale={locale} />
            <IntegrationDemo guide={guide} />
          </>,
        );
        const link = screen.getByRole("link", { name });
        expect(link).toHaveAttribute(
          "href",
          localizedHref(destination, locale),
        );
        expect(link).toHaveAttribute("rel", "noreferrer");
        fireEvent.click(link);
        storePrivacyConsent("denied");
        fireEvent.click(link);
        expect(events()).toEqual([]);
        storePrivacyConsent("accepted");
        fireEvent.click(link);
        storePrivacyConsent("denied");
        fireEvent.click(link);
        expect(events()).toEqual([
          {
            status: "demo",
            catalogSurface: `guide-${guide}`,
            access: "pro",
            accessFilter: null,
            ...(guide === "kanban"
              ? {
                  event: "projects_engagement",
                  productSlug: "ui-pro-projects",
                  entryId: "project-board",
                  categoryId: "account",
                  packId: "projects",
                  targetProduct: null,
                }
              : {
                  event: "catalog_engagement",
                  entryId: null,
                  categoryId: null,
                  packId: null,
                  targetProduct: "starter-pro",
                }),
          },
        ]);
      },
    );

    it("keeps unavailable demo destinations out of guides", () => {
      vi.stubEnv(
        "NEXT_PUBLIC_STARTER_PRO_DEMO_URL",
        "https://demo.example/demo?private=value",
      );
      settings.locale = locale;
      show(
        <>
          <IntegrationDemo guide="billing" />
          <IntegrationDemo guide="invitations" />
        </>,
      );
      expect(screen.queryAllByRole("link")).toHaveLength(0);
    });

    it.each(["paid", "abandoned", "denied", "withdrawn", "unset"] as const)(
      "verifies %s checkout with an intercepted API and navigation",
      async (scenario) => {
        settings.locale = locale;
        const t = copy(locale);
        if (scenario !== "unset") {
          storePrivacyConsent(scenario === "denied" ? "denied" : "accepted");
        }

        const request = vi.fn(
          async (input: RequestInfo | URL, init?: RequestInit) => {
            if (
              String(input) === "https://api.example.invalid/api/v1/checkout" &&
              init?.method === "POST"
            ) {
              return Response.json({ url: destination });
            }
            if (
              scenario !== "abandoned" &&
              String(input) ===
                `https://api.example.invalid/api/v1/checkout/sessions/${sessionId}`
            ) {
              return Response.json({
                ok: true,
                session: {
                  id: sessionId,
                  status: "complete",
                  paymentStatus: "paid",
                  productSlug: "ui-pro-projects",
                  productName: "PyColors Projects",
                  amountSubtotal: 10000,
                  amountTax: 2000,
                  amountTotal: 12000,
                  currency: "eur",
                  customerEmail,
                  formValue: privateValue,
                },
              });
            }
            throw new Error("Unexpected outbound request");
          },
        );
        vi.stubGlobal("fetch", request);

        at(`/blocks?query=${privateValue}`);
        expect(blocks.map((entry) => entry.id).sort()).toEqual(
          [...blockIds].sort(),
        );
        for (const entry of blocks) {
          if (entry.access !== "free") throw new Error("Expected a free block");
          const catalogue = show(
            <>
              <CatalogMeasurement entries={catalogEntries} />
              <BlockCatalogCard entry={entry} lead />
            </>,
          );
          const guide = screen.getByRole("link", {
            name: t("Open {value0} documentation", {
              value0: t(entry.block.title),
            }),
          });
          expect(guide).toHaveAttribute(
            "href",
            localizedHref(entry.guideHref, locale),
          );
          fireEvent.click(screen.getByRole("tab", { name: t("Code") }));
          fireEvent.click(screen.getByRole("tab", { name: t("Preview") }));
          fireEvent.click(screen.getByRole("tab", { name: t("Code") }));
          fireEvent.click(guide);
          catalogue.unmount();
        }
        const accepted = scenario !== "denied" && scenario !== "unset";
        for (const entry of blocks) {
          expect(
            events()
              .filter((event) => event.entryId === entry.id)
              .map((event) => event.status),
          ).toEqual(accepted ? ["code", "demo", "code", "guide"] : []);
        }

        if (!projects || projects.access !== "pro")
          throw new Error("Expected Projects composition");
        const pack = show(
          <>
            <CatalogMeasurement entries={catalogEntries} />
            <ProCatalogCard entry={projects} />
          </>,
        );
        const packLink = screen.getByRole("link", { name: t("Projects pack") });
        expect(packLink).toHaveAttribute(
          "href",
          localizedHref("/ui-pro/projects", locale),
        );
        fireEvent.click(packLink);
        pack.unmount();
        expect(
          events().filter((event) => event.targetProduct === "projects"),
        ).toHaveLength(accepted ? 1 : 0);

        if (scenario === "withdrawn") storePrivacyConsent("denied");
        const beforeCheckout = events().length;
        at("/ui-pro/projects");
        const product = show(await ProjectsPackPage());
        fireEvent.click(screen.getByRole("link", { name: t("Try Projects") }));
        expect(events().slice(beforeCheckout)).toEqual(
          scenario === "paid" || scenario === "abandoned"
            ? [
                expect.objectContaining({
                  event: "projects_engagement",
                  status: "demo",
                  catalogSurface: "projects-pack",
                }),
              ]
            : [],
        );
        fireEvent.click(
          screen.getByRole("button", { name: t("Buy Projects") }),
        );
        await waitFor(() =>
          expect(navigateToCheckout).toHaveBeenCalledExactlyOnceWith(
            destination,
          ),
        );
        expect(JSON.parse(String(request.mock.calls[0]?.[1]?.body))).toEqual({
          productSlug: "ui-pro-projects",
          locale,
        });
        expect(
          events().some((event) => event.event === "checkout_success_viewed"),
        ).toBe(false);
        product.unmount();

        if (scenario === "abandoned") {
          at(`/checkout/cancel?private=${privateValue}`);
          show(<CheckoutCancelPage />);
          expect(request).toHaveBeenCalledTimes(1);
        } else {
          at(`/checkout/success?session_id=${sessionId}`);
          show(
            await CheckoutSuccessPage({
              searchParams: Promise.resolve({ session_id: sessionId }),
            }),
          );
          expect(
            screen.getByRole("heading", {
              name: t("Your payment is confirmed."),
            }),
          ).toBeVisible();
          expect(request).toHaveBeenCalledTimes(2);
        }

        const checkoutEvents = events().slice(beforeCheckout);
        const measured = scenario === "paid" || scenario === "abandoned";
        expect(checkoutEvents.map((event) => event.event)).toEqual(
          measured
            ? [
                "projects_engagement",
                "buy_clicked",
                "checkout_redirect_started",
                scenario === "paid"
                  ? "checkout_success_viewed"
                  : "checkout_cancel_viewed",
              ]
            : [],
        );
        if (scenario === "paid")
          expect(checkoutEvents.at(-1)).toStrictEqual({
            event: "checkout_success_viewed",
            productSlug: "ui-pro-projects",
            // The session fixture's legacy display name is not the public one.
            productName: null,
            status: "paid",
            page: "/checkout/success",
          });
        if (scenario === "abandoned")
          expect(checkoutEvents.at(-1)).toStrictEqual({
            event: "checkout_cancel_viewed",
            page: "/checkout/cancel",
          });
        const payload = JSON.stringify(events());
        for (const forbidden of [
          sessionId,
          destination,
          customerEmail,
          privateValue,
        ]) {
          expect(payload).not.toContain(forbidden);
        }
      },
    );
  },
);
