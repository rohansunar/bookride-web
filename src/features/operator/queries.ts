import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getSupabaseBrowserClient } from "@/src/lib/supabase/browser";
import { getLocations, getVehicleLayouts, operatorRequest } from "./api";
import type {
  OperatorBooking,
  OperatorBookingListItem,
  OperatorStop,
  OperatorTrip,
  OperatorVehicle,
  ReviewBookingPaymentInput,
  TripFareData,
  VehicleLayout,
} from "./types";

export const operatorQueryKeys = {
  all: ["operator"] as const,
  dashboard: ["operator", "dashboard"] as const,
  vehicles: ["operator", "vehicles"] as const,
  layouts: ["operator", "vehicle-layouts"] as const,
  trips: ["operator", "trips"] as const,
  bookings: ["operator", "bookings"] as const,
  trip: (tripId: string) => ["operator", "trip", tripId] as const,
};

export async function getOperatorAccessToken(signal?: AbortSignal) {
  if (signal?.aborted) throw signal.reason;
  const { data, error } = await getSupabaseBrowserClient().auth.getSession();
  if (error) throw error;
  const token = data.session?.access_token;
  if (!token) throw new Error("Your session has ended. Sign in again to continue.");
  return token;
}

/** Runs an operator write, then refreshes every cached operator read. */
export function useOperatorMutation<TVariables>(
  request: (token: string, variables: TVariables) => Promise<unknown>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (variables: TVariables) =>
      request(await getOperatorAccessToken(), variables),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: operatorQueryKeys.all }),
  });
}

export async function fetchOperatorVehicles(signal?: AbortSignal) {
  const token = await getOperatorAccessToken(signal);
  const result = await operatorRequest<{ vehicles: OperatorVehicle[] }>(
    "operator-vehicles",
    token,
    { signal },
  );
  return result.vehicles;
}

export async function fetchVehicleLayouts(signal?: AbortSignal): Promise<VehicleLayout[]> {
  return getVehicleLayouts(signal);
}

export async function fetchOperatorDashboard(signal?: AbortSignal) {
  const token = await getOperatorAccessToken(signal);
  const { vehicles } = await operatorRequest<{ vehicles: OperatorVehicle[] }>(
    "operator-vehicles",
    token,
    { signal },
  );
  const today = dateInIndia();
  let bookings: OperatorBooking[] = [];
  let bookingError: string | null = null;

  try {
    bookings = await loadOperatorBookings(token, vehicles, signal);
  } catch (error) {
    if (signal?.aborted) throw error;
    bookingError = error instanceof Error ? error.message : "Upcoming bookings are unavailable.";
  }

  return {
    vehicles,
    futureBookings: bookingError
      ? null
      : bookings.filter((booking) => booking.service_date >= today).length,
    pendingPayments: bookingError
      ? null
      : bookings.filter((booking) => booking.payment_status === "submitted").length,
    bookings: withVehicleDetails(bookings, vehicles),
    bookingError,
  };
}

export async function fetchOperatorBookings(signal?: AbortSignal): Promise<OperatorBookingListItem[]> {
  const token = await getOperatorAccessToken(signal);
  const { vehicles } = await operatorRequest<{ vehicles: OperatorVehicle[] }>(
    "operator-vehicles",
    token,
    { signal },
  );
  const bookings = await loadOperatorBookings(token, vehicles, signal);
  return withVehicleDetails(bookings, vehicles);
}

function withVehicleDetails(
  bookings: OperatorBooking[],
  vehicles: OperatorVehicle[],
): OperatorBookingListItem[] {
  const vehicleById = new Map(vehicles.map((vehicle) => [vehicle.id, vehicle]));
  return bookings.flatMap((booking) => {
    const vehicle = vehicleById.get(booking.trip.vehicle_id);
    return vehicle ? [{ ...booking, vehicle: { id: vehicle.id, plate_no: vehicle.plate_no } }] : [];
  }).sort((left, right) => right.created_at.localeCompare(left.created_at));
}

export async function reviewBookingPayment(
  token: string,
  input: ReviewBookingPaymentInput,
) {
  return operatorRequest<{ booking: { id: string; payment_status: "verified" | "rejected" } }>(
    "operator-vehicle-bookings",
    token,
    {
      method: "PATCH",
      query: { vehicle_id: input.vehicleId, booking_id: input.bookingId },
      body: { payment_decision: input.decision },
    },
  );
}

async function loadOperatorBookings(
  token: string,
  vehicles: OperatorVehicle[],
  signal?: AbortSignal,
): Promise<OperatorBooking[]> {
  const bookings: OperatorBooking[] = [];
  for (const vehicle of vehicles) {
    let offset = 0;
    let readCount = 0;
    while (true) {
      const page = await operatorRequest<{
        bookings: OperatorBooking[];
        total: number;
        pagination: { limit: number; offset: number };
      }>("operator-vehicle-bookings", token, {
        query: { vehicle_id: vehicle.id, limit: 100, offset },
        signal,
      });
      bookings.push(...page.bookings);
      readCount += page.bookings.length;
      offset += page.pagination.limit;
      if (!page.bookings.length || readCount >= page.total) break;
    }
  }
  return bookings;
}

export async function fetchOperatorTrips(
  vehicles: OperatorVehicle[],
  signal?: AbortSignal,
) {
  const token = await getOperatorAccessToken(signal);
  const tripGroups = await Promise.all(
    vehicles.map((vehicle) =>
      operatorRequest<{ trips: OperatorTrip[] }>("operator-trips", token, {
        query: { vehicle_id: vehicle.id },
        signal,
      }),
    ),
  );
  return {
    vehicles,
    trips: tripGroups.flatMap((group) => group.trips),
  };
}

export async function fetchOperatorTripDetails(
  tripId: string,
  signal?: AbortSignal,
) {
  const token = await getOperatorAccessToken(signal);
  const { vehicles } = await operatorRequest<{ vehicles: OperatorVehicle[] }>(
    "operator-vehicles",
    token,
    { signal },
  );
  const tripGroups = await Promise.all(
    vehicles.map(async (vehicle) => ({
      vehicle,
      ...(await operatorRequest<{ trips: OperatorTrip[] }>("operator-trips", token, {
        query: { vehicle_id: vehicle.id },
        signal,
      })),
    })),
  );
  const match = tripGroups
    .flatMap(({ vehicle, trips }) => trips.map((trip) => ({ vehicle, trip })))
    .find(({ trip }) => trip.id === tripId);
  if (!match) throw new Error("Trip not found for your vehicles.");

  const [stopResult, fareData, locations] = await Promise.all([
    operatorRequest<{ stops: OperatorStop[] }>("operator-trip-stops", token, {
      query: { vehicle_id: match.vehicle.id, trip_id: tripId },
      signal,
    }),
    operatorRequest<TripFareData>("operator-trip-fares", token, {
      query: { vehicle_id: match.vehicle.id, trip_id: tripId },
      signal,
    }),
    getLocations(signal),
  ]);

  return {
    trip: match.trip,
    vehicle: match.vehicle,
    stops: stopResult.stops,
    fareData,
    locations,
  };
}

function dateInIndia() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const get = (key: string) => parts.find((part) => part.type === key)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}
