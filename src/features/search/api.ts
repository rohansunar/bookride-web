import { apiRequest, parseResponse } from "@/src/lib/api/client";
import { ENDPOINTS } from "@/src/lib/api/endpoints";
import { searchResponseSchema, type SearchRequest } from "./schema";

export async function searchAvailableRoutes(request: SearchRequest, signal?: AbortSignal) {
  const data = await apiRequest(ENDPOINTS.searchAvailableRoutes, {
    method: "POST",
    body: request,
    signal,
  });
  return parseResponse(searchResponseSchema, data).routes;
}
