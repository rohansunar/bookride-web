import { queryOptions, skipToken } from "@tanstack/react-query";
import { findBooking } from "./api";

export function bookingLookupQuery(reference: string | null) {
  return queryOptions({
    queryKey: ["customer", "find-booking", reference],
    queryFn: reference
      ? ({ signal }) => findBooking(reference, signal)
      : skipToken,
    retry: false,
    staleTime: 0,
    gcTime: 0,
  });
}
