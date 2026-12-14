"use client";

import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import BottomNav from "@/src/components/layout/BottomNav";
import ApiModeBadge from "@/src/components/shared/ApiModeBadge";
import NoticeState from "@/src/components/shared/NoticeState";
import { formatDuration, formatTravelDate, formatTripTime } from "@/src/lib/utils/format";
import { parseBookingContext } from "@/src/features/booking/booking-context";

const SECTION = "text-[16px] font-semibold leading-[22px] text-ink";
const BODY = "text-[14px] font-normal leading-5 text-ink";
const SMALL = "text-[11px] font-semibold uppercase leading-[14px] tracking-[0.3px] text-muted";

export default function TrackRide() {
  const searchParams = useSearchParams();
  const ctx = parseBookingContext(searchParams);

  if (!ctx) {
    return (
      <NoticeState
        message="Booking context is missing. Please open this from My Bookings."
        actionHref="/bookings"
        actionLabel="Back to My Bookings"
      />
    );
  }

  const from = ctx.from;
  const to = ctx.to;
  const date = ctx.date;
  const seatCodes = ctx.seatCodes;
  const fare = ctx.fare;
  const boarding = ctx.boarding;
  const dropoff = ctx.dropoff;
  const vehicleName = ctx.vehicleName;
  const operatorName = ctx.operatorName;
  const plateNo = ctx.plateNo;
  const departsAt = ctx.departsAt;
  const arrivesAt = ctx.arrivesAt;
  const durationMin = ctx.durationMin ?? 0;

  return (
    <div className="flex min-h-dvh flex-col bg-surface pb-24">
      <header className="flex items-center gap-3 border-b border-line/60 bg-white px-4 pb-4 pt-3.5">
        <Link
          href="/bookings"
          aria-label="Back to My Bookings"
          className="grid size-10 place-items-center rounded-full bg-field"
        >
          <Image src="/icons/arrow-left.svg" alt="" width={20} height={20} />
        </Link>
        <div className="flex flex-col">
          <h1 className="text-[18px] font-semibold leading-6 text-ink">
            Track Ride
          </h1>
          <p className="text-[11px] font-semibold uppercase leading-[14px] tracking-[0.3px] text-brand">
            Demo preview — tracking unavailable
          </p>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[448px] flex-1 flex-col gap-4 px-4 pb-6 pt-4">
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-[13px] font-semibold leading-5 text-amber-800">
            Live tracking is not available yet
          </p>
          <p className="text-[12px] font-normal leading-[17px] text-amber-800/80">
            No tracking, driver-location or ETA API is documented. This page
            shows your trip details only — no vehicle position is being
            simulated.
          </p>
        </div>

        <section className="flex flex-col items-center gap-4 rounded-2xl border border-line/80 bg-white p-[21px] shadow-card">
          <div className="grid size-24 place-items-center rounded-2xl border-2 border-dashed border-line bg-field">
            <Image src="/icons/board-pin.svg" alt="" width={40} height={40} />
          </div>
          <div className="flex flex-col items-center gap-1 text-center">
            <h2 className={SECTION}>Boarding pass</h2>
            <p className={BODY}>{boarding || "—"}</p>
            <p className={SMALL}>Demo stop — QR issued after real booking</p>
          </div>
        </section>

        <section className="flex flex-col gap-4 rounded-2xl border border-line/80 bg-white p-[21px] shadow-card">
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
          <div className="flex items-center gap-3 border-t border-line/70 pt-4">
            <span className="grid size-12 place-items-center rounded-full bg-brand/10 text-[13px] font-bold text-brand" aria-hidden>
              {(operatorName || "W").slice(0, 2).toUpperCase()}
            </span>
            <div className="flex min-w-0 flex-col">
              <p className="text-[14px] font-semibold leading-5 text-ink">
                {operatorName || "Operator"}
              </p>
              <p className="text-[12px] font-normal leading-[17px] text-muted">
                {[vehicleName, plateNo].filter(Boolean).join(" • ") || "—"} •
                Seats {seatCodes.join(", ") || "—"}
              </p>
            </div>
          </div>
          <p className="text-[12px] font-normal leading-[17px] text-muted">
            {inrLabel(fare)} • {from} → {to}
          </p>
        </section>

        <section className="flex flex-col gap-3 rounded-2xl border border-line/80 bg-white p-[21px] shadow-card">
          <h2 className={SECTION}>Trip itinerary</h2>
          <div className="flex flex-col gap-0.5">
            <p className="text-[14px] font-semibold leading-5 text-ink">
              {boarding || "—"}
            </p>
            <p className="text-[12px] font-normal leading-[17px] text-muted">
              {departsAt ? formatTripTime(departsAt) : "—"} departure
            </p>
          </div>
          <div className="ml-1.5 h-6 w-px bg-line" aria-hidden />
          <div className="flex flex-col gap-0.5">
            <p className="text-[14px] font-semibold leading-5 text-ink">
              {dropoff || "—"}
            </p>
            <p className="text-[12px] font-normal leading-[17px] text-muted">
              {arrivesAt ? `${formatTripTime(arrivesAt)} est. arrival` : "—"}
            </p>
          </div>
        </section>
      </main>

      {/* Sticky above the fixed BottomNav (~66px tall) so the CTA never
          hides behind it. */}
      <footer className="sticky bottom-[66px] border-t border-line bg-white px-4 pb-4 pt-4">
        <div className="mx-auto flex w-full max-w-[448px] flex-col gap-2">
          <Link
            href="/bookings"
            className="flex min-h-[52px] w-full items-center justify-center rounded-3xl bg-brand px-5 py-3.5 text-[14px] font-semibold leading-5 tracking-[0.1px] text-white"
          >
            Back to My Bookings
          </Link>
        </div>
      </footer>
      <BottomNav />
      <ApiModeBadge />
    </div>
  );
}

function inrLabel(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}
