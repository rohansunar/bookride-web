"use client";

import { useLayoutEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import BackButton from "@/src/components/ui/BackButton";
import NoticeState from "@/src/components/ui/NoticeState";
import {
  formatDuration,
  formatInr,
  formatTravelDate,
  formatTripTime,
} from "@/src/lib/utils/format";
import { createBooking } from "../api";
import { draftStore } from "../draft-store";
import HeldSeatsNotice from "./HeldSeatsNotice";
import { bookingSummaryQuery } from "../queries";
import {
  toCreateBookingRequest,
  type BookingDraft,
  type BookingSummary as Summary,
  type Customer,
} from "../schema";

const CARD = "flex flex-col gap-3 rounded-2xl border border-line/80 bg-white p-4 shadow-card";
const SECTION_TITLE = "text-[14px] font-semibold leading-5 text-ink";
const MUTED = "text-[12px] font-normal leading-[17px] text-muted";
const VALUE = "text-[14px] font-medium leading-5 text-ink";
const SMALL = "text-[11px] font-semibold uppercase leading-[14px] tracking-[0.3px] text-muted";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

/** Seats with the same fare share a line, so a full vehicle stays readable. */
function groupFares(items: Summary["fare_breakdown"]["items"]) {
  const groups = new Map<number, string[]>();
  for (const { seat_code, amount } of items) {
    groups.set(amount, [...(groups.get(amount) ?? []), seat_code]);
  }
  return [...groups].map(([amount, codes]) => ({
    amount,
    codes,
    subtotal: Math.round(amount * codes.length * 100) / 100,
  }));
}

export default function BookingSummary() {
  const draft = draftStore.useValue();
  const [confirming, setConfirming] = useState(false);
  // Next keeps this page's state after leaving it, so reset on the way out. Coming
  // back with the browser or phone back button must show the held-seats notice.
  useLayoutEffect(() => () => setConfirming(false), []);
  if (draft === undefined) return null;
  if (!draft?.customer) {
    return (
      <NoticeState
        icon="seat"
        title="Booking details are missing"
        message="Please start again from seat selection."
        action={{ href: "/", label: "Back to Home" }}
      />
    );
  }
  // The seats are already held, so they would show as booked in a new summary.
  // Not while confirming here: the payment page is still on its way.
  if (draft.booking && !confirming) {
    return <HeldSeatsNotice bookingId={draft.booking.id} />;
  }
  return (
    <SummaryPage
      draft={draft}
      customer={draft.customer}
      onConfirm={() => setConfirming(true)}
    />
  );
}

function SummaryPage({
  draft,
  customer,
  onConfirm,
}: {
  draft: BookingDraft;
  customer: Customer;
  onConfirm: () => void;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const request = toCreateBookingRequest(draft, customer);
  const summaryQuery = useQuery(bookingSummaryQuery(request));
  const summary = summaryQuery.data;

  const booking = useMutation({
    mutationFn: () => createBooking(request),
    onSuccess: (result) => {
      draftStore.set({
        ...draft,
        booking: { id: result.booking_id, totalAmount: result.total_amount },
      });
      // The summary on screen is left alone: refetching it would report our own seats as taken.
      void queryClient.invalidateQueries({
        queryKey: ["customer"],
        predicate: (query) => query.queryKey[1] !== "booking-summary",
      });
      router.push("/book/payment-confirmation");
    },
  });

  const seatHref = `/book/seat?${new URLSearchParams({ trip_id: draft.trip.tripId })}`;

  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <header className="sticky top-0 z-10 border-b border-line/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-[448px] items-center gap-3 px-4 py-2.5">
          <BackButton href="/book/details" label="Back to details" />
          <h1 className="min-w-0 flex-1 text-[17px] font-semibold leading-6 text-ink">
            Trip Summary &amp; Pay
          </h1>
          <span className="shrink-0 rounded-full bg-brand-soft px-2.5 py-1 text-[10px] font-semibold uppercase leading-[13px] tracking-[0.3px] text-brand">
            Shared Cab
          </span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[448px] flex-1 flex-col gap-3 px-4 pb-3 pt-3 stagger">
        {summaryQuery.isPending && <SummarySkeleton />}

        {summaryQuery.isError && (
          <NoticeState
            inline
            icon="alert"
            title="We couldn't prepare your summary"
            message={summaryQuery.error.message}
            action={{ label: "Retry", onClick: () => void summaryQuery.refetch() }}
            secondaryAction={{ href: seatHref, label: "Back to seat selection" }}
          />
        )}

        {summary && <SummaryDetails summary={summary} />}
      </main>

      <footer className="sticky bottom-0 border-t border-line bg-white px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
        <div className="mx-auto w-full max-w-[448px]">
          {booking.error && (
            <p role="alert" className="mb-2 text-center text-[12px] leading-[17px] text-red-600">
              {booking.error.message}
            </p>
          )}
          <button
            type="button"
            disabled={!summary || booking.isPending || booking.isSuccess}
            onClick={() => {
              onConfirm();
              booking.mutate();
            }}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-3xl bg-brand px-5 py-3 text-center text-[14px] font-semibold leading-5 tracking-[0.1px] text-white shadow-cta transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span className="min-w-0 text-balance">
              {booking.isPending || booking.isSuccess
                ? "Holding your seats…"
                : summary
                  ? `Confirm & Pay ${formatInr(summary.fare_breakdown.total)}`
                  : "Confirm & Pay"}
            </span>
            <svg
              aria-hidden
              className="size-4 shrink-0"
              viewBox="3.33 0 13.34 13.33"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M13.4792 7.5H3.33333V5.83333H13.4792L8.8125 1.16667L10 0L16.6667 6.66667L10 13.3333L8.8125 12.1667L13.4792 7.5Z"
                fill="currentColor"
              />
            </svg>
          </button>
        </div>
      </footer>
    </div>
  );
}

function SummarySkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading summary" className="flex flex-col gap-4">
      {[0, 1, 2].map((i) => (
        <div key={i} className={`${CARD} animate-pulse`}>
          <div className="h-4 w-36 rounded-md bg-field" />
          <div className="h-4 w-52 rounded-md bg-field" />
          <div className="h-4 w-28 rounded-md bg-field" />
        </div>
      ))}
    </div>
  );
}

