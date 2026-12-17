// The project root. A value that already ends in /functions/v1 is accepted too,
// so the path is never doubled and Supabase Auth gets the root it expects.
export const SUPABASE_URL = (
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://ebfunimhaflkhyjdaysp.supabase.co"
).replace(/(\/functions\/v1)?\/*$/, "");

/** Edge Functions documented by the backend. */
export const FUNCTIONS_BASE_URL = `${SUPABASE_URL}/functions/v1`;
/** Data API, used only for reads that have no Edge Function yet. */
export const REST_BASE_URL = `${SUPABASE_URL}/rest/v1`;

export const PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
