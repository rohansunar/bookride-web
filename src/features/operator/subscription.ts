import type { OperatorSubscription, SubscriptionPlan } from "./types";

export type SubscriptionState =
  /** Paid and running (or paid and queued to start). */
  | {
      kind: "active";
      endsAt: string;
      /** Longest running plan; only longer plans may be bought. */
      months: number;
      /** An upgrade is waiting for an administrator to confirm it. */
      upgradeInReview: boolean;
      subscription: OperatorSubscription;
    }
  /** The operator submitted a UTR and an administrator has not confirmed it yet. */
  | { kind: "review"; subscription: OperatorSubscription }
  /** A plan was chosen but not paid for. */
  | { kind: "unpaid"; subscription: OperatorSubscription }
  /** Nothing current: never subscribed, or the last one expired or was rejected. */
  | { kind: "none" };

const byNewest = (a: OperatorSubscription, b: OperatorSubscription) =>
  b.created_at.localeCompare(a.created_at);

/** Plans an operator may buy: all of them, or only longer ones while subscribed. */
export function availablePlans(
  plans: SubscriptionPlan[],
  currentMonths: number,
): SubscriptionPlan[] {
  return plans.filter((plan) => plan.months > currentMonths);
}

/** What an operator should see for one vehicle, given all of that vehicle's subscriptions. */
export function subscriptionState(
  subscriptions: OperatorSubscription[],
  now: Date = new Date(),
): SubscriptionState {
  const active = subscriptions
    .filter((item) => item.status === "active" && item.ends_at && new Date(item.ends_at) > now)
    .sort((a, b) => (b.ends_at ?? "").localeCompare(a.ends_at ?? ""));
  if (active[0]?.ends_at)
    return {
      kind: "active",
      endsAt: active[0].ends_at,
      months: Math.max(...active.map((item) => item.months)),
      upgradeInReview: subscriptions.some((item) => item.status === "payment_submitted"),
      subscription: active[0],
    };

  const review = subscriptions
    .filter((item) => item.status === "payment_submitted")
    .sort(byNewest)[0];
  if (review) return { kind: "review", subscription: review };

  const unpaid = subscriptions
    .filter((item) => item.status === "pending_payment")
    .sort(byNewest)[0];
  if (unpaid) return { kind: "unpaid", subscription: unpaid };
  return { kind: "none" };
}
