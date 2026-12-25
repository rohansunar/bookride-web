import type { OperatorTrip, OperatorVehicle } from "@/src/features/operator/types";
import { WEEKDAYS } from "@/src/features/operator/components/trips/trip-form";

type Props = {
  trip: OperatorTrip;
  vehicle: OperatorVehicle | undefined;
  removing: boolean;
  onEdit: () => void;
  onRemove: () => void;
  onManage: () => void;
};

export default function TripCard({ trip, vehicle, removing, onEdit, onRemove, onManage }: Props) {
  const recurrence = trip.operating_days?.map((day) => WEEKDAYS[day - 1]?.slice(0, 3)).join(", ");
  return (
    <article className="rounded-2xl border border-line bg-white p-4 shadow-route sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-lg text-brand">
            ⇄
          </span>
          <div className="min-w-0">
            <p className="truncate font-bold text-ink">
              {vehicle?.plate_no ?? "Vehicle"}{" "}
              <span className="font-normal text-muted">
                · {trip.operating_days ? `Repeats ${recurrence}` : "One-time trip"}
              </span>
            </p>
            <p className="mt-1 text-sm text-muted">
              {trip.operating_days ? `Runs ${recurrence}` : "Set dates and times for each stop"} ·{" "}
              {vehicle?.seat_count ?? "—"} seats
            </p>
            <p className="mt-1 text-xs capitalize text-muted">{trip.status} schedule</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 sm:justify-end">
          <button
            onClick={onEdit}
            className="rounded-lg border border-line px-3 py-2 text-xs font-semibold text-ink hover:bg-surface"
          >
            Edit schedule
          </button>
          <button
            onClick={onRemove}
            disabled={removing}
            className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
          >
            Delete
          </button>
          <button
            onClick={onManage}
            className="rounded-lg bg-brand px-3 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
          >
            Manage stops & fares
          </button>
        </div>
      </div>
    </article>
  );
}
