import { useEffect, useRef, useState } from "react";
import Icon from "@/src/features/operator/components/ui/Icon";
import { parseFare } from "@/src/features/operator/components/trips/fare-input";
import type { TripFareData, TripFareRoute } from "@/src/features/operator/types";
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

type Props = {
  fareData: TripFareData;
  stopNameAt: (order: number) => string;
  saving: boolean;
  /** Unsaved input for a seat, or the saved price when nothing is typed. */
  draftValue: (route: TripFareRoute, seatCode: string) => string;
  onDraftChange: (route: TripFareRoute, seatCode: string, value: string) => void;
  onSave: (route: TripFareRoute, seatCode: string) => void;
  onRemove: (route: TripFareRoute, seatCode: string) => void;
};

const routeKey = (route: TripFareRoute) => `${route.from_stop_order}-${route.to_stop_order}`;

/** Seat map for setting fares. Pick a pickup/drop-off segment, then a seat to edit its price in a popup. */
export default function SeatFareSection({
  fareData,
  stopNameAt,
  saving,
  draftValue,
  onDraftChange,
  onSave,
  onRemove,
}: Props) {
  const [selectedRoute, setSelectedRoute] = useState<string | null>(null);
  const [activeSeat, setActiveSeat] = useState<string | null>(null);

  const route =
    fareData.fares.find((item) => routeKey(item) === selectedRoute) ?? fareData.fares[0];
  const layout = fareData.layout;

  if (!route) return null;

  const pickSegment = (next: TripFareRoute) => {
    setSelectedRoute(routeKey(next));
    setActiveSeat(null);
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
          Pickup and drop-off
        </p>
        <div className="flex flex-wrap gap-2">
          {fareData.fares.map((item) => {
            const active = routeKey(item) === routeKey(route);
            return (
              <button
                key={routeKey(item)}
                type="button"
                aria-pressed={active}
                onClick={() => pickSegment(item)}
                className={`rounded-xl border px-3 py-2 text-left text-sm transition-colors ${
                  active
                    ? "border-brand bg-brand-soft font-semibold text-brand-dark"
                    : "border-line bg-white text-ink hover:border-brand/50"
                }`}
              >
                {stopNameAt(item.from_stop_order)} <span className="text-brand">→</span>{" "}
                {stopNameAt(item.to_stop_order)}
              </button>
            );
          })}
        </div>
      </div>

      {!layout ? (
        <div className="rounded-xl bg-surface px-5 py-8 text-center">
          <p className="font-semibold text-ink">No seat layout for this vehicle</p>
          <p className="mt-1 text-sm text-muted">
            Seat fares can be set once the vehicle has a layout.
          </p>
        </div>
      ) : (
        <SeatFareMap
          route={route}
          layout={layout}
          activeSeat={activeSeat}
          segmentLabel={`${stopNameAt(route.from_stop_order)} → ${stopNameAt(route.to_stop_order)}`}
          saving={saving}
          draftValue={draftValue}
          onSelect={setActiveSeat}
          onDraftChange={onDraftChange}
          onSave={onSave}
          onRemove={onRemove}
        />
      )}
    </div>
  );
}

function SeatFareMap({
  route,
  layout,
  activeSeat,
  segmentLabel,
  saving,
  draftValue,
  onSelect,
  onDraftChange,
  onSave,
  onRemove,
}: {
  route: TripFareRoute;
  layout: NonNullable<TripFareData["layout"]>;
  activeSeat: string | null;
  segmentLabel: string;
  saving: boolean;
  draftValue: Props["draftValue"];
  onSelect: (code: string | null) => void;
  onDraftChange: Props["onDraftChange"];
  onSave: Props["onSave"];
  onRemove: Props["onRemove"];
}) {
  const priceByCode = new Map(route.seats.map((item) => [item.seat_code, item.price]));
  const hasUnset = route.seats.some((item) => item.price === null);
  const hasWindow = hasWindowSeat(layout.seat_map);

  const legend = (
    <SeatMapLegend
      items={[
        { label: "Fare set", swatch: "size-3.5 rounded-[5px] border border-slate-400 bg-white" },
        ...(hasUnset
          ? [
              {
                label: "No fare",
                swatch: "size-3.5 rounded-[5px] border border-dashed border-slate-400",
              },
            ]
          : []),
        { label: "Editing", swatch: "size-3.5 rounded-[5px] border border-brand-dark bg-brand" },
        ...(hasWindow ? [{ label: "Window", swatch: "h-3.5 w-[3px] rounded-full bg-accent" }] : []),
      ]}
    />
  );

  return (
    <SeatMapLayout
      map={layout.seat_map}
      legend={legend}
      renderSeat={(cell: SeatSlot, windowSide: WindowSide) => {
        if (!priceByCode.has(cell.code)) return null;
        const active = activeSeat === cell.code;
        return (
          <SeatFareCell
            cell={cell}
            windowSide={windowSide}
            price={priceByCode.get(cell.code) ?? null}
            active={active}
            segmentLabel={segmentLabel}
            saving={saving}
            value={draftValue(route, cell.code)}
            onToggle={() => onSelect(active ? null : cell.code)}
            onClose={() => onSelect(null)}
            onChange={(value) => onDraftChange(route, cell.code, value)}
            onSave={() => onSave(route, cell.code)}
            onRemove={() => onRemove(route, cell.code)}
          />
        );
      }}
    />
  );
}

