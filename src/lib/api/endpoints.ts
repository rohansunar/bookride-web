import { FUNCTIONS_BASE_URL, REST_BASE_URL } from "./config";

/**
 * A backend endpoint: the base URL it lives under plus its path.
 * Every HTTP call in the app is made against one of the entries below.
 */
export interface Endpoint {
  readonly baseUrl: string;
  readonly path: string;
}

const edgeFunction = (path: string): Endpoint => ({ baseUrl: FUNCTIONS_BASE_URL, path });
const dataApi = (path: string): Endpoint => ({ baseUrl: REST_BASE_URL, path });

/**
 * Single source of truth for all backend endpoints.
 * To add, rename or re-point an endpoint, change it here only.
 */
export const ENDPOINTS = {
  // Customer: search and booking (Edge Functions)
  searchAvailableRoutes: edgeFunction("search-available-routes"),
  getLocations: edgeFunction("get-locations"),
  getVehicleSeats: edgeFunction("get-vehicle-seats"),
  bookingSummary: edgeFunction("booking-summary"),
  createBooking: edgeFunction("create-booking"),
  submitBookingPayment: edgeFunction("submit-booking-payment"),
  bookingPayment: edgeFunction("booking-payment"),
  findBooking: edgeFunction("find-booking"),

  // Operator: CRUD (Edge Functions)
  operatorProfile: edgeFunction("operator-profile"),
  operatorVehicles: edgeFunction("operator-vehicles"),
  operatorVehicleBookings: edgeFunction("operator-vehicle-bookings"),
  operatorVehicleSubscriptions: edgeFunction("operator-vehicle-subscriptions"),
  operatorTrips: edgeFunction("operator-trips"),
  operatorTripStops: edgeFunction("operator-trip-stops"),
  operatorTripFares: edgeFunction("operator-trip-fares"),

  // No Edge Function exists for these: Data API (REST) reads and RPC
  provisionOperator: dataApi("rpc/provision_current_user_operator"),
  catalogLocations: dataApi("locations"),
  catalogVehicleLayouts: dataApi("vehicle_layouts"),
} as const satisfies Record<string, Endpoint>;
