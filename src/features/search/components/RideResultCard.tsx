import Link from "next/link";
import type { RouteResult } from "../schema";
import { formatDuration, formatInr, formatTripTime } from "@/src/lib/utils/format";
import VehicleImage from "@/src/components/ui/VehicleImage";
import CancellationPolicyDialog from "./CancellationPolicyDialog";

function FareSummary({
  min,
  max,
}: {
  min: number | null | undefined;
  max: number | null | undefined;
}) {
  if (min == null) return <span className="text-[12px] text-muted">Fare on request</span>;
  const showRange = max != null && max !== min;
  return (
    <div className="flex flex-col">
      <span className="text-[11px] font-medium uppercase tracking-[0.55px] text-muted">
        {showRange ? "Fare" : "Fare from"}
      </span>
      <span className="text-[18px] font-bold leading-6 text-ink">
        {formatInr(min)}
        {showRange && (
          <span className="text-[14px] font-semibold text-muted"> – {formatInr(max)}</span>
        )}
      </span>
    </div>
  );
}

export default function RideResultCard({ route }: { route: RouteResult }) {
  const seatsLeft = route.available_seat_count;
  const vehicleLabel = route.vehicle_name || route.plate_no;
  const seatHref = `/book/seat?${new URLSearchParams({ trip_id: route.trip_id })}`;
  const lowSeats = seatsLeft <= 1;

  return (
    <article className="overflow-hidden rounded-2xl border border-line/80 bg-white shadow-card">
      <div className="relative">
        <VehicleImage
          src={route.vehicle_image_url}
          alt={`${vehicleLabel} vehicle`}
          className="h-36 w-full"
        />
        <span
          className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-[14px] shadow-chip ${
            lowSeats ? "bg-amber-100 text-amber-800" : "bg-white/95 text-brand"
          }`}
        >
          {seatsLeft} {seatsLeft === 1 ? "seat" : "seats"} left
        </span>
      </div>

      <div className="flex flex-col gap-4 p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-[14px] font-semibold leading-5 text-ink">{vehicleLabel}</p>
            <p className="truncate text-[12px] leading-[17px] text-muted">{route.operator_name}</p>
          </div>
          <span className="shrink-0 rounded-md bg-field px-2 py-1 text-[11px] font-semibold tracking-[0.3px] text-muted">
            {route.plate_no}
          </span>
        </div>

        <div className="flex items-stretch gap-3">
          <div className="flex flex-col">
            <span className="text-[18px] font-semibold leading-6 text-ink">
              {formatTripTime(route.trip_departs_at)}
            </span>
            <span className="mt-0.5 truncate text-[12px] leading-[17px] text-muted">
              {route.trip_origin}
            </span>
          </div>

          <div className="flex flex-1 flex-col items-center justify-center gap-1 px-1">
            <span className="text-[11px] font-medium text-muted">
              {formatDuration(route.travel_time_minutes)}
            </span>
            <div className="flex w-full items-center">
              <span className="size-1.5 rounded-full bg-brand" />
              <span className="h-px flex-1 bg-line" />
              <span className="size-1.5 rounded-full bg-accent" />
            </div>
          </div>

          <div className="flex flex-col items-end text-right">
            <span className="text-[18px] font-semibold leading-6 text-ink">
              {formatTripTime(route.trip_arrives_at)}
            </span>
            <span className="mt-0.5 max-w-[10rem] truncate text-[12px] leading-[17px] text-muted">
              {route.trip_destination}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-line/70 pt-4">
          <div className="flex min-w-0 flex-col items-start gap-2">
            <FareSummary min={route.min_fare} max={route.max_fare} />
            <CancellationPolicyDialog vehicleLabel={vehicleLabel} />
          </div>
          <Link
            href={seatHref}
            aria-label={`View seats for ${vehicleLabel}`}
            className="flex min-h-11 items-center justify-center rounded-full bg-brand px-5 text-[13px] font-semibold text-white shadow-cta transition-colors hover:bg-brand-dark"
          >
            View seats
          </Link>
        </div>
      </div>
    </article>
  );
}
