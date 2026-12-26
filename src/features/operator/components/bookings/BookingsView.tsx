"use client";

import Icon from "@/src/features/operator/components/ui/Icon";
import { useQuery } from "@tanstack/react-query";
import OperatorBookingsList from "@/src/features/operator/components/bookings/OperatorBookingsList";
import ErrorCard from "@/src/features/operator/components/ui/ErrorCard";
import PageHeader from "@/src/features/operator/components/ui/PageHeader";
import RetryButton from "@/src/features/operator/components/ui/RetryButton";
import { fetchOperatorBookings, operatorQueryKeys } from "@/src/features/operator/queries";

export default function BookingsView() {
  const bookingsQuery = useQuery({
    queryKey: operatorQueryKeys.bookings,
    queryFn: ({ signal }) => fetchOperatorBookings(signal),
  });

  return (
    <main className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-7 sm:py-9">
      <PageHeader
        eyebrow="Operator workspace"
        title="Bookings"
        description="Confirm or reject submitted payments."
      />
      {bookingsQuery.isPending && <BookingsSkeleton />}
      {bookingsQuery.isError && (
        <>
          <ErrorCard message={bookingsQuery.error.message} />
          <RetryButton onClick={() => void bookingsQuery.refetch()} />
        </>
      )}
      {bookingsQuery.isSuccess && bookingsQuery.data.length === 0 && <EmptyBookings />}
      {bookingsQuery.isSuccess && bookingsQuery.data.length > 0 && (
        <OperatorBookingsList bookings={bookingsQuery.data} />
      )}
    </main>
  );
}

function BookingsSkeleton() {
  return (
    <div className="animate-pulse space-y-3" aria-label="Loading bookings">
      {[0, 1, 2].map((item) => (
        <div key={item} className="rounded-2xl border border-line bg-white p-5">
          <div className="h-5 w-48 rounded bg-field" />
          <div className="mt-4 h-4 w-72 max-w-full rounded bg-field" />
          <div className="mt-3 h-4 w-56 max-w-full rounded bg-field" />
        </div>
      ))}
    </div>
  );
}

function EmptyBookings() {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-white px-5 py-14 text-center">
      <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-brand-soft text-xl text-brand">
        <Icon name="bookings" className="size-6" />
      </span>
      <h2 className="mt-4 font-bold text-ink">No payments to review</h2>
      <p className="mx-auto mt-1 max-w-sm text-sm text-muted">
        Bookings appear here once a customer submits a payment.
      </p>
    </div>
  );
}
