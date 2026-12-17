import { queryOptions, skipToken } from "@tanstack/react-query";
import { searchAvailableRoutes } from "@/src/lib/api/search";
import type { SearchRoutesRequest } from "@/src/lib/api/types";

// One cache entry per search, shared by the Home form, results and seat page.
export function routeSearchQuery(request: SearchRoutesRequest | null | undefined) {
  return queryOptions({
    queryKey: ["customer", "route-search", request],
    queryFn: request
      ? ({ signal }) => searchAvailableRoutes(request, signal)
      : skipToken,
  });
}