function SummaryField({ label, value, wide }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={`flex min-w-0 flex-col gap-0.5 ${wide ? "col-span-2" : ""}`}>
      <dt className={SMALL}>{label}</dt>
      <dd className="break-words text-[14px] font-medium leading-5 text-ink">{value}</dd>
    </div>
  );
}

function SummaryDetails({ summary }: { summary: Summary }) {
  const {
    origin,
    destination,
    travel_date: date,
    departs_at: departsAt,
    arrives_at: arrivesAt,
    duration_minutes: durationMin,
    pickup_point: boarding,
    dropoff_point: dropoff,
    operator,
    vehicle,
    seats,
    fare_breakdown: fare,
    customer,
  } = summary;

  return (
    <>
      <section className={CARD}>
        <h2 className={SECTION_TITLE}>Itinerary Timeline</h2>
        <div className="flex gap-3">
          <div className="flex w-4 flex-col items-center" aria-hidden>
            <span className="mt-1 size-3 shrink-0 rounded-full bg-brand" />
            <span className="w-px flex-1 bg-line" />
            <span className="size-3 shrink-0 rounded-full border-2 border-brand bg-white" />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <div className="flex flex-col">
              <p className={VALUE}>
                {departsAt ? formatTripTime(departsAt) : "—"} • {formatTravelDate(date)}
              </p>
              <p className="text-[14px] font-semibold leading-5 text-ink">{boarding.name}</p>
              <p className={MUTED}>Boarding point</p>
            </div>
            <div className="flex flex-col">
              <p className={VALUE}>
                {arrivesAt ? `${formatTripTime(arrivesAt)} (Est. Arrival)` : "—"}
              </p>
              <p className="text-[14px] font-semibold leading-5 text-ink">{dropoff.name}</p>
              <p className={MUTED}>
                {durationMin ? `${formatDuration(durationMin)} • ` : ""}
                {origin} → {destination}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className={CARD}>
        <div className="flex items-center gap-3">
          <span
            className="grid size-10 shrink-0 place-items-center rounded-full bg-brand/10 text-[13px] font-bold text-brand"
            aria-hidden
          >
            {initials(operator.name || vehicle.name) || "W"}
          </span>
          <div className="flex min-w-0 flex-col">
            <p className="truncate text-[14px] font-semibold leading-5 text-ink">
              {operator.name || "Operator"}
            </p>
            <p className="truncate text-[12px] font-normal leading-[17px] text-muted">
              {vehicle.name} • {vehicle.plate_no}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-line/70 pt-3">
          <p className={SMALL}>Seats ({seats.count})</p>
          <ul aria-label="Selected seats" className="flex flex-wrap gap-1.5">
            {seats.codes.map((code) => (
              <li
                key={code}
                className="rounded-lg bg-field px-2.5 py-1 text-[12px] font-semibold leading-[17px] text-ink"
              >
                {code}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={CARD}>
        <h2 className={SECTION_TITLE}>Fare Breakdown</h2>
        <ul className="flex flex-col gap-2">
          {groupFares(fare.items).map((group) => (
            <li key={group.amount} className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[13px] font-normal leading-5 text-muted">
                  {group.codes.length} {group.codes.length === 1 ? "seat" : "seats"} ×{" "}
                  {formatInr(group.amount)}
                </p>
                <p className="break-words text-[11px] leading-4 text-muted/80">
                  {group.codes.join(", ")}
                </p>
              </div>
              <p className="shrink-0 text-[14px] font-semibold leading-5 text-ink">
                {formatInr(group.subtotal)}
              </p>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between border-t border-line/70 pt-3">
          <p className="text-[15px] font-bold leading-6 text-ink">Total Payable</p>
          <p className="text-[18px] font-bold leading-6 text-brand">{formatInr(fare.total)}</p>
        </div>
        <p className="text-center text-[11px] font-normal leading-[14px] text-muted">
          Your seats are held for {summary.hold_minutes} minutes while you pay.
        </p>
      </section>

      <section className={CARD}>
        <h2 className={SECTION_TITLE}>Customer Details</h2>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
          <SummaryField label="Name" value={customer.name} />
          <SummaryField label="Phone" value={customer.phone} />
          <SummaryField label="Email" value={customer.email} wide />
        </dl>
      </section>
    </>
  );
}
