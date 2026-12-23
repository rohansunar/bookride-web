"use client";

import { useQuery } from "@tanstack/react-query";
import { formatTravelDate } from "@/src/lib/utils/format";
import { routeSearchQuery } from "../queries";
import type { SearchRequest } from "../schema";
import NoticeState from "@/src/components/ui/NoticeState";
import RideResultCard from "./RideResultCard";
import RideDisclaimer from "./RideDisclaimer";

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
  request: SearchRequest;
  onEdit: () => void;
}) {
  const query = useQuery(routeSearchQuery(request));
  const routes = query.data ?? [];
  const viewStatus = query.isPending ? "loading" : query.isError ? "error" : "done";
  const { from, to, travelDate, minSeats } = request;

  return (
    <div className="flex flex-col bg-surface">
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

      <main className="flex flex-1 flex-col gap-4 px-4 pb-4 pt-5 stagger">
        {viewStatus === "loading" && (
          <>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </>
        )}

        {viewStatus === "error" && (
          <NoticeState
            inline
            icon="alert"
            title="We couldn't load rides"
            message="Something went wrong on the way. Please try again."
            action={{ label: "Retry", onClick: () => void query.refetch() }}
          />
        )}

        {viewStatus === "done" && routes.length === 0 && (
          <NoticeState
            inline
            icon="search"
            title="No shared rides found"
            message={`Nothing from ${from} to ${to} on ${formatTravelDate(travelDate)} with at least ${minSeats} available seat${minSeats === 1 ? "" : "s"}. Try fewer passengers, another date or another route.`}
            action={{ label: "Edit Search", onClick: onEdit }}
          />
        )}

        {viewStatus === "done" && routes.length > 0 && <RideDisclaimer />}

        {viewStatus === "done" &&
          routes.map((route) => (
            <RideResultCard key={route.trip_id} route={route} />
          ))}
      </main>
    </div>
  );
}
