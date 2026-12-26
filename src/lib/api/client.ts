import type { z } from "zod";
import { PUBLISHABLE_KEY } from "./config";
import type { Endpoint } from "./endpoints";

// A ceiling so a hung backend can't leave the UI loading forever.
const DEFAULT_TIMEOUT_MS = 10_000;

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
    /** Which call failed, e.g. "GET operator-vehicles". For debugging, not for display. */
    public readonly request?: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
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

export interface UnauthorizedHandler {
  /** A fresh access token, or null if the session cannot be renewed. */
  renew: () => Promise<string | null>;
  /** Called when a freshly renewed token is rejected too. */
  expire: () => Promise<void>;
}

let unauthorized: UnauthorizedHandler | null = null;

export function setUnauthorizedHandler(handler: UnauthorizedHandler | null) {
  unauthorized = handler;
}

const isUnauthorized = (error: unknown) => error instanceof ApiError && error.status === 401;

/**
 * The only place the app performs HTTP requests to the backend.
 * Callers pass an entry from `ENDPOINTS` (lib/api/endpoints.ts), never a raw path.
 * A signed-in request rejected with 401 is retried once with a renewed token.
 */
export async function apiRequest(
  endpoint: Endpoint,
  options: ApiRequestOptions = {}
): Promise<unknown> {
  try {
    return await send(endpoint, options);
  } catch (error) {
    if (!options.token || !unauthorized || !isUnauthorized(error)) throw error;
    const token = await unauthorized.renew();
    if (!token) throw error;
    try {
      // Safe for writes too: a 401 is refused before anything is processed.
      return await send(endpoint, { ...options, token });
    } catch (retryError) {
      if (isUnauthorized(retryError)) await unauthorized.expire();
      throw retryError;
    }
  }
}

async function send(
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

  const fail = (message: string, status?: number) => {
    const request = `${method} ${endpoint.path}`;
    // The path only: query strings and bodies can carry personal data.
    if (process.env.NODE_ENV === "development")
      console.warn(`[api] ${request} failed (${status ?? "no response"}): ${message}`);
    return new ApiError(message, status, request);
  };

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
    throw fail(
      (error as Error | null)?.name === "TimeoutError"
        ? "Request timed out. Please try again."
        : "Network error. Please check your connection."
    );
  }

  if (response.status === 204) return null;
  const result: unknown = await response.json().catch(() => undefined);
  if (!response.ok) {
    throw fail(errorMessage(response.status, result), response.status);
  }
  if (result === undefined) {
    throw fail("Unexpected response from server.", response.status);
  }
  return result;
}

/** Validates a response body so malformed data never reaches the UI. */
export function parseResponse<T>(schema: z.ZodType<T>, data: unknown): T {
  const parsed = schema.safeParse(data);
  if (!parsed.success) throw new ApiError("Unexpected response from server.");
  return parsed.data;
}
