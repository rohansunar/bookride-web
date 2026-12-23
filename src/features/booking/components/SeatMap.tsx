import Image from "next/image";
import type { SeatCell, SeatFacing } from "@/src/features/seat-map/schema";
import { formatInr } from "@/src/lib/utils/format";
import type { SeatLayout, VehicleSeat } from "../schema";

// Seat art points forward (towards the top of the map) and is rotated to match the layout.
const FACING_ROTATION: Record<SeatFacing, string> = {
  forward: "",
  backward: "rotate-180",
  left: "-rotate-90",
  right: "rotate-90",
};

// Every cell has the same footprint. It shrinks only when a row is too wide to fit.
const CELL = "flex w-12 min-w-0 shrink flex-col items-center gap-1";
const CAPTION = "text-[10px] leading-3 tabular-nums";
const POSITION_LABEL = { window: "Window", middle: "Middle", aisle: "Aisle", none: null };
// Pixel sizes matching the classes used below, to fit the body to its widest row.
const SEAT_WIDTH = 48;
const BODY_CHROME = 46;

/** Top view of a seat: cushion, two armrests and a backrest. */
function SeatShape({ className, rotation }: { className: string; rotation: string }) {
  return (
    <svg
      viewBox="0 0 44 46"
      className={`h-auto w-full stroke-[1.5] transition-colors ${rotation} ${className}`}
      aria-hidden
    >
      <rect x="2" y="11" width="6" height="26" rx="3" />
      <rect x="36" y="11" width="6" height="26" rx="3" />
      <rect x="7" y="2" width="30" height="34" rx="8" />
      <rect x="6" y="33" width="32" height="11" rx="5" />
    </svg>
  );
}

function SeatButton({
  seat,
  cell,
  windowSide,
  selected,
  disabled,
  onToggle,
}: {
  seat: VehicleSeat;
  cell: Extract<SeatCell, { type: "seat" }>;
  windowSide: "left" | "right";
  selected: boolean;
  disabled: boolean;
  onToggle: (code: string) => void;
}) {
  const noFare = !seat.booked && seat.total_price === null;
  const unavailable = seat.booked || noFare;
  const isWindow = cell.position === "window";
  const position = POSITION_LABEL[cell.position];
  const status = seat.booked
    ? "sold"
    : noFare
      ? "not available"
      : formatInr(seat.total_price ?? 0);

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
      className={`${CELL} group relative rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 ${
        unavailable || disabled ? "cursor-not-allowed" : "cursor-pointer"
      }`}
    >
      <span className={`relative block w-full ${disabled && !unavailable ? "opacity-40" : ""}`}>
        <SeatShape className={shape} rotation={FACING_ROTATION[cell.facing]} />
        <span
          className={`absolute inset-0 flex items-center justify-center text-[12px] font-semibold ${
            selected ? "text-white" : unavailable ? "text-slate-400" : "text-ink"
          }`}
        >
          {seat.seat_code}
        </span>
        {isWindow && (
          <span
            className={`absolute top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-full bg-accent ${
              windowSide === "left" ? "-left-1" : "-right-1"
            } ${unavailable ? "opacity-40" : ""}`}
            aria-hidden
          />
        )}
      </span>
      <span
        className={`${CAPTION} ${
          selected ? "font-semibold text-brand-dark" : unavailable ? "text-slate-400" : "text-muted"
        }`}
        aria-hidden
      >
        {seat.booked ? "Sold" : noFare ? "N/A" : status}
      </span>
      <span
        className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 -translate-x-1/2 whitespace-nowrap rounded-md bg-ink px-2 py-1 text-[11px] font-medium text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
        aria-hidden
      >
        {position ? `${position} seat` : `Seat ${seat.seat_code}`}
        {seat.booked ? " · Sold" : noFare ? " · Not available" : ""}
      </span>
    </button>
  );
}

