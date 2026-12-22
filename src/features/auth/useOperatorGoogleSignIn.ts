"use client";

import { useEffect, useState } from "react";
import { isSupabaseConfigError, signInOperatorWithGoogle } from "./oauth";

export function useOperatorGoogleSignIn() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [configError, setConfigError] = useState("");

  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("error")) {
      const timer = window.setTimeout(
        () => setError("Google sign-in did not complete. Please try again."),
        0
      );
      return () => window.clearTimeout(timer);
    }
  }, []);

  const signIn = async () => {
    if (loading) return;
    setError("");
    setConfigError("");
    setLoading(true);
    try {
      await signInOperatorWithGoogle();
    } catch (caught) {
      const message =
        caught instanceof Error ? caught.message : "Unable to start Google sign-in.";
      if (isSupabaseConfigError(message)) setConfigError(message);
      else setError(message);
      setLoading(false);
    }
  };

  return { error, configError, loading, signIn };
}
