import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { renderToStaticMarkup } from "react-dom/server";
import { isValidElement } from "react";

import CheckoutSuccessPage from "../../app/[locale]/(site)/checkout/success/page";
import { MoneyPathPageEvent } from "@/components/analytics/money-path-event";

vi.mock("@/components/analytics/money-path-event", () => ({
  MoneyPathPageEvent: vi.fn(() => null),
}));

const sessionId = "cs_test_purchase76";
const paidSession = {
  id: sessionId,
  status: "complete",
  paymentStatus: "paid",
  productSlug: "starter-pro",
  productName: "PyColors Starter Pro",
  customerEmail: "buyer@example.com",
  amountTotal: 19900,
  currency: "eur",
};

function respond(body: unknown, status = 200) {
  vi.mocked(fetch).mockResolvedValue(Response.json(body, { status }));
}

async function renderPage(
  session_id: string | string[] | undefined = sessionId,
) {
  return render(
    await CheckoutSuccessPage({
      searchParams: Promise.resolve({ session_id }),
    }),
  );
}

function expectUnconfirmed() {
  expect(screen.getByText("Payment not confirmed")).toBeInTheDocument();
  expect(
    screen.queryByRole("heading", { name: "Your payment is confirmed." }),
  ).toBeNull();
  expect(screen.queryByText("Payment received")).not.toBeInTheDocument();
  expect(screen.queryByRole("link", { name: /Start setup/ })).toBeNull();
  expect(screen.queryByRole("link", { name: /download/i })).toBeNull();
  expect(
    screen.getByRole("link", { name: "Recover purchase access" }),
  ).toHaveAttribute("href", "/orders/recover");
  expect(screen.getByRole("link", { name: "Contact support" })).toHaveAttribute(
    "href",
    "/orders/support",
  );
}

