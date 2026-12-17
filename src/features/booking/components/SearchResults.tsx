"use client";

import { useQuery } from "@tanstack/react-query";
import type { SearchRoutesRequest } from "@/src/lib/api/types";
import { formatTravelDate } from "@/src/lib/utils/format";
import { routeSearchQuery } from "../search-query";
import RideResultCard from "./RideResultCard";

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
  request,
  onEdit,
}: {
  request: SearchRoutesRequest;
  onEdit: () => void;
}) {
  const query = useQuery(routeSearchQuery(request));
  const routes = query.data?.routes ?? [];
  const viewStatus = query.isPending ? "loading" : query.isError ? "error" : "done";
  const { from, to, travelDate, minSeats } = request;

  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <header className="sticky top-0 z-10 border-b border-line/80 bg-white/95 px-4 pb-[15px] pt-3.5 backdrop-blur">
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
              <p className="text-[12px] font-normal leading-[17px] tracking-[0.1px] text-muted">
                {formatTravelDate(travelDate)} •{" "}
                {viewStatus === "done" ? routes.length : "…"}{" "}
                {routes.length === 1 ? "Shared Ride" : "Shared Rides"}
              </p>
            </div>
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
              We couldn&apos;t load rides right now. Please try again.
            </p>
            <button
              type="button"
              onClick={() => {
                void query.refetch();
              }}
              className="rounded-full bg-brand px-5 py-2.5 text-[13px] font-semibold text-white"
            >
              Retry
            </button>
          </div>
        )}

        {viewStatus === "done" && routes.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-16 text-center">
            <p className="text-[14px] font-medium leading-5 text-muted">
              No shared rides found for {from} → {to} on{" "}
              {formatTravelDate(travelDate)}.
            </p>
            <p className="text-[12px] leading-[17px] text-muted/70">
              Your search required at least {minSeats} available seat
              {minSeats === 1 ? "" : "s"}. Try fewer passengers, a different
              date, or another route.
            </p>
            <button
              type="button"
              onClick={onEdit}
              className="mt-2 rounded-full bg-brand px-5 py-2.5 text-[13px] font-semibold text-white"
            >
              Edit Search
            </button>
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
