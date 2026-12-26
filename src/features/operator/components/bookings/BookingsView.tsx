"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Icon from "@/src/features/operator/components/ui/Icon";
import BookingFilters from "@/src/features/operator/components/bookings/BookingFilters";
import OperatorBookingsList from "@/src/features/operator/components/bookings/OperatorBookingsList";
import {
  DEFAULT_BOOKING_FILTERS,
  hasActiveFilters,
  hasInvalidDateRange,
  toBookingsQuery,
  type BookingFilterValue,
} from "@/src/features/operator/components/bookings/booking-filters";
import ErrorCard from "@/src/features/operator/components/ui/ErrorCard";
import PageHeader from "@/src/features/operator/components/ui/PageHeader";
import RetryButton from "@/src/features/operator/components/ui/RetryButton";
import {
  fetchOperatorBookings,
  fetchOperatorVehicles,
  operatorQueryKeys,
} from "@/src/features/operator/queries";

export default function BookingsView() {
  const [filters, setFilters] = useState<BookingFilterValue>(DEFAULT_BOOKING_FILTERS);
  const query = toBookingsQuery(filters);
  const invalidRange = hasInvalidDateRange(filters);

  const vehiclesQuery = useQuery({
    queryKey: operatorQueryKeys.vehicles,
    queryFn: ({ signal }) => fetchOperatorVehicles(signal),
  });
  const bookingsQuery = useQuery({
    queryKey: operatorQueryKeys.bookings(query),
    queryFn: ({ signal }) => fetchOperatorBookings(query, signal),
    enabled: !invalidRange,
  });

  return (
    <main className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-7 sm:py-9">
      <PageHeader
        eyebrow="Operator workspace"
        title="Bookings"
        description="Review payments, and see confirmed and cancelled bookings."
      />
      <BookingFilters vehicles={vehiclesQuery.data ?? []} value={filters} onChange={setFilters} />
      {invalidRange && <ErrorCard message="Travel to must be on or after travel from." />}
      {!invalidRange && bookingsQuery.isPending && <BookingsSkeleton />}
      {!invalidRange && bookingsQuery.isError && (
        <>
          <ErrorCard message={bookingsQuery.error.message} />
          <RetryButton onClick={() => void bookingsQuery.refetch()} />
        </>
      )}
      {!invalidRange && bookingsQuery.isSuccess && bookingsQuery.data.length === 0 && (
        <EmptyBookings filtered={hasActiveFilters(filters)} />
      )}
      {!invalidRange && bookingsQuery.isSuccess && bookingsQuery.data.length > 0 && (
        // Keyed by the filters so a new filter starts again on page one.
        <OperatorBookingsList key={JSON.stringify(query)} bookings={bookingsQuery.data} />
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

function EmptyBookings({ filtered }: { filtered: boolean }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-white px-5 py-14 text-center">
      <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-brand-soft text-xl text-brand">
        <Icon name="bookings" className="size-6" />
      </span>
      <h2 className="mt-4 font-bold text-ink">
        {filtered ? "No bookings match these filters" : "No bookings yet"}
      </h2>
      <p className="mx-auto mt-1 max-w-sm text-sm text-muted">
        {filtered
          ? "Try a different vehicle, travel date or payment status."
          : "Bookings appear here once a customer submits a payment."}
      </p>
    </div>
  );
}
