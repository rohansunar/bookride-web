"use client";

import type { OperatorVehicle } from "@/src/features/operator/types";
import {
  DEFAULT_BOOKING_FILTERS,
  hasActiveFilters,
  type BookingFilterValue,
} from "@/src/features/operator/components/bookings/booking-filters";

const STATE_OPTIONS: { value: BookingFilterValue["state"]; label: string }[] = [
  { value: "all", label: "All bookings" },
  { value: "review", label: "Awaiting review" },
  { value: "confirmed", label: "Confirmed" },
  { value: "cancelled", label: "Cancelled after payment" },
];

export default function BookingFilters({
  vehicles,
  value,
  onChange,
}: {
  vehicles: OperatorVehicle[];
  value: BookingFilterValue;
  onChange: (next: BookingFilterValue) => void;
}) {
  const set = (patch: Partial<BookingFilterValue>) => onChange({ ...value, ...patch });

  return (
    <section
      aria-label="Booking filters"
      className="rounded-2xl border border-line bg-white p-4 shadow-route sm:p-5"
    >
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <label className={labelClass}>
          Vehicle
          <select
            value={value.vehicleId}
            onChange={(event) => set({ vehicleId: event.target.value })}
            className={fieldClass}
          >
            <option value="">All vehicles</option>
            {vehicles.map((vehicle) => (
              <option key={vehicle.id} value={vehicle.id}>
                {vehicle.plate_no}
              </option>
            ))}
          </select>
        </label>
        <label className={labelClass}>
          Travel from
          <input
            type="date"
            value={value.from}
            max={value.to || undefined}
            onChange={(event) => set({ from: event.target.value })}
            className={fieldClass}
          />
        </label>
        <label className={labelClass}>
          Travel to
          <input
            type="date"
            value={value.to}
            min={value.from || undefined}
            onChange={(event) => set({ to: event.target.value })}
            className={fieldClass}
          />
        </label>
        <label className={labelClass}>
          Payment status
          <select
            value={value.state}
            onChange={(event) => set({ state: event.target.value as BookingFilterValue["state"] })}
            className={fieldClass}
          >
            {STATE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <div className="flex items-end">
          <button
            type="button"
            disabled={!hasActiveFilters(value)}
            onClick={() => onChange(DEFAULT_BOOKING_FILTERS)}
            className="min-h-11 w-full rounded-xl border border-line px-3 py-2 text-sm font-semibold text-ink hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Clear filters
          </button>
        </div>
      </div>
    </section>
  );
}

const labelClass = "text-xs font-semibold text-muted";
const fieldClass =
  "mt-1.5 h-11 w-full rounded-xl border border-line bg-white px-3 text-sm font-medium text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15";
