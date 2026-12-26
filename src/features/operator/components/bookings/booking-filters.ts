import type { BookingListState } from "@/src/features/operator/types";
import type { OperatorBookingsQuery } from "@/src/features/operator/queries";

/** What the filter bar shows. Empty strings mean "not set". */
export type BookingFilterValue = {
  vehicleId: string;
  from: string;
  to: string;
  state: "all" | BookingListState;
};

export const DEFAULT_BOOKING_FILTERS: BookingFilterValue = {
  vehicleId: "",
  from: "",
  to: "",
  state: "all",
};

/** The request for the chosen filters. "all" payment status sends no state, so all three show. */
export function toBookingsQuery(value: BookingFilterValue): OperatorBookingsQuery {
  return {
    vehicleId: value.vehicleId || null,
    from: value.from || null,
    to: value.to || null,
    state: value.state === "all" ? null : value.state,
  };
}

/** A travel-to date before the travel-from date matches nothing, so it is not sent. */
export function hasInvalidDateRange(value: BookingFilterValue): boolean {
  return Boolean(value.from && value.to && value.from > value.to);
}

export function hasActiveFilters(value: BookingFilterValue): boolean {
  return value.vehicleId !== "" || value.from !== "" || value.to !== "" || value.state !== "all";
}
