import { useState } from "react";
import type { OperatorStop } from "@/src/features/operator/types";
import StopPointsEditor from "@/src/features/operator/components/trips/StopPointsEditor";
import { pointsSummary } from "@/src/features/operator/components/trips/stop-points";
import IconButton from "@/src/features/operator/components/ui/IconButton";
import { stopTimes } from "@/src/features/operator/components/trips/stop-form";

type Props = {
  stops: OperatorStop[];
  isRecurring: boolean;
  saving: boolean;
  locationName: (locationId: string) => string;
  onEdit: (stop: OperatorStop) => void;
  onRemove: (stop: OperatorStop) => void;
  /** Saves the stop's pickup/drop-off points, then calls `onSaved`. */
  onSavePoints: (stop: OperatorStop, pointIds: string[], onSaved: () => void) => void;
};

export default function StopList({
  stops,
  isRecurring,
  saving,
  locationName,
  onEdit,
  onRemove,
  onSavePoints,
}: Props) {
  const [pointsStopId, setPointsStopId] = useState<string | null>(null);

  return (
    <ol className="space-y-2">
      {stops.map((stop, index) => (
        <li key={stop.id} className="rounded-xl border border-line px-3 py-3 sm:px-4">
          <div className="flex items-center gap-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-soft text-sm font-bold text-brand">
              {stop.stop_order}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-ink">
                {locationName(stop.location_id)}
              </p>
              <p className="mt-0.5 text-xs text-muted">{stopTimes(stop, isRecurring)}</p>
            </div>
            <IconButton
              icon="edit"
              label={`Edit ${locationName(stop.location_id)}`}
              onClick={() => onEdit(stop)}
            />
            {index === stops.length - 1 && (
              <IconButton
                icon="delete"
                label={`Remove ${locationName(stop.location_id)}`}
                onClick={() => onRemove(stop)}
                disabled={saving}
              />
            )}
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2">
            <p className="min-w-0 text-xs text-muted">
              <span className="font-semibold text-ink">Pickup &amp; drop-off points:</span>{" "}
              {pointsSummary(stop.points)}
            </p>
            {stop.points.length > 0 && pointsStopId !== stop.id && (
              <button
                type="button"
                onClick={() => setPointsStopId(stop.id)}
                aria-label={`Edit points for ${locationName(stop.location_id)}`}
                className="min-h-9 rounded-lg px-2 text-xs font-semibold text-brand hover:underline"
              >
                Edit points
              </button>
            )}
          </div>
          {pointsStopId === stop.id && (
            <StopPointsEditor
              points={stop.points}
              saving={saving}
              onSave={(pointIds) => onSavePoints(stop, pointIds, () => setPointsStopId(null))}
              onClose={() => setPointsStopId(null)}
            />
          )}
        </li>
      ))}
    </ol>
  );
}
