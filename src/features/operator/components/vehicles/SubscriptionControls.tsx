import Icon from "@/src/features/operator/components/ui/Icon";
import { availablePlans, type SubscriptionState } from "@/src/features/operator/subscription";
import type { OperatorSubscription, SubscriptionPlan } from "@/src/features/operator/types";

export function SubscriptionAction({
  state,
  plans,
  disabled,
  onClick,
}: {
  state: SubscriptionState;
  plans: SubscriptionPlan[];
  disabled: boolean;
  onClick: (resume: OperatorSubscription | null, currentMonths: number) => void;
}) {
  if (state.kind === "review") return null;
  const currentMonths = state.kind === "active" ? state.months : 0;
  // A subscribed vehicle gets a button only when there is a longer plan to move to.
  if (
    state.kind === "active" &&
    (state.upgradeInReview || availablePlans(plans, currentMonths).length === 0)
  )
    return null;
  const label =
    state.kind === "unpaid"
      ? "Complete payment"
      : state.kind === "active"
        ? "Upgrade plan"
        : "Subscribe";
  const resume = state.kind === "unpaid" ? state.subscription : null;
  return (
    <button
      onClick={() => onClick(resume, currentMonths)}
      disabled={disabled}
      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold disabled:opacity-50 ${state.kind === "active" ? "border border-line text-ink hover:bg-surface" : "bg-brand-dark text-white hover:bg-brand"}`}
    >
      <Icon name={state.kind === "active" ? "upgrade" : "card"} className="size-3.5" />
      {label}
    </button>
  );
}
