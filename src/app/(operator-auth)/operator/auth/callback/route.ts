import { NextResponse } from "next/server";
import { provisionOperator } from "@/src/features/auth/api";
import { createSupabaseServerClient } from "@/src/lib/supabase/server";

export async function GET(request: Request) {
  const callbackUrl = new URL(request.url);
  const code = callbackUrl.searchParams.get("code");

  if (code) {
    try {
      const supabase = await createSupabaseServerClient();
      const { data, error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
      if (exchangeError) throw exchangeError;

      await provisionOperator(data.session.access_token);

      // Provisioning can add the operator claim after OAuth issued the first token.
      const { error: refreshError } = await supabase.auth.refreshSession();
      if (refreshError) throw refreshError;

      return NextResponse.redirect(
        new URL("/operator/dashboard", callbackUrl.origin),
      );
    } catch (error) {
      console.error("Operator Google sign-in callback failed:", error);
    }
  }

  const loginUrl = new URL("/operator/login", callbackUrl.origin);
  loginUrl.searchParams.set("error", "google_auth");
  return NextResponse.redirect(loginUrl);
}
