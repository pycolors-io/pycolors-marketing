import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { DocsCommercialLinks } from "@/components/analytics/docs-commercial-links";
import { BuyProductButton } from "@/components/pricing/buy-product-button";
import { navigateToCheckout } from "@/lib/api/checkout-navigation";
import { createCheckoutSession } from "@/lib/api/client";
import { storePrivacyConsent } from "@/lib/privacy-consent";

vi.mock("next/navigation", () => ({
  usePathname: () => window.location.pathname,
}));
vi.mock("@/lib/api/client", () => ({ createCheckoutSession: vi.fn() }));
vi.mock("@/lib/api/checkout-navigation", () => ({
  navigateToCheckout: vi.fn(),
}));

const checkout = "https://checkout.example.invalid/pay/cs_test_synthetic";
const collector = "https://analytics.example.invalid/collect";

// Only the downstream tag is simulated. Intercept every request before
// installing it, and forward the entire queued object without sanitizing it.
function interceptTransport() {
  const request = vi.fn<typeof fetch>().mockResolvedValue(new Response());
  vi.stubGlobal("fetch", request);
  const queue: unknown[] = [];
  vi.stubGlobal("dataLayer", queue);
  const append = queue.push.bind(queue);
  vi.spyOn(queue, "push").mockImplementation((...events) => {
    const length = append(...events);
    for (const event of events) {
      void fetch(collector, { method: "POST", body: JSON.stringify(event) });
    }
    return length;
  });

  return function expectEvents(expected: readonly unknown[]) {
    expect([...queue]).toStrictEqual(expected);
    expect(
      request.mock.calls.map(([url, init]) => ({
        url,
        method: init?.method,
        payload: JSON.parse(String(init?.body)),
      })),
    ).toStrictEqual(
      expected.map((payload) => ({ url: collector, method: "POST", payload })),
    );
    expect(JSON.stringify(request.mock.calls)).not.toContain("synthetic");
  };
}

afterEach(() => {
  localStorage.clear();
  history.replaceState(null, "", "/");
  vi.restoreAllMocks();
  vi.resetAllMocks();
  vi.unstubAllGlobals();
});

it("forwards consented Docs and purchase clicks once, then honors withdrawal during checkout", async () => {
  const expectEvents = interceptTransport();
  const pending = Promise.withResolvers<string>();
  vi.mocked(createCheckoutSession).mockReturnValueOnce(pending.promise);
  const view = render(
    <>
      <DocsCommercialLinks page="/docs/starter/upgrade" locale="fr" />
      <a
        href="/fr/tarifs?ref=synthetic#synthetic"
        onClick={(event) => event.preventDefault()}
      >
        Tarifs
      </a>
    </>,
    { reactStrictMode: true },
  );
  const link = screen.getByRole("link");
  fireEvent.click(link);
  storePrivacyConsent("accepted");
  expectEvents([]);
  fireEvent.click(link);
  history.replaceState(null, "", link.getAttribute("href"));
  view.rerender(
    <BuyProductButton productSlug="starter-pro" label="Acheter" locale="fr" />,
  );
  fireEvent.click(screen.getByRole("button"));
  storePrivacyConsent("denied");
  await act(async () => pending.resolve(checkout));
  expect(navigateToCheckout).toHaveBeenCalledExactlyOnceWith(checkout);
  expectEvents([
    {
      event: "docs_commercial_link_clicked",
      page: "/fr/docs/starter/upgrade",
      destination: "/fr/tarifs",
    },
    {
      event: "buy_clicked",
      page: "/fr/tarifs",
      productSlug: "starter-pro",
      productName: "PyColors Starter Pro",
    },
  ]);
});

it("keeps upgrade retries distinct and navigates even if the simulated tag throws", async () => {
  const expectEvents = interceptTransport();
  storePrivacyConsent("accepted");
  history.replaceState(null, "", "/orders/claim?token=synthetic#synthetic");
  const abandoned = Promise.withResolvers<string>();
  vi.mocked(createCheckoutSession)
    .mockReturnValueOnce(abandoned.promise)
    .mockRejectedValueOnce(new Error("synthetic backend error"))
    .mockResolvedValueOnce(checkout);
  render(
    <BuyProductButton
      productSlug="starter-pro-fullstack"
      label="Upgrade"
      customerEmail="synthetic@example.invalid"
      upgradeToken="synthetic-token"
      upgradeAvailable
    />,
  );
  const button = screen.getByRole("button");
  fireEvent.click(button);
  fireEvent.click(button);
  fireEvent(window, new Event("pagehide"));
  fireEvent(window, new Event("pageshow"));
  await act(async () => abandoned.resolve(checkout));
  expect(navigateToCheckout).not.toHaveBeenCalled();

  await act(async () => fireEvent.click(button));
  expect(screen.getByRole("alert")).toBeInTheDocument();
  vi.mocked(fetch).mockImplementationOnce(() => {
    throw new Error("synthetic transport failure");
  });
  await act(async () => fireEvent.click(button));
  expect(createCheckoutSession).toHaveBeenCalledTimes(3);
  expect(navigateToCheckout).toHaveBeenCalledExactlyOnceWith(checkout);
  const product = {
    page: "/orders/claim",
    productSlug: "starter-pro-fullstack",
    productName: "PyColors Starter Pro Fullstack",
  };
  const click = { event: "buy_clicked", ...product };
  expectEvents([
    click,
    click,
    { event: "checkout_redirect_failed", status: "error", ...product },
    click,
    { event: "checkout_redirect_started", ...product },
  ]);
});
