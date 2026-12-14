const SUPABASE_PROJECT_URL = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_WAYO_API_BASE_URL ??
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  (SUPABASE_PROJECT_URL
    ? `${SUPABASE_PROJECT_URL}/functions/v1`
    : "https://ebfunimhaflkhyjdaysp.supabase.co/functions/v1");

export const API_MODE =
  process.env.NEXT_PUBLIC_API_MODE === "live" ? "live" : "fixture";
