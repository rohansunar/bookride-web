import Icon from "@/src/features/operator/components/ui/Icon";
import Link from "next/link";
import { subscriptionState, type SubscriptionState } from "@/src/features/operator/subscription";
import type { OperatorSubscription, OperatorVehicle } from "@/src/features/operator/types";
import { SubscriptionBadge } from "@/src/features/operator/components/ui/SubscriptionBadge";
import { VEHICLE_STATUS_META } from "@/src/features/operator/components/vehicles/vehicle-status";

type Props = {
  vehicles: OperatorVehicle[];
  subscriptions: OperatorSubscription[];
  subscriptionsLoading: boolean;
  subscriptionsError: boolean;
};

export default function DashboardVehiclesCard({
  vehicles,
  subscriptions,
  subscriptionsLoading,
  subscriptionsError,
}: Props) {
  return (
    <section className="mt-5 rounded-2xl border border-line bg-white p-4 shadow-route sm:mt-7 sm:p-6">
      <div className="mb-4 flex flex-col gap-2 min-[420px]:flex-row min-[420px]:items-start min-[420px]:justify-between min-[420px]:gap-4">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-ink">Your vehicles</h2>
          <p className="mt-1 text-sm leading-5 text-muted">
            Subscription status for each vehicle. Renew or upgrade from the vehicles page.
          </p>
        </div>
        <Link
          href="/operator/vehicles"
          className="inline-flex min-h-10 shrink-0 items-center self-start text-sm font-bold text-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
        >
          Manage vehicles
        </Link>
      </div>
      {subscriptionsError && (
        <p role="status" className="mb-3 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">
          Subscription status could not be loaded. Open the vehicles page to try again.
        </p>
      )}
      {vehicles.length === 0 ? (
        <EmptyState
          title="No vehicles yet"
          description="Add a vehicle to start creating scheduled trips."
          href="/operator/vehicles"
          action="Add a vehicle"
        />
      ) : (
        <div className="divide-y divide-line">
          {vehicles.slice(0, 5).map((vehicle) => {
            const state = subscriptionState(
              subscriptions.filter((item) => item.vehicle_id === vehicle.id),
            );
            return (
              <VehicleSummaryRow
                key={vehicle.id}
                vehicle={vehicle}
                state={state}
                loading={subscriptionsLoading}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}

function VehicleSummaryRow({
  vehicle,
  state,
  loading,
}: {
  vehicle: OperatorVehicle;
  state: SubscriptionState;
  loading: boolean;
}) {
  return (
    <div className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <span
          aria-hidden="true"
          className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand"
        >
          <Icon name="vehicle" className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-ink">{vehicle.plate_no}</p>
          <p className="text-xs text-muted">
            {vehicle.seat_count} seats
            {state.kind === "active" && ` · ${state.subscription.plan_name}`}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${VEHICLE_STATUS_META[vehicle.status].className}`}
        >
          {VEHICLE_STATUS_META[vehicle.status].label}
        </span>
        <SubscriptionBadge state={state} loading={loading} />
      </div>
    </div>
  );
}

function EmptyState({
  title,
  description,
  href,
  action,
}: {
  title: string;
  description: string;
  href: string;
  action: string;
}) {
  return (
    <div className="rounded-xl bg-surface px-4 py-7 text-center sm:px-5 sm:py-8">
      <p className="font-semibold text-ink">{title}</p>
      <p className="mt-1 text-sm leading-5 text-muted">{description}</p>
      <Link
        href={href}
        className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white"
      >
        {action}
      </Link>
    </div>
  );
}
