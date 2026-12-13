"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { formatTravelDate } from "@/src/lib/utils/format";

type CustomerDetails = { name: string; phone: string; email: string };

const REQUIRED = ["from", "to", "date", "seat_codes", "fare", "boarding", "dropoff"];

export default function BookingSummary() {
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
  const seatCodes = searchParams.get("seat_codes") ?? "";
  const fare = Number(searchParams.get("fare") ?? "0");
  const boarding = searchParams.get("boarding") ?? "";
  const dropoff = searchParams.get("dropoff") ?? "";
  const seatsCount = seatCodes.split(",").filter(Boolean).length;

  const rows: [string, string][] = [
    ["Route", `${from} → ${to}`],
    ["Travel date", date ? formatTravelDate(date) : date],
    ["Seats", `${seatCodes} (${seatsCount} ${seatsCount === 1 ? "seat" : "seats"})`],
    ["Boarding point", boarding],
    ["Drop-off point", dropoff],
    ["Fare", `₹${fare.toLocaleString("en-IN")}`],
  ];
  if (customer) {
    rows.push(["Name", customer.name], ["Phone", customer.phone], ["Email", customer.email]);
  }

  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <div className="mx-auto flex w-full max-w-[448px] flex-1 flex-col px-4 pb-10 pt-6">
        <div className="flex items-center gap-3">
          <Link
            href={`/book/details?${searchParams.toString()}`}
            aria-label="Back to details"
            className="grid size-10 place-items-center rounded-full bg-field"
          >
            <Image src="/icons/arrow-left.svg" alt="" width={20} height={20} />
          </Link>
          <h1 className="text-[18px] font-semibold leading-6 text-ink">
            Booking Summary
          </h1>
        </div>

        <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-dashed border-brand/50 bg-badge/40 p-4">
          <p className="text-[12px] font-semibold leading-[17px] text-brand">
            DEMO PREVIEW — not a confirmed booking
          </p>
          <p className="text-[12px] font-normal leading-[17px] text-muted">
            Booking creation and payment APIs are pending. No seat has been
            reserved and no payment has been made.
          </p>
        </div>

        <div className="mt-4 flex flex-col gap-4 rounded-2xl border border-line/80 bg-white p-[21px] shadow-card">
          {rows.map(([label, value]) => (
            <div key={label} className="flex flex-col gap-0.5">
              <p className="text-[11px] font-semibold uppercase leading-[14px] tracking-[0.55px] text-muted">
                {label}
              </p>
              <p className="text-[14px] font-medium leading-5 text-ink">{value}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            disabled
            className="flex min-h-[52px] w-full cursor-not-allowed items-center justify-center rounded-3xl bg-brand/40 px-5 py-4 text-[14px] font-semibold leading-5 tracking-[0.1px] text-white"
          >
            Proceed to Payment (pending backend)
          </button>
          <Link
            href="/home"
            className="flex min-h-[52px] w-full items-center justify-center rounded-3xl border border-line/80 bg-white px-5 py-4 text-[14px] font-semibold leading-5 tracking-[0.1px] text-ink"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
