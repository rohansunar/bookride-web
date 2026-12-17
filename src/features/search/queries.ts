import { queryOptions, skipToken } from "@tanstack/react-query";
import { searchAvailableRoutes } from "./api";
import type { SearchRequest } from "./schema";

// One cache entry per search, shared by the Home form, results and seat page.
export function routeSearchQuery(request: SearchRequest | null | undefined) {
  return queryOptions({
    queryKey: ["customer", "route-search", request],
    queryFn: request
      ? ({ signal }) => searchAvailableRoutes(request, signal)
      : skipToken,
  });
}
