import ManageTripsButton from "@/src/features/operator/components/ui/ManageTripsButton";
import { tripsLockReason, type SubscriptionState } from "@/src/features/operator/subscription";
import type {
  OperatorSubscription,
  OperatorVehicle,
  SubscriptionPlan,
  VehicleStatus,
} from "@/src/features/operator/types";
import IconButton from "@/src/features/operator/components/ui/IconButton";
import { SubscriptionBadge } from "@/src/features/operator/components/ui/SubscriptionBadge";
import { SubscriptionAction } from "@/src/features/operator/components/vehicles/SubscriptionControls";
import {
  NOT_APPROVED_HINT,
  VEHICLE_STATUS_META,
  canToggleBookings,
} from "@/src/features/operator/components/vehicles/vehicle-status";

type Props = {
  vehicle: OperatorVehicle;
  layoutName: string;
  state: SubscriptionState;
  plans: SubscriptionPlan[];
  subscriptionsLookup: "loading" | "failed" | "ready";
  removing: boolean;
  /** Turning bookings on or off; `busy` disables the switch while the request is running. */
  bookingBusy: boolean;
  onToggleBookings: (accepting: boolean) => void;
  onSubscribe: (resume: OperatorSubscription | null, currentMonths: number) => void;
  onEdit: () => void;
  onRemove: () => void;
};

export default function VehicleRow({
  vehicle,
  layoutName,
  state,
  plans,
  subscriptionsLookup,
  removing,
  bookingBusy,
  onToggleBookings,
  onSubscribe,
  onEdit,
  onRemove,
}: Props) {
  return (
    <article className="grid transition-colors hover:bg-surface/60 gap-3 px-4 py-4 sm:px-5 md:grid-cols-[1fr_1fr_150px_400px] md:items-center">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-wide text-muted md:hidden">
          Registration
        </p>
        <p className="font-bold text-ink">{vehicle.plate_no}</p>
        <p className="mt-0.5 text-xs text-muted md:hidden">
          {vehicle.seat_count} seats · {layoutName}
        </p>
      </div>
      <p className="hidden text-sm text-ink md:block">
        {layoutName} <span className="text-muted">· {vehicle.seat_count} seats</span>
      </p>
      <div className="flex flex-col items-start gap-1.5">
        <span
          className={`w-fit rounded-full px-2.5 py-1 text-xs font-semibold ${VEHICLE_STATUS_META[vehicle.status].className}`}
        >
          {VEHICLE_STATUS_META[vehicle.status].label}
        </span>
        <SubscriptionBadge state={state} loading={subscriptionsLookup === "loading"} />
      </div>
      <div className="flex flex-wrap items-center gap-2 md:justify-end">
        <SubscriptionAction
          state={state}
          plans={plans}
          disabled={subscriptionsLookup !== "ready"}
          onClick={onSubscribe}
        />
        <ManageTripsButton
          href={`/operator/trips?vehicle_id=${vehicle.id}`}
          lockReason={tripsLockReason(state, subscriptionsLookup)}
        />
        <IconButton icon="edit" label={`Edit ${vehicle.plate_no}`} onClick={onEdit} />
        <IconButton
          icon="delete"
          label={`Remove ${vehicle.plate_no}`}
          onClick={onRemove}
          disabled={removing}
        />
        <div className="ml-auto flex items-center md:ml-1">
          <BookingSwitch status={vehicle.status} busy={bookingBusy} onChange={onToggleBookings} />
        </div>
      </div>
    </article>
  );
}

function BookingSwitch({
  status,
  busy,
  onChange,
}: {
  status: VehicleStatus;
  busy: boolean;
  onChange: (accepting: boolean) => void;
}) {
  if (!canToggleBookings(status)) {
    const hint = NOT_APPROVED_HINT[status];
    return hint ? <p className="max-w-40 text-[11px] text-muted">{hint}</p> : null;
  }
  const on = status === "active";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      disabled={busy}
      onClick={() => onChange(!on)}
      className="flex items-center gap-2 text-[11px] font-semibold text-ink disabled:opacity-50"
    >
      <span
        aria-hidden="true"
        className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors ${on ? "bg-brand" : "bg-line"}`}
      >
        <span
          className={`absolute top-0.5 size-4 rounded-full bg-white shadow transition-transform ${on ? "translate-x-4" : "translate-x-0.5"}`}
        />
      </span>
      {on ? "Taking bookings" : "Take bookings"}
    </button>
  );
}
