"use client";

import { PUBLISHABLE_KEY, SUPABASE_URL } from "@/src/lib/api/config";
import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

let browserClient: SupabaseClient | null = null;

export function getSupabaseBrowserClient(): SupabaseClient {
  if (browserClient) return browserClient;
  const url = SUPABASE_URL;
  const publishableKey = PUBLISHABLE_KEY;
  if (!publishableKey) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.",
    );
  }
  browserClient = createBrowserClient(url, publishableKey);
  return browserClient;
}
