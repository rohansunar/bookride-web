import type { OperatorStop, StopFields } from "@/src/features/operator/types";
import { formatTripTime } from "@/src/lib/utils/format";

/** What the stop form shows: "HH:mm" for repeating trips, "YYYY-MM-DDTHH:mm" for one-time trips. */
export type StopFormState = { id: string; location_id: string; arrives: string; departs: string };

export function blankStop(locationId: string): StopFormState {
  return { id: "", location_id: locationId, arrives: "", departs: "" };
}

export function stopToForm(stop: OperatorStop, recurring: boolean): StopFormState {
  const input = (time: string | null, at: string | null) =>
    recurring ? (time?.slice(0, 5) ?? "") : at ? toLocalDateTime(at) : "";
  return {
    id: stop.id,
    location_id: stop.location_id,
    arrives: input(stop.arrives_time, stop.arrives_at),
    departs: input(stop.departs_time, stop.departs_at),
  };
}

/** The API body for a stop. Repeating trips store times of day; one-time trips store instants. */
export function toStopFields(
  { location_id, arrives, departs }: Omit<StopFormState, "id">,
  recurring: boolean,
): StopFields {
  const instant = (value: string) => (value ? new Date(value).toISOString() : null);
  return recurring
    ? {
        location_id,
        arrives_at: null,
        departs_at: null,
        arrives_time: arrives || null,
        departs_time: departs || null,
      }
    : {
        location_id,
        arrives_at: instant(arrives),
        departs_at: instant(departs),
        arrives_time: null,
        departs_time: null,
      };
}

/**
 * Why a stop cannot be saved, or null when it can. Mirrors the server rules:
 * a stop needs one time, and a departure cannot be before its arrival.
 */
export function stopFormError(fields: StopFields, recurring: boolean): string | null {
  const arrives = recurring ? fields.arrives_time : fields.arrives_at;
  const departs = recurring ? fields.departs_time : fields.departs_at;
  if (!arrives && !departs) return "Enter an arrival or departure time for this stop.";
  if (!recurring && fields.arrives_at && fields.departs_at && fields.departs_at < fields.arrives_at)
    return "The departure cannot be before the arrival.";
  return null;
}

/** "Arrives 09:00 · Departs 09:15", leaving out whichever is not set. */
export function stopTimes(stop: OperatorStop, recurring: boolean): string {
  const arrives = recurring
    ? stop.arrives_time?.slice(0, 5)
    : stop.arrives_at && formatTripTime(stop.arrives_at);
  const departs = recurring
    ? stop.departs_time?.slice(0, 5)
    : stop.departs_at && formatTripTime(stop.departs_at);
  return [arrives && `Arrives ${arrives}`, departs && `Departs ${departs}`]
    .filter(Boolean)
    .join(" · ");
}

function toLocalDateTime(value: string) {
  const date = new Date(value);
  const pad = (part: number) => String(part).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