/** One seat, with its fare popup above it while it is being edited. */
function SeatFareCell({
  cell,
  windowSide,
  price,
  active,
  segmentLabel,
  saving,
  value,
  onToggle,
  onClose,
  onChange,
  onSave,
  onRemove,
}: {
  cell: SeatSlot;
  windowSide: WindowSide;
  price: number | null;
  active: boolean;
  segmentLabel: string;
  saving: boolean;
  value: string;
  onToggle: () => void;
  onClose: () => void;
  onChange: (value: string) => void;
  onSave: () => void;
  onRemove: () => void;
}) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const position = seatPositionLabel(cell.position);
  const unset = price === null;

  // While the popup is open, a press outside it or Escape closes it.
  useEffect(() => {
    if (!active) return;
    const closeOnOutsidePress = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) onClose();
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      onClose();
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", closeOnOutsidePress);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePress);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [active, onClose]);

  const shape = active
    ? "fill-brand stroke-brand-dark"
    : unset
      ? "fill-transparent stroke-slate-300 [stroke-dasharray:3_3]"
      : "fill-white stroke-slate-400 group-hover:fill-brand-soft group-hover:stroke-brand";

  return (
    <div ref={wrapperRef} className={`relative w-12 min-w-0 shrink ${active ? "z-20" : ""}`}>
      <button
        ref={buttonRef}
        type="button"
        aria-pressed={active}
        aria-expanded={active}
        aria-label={`Seat ${cell.code}${position ? `, ${position.toLowerCase()}` : ""}, ${unset ? "no fare set" : formatInr(price)}`}
        onClick={onToggle}
        className={`${SEAT_CELL} group relative cursor-pointer rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50`}
      >
        <span className="relative block w-full">
          <SeatShape className={shape} rotation={FACING_ROTATION[cell.facing]} />
          <span
            className={`absolute inset-0 flex items-center justify-center text-[12px] font-semibold ${
              active ? "text-white" : unset ? "text-slate-400" : "text-ink"
            }`}
          >
            {cell.code}
          </span>
          {cell.position === "window" && <WindowMarker side={windowSide} />}
        </span>
        <span
          className={`${SEAT_CAPTION} ${
            active ? "font-semibold text-brand-dark" : unset ? "italic text-slate-400" : "text-muted"
          }`}
          aria-hidden
        >
          {unset ? "Set fare" : formatInr(price)}
        </span>
        {!active && (
          <SeatTooltip
            title={`Seat ${cell.code}`}
            details={[position && `${position} seat`, unset ? "No fare set" : formatInr(price)]}
          />
        )}
      </button>

      {active && (
        <form
          role="dialog"
          aria-label={`Fare for seat ${cell.code}`}
          onSubmit={(event) => {
            event.preventDefault();
            onSave();
          }}
          className="absolute bottom-full left-1/2 z-20 mb-3 w-56 max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-xl border border-line bg-white p-3 text-left shadow-card"
        >
          <span
            aria-hidden
            className="absolute left-1/2 top-full size-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 border-b border-r border-line bg-white"
          />
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-bold text-ink">
              Seat {cell.code}
              {position && <span className="font-normal text-muted"> · {position}</span>}
            </p>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close fare popup"
              className="grid size-6 shrink-0 place-items-center rounded-md text-muted hover:bg-surface hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
            >
              <Icon name="close" className="size-3.5" />
            </button>
          </div>
          <p className="mt-0.5 text-[11px] leading-4 text-muted">{segmentLabel}</p>

          <label className="mt-2.5 block text-[11px] font-semibold text-muted">
            Fare in rupees
            <span className="mt-1 flex h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/15">
              <span className="text-xs text-muted">₹</span>
              <input
                autoFocus
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder="Set fare"
                className="min-w-0 flex-1 bg-transparent text-sm font-normal text-ink outline-none"
              />
            </span>
          </label>

          <div className="mt-2.5 flex items-center justify-between gap-2">
            {price !== null ? (
              <button
                type="button"
                onClick={onRemove}
                disabled={saving}
                className="h-9 rounded-lg px-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
              >
                Remove
              </button>
            ) : (
              <span />
            )}
            <button
              type="submit"
              disabled={saving || parseFare(value) === null}
              className="h-9 rounded-lg bg-brand px-3 text-xs font-semibold text-white disabled:opacity-50"
            >
              {unset ? "Add fare" : "Update fare"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
