import { PUBLISHABLE_KEY, SUPABASE_URL } from "@/src/lib/api/config";
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const OPERATOR_LOGIN_PATH = "/operator/login";
const OPERATOR_CALLBACK_PATH = "/operator/auth/callback";

export async function updateOperatorSession(request: NextRequest) {
  const url = SUPABASE_URL;
  const publishableKey = PUBLISHABLE_KEY;
  if (!publishableKey) return NextResponse.next({ request });

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const path = request.nextUrl.pathname;
  const isPublicOperatorAuthRoute =
    path === OPERATOR_LOGIN_PATH || path === OPERATOR_CALLBACK_PATH;

  if (!data?.claims && path.startsWith("/operator") && !isPublicOperatorAuthRoute) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = OPERATOR_LOGIN_PATH;
    return NextResponse.redirect(loginUrl);
  }

  return response;
}
