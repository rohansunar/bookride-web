import { queryOptions, skipToken } from "@tanstack/react-query";
import type { RouteResult } from "@/src/features/search/schema";
import { getBookingPayment, getBookingSummary, getVehicleSeats } from "./api";
import type { CreateBookingRequest } from "./schema";

export function seatLayoutQuery(route: RouteResult | null) {
  const params = route && {
    vehicle_id: route.vehicle_id,
    trip_id: route.trip_id,
    from_stop_order: route.from_stop_order,
    to_stop_order: route.to_stop_order,
    travel_date: route.travel_date,
  };
  return queryOptions({
    queryKey: ["customer", "ride-seats", params],
    queryFn: params ? ({ signal }) => getVehicleSeats(params, signal) : skipToken,
  });
}

export function bookingSummaryQuery(request: CreateBookingRequest) {
  return queryOptions({
    queryKey: ["customer", "booking-summary", request],
    queryFn: ({ signal }) => getBookingSummary(request, signal),
    // A rejection such as "seat already booked" is a final answer, not a glitch.
    retry: false,
    // Always current, and dropped on leaving the page: it holds the customer's details.
    staleTime: 0,
    gcTime: 0,
  });
}

export function bookingPaymentQuery(bookingId: string) {
  return queryOptions({
    queryKey: ["customer", "booking-payment", bookingId],
    queryFn: ({ signal }) => getBookingPayment(bookingId, signal),
    // A hold that has expired is a final answer, not a glitch.
    retry: false,
    // The amount and QR code are fixed for the life of the hold.
    staleTime: Infinity,
    gcTime: 0,
  });
}
