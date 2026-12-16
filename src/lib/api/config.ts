const SUPABASE_PROJECT_URL = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_WAYO_API_BASE_URL ??
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  (SUPABASE_PROJECT_URL
    ? `${SUPABASE_PROJECT_URL}/functions/v1`
    : "https://ebfunimhaflkhyjdaysp.supabase.co/functions/v1");

// NEXT_PUBLIC_WAYO_API_MODE takes priority over the operator branch's
// NEXT_PUBLIC_API_MODE. Live mode is the default — fixture mode exists
// ONLY for automated tests (NODE_ENV === "test"); API clients throw a
// clear error when fixture mode is requested anywhere else.
const wayoMode = process.env.NEXT_PUBLIC_WAYO_API_MODE;
const apiMode = process.env.NEXT_PUBLIC_API_MODE;
const requestedMode = wayoMode ?? apiMode;

export const API_MODE: "live" | "fixture" =
  requestedMode === "fixture" ? "fixture" : "live";

export const FIXTURE_MODE_ALLOWED = process.env.NODE_ENV === "test";
