import { Fragment, type ReactNode } from "react";
import type { SeatCell, SeatFacing, SeatMap, SeatPosition } from "../schema";

// Shared top-view seat map used by the customer seat screen and the operator fare screen.

export type SeatSlot = Extract<SeatCell, { type: "seat" }>;
export type WindowSide = "left" | "right";

// Seat art points forward (towards the top of the map) and is rotated to match the layout.
export const FACING_ROTATION: Record<SeatFacing, string> = {
  forward: "",
  backward: "rotate-180",
  left: "-rotate-90",
  right: "rotate-90",
};

// Every cell has the same footprint. It shrinks only when a row is too wide to fit.
export const SEAT_CELL = "flex w-12 min-w-0 shrink flex-col items-center gap-1";
export const SEAT_CAPTION = "text-[10px] leading-3 tabular-nums";
// Pixel sizes matching SEAT_CELL and the body padding, used to fit the body to its widest row.
const SEAT_WIDTH = 48;
const BODY_CHROME = 46;

const POSITION_LABELS: Record<SeatPosition, string | null> = {
  window: "Window",
  middle: "Middle",
  aisle: "Aisle",
  none: null,
};

/** Human label for a seat position, or null when the seat has no position set. */
export function seatPositionLabel(position: SeatPosition): string | null {
  return POSITION_LABELS[position];
}

export function hasWindowSeat(map: SeatMap): boolean {
  return map.rows.some((row) =>
    row.some((cell) => cell.type === "seat" && cell.position === "window"),
  );
}

/** Top view of a seat: cushion, two armrests and a backrest. */
export function SeatShape({ className, rotation }: { className: string; rotation: string }) {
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

/** Accent bar on the outer edge of a window seat. */
export function WindowMarker({ side, muted = false }: { side: WindowSide; muted?: boolean }) {
  return (
    <span
      className={`absolute top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-full bg-accent ${
        side === "left" ? "-left-1" : "-right-1"
      } ${muted ? "opacity-40" : ""}`}
      aria-hidden
    />
  );
}

/** Hover card placed above a seat. The parent button needs the classes `group relative`. */
export function SeatTooltip({ title, details }: { title: string; details: (string | null)[] }) {
  return (
    <span
      className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 flex -translate-x-1/2 translate-y-1 flex-col items-center gap-0.5 whitespace-nowrap rounded-xl bg-ink px-3 py-2 text-white opacity-0 shadow-card transition duration-150 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
      aria-hidden
    >
      <span className="text-[12px] font-semibold leading-4">{title}</span>
      {details.filter(Boolean).map((detail) => (
        <span key={detail} className="text-[11px] font-medium leading-[14px] text-white/75">
          {detail}
        </span>
      ))}
      <span className="absolute left-1/2 top-full size-2 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-ink" />
    </span>
  );
}

export function SeatMapLegend({ items }: { items: { label: string; swatch: string }[] }) {
  return (
    <ul aria-label="Seat legend" className="flex flex-wrap justify-center gap-x-4 gap-y-2">
      {items.map(({ label, swatch }) => (
        <li key={label} className="flex items-center gap-1.5 text-[12px] text-muted">
          <span className={swatch} aria-hidden />
          {label}
        </li>
      ))}
    </ul>
  );
}

function DriverSeat({ facing }: { facing: SeatFacing }) {
  return (
    <div className={SEAT_CELL} role="img" aria-label="Driver">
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
      <span className={`${SEAT_CAPTION} text-muted`}>Driver</span>
    </div>
  );
}

/**
 * Vehicle body with the front label and rows of cells. `renderSeat` returns the seat control;
 * returning null keeps the space empty. Driver and gap cells are drawn here.
 */
export function SeatMapLayout({
  map,
  renderSeat,
  legend,
}: {
  map: SeatMap;
  renderSeat: (cell: SeatSlot, windowSide: WindowSide) => ReactNode;
  legend?: ReactNode;
}) {
  // Narrow vehicles get a narrower body and a wider gap, so seats never drift apart.
  const columns = Math.max(1, ...map.rows.map((row) => row.length));
  const gap = columns > 3 ? 12 : 20;
  const bodyWidth = Math.max(200, columns * SEAT_WIDTH + (columns - 1) * gap + BODY_CHROME);

  return (
    <div className="flex flex-col gap-4">
      {legend}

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
              {map.rows.map((row, rowIndex) => (
                <div
                  key={rowIndex}
                  style={{ columnGap: row.length < columns ? 8 : gap }}
                  className={`flex min-h-12 items-start ${row.length === 1 ? "justify-center" : "justify-between"}`}
                >
                  {row.map((cell, cellIndex) => {
                    if (cell.type === "driver") {
                      return <DriverSeat key={cellIndex} facing={cell.facing} />;
                    }
                    const control =
                      cell.type === "seat"
                        ? renderSeat(cell, cellIndex < row.length / 2 ? "left" : "right")
                        : null;
                    return (
                      <Fragment key={cellIndex}>
                        {control ?? <div className={SEAT_CELL} aria-hidden />}
                      </Fragment>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
