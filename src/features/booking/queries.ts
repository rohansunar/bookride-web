import { queryOptions, skipToken } from "@tanstack/react-query";
import type { RouteResult } from "@/src/features/search/schema";
import { getVehicleSeats } from "./api";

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
