import { expect, expectTypeOf, it } from "vitest";
import type { AnalyticsEvent } from "@/lib/analytics";

it("keeps payment and refund confirmations outside browser conversion evidence", () => {
  expectTypeOf<
    Extract<AnalyticsEvent, { event: "payment_confirmed" | "refund_confirmed" }>
  >().toBeNever();
  expectTypeOf<
    Extract<
      AnalyticsEvent,
      { status: "paid" | "unpaid" | "no_payment_required" | null }
    >["event"]
  >().toEqualTypeOf<"checkout_success_viewed">();
});

// Each synthetic visitor has one or more eligible sessions. Each number is
// the count of distinct, confirmed orders attributed to that session.
function conversion(buyers: number | null, eligible: number | null) {
  if (buyers === null || !eligible) return "non mesurable";
  return (100 * buyers) / eligible;
}

it("counts a returning visitor once and keeps abandoned sessions", () => {
  const visitors = [
    [0, 2, 1],
    ...Array.from({ length: 19 }, () => [1]),
    ...Array.from({ length: 980 }, () => [0]),
  ];
  const sessions = visitors.flat();
  const buyingVisitors = visitors.filter((visits) =>
    visits.some((orders) => orders > 0),
  );
  const buyingSessions = sessions.filter((orders) => orders > 0);

  expect(sessions.reduce((total, orders) => total + orders, 0)).toBe(22);
  expect(visitors).toHaveLength(1_000);
  expect(buyingVisitors).toHaveLength(20);
  expect(conversion(buyingVisitors.length, visitors.length)).toBe(2);
  expect(sessions).toHaveLength(1_002);
  expect(buyingSessions).toHaveLength(21);
  expect(conversion(buyingSessions.length, sessions.length)).toBeCloseTo(
    2.1,
    2,
  );
});

it("requires a measured cohort and a known outcome", () => {
  expect(conversion(0, 0)).toBe("non mesurable");
  expect(conversion(20, null)).toBe("non mesurable");
  expect(conversion(null, 1_000)).toBe("non mesurable");
  expect(conversion(0, 1_000)).toBe(0);
});
