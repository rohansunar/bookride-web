import { useState, type FormEvent } from "react";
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

/** Seat map for setting fares. Pick a pickup/drop-off segment, then a seat to edit its price. */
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
  const seat = route?.seats.find((item) => item.seat_code === activeSeat) ?? null;

  if (!route) return null;

  const seatCell = layout?.seat_map.rows
    .flat()
    .find((cell): cell is SeatSlot => cell.type === "seat" && cell.code === activeSeat);
  const positionLabel = seatCell ? seatPositionLabel(seatCell.position) : null;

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
          onSelect={(code) => setActiveSeat(code)}
        />
      )}

      {layout && seat && (
        <SeatFareEditor
          key={`${routeKey(route)}-${seat.seat_code}`}
          seat={seat}
          positionLabel={positionLabel}
          segmentLabel={`${stopNameAt(route.from_stop_order)} → ${stopNameAt(route.to_stop_order)}`}
          saving={saving}
          value={draftValue(route, seat.seat_code)}
          onChange={(value) => onDraftChange(route, seat.seat_code, value)}
          onClose={() => setActiveSeat(null)}
          onSave={() => onSave(route, seat.seat_code)}
          onRemove={() => onRemove(route, seat.seat_code)}
        />
      )}
    </div>
  );
}

function SeatFareMap({
  route,
  layout,
  activeSeat,
  onSelect,
}: {
  route: TripFareRoute;
  layout: NonNullable<TripFareData["layout"]>;
  activeSeat: string | null;
  onSelect: (code: string) => void;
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
        const price = priceByCode.get(cell.code) ?? null;
        const unset = price === null;
        const active = activeSeat === cell.code;
        const position = seatPositionLabel(cell.position);

        const shape = active
          ? "fill-brand stroke-brand-dark"
          : unset
            ? "fill-transparent stroke-slate-300 [stroke-dasharray:3_3]"
            : "fill-white stroke-slate-400 group-hover:fill-brand-soft group-hover:stroke-brand";

        return (
          <button
            type="button"
            aria-pressed={active}
            aria-label={`Seat ${cell.code}${position ? `, ${position.toLowerCase()}` : ""}, ${unset ? "no fare set" : formatInr(price)}`}
            onClick={() => onSelect(cell.code)}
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
                active
                  ? "font-semibold text-brand-dark"
                  : unset
                    ? "italic text-slate-400"
                    : "text-muted"
              }`}
              aria-hidden
            >
              {unset ? "Set fare" : formatInr(price)}
            </span>
            <SeatTooltip
              title={`Seat ${cell.code}`}
              details={[position && `${position} seat`, unset ? "No fare set" : formatInr(price)]}
            />
          </button>
        );
      }}
    />
  );
}

function SeatFareEditor({
  seat,
  positionLabel,
  segmentLabel,
  saving,
  value,
  onChange,
  onClose,
  onSave,
  onRemove,
}: {
  seat: TripFareRoute["seats"][number];
  positionLabel: string | null;
  segmentLabel: string;
  saving: boolean;
  value: string;
  onChange: (value: string) => void;
  onClose: () => void;
  onSave: () => void;
  onRemove: () => void;
}) {
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSave();
  };

  return (
    <div className="rounded-xl border border-brand/30 bg-surface p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-bold text-ink">
            Seat {seat.seat_code}
            {positionLabel && <span className="font-normal text-muted"> · {positionLabel}</span>}
          </p>
          <p className="mt-0.5 text-xs text-muted">{segmentLabel}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 text-sm font-semibold text-muted hover:text-ink"
        >
          Close
        </button>
      </div>
      <form onSubmit={submit} className="mt-3 flex flex-wrap items-end gap-2">
        <label className="min-w-[10rem] flex-1 text-xs font-semibold text-muted">
          Fare in rupees
          <span className="mt-1.5 flex h-11 items-center gap-2 rounded-xl border border-line bg-white px-3 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/15">
            <span className="text-sm text-muted">₹</span>
            <input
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
        <button
          type="submit"
          disabled={saving}
          className="h-11 rounded-xl bg-brand px-4 text-sm font-semibold text-white disabled:opacity-50"
        >
          Save fare
        </button>
        {seat.price !== null && (
          <button
            type="button"
            onClick={onRemove}
            disabled={saving}
            className="h-11 rounded-xl px-3 text-sm font-semibold text-red-700 disabled:opacity-50"
          >
            Remove
          </button>
        )}
      </form>
    </div>
  );
}
