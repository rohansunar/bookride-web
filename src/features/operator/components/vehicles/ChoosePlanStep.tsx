"use client";

import Icon from "@/src/features/operator/components/ui/Icon";
import Spinner from "@/src/features/operator/components/ui/Spinner";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { subscriptionsApi } from "@/src/features/operator/api";
import {
  fetchSubscriptionPlans,
  operatorQueryKeys,
  useOperatorMutation,
} from "@/src/features/operator/queries";
import { availablePlans, bestValuePlan } from "@/src/features/operator/subscription";
import type { OperatorSubscription, SubscriptionPlan } from "@/src/features/operator/types";
import ErrorCard from "@/src/features/operator/components/ui/ErrorCard";
import { formatInr } from "@/src/lib/utils/format";

export default function ChoosePlanStep({
  vehicleId,
  currentMonths,
  onChosen,
  onClose,
}: {
  vehicleId: string;
  currentMonths: number;
  onChosen: (subscription: OperatorSubscription) => void;
  onClose: () => void;
}) {
  const plansQuery = useQuery({
    queryKey: operatorQueryKeys.subscriptionPlans,
    queryFn: ({ signal }) => fetchSubscriptionPlans(signal),
  });
  const [planId, setPlanId] = useState("");
  const subscribe = useOperatorMutation((token, id: string) =>
    subscriptionsApi.subscribe(token, { vehicle_id: vehicleId, plan_id: id }),
  );
  const plans = availablePlans(plansQuery.data ?? [], currentMonths);
  // Judged against every plan, so an upgrade still shows which one is the best deal.
  const best = bestValuePlan(plansQuery.data ?? []);
  const selected = plans.find((plan) => plan.id === planId);

  return (
    <div>
      {plansQuery.isPending && <div className="h-24 animate-pulse rounded-xl bg-field" />}
      {plansQuery.error && <ErrorCard message={plansQuery.error.message} />}
      {plansQuery.data && plans.length === 0 && (
        <p className="rounded-xl bg-surface p-4 text-sm text-muted">
          No subscription plans are available right now. Please try again later.
        </p>
      )}
      {plans.length > 0 && (
        <fieldset className="grid gap-3 sm:grid-cols-2">
          <legend className="sr-only">Subscription plan</legend>
          {plans.map((plan) => (
            <PlanOption
              key={plan.id}
              plan={plan}
              checked={plan.id === planId}
              saving={best?.planId === plan.id ? best.saving : null}
              onSelect={() => setPlanId(plan.id)}
            />
          ))}
        </fieldset>
      )}
      {subscribe.error && (
        <div className="mt-4">
          <ErrorCard message={subscribe.error.message} />
        </div>
      )}
      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={!selected || subscribe.isPending}
          onClick={() =>
            selected &&
            subscribe.mutate(selected.id, {
              onSuccess: ({ subscription }) => onChosen(subscription),
            })
          }
          className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          {subscribe.isPending && <Spinner />}
          {subscribe.isPending
            ? "Please wait…"
            : selected?.price === 0
              ? "Start free plan"
              : "Continue to payment"}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-line px-5 py-2.5 text-sm font-semibold text-ink"
        >
          Do this later
        </button>
      </div>
    </div>
  );
}

function PlanOption({
  plan,
  checked,
  saving,
  onSelect,
}: {
  plan: SubscriptionPlan;
  checked: boolean;
  /** Set only on the best-value plan. */
  saving: number | null;
  onSelect: () => void;
}) {
  const discounted = plan.discount_percent > 0 && plan.price < plan.base_price;
  return (
    <label
      className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 transition-colors ${checked ? "border-brand bg-brand-soft/40" : saving ? "border-amber-400 hover:bg-amber-50" : "border-line hover:bg-surface"}`}
    >
      <input
        type="radio"
        name="plan"
        checked={checked}
        onChange={onSelect}
        className="mt-1 size-4 accent-brand"
      />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-ink">{plan.name}</span>
          {saving !== null && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900 motion-safe:animate-pop">
              <Icon name="star" className="size-3" />
              Best value
            </span>
          )}
          {discounted && (
            <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand">
              {plan.price === 0 ? "Free" : `${plan.discount_percent}% off`}
            </span>
          )}
        </span>
        <span className="mt-1 flex items-baseline gap-2">
          <span className="text-xl font-bold text-brand">
            {plan.price === 0 ? "Free" : formatInr(plan.price)}
          </span>
          {discounted && plan.price > 0 && (
            <s className="text-xs text-muted">{formatInr(plan.base_price)}</s>
          )}
        </span>
        <span className="mt-0.5 block text-xs text-muted">
          {plan.months} {plan.months === 1 ? "month" : "months"} of access
          {plan.price > 0 && ` · ${formatInr(Math.round(plan.price / plan.months))}/month`}
        </span>
        {saving !== null && (
          <span className="mt-1 block text-xs font-semibold text-emerald-700">
            You save {formatInr(saving)}
          </span>
        )}
      </span>
    </label>
  );
}
