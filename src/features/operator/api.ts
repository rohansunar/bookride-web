import { apiRequest, parseResponse } from "@/src/lib/api/client";
import { z } from "zod";
import { vehicleLayoutSchema, withSeatPositions } from "@/src/features/seat-map/schema";
import { ENDPOINTS } from "@/src/lib/api/endpoints";
import type { Location } from "@/src/features/locations/api";
import type {
  BookingListFilters,
  OperatorBooking,
  OperatorProfile,
  OperatorProfileInput,
  OperatorStop,
  OperatorTrip,
  OperatorSubscription,
  OperatorVehicle,
  StopFields,
  SubscriptionPayment,
  SubscriptionPlan,
  TripFareData,
  TripFields,
  VehicleFields,
  FareKey,
  ReviewBookingPaymentInput,
} from "./types";

type Auth = { token: string; signal?: AbortSignal };

/** Drops unset filters so they are not sent as query parameters. */
const definedQuery = (filters: Record<string, string | null | undefined>): Record<string, string> =>
  Object.fromEntries(
    Object.entries(filters).filter((entry): entry is [string, string] => Boolean(entry[1])),
  );

// These endpoints are typed but not schema-validated: the backend owns their shape.
const request = <T>(...args: Parameters<typeof apiRequest>) => apiRequest(...args) as Promise<T>;

export const vehiclesApi = {
  list: (auth: Auth) => request<{ vehicles: OperatorVehicle[] }>(ENDPOINTS.operatorVehicles, auth),
  create: (token: string, body: VehicleFields & { status: "draft" }) =>
    request<{ vehicle: OperatorVehicle }>(ENDPOINTS.operatorVehicles, {
      token,
      method: "POST",
      body,
    }),
  update: (token: string, vehicle_id: string, body: VehicleFields) =>
    request<{ vehicle: OperatorVehicle }>(ENDPOINTS.operatorVehicles, {
      token,
      method: "PATCH",
      query: { vehicle_id },
      body,
    }),
  remove: (token: string, vehicle_id: string) =>
    request(ENDPOINTS.operatorVehicles, { token, method: "DELETE", query: { vehicle_id } }),
  setBookingStatus: (token: string, vehicle_id: string, accepting_bookings: boolean) =>
    request<{ vehicle: OperatorVehicle }>(ENDPOINTS.operatorVehicles, {
      token,
      method: "PATCH",
      query: { vehicle_id, resource: "bookings" },
      body: { accepting_bookings },
    }),
};

export const tripsApi = {
  list: (auth: Auth, vehicle_id: string) =>
    request<{ trips: OperatorTrip[] }>(ENDPOINTS.operatorTrips, { ...auth, query: { vehicle_id } }),
  create: (token: string, body: TripFields & { vehicle_id: string }) =>
    request(ENDPOINTS.operatorTrips, { token, method: "POST", body }),
  update: (token: string, trip_id: string, body: TripFields) =>
    request(ENDPOINTS.operatorTrips, { token, method: "PATCH", query: { trip_id }, body }),
  remove: (token: string, trip_id: string) =>
    request(ENDPOINTS.operatorTrips, { token, method: "DELETE", query: { trip_id } }),
};

type TripRef = { vehicle_id: string; trip_id: string };

export const stopsApi = {
  list: (auth: Auth, trip: TripRef) =>
    request<{ stops: OperatorStop[] }>(ENDPOINTS.operatorTripStops, { ...auth, query: trip }),
  create: (token: string, trip: TripRef, fields: StopFields) =>
    request(ENDPOINTS.operatorTripStops, { token, method: "POST", body: { ...trip, ...fields } }),
  update: (token: string, trip: TripRef, stop_id: string, body: StopFields) =>
    request(ENDPOINTS.operatorTripStops, {
      token,
      method: "PATCH",
      query: { ...trip, stop_id },
      body,
    }),
  setPoints: (token: string, trip: TripRef, stop_id: string, point_ids: string[]) =>
    request(ENDPOINTS.operatorTripStops, {
      token,
      method: "PUT",
      query: { ...trip, stop_id },
      body: { point_ids },
    }),
  remove: (token: string, trip: TripRef, stop_id: string) =>
    request(ENDPOINTS.operatorTripStops, { token, method: "DELETE", query: { ...trip, stop_id } }),
};

