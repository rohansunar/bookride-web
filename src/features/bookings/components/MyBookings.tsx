"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import BottomNav from "@/src/components/layout/BottomNav";
import {
  formatDuration,
  formatInr,
  formatTravelDate,
  formatTripTime,
} from "@/src/lib/utils/format";
import { todayLocal } from "@/src/lib/utils/date";
import { bookingsStore, type SavedBooking } from "../store";

type Tab = "upcoming" | "completed" | "cancelled";

const TABS: { key: Tab; label: string }[] = [
  { key: "upcoming", label: "Upcoming" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
];

const STATUS_STYLE: Record<Tab, string> = {
  upcoming: "bg-brand-soft text-brand",
  completed: "bg-field text-muted",
  cancelled: "bg-red-50 text-red-600",
};

export default function MyBookings() {
  const [tab, setTab] = useState<Tab>("upcoming");
  const saved = bookingsStore.useValue();
  const today = todayLocal();
  const statusOf = (booking: SavedBooking): Tab =>
    booking.status === "cancelled"
      ? "cancelled"
      : booking.trip.travelDate >= today
        ? "upcoming"
        : "completed";
  const bookings = (saved ?? []).filter((booking) => statusOf(booking) === tab);

  return (
    <div className="flex min-h-dvh flex-col bg-surface pb-24">
      <header className="border-b border-line/60 bg-white px-4 pb-4 pt-6">
        <div className="mx-auto flex w-full max-w-[448px] items-center justify-between">
          <h1 className="text-[24px] font-bold leading-[30px] tracking-[-0.6px] text-ink">
            My Bookings
          </h1>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[448px] flex-1 flex-col gap-4 px-4 pt-4">
        <div
          role="tablist"
          aria-label="Booking status filter"
          className="flex gap-1 rounded-full border border-line/80 bg-white p-1"
        >
          {TABS.map((t) => {
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t.key)}
                className={`flex-1 rounded-full px-3 py-2 text-[12px] font-semibold leading-[17px] tracking-[0.1px] ${
                  active ? "bg-brand text-white" : "text-muted"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {bookings.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-line/80 bg-white px-6 py-14 text-center shadow-card">
            <Image src="/icons/nav-bookings.svg" alt="" width={40} height={40} />
            <p className="text-[14px] font-semibold leading-5 text-ink">
              No {tab} bookings
            </p>
            <p className="text-[12px] font-normal leading-[17px] text-muted">
              Bookings made on this device appear here.
            </p>
          </div>
        ) : (
          bookings.map((b) => (
            <article
              key={b.id}
              className="flex flex-col gap-3 rounded-2xl border border-line/80 bg-white p-[21px] shadow-card"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 flex-col">
                  <h2 className="text-[16px] font-semibold leading-[22px] text-ink">
                    {b.trip.from} → {b.trip.to}
                  </h2>
                  <p className="text-[11px] font-semibold uppercase leading-[14px] tracking-[0.3px] text-muted">
                    {formatTravelDate(b.trip.travelDate)} •{" "}
                    {formatTripTime(b.trip.departsAt)}–{formatTripTime(b.trip.arrivesAt)} (
                    {formatDuration(b.trip.durationMin)})
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase leading-[13px] tracking-[0.3px] ${STATUS_STYLE[statusOf(b)]}`}
                >
                  {statusOf(b)}
                </span>
              </div>

              <p className="text-[13px] font-normal leading-5 text-muted">
                {b.trip.vehicleName} • {b.trip.plateNo} • {b.trip.operatorName}
              </p>
              <p className="text-[13px] font-normal leading-5 text-muted">
                Seats {b.seatCodes.join(", ")} • {formatInr(b.totalAmount)}
              </p>

              <div className="flex gap-2 border-t border-line/70 pt-3">
                <Link
                  href={`/bookings/track?${new URLSearchParams({ booking: b.id })}`}
                  className="flex min-h-10 flex-1 items-center justify-center rounded-xl bg-brand px-4 text-[13px] font-semibold leading-5 text-white"
                >
                  View ticket
                </Link>
              </div>
            </article>
          ))
        )}
      </main>

      <BottomNav />
    </div>
  );
}
