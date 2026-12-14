"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { formatDuration, formatTravelDate, formatTripTime } from "@/src/lib/utils/format";

type CustomerDetails = { name: string; phone: string; email: string };

const REQUIRED = ["from", "to", "date", "seat_codes", "fare", "boarding", "dropoff"];

const SECTION_TITLE = "text-[14px] font-semibold leading-5 text-ink";
const MUTED = "text-[12px] font-normal leading-[17px] text-muted";
const VALUE = "text-[14px] font-medium leading-5 text-ink";

function inr(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

export default function BookingSummary() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [customer, setCustomer] = useState<CustomerDetails | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const raw = sessionStorage.getItem("wayo_booking_details");
        if (raw) setCustomer(JSON.parse(raw) as CustomerDetails);
      } catch {
        setCustomer(null);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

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

  const detailsQuery = searchParams.toString();

  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <div className="bg-white">
        <div className="mx-auto flex w-full max-w-[448px] flex-col px-4 pb-4 pt-3.5">
          <div className="flex items-center gap-3">
            <Link
              href={`/book/details?${detailsQuery}`}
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
            Demo booking — not a confirmed booking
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
          <p className="text-[11px] font-normal leading-[14px] text-muted">
            Boarding/drop-off are demo stops — pending the customer stops API.
          </p>
        </section>

        <section className="flex flex-col gap-4 rounded-2xl border border-line/80 bg-white p-[21px] shadow-card">
          <div className="flex items-center justify-between gap-3">
            <h2 className={SECTION_TITLE}>Co-Passenger &amp; Driver</h2>
            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-semibold uppercase leading-[13px] tracking-[0.3px] text-amber-700">
              Demo data
            </span>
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
              {inr(fare)}
            </p>
          </div>
          <div className="flex items-center justify-between border-t border-line/70 pt-3">
            <p className="text-[15px] font-bold leading-6 text-ink">Total Payable</p>
            <p className="text-[18px] font-bold leading-6 text-brand">{inr(fare)}</p>
          </div>
        </section>

        {customer && (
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
        )}
      </main>

      <footer className="sticky bottom-0 border-t border-line bg-white px-4 pb-4 pt-[17px]">
        <button
          type="button"
          onClick={() =>
            router.push(`/book/payment-confirmation?${detailsQuery}`)
          }
          className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-3xl bg-brand px-5 py-4 text-[14px] font-semibold leading-5 tracking-[0.1px] text-white shadow-cta"
        >
          Confirm &amp; Pay {inr(fare)}
          <Image src="/icons/details-arrow.svg" alt="" width={20} height={20} />
        </button>
        <p className="mt-2 text-center text-[11px] font-normal leading-[14px] text-muted">
          Demo flow — no payment is processed. Booking and payment APIs are
          pending; no seat reserved.
        </p>
      </footer>
    </div>
  );
}
