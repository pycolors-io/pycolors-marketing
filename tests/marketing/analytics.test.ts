import { afterEach, expect, it, vi } from "vitest";
import { type AnalyticsEvent, trackMoneyPathEvent } from "@/lib/analytics";
import { localizedHref } from "@/lib/i18n/routing";
import { storePrivacyConsent } from "@/lib/privacy-consent";

const browser = window as Window & { dataLayer?: unknown[] };

afterEach(() => {
  vi.restoreAllMocks();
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
  sendUntrusted({ ...input, event: "buy_clicked" });
  sendUntrusted({
    ...input,
    event: "checkout_redirect_failed",
    page: "/private/synthetic-id",
    productName: "synthetic-user-input",
  });
  sendUntrusted({
    ...input,
    event: "claim_page_viewed",
    productSlug: "synthetic-id",
  });
  sendUntrusted({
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

function sendUntrusted(input: unknown) {
  // @ts-expect-error A JavaScript caller can bypass the static contract.
  trackMoneyPathEvent(input);
}

const product = {
  productSlug: "starter-pro",
  productName: "PyColors Starter Pro",
} as const;
const entry = {
  event: "catalog_engagement",
  status: "entry",
  catalogSurface: "blocks",
  entryId: "auth/sign-in",
  categoryId: "auth",
  access: "free",
  packId: null,
  accessFilter: null,
  targetProduct: null,
} as const;
const projects = {
  ...entry,
  event: "projects_engagement",
  status: "code",
  catalogSurface: "projects-pack",
  entryId: "project-board",
  categoryId: "account",
  access: "pro",
  packId: "projects",
  productSlug: "ui-pro-projects",
} as const;
const docs = {
  event: "docs_commercial_link_clicked",
  page: "/fr/docs/ui/theming",
  destination: "/fr/tarifs",
} as const;

const examples = {
  catalog_engagement: entry,
  projects_engagement: projects,
  python_engagement: { event: "python_engagement", status: "demo_requested" },
  docs_commercial_link_clicked: docs,
  buy_clicked: { event: "buy_clicked", page: "/pricing", ...product },
  checkout_redirect_started: {
    event: "checkout_redirect_started",
    page: "/fr/tarifs",
    ...product,
  },
  checkout_redirect_failed: {
    event: "checkout_redirect_failed",
    status: "error",
    page: "/starters/pro",
    ...product,
  },
  checkout_success_viewed: {
    event: "checkout_success_viewed",
    status: "paid",
    page: "/checkout/success",
    ...product,
  },
  checkout_cancel_viewed: {
    event: "checkout_cancel_viewed",
    page: "/checkout/cancel",
  },
  claim_page_viewed: {
    event: "claim_page_viewed",
    page: "/orders/claim",
    status: "ready",
    ...product,
  },
  recovery_page_viewed: {
    event: "recovery_page_viewed",
    page: "/orders/recover",
    status: "viewed",
  },
} as const satisfies {
  [Name in AnalyticsEvent["event"]]: Extract<AnalyticsEvent, { event: Name }>;
};

it.each(Object.values(examples))(
  "projects $event once with current consent and survives a broken queue",
  (expected) => {
    const request = {
      ...expected,
      email: "synthetic@example.invalid",
      name: "synthetic visitor",
      customerId: "cus_synthetic",
      stripeId: "pi_synthetic",
      orderId: "ord_synthetic",
      sessionId: "cs_synthetic",
      recoveryToken: "synthetic",
      secret: "synthetic",
      licenseKey: "synthetic",
      form: { text: "synthetic" },
      source: "synthetic",
      file: "synthetic",
      palette: ["synthetic"],
      prompt: "synthetic",
      message: "synthetic",
      url: "https://example.invalid/?ref=synthetic#synthetic",
      error: new Error("synthetic backend error"),
    };
    trackMoneyPathEvent(request);
    storePrivacyConsent("denied");
    trackMoneyPathEvent(request);
    expect(browser.dataLayer).toBeUndefined();
    storePrivacyConsent("accepted");
    trackMoneyPathEvent(request);
    storePrivacyConsent("denied");
    trackMoneyPathEvent(request);
    expect(browser.dataLayer).toStrictEqual([expected]);
    storePrivacyConsent("accepted");
    const queue: unknown[] = [];
    browser.dataLayer = queue;
    const push = vi.spyOn(queue, "push").mockImplementation(() => {
      throw new Error("transport unavailable");
    });
    expect(() => trackMoneyPathEvent(request)).not.toThrow();
    expect(push).toHaveBeenCalledExactlyOnceWith(expected);
  },
);

it("requires a reviewed event, complete dimensions and a family-specific status at compile time", () => {
  // @ts-expect-error A checkout return cannot confirm a payment.
  trackMoneyPathEvent({ event: "payment_confirmed" });
  // @ts-expect-error Only Python requests can be reported here.
  trackMoneyPathEvent({ event: "python_engagement", status: "paid" });
  // @ts-expect-error A catalogue status alone cannot identify its dimensions.
  trackMoneyPathEvent({ event: "catalog_engagement", status: "filter" });
  // @ts-expect-error Redirect failures must specify the constant error status.
  trackMoneyPathEvent({
    event: "checkout_redirect_failed",
    page: "/pricing",
    ...product,
  });
  trackMoneyPathEvent({
    event: "checkout_cancel_viewed",
    page: "/checkout/cancel",
    // @ts-expect-error A cancel view cannot carry purchase information.
    productSlug: "starter-pro",
  });
  expect(browser.dataLayer).toBeUndefined();
});

it("rejects unknown names, malformed values and incompatible engagement dimensions", () => {
  storePrivacyConsent("accepted");
  const invalid = [
    null,
    undefined,
    false,
    "synthetic",
    {},
    Object.assign([], entry),
    { event: "payment_confirmed" },
    {
      get event() {
        throw new Error("synthetic");
      },
    },
    { event: "python_engagement", status: "synthetic" },
    { event: "python_engagement", status: ["demo_requested"] },
    { event: "python_engagement" },
    { event: "python_engagement", status: "demo" },
    { ...projects, event: "catalog_engagement" },
    { ...entry, status: "code", entryId: "billing", categoryId: "commerce" },
    { ...entry, status: "code", entryId: null, categoryId: null, access: null },
    ...[
      { status: "public_block" },
      { entryId: "synthetic" },
      { entryId: "__proto__" },
      { entryId: null },
      { entryId: "auth/synthetic" },
      { categoryId: "data" },
      { catalogSurface: "page-synthetic" },
      { access: "pro" },
      { access: "synthetic" },
      { packId: "projects" },
      { packId: "synthetic" },
      { accessFilter: "all" },
      { targetProduct: "ui" },
      { targetProduct: "synthetic", status: "product" },
      { status: "category" },
      { status: "filter", accessFilter: "free" },
      { status: "demo", targetProduct: "starter-pro" },
      {
        status: "filter",
        accessFilter: "synthetic",
        entryId: null,
        categoryId: null,
        access: null,
      },
      {
        status: "category",
        entryId: null,
        categoryId: "synthetic",
        access: null,
      },
      {
        status: "code",
        entryId: null,
        categoryId: null,
        access: null,
        packId: "projects",
      },
    ].map((fields) => ({ ...entry, ...fields })),
    ...[
      { status: "entry" },
      { productSlug: "starter-pro" },
      { entryId: "auth/sign-in" },
      { categoryId: "data" },
      { entryId: null },
      { access: "free" },
      { accessFilter: "pro" },
      { targetProduct: "projects" },
      { packId: null },
      { catalogSurface: "synthetic" },
      { entryId: "constructor" },
      { entryId: ["project-board"] },
    ].map((fields) => ({ ...projects, ...fields })),
    ...[
      { page: "/fr/docs/synthetic" },
      { page: "/docs" },
      { page: "/en/fr/docs" },
      { page: "/fr/docs//" },
      { page: "/fr/docs/%2e%2e" },
      { page: "/fr/orders/claim" },
      { page: ["/fr/docs"] },
      { destination: "/fr/pricing" },
      { destination: "/pricing" },
      { destination: "/fr/tarifs?token=synthetic" },
      { destination: "https://example.invalid/fr/tarifs" },
      { destination: "/fr/tarifs#synthetic" },
    ].map((fields) => ({ ...docs, ...fields })),
  ];
  for (const candidate of invalid) sendUntrusted(candidate);
  expect(browser.dataLayer).toBeUndefined();
});

it("unifies English Docs aliases and keeps both localized destination lists in sync", () => {
  storePrivacyConsent("accepted");
  const destinations = [
    "/pricing",
    "/starters/free",
    "/starters/pro",
    "/starters/fullstack",
    "/starters/mobile",
  ] as const;
  const expected = [];
  for (const destination of destinations) {
    const english = { ...docs, page: "/docs/ui/theming", destination };
    const french = { ...docs, destination: localizedHref(destination, "fr") };
    sendUntrusted({
      ...english,
      page: "/en/docs/ui/theming/?ref=synthetic#synthetic",
    });
    sendUntrusted(french);
    expected.push(english, french);
  }
  expect(browser.dataLayer).toStrictEqual(expected);
});

it("neutralizes arbitrary checkout metadata, fixes return paths and never coerces inputs", () => {
  storePrivacyConsent("accepted");
  for (const page of [
    "/fr/docs/synthetic",
    "/fr/pricing",
    "/tarifs",
    "/en/tarifs",
    "//",
    "/fr//",
    "/fr/en/docs",
    "https://example.invalid/pricing",
    ["/pricing"],
  ]) {
    sendUntrusted({
      event: "buy_clicked",
      page,
      productSlug: ["starter-pro"],
      productName: product.productName,
      status: "paid",
    });
    expect(browser.dataLayer?.at(-1)).toStrictEqual({
      event: "buy_clicked",
      productSlug: null,
      productName: null,
    });
  }
  browser.dataLayer = [];
  sendUntrusted({
    ...examples.checkout_redirect_started,
    page: "/en/docs/starter/upgrade?token=synthetic#synthetic",
    productName: "PyColors Starter Pro Mobile",
    status: "paid",
  });
  sendUntrusted({
    ...examples.checkout_cancel_viewed,
    page: "/synthetic",
    ...product,
    status: "paid",
  });
  sendUntrusted({
    ...examples.recovery_page_viewed,
    page: "/synthetic",
    ...product,
    status: "synthetic",
  });
  sendUntrusted({ ...examples.checkout_success_viewed, status: "ready" });
  sendUntrusted({ ...examples.claim_page_viewed, status: "paid" });
  expect(browser.dataLayer).toStrictEqual([
    {
      ...examples.checkout_redirect_started,
      page: "/en/docs/starter/upgrade",
      productName: null,
    },
    examples.checkout_cancel_viewed,
    examples.recovery_page_viewed,
    { ...examples.checkout_success_viewed, status: null },
    { ...examples.claim_page_viewed, status: null },
  ]);
});
