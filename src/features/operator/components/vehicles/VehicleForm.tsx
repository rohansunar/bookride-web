import Spinner from "@/src/features/operator/components/ui/Spinner";
import type { FormEvent } from "react";
import type { OperatorVehicle, VehicleFields } from "@/src/features/operator/types";
import type { VehicleLayout } from "@/src/features/seat-map/schema";
import { inputClass } from "@/src/features/operator/components/ui/styles";

type Props = {
  /** The vehicle being edited; an empty id creates a new one. */
  vehicle: OperatorVehicle;
  layouts: VehicleLayout[];
  saving: boolean;
  onSave: (body: VehicleFields) => void;
  onClose: () => void;
};

/** Inputs are uncontrolled, so give this a `key` per vehicle. */
export default function VehicleForm({ vehicle, layouts, saving, onSave, onClose }: Props) {
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onSave({
      plate_no: String(form.get("plate_no") ?? "")
        .trim()
        .toUpperCase(),
      vehicle_layout_id: String(form.get("vehicle_layout_id") ?? ""),
    });
  };

  return (
    <form
      onSubmit={submit}
      className="mb-6 rounded-2xl border border-line bg-white p-5 shadow-route sm:p-6"
    >
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-ink">
            {vehicle.id ? "Update vehicle" : "New vehicle"}
          </h2>
          <p className="mt-1 text-sm text-muted">
            Enter the registration number and choose a seat layout.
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
          Registration number
          <input
            name="plate_no"
            required
            maxLength={20}
            defaultValue={vehicle.plate_no}
            placeholder="WB 73A 1234"
            className={inputClass}
          />
        </label>
        <label className="text-sm font-semibold text-ink">
          Vehicle type and seats
          <select
            name="vehicle_layout_id"
            required
            defaultValue={vehicle.vehicle_layout_id}
            className={inputClass}
          >
            <option value="" disabled>
              Select a vehicle type
            </option>
            {layouts.map((layout) => (
              <option key={layout.id} value={layout.id}>
                {layout.name} · {layout.seat_count} seats
              </option>
            ))}
          </select>
        </label>
      </div>
      {!layouts.length && (
        <p className="mt-3 text-xs leading-5 text-amber-800">
          No vehicle layouts are available to this account. Ask a platform administrator to check
          the vehicle layout catalog access.
        </p>
      )}
      <div className="mt-5 flex gap-3">
        <button
          disabled={saving || !layouts.length}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          {saving && <Spinner />}
          {saving ? "Saving…" : vehicle.id ? "Save changes" : "Create vehicle"}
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
