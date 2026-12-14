"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { formatDuration, formatTravelDate, formatTripTime } from "@/src/lib/utils/format";
import ApiModeBadge from "@/src/components/shared/ApiModeBadge";

const REQUIRED = ["from", "to", "date", "seat_codes", "fare", "boarding", "dropoff"];

const TITLE = "text-[18px] font-semibold leading-6 text-ink";
const SECTION = "text-[16px] font-semibold leading-[22px] text-ink";
const BODY = "text-[14px] font-normal leading-5 text-ink";
const SMALL = "text-[11px] font-semibold uppercase leading-[14px] tracking-[0.3px] text-muted";

function inr(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-[19px] shadow-card">
      {children}
    </div>
  );
}

export default function PaymentConfirmation() {
  const searchParams = useSearchParams();
  const hasContext = REQUIRED.every((k) => searchParams.get(k));

  if (!hasContext) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-surface px-4 text-center">
        <p className="text-[14px] font-medium leading-5 text-muted">
          Booking context is missing. Please start from seat selection.
        </p>
        <Link href="/home" className="text-[13px] font-semibold text-brand">
          Back to Home
        </Link>
      </div>
    );
  }

  const from = searchParams.get("from") ?? "";
  const to = searchParams.get("to") ?? "";
  const date = searchParams.get("date") ?? "";
  const seatCodes = (searchParams.get("seat_codes") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const seatsCount = seatCodes.length;
  const fare = Number(searchParams.get("fare") ?? "0");
  const boarding = searchParams.get("boarding") ?? "";
  const dropoff = searchParams.get("dropoff") ?? "";
  const vehicleName = searchParams.get("vehicle_name") ?? "";
  const operatorName = searchParams.get("operator_name") ?? "";
  const plateNo = searchParams.get("plate_no") ?? "";
  const departsAt = searchParams.get("departs_at") ?? "";
  const arrivesAt = searchParams.get("arrives_at") ?? "";
  const durationMin = Number(searchParams.get("duration_min") ?? "0");

  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <header className="border-b border-line/60 bg-white px-4 pb-3 pt-3.5">
        <div className="mx-auto flex w-full max-w-[448px] flex-col">
          <h1 className={TITLE}>Booking Confirmation</h1>
          <p className="mt-0.5 text-[11px] font-semibold uppercase leading-[14px] tracking-[0.3px] text-brand">
            Shared Cab • Demo preview — payment pending
          </p>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[448px] flex-1 flex-col gap-4 px-4 pb-6 pt-4">
        <Card>
          <span className="w-fit rounded-full bg-amber-100 px-3 py-1 text-[11px] font-semibold uppercase leading-[14px] tracking-[0.3px] text-amber-700">
            Payment pending
          </span>
          <p className="text-[20px] font-bold leading-[26px] tracking-[-0.1px] text-brand">
            {inr(fare)} total payable
          </p>
          <p className={BODY}>
            Seats {seatCodes.join(", ") || "—"} selected — booking is not
            confirmed and no payment has been made.
          </p>
        </Card>

        <Card>
          <h2 className={SECTION}>
            {from} → {to}
          </h2>
          <p className="text-[11px] font-semibold uppercase leading-[14px] tracking-[0.3px] text-muted">
            {date ? formatTravelDate(date) : ""}
            {departsAt || arrivesAt
              ? ` • ${departsAt ? formatTripTime(departsAt) : "—"}–${
                  arrivesAt ? formatTripTime(arrivesAt) : "—"
                }`
              : ""}
            {durationMin > 0 ? ` (${formatDuration(durationMin)})` : ""}
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-0.5">
              <p className={SMALL}>Status</p>
              <p className="text-[14px] font-semibold leading-5 text-ink">
                Pending — demo
              </p>
            </div>
            <div className="flex flex-col gap-0.5">
              <p className={SMALL}>Seats</p>
              <p className="text-[14px] font-semibold leading-5 text-ink">
                {seatCodes.join(", ") || "—"}
              </p>
            </div>
          </div>
          <p className={BODY}>
            {[vehicleName, plateNo].filter(Boolean).join(" • ") || "—"}
          </p>
          <p className="text-[11px] font-semibold uppercase leading-[14px] tracking-[0.3px] text-muted">
            {operatorName || "Operator"}
          </p>
          <p className={BODY}>
            {seatsCount} {seatsCount === 1 ? "seat" : "seats"} • {inr(fare)}{" "}
            total
          </p>
          <p className="text-[11px] font-semibold uppercase leading-[14px] tracking-[0.3px] text-brand">
            Total payable: {inr(fare)} • payment pending
          </p>
        </Card>

        <Card>
          <h2 className={SECTION}>Your pickup point</h2>
          <p className={BODY}>{boarding || "—"}</p>
          <p className="text-[11px] font-semibold uppercase leading-[14px] tracking-[0.3px] text-muted">
            Demo stop — pending the customer stops API
          </p>
          <p className="text-[11px] font-semibold uppercase leading-[14px] tracking-[0.3px] text-muted">
            Drop-off: {dropoff || "—"}
          </p>
        </Card>

        <button
          type="button"
          disabled
          className="flex min-h-[52px] w-full cursor-not-allowed items-center justify-center rounded-3xl bg-field px-5 py-3.5 text-[14px] font-semibold leading-5 tracking-[0.1px] text-ink/50"
        >
          View My Bookings
        </button>
        <p className="text-center text-[11px] font-semibold uppercase leading-[14px] tracking-[0.3px] text-muted">
          Boarding pass available after booking confirmation.
        </p>
      </main>

      <footer className="sticky bottom-0 border-t border-line bg-white px-4 pb-4 pt-4">
        <div className="mx-auto w-full max-w-[448px]">
          <button
            type="button"
            disabled
            className="flex min-h-[52px] w-full cursor-not-allowed items-center justify-center rounded-3xl bg-brand/40 px-5 py-3.5 text-[14px] font-semibold leading-5 tracking-[0.1px] text-white"
          >
            Open Boarding Pass &amp; Track Ride
          </button>
        </div>
      </footer>
      <ApiModeBadge />
    </div>
  );
}
