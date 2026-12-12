"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { searchAvailableRoutes } from "@/src/lib/api/search";
import type { RouteResult } from "@/src/lib/api/types";
import { formatDuration, formatTravelDate, formatTripTime } from "@/src/lib/utils/format";
import { buildSearchRequest } from "../search-request";

type Status = "loading" | "error" | "done";

function resultsHref(params: URLSearchParams) {
  const clean = new URLSearchParams();
  for (const key of ["from", "to", "date", "seats"]) {
    const value = params.get(key);
    if (value) clean.set(key, value);
  }
  return `/book/search?${clean.toString()}`;
}

export default function SeatSelection() {
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<Status>("loading");
  const [route, setRoute] = useState<RouteResult | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const queryString = searchParams.toString();
  const request = useMemo(
    () => buildSearchRequest(new URLSearchParams(queryString)),
    [queryString]
  );
  const tripId = searchParams.get("trip_id")?.trim() ?? "";
  const backHref = resultsHref(new URLSearchParams(queryString));
  const viewStatus: Status = request && tripId ? status : "error";

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      if (!request || !tripId) return;
      try {
        const data = await searchAvailableRoutes(request);
        const match = data.routes.find((r) => r.trip_id === tripId);
        if (!cancelled) {
          setRoute(match ?? null);
          setStatus("done");
        }
      } catch {
        if (!cancelled) setStatus("error");
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [request, tripId, retryCount]);

  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <header className="sticky top-0 z-10 border-b border-line/80 bg-white/95 px-4 pb-[15px] pt-3.5 backdrop-blur">
        <div className="flex items-center gap-3">
          <Link
            href={backHref}
            aria-label="Back to results"
            className="grid size-10 place-items-center rounded-full border border-line/60 bg-field p-px"
          >
            <Image src="/icons/arrow-left.svg" alt="" width={20} height={20} />
          </Link>
          <div className="flex flex-col">
            <h1 className="text-[16px] font-semibold leading-[22px] text-ink">
              Seat Selection
            </h1>
            <p className="text-[12px] font-normal leading-[17px] tracking-[0.1px] text-muted">
              Shared Cab booking • Preliminary step — seat picking is not yet
              available
            </p>
          </div>
        </div>
      </header>

      <main className="flex flex-1 flex-col gap-4 px-4 pb-[60px] pt-5">
        {viewStatus === "loading" && (
          <div className="flex animate-pulse flex-col gap-3.5 rounded-2xl border border-line/80 bg-white p-[17px]">
            <div className="h-6 w-44 rounded-md bg-field" />
            <div className="h-4 w-24 rounded-md bg-field" />
            <div className="border-t border-line/70 pt-3.5">
              <div className="h-4 w-40 rounded-md bg-field" />
            </div>
          </div>
        )}

        {viewStatus === "error" && (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <p className="text-[14px] font-medium leading-5 text-muted">
              {!request || !tripId
                ? "Please go back and select a ride first."
                : "We couldn't load this ride right now. Please try again."}
            </p>
            {(request && tripId) && (
              <button
                type="button"
                onClick={() => {
                  setStatus("loading");
                  setRetryCount((c) => c + 1);
                }}
                className="rounded-full bg-brand px-5 py-2.5 text-[13px] font-semibold text-white"
              >
                Retry
              </button>
            )}
            <Link href={backHref} className="text-[13px] font-semibold text-brand">
              Back to results
            </Link>
          </div>
        )}

        {viewStatus === "done" && !route && (
          <div className="flex flex-col items-center gap-2 py-16 text-center">
            <p className="text-[14px] font-medium leading-5 text-muted">
              This ride is no longer available. Availability may have changed.
            </p>
            <Link href={backHref} className="mt-2 text-[13px] font-semibold text-brand">
              Back to results
            </Link>
          </div>
        )}

        {viewStatus === "done" && route && (
          <>
            <article className="flex flex-col gap-3.5 rounded-2xl border border-line/80 bg-white p-[17px] shadow-[0_6px_11px_rgb(15_23_42/0.05)]">
              <div className="flex items-start justify-between">
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[18px] font-semibold leading-6 text-ink">
                      {formatTripTime(route.trip_departs_at)}
                    </span>
                    <span className="text-[12px] leading-[17px] text-slate-500">→</span>
                    <span className="text-[18px] font-semibold leading-6 text-ink">
                      {formatTripTime(route.trip_arrives_at)}
                    </span>
                  </div>
                  <p className="text-[12px] font-normal leading-[17px] tracking-[0.1px] text-muted">
                    {formatDuration(route.travel_time_minutes)} •{" "}
                    {formatTravelDate(route.travel_date)}
                  </p>
                </div>
                <p className="pt-1 text-[11px] font-semibold leading-[14px] tracking-[0.3px] text-brand">
                  {route.available_seat_count}{" "}
                  {route.available_seat_count === 1 ? "seat" : "seats"} left
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-line/70 pt-3.5">
                <div className="flex flex-col gap-0.5">
                  <p className="text-[14px] font-semibold leading-5 tracking-[0.1px] text-ink">
                    {route.vehicle_name || route.plate_no}
                  </p>
                  <p className="text-[12px] font-normal leading-[17px] tracking-[0.1px] text-muted">
                    {route.operator_name} • {route.plate_no}
                  </p>
                </div>
              </div>
            </article>

            <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-line bg-white/60 px-5 py-10 text-center">
              <p className="text-[14px] font-semibold leading-5 text-ink">
                Seat selection is not available yet
              </p>
              <p className="max-w-[320px] text-[12px] font-normal leading-[17px] text-muted">
                This is a preliminary seat-selection step. The seat map requires
                the{" "}
                <code className="rounded bg-field px-1 py-0.5 text-[11px]">
                  get-vehicle-seats
                </code>{" "}
                response schema, which is not yet documented by the backend.
                Pickup point selection will appear after a seat is selected.
              </p>
              <button
                type="button"
                disabled
                className="mt-2 flex min-h-12 w-full max-w-[320px] cursor-not-allowed items-center justify-center rounded-3xl bg-brand/40 px-5 py-3.5 text-[14px] font-semibold leading-5 tracking-[0.1px] text-white"
              >
                Select a seat to continue
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
