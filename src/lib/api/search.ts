
import { API_BASE_URL, API_MODE, FIXTURE_MODE_ALLOWED } from "./config";
import { searchRoutesFixture } from "./fixtures";
import type {
  RouteResult,
  SearchRoutesRequest,
  SearchRoutesResponse,
} from "./types";

// 10s ceiling so a hung backend can't leave the UI loading forever.
const REQUEST_TIMEOUT_MS = 10_000;

// Combines the request timeout with an optional caller-supplied signal
// (e.g. React Query cancellation). AbortSignal.any is used where
// available; a manual fan-out covers older runtimes.
export function requestSignal(external?: AbortSignal): AbortSignal {
  const timeoutSignal = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
  if (!external) return timeoutSignal;

  if (typeof AbortSignal.any === "function") {
    return AbortSignal.any([external, timeoutSignal]);
  }

  const controller = new AbortController();
  const relay = (source: AbortSignal) => {
    if (!controller.signal.aborted) controller.abort(source.reason);
  };
  for (const source of [external, timeoutSignal]) {
    if (source.aborted) relay(source);
    else source.addEventListener("abort", () => relay(source), { once: true });
  }
  return controller.signal;
}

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
  signal?: AbortSignal
): Promise<SearchRoutesResponse> {
  if (API_MODE === "fixture") {
    // Fixture responses are test-only. Outside automated tests this is a
    // configuration error — never silently return mock data.
    if (!FIXTURE_MODE_ALLOWED) {
      throw new SearchApiError(
        "Fixture mode is only available in automated tests."
      );
    }
    return searchRoutesFixture(request);
  }

  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}/search-available-routes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
      signal: requestSignal(signal),
    });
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
      (field) =>
        typeof route[field] === "number" &&
        Number.isFinite(route[field])
    )
  );
}
