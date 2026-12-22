"use client";

import Link from "next/link";
import AuthAlert from "./AuthAlert";
import AuthLayout from "./AuthLayout";
import GoogleSignInButton from "./GoogleSignInButton";
import { useOperatorGoogleSignIn } from "../useOperatorGoogleSignIn";

export default function OperatorLogin() {
  const { error, configError, loading, signIn } = useOperatorGoogleSignIn();

  return (
    <AuthLayout
      badge="Operator"
      eyebrow="Operator workspace"
      title="Operator sign in"
      description="Continue with Google to manage vehicles, trips, stops, and fares."
      heroTitle="Your rides, routes, and bookings in one place."
      heroDescription="Sign in with the Google account connected to your WAYO operator membership."
    >
      <div className="flex flex-col gap-3">
        {configError && <AuthAlert tone="warning">{configError}</AuthAlert>}
        {error && <AuthAlert>{error}</AuthAlert>}
        <GoogleSignInButton loading={loading} onClick={() => void signIn()} />
      </div>

      <p className="mt-5 text-center text-xs leading-5 text-muted">
        Access is limited to accounts with an active operator membership and the
        required permissions.
      </p>
      <Link
        href="/"
        className="mt-5 inline-flex min-h-11 w-full items-center justify-center text-sm font-semibold text-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
      >
        Back to WAYO
      </Link>
    </AuthLayout>
  );
}
