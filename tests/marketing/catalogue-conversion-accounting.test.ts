import { expect, it } from "vitest";

// These are fictional, already reconciled HT amounts in cents. Analytics
// session references exist only in this fixture, outside the dataLayer.
it.each(["en", "fr"] as const)(
  "reconciles the documented synthetic conversion cohort (%s)",
  (locale) => {
    const sessionId = (name: string) => `${locale}-${name}`;
    const activities = [
      { session: "paid", event: "code", measurable: true },
      { session: "paid", event: "code", measurable: true },
      { session: "paid", event: "demo", measurable: true },
      { session: "abandoned", event: "demo", measurable: true },
      { session: "fully-refunded", event: "code", measurable: true },
      { session: "unlinked", event: "demo", measurable: false },
      { session: "link-only", event: "guide", measurable: true },
    ];
    const attributableSessions = new Set(
      activities
        .filter(
          ({ event, measurable }) =>
            measurable && (event === "code" || event === "demo"),
        )
        .map(({ session }) => sessionId(session)),
    );
    const orders = [
      {
        id: "original",
        session: "paid",
        paidHt: 10000,
        source: null,
        confirmed: true,
        live: true,
      },
      {
        id: "fully-refunded",
        session: "fully-refunded",
        paidHt: 6000,
        source: null,
        confirmed: true,
        live: true,
      },
      {
        id: "without-consent",
        session: null,
        paidHt: 5000,
        source: null,
        confirmed: true,
        live: true,
      },
      {
        id: "upgrade",
        session: null,
        paidHt: 3000,
        source: "original",
        confirmed: true,
        live: true,
      },
      {
        id: "abandoned",
        session: "abandoned",
        paidHt: 8000,
        source: null,
        confirmed: false,
        live: true,
      },
      {
        id: "sandbox",
        session: "paid",
        paidHt: 90000,
        source: null,
        confirmed: true,
        live: false,
      },
    ];
    const refunds = [
      { id: "partial", order: "original", amountHt: 2000, succeeded: true },
      { id: "partial", order: "original", amountHt: 2000, succeeded: true },
      {
        id: "complete",
        order: "fully-refunded",
        amountHt: 6000,
        succeeded: true,
      },
      { id: "pending", order: "original", amountHt: 1000, succeeded: false },
      {
        id: "sandbox-refund",
        order: "sandbox",
        amountHt: 90000,
        succeeded: true,
      },
    ];

    const confirmedOrders = orders.filter(
      ({ live, confirmed }) => live && confirmed,
    );
    const uniqueRefunds = [
      ...new Map(
        refunds
          .filter(({ succeeded }) => succeeded)
          .map((refund) => [refund.id, refund]),
      ).values(),
    ];
    function summarize(selection: typeof confirmedOrders) {
      const confirmed = selection.reduce((sum, order) => sum + order.paidHt, 0);
      const refunded = uniqueRefunds
        .filter((refund) =>
          selection.some((order) => order.id === refund.order),
        )
        .reduce((sum, refund) => sum + refund.amountHt, 0);
      return { confirmed, refunded, net: confirmed - refunded };
    }
    const attributed = confirmedOrders.filter(
      ({ session }) =>
        session !== null && attributableSessions.has(sessionId(session)),
    );
    const unattributed = confirmedOrders.filter(
      (order) => !attributed.includes(order),
    );

    expect(attributed.map(({ id }) => id)).toEqual([
      "original",
      "fully-refunded",
    ]);
    expect(attributableSessions.size).toBe(3);
    expect(summarize(confirmedOrders)).toEqual({
      confirmed: 24000,
      refunded: 8000,
      net: 16000,
    });
    expect(summarize(attributed)).toEqual({
      confirmed: 16000,
      refunded: 8000,
      net: 8000,
    });
    expect(summarize(unattributed)).toEqual({
      confirmed: 8000,
      refunded: 0,
      net: 8000,
    });
    expect(
      confirmedOrders.find(({ source }) => source === "original")?.paidHt,
    ).toBe(3000);
    expect(
      (summarize(attributed).net * 10) / attributableSessions.size,
    ).toBeCloseTo(26666.67, 2);
  },
);
