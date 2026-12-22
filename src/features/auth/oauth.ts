import { getSupabaseBrowserClient } from "@/src/lib/supabase/browser";

const OPERATOR_CALLBACK_PATH = "/operator/auth/callback";

export async function signInOperatorWithGoogle(): Promise<void> {
  const supabase = getSupabaseBrowserClient();
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: new URL(OPERATOR_CALLBACK_PATH, window.location.origin).toString(),
    },
  });
  if (error) throw error;
}

export function isSupabaseConfigError(message: string): boolean {
  return message.includes("NEXT_PUBLIC_SUPABASE_");
}
