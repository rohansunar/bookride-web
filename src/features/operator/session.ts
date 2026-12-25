"use client";

import { setUnauthorizedHandler } from "@/src/lib/api/client";
import { getSupabaseBrowserClient } from "@/src/lib/supabase/browser";
import { isAuthRetryableFetchError } from "@supabase/supabase-js";

let renewal: Promise<string | null> | null = null;

/** Clears this device's session only; OperatorShell then redirects to the login page. */
async function endSession() {
  await getSupabaseBrowserClient().auth.signOut({ scope: "local" });
}

async function renew() {
  const { data, error } = await getSupabaseBrowserClient().auth.refreshSession();
  if (data.session) return data.session.access_token;
  // A connection problem says nothing about the session, so keep the operator signed in.
  if (!isAuthRetryableFetchError(error)) await endSession();
  return null;
}

/** Makes a rejected operator token recover by itself instead of leaving pages without data. */
export function registerOperatorSessionRecovery() {
  setUnauthorizedHandler({
    // Requests that fail together share one refresh.
    renew: () => (renewal ??= renew().finally(() => (renewal = null))),
    expire: endSession,
  });
}
