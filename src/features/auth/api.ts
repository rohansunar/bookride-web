import { apiRequest } from "@/src/lib/api/client";
import { ENDPOINTS } from "@/src/lib/api/endpoints";

/** Links a newly signed-in Google account to its operator membership. */
export function provisionOperator(token: string) {
  return apiRequest(ENDPOINTS.provisionOperator, {
    method: "POST",
    body: {},
    token,
  });
}
