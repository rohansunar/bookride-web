import Link from "next/link";
import type { SubscriptionState } from "@/src/features/operator/subscription";
import type {
  OperatorSubscription,
  OperatorVehicle,
  SubscriptionPlan,
} from "@/src/features/operator/types";
import { SubscriptionBadge } from "@/src/features/operator/components/ui/SubscriptionBadge";
import { SubscriptionAction } from "@/src/features/operator/components/vehicles/SubscriptionControls";

type Props = {
  vehicle: OperatorVehicle;
  layoutName: string;
  state: SubscriptionState;
  plans: SubscriptionPlan[];
  subscriptionsLoading: boolean;
  subscriptionsUnavailable: boolean;
  removing: boolean;
  onSubscribe: (resume: OperatorSubscription | null, currentMonths: number) => void;
  onEdit: () => void;
  onRemove: () => void;
};

export default function VehicleRow({
  vehicle,
  layoutName,
  state,
  plans,
  subscriptionsLoading,
  subscriptionsUnavailable,
  removing,
  onSubscribe,
  onEdit,
  onRemove,
}: Props) {
  return (
    <article className="grid gap-3 px-4 py-4 sm:px-5 md:grid-cols-[1fr_1fr_150px_400px] md:items-center">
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
        <span className="w-fit rounded-full bg-field px-2.5 py-1 text-xs font-semibold capitalize text-muted">
          {vehicle.status}
        </span>
        <SubscriptionBadge state={state} loading={subscriptionsLoading} />
      </div>
      <div className="flex flex-wrap gap-2 md:justify-end">
        <SubscriptionAction
          state={state}
          plans={plans}
          disabled={subscriptionsUnavailable}
          onClick={onSubscribe}
        />
        <Link
          href={`/operator/trips?vehicle_id=${vehicle.id}`}
          className="rounded-lg bg-brand px-3 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
        >
          Manage stops & fares
        </Link>
        <button
          onClick={onEdit}
          className="rounded-lg border border-line px-3 py-2 text-xs font-semibold text-ink hover:bg-surface"
        >
          Edit
        </button>
        <button
          onClick={onRemove}
          disabled={removing}
          className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
        >
          Remove
        </button>
      </div>
    </article>
  );
}
