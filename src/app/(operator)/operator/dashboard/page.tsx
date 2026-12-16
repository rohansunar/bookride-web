"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import OperatorBookingsList from "@/src/features/operator/components/OperatorBookingsList";
import { fetchOperatorDashboard, operatorQueryKeys } from "@/src/features/operator/queries";
import { ErrorCard, PageHeader, RetryButton } from "@/src/features/operator/components/OperatorShell";

export default function OperatorDashboardPage() {
  const dashboard = useQuery({ queryKey: operatorQueryKeys.dashboard, queryFn: ({ signal }) => fetchOperatorDashboard(signal) });
  const vehicles = dashboard.data?.vehicles ?? [];
  const futureBookings = dashboard.data?.futureBookings ?? null;
  const pendingPayments = dashboard.data?.pendingPayments ?? null;
  const bookingError = dashboard.data?.bookingError ?? "";

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-7 sm:py-9">
      <PageHeader eyebrow="Operator workspace" title="Overview" description="A clear view of your vehicles and upcoming customer bookings." action={<Suspense fallback={<span className={dateBadgeClass} aria-hidden="true">&nbsp;</span>}><TodayBadge /></Suspense>} />
      {dashboard.isPending && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"><MetricSkeleton /><MetricSkeleton /><MetricSkeleton /></div>}
      {dashboard.isError && <><ErrorCard message={dashboard.error instanceof Error ? dashboard.error.message : "Unable to load operator dashboard."} /><RetryButton onClick={() => void dashboard.refetch()} /></>}
      {dashboard.isSuccess && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Metric label="Vehicles" value={vehicles.length.toLocaleString("en-IN")} detail="Vehicles linked to your operator account" icon="▣" />
            <Metric label="Future bookings" value={futureBookings === null ? "—" : futureBookings.toLocaleString("en-IN")} detail="Bookings with a service date today or later" icon="▦" />
            <Metric label="Payments to review" value={pendingPayments === null ? "—" : pendingPayments.toLocaleString("en-IN")} detail="Submitted payments waiting for confirmation" icon="₹" />
          </div>
          {bookingError && <div className="mt-4"><ErrorCard message={`Vehicle count is available. Booking count could not be loaded: ${bookingError}`} /></div>}
          <section className="mt-7 rounded-2xl border border-line bg-white p-5 shadow-route sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-4"><div><h2 className="text-base font-bold text-ink">Your vehicles</h2><p className="mt-1 text-sm text-muted">Start here to review vehicle and trip setup.</p></div><Link href="/operator/vehicles" className="shrink-0 text-sm font-bold text-brand hover:underline">Manage vehicles</Link></div>
            {vehicles.length === 0 ? <EmptyState title="No vehicles yet" description="Add a vehicle to start creating scheduled trips." href="/operator/vehicles" action="Add a vehicle" /> : <div className="divide-y divide-line">{vehicles.slice(0, 5).map((vehicle) => <div key={vehicle.id} className="flex items-center justify-between gap-3 py-3"><div className="flex min-w-0 items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">▣</span><div className="min-w-0"><p className="truncate text-sm font-bold text-ink">{vehicle.plate_no}</p><p className="text-xs text-muted">{vehicle.seat_count} seats</p></div></div><span className="rounded-full bg-field px-2.5 py-1 text-xs font-semibold capitalize text-muted">{vehicle.status}</span></div>)}</div>}
          </section>
          {!bookingError && <div className="mt-5"><OperatorBookingsList bookings={dashboard.data.bookings} title="Booking list" /></div>}
          <section className="mt-5 grid gap-4 md:grid-cols-2">
            <QuickLink href="/operator/bookings" title="Booking list" description="Review customer bookings and confirm or reject submitted payments." icon="▦" />
            <QuickLink href="/operator/vehicles" title="Vehicles" description="Add vehicles, update registration details, or remove a vehicle." icon="▣" />
            <QuickLink href="/operator/trips" title="Trips, stops & fares" description="Set trip schedules, ordered stops, and seat-by-seat fares." icon="⇄" />
          </section>
        </>
      )}
    </main>
  );
}

function TodayBadge() {
  return <span className={dateBadgeClass}>{new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" }).format(new Date())}</span>;
}

const dateBadgeClass = "rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-muted shadow-chip";

function Metric({ label, value, detail, icon }: { label: string; value: string; detail: string; icon: string }) {
  return <div className="rounded-2xl border border-line bg-white p-5 shadow-route sm:p-6"><div className="flex items-start justify-between"><div><p className="text-sm font-semibold text-muted">{label}</p><p className="mt-3 text-4xl font-bold tracking-tight text-ink">{value}</p></div><span className="grid size-11 place-items-center rounded-xl bg-brand-soft text-xl text-brand">{icon}</span></div><p className="mt-3 text-xs leading-5 text-muted">{detail}</p></div>;
}

function MetricSkeleton() {
  return <div className="animate-pulse rounded-2xl border border-line bg-white p-6"><div className="h-4 w-24 rounded bg-field"/><div className="mt-4 h-10 w-20 rounded bg-field"/><div className="mt-4 h-3 w-48 rounded bg-field"/></div>;
}

function QuickLink({ href, title, description, icon }: { href: string; title: string; description: string; icon: string }) {
  return <Link href={href} className="group rounded-2xl border border-line bg-white p-5 shadow-route transition hover:-translate-y-0.5 hover:shadow-card"><span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-lg text-brand">{icon}</span><h2 className="mt-4 font-bold text-ink group-hover:text-brand">{title} <span aria-hidden="true">→</span></h2><p className="mt-1 text-sm leading-5 text-muted">{description}</p></Link>;
}

function EmptyState({ title, description, href, action }: { title: string; description: string; href: string; action: string }) {
  return <div className="rounded-xl bg-surface px-5 py-8 text-center"><p className="font-semibold text-ink">{title}</p><p className="mt-1 text-sm text-muted">{description}</p><Link href={href} className="mt-4 inline-flex rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white">{action}</Link></div>;
}
