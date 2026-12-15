"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { searchAvailableRoutes } from "@/src/lib/api/search";
import { getVehicleSeats } from "@/src/lib/api/seats";
import type { VehicleSeatsData } from "@/src/lib/api/types";
import { formatDuration, formatTravelDate, formatTripTime } from "@/src/lib/utils/format";
import { mockStopsFor } from "../mock-booking";
import { buildSearchRequest } from "../search-request";
import SeatMap from "./SeatMap";

type Status = "loading" | "error" | "done";

const FIELD_LABEL =
  "text-[11px] font-semibold uppercase leading-[14px] tracking-[0.55px] text-muted";

function resultsHref(params: URLSearchParams) {
  const clean = new URLSearchParams();
  for (const key of ["from", "to", "date", "seats"]) {
    const value = params.get(key);
    if (value) clean.set(key, value);
  }
  return `/book/search?${clean.toString()}`;
}

function inr(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export default function SeatSelection() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [boarding, setBoarding] = useState("");
  const [dropoff, setDropoff] = useState("");

  const queryString = searchParams.toString();
  const request = useMemo(
    () => buildSearchRequest(new URLSearchParams(queryString)),
    [queryString]
  );
  const tripId = searchParams.get("trip_id")?.trim() ?? "";
  const backHref = resultsHref(new URLSearchParams(queryString));
  const query = useQuery({
    queryKey: ["customer", "ride-seats", request, tripId],
    enabled: Boolean(request && tripId),
    // Availability can change while the page is open; refetch on focus so
    // stale seat data is refreshed (selections are pruned below if seats
    // became booked).
    refetchOnWindowFocus: true,
    queryFn: async ({ signal }) => {
      const data = await searchAvailableRoutes(request!, signal);
      const match = data.routes.find((item) => item.trip_id === tripId) ?? null;
      if (!match) return { route: null, seatsData: null };
      const seatsData = await getVehicleSeats({ vehicle_id: match.vehicle_id, trip_id: match.trip_id, from_stop_order: match.from_stop_order, to_stop_order: match.to_stop_order, travel_date: match.travel_date }, signal);
      return { route: match, seatsData };
    },
  });
  const route = query.data?.route ?? null;
  const seatsData = query.data?.seatsData ?? null;
  const viewStatus: Status = !request || !tripId ? "error" : query.isPending ? "loading" : query.isError ? "error" : "done";

  // `seats` URL param = requested passenger count; the search API field
  // is `minSeats` (minimum available seats). Exact-count selection is
  // enforced in canContinue below.
  const maxSeats = request?.minSeats ?? 1;

  // Fetching/loading/error/retry is owned by React Query (`query` above).
  // The render-phase reset below clears seat/stop selections whenever the
  // resolved trip changes — e.g. after a cache refresh returns new data.
  const [prevTripId, setPrevTripId] = useState<string | null>(null);
  if (route && route.trip_id !== prevTripId) {
    setPrevTripId(route.trip_id);
    setSelected(new Set());
    setBoarding("");
    setDropoff("");
  }

  const seatByCode = useMemo(
    () => new Map((seatsData?.seats ?? []).map((s) => [s.seat_code, s])),
    [seatsData]
  );
  const selectedSeats = useMemo(
    () => [...selected].map((c) => seatByCode.get(c)).filter(Boolean),
    [selected, seatByCode]
  );
  const totalFare = selectedSeats.reduce((sum, s) => sum + (s?.total_price ?? 0), 0);
  const availableSeats = useMemo(
    () => (seatsData?.seats ?? []).filter((s) => !s.booked),
    [seatsData]
  );
  const minFare = availableSeats.length
    ? Math.min(...availableSeats.map((s) => s.total_price))
    : null;
  // Bookable seats fewer than the requested passenger count is a dead end:
  // exact-count selection can never complete, so surface it honestly
  // instead of leaving an unreachable Continue button.
  const insufficientSeats =
    seatsData !== null && availableSeats.length < maxSeats;

  const boardingOptions = route ? mockStopsFor(route.trip_origin) : [];
  const dropoffOptions = route ? mockStopsFor(route.trip_destination) : [];
  // `seats` (URL) = requested passenger count → API `minSeats` (search
  // filter). The customer must select exactly that many seats — one per
  // passenger — before continuing.
  const canContinue =
    selected.size === maxSeats &&
    boarding !== "" &&
    dropoff !== "" &&
    route !== null;

  const handleContinue = () => {
    if (!canContinue || !route) return;
    const params = new URLSearchParams({
      from: route.trip_origin,
      to: route.trip_destination,
      date: route.travel_date,
      seats: String(maxSeats),
      trip_id: route.trip_id,
      vehicle_id: route.vehicle_id,
      from_stop_order: String(route.from_stop_order),
      to_stop_order: String(route.to_stop_order),
      seat_codes: [...selected].join(","),
      fare: String(totalFare),
      boarding,
      dropoff,
      vehicle_name: route.vehicle_name,
      operator_name: route.operator_name,
      plate_no: route.plate_no,
      departs_at: route.trip_departs_at,
      arrives_at: route.trip_arrives_at,
      duration_min: String(route.travel_time_minutes),
    });
    router.push(`/book/details?${params.toString()}`);
  };

  // If seat data reloads and a previously selected seat is now booked or
  // no longer exists, drop it — the customer must re-pick from current
  // availability. Render-phase adjustment (same pattern as the trip-change
  // reset above); fare/count always derive from live selections.
  const [prevSeatsData, setPrevSeatsData] = useState<VehicleSeatsData | null>(
    null
  );
  if (seatsData && seatsData !== prevSeatsData) {
    setPrevSeatsData(seatsData);
    const available = new Set(
      seatsData.seats.filter((s) => !s.booked).map((s) => s.seat_code)
    );
    setSelected((prev) => {
      const next = new Set([...prev].filter((c) => available.has(c)));
      return next.size === prev.size ? prev : next;
    });
  }

  const toggleSeat = (code: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(code)) {
        next.delete(code);
      } else if (next.size < maxSeats) {
        next.add(code);
      }
      return next;
    });
  };

  const ctaLabel = insufficientSeats
    ? availableSeats.length === 0
      ? "No seats available"
      : `Only ${availableSeats.length} seat${availableSeats.length === 1 ? "" : "s"} available`
    : selected.size === 0
      ? `Select ${maxSeats} ${maxSeats === 1 ? "seat" : "seats"} to continue`
      : selected.size < maxSeats
        ? `Select ${maxSeats - selected.size} more ${
            maxSeats - selected.size === 1 ? "seat" : "seats"
          } to continue`
        : `Continue (${selected.size} ${selected.size === 1 ? "Seat" : "Seats"} • ${inr(totalFare)})`;

  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <header className="sticky top-0 z-10 border-b border-line/80 bg-white/95 px-4 pb-[15px] pt-3.5 backdrop-blur">
        <div className="flex items-center gap-3">
          <Link
            href={backHref}
            aria-label="Back to results"
            className="grid size-10 place-items-center rounded-full bg-field"
          >
            <Image src="/icons/arrow-left.svg" alt="" width={20} height={20} />
          </Link>
          <div className="flex flex-col">
            <h1 className="text-[18px] font-semibold leading-6 text-ink">
              Select Your Seat
            </h1>
            {route && (
              <p className="text-[12px] font-normal leading-[17px] tracking-[0.1px] text-muted">
                {route.vehicle_name || route.plate_no}
                {minFare != null && seatsData
                  ? ` • Seats from ${inr(minFare)}`
                  : ""}
              </p>
            )}
          </div>
        </div>
      </header>

      <main className="flex flex-1 flex-col gap-4 px-4 pb-6 pt-4">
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
                : "We couldn't load seats for this ride right now. Please try again."}
            </p>
            {request && tripId && (
              <button
                type="button"
                onClick={() => {
                  void query.refetch();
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

        {viewStatus === "done" && route && !seatsData && (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <p className="text-[14px] font-medium leading-5 text-muted">
              Seat information is not available for this ride yet.
            </p>
            <Link href={backHref} className="text-[13px] font-semibold text-brand">
              Back to results
            </Link>
          </div>
        )}

        {viewStatus === "done" && route && seatsData && (
          <>
            <div className="flex items-center justify-between rounded-xl border border-line bg-white px-px py-[9px]">
              {(
                [
                  ["Available", "border-brand bg-white"],
                  ["Selected", "bg-brand"],
                  ["Booked", "bg-[#cbd5e1]"],
                ] as const
              ).map(([label, cls]) => (
                <div key={label} className="flex items-center gap-1.5 px-3">
                  <span className={`size-3.5 rounded ${cls} ${label === "Available" ? "border border-brand" : ""}`} aria-hidden />
                  <span className="text-[11px] font-semibold uppercase leading-[14px] tracking-[0.3px] text-muted">
                    {label}
                  </span>
                </div>
              ))}
            </div>

            <SeatMap
              data={seatsData}
              selected={selected}
              maxSeats={maxSeats}
              onToggle={toggleSeat}
            />

            {insufficientSeats && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-center">
                <p className="text-[13px] font-medium leading-5 text-amber-900">
                  {availableSeats.length === 0
                    ? "No seats are available on this ride right now."
                    : `Only ${availableSeats.length} seat${availableSeats.length === 1 ? "" : "s"} available — fewer than the ${maxSeats} passenger${maxSeats === 1 ? "" : "s"} you requested.`}
                </p>
                <p className="mt-1 text-[12px] leading-[17px] text-amber-800">
                  Go back and reduce the passenger count or choose another ride.
                </p>
              </div>
            )}

            {route && (
              <p className="text-center text-[12px] font-normal leading-[17px] text-muted">
                {route.trip_origin} → {route.trip_destination} •{" "}
                {formatTravelDate(route.travel_date)} •{" "}
                {formatTripTime(route.trip_departs_at)} –{" "}
                {formatTripTime(route.trip_arrives_at)} (
                {formatDuration(route.travel_time_minutes)}) •{" "}
                {route.operator_name} • {route.plate_no}
              </p>
            )}

            {selected.size > 0 && (
              <div className="flex flex-col gap-4">
                <div className="flex gap-2.5">
                  {(
                    [
                      ["Boarding Point", boarding, setBoarding, boardingOptions],
                      ["Drop-off Point", dropoff, setDropoff, dropoffOptions],
                    ] as const
                  ).map(([label, value, setter, options]) => (
                    <div key={label} className="flex min-w-0 flex-1 flex-col gap-1">
                      <p className={FIELD_LABEL}>{label}</p>
                      <div className="relative">
                        <select
                          value={value}
                          onChange={(e) => setter(e.target.value)}
                          aria-label={label}
                          className="min-h-11 w-full appearance-none rounded-xl border border-line bg-white pl-[11px] pr-8 text-[12px] font-normal leading-[17px] tracking-[0.1px] text-ink outline-none"
                        >
                          <option value="" disabled>
                            Select {label.toLowerCase()}
                          </option>
                          {options.map((stop) => (
                            <option key={stop} value={stop}>
                              {stop}
                            </option>
                          ))}
                        </select>
                        <Image
                          src="/icons/chevron-down.svg"
                          alt=""
                          width={18}
                          height={18}
                          className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2"
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] font-normal leading-[14px] text-muted">
                  Demo stops (mock data) — real boarding/drop-off points require
                  a customer-facing stops API that is not yet documented.
                </p>
              </div>
            )}
          </>
        )}
      </main>

      <footer className="sticky bottom-0 border-t border-line bg-white px-4 pb-4 pt-[17px]">
        <button
          type="button"
          disabled={!canContinue}
          onClick={handleContinue}
          className={`flex min-h-12 w-full items-center justify-center rounded-2xl px-5 py-3.5 text-[14px] font-semibold leading-5 tracking-[0.1px] text-white ${
            canContinue ? "bg-brand" : "cursor-not-allowed bg-brand/30"
          }`}
        >
          {ctaLabel}
        </button>
      </footer>
    </div>
  );
}