export const faresApi = {
  list: async (auth: Auth, trip: TripRef) => {
    const data = await request<TripFareData>(ENDPOINTS.operatorTripFares, { ...auth, query: trip });
    const { layout } = data;
    return layout
      ? { ...data, layout: { ...layout, seat_map: withSeatPositions(layout.seat_map) } }
      : data;
  },
  create: (token: string, fare: FareKey, price: number) =>
    request(ENDPOINTS.operatorTripFares, { token, method: "POST", body: { ...fare, price } }),
  update: (token: string, fare: FareKey, price: number) =>
    request(ENDPOINTS.operatorTripFares, { token, method: "PATCH", query: fare, body: { price } }),
  remove: (token: string, fare: FareKey) =>
    request(ENDPOINTS.operatorTripFares, { token, method: "DELETE", query: fare }),
};

export const vehicleBookingsApi = {
  /** One page of a vehicle's bookings. `total` counts every page, not just this one. */
  list: (
    auth: Auth,
    vehicle_id: string,
    { offset, limit = 100, ...filters }: BookingListFilters & { offset: number; limit?: number },
  ) =>
    request<{
      bookings: OperatorBooking[];
      total: number;
      pagination: { limit: number; offset: number };
    }>(ENDPOINTS.operatorVehicleBookings, {
      ...auth,
      query: { vehicle_id, limit, offset, ...definedQuery(filters) },
    }),
  reviewPayment: (
    token: string,
    { vehicleId, bookingId, decision, rejectionReason }: ReviewBookingPaymentInput,
  ) =>
    request(ENDPOINTS.operatorVehicleBookings, {
      token,
      method: "PATCH",
      query: { vehicle_id: vehicleId, booking_id: bookingId },
      body: {
        payment_decision: decision,
        ...(decision === "reject" && rejectionReason ? { rejection_reason: rejectionReason } : {}),
      },
    }),
};

// A vehicle is paid for in steps: choose a plan, pay by UPI, then submit the UTR.
export const subscriptionsApi = {
  plans: (auth: Auth) =>
    request<{ plans: SubscriptionPlan[] }>(ENDPOINTS.operatorVehicleSubscriptions, {
      ...auth,
      query: { resource: "plans" },
    }),
  list: (auth: Auth) =>
    request<{ subscriptions: OperatorSubscription[] }>(
      ENDPOINTS.operatorVehicleSubscriptions,
      auth,
    ),
  subscribe: (token: string, body: { vehicle_id: string; plan_id: string }) =>
    request<{ subscription: OperatorSubscription }>(ENDPOINTS.operatorVehicleSubscriptions, {
      token,
      method: "POST",
      body,
    }),
  payment: (auth: Auth, subscription_id: string) =>
    request<SubscriptionPayment>(ENDPOINTS.operatorVehicleSubscriptions, {
      ...auth,
      query: { resource: "payment", subscription_id },
    }),
  submitPayment: (token: string, subscription_id: string, upi_transaction_id: string) =>
    request<{ subscription: OperatorSubscription }>(ENDPOINTS.operatorVehicleSubscriptions, {
      token,
      method: "PATCH",
      query: { subscription_id },
      body: { upi_transaction_id },
    }),
};

export const profileApi = {
  get: (auth: Auth) => request<{ operator: OperatorProfile }>(ENDPOINTS.operatorProfile, auth),
  update: (token: string, body: OperatorProfileInput) =>
    request<{ operator: OperatorProfile }>(ENDPOINTS.operatorProfile, {
      token,
      method: "POST",
      body,
    }),
};

// No Edge Function exposes these catalogs, so they are read from the Data API.
export const catalogApi = {
  locations: (auth: Auth) =>
    request<Location[]>(ENDPOINTS.catalogLocations, {
      ...auth,
      query: { select: "id,name", order: "name" },
    }),
  vehicleLayouts: async (auth: Auth) => {
    const rows = await request<unknown[]>(ENDPOINTS.catalogVehicleLayouts, {
      ...auth,
      query: { select: "id,name,seat_count,seat_map", order: "seat_count" },
    });
    return parseResponse(z.array(vehicleLayoutSchema), rows);
  },
};
