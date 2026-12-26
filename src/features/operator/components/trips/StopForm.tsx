import Spinner from "@/src/features/operator/components/ui/Spinner";
import { useState, type FormEvent } from "react";
import type { Location } from "@/src/features/locations/api";
import type { StopFields } from "@/src/features/operator/types";
import {
  stopFormError,
  toStopFields,
  type StopFormState,
} from "@/src/features/operator/components/trips/stop-form";
import { inputClass } from "@/src/features/operator/components/ui/styles";

type Props = {
  /** The stop being edited; an empty id adds a new one. */
  stop: StopFormState;
  locations: Location[];
  isRecurring: boolean;
  saving: boolean;
  onSave: (fields: StopFields) => void;
  onClose: () => void;
};

/** Inputs are uncontrolled, so give this a `key` per stop. */
export default function StopForm({ stop, locations, isRecurring, saving, onSave, onClose }: Props) {
  const [problem, setProblem] = useState<string | null>(null);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "");
    const fields = toStopFields(
      { location_id: value("location_id"), arrives: value("arrives"), departs: value("departs") },
      isRecurring,
    );
    // Checked here so the operator sees the reason before the request is sent.
    const error = stopFormError(fields, isRecurring);
    setProblem(error);
    if (!error) onSave(fields);
  };

  return (
    <form
      onSubmit={submit}
      className="mt-4 rounded-2xl border border-brand/30 bg-white p-5 shadow-route sm:p-6"
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="font-bold text-ink">{stop.id ? "Edit stop" : "Add a stop"}</h3>
          <p className="mt-1 text-xs text-muted">New stops are added at the end of the route.</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close form"
          className="rounded-lg px-2 text-xl text-muted"
        >
          ×
        </button>
      </div>
      {problem && (
        <p role="alert" className="mb-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
          {problem}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="text-sm font-semibold text-ink sm:col-span-1">
          Location
          <select
            name="location_id"
            required
            defaultValue={stop.location_id}
            className={inputClass}
          >
            <option value="" disabled>
              Choose a location
            </option>
            {locations.map((location) => (
              <option key={location.id} value={location.id}>
                {location.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold text-ink">
          Arrival {isRecurring ? "time" : "date and time"}
          <input
            name="arrives"
            type={isRecurring ? "time" : "datetime-local"}
            defaultValue={stop.arrives}
            className={inputClass}
          />
        </label>
        <label className="text-sm font-semibold text-ink">
          Departure {isRecurring ? "time" : "date and time"}
          <input
            name="departs"
            type={isRecurring ? "time" : "datetime-local"}
            defaultValue={stop.departs}
            className={inputClass}
          />
        </label>
      </div>
      <div className="mt-4 flex gap-3">
        <button
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          {saving && <Spinner />}
          {saving ? "Saving…" : "Save stop"}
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
