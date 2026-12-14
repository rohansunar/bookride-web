import { type NextRequest } from "next/server";
import { updateOperatorSession } from "@/src/lib/supabase/proxy";

export function proxy(request: NextRequest) {
  return updateOperatorSession(request);
}

export const config = {
  matcher: ["/operator/:path*"],
};
