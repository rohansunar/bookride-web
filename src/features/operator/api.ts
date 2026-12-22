import { apiRequest } from "@/src/lib/api/client";
import { REST_BASE_URL } from "@/src/lib/api/config";
import type { Location } from "@/src/features/locations/api";
import type {
  OperatorBooking,
  OperatorProfile,
  OperatorProfileInput,
  OperatorStop,
  OperatorTrip,
  OperatorVehicle,
  StopFields,
  TripFareData,
  TripFields,
  VehicleFields,
  VehicleLayout,
  FareKey,
  ReviewBookingPaymentInput,
} from "./types";

type Auth = { token: string; signal?: AbortSignal };

// These endpoints are typed but not schema-validated: the backend owns their shape.
const request = <T>(...args: Parameters<typeof apiRequest>) => apiRequest(...args) as Promise<T>;

export const vehiclesApi = {
  list: (auth: Auth) =>
    request<{ vehicles: OperatorVehicle[] }>("operator-vehicles", auth),
  create: (token: string, body: VehicleFields & { status: "draft" }) =>
    request("operator-vehicles", { token, method: "POST", body }),
  update: (token: string, vehicle_id: string, body: VehicleFields) =>
    request("operator-vehicles", { token, method: "PATCH", query: { vehicle_id }, body }),
  remove: (token: string, vehicle_id: string) =>
    request("operator-vehicles", { token, method: "DELETE", query: { vehicle_id } }),
};

export const tripsApi = {
  list: (auth: Auth, vehicle_id: string) =>
    request<{ trips: OperatorTrip[] }>("operator-trips", { ...auth, query: { vehicle_id } }),
  create: (token: string, body: TripFields & { vehicle_id: string }) =>
    request("operator-trips", { token, method: "POST", body }),
  update: (token: string, trip_id: string, body: TripFields) =>
    request("operator-trips", { token, method: "PATCH", query: { trip_id }, body }),
  remove: (token: string, trip_id: string) =>
    request("operator-trips", { token, method: "DELETE", query: { trip_id } }),
};

type TripRef = { vehicle_id: string; trip_id: string };

export const stopsApi = {
  list: (auth: Auth, trip: TripRef) =>
    request<{ stops: OperatorStop[] }>("operator-trip-stops", { ...auth, query: trip }),
  create: (token: string, trip: TripRef, fields: StopFields) =>
    request("operator-trip-stops", { token, method: "POST", body: { ...trip, ...fields } }),
  update: (token: string, trip: TripRef, stop_id: string, body: StopFields) =>
    request("operator-trip-stops", { token, method: "PATCH", query: { ...trip, stop_id }, body }),
  remove: (token: string, trip: TripRef, stop_id: string) =>
    request("operator-trip-stops", { token, method: "DELETE", query: { ...trip, stop_id } }),
};

export const faresApi = {
  list: (auth: Auth, trip: TripRef) =>
    request<TripFareData>("operator-trip-fares", { ...auth, query: trip }),
  create: (token: string, fare: FareKey, price: number) =>
    request("operator-trip-fares", { token, method: "POST", body: { ...fare, price } }),
  update: (token: string, fare: FareKey, price: number) =>
    request("operator-trip-fares", { token, method: "PATCH", query: fare, body: { price } }),
  remove: (token: string, fare: FareKey) =>
    request("operator-trip-fares", { token, method: "DELETE", query: fare }),
};

export const vehicleBookingsApi = {
  list: (auth: Auth, vehicle_id: string, offset: number) =>
    request<{
      bookings: OperatorBooking[];
      total: number;
      pagination: { limit: number; offset: number };
    }>("operator-vehicle-bookings", { ...auth, query: { vehicle_id, limit: 100, offset } }),
  reviewPayment: (token: string, { vehicleId, bookingId, decision }: ReviewBookingPaymentInput) =>
    request("operator-vehicle-bookings", {
      token,
      method: "PATCH",
      query: { vehicle_id: vehicleId, booking_id: bookingId },
      body: { payment_decision: decision },
    }),
};

export const profileApi = {
  get: (auth: Auth) =>
    request<{ operator: OperatorProfile }>("operator-profile", auth),
  update: (token: string, body: OperatorProfileInput) =>
    request<{ operator: OperatorProfile }>("operator-profile", {
      token,
      method: "POST",
      body,
    }),
};

// No Edge Function exposes these catalogs, so they are read from the Data API.
export const catalogApi = {
  locations: (auth: Auth) =>
    request<Location[]>("locations", {
      ...auth,
      baseUrl: REST_BASE_URL,
      query: { select: "id,name", order: "name" },
    }),
  vehicleLayouts: (auth: Auth) =>
    request<VehicleLayout[]>("vehicle_layouts", {
      ...auth,
      baseUrl: REST_BASE_URL,
      query: { select: "id,name,seat_count,seat_rows", order: "seat_count" },
    }),
};
