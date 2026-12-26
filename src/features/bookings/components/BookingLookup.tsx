"use client";

import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import NoticeState from "@/src/components/ui/NoticeState";
import BackButton from "@/src/components/ui/BackButton";
import { ApiError } from "@/src/lib/api/client";
import {
  formatDuration,
  formatInr,
  formatTravelDate,
  formatTripTime,
} from "@/src/lib/utils/format";
import { bookingReferenceSchema, type FoundBooking } from "../schema";
import { bookingLookupQuery } from "../queries";
import { paymentStatusLabel } from "./SavedBookingDetails";

const FIELD_LABEL =
  "text-[11px] font-semibold uppercase leading-[14px] tracking-[0.55px] text-muted";
const SMALL =
  "text-[10px] font-semibold uppercase leading-[13px] tracking-[0.4px] text-muted";
const CARD = "flex flex-col rounded-2xl border border-line bg-white p-4 shadow-card";

const PAYMENT_STYLE: Record<string, string> = {
  verified: "bg-brand-soft text-brand",
  rejected: "bg-red-50 text-red-600",
  submitted: "bg-amber-100 text-amber-700",
  not_submitted: "bg-field text-muted",
};

function tripTimeLabel(departsAt: string | null, arrivesAt: string | null): string {
  if (!departsAt && !arrivesAt) return "—";
  if (!arrivesAt) return formatTripTime(departsAt ?? "");
  if (!departsAt) return formatTripTime(arrivesAt);
  return `${formatTripTime(departsAt)} – ${formatTripTime(arrivesAt)}`;
}

function CopyButton({
  value,
  label,
  onBrand = false,
}: {
  value: string;
  label: string;
  onBrand?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access can be refused; the value is still shown on screen.
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy ${label}`}
      className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors ${
        onBrand
          ? "bg-white/15 text-white hover:bg-white/25"
          : "border border-line bg-white text-brand hover:bg-field"
      }`}
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

function SummaryField({ label, value, wide }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={`flex min-w-0 flex-col gap-0.5 ${wide ? "col-span-2" : ""}`}>
      <dt className={SMALL}>{label}</dt>
      <dd className="break-words text-[13px] font-semibold leading-[18px] text-ink">{value}</dd>
    </div>
  );
}

export default function BookingLookup() {
  const [reference, setReference] = useState("");
  const [submittedReference, setSubmittedReference] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [searchExpanded, setSearchExpanded] = useState(false);
  const lookup = useQuery(bookingLookupQuery(submittedReference));

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = bookingReferenceSchema.safeParse(reference);
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      setSubmittedReference(null);
      return;
    }
    setError("");
    setSearchExpanded(false);
    if (parsed.data === submittedReference) {
      void lookup.refetch();
    } else {
      setSubmittedReference(parsed.data);
    }
  };

  const notFound =
    lookup.isError && lookup.error instanceof ApiError && lookup.error.status === 404;
  const showResult = submittedReference !== null && lookup.isSuccess;

  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <header className="sticky top-0 z-10 border-b border-line/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-[448px] items-center gap-3 px-4 py-3">
          <BackButton href="/" label="Back to home" />
          <div className="min-w-0 flex-1">
            <h1 className="text-[17px] font-semibold leading-6 text-ink">
              Find your booking
            </h1>
            <p className="truncate text-[12px] leading-[17px] text-muted">
              Search with your booking reference
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[448px] flex-1 flex-col gap-3 px-4 pb-5 pt-3">
        {showResult && (
          <button
            type="button"
            aria-expanded={searchExpanded}
            onClick={() => setSearchExpanded((open) => !open)}
            className="flex min-h-11 items-center justify-between gap-2 rounded-2xl border border-line/80 bg-white px-4 py-2 text-left shadow-card"
          >
            <span className="text-[13px] font-semibold text-brand">Search booking</span>
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              className={`size-4 shrink-0 text-muted transition-transform ${
                searchExpanded ? "rotate-180" : ""
              }`}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
        )}

        {(!showResult || searchExpanded) && (
          <form noValidate onSubmit={handleSubmit} className={`${CARD} gap-3`}>
            <div className="flex flex-col gap-1">
              <label htmlFor="booking-reference" className={FIELD_LABEL}>
                Booking reference
              </label>
              <p className="text-[12px] leading-[17px] text-muted">
                Enter the 8-character reference shown on your booking confirmation.
              </p>
            </div>
            <input
              id="booking-reference"
              value={reference}
              onChange={(event) => {
                setReference(event.target.value.toUpperCase());
                setSubmittedReference(null);
                setError("");
              }}
              maxLength={8}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              placeholder="e.g. 7K3M9Q2X"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "booking-reference-error" : undefined}
              className="min-h-12 rounded-3xl border border-line/80 bg-field/70 px-4 font-mono text-[16px] font-semibold tracking-[0.12em] text-ink outline-none placeholder:font-sans placeholder:font-normal placeholder:tracking-normal focus-visible:outline-2 focus-visible:outline-brand"
            />
            {error && (
              <p
                id="booking-reference-error"
                role="alert"
                className="text-[12px] font-medium leading-[17px] text-red-600"
              >
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={lookup.isFetching}
              className="flex min-h-[52px] w-full items-center justify-center rounded-3xl bg-brand px-5 py-3.5 text-[14px] font-semibold leading-5 tracking-[0.1px] text-white shadow-cta disabled:cursor-wait disabled:opacity-60"
            >
              {lookup.isFetching ? "Searching…" : "Search booking"}
            </button>
          </form>
        )}

        {!showResult && submittedReference && lookup.isPending && (
          <div
            aria-busy="true"
            aria-label="Searching booking"
            className={`${CARD} animate-pulse gap-3`}
          >
            <div className="h-5 w-40 rounded-md bg-field" />
            <div className="h-4 w-56 rounded-md bg-field" />
            <div className="h-20 rounded-xl bg-field" />
          </div>
        )}

        {notFound && (
          <div role="status">
            <NoticeState
              inline
              icon="search"
              title={`No booking found for ${submittedReference}`}
              message="Check the reference and try again."
              action={{ href: "/", label: "Back to Home" }}
            />
          </div>
        )}

        {submittedReference && lookup.isError && !notFound && (
          <NoticeState
            inline
            icon="alert"
            title="We couldn't search right now"
            message={lookup.error.message}
            action={{ label: "Retry", onClick: () => void lookup.refetch() }}
          />
        )}

        {showResult && <BookingResult booking={lookup.data} />}
      </main>
    </div>
  );
}

