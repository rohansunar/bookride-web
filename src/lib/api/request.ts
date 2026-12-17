import { API_BASE_URL } from "./config";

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

/** Fetches a public API endpoint and returns its unvalidated JSON body. */
export async function fetchJson(
  path: string,
  init: RequestInit,
  signal?: AbortSignal
): Promise<unknown> {
  const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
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

  try {
    return await response.json();
  } catch {
    throw new SearchApiError("Unexpected response from server.");
  }
}
