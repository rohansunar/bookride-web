import Spinner from "@/src/features/operator/components/ui/Spinner";
import type { FormEvent } from "react";
import type { OperatorVehicle } from "@/src/features/operator/types";
import { WEEKDAYS, type TripForm } from "@/src/features/operator/components/trips/trip-form";
import { inputClass } from "@/src/features/operator/components/ui/styles";

export default function TripFormCard({
  form,
  setForm,
  vehicles,
  saving,
  onSubmit,
  onClose,
}: {
  form: TripForm;
  setForm: (form: TripForm | null) => void;
  vehicles: OperatorVehicle[];
  saving: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
}) {
  const operatingDays = form.operating_days;
  const toggleDay = (day: number) =>
    setForm({
      ...form,
      operating_days: operatingDays.includes(day)
        ? operatingDays.filter((value) => value !== day)
        : [...operatingDays, day].sort(),
    });
  return (
    <form
      onSubmit={onSubmit}
      className="mb-6 rounded-2xl border border-line bg-white p-5 shadow-route sm:p-6"
    >
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-ink">
            {form.id ? "Edit trip schedule" : "New trip schedule"}
          </h2>
          <p className="mt-1 text-sm text-muted">Choose a vehicle and the days it runs.</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close form"
          className="rounded-lg px-3 py-1 text-xl text-muted hover:bg-field"
        >
          ×
        </button>
      </div>
      <div className="grid gap-4">
        <label className="text-sm font-semibold text-ink">
          Vehicle
          <select
            required
            disabled={Boolean(form.id)}
            value={form.vehicle_id}
            onChange={(event) => setForm({ ...form, vehicle_id: event.target.value })}
            className={inputClass}
          >
            <option value="" disabled>
              Select a vehicle
            </option>
            {vehicles.map((vehicle) => (
              <option key={vehicle.id} value={vehicle.id}>
                {vehicle.plate_no} · {vehicle.seat_count} seats
              </option>
            ))}
          </select>
        </label>
        <fieldset>
          <legend className="text-sm font-semibold text-ink">Runs every week on</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {WEEKDAYS.map((day, index) => (
              <label
                key={day}
                className={`cursor-pointer rounded-full border px-3 py-2 text-xs font-semibold ${operatingDays.includes(index + 1) ? "border-brand bg-brand-soft text-brand-dark" : "border-line text-muted"}`}
              >
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={operatingDays.includes(index + 1)}
                  onChange={() => toggleDay(index + 1)}
                />
                {day}
              </label>
            ))}
          </div>
          {!operatingDays.length && (
            <p className="mt-2 text-xs text-red-700">Choose at least one day.</p>
          )}
        </fieldset>
      </div>
      <p className="mt-3 text-xs text-muted">
        Stops and their arrival times are managed after the trip is created.
      </p>
      <div className="mt-5 flex gap-3">
        <button
          disabled={saving || !form.vehicle_id || !operatingDays.length}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          {saving && <Spinner />}
          {saving ? "Saving…" : form.id ? "Save schedule" : "Create trip"}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-line px-5 py-2.5 text-sm font-semibold text-ink"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