function BookingResult({ booking }: { booking: FoundBooking }) {
  const { trip } = booking;
  const vehicleLine = [
    trip.operator.name,
    trip.vehicle.name,
    trip.vehicle.plate_no,
  ]
    .filter(Boolean)
    .join(" • ");
  const timeLine = [
    formatTravelDate(booking.service_date),
    tripTimeLabel(trip.departs_at, trip.arrives_at),
    trip.duration_minutes !== null ? formatDuration(trip.duration_minutes) : null,
  ]
    .filter(Boolean)
    .join(" • ");
  const pickup = booking.pickup_point?.name ?? trip.origin;
  const dropoff = booking.dropoff_point?.name ?? trip.destination;
  const transactionId = booking.payment.transaction_id;

  return (
    <>
      <section className="flex items-center justify-between gap-3 rounded-2xl bg-brand px-4 py-3 text-white shadow-cta">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase leading-[13px] tracking-[0.4px] text-white/80">
            Booking reference
          </p>
          <p className="font-mono text-[20px] font-bold leading-7 tracking-[0.15em]">
            {booking.booking_number}
          </p>
        </div>
        <CopyButton
          value={booking.booking_number}
          label="booking reference"
          onBrand
        />
      </section>

      <section className={`${CARD} gap-3`}>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-[15px] font-semibold leading-5 text-ink">
              {trip.origin} → {trip.destination}
            </h2>
            <p className="text-[12px] leading-[17px] text-muted">{timeLine}</p>
          </div>
          <span className="shrink-0 rounded-full bg-field px-2.5 py-1 text-[10px] font-semibold uppercase leading-[13px] tracking-[0.3px] text-muted">
            {booking.status}
          </span>
        </div>
        <dl className="grid grid-cols-2 gap-x-3 gap-y-2.5 border-t border-line/70 pt-3">
          <SummaryField label="Seats" value={booking.seats.codes.join(", ")} />
          <SummaryField label="Pickup" value={pickup} />
          <SummaryField label="Drop-off" value={dropoff} />
          <SummaryField label="Operator & vehicle" value={vehicleLine} wide />
        </dl>
      </section>

      <section className={`${CARD} gap-2.5`}>
        <div className="flex flex-col gap-0.5">
          <h2 className="text-[14px] font-semibold leading-5 text-ink">Contact the operator</h2>
          <p className="text-[12px] leading-[17px] text-muted">
            For changes, refunds or payment questions.
          </p>
        </div>
        <dl className="grid grid-cols-1 gap-2.5 border-t border-line/70 pt-2.5">
          <div className="flex flex-col gap-0.5">
            <dt className={SMALL}>Phone</dt>
            <dd className="text-[13px] font-semibold leading-[18px] text-ink">
              {trip.operator.phone ? (
                <a
                  href={`tel:${trip.operator.phone.replace(/\s/g, "")}`}
                  className="text-brand underline underline-offset-2"
                >
                  {trip.operator.phone}
                </a>
              ) : (
                "Not available"
              )}
            </dd>
          </div>
          <div className="flex min-w-0 flex-col gap-0.5">
            <dt className={SMALL}>Email</dt>
            <dd className="break-all text-[13px] font-semibold leading-[18px] text-ink">
              {trip.operator.email ? (
                <a
                  href={`mailto:${trip.operator.email}`}
                  className="text-brand underline underline-offset-2"
                >
                  {trip.operator.email}
                </a>
              ) : (
                "Not available"
              )}
            </dd>
          </div>
        </dl>
      </section>

      <section className={`${CARD} gap-2.5`}>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[14px] font-semibold leading-5 text-ink">
            Payment information
          </h2>
          <span
            className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase leading-[13px] tracking-[0.3px] ${
              PAYMENT_STYLE[booking.payment_status] ?? "bg-field text-muted"
            }`}
          >
            {paymentStatusLabel(booking.payment_status)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2 rounded-xl border border-brand/20 bg-brand-soft/50 px-3 py-2">
          <div className="min-w-0">
            <p className={SMALL}>Transaction ID</p>
            <p className="break-all text-[13px] font-semibold leading-5 text-ink">
              {transactionId ?? "Not available"}
            </p>
          </div>
          {transactionId && <CopyButton value={transactionId} label="transaction ID" />}
        </div>
        <div className="flex items-center justify-between border-t border-line/70 pt-2.5">
          <span className="text-[12px] text-muted">Amount paid</span>
          <span className="text-[15px] font-bold text-ink">
            {formatInr(booking.total_amount)}
          </span>
        </div>
      </section>
    </>
  );
}
