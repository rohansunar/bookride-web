import type { z } from "zod";
import { PUBLISHABLE_KEY } from "./config";
import type { Endpoint } from "./endpoints";

// A ceiling so a hung backend can't leave the UI loading forever.
const DEFAULT_TIMEOUT_MS = 10_000;

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  query?: Record<string, string | number>;
  body?: unknown;
  /** Signed-in user's access token. Omit for public endpoints. */
  token?: string;
  signal?: AbortSignal;
  timeoutMs?: number;
}

// Client errors carry a message meant for the caller; server errors do not.
function errorMessage(status: number, body: unknown) {
  const message = (body as { error?: unknown } | null)?.error;
  return status < 500 && typeof message === "string"
    ? message
    : "The request could not be completed. Please try again.";
}

/**
 * The only place the app performs HTTP requests to the backend.
 * Callers pass an entry from `ENDPOINTS` (lib/api/endpoints.ts), never a raw path.
 */
export async function apiRequest(
  endpoint: Endpoint,
  {
    method = "GET",
    query,
    body,
    token,
    signal,
    timeoutMs = DEFAULT_TIMEOUT_MS,
  }: ApiRequestOptions = {}
): Promise<unknown> {
  const url = new URL(`${endpoint.baseUrl}/${endpoint.path}`);
  Object.entries(query ?? {}).forEach(([key, value]) =>
    url.searchParams.set(key, String(value))
  );

  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  headers.apikey = PUBLISHABLE_KEY;

  const timeout = AbortSignal.timeout(timeoutMs);
  let response: Response;
  try {
    response = await fetch(url.toString(), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError(
      (error as Error | null)?.name === "TimeoutError"
        ? "Request timed out. Please try again."
        : "Network error. Please check your connection."
    );
  }

  if (response.status === 204) return null;
  const result: unknown = await response.json().catch(() => undefined);
  if (!response.ok) {
    throw new ApiError(errorMessage(response.status, result), response.status);
  }
  if (result === undefined) {
    throw new ApiError("Unexpected response from server.", response.status);
  }
  return result;
}

/** Validates a response body so malformed data never reaches the UI. */
export function parseResponse<T>(schema: z.ZodType<T>, data: unknown): T {
  const parsed = schema.safeParse(data);
  if (!parsed.success) throw new ApiError("Unexpected response from server.");
  return parsed.data;
}
