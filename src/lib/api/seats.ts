import { API_BASE_URL } from "./config";
import type { GetVehicleSeatsParams, VehicleSeat, VehicleSeatsData } from "./types";
import { isTimeoutError, SearchApiError } from "./search";

// 10s ceiling so a hung backend can't leave the UI loading forever.
const REQUEST_TIMEOUT_MS = 10_000;

export async function getVehicleSeats(
  params: GetVehicleSeatsParams,
  signal?: AbortSignal,
): Promise<VehicleSeatsData> {
  const query = new URLSearchParams({
    vehicle_id: params.vehicle_id,
    trip_id: params.trip_id,
    from_stop_order: String(params.from_stop_order),
    to_stop_order: String(params.to_stop_order),
    travel_date: params.travel_date,
  });

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/get-vehicle-seats?${query}`, {
      method: "GET",
      signal: signal
        ? AbortSignal.any([signal, AbortSignal.timeout(REQUEST_TIMEOUT_MS)])
        : AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    if (isTimeoutError(error)) {
      throw new SearchApiError("Request timed out. Please try again.");
    }
    throw new SearchApiError("Network error. Please check your connection.");
  }

  if (!response.ok) {
    throw new SearchApiError(undefined, response.status);
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new SearchApiError("Unexpected response from server.");
  }

  const vehicle = (data as { vehicle?: unknown })?.vehicle;
  if (!isVehicleSeatsData(vehicle)) {
    throw new SearchApiError("Unexpected response from server.");
  }
  return vehicle;
}

function isVehicleSeatsData(value: unknown): value is VehicleSeatsData {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  const str = (k: string) => typeof v[k] === "string" && v[k] !== "";
  const num = (k: string) => typeof v[k] === "number" && Number.isFinite(v[k]);
  return (
    str("trip_id") &&
    str("vehicle_id") &&
    str("plate_no") &&
    num("seat_count") &&
    num("from_stop_order") &&
    num("to_stop_order") &&
    Array.isArray(v.seat_rows) &&
    v.seat_rows.every(
      (row) => Array.isArray(row) && row.every((c) => typeof c === "string")
    ) &&
    Array.isArray(v.seats) &&
    v.seats.every(
      (s) =>
        typeof s === "object" &&
        s !== null &&
        typeof (s as VehicleSeat).seat_code === "string" &&
        typeof (s as VehicleSeat).booked === "boolean" &&
        ((s as VehicleSeat).total_price === null ||
          (typeof (s as VehicleSeat).total_price === "number" &&
            Number.isFinite((s as VehicleSeat).total_price)))
    )
  );
}
