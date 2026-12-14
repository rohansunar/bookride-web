import { API_BASE_URL } from "@/src/lib/api/config";
import { getSupabaseBrowserClient } from "@/src/lib/supabase/browser";
import type {
  ApiError,
  OperatorBooking,
  OperatorLocation,
  OperatorStop,
  OperatorTrip,
  OperatorVehicle,
  TripFareData,
  VehicleLayout,
} from "./types";

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  query?: Record<string, string | number>;
  body?: unknown;
  signal?: AbortSignal;
};

function endpoint(functionName: string, query?: RequestOptions["query"]): string {
  console.log("URL", `${API_BASE_URL}/${functionName}`)
  const url = new URL(`${API_BASE_URL}/${functionName}`);
  Object.entries(query ?? {}).forEach(([key, value]) =>
    url.searchParams.set(key, String(value)),
  );
  return url.toString();
}

export async function operatorRequest<T>(
  functionName: string,
  accessToken: string,
  options: RequestOptions = {},
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(endpoint(functionName, options.query), {
      method: options.method ?? "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: options.signal,
    });
  } catch {
    throw new Error("Could not reach WAYO. Check your connection and retry.");
  }

  const result: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      typeof result === "object" && result !== null && "error" in result &&
      typeof result.error === "string"
        ? result.error
        : "The request could not be completed.";
    const error = new Error(message) as ApiError;
    error.status = response.status;
    throw error;
  }
  return result as T;
}

export async function getLocations(signal?: AbortSignal): Promise<OperatorLocation[]> {
  const { data, error } = await getSupabaseBrowserClient()
    .from("locations")
    .select("id,name,city")
    .order("city")
    .order("name")
    .abortSignal(signal ?? new AbortController().signal);
  if (error) throw new Error(error.message);
  return (data ?? []) as OperatorLocation[];
}

export async function getVehicleLayouts(signal?: AbortSignal): Promise<VehicleLayout[]> {
  const { data, error } = await getSupabaseBrowserClient()
    .from("vehicle_layouts")
    .select("id,name,seat_count,seat_rows")
    .order("seat_count")
    .abortSignal(signal ?? new AbortController().signal);
  if (error) throw new Error(error.message);
  return (data ?? []) as VehicleLayout[];
}

export type { OperatorBooking, OperatorStop, OperatorTrip, OperatorVehicle, TripFareData };
