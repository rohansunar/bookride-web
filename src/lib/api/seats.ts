
import { API_BASE_URL, API_MODE, FIXTURE_MODE_ALLOWED } from "./config";
import { vehicleSeatsFixture } from "./fixtures";
import type {
  GetVehicleSeatsParams,
  VehicleSeat,
  VehicleSeatsData,
} from "./types";
import { isTimeoutError, requestSignal, SearchApiError } from "./search";

export async function getVehicleSeats(
  params: GetVehicleSeatsParams,
  signal?: AbortSignal
): Promise<VehicleSeatsData> {
  if (API_MODE === "fixture") {
    // Fixture responses are test-only — never return mock data in a
    // real application runtime.
    if (!FIXTURE_MODE_ALLOWED) {
      throw new SearchApiError(
        "Fixture mode is only available in automated tests."
      );
    }
    try {
      return vehicleSeatsFixture(params);
    } catch {
      throw new SearchApiError("No seat data available for this ride.");
    }
  }

  const query = new URLSearchParams({
    vehicle_id: params.vehicle_id,
    trip_id: params.trip_id,
    from_stop_order: String(params.from_stop_order),
    to_stop_order: String(params.to_stop_order),
    travel_date: params.travel_date,
  });

  let response: Response;

  try {
    response = await fetch(
      `${API_BASE_URL}/get-vehicle-seats?${query}`,
      {
        method: "GET",
        signal: requestSignal(signal),
      }
    );
  } catch (err) {
    if (signal?.aborted) {
      throw err;
    }

    if (isTimeoutError(err)) {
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

  const str = (k: string) =>
    typeof v[k] === "string" && v[k] !== "";

  const num = (k: string) =>
    typeof v[k] === "number" && Number.isFinite(v[k]);

  return (
    str("trip_id") &&
    str("vehicle_id") &&
    str("plate_no") &&
    num("seat_count") &&
    num("from_stop_order") &&
    num("to_stop_order") &&
    Array.isArray(v.seat_rows) &&
    v.seat_rows.every(
      (row) =>
        Array.isArray(row) &&
        row.every((c) => typeof c === "string")
    ) &&
    Array.isArray(v.seats) &&
    v.seats.every(
      (s) =>
        typeof s === "object" &&
        s !== null &&
        typeof (s as VehicleSeat).seat_code === "string" &&
        (s as VehicleSeat).seat_code !== "" &&
        typeof (s as VehicleSeat).booked === "boolean" &&
        typeof (s as VehicleSeat).total_price === "number" &&
        Number.isFinite((s as VehicleSeat).total_price) &&
        (s as VehicleSeat).total_price > 0
    )
  );
}
