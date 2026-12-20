"use client";

import { useState } from "react";
import {
  formatInr,
  formatTravelDate,
  formatTripTime,
} from "@/src/lib/utils/format";

const CARD = "flex flex-col gap-4 rounded-2xl border border-line bg-white p-[19px] shadow-card";
const SECTION = "text-[16px] font-semibold leading-[22px] text-ink";
const SMALL = "text-[11px] font-semibold uppercase leading-[14px] tracking-[0.3px] text-muted";

function Detail({ label, value, wide }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={`flex min-w-0 flex-col gap-0.5 ${wide ? "col-span-2" : ""}`}>
      <dt className={SMALL}>{label}</dt>
      <dd className="break-words text-[14px] font-semibold leading-5 text-ink">{value}</dd>
    </div>
  );
}

export function BookingReferenceCard({ reference }: { reference?: string }) {
  const [copied, setCopied] = useState(false);

  const copyReference = async () => {
    if (!reference) return;
    try {
      await navigator.clipboard.writeText(reference);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access can be refused; the reference is still shown on screen.
    }
  };

  return (
    <section className="flex flex-col items-center gap-3 rounded-2xl bg-brand px-5 py-6 text-center text-white shadow-cta">
      <span aria-hidden className="grid size-12 place-items-center rounded-full bg-white/20">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </span>
      <div className="flex flex-col gap-1">
        <p className="text-[11px] font-semibold uppercase leading-[14px] tracking-[0.3px] text-white/80">
          Booking reference
        </p>
        <p className="font-mono text-[26px] font-bold leading-8 tracking-[0.18em]">
          {reference ?? "Not available"}
        </p>
      </div>
      {reference && (
        <button
          type="button"
          onClick={copyReference}
          className="rounded-full bg-white/15 px-4 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-white/25"
        >
          {copied ? "Copied" : "Copy reference"}
        </button>
      )}
      <p className="text-[12px] leading-[17px] text-white/85">
        Keep this reference for your records.
      </p>
    </section>
  );
}

export type BookingTripView = {
  trip: {
    from: string;
    to: string;
    travelDate: string;
    departsAt: string | null;
    arrivesAt: string | null;
    vehicleName: string;
    plateNo: string;
    operatorName: string | null;
  };
  seatCodes: string[];
  totalAmount: number;
  pickup: string;
  dropoff: string;
};

function tripTimeLabel(departsAt: string | null, arrivesAt: string | null): string {
  if (!departsAt && !arrivesAt) return "—";
  if (!arrivesAt) return formatTripTime(departsAt ?? "");
  if (!departsAt) return formatTripTime(arrivesAt);
  return `${formatTripTime(departsAt)} – ${formatTripTime(arrivesAt)}`;
}

export function BookingTripCard({ booking }: { booking: BookingTripView }) {
  const { trip } = booking;
  const vehicleLabel = [
    trip.operatorName,
    trip.vehicleName,
    trip.plateNo,
  ]
    .filter(Boolean)
    .join(" • ");

  return (
    <section className={CARD}>
      <h2 className={SECTION}>
        {trip.from} → {trip.to}
      </h2>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-4">
        <Detail label="Travel date" value={formatTravelDate(trip.travelDate)} />
        <Detail
          label="Time"
          value={tripTimeLabel(trip.departsAt, trip.arrivesAt)}
        />
        <Detail label="Seats" value={booking.seatCodes.join(", ")} />
        <Detail label="Amount paid" value={formatInr(booking.totalAmount)} />
        <Detail label="Pickup" value={booking.pickup} wide />
        <Detail label="Drop-off" value={booking.dropoff} wide />
        <Detail label="Operator & vehicle" value={vehicleLabel} wide />
      </dl>
    </section>
  );
}

export function paymentStatusLabel(paymentStatus: string): string {
  switch (paymentStatus) {
    case "verified":
      return "Payment verified";
    case "rejected":
      return "Payment rejected";
    case "submitted":
      return "Payment awaiting operator verification";
    case "not_submitted":
      return "Payment pending";
    default:
      return "Payment status unavailable";
  }
}
