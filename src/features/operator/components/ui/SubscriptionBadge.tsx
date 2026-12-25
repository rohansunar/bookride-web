import type { SubscriptionState } from "@/src/features/operator/subscription";
import { formatDay } from "@/src/lib/utils/format";

export function SubscriptionBadge({
  state,
  loading,
}: {
  state: SubscriptionState;
  loading: boolean;
}) {
  if (loading) return null;
  const text =
    state.kind === "active"
      ? `Subscribed until ${formatDay(state.endsAt)}${state.upgradeInReview ? " · upgrade under review" : ""}`
      : state.kind === "review"
        ? "Payment under review"
        : state.kind === "unpaid"
          ? "Payment pending"
          : "No subscription";
  const tone =
    state.kind === "active"
      ? "bg-brand-soft text-brand"
      : state.kind === "none"
        ? "bg-red-50 text-red-700"
        : "bg-amber-100 text-amber-800";
  return (
    <span className={`w-fit rounded-full px-2.5 py-1 text-[11px] font-semibold ${tone}`}>
      {text}
    </span>
  );
}
