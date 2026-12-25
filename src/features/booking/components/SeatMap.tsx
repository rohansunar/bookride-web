import Image from "next/image";
import {
  FACING_ROTATION,
  SEAT_CAPTION,
  SEAT_CELL,
  SeatMapLayout,
  SeatMapLegend,
  SeatShape,
  SeatTooltip,
  WindowMarker,
  hasWindowSeat,
  seatPositionLabel,
  type SeatSlot,
  type WindowSide,
} from "@/src/features/seat-map/components/seat-map-layout";
import { formatInr } from "@/src/lib/utils/format";
import type { SeatLayout, VehicleSeat } from "../schema";

function SeatButton({
  seat,
  cell,
  windowSide,
  selected,
  disabled,
  onToggle,
}: {
  seat: VehicleSeat;
  cell: SeatSlot;
  windowSide: WindowSide;
  selected: boolean;
  disabled: boolean;
  onToggle: (code: string) => void;
}) {
  const noFare = !seat.booked && seat.total_price === null;
  const unavailable = seat.booked || noFare;
  const position = seatPositionLabel(cell.position);
  const status = seat.booked ? "sold" : noFare ? "not available" : formatInr(seat.total_price ?? 0);

  const shape = seat.booked
    ? "fill-slate-200 stroke-slate-200"
    : noFare
      ? "fill-transparent stroke-slate-300 [stroke-dasharray:3_3]"
      : selected
        ? "fill-brand stroke-brand-dark"
        : "fill-white stroke-slate-400 group-enabled:group-hover:fill-brand-soft group-enabled:group-hover:stroke-brand";

  return (
    <button
      type="button"
      disabled={unavailable || disabled}
      aria-pressed={selected}
      aria-label={`Seat ${seat.seat_code}${position ? `, ${position.toLowerCase()}` : ""}, ${status}`}
      onClick={() => onToggle(seat.seat_code)}
      className={`${SEAT_CELL} group relative rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 ${
        unavailable || disabled ? "cursor-not-allowed" : "cursor-pointer"
      }`}
    >
      <span
        className={`relative block w-full transition-transform group-enabled:group-active:scale-90 ${
          selected ? "motion-safe:animate-pop" : ""
        } ${disabled && !unavailable ? "opacity-40" : ""}`}
      >
        <SeatShape className={shape} rotation={FACING_ROTATION[cell.facing]} />
        <span
          className={`absolute inset-0 flex items-center justify-center text-[12px] font-semibold ${
            selected ? "text-white" : unavailable ? "text-slate-400" : "text-ink"
          }`}
        >
          {seat.seat_code}
        </span>
        {cell.position === "window" && <WindowMarker side={windowSide} muted={unavailable} />}
      </span>
      <span
        className={`${SEAT_CAPTION} ${
          selected ? "font-semibold text-brand-dark" : unavailable ? "text-slate-400" : "text-muted"
        }`}
        aria-hidden
      >
        {seat.booked ? "Sold" : noFare ? "N/A" : status}
      </span>
      <SeatTooltip
        title={`Seat ${seat.seat_code}`}
        details={[
          position && `${position} seat`,
          seat.booked ? "Sold" : noFare ? "Not available" : status,
        ]}
      />
    </button>
  );
}

export default function SeatMap({
  data,
  selected,
  maxSeats,
  onToggle,
}: {
  data: SeatLayout;
  selected: Set<string>;
  maxSeats: number;
  onToggle: (code: string) => void;
}) {
  const seatByCode = new Map(data.seats.map((s) => [s.seat_code, s]));
  const atCapacity = selected.size >= maxSeats;
  const hasWindow = hasWindowSeat(data.seat_map);
  const hasNoFare = data.seats.some((seat) => !seat.booked && seat.total_price === null);

  const legend = (
    <SeatMapLegend
      items={[
        { label: "Available", swatch: "size-3.5 rounded-[5px] border border-slate-400 bg-white" },
        { label: "Selected", swatch: "size-3.5 rounded-[5px] border border-brand-dark bg-brand" },
        { label: "Sold", swatch: "size-3.5 rounded-[5px] border border-slate-200 bg-slate-200" },
        ...(hasNoFare
          ? [
              {
                label: "Not available",
                swatch: "size-3.5 rounded-[5px] border border-dashed border-slate-400",
              },
            ]
          : []),
        ...(hasWindow ? [{ label: "Window", swatch: "h-3.5 w-[3px] rounded-full bg-accent" }] : []),
      ]}
    />
  );

  return (
    <div className="flex flex-col gap-4">
      <SeatMapLayout
        map={data.seat_map}
        legend={legend}
        renderSeat={(cell, windowSide) => {
          const seat = seatByCode.get(cell.code);
          // Seats with no availability record keep their space but cannot be shown.
          if (!seat) return null;
          return (
            <SeatButton
              seat={seat}
              cell={cell}
              windowSide={windowSide}
              selected={selected.has(cell.code)}
              disabled={atCapacity && !selected.has(cell.code)}
              onToggle={onToggle}
            />
          );
        }}
      />

      {data.seat_layout_image_url && (
        <details className="rounded-xl border border-line px-3 py-2">
          <summary className="cursor-pointer text-[12px] font-semibold text-brand">
            View vehicle drawing
          </summary>
          <Image
            src={data.seat_layout_image_url}
            alt={`Seating drawing of ${data.vehicle_name}`}
            width={600}
            height={600}
            unoptimized
            className="mt-2 h-auto w-full rounded-lg"
          />
        </details>
      )}
    </div>
  );
}
