"use client";

import Icon from "@/src/features/operator/components/ui/Icon";
import { useState } from "react";
import { reviewBookingPayment, useOperatorMutation } from "@/src/features/operator/queries";
import {
  bookingListState,
  BOOKING_STATE_META,
} from "@/src/features/operator/components/bookings/booking-state";
import type {
  OperatorBookingListItem,
  ReviewBookingPaymentInput,
} from "@/src/features/operator/types";
import ErrorCard from "@/src/features/operator/components/ui/ErrorCard";

const PAGE_SIZE = 10;

export default function OperatorBookingsList({
  bookings,
}: {
  bookings: OperatorBookingListItem[];
}) {
  const [page, setPage] = useState(1);
  const reviewPayment = useOperatorMutation<ReviewBookingPaymentInput>(
    reviewBookingPayment,
    ({ decision }) => (decision === "confirm" ? "Payment confirmed" : "Payment rejected"),
  );

  const pageCount = Math.max(1, Math.ceil(bookings.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const firstIndex = (currentPage - 1) * PAGE_SIZE;
  const visibleBookings = bookings.slice(firstIndex, firstIndex + PAGE_SIZE);

  return (
    <section
      aria-label="Bookings"
      className="rounded-2xl border border-line bg-white p-4 shadow-route sm:p-5"
    >
      <p className="text-sm text-muted">
        {bookings.length.toLocaleString("en-IN")} {bookings.length === 1 ? "booking" : "bookings"}
      </p>

      {reviewPayment.error && (
        <div className="mt-4">
          <ErrorCard message={reviewPayment.error.message} />
        </div>
      )}
      <div className="mt-4 space-y-3">
        {visibleBookings.map((booking) => (
          <BookingCard
            key={booking.id}
            booking={booking}
            disabled={reviewPayment.isPending}
            onReview={(decision) => {
              reviewPayment.reset();
              reviewPayment.mutate({
                vehicleId: booking.vehicle.id,
                bookingId: booking.id,
                decision,
              });
            }}
          />
        ))}
      </div>
      <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">
          Showing {firstIndex + 1}–{Math.min(firstIndex + PAGE_SIZE, bookings.length)} of{" "}
          {bookings.length.toLocaleString("en-IN")}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => setPage(Math.max(1, currentPage - 1))}
            className={paginationButtonClass}
          >
            Previous
          </button>
          <span aria-live="polite" className="min-w-20 text-center text-sm font-semibold text-ink">
            Page {currentPage} of {pageCount}
          </span>
          <button
            type="button"
            disabled={currentPage === pageCount}
            onClick={() => setPage(Math.min(pageCount, currentPage + 1))}
            className={paginationButtonClass}
          >
            Next
          </button>
        </div>
      </div>
    </section>
  );
}

function BookingCard({
  booking,
  disabled,
  onReview,
}: {
  booking: OperatorBookingListItem;
  disabled: boolean;
  onReview: (decision: "confirm" | "reject") => void;
}) {
  const locationRows = [booking.pickup?.location, booking.dropoff?.location];
  const locations = locationRows.filter((location): location is { name: string } =>
    Boolean(location),
  );
  const seatCodes = [...new Set(booking.seats.map((seat) => seat.seat_code))];
  const state = bookingListState(booking);
  const stateMeta = state ? BOOKING_STATE_META[state] : null;

  return (
    <article className="rounded-2xl border border-line bg-white p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-bold text-ink">Booking #{booking.booking_number}</h3>
            {stateMeta && (
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${stateMeta.className}`}
              >
                {stateMeta.label}
              </span>
            )}
          </div>
          <p className="mt-2 text-sm font-semibold text-ink">
            {locations.length === 2
              ? `${locations[0].name} → ${locations[1].name}`
              : "Route details unavailable"}
          </p>
          <div className="mt-3 grid gap-2 text-sm text-muted sm:grid-cols-2">
            <p>
              <span className="font-semibold text-ink">Passenger:</span>{" "}
              {booking.customer?.name ?? "Customer"}
            </p>
            <p>
              <span className="font-semibold text-ink">Travel date:</span>{" "}
              {formatDate(booking.service_date)}
            </p>
            <p>
              <span className="font-semibold text-ink">Vehicle:</span> {booking.vehicle.plate_no}
            </p>
            <p>
              <span className="font-semibold text-ink">Seats:</span>{" "}
              {seatCodes.length ? seatCodes.join(", ") : "—"}
            </p>
            <p>
              <span className="font-semibold text-ink">Amount:</span>{" "}
              {formatAmount(booking.total_amount)}
            </p>
            {booking.upi_transaction_id && (
              <p>
                <span className="font-semibold text-ink">UPI transaction ID:</span>{" "}
                {booking.upi_transaction_id}
              </p>
            )}
          </div>
          {(booking.customer?.phone || booking.customer?.email) && (
            <p className="mt-2 text-xs text-muted">
              {[booking.customer.phone, booking.customer.email].filter(Boolean).join(" · ")}
            </p>
          )}
        </div>
        {state === "review" && (
          <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0 sm:flex-wrap lg:pt-1">
            <button
              type="button"
              disabled={disabled}
              onClick={() => onReview("confirm")}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:cursor-wait disabled:opacity-60"
            >
              <Icon name="check" />
              Confirm payment
            </button>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onReview("reject")}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-200 disabled:cursor-wait disabled:opacity-60"
            >
              <Icon name="close" />
              Reject payment
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

function formatDate(value: string) {
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "UTC" }).format(date);
}

function formatAmount(value: number | string) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value));
}

const paginationButtonClass =
  "min-h-11 rounded-xl border border-line px-3 py-2 text-sm font-semibold text-ink hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-40";
