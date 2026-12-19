import { queryOptions } from "@tanstack/react-query";
import { fetchLocations } from "./api";

// Shared by the customer search form and any other screen that needs the catalog.
export const locationsQuery = () =>
  queryOptions({
    queryKey: ["locations"],
    queryFn: ({ signal }) => fetchLocations({ signal }),
    staleTime: 5 * 60 * 1000,
  });
