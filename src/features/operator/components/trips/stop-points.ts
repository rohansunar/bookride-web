import type { StopPoint } from "@/src/features/operator/types";

/** What customers are offered at a stop, in words. */
export function pointsSummary(points: StopPoint[]): string {
  if (!points.length) return "None in the catalog for this location, so it can't be booked online.";
  const chosen = points.filter((point) => point.selected).map((point) => point.name);
  return chosen.length ? chosen.join(", ") : "All points in this location (default)";
}