describe("Checkout success", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "https://api.example.com");
    vi.stubGlobal("fetch", vi.fn());
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("does not confirm payment without a checkout session", async () => {
    render(await CheckoutSuccessPage({ searchParams: Promise.resolve({}) }));

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "We could not confirm your payment",
    );
    expect(screen.queryByText("Payment received")).not.toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
    expectUnconfirmed();
    const recoveryLink = screen.getByRole("link", {
      name: "Recover purchase access",
    });
    expect(recoveryLink.closest("[data-graphite-panel]")).toBeInTheDocument();
    expect(recoveryLink.closest("[data-graphite-intro]")).toBeNull();
  });

  it.each(["", "   ", [sessionId, "cs_test_other"]])(
    "rejects an empty or ambiguous session query: %j",
    async (query) => {
      await renderPage(query);
      expectUnconfirmed();
      expect(fetch).not.toHaveBeenCalled();
      expect(
        screen.queryByRole("link", { name: "Check payment status again" }),
      ).toBeNull();
    },
  );

  it("confirms a matching, complete, paid session without claiming delivery", async () => {
    respond({ ok: true, session: paidSession });
    const { container } = await renderPage();

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Your payment is confirmed.",
    );
    expect(screen.getByText("€199.00")).toBeInTheDocument();
    const receipt = screen.getByRole("region", { name: "Checkout details" });
    expect(receipt).toHaveAttribute("data-graphite-panel");
    expect(receipt.closest("[data-graphite-ink]")).toBeNull();
    expect(
      screen.getByRole("link", { name: "Contact support" }),
    ).toHaveAttribute("href", "/orders/support");
    expect(screen.getByRole("link", { name: /Start setup/ })).toHaveAttribute(
      "href",
      "/docs/starter-pro/getting-started",
    );
    expect(
      screen.getByRole("link", { name: "Resend access link" }),
    ).toHaveAttribute("href", "/orders/recover");
    expect(
      screen.queryByText("Order successfully recorded"),
    ).not.toBeInTheDocument();
    expect(screen.queryByText("Order confirmed")).not.toBeInTheDocument();
    expect(
      screen.getByText(
        /Payment confirmation does not confirm that the email has arrived/,
      ),
    ).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledExactlyOnceWith(
      `https://api.example.com/api/v1/checkout/sessions/${sessionId}`,
      {
        cache: "no-store",
        signal: expect.any(AbortSignal),
      },
    );
    expect(vi.mocked(MoneyPathPageEvent).mock.calls[0]?.[0]).toEqual({
      event: "checkout_success_viewed",
      productSlug: "starter-pro",
      productName: "PyColors Starter Pro",
      page: "/checkout/success",
      status: "paid",
    });
    await expect(axe(container)).resolves.toHaveNoViolations();
  });

  it("preserves the other store product's setup destination", async () => {
    respond({
      ok: true,
      session: {
        ...paidSession,
        productSlug: "na-ai-landing",
        productName: "NA-AI Landing",
      },
    });
    await renderPage();
    expect(vi.mocked(MoneyPathPageEvent).mock.calls[0]?.[0]).toStrictEqual({
      event: "checkout_success_viewed",
      productSlug: "na-ai-landing",
      productName: null,
      page: "/checkout/success",
      status: "paid",
    });
    expect(screen.getByRole("link", { name: /Start setup/ })).toHaveAttribute(
      "href",
      "/docs/templates/na-ai-landing/setup",
    );
    expect(
      screen.getByRole("link", { name: "Open the NA-AI setup guide" }),
    ).toHaveAttribute("href", "/docs/templates/na-ai-landing/setup");
    expect(
      screen.queryByRole("link", { name: "Explore Starter Pro" }),
    ).toBeNull();
  });

  it.each([
    ["starter-pro-mobile", "PyColors Starter Pro Mobile", 24900, "mobile"],
    [
      "starter-pro-fullstack",
      "PyColors Starter Pro Fullstack",
      49900,
      "fullstack",
    ],
  ])(
    "keeps receipt and setup guidance aligned with the purchased %s product",
    async (productSlug, productName, amountTotal, guide) => {
      respond({
        ok: true,
        session: { ...paidSession, productSlug, productName, amountTotal },
      });
      const { container } = await renderPage();
      expect(screen.getByText(productName)).toBeInTheDocument();
      expect(screen.getByRole("link", { name: "Start setup" })).toHaveAttribute(
        "href",
        `/docs/starter-pro/${guide}`,
      );
      expect(
        screen.getByRole("link", {
          name: `Open the ${guide === "mobile" ? "Mobile" : "Fullstack"} setup guide`,
        }),
      ).toHaveAttribute("href", `/docs/starter-pro/${guide}`);
      expect(screen.queryByRole("link", { name: /download/i })).toBeNull();
      expect(container.innerHTML).not.toContain("buyer@example.com");
      await expect(axe(container)).resolves.toHaveNoViolations();
    },
  );

  it.each([null, undefined, "synthetic-private-summary@example.invalid"])(
    "discards nullable, absent and legacy email before rendering or forwarding (%s)",
    async (customerEmail) => {
      const sensitive = "synthetic-private-summary@example.invalid";
      const error = vi.spyOn(console, "error").mockImplementation(() => {});
      const info = vi.spyOn(console, "info").mockImplementation(() => {});
      try {
        respond({
          ok: true,
          session: {
            ...paidSession,
            customerEmail,
            privateMetadata: sensitive,
          },
        });
        const tree = await CheckoutSuccessPage({
          searchParams: Promise.resolve({ session_id: sessionId }),
        });
        // All returned element props, including client boundaries, are inspected
        // before React renders them. Unknown payload keys must be stripped.
        const props = JSON.stringify(tree, (_key, value: unknown) =>
          isValidElement(value) ? { props: value.props } : value,
        );
        expect(props).not.toContain(sensitive);
        expect(props).not.toContain("customerEmail");
        const html = renderToStaticMarkup(tree);
        expect(html).not.toContain(sensitive);
        const { container } = render(tree);
        expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
          "Your payment is confirmed.",
        );
        expect(screen.getByRole("status")).toHaveTextContent(
          /^Check your inbox$/,
        );
        expect(screen.queryByText("Customer")).toBeNull();
        expect(container.innerHTML).not.toContain(sensitive);
        expect(
          JSON.stringify(vi.mocked(MoneyPathPageEvent).mock.calls),
        ).not.toContain(sensitive);
        expect(
          JSON.stringify([error.mock.calls, info.mock.calls]),
        ).not.toContain(sensitive);
        for (const link of screen.getAllByRole("link")) {
          expect(link.getAttribute("href")).not.toContain(sessionId);
        }
        expect(fetch).toHaveBeenCalledTimes(1);
      } finally {
        error.mockRestore();
        info.mockRestore();
      }
    },
  );

  it.each([404, 502, 503])(
    "unavailable summary %i preserves recovery without automatically initiating payment",
    async (status) => {
      respond({ error: "Checkout session summary unavailable." }, status);
      await renderPage();
      expectUnconfirmed();
      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
        "We could not confirm your payment.",
      );
      expect(fetch).toHaveBeenCalledTimes(1);
      for (const link of screen.getAllByRole("link")) {
        if (link.textContent === "Check payment status again") continue;
        expect(link.getAttribute("href")).not.toContain(sessionId);
      }
      expect(screen.queryByRole("button", { name: /buy|pay/i })).toBeNull();
    },
  );

  it.each(["complete", "invalid"])(
    "removes legacy email from decoded references retained by RSC diagnostics (%s)",
    async (status) => {
      const response = Response.json({
        ok: true,
        session: { ...paidSession, status },
      });
      const decode = response.json.bind(response);
      let retained: unknown;
      vi.spyOn(response, "json").mockImplementation(async () => {
        // Model the reference retained by React's development I/O tracing.
        retained = await decode();
        return retained;
      });
      vi.mocked(fetch).mockResolvedValue(response);
      await renderPage();
      expect(JSON.stringify(retained)).not.toContain("buyer@example.com");
      expect(JSON.stringify(retained)).not.toContain("customerEmail");
    },
  );

  it.each([
    ["complete", "unpaid", "Your payment is still pending."],
    ["open", "unpaid", "Your checkout is not complete."],
    ["expired", "unpaid", "This checkout has expired."],
    ["complete", "no_payment_required", "We could not confirm your payment."],
    ["open", "paid", "We could not confirm your payment."],
    [null, null, "We could not confirm your payment."],
  ])(
    "handles session %s / payment %s without a false confirmation",
    async (status, paymentStatus, title) => {
      respond({ ok: true, session: { ...paidSession, status, paymentStatus } });
      const { container } = await renderPage();
      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
        title!,
      );
      expectUnconfirmed();
      expect(
        screen.getByRole("link", { name: "Check payment status again" }),
      ).toHaveAttribute("href", `/checkout/success?session_id=${sessionId}`);
      await expect(axe(container)).resolves.toHaveNoViolations();
    },
  );

  it.each([400, 404, 500])(
    "handles API status %i without a false confirmation",
    async (status) => {
      respond({ ok: true, session: paidSession }, status);
      await renderPage();
      expectUnconfirmed();
    },
  );

  it.each([
    null,
    { ok: true },
    { ok: false, session: paidSession },
    { ok: true, session: { ...paidSession, id: "cs_test_different" } },
    { ok: true, session: { ...paidSession, paymentStatus: "unknown" } },
    { ok: true, session: { ...paidSession, productName: null } },
    { ok: true, session: { ...paidSession, amountTotal: "19900" } },
    { ok: true, session: { ...paidSession, currency: "not-a-currency" } },
  ])(
    "handles malformed or mismatched response %# without confirmation",
    async (body) => {
      respond(body);
      await renderPage();
      expectUnconfirmed();
      expect(screen.queryByText("buyer@example.com")).toBeNull();
    },
  );

  it.each([
    new TypeError("Fetch failed"),
    new DOMException("Timed out", "TimeoutError"),
  ])("handles network and timeout failures", async (error) => {
    vi.mocked(fetch).mockRejectedValue(error);
    await renderPage();
    expectUnconfirmed();
    expect(
      screen.getByText(/This does not mean your payment failed/),
    ).toBeInTheDocument();
  });

  it("handles invalid JSON", async () => {
    vi.mocked(fetch).mockResolvedValue(new Response("not JSON"));
    await renderPage();
    expectUnconfirmed();
  });

  it("handles missing API configuration", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "");
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      await renderPage();
      expectUnconfirmed();
      expect(fetch).not.toHaveBeenCalled();
    } finally {
      error.mockRestore();
    }
  });

  it("encodes an untrusted session query in fetch and retry URLs", async () => {
    respond(null);
    const query = "cs_test_other/../path?x=1&y=2";
    await renderPage(query);
    expect(fetch).toHaveBeenCalledWith(
      `https://api.example.com/api/v1/checkout/sessions/${encodeURIComponent(query)}`,
      expect.any(Object),
    );
    expect(
      screen.getByRole("link", { name: "Check payment status again" }),
    ).toHaveAttribute(
      "href",
      `/checkout/success?session_id=${encodeURIComponent(query)}`,
    );
    expectUnconfirmed();
  });
});