function DriverSeat({ facing }: { facing: SeatFacing }) {
  return (
    <div className={CELL} role="img" aria-label="Driver">
      <span className="relative block w-full">
        <SeatShape className="fill-slate-100 stroke-slate-300" rotation={FACING_ROTATION[facing]} />
        <svg
          viewBox="0 0 24 24"
          className="absolute left-1/2 top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 fill-none stroke-slate-500 stroke-[1.8]"
          aria-hidden
        >
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="2.5" />
          <path d="M3.2 10.5h6.4M14.4 10.5h6.4M12 14.5V21" />
        </svg>
      </span>
      <span className={`${CAPTION} text-muted`}>Driver</span>
    </div>
  );
}

function Legend({ hasWindow, hasNoFare }: { hasWindow: boolean; hasNoFare: boolean }) {
  const swatch = "size-3.5 rounded-[5px] border";
  const items = [
    ["Available", `${swatch} border-slate-400 bg-white`],
    ["Selected", `${swatch} border-brand-dark bg-brand`],
    ["Sold", `${swatch} border-slate-200 bg-slate-200`],
    ...(hasNoFare ? [["Not available", `${swatch} border-dashed border-slate-400`]] : []),
    ...(hasWindow ? [["Window", "h-3.5 w-[3px] rounded-full bg-accent"]] : []),
  ];
  return (
    <ul aria-label="Seat legend" className="flex flex-wrap justify-center gap-x-4 gap-y-2">
      {items.map(([label, className]) => (
        <li key={label} className="flex items-center gap-1.5 text-[12px] text-muted">
          <span className={className} aria-hidden />
          {label}
        </li>
      ))}
    </ul>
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
  const hasWindow = data.seat_map.rows.some((row) =>
    row.some((cell) => cell.type === "seat" && cell.position === "window")
  );
  const hasNoFare = data.seats.some((seat) => !seat.booked && seat.total_price === null);
  // Narrow vehicles get a narrower body and a wider gap, so seats never drift apart.
  const columns = Math.max(...data.seat_map.rows.map((row) => row.length));
  const gap = columns > 3 ? 12 : 20;
  const bodyWidth = Math.max(200, columns * SEAT_WIDTH + (columns - 1) * gap + BODY_CHROME);

  return (
    <div className="flex flex-col gap-4">
      <Legend hasWindow={hasWindow} hasNoFare={hasNoFare} />

      {/* Vehicle body, seen from above. Width follows the columns, height the rows. */}
      <div className="mx-auto w-full" style={{ maxWidth: bodyWidth }}>
        <div className="rounded-b-[32px] rounded-t-[44px] border border-slate-300 bg-slate-100 p-1.5">
          <div className="rounded-b-[26px] rounded-t-[38px] border border-line bg-white px-4 pb-5 pt-2">
            <div
              className="mx-auto h-3 w-3/4 rounded-t-[100%] border border-b-0 border-slate-200 bg-gradient-to-b from-slate-100 to-white"
              aria-hidden
            />
            <p className="mb-2 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
              Front
            </p>
            <div className="flex flex-col gap-3">
              {data.seat_map.rows.map((row, rowIndex) => (
                <div
                  key={rowIndex}
                  style={{ columnGap: row.length < columns ? 8 : gap }}
                  className={`flex min-h-12 items-start ${
                    row.length === 1 ? "justify-center" : "justify-between"
                  }`}
                >
                  {row.map((cell, cellIndex) => {
                    if (cell.type === "driver") {
                      return <DriverSeat key={cellIndex} facing={cell.facing} />;
                    }
                    const seat = cell.type === "seat" ? seatByCode.get(cell.code) : undefined;
                    // Gaps, and seats with no availability record, only hold their space.
                    if (cell.type !== "seat" || !seat) {
                      return <div key={cellIndex} className={CELL} aria-hidden />;
                    }
                    return (
                      <SeatButton
                        key={cell.code}
                        seat={seat}
                        cell={cell}
                        windowSide={cellIndex < row.length / 2 ? "left" : "right"}
                        selected={selected.has(cell.code)}
                        disabled={atCapacity && !selected.has(cell.code)}
                        onToggle={onToggle}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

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
