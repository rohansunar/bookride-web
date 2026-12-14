"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "@/src/lib/supabase/browser";

export default function OperatorLoginPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [configError, setConfigError] = useState("");

  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("error")) {
      const timer = window.setTimeout(
        () => setError("Google sign-in did not complete. Please try again."),
        0,
      );
      return () => window.clearTimeout(timer);
    }
  }, []);

  const signIn = async () => {
    setError("");
    setLoading(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: new URL("/operator/auth/callback", window.location.origin).toString(),
        },
      });
      if (authError) throw authError;
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "Unable to start Google sign-in.";
      if (message.includes("NEXT_PUBLIC_SUPABASE_")) setConfigError(message);
      else setError(message);
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-dvh bg-white lg:grid-cols-2">
      <section className="flex min-h-[42vh] flex-col justify-between bg-brand px-6 py-8 text-white sm:px-10 lg:min-h-dvh lg:px-16 lg:py-12">
        <Link href="/home" aria-label="WAYO customer home" className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-white/15 text-xl font-bold">W</span><span className="text-lg font-bold tracking-wide">WAYO</span></Link>
        <div className="max-w-lg py-10"><p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-white/70">Operator workspace</p><h1 className="text-3xl font-bold leading-tight sm:text-5xl">Your rides, routes, and bookings in one place.</h1><p className="mt-4 max-w-md text-sm leading-6 text-white/80 sm:text-base">Sign in with the Google account connected to your WAYO operator membership.</p></div>
        <p className="text-xs text-white/60">Secure access for approved WAYO operators</p>
      </section>
      <section className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-8"><p className="text-xs font-bold uppercase tracking-[0.14em] text-brand">Welcome back</p><h2 className="mt-2 text-3xl font-bold text-ink">Operator sign in</h2><p className="mt-2 text-sm leading-6 text-muted">Continue with Google to manage vehicles, trips, stops, and fares.</p></div>
          {configError && <div role="alert" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{configError}</div>}
          {error && <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div>}
          <button onClick={() => void signIn()} disabled={loading} className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-line bg-white px-4 text-sm font-semibold text-ink shadow-sm transition hover:bg-surface disabled:cursor-wait disabled:opacity-60">
            <GoogleMark />{loading ? "Connecting to Google…" : "Continue with Google"}
          </button>
          <p className="mt-5 text-center text-xs leading-5 text-muted">Access is limited to accounts with an active operator membership and the required permissions.</p>
          <Link href="/home" className="mt-8 block text-center text-sm font-semibold text-brand hover:underline">Back to WAYO</Link>
        </div>
      </section>
    </main>
  );
}

function GoogleMark() {
  return <svg aria-hidden="true" viewBox="0 0 48 48" className="size-5"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" transform="translate(0 5)"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.72 7.18l7.62 5.91c4.45-4.1 7.14-10.14 7.14-17.56Z"/><path fill="#FBBC05" d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a23.99 23.99 0 0 0 0 21.56l7.98-6.19Z" transform="translate(0 5)"/><path fill="#34A853" d="M24 48c6.47 0 11.92-2.13 15.9-5.89l-7.62-5.91c-2.12 1.42-4.84 2.26-8.28 2.26-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/></svg>;
}
