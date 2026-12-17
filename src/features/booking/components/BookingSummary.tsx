"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import NoticeState from "@/src/components/ui/NoticeState";
import {
  formatDuration,
  formatInr,
  formatTravelDate,
  formatTripTime,
} from "@/src/lib/utils/format";
import { createBooking } from "../api";
import { draftStore } from "../draft-store";
import { seatTotal, toCreateBookingRequest, type BookingDraft, type Customer } from "../schema";

const SECTION_TITLE = "text-[14px] font-semibold leading-5 text-ink";
const MUTED = "text-[12px] font-normal leading-[17px] text-muted";
const VALUE = "text-[14px] font-medium leading-5 text-ink";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

export default function BookingSummary() {
  const draft = draftStore.useValue();
  if (draft === undefined) return null;
  if (!draft?.customer) {
    return (
      <NoticeState
        message="Booking details are missing. Please start from seat selection."
        actionHref="/"
        actionLabel="Back to Home"
      />
    );
  }
  return <Summary draft={draft} customer={draft.customer} />;
}

function Summary({ draft, customer }: { draft: BookingDraft; customer: Customer }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const booking = useMutation({
    mutationFn: () => createBooking(toCreateBookingRequest(draft, customer)),
    onSuccess: (result) => {
      draftStore.set({
        ...draft,
        booking: { id: result.booking_id, totalAmount: result.total_amount },
      });
      void queryClient.invalidateQueries({ queryKey: ["customer"] });
      router.push("/book/payment-confirmation");
    },
  });

  const {
    from,
    to,
    travelDate: date,
    vehicleName,
    operatorName,
    plateNo,
    departsAt,
    arrivesAt,
    durationMin,
  } = draft.trip;
  const boarding = draft.pickupPoint.name;
  const dropoff = draft.dropoffPoint.name;
  const seatCodes = draft.seats.map((seat) => seat.code);
  const seatsCount = seatCodes.length;
  const fare = draft.booking?.totalAmount ?? seatTotal(draft);

  const confirm = () => {
    // A held booking is paid for, never created a second time.
    if (draft.booking) router.push("/book/payment-confirmation");
    else booking.mutate();
  };

  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <div className="bg-white">
        <div className="mx-auto flex w-full max-w-[448px] flex-col px-4 pb-4 pt-3.5">
          <div className="flex items-center gap-3">
            <Link
              href="/book/details"
              aria-label="Back to details"
              className="grid size-10 shrink-0 place-items-center rounded-full bg-field"
            >
              <Image src="/icons/arrow-left.svg" alt="" width={20} height={20} />
            </Link>
            <h1 className="flex-1 text-[18px] font-semibold leading-6 text-ink">
              Trip Summary &amp; Pay
            </h1>
            <span className="rounded-full bg-brand-soft px-3 py-1 text-[11px] font-semibold uppercase leading-[14px] tracking-[0.3px] text-brand">
              Shared Cab
            </span>
          </div>
          <p className={`mt-1 pl-[52px] ${MUTED}`}>
            Review your trip before paying
          </p>
        </div>
      </div>

      <main className="mx-auto flex w-full max-w-[448px] flex-1 flex-col gap-4 px-4 pb-6 pt-4">
        <section className="flex flex-col gap-4 rounded-2xl border border-line/80 bg-white p-[21px] shadow-card">
          <h2 className={SECTION_TITLE}>Itinerary Timeline</h2>
          <div className="flex gap-3">
            <div className="flex w-4 flex-col items-center" aria-hidden>
              <span className="mt-1.5 size-3 shrink-0 rounded-full bg-brand" />
              <span className="w-px flex-1 bg-line" />
              <span className="size-3 shrink-0 rounded-full border-2 border-brand bg-white" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-4">
              <div className="flex flex-col gap-0.5">
                <p className={VALUE}>
                  {departsAt ? formatTripTime(departsAt) : "—"}
                  {date ? ` • ${formatTravelDate(date)}` : ""}
                </p>
                <p className="text-[14px] font-semibold leading-5 text-ink">
                  {boarding || "—"}
                </p>
                <p className={MUTED}>Boarding point</p>
              </div>
              <div className="flex flex-col gap-0.5">
                <p className={VALUE}>
                  {arrivesAt ? `${formatTripTime(arrivesAt)} (Est. Arrival)` : "—"}
                </p>
                <p className="text-[14px] font-semibold leading-5 text-ink">
                  {dropoff || "—"}
                </p>
                <p className={MUTED}>
                  {durationMin > 0 ? formatDuration(durationMin) : ""}
                  {from && to ? `${durationMin > 0 ? " • " : ""}${from} → ${to}` : ""}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-4 rounded-2xl border border-line/80 bg-white p-[21px] shadow-card">
          <div className="flex items-center justify-between gap-3">
            <h2 className={SECTION_TITLE}>Operator &amp; Seats</h2>
          </div>
          <div className="flex items-center gap-3">
            <span
              className="grid size-11 shrink-0 place-items-center rounded-full bg-brand/10 text-[14px] font-bold text-brand"
              aria-hidden
            >
              {initials(operatorName || vehicleName || "W")}
            </span>
            <div className="flex min-w-0 flex-col">
              <p className="truncate text-[14px] font-semibold leading-5 text-ink">
                {operatorName || "Operator"}
              </p>
              <p className="truncate text-[12px] font-normal leading-[17px] text-muted">
                {[vehicleName, plateNo].filter(Boolean).join(" • ") || "—"}
              </p>
            </div>
          </div>
          <div className="border-t border-line/70" />
          <div className="flex flex-col gap-2.5">
            <p className="text-[12px] font-semibold uppercase leading-[14px] tracking-[0.3px] text-muted">
              Selected Seats ({seatsCount})
            </p>
            <div className="flex flex-wrap gap-2">
              {seatCodes.map((code) => (
                <span
                  key={code}
                  className="rounded-lg bg-field px-3 py-1.5 text-[12px] font-semibold leading-[17px] text-ink"
                >
                  {code}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-4 rounded-2xl border border-line/80 bg-white p-[21px] shadow-card">
          <h2 className={SECTION_TITLE}>Fare Breakdown</h2>
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-normal leading-5 text-muted">
              Seat Fare ({seatsCount} {seatsCount === 1 ? "seat" : "seats"})
            </p>
            <p className="text-[14px] font-semibold leading-5 text-ink">
              {formatInr(fare)}
            </p>
          </div>
          <div className="flex items-center justify-between border-t border-line/70 pt-3">
            <p className="text-[15px] font-bold leading-6 text-ink">Total Payable</p>
            <p className="text-[18px] font-bold leading-6 text-brand">{formatInr(fare)}</p>
          </div>
        </section>

          <section className="flex flex-col gap-4 rounded-2xl border border-line/80 bg-white p-[21px] shadow-card">
            <h2 className={SECTION_TITLE}>Customer Details</h2>
            {(
              [
                ["Name", customer.name],
                ["Phone", customer.phone],
                ["Email", customer.email],
              ] as const
            ).map(([label, value]) => (
              <div key={label} className="flex flex-col gap-0.5">
                <p className="text-[11px] font-semibold uppercase leading-[14px] tracking-[0.55px] text-muted">
                  {label}
                </p>
                <p className={VALUE}>{value}</p>
              </div>
            ))}
          </section>
      </main>

      <footer className="sticky bottom-0 border-t border-line bg-white px-4 pb-4 pt-[17px]">
        {booking.error && (
          <p role="alert" className="mb-2 text-center text-[12px] leading-[17px] text-red-600">
            {booking.error.message}
          </p>
        )}
        <button
          type="button"
          disabled={booking.isPending}
          onClick={confirm}
          className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-3xl bg-brand px-5 py-4 text-[14px] font-semibold leading-5 tracking-[0.1px] text-white shadow-cta disabled:cursor-wait disabled:opacity-60"
        >
          {booking.isPending ? "Holding your seats…" : `Confirm & Pay ${formatInr(fare)}`}
          <Image src="/icons/details-arrow.svg" alt="" width={20} height={20} />
        </button>
        <p className="mt-2 text-center text-[11px] font-normal leading-[14px] text-muted">
          Your seats are held for 10 minutes while you pay.
        </p>
      </footer>
    </div>
  );
}
