import { describe, expect, it } from "vitest";
import type { trackMoneyPathEvent } from "@/lib/analytics";

// Synthetic report from catalogue-measurement.md. No session or order data
// is added to the browser events.
type Step = Extract<
  Parameters<typeof trackMoneyPathEvent>[0],
  { event: "python_engagement" }
>["status"];
const T = "theme_download_requested";
const P = "plotly_download_requested";
const G = "guide_requested";
const D = "demo_requested";
const sessions: { steps: Step[]; matchable: boolean }[] = [
  { steps: [T, T, P, G, D], matchable: true },
  { steps: [T, G, D], matchable: true },
  { steps: [P], matchable: true }, // Abandoned
  { steps: [G, T], matchable: false },
  { steps: [G, D], matchable: true },
];
const qualified = sessions.filter(
  ({ steps }) => steps.includes(T) || steps.includes(P),
);

function ratio(numerator: number | null, denominator: number | null) {
  if (numerator === null || !denominator) return "non mesurable";
  return numerator / denominator;
}

describe("synthetic Python conversion report (#982)", () => {
  it("counts each session once per step and respects the action order", () => {
    const statuses: Step[] = [T, P, G, D];
    const counts = statuses.map(
      (step) => sessions.filter(({ steps }) => steps.includes(step)).length,
    );
    expect(counts).toEqual([3, 2, 4, 3]);
    expect(qualified).toHaveLength(4);
    const guides = sessions.filter(({ steps }) => steps.includes(G));
    const afterExport = (next: Step) =>
      qualified.filter(
        ({ steps }) =>
          steps.lastIndexOf(next) > steps.findIndex((s) => s === T || s === P),
      ).length;
    const afterGuide = guides.filter(
      ({ steps }) => steps.lastIndexOf(D) > steps.indexOf(G),
    ).length;
    expect(ratio(afterExport(G), qualified.length)).toBe(0.5);
    expect(ratio(afterGuide, guides.length)).toBe(0.75);
    expect(ratio(afterExport(D), qualified.length)).toBe(0.5);
  });

  it("keeps the abandonment and deduplicates confirmed amounts in cents", () => {
    const denominator = qualified.filter(({ matchable }) => matchable).length;
    expect(denominator).toBe(3);

    // Synthetic commerce records after tax reconciliation, separate from analytics.
    const sale = { order: "sale", paid: 10_000, live: true, linked: true };
    const receipts = [
      sale,
      sale,
      { order: "upgrade", paid: 4_000, live: true, linked: true },
      { order: "other", paid: 5_000, live: true, linked: false },
      { order: "sandbox", paid: 10_000, live: false, linked: true },
    ];
    const confirmed = new Map(
      receipts.filter((r) => r.live).map((r) => [r.order, r]),
    );
    const linked = [...confirmed.values()].filter((r) => r.linked);
    const gross = linked.reduce((total, r) => total + r.paid, 0);
    const refund = { order: "sale", key: "partial", amount: 2_000 };
    const refunds = new Map([refund, refund].map((r) => [r.key, r]));
    const refunded = [...refunds.values()]
      .filter((r) => confirmed.get(r.order)?.linked)
      .reduce((total, r) => total + r.amount, 0);
    const all = [...confirmed.values()].reduce((total, r) => total + r.paid, 0);
    const allRefunds = [...refunds.values()].reduce((n, r) => n + r.amount, 0);
    expect(all).toBe(19_000);
    expect(all - allRefunds).toBe(17_000);
    expect(linked).toHaveLength(2);
    expect(gross).toBe(14_000);
    expect(refunded).toBe(2_000);
    expect(ratio(1_000 * (gross - refunded), denominator)).toBe(4_000_000);
  });

  it("distinguishes missing data or empty cohorts from a measured zero", () => {
    expect(ratio(0, 0)).toBe("non mesurable");
    expect(ratio(1000, null)).toBe("non mesurable");
    expect(ratio(null, 3)).toBe("non mesurable");
    expect(ratio(0, 3)).toBe(0);
  });
});
