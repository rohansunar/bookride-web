import type { OperatorStop } from "@/src/features/operator/types";
import { stopTimes } from "@/src/features/operator/components/trips/stop-form";

type Props = {
  stops: OperatorStop[];
  isRecurring: boolean;
  saving: boolean;
  locationName: (locationId: string) => string;
  onEdit: (stop: OperatorStop) => void;
  onRemove: (stop: OperatorStop) => void;
};

export default function StopList({
  stops,
  isRecurring,
  saving,
  locationName,
  onEdit,
  onRemove,
}: Props) {
  return (
    <ol className="space-y-2">
      {stops.map((stop, index) => (
        <li
          key={stop.id}
          className="flex items-center gap-3 rounded-xl border border-line px-3 py-3 sm:px-4"
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-soft text-sm font-bold text-brand">
            {stop.stop_order}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-ink">{locationName(stop.location_id)}</p>
            <p className="mt-0.5 text-xs text-muted">{stopTimes(stop, isRecurring)}</p>
          </div>
          <button
            onClick={() => onEdit(stop)}
            className="rounded-lg border border-line px-3 py-2 text-xs font-semibold text-ink"
          >
            Edit
          </button>
          {index === stops.length - 1 && (
            <button
              onClick={() => onRemove(stop)}
              disabled={saving}
              className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700"
            >
              Remove
            </button>
          )}
        </li>
      ))}
    </ol>
  );
}
