"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { routeSearchQuery } from "@/src/features/search/queries";
import { searchStore } from "@/src/features/search/store";
import { MAX_PASSENGERS } from "@/src/features/search/schema";
import {
  formatDuration,
  formatInr,
  formatTravelDate,
  formatTripTime,
} from "@/src/lib/utils/format";
import VehicleImage from "@/src/components/ui/VehicleImage";
import BackButton from "@/src/components/ui/BackButton";
import { draftStore } from "../draft-store";
import { seatLayoutQuery } from "../queries";
import type { SeatLayout } from "../schema";
import SeatMap from "./SeatMap";

const FIELD_LABEL =
  "text-[11px] font-semibold uppercase leading-[14px] tracking-[0.55px] text-muted";

const CARD = "rounded-2xl border border-line/80 bg-white shadow-card";

const LEGEND: readonly (readonly [string, string])[] = [
  ["Available", "border border-brand bg-white"],
  ["Selected", "bg-brand"],
  ["Booked", "bg-[#cbd5e1]"],
];

export default function SeatSelection() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [pickupId, setPickupId] = useState("");
  const [dropoffId, setDropoffId] = useState("");
  const stopsRef = useRef<HTMLElement>(null);
  const previousSelectedCount = useRef(0);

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

  // Customers choose how many seats to book, up to the passenger policy limit
  // and the seats still open on this ride. The searched seat count only filters
  // which rides are listed; it does not fix the booking size.
  const bookableCount = (seatsData?.seats ?? []).filter(
    (seat) => !seat.booked && seat.total_price !== null
  ).length;
  const selectionLimit = Math.min(MAX_PASSENGERS, bookableCount);

  const seatByCode = useMemo(
    () => new Map((seatsData?.seats ?? []).map((s) => [s.seat_code, s])),
    [seatsData]
  );
  const selectedSeats = useMemo(
    () =>
      [...selected]
        .flatMap((code) => seatByCode.get(code) ?? [])
        .sort((a, b) =>
          a.seat_code.localeCompare(b.seat_code, undefined, { numeric: true })
        ),
    [selected, seatByCode]
  );
  // Same figure the booking RPC totals: the sum of each selected seat's fare
  // for this exact pickup and drop-off.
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
    selected.size > 0 && pickupPoint && dropoffPoint && route
  );
  const missingStops = [
    !pickupId ? "boarding point" : null,
    !dropoffId ? "drop-off point" : null,
  ].filter((stop): stop is string => stop !== null);

  const ctaLabel =
    selected.size === 0
      ? "Select seats"
      : !pickupPoint || !dropoffPoint
        ? "Choose stops"
        : "Continue";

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
      } else if (next.size < selectionLimit) {
        next.add(code);
      }
      return next;
    });
  };

  useEffect(() => {
    const count = selected.size;
    if (previousSelectedCount.current === 0 && count > 0) {
      stopsRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    previousSelectedCount.current = count;
  }, [selected.size]);

  const showContent = viewStatus === "done" && route && seatsData;

  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <header className="sticky top-0 z-10 border-b border-line/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-md items-center gap-3 px-4 py-3.5">
          <BackButton href="/" label="Back to results" />
          {route && (
            <VehicleImage
              src={route.vehicle_image_url}
              alt=""
              sizes="40px"
              className="size-10 shrink-0 rounded-lg"
            />
          )}
          <div className="min-w-0 flex-1">
            <h1 className="text-[17px] font-semibold leading-6 text-ink">
              Select your seats
            </h1>
            {route && (
              <p className="truncate text-[12px] leading-[17px] text-muted">
                {route.vehicle_name || route.plate_no}
                {minFare != null && seatsData
                  ? ` • Seats from ${formatInr(minFare)}`
                  : ""}
              </p>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 px-4 pb-6 pt-4">
        {viewStatus === "loading" && (
          <div className={`${CARD} flex animate-pulse flex-col gap-3 p-4`}>
            <div className="h-5 w-48 rounded-md bg-field" />
            <div className="h-4 w-32 rounded-md bg-field" />
            <div className="mt-2 h-64 rounded-xl bg-field" />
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
                className="rounded-full bg-brand px-5 py-2.5 text-[13px] font-semibold text-white shadow-cta"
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

        {showContent && (
          <>
            <section aria-label="Trip details" className={`${CARD} p-4`}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-semibold leading-5 text-ink">
                    {route.trip_origin} → {route.trip_destination}
                  </p>
                  <p className="mt-1 text-[12px] leading-[17px] text-muted">
                    {formatTravelDate(route.travel_date)} •{" "}
                    {formatTripTime(route.trip_departs_at)} –{" "}
                    {formatTripTime(route.trip_arrives_at)}
                  </p>
                </div>
                <span className="shrink-0 rounded-md bg-field px-2 py-1 text-[11px] font-semibold tracking-[0.3px] text-muted">
                  {route.plate_no}
                </span>
              </div>
              <p className="mt-2 text-[12px] leading-[17px] text-muted">
                {route.operator_name} • {formatDuration(route.travel_time_minutes)}
              </p>
            </section>

            <section aria-label="Seat map" className={`${CARD} flex flex-col gap-5 p-4`}>
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-[14px] font-semibold leading-5 text-ink">
                  Step 1 · Choose seats
                </h2>
                <p className="text-[12px] leading-[17px] text-muted">
                  {selectionLimit > 0
                    ? `Up to ${selectionLimit} ${selectionLimit === 1 ? "seat" : "seats"}`
                    : "No seats available"}
                </p>
              </div>

              <ul
                aria-label="Seat legend"
                className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2"
              >
                {LEGEND.map(([label, cls]) => (
                  <li key={label} className="flex items-center gap-1.5">
                    <span className={`size-3.5 rounded ${cls}`} aria-hidden />
                    <span className="text-[11px] font-semibold uppercase leading-[14px] tracking-[0.3px] text-muted">
                      {label}
                    </span>
                  </li>
                ))}
              </ul>

              <SeatMap
                data={seatsData}
                selected={selected}
                maxSeats={selectionLimit}
                onToggle={toggleSeat}
              />
            </section>

            {selectedSeats.length > 0 && (
              <section aria-label="Selected seats" className={`${CARD} p-4`}>
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-[14px] font-semibold leading-5 text-ink">
                    Selected seats
                  </h2>
                  <p className="text-[12px] leading-[17px] text-muted">
                    Tap a seat to remove it
                  </p>
                </div>
                <ul
                  aria-label="Selected seat list"
                  className="mt-3 flex flex-wrap gap-1.5"
                >
                  {selectedSeats.map((seat) => (
                    <li key={seat.seat_code}>
                      <button
                        type="button"
                        onClick={() => toggleSeat(seat.seat_code)}
                        aria-label={`Remove seat ${seat.seat_code}, ${formatInr(seat.total_price ?? 0)}`}
                        className="flex flex-col items-center rounded-lg border border-brand/30 bg-brand-soft px-2 py-1 transition-colors hover:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
                      >
                        <span className="text-[11px] font-semibold leading-3 text-ink">
                          {seat.seat_code}
                        </span>
                        <span className="text-[9px] font-medium leading-3 text-brand-dark">
                          {formatInr(seat.total_price ?? 0)}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="mt-2 flex items-center justify-between border-t border-line pt-3">
                  <span className="text-[14px] font-semibold text-ink">
                    Total for {selectedSeats.length}{" "}
                    {selectedSeats.length === 1 ? "seat" : "seats"}
                  </span>
                  <span className="text-[18px] font-bold text-brand">
                    {formatInr(totalFare)}
                  </span>
                </div>
              </section>
            )}

            {selected.size > 0 && (
              <section
                ref={stopsRef}
                aria-label="Stops"
                className="scroll-mt-24 flex flex-col gap-3 rounded-2xl border-2 border-brand/40 bg-white p-4 shadow-card ring-4 ring-brand/5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-[14px] font-semibold leading-5 text-ink">
                      Step 2 · Boarding &amp; drop-off
                    </h2>
                    <p className="mt-0.5 text-[12px] leading-[17px] text-muted">
                      Next, choose where you&apos;ll board and get off.
                    </p>
                  </div>
                  {canContinue && (
                    <span className="shrink-0 rounded-full bg-brand-soft px-2.5 py-1 text-[10px] font-semibold uppercase leading-[13px] tracking-[0.3px] text-brand">
                      Ready
                    </span>
                  )}
                </div>
                {!noPoints && missingStops.length > 0 && (
                  <p
                    role="status"
                    className="rounded-xl bg-brand-soft/70 px-3 py-2.5 text-[12px] font-medium leading-[17px] text-brand-dark"
                  >
                    Seats selected. Now choose your {missingStops.join(" and ")} to
                    continue.
                  </p>
                )}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {(
                    [
                      ["Boarding point", pickupId, setPickupId, seatsData.pickup_points],
                      ["Drop-off point", dropoffId, setDropoffId, seatsData.dropoff_points],
                    ] as const
                  ).map(([label, value, setter, options]) => (
                    <div key={label} className="flex min-w-0 flex-col gap-1.5">
                      <p className={FIELD_LABEL}>
                        {label} <span className="text-red-600">*</span>
                      </p>
                      <div className="relative">
                        <select
                          value={value}
                          onChange={(e) => setter(e.target.value)}
                          aria-label={label}
                          aria-required="true"
                          className={`min-h-12 w-full appearance-none rounded-xl border bg-white pl-3 pr-9 text-[14px] text-ink outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/20 ${
                            value
                              ? "border-line"
                              : "border-brand/50 ring-2 ring-brand/10"
                          }`}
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
                          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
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
              </section>
            )}
          </>
        )}
      </main>

      {showContent && (
        <footer className="sticky bottom-0 border-t border-line/80 bg-white/95 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
          <div className="mx-auto flex w-full max-w-md items-center gap-4">
            <div className="min-w-0 flex-1">
              <p className={FIELD_LABEL}>
                {selected.size === 0
                  ? "Total"
                  : `Total • ${selected.size} ${selected.size === 1 ? "seat" : "seats"}`}
              </p>
              <p className="truncate text-[18px] font-bold leading-6 text-ink">
                {formatInr(totalFare)}
              </p>
            </div>
            <button
              type="button"
              disabled={!canContinue}
              onClick={handleContinue}
              className="flex min-h-12 shrink-0 items-center justify-center rounded-2xl bg-brand px-6 text-[14px] font-semibold text-white shadow-cta transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-brand/30 disabled:shadow-none"
            >
              {ctaLabel}
            </button>
          </div>
        </footer>
      )}
    </div>
  );
}
