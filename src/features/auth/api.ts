import { apiRequest } from "@/src/lib/api/client";
import { REST_BASE_URL } from "@/src/lib/api/config";

/** Links a newly signed-in Google account to its operator membership. */
export function provisionOperator(token: string) {
  return apiRequest("rpc/provision_current_user_operator", {
    method: "POST",
    body: {},
    token,
    baseUrl: REST_BASE_URL,
  });
}
