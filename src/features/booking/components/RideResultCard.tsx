import Link from "next/link";
import type { RouteResult } from "@/src/lib/api/types";
import { formatDuration, formatTripTime } from "@/src/lib/utils/format";

export default function RideResultCard({
  route,
  queryString,
}: {
  route: RouteResult;
  queryString: string;
}) {
  const seatsLeft = route.available_seat_count;
  const vehicleLabel = route.vehicle_name || route.plate_no;

  const seatParams = new URLSearchParams(queryString);
  seatParams.set("trip_id", route.trip_id);
  seatParams.set("vehicle_id", route.vehicle_id);
  seatParams.set("from_stop_order", String(route.from_stop_order));
  seatParams.set("to_stop_order", String(route.to_stop_order));
  const seatHref = `/book/seat?${seatParams.toString()}`;

  return (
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
            {formatDuration(route.travel_time_minutes)}
          </p>
        </div>
        <p
          className={`pt-1 text-[11px] font-semibold leading-[14px] tracking-[0.3px] ${
            seatsLeft <= 1 ? "text-[#b45309]" : "text-brand"
          }`}
        >
          {seatsLeft} {seatsLeft === 1 ? "seat" : "seats"} left
        </p>
      </div>

      <div className="flex items-center justify-between border-t border-line/70 pt-3.5">
        <div className="flex flex-col gap-0.5">
          <p className="text-[14px] font-semibold leading-5 tracking-[0.1px] text-ink">
            {vehicleLabel}
          </p>
          <p className="text-[12px] font-normal leading-[17px] tracking-[0.1px] text-muted">
            {route.operator_name}
          </p>
        </div>
      </div>

      <Link
        href={seatHref}
        className="flex min-h-12 w-full items-center justify-center rounded-3xl bg-brand py-3.5 text-[14px] font-semibold leading-5 tracking-[0.1px] text-white shadow-[0_4px_7px_rgb(11_123_113/0.18)]"
      >
        Select Seats &amp; Boarding Point
      </Link>
    </article>
  );
}
