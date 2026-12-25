"use client";

import { Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import OperatorBookingsList from "@/src/features/operator/components/bookings/OperatorBookingsList";
import DashboardAccountCard from "@/src/features/operator/components/dashboard/DashboardAccountCard";
import DashboardMetrics, {
  MetricSkeleton,
} from "@/src/features/operator/components/dashboard/DashboardMetrics";
import DashboardQuickLinks from "@/src/features/operator/components/dashboard/DashboardQuickLinks";
import DashboardVehiclesCard from "@/src/features/operator/components/dashboard/DashboardVehiclesCard";
import ErrorCard from "@/src/features/operator/components/ui/ErrorCard";
import PageHeader from "@/src/features/operator/components/ui/PageHeader";
import RetryButton from "@/src/features/operator/components/ui/RetryButton";
import {
  fetchOperatorDashboard,
  fetchSubscriptions,
  operatorQueryKeys,
} from "@/src/features/operator/queries";

export default function DashboardView() {
  const dashboard = useQuery({
    queryKey: operatorQueryKeys.dashboard,
    queryFn: ({ signal }) => fetchOperatorDashboard(signal),
  });
  // Same cache entry as the vehicles page, so both show one status.
  const subscriptionsQuery = useQuery({
    queryKey: operatorQueryKeys.subscriptions,
    queryFn: ({ signal }) => fetchSubscriptions(signal),
  });
  const vehicles = dashboard.data?.vehicles ?? [];
  const futureBookings = dashboard.data?.futureBookings ?? null;
  const pendingPayments = dashboard.data?.pendingPayments ?? null;
  const bookingError = dashboard.data?.bookingError ?? "";

  return (
    <main className="mx-auto max-w-6xl px-4 pb-8 pt-5 sm:px-7 sm:py-9">
      <PageHeader
        eyebrow="Operator workspace"
        title="Overview"
        description="A clear view of your vehicles and upcoming customer bookings."
        action={
          <Suspense
            fallback={
              <span className={dateBadgeClass} aria-hidden="true">
                &nbsp;
              </span>
            }
          >
            <TodayBadge />
          </Suspense>
        }
      />

      {dashboard.isPending && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
          <MetricSkeleton />
          <MetricSkeleton />
          <div className="col-span-2 sm:col-span-1">
            <MetricSkeleton />
          </div>
        </div>
      )}

      {dashboard.isError && (
        <>
          <ErrorCard
            message={
              dashboard.error instanceof Error
                ? dashboard.error.message
                : "Unable to load operator dashboard."
            }
          />
          <RetryButton onClick={() => void dashboard.refetch()} />
        </>
      )}

      {dashboard.isSuccess && (
        <>
          <DashboardAccountCard
            profile={dashboard.data.profile}
            profileError={dashboard.data.profileError}
          />
          <DashboardMetrics
            vehiclesCount={vehicles.length}
            futureBookings={futureBookings}
            pendingPayments={pendingPayments}
          />
          {bookingError && (
            <div className="mt-4">
              <ErrorCard
                message={`Vehicle count is available. Booking count could not be loaded: ${bookingError}`}
              />
            </div>
          )}
          <DashboardVehiclesCard
            vehicles={vehicles}
            subscriptions={subscriptionsQuery.data ?? []}
            subscriptionsLoading={subscriptionsQuery.isPending}
            subscriptionsError={subscriptionsQuery.isError}
          />
          {!bookingError && (
            <div className="mt-4 sm:mt-5">
              <OperatorBookingsList bookings={dashboard.data.bookings} title="Booking list" />
            </div>
          )}
          <DashboardQuickLinks />
        </>
      )}
    </main>
  );
}

function TodayBadge() {
  return (
    <span className={dateBadgeClass}>
      {new Intl.DateTimeFormat("en-IN", {
        dateStyle: "medium",
        timeZone: "Asia/Kolkata",
      }).format(new Date())}
    </span>
  );
}

const dateBadgeClass =
  "inline-flex min-h-9 items-center rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-muted shadow-chip";
