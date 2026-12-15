const SUPABASE_PROJECT_URL = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_WAYO_API_BASE_URL ??
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  (SUPABASE_PROJECT_URL
    ? `${SUPABASE_PROJECT_URL}/functions/v1`
    : "https://ebfunimhaflkhyjdaysp.supabase.co/functions/v1");

// NEXT_PUBLIC_WAYO_API_MODE takes priority over the operator branch's
// NEXT_PUBLIC_API_MODE so an existing customer live environment is never
// silently switched to fixture mode.
const wayoMode = process.env.NEXT_PUBLIC_WAYO_API_MODE;
const apiMode = process.env.NEXT_PUBLIC_API_MODE;

export const API_MODE =
  wayoMode === "live" || (wayoMode !== "fixture" && apiMode === "live")
    ? "live"
    : "fixture";
