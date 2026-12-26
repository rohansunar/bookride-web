import { describe, expect, it } from "vitest";
import { availablePlans, bestValuePlan, subscriptionState, tripsLockReason } from "./subscription";
import type { OperatorSubscription } from "./types";

const NOW = new Date("2027-01-10T00:00:00Z");

function sub(overrides: Partial<OperatorSubscription>): OperatorSubscription {
  return {
    id: "s",
    vehicle_id: "v",
    plan_id: "p",
    plan_name: "3 months",
    months: 3,
    discount_percent: 0,
    amount: 1500,
    status: "pending_payment",
    payment_submitted_at: null,
    starts_at: null,
    ends_at: null,
    created_at: "2027-01-01T00:00:00Z",
    ...overrides,
  };
}

describe("subscriptionState", () => {
  it("is none without subscriptions", () => {
    expect(subscriptionState([], NOW)).toEqual({ kind: "none" });
  });

  it("reports the furthest end date of the active subscriptions", () => {
    const state = subscriptionState(
      [
        sub({ id: "a", status: "active", ends_at: "2027-02-01T00:00:00Z" }),
        sub({ id: "b", status: "active", ends_at: "2027-08-01T00:00:00Z" }),
      ],
      NOW,
    );
    expect(state).toMatchObject({ kind: "active", endsAt: "2027-08-01T00:00:00Z" });
  });

  it("reports the longest running plan and a pending upgrade", () => {
    const state = subscriptionState(
      [
        sub({ id: "a", status: "active", months: 6, ends_at: "2027-03-01T00:00:00Z" }),
        sub({ id: "b", status: "active", months: 3, ends_at: "2027-06-01T00:00:00Z" }),
        sub({ id: "c", status: "payment_submitted", months: 12 }),
      ],
      NOW,
    );
    expect(state).toMatchObject({ kind: "active", months: 6, upgradeInReview: true });
  });

  it("does not treat a lapsed subscription as active", () => {
    expect(
      subscriptionState([sub({ status: "active", ends_at: "2027-01-05T00:00:00Z" })], NOW),
    ).toEqual({ kind: "none" });
  });

  it("shows a payment under review before an unpaid choice", () => {
    const state = subscriptionState(
      [
        sub({ id: "unpaid", status: "pending_payment", created_at: "2027-01-03T00:00:00Z" }),
        sub({ id: "review", status: "payment_submitted", created_at: "2027-01-02T00:00:00Z" }),
      ],
      NOW,
    );
    expect(state).toMatchObject({ kind: "review", subscription: { id: "review" } });
  });

  it("offers the newest unpaid choice, and ignores rejected ones", () => {
    const state = subscriptionState(
      [
        sub({ id: "old", status: "pending_payment", created_at: "2027-01-01T00:00:00Z" }),
        sub({ id: "new", status: "pending_payment", created_at: "2027-01-04T00:00:00Z" }),
        sub({ id: "no", status: "rejected", created_at: "2027-01-05T00:00:00Z" }),
      ],
      NOW,
    );
    expect(state).toMatchObject({ kind: "unpaid", subscription: { id: "new" } });
  });
});

describe("availablePlans", () => {
  const plans = [1, 3, 6, 12].map((months) => ({
    id: String(months),
    name: `${months} months`,
    months,
    base_price: 0,
    discount_percent: 0,
    price: 0,
  }));

  it("offers every plan without a running subscription", () => {
    expect(availablePlans(plans, 0)).toHaveLength(4);
  });

  it("offers only longer plans while subscribed", () => {
    expect(availablePlans(plans, 3).map((plan) => plan.months)).toEqual([6, 12]);
    expect(availablePlans(plans, 12)).toEqual([]);
  });
});

const plan = (id: string, months: number, price: number) => ({
  id,
  name: id,
  months,
  price,
  base_price: price,
  discount_percent: 0,
});

describe("bestValuePlan", () => {
  it("picks the lowest price per month, ignoring free plans", () => {
    const plans = [plan("free", 1, 0), plan("q", 3, 1500), plan("y", 12, 5500)];
    expect(bestValuePlan(plans)).toEqual({ planId: "y", saving: 500 });
  });

  it("recommends nothing when every paid plan costs the same per month", () => {
    expect(bestValuePlan([plan("q", 3, 1500), plan("h", 6, 3000)])).toBeNull();
    expect(bestValuePlan([plan("free", 1, 0)])).toBeNull();
  });
});

describe("tripsLockReason", () => {
  it("locks stops and fares without an active subscription", () => {
    expect(tripsLockReason({ kind: "none" }, "ready")).toBe("Subscribe to unlock");
    expect(tripsLockReason({ kind: "none" }, "loading")).not.toBeNull();
  });

  it("stays open when subscriptions cannot be loaded", () => {
    expect(tripsLockReason({ kind: "none" }, "failed")).toBeNull();
  });
});
