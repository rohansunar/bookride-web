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
  const set = (key: keyof TripForm, value: TripForm[keyof TripForm]) =>
    setForm({ ...form, [key]: value });
  const operatingDays = form.operating_days ?? [];
  const toggleDay = (day: number) =>
    set(
      "operating_days",
      operatingDays.includes(day)
        ? operatingDays.filter((value) => value !== day)
        : [...operatingDays, day].sort(),
    );
  const changeScheduleType = (repeating: boolean) =>
    set("operating_days", repeating ? (form.operating_days ?? [1, 2, 3, 4, 5, 6, 7]) : null);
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
          <p className="mt-1 text-sm text-muted">
            Choose a vehicle and set a one-time or repeating schedule.
          </p>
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
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold text-ink">
          Vehicle
          <select
            required
            disabled={Boolean(form.id)}
            value={form.vehicle_id}
            onChange={(event) => set("vehicle_id", event.target.value)}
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
        <label className="text-sm font-semibold text-ink">
          Schedule type
          <select
            disabled={Boolean(form.id)}
            value={form.operating_days === null ? "once" : "recurring"}
            onChange={(event) => changeScheduleType(event.target.value === "recurring")}
            className={`${inputClass} disabled:cursor-not-allowed disabled:bg-field disabled:text-muted`}
          >
            <option value="once">One-time trip</option>
            <option value="recurring">Repeats on selected days</option>
          </select>
        </label>
        {form.operating_days !== null ? (
          <fieldset className="sm:col-span-2">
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
        ) : (
          <p className="sm:col-span-2 text-sm text-muted">
            Set the date and time for each stop after creating this trip.
          </p>
        )}
      </div>
      <p className="mt-3 text-xs text-muted">
        Stops and their arrival times are managed after the trip is created.
        {form.id ? " The schedule type cannot be changed once set." : ""}
      </p>
      <div className="mt-5 flex gap-3">
        <button
          disabled={
            saving ||
            !form.vehicle_id ||
            (form.operating_days !== null && form.operating_days.length === 0)
          }
          className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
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
