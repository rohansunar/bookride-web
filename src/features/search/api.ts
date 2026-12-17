import { apiRequest, parseResponse } from "@/src/lib/api/client";
import { searchResponseSchema, type SearchRequest } from "./schema";

export async function searchAvailableRoutes(request: SearchRequest, signal?: AbortSignal) {
  const data = await apiRequest("search-available-routes", {
    method: "POST",
    body: request,
    signal,
  });
  return parseResponse(searchResponseSchema, data).routes;
}
