import { useState } from "react";
import type { StopPoint } from "@/src/features/operator/types";
import Spinner from "@/src/features/operator/components/ui/Spinner";

type Props = {
  points: StopPoint[];
  saving: boolean;
  onSave: (pointIds: string[]) => void;
  onClose: () => void;
};

/** Choose which catalog points customers may board or get off at. None means all. */
export default function StopPointsEditor({ points, saving, onSave, onClose }: Props) {
  const [chosen, setChosen] = useState(
    () => new Set(points.filter((point) => point.selected).map((point) => point.id)),
  );
  const toggle = (id: string) =>
    setChosen((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <fieldset className="mt-2 rounded-xl bg-surface p-3">
      <legend className="sr-only">Pickup and drop-off points</legend>
      <p className="text-xs text-muted">
        Customers can board or get off only at the points you tick. Tick none to offer all of them.
      </p>
      <div className="mt-2 grid gap-1 sm:grid-cols-2">
        {points.map((point) => (
          <label key={point.id} className="flex min-h-9 items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={chosen.has(point.id)}
              onChange={() => toggle(point.id)}
              className="size-4 accent-brand"
            />
            {point.name}
          </label>
        ))}
      </div>
      <div className="mt-3 flex gap-3">
        <button
          type="button"
          disabled={saving}
          // Only points still in the list are sent, so a removed one is not saved again.
          onClick={() =>
            onSave(points.filter((point) => chosen.has(point.id)).map((point) => point.id))
          }
          className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          {saving && <Spinner />}
          Save points
        </button>
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-line bg-white px-4 py-2 text-sm font-semibold text-ink"
        >
          Cancel
        </button>
      </div>
    </fieldset>
  );
}
