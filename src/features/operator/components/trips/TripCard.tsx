import Icon from "@/src/features/operator/components/ui/Icon";
import ManageTripsButton from "@/src/features/operator/components/ui/ManageTripsButton";
import type { OperatorTrip, OperatorVehicle } from "@/src/features/operator/types";
import IconButton from "@/src/features/operator/components/ui/IconButton";
import { WEEKDAYS } from "@/src/features/operator/components/trips/trip-form";

type Props = {
  trip: OperatorTrip;
  vehicle: OperatorVehicle | undefined;
  removing: boolean;
  onEdit: () => void;
  onRemove: () => void;
  /** Why stops and fares are locked for this vehicle, or null. */
  manageLockReason: string | null;
};

export default function TripCard({
  trip,
  vehicle,
  removing,
  onEdit,
  onRemove,
  manageLockReason,
}: Props) {
  const recurrence = trip.operating_days?.map((day) => WEEKDAYS[day - 1]?.slice(0, 3)).join(", ");
  return (
    <article className="rounded-2xl border border-line bg-white p-4 shadow-route sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-lg text-brand">
            <Icon name="route" className="size-5" />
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
        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          {/* Old one-time trips have no days to edit. */}
          {trip.operating_days && <IconButton icon="edit" label="Edit schedule" onClick={onEdit} />}
          <IconButton icon="delete" label="Delete trip" onClick={onRemove} disabled={removing} />
          <ManageTripsButton href={`/operator/trips/${trip.id}`} lockReason={manageLockReason} />
        </div>
      </div>
    </article>
  );
}
