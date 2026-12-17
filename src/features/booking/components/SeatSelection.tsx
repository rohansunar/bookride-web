"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { routeSearchQuery } from "@/src/features/search/queries";
import { searchStore } from "@/src/features/search/store";
import {
  formatDuration,
  formatInr,
  formatTravelDate,
  formatTripTime,
} from "@/src/lib/utils/format";
import { draftStore } from "../draft-store";
import { seatLayoutQuery } from "../queries";
import type { SeatLayout } from "../schema";
import SeatMap from "./SeatMap";

const FIELD_LABEL =
  "text-[11px] font-semibold uppercase leading-[14px] tracking-[0.55px] text-muted";

export default function SeatSelection() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [pickupId, setPickupId] = useState("");
  const [dropoffId, setDropoffId] = useState("");

  const request = searchStore.useValue();
  const tripId = searchParams.get("trip_id")?.trim() ?? "";
  const search = useQuery(routeSearchQuery(request));
  const route = search.data?.find((item) => item.trip_id === tripId) ?? null;
  const seatsQuery = useQuery(seatLayoutQuery(route));
  const seatsData = seatsQuery.data ?? null;
  const missingSelection = request === null || !tripId;
  const viewStatus = missingSelection
    ? "error"
    : search.isError || seatsQuery.isError
      ? "error"
      : search.isPending || (route && seatsQuery.isPending)
        ? "loading"
        : "done";

  // `minSeats` is the requested passenger count: the customer must select
  // exactly that many seats — one per passenger — before continuing.
  const maxSeats = request?.minSeats ?? 1;

  const seatByCode = useMemo(
    () => new Map((seatsData?.seats ?? []).map((s) => [s.seat_code, s])),
    [seatsData]
  );
  const selectedSeats = useMemo(
    () => [...selected].flatMap((code) => seatByCode.get(code) ?? []),
    [selected, seatByCode]
  );
  const totalFare = selectedSeats.reduce((sum, s) => sum + (s.total_price ?? 0), 0);
  const seatFares = (seatsData?.seats ?? [])
    .map((seat) => seat.total_price)
    .filter((fare): fare is number => fare !== null);
  const minFare = seatFares.length > 0 ? Math.min(...seatFares) : null;

  const pickupPoint = seatsData?.pickup_points.find((point) => point.id === pickupId);
  const dropoffPoint = seatsData?.dropoff_points.find((point) => point.id === dropoffId);
  const noPoints =
    seatsData !== null &&
    (!seatsData.pickup_points.length || !seatsData.dropoff_points.length);
  const canContinue = Boolean(
    selected.size === maxSeats && pickupPoint && dropoffPoint && route
  );

  const handleContinue = () => {
    if (!route || !seatsData || !pickupPoint || !dropoffPoint || !canContinue) return;
    draftStore.set({
      trip: {
        tripId: route.trip_id,
        from: route.trip_origin,
        to: route.trip_destination,
        travelDate: route.travel_date,
        departsAt: route.trip_departs_at,
        arrivesAt: route.trip_arrives_at,
        durationMin: route.travel_time_minutes,
        vehicleName: route.vehicle_name,
        plateNo: route.plate_no,
        operatorName: route.operator_name,
      },
      pickupStopId: seatsData.from_stop_id,
      dropoffStopId: seatsData.to_stop_id,
      pickupPoint,
      dropoffPoint,
      seats: selectedSeats.map((seat) => ({
        code: seat.seat_code,
        price: seat.total_price ?? 0,
      })),
      customer: draftStore.get()?.customer ?? null,
      booking: null,
    });
    router.push("/book/details");
  };

  // If seat data reloads and a previously selected seat is now booked or
  // no longer exists, drop it — the customer must re-pick from current
  // availability. Render-phase adjustment; fare/count always derive from live
  // selections.
  const [prevSeatsData, setPrevSeatsData] = useState<SeatLayout | null>(
    null
  );
  if (seatsData && seatsData !== prevSeatsData) {
    setPrevSeatsData(seatsData);
    const available = new Set(
      seatsData.seats
        .filter((s) => !s.booked && s.total_price !== null)
        .map((s) => s.seat_code)
    );
    setSelected((prev) => {
      const next = new Set([...prev].filter((c) => available.has(c)));
      return next.size === prev.size ? prev : next;
    });
  }

  const toggleSeat = (code: string) => {
    const seat = seatByCode.get(code);
    if (!seat || seat.booked || seat.total_price === null) return;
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

  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <header className="sticky top-0 z-10 border-b border-line/80 bg-white/95 px-4 pb-[15px] pt-3.5 backdrop-blur">
        <div className="flex items-center gap-3">
          <Link
            href="/"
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
                  ? ` • Seats from ${formatInr(minFare)}`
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
              {missingSelection
                ? "Please go back and select a ride first."
                : "We couldn't load seats for this ride right now. Please try again."}
            </p>
            {!missingSelection && (
              <button
                type="button"
                onClick={() => {
                  void (search.isError ? search.refetch() : seatsQuery.refetch());
                }}
                className="rounded-full bg-brand px-5 py-2.5 text-[13px] font-semibold text-white"
              >
                Retry
              </button>
            )}
            <Link href="/" className="text-[13px] font-semibold text-brand">
              Back to results
            </Link>
          </div>
        )}

        {viewStatus === "done" && !route && (
          <div className="flex flex-col items-center gap-2 py-16 text-center">
            <p className="text-[14px] font-medium leading-5 text-muted">
              This ride is no longer available. Availability may have changed.
            </p>
            <Link href="/" className="mt-2 text-[13px] font-semibold text-brand">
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

            <p className="text-center text-[12px] font-normal leading-[17px] text-muted">
                {route.trip_origin} → {route.trip_destination} •{" "}
                {formatTravelDate(route.travel_date)} •{" "}
                {formatTripTime(route.trip_departs_at)} –{" "}
                {formatTripTime(route.trip_arrives_at)} (
                {formatDuration(route.travel_time_minutes)}) •{" "}
                {route.operator_name} • {route.plate_no}
            </p>

            {selected.size > 0 && (
              <div className="flex flex-col gap-4">
                <div className="flex gap-2.5">
                  {(
                    [
                      ["Boarding Point", pickupId, setPickupId, seatsData.pickup_points],
                      ["Drop-off Point", dropoffId, setDropoffId, seatsData.dropoff_points],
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
                          {options.map((point) => (
                            <option key={point.id} value={point.id}>
                              {point.name}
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
                {noPoints && (
                  <p role="alert" className="text-[12px] leading-[17px] text-red-600">
                    This ride has no pickup or drop-off points set up yet, so it
                    cannot be booked online.
                  </p>
                )}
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
          {selected.size === 0
            ? `Select ${maxSeats} ${maxSeats === 1 ? "seat" : "seats"} to continue`
            : selected.size < maxSeats
              ? `Select ${maxSeats - selected.size} more ${
                  maxSeats - selected.size === 1 ? "seat" : "seats"
                } to continue`
              : `Continue (${selected.size} ${selected.size === 1 ? "Seat" : "Seats"} • ${formatInr(totalFare)})`}
        </button>
      </footer>
    </div>
  );
}
