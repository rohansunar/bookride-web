import { API_BASE_URL } from "./config";
import type { RouteResult, SearchRoutesRequest, SearchRoutesResponse } from "./types";

// 10s ceiling so a hung backend can't leave the UI loading forever.
const REQUEST_TIMEOUT_MS = 10_000;

export function isTimeoutError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    (err as { name?: string }).name === "TimeoutError"
  );
}

export class SearchApiError extends Error {
  constructor(
    message = "Unable to search routes right now.",
    public readonly status?: number
  ) {
    super(message);
    this.name = "SearchApiError";
  }
}

export async function searchAvailableRoutes(
  request: SearchRoutesRequest,
  signal?: AbortSignal,
): Promise<SearchRoutesResponse> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/search-available-routes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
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

  if (
    typeof data !== "object" ||
    data === null ||
    !Array.isArray((data as SearchRoutesResponse).routes) ||
    !(data as SearchRoutesResponse).routes.every(isRouteResult)
  ) {
    throw new SearchApiError("Unexpected response from server.");
  }

  return data as SearchRoutesResponse;
}

const ROUTE_STRING_FIELDS = [
  "trip_id",
  "operator_id",
  "operator_name",
  "vehicle_id",
  "vehicle_name",
  "plate_no",
  "trip_origin",
  "trip_destination",
  "trip_departs_at",
  "trip_arrives_at",
  "travel_date",
] as const;

const ROUTE_NUMBER_FIELDS = [
  "from_stop_order",
  "to_stop_order",
  "travel_time_minutes",
  "available_seat_count",
] as const;

function isRouteResult(value: unknown): value is RouteResult {
  if (typeof value !== "object" || value === null) return false;
  const route = value as Record<string, unknown>;
  return (
    ROUTE_STRING_FIELDS.every(
      (field) => typeof route[field] === "string" && route[field] !== ""
    ) &&
    ROUTE_NUMBER_FIELDS.every(
      (field) => typeof route[field] === "number" && Number.isFinite(route[field])
    )
  );
}
