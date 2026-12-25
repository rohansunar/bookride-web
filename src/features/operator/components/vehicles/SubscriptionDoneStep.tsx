import type { OperatorSubscription } from "@/src/features/operator/types";
import { formatDay } from "@/src/lib/utils/format";

export default function SubscriptionDoneStep({
  subscription,
  onClose,
}: {
  subscription: OperatorSubscription;
  onClose: () => void;
}) {
  const active = subscription.status === "active";
  return (
    <div className="rounded-xl bg-surface p-5 text-center">
      <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-brand-soft text-xl text-brand">
        ✓
      </span>
      <h3 className="mt-3 font-bold text-ink">
        {active ? "Subscription active" : "Payment submitted"}
      </h3>
      <p className="mx-auto mt-1 max-w-md text-sm text-muted">
        {active && subscription.ends_at
          ? `${subscription.plan_name} is active until ${formatDay(subscription.ends_at)}.`
          : `We will verify your payment for the ${subscription.plan_name} plan. Your subscription starts once it is confirmed.`}
      </p>
      <button
        onClick={onClose}
        className="mt-4 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white"
      >
        Done
      </button>
    </div>
  );
}
