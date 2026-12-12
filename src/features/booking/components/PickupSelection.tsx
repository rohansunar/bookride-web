"use client";

import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";

const CONTEXT_KEYS = ["from", "to", "date", "seats", "trip_id", "vehicle_id"];

function withParams(params: URLSearchParams, path: string, keys: string[]) {
  const clean = new URLSearchParams();
  for (const key of keys) {
    const value = params.get(key);
    if (value) clean.set(key, value);
  }
  const qs = clean.toString();
  return `${path}${qs ? `?${qs}` : ""}`;
}

export default function PickupSelection() {
  const searchParams = useSearchParams();
  const seatHref = withParams(searchParams, "/book/seat", CONTEXT_KEYS);
  const resultsHref = withParams(searchParams, "/book/search", [
    "from",
    "to",
    "date",
    "seats",
  ]);

  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <header className="sticky top-0 z-10 border-b border-line/80 bg-white/95 px-4 pb-[15px] pt-3.5 backdrop-blur">
        <div className="flex items-center gap-3">
          <Link
            href={seatHref}
            aria-label="Back to seat selection"
            className="grid size-10 place-items-center rounded-full border border-line/60 bg-field p-px"
          >
            <Image src="/icons/arrow-left.svg" alt="" width={20} height={20} />
          </Link>
          <div className="flex flex-col">
            <h1 className="text-[16px] font-semibold leading-[22px] text-ink">
              Select Pickup Point
            </h1>
            <p className="text-[12px] font-normal leading-[17px] tracking-[0.1px] text-muted">
              Shared Cab booking • Preliminary step — pickup selection is not
              yet available
            </p>
          </div>
        </div>
      </header>

      <main className="flex flex-1 flex-col gap-4 px-4 pb-[60px] pt-5">
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-line bg-white/60 px-5 py-10 text-center">
          <p className="text-[14px] font-semibold leading-5 text-ink">
            Pickup points are not available yet
          </p>
          <p className="max-w-[320px] text-[12px] font-normal leading-[17px] text-muted">
            This is a preliminary pickup-selection step. Customer pickup
            locations require a backend API that has not been documented yet,
            and seat selection must be completed first.
          </p>
          <div className="mt-2 flex w-full max-w-[320px] flex-col gap-3">
            <button
              type="button"
              disabled
              className="flex min-h-12 w-full cursor-not-allowed items-center justify-center rounded-3xl bg-brand/40 px-5 py-3.5 text-[14px] font-semibold leading-5 tracking-[0.1px] text-white"
            >
              Continue
            </button>
            <Link
              href={seatHref}
              className="flex min-h-12 w-full items-center justify-center rounded-3xl border border-line/80 bg-white px-5 py-3.5 text-[14px] font-semibold leading-5 tracking-[0.1px] text-ink"
            >
              Back to seat selection
            </Link>
            <Link
              href={resultsHref}
              className="text-[13px] font-semibold text-brand"
            >
              Back to results
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
