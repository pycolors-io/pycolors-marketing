import { afterEach, expect, it } from "vitest";
import { trackMoneyPathEvent } from "@/lib/analytics";
import { storePrivacyConsent } from "@/lib/privacy-consent";

const browser = window as Window & { dataLayer?: unknown[] };

afterEach(() => {
  localStorage.clear();
  delete browser.dataLayer;
});

it("projects only reviewed keys even when callers pass a wider object", () => {
  const request = {
    event: "python_engagement",
    status: "theme_download_requested",
    palette: "synthetic-palette",
    page: "/orders/claim?token=synthetic",
    project: "synthetic-name",
  } as const;

  trackMoneyPathEvent(request);
  storePrivacyConsent("denied");
  trackMoneyPathEvent(request);
  expect(browser.dataLayer).toBeUndefined();
  storePrivacyConsent("accepted");
  trackMoneyPathEvent(request);
  storePrivacyConsent("denied");
  trackMoneyPathEvent(request);
  expect(browser.dataLayer).toStrictEqual([
    { event: request.event, status: request.status },
  ]);
});

it("drops private checkout fields while keeping public offers and intent", () => {
  storePrivacyConsent("accepted");
  const input = {
    productSlug: "starter-pro",
    productName: "PyColors Starter Pro",
    page: "/fr/orders/claim?token=synthetic#private",
    email: "synthetic@example.invalid",
    upgradeToken: "synthetic",
    status: "synthetic-error",
  };
  trackMoneyPathEvent({ ...input, event: "buy_clicked" });
  trackMoneyPathEvent({
    ...input,
    event: "checkout_redirect_failed",
    page: "/private/synthetic-id",
    productName: "synthetic-user-input",
  });
  trackMoneyPathEvent({
    ...input,
    event: "claim_page_viewed",
    productSlug: "synthetic-id",
  });
  trackMoneyPathEvent({
    ...input,
    event: "checkout_success_viewed",
    productName: "synthetic-user-input",
  });

  expect(browser.dataLayer).toEqual([
    {
      event: "buy_clicked",
      page: "/fr/orders/claim",
      productSlug: "starter-pro",
      productName: "PyColors Starter Pro",
    },
    {
      event: "checkout_redirect_failed",
      productSlug: "starter-pro",
      productName: null,
      status: "error",
    },
    {
      event: "claim_page_viewed",
      page: "/orders/claim",
      productSlug: null,
      productName: null,
      status: null,
    },
    {
      event: "checkout_success_viewed",
      page: "/checkout/success",
      productSlug: "starter-pro",
      productName: null,
      status: null,
    },
  ]);
  expect(JSON.stringify(browser.dataLayer)).not.toContain("synthetic");
});

it("keeps the approved Docs and Projects checkout surfaces in both languages", () => {
  storePrivacyConsent("accepted");
  const pages = [
    "/docs/starter/upgrade",
    "/fr/ui-pro/components/project-board",
    "/fr/tarifs",
    "/",
  ];
  for (const page of pages) {
    trackMoneyPathEvent({
      event: "checkout_redirect_started",
      productSlug: "ui-pro-projects",
      productName: null,
      page,
    });
  }
  expect(browser.dataLayer).toStrictEqual(
    pages.map((page) => ({
      event: "checkout_redirect_started",
      productSlug: "ui-pro-projects",
      productName: null,
      page,
    })),
  );
});
