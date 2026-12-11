"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { searchAvailableRoutes } from "@/src/lib/api/search";
import type { RouteResult, SearchRoutesRequest } from "@/src/lib/api/types";
import { formatTravelDate } from "@/src/lib/utils/format";
import RideResultCard from "./RideResultCard";

type Status = "loading" | "error" | "done";

function buildRequest(params: URLSearchParams): SearchRoutesRequest | null {
  const from = params.get("from")?.trim() ?? "";
  const to = params.get("to")?.trim() ?? "";
  const travelDate = params.get("date")?.trim() ?? "";
  const minSeats = Number.parseInt(params.get("seats") ?? "", 10);

  if (!from || !to || !travelDate || Number.isNaN(minSeats) || minSeats < 1) {
    return null;
  }
  return { from, to, travelDate, minSeats };
}

function SkeletonCard() {
  return (
    <div className="flex animate-pulse flex-col gap-3.5 rounded-2xl border border-line/80 bg-white p-[17px]">
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-2">
          <div className="h-6 w-44 rounded-md bg-field" />
          <div className="h-4 w-24 rounded-md bg-field" />
        </div>
        <div className="h-4 w-16 rounded-md bg-field" />
      </div>
      <div className="border-t border-line/70 pt-3.5">
        <div className="h-4 w-40 rounded-md bg-field" />
        <div className="mt-2 h-3 w-32 rounded-md bg-field" />
      </div>
      <div className="h-12 rounded-3xl bg-field" />
    </div>
  );
}

export default function SearchResults({
  mode = "shared",
}: {
  mode?: "shared" | "private";
}) {
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<Status>("loading");
  const [routes, setRoutes] = useState<RouteResult[]>([]);
  const [retryCount, setRetryCount] = useState(0);

  const queryString = searchParams.toString();
  const request = useMemo(
    () => buildRequest(new URLSearchParams(queryString)),
    [queryString]
  );
  const viewStatus: Status = request ? status : "error";
  const from = searchParams.get("from")?.trim() ?? "";
  const to = searchParams.get("to")?.trim() ?? "";
  const date = searchParams.get("date")?.trim() ?? "";
  const otherPath = mode === "shared" ? "/book/private" : "/book/search";
  const otherParams = new URLSearchParams(queryString).toString();
  const rideLabel =
    mode === "shared"
      ? routes.length === 1
        ? "Shared Ride"
        : "Shared Rides"
      : routes.length === 1
        ? "Cab"
        : "Cabs";

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      if (!request) return;
      try {
        const data = await searchAvailableRoutes(request);
        if (!cancelled) {
          setRoutes(data.routes);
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
  }, [request, retryCount]);

  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <header className="sticky top-0 z-10 border-b border-line/80 bg-white/95 px-4 pb-[15px] pt-3.5 backdrop-blur">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/home"
              aria-label="Back to Home"
              className="grid size-10 place-items-center rounded-full border border-line/60 bg-field p-px"
            >
              <Image src="/icons/arrow-left.svg" alt="" width={20} height={20} />
            </Link>
            <div className="flex flex-col">
              <h1 className="text-[16px] font-semibold leading-[22px] text-ink">
                {from} → {to}
              </h1>
              <p className="text-[12px] font-normal leading-[17px] tracking-[0.1px] text-muted">
                {date ? `${formatTravelDate(date)} • ` : ""}
                {viewStatus === "done" ? routes.length : "…"} {rideLabel}
              </p>
            </div>
          </div>
          <Link
            href={`${otherPath}${otherParams ? `?${otherParams}` : ""}`}
            className="rounded-full bg-field px-[13px] py-[7px] text-[11px] font-semibold leading-[14px] tracking-[0.3px] text-ink"
          >
            {mode === "shared" ? "Private Cab" : "Shared Cab"}
          </Link>
        </div>
      </header>

      <main className="flex flex-1 flex-col gap-4 px-4 pb-[133px] pt-5">
        {viewStatus === "loading" && (
          <>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </>
        )}

        {viewStatus === "error" && (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <p className="text-[14px] font-medium leading-5 text-muted">
              {!request
                ? "Please go back and complete the search form."
                : "We couldn't load rides right now. Please try again."}
            </p>
            {request && (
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
            <Link
              href="/home"
              className="text-[13px] font-semibold text-brand"
            >
              Back to Home
            </Link>
          </div>
        )}

        {viewStatus === "done" && routes.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-16 text-center">
            <p className="text-[14px] font-medium leading-5 text-muted">
              No {mode === "shared" ? "shared rides" : "cabs"} found for this
              route and date.
            </p>
            <p className="text-[12px] leading-[17px] text-muted/70">
              Try a different date or route.
            </p>
            <Link
              href="/home"
              className="mt-2 text-[13px] font-semibold text-brand"
            >
              Back to Home
            </Link>
          </div>
        )}

        {viewStatus === "done" &&
          routes.map((route) => (
            <RideResultCard key={route.trip_id} route={route} />
          ))}
      </main>
    </div>
  );
}
