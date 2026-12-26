import { showToast } from "@/src/features/operator/components/ui/toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getSupabaseBrowserClient } from "@/src/lib/supabase/browser";
import { registerOperatorSessionRecovery } from "./session";
import {
  catalogApi,
  faresApi,
  profileApi,
  stopsApi,
  subscriptionsApi,
  tripsApi,
  vehicleBookingsApi,
  vehiclesApi,
} from "./api";
import type {
  BookingListFilters,
  OperatorBooking,
  OperatorBookingListItem,
  OperatorProfile,
  OperatorVehicle,
} from "./types";
import { todayInIndia } from "@/src/lib/utils/format";

// The server has no browser session to renew.
if (typeof window !== "undefined") registerOperatorSessionRecovery();

export const operatorQueryKeys = {
  all: ["operator"] as const,
  dashboard: ["operator", "dashboard"] as const,
  profile: ["operator", "profile"] as const,
  vehicles: ["operator", "vehicles"] as const,
  layouts: ["operator", "vehicle-layouts"] as const,
  subscriptionPlans: ["operator", "subscription-plans"] as const,
  subscriptions: ["operator", "subscriptions"] as const,
  subscriptionPayment: (id: string) => ["operator", "subscription-payment", id] as const,
  trips: ["operator", "trips"] as const,
  bookings: (query: OperatorBookingsQuery) => ["operator", "bookings", query] as const,
  trip: (tripId: string) => ["operator", "trip", tripId] as const,
};

export type OperatorProfileWithEmail = OperatorProfile & { email: string | null };

/** Bookings list filters. `vehicleId` null means every vehicle. */
export type OperatorBookingsQuery = BookingListFilters & { vehicleId?: string | null };

async function getOperatorSession(signal?: AbortSignal) {
  if (signal?.aborted) throw signal.reason;
  const { data, error } = await getSupabaseBrowserClient().auth.getSession();
  if (error) throw error;
  if (!data.session?.access_token) {
    throw new Error("Your session has ended. Sign in again to continue.");
  }
  return data.session;
}

export async function getOperatorAccessToken(signal?: AbortSignal) {
  return (await getOperatorSession(signal)).access_token;
}

async function loadOperatorProfile(
  token: string,
  email: string | null,
  signal?: AbortSignal,
): Promise<OperatorProfileWithEmail> {
  const { operator } = await profileApi.get({ token, signal });
  return { ...operator, email };
}

export async function fetchOperatorProfile(signal?: AbortSignal) {
  const session = await getOperatorSession(signal);
  return loadOperatorProfile(session.access_token, session.user.email ?? null, signal);
}

/** Runs an operator write, confirms it, then refreshes every cached operator read. */
export function useOperatorMutation<TVariables, TResult = unknown>(
  request: (token: string, variables: TVariables) => Promise<TResult>,
  successMessage?: string | ((variables: TVariables) => string),
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (variables: TVariables) => request(await getOperatorAccessToken(), variables),
    onSuccess: (_result, variables) => {
      if (successMessage)
        showToast(
          typeof successMessage === "function" ? successMessage(variables) : successMessage,
        );
      return queryClient.invalidateQueries({ queryKey: operatorQueryKeys.all });
    },
  });
}

async function listVehicles(token: string, signal?: AbortSignal) {
  return (await vehiclesApi.list({ token, signal })).vehicles;
}

export async function fetchVehicleLayouts(signal?: AbortSignal) {
  return catalogApi.vehicleLayouts({ token: await getOperatorAccessToken(signal), signal });
}

export async function fetchSubscriptionPlans(signal?: AbortSignal) {
  return (await subscriptionsApi.plans({ token: await getOperatorAccessToken(signal), signal }))
    .plans;
}

export async function fetchSubscriptions(signal?: AbortSignal) {
  return (await subscriptionsApi.list({ token: await getOperatorAccessToken(signal), signal }))
    .subscriptions;
}

export async function fetchSubscriptionPayment(subscriptionId: string, signal?: AbortSignal) {
  return subscriptionsApi.payment(
    { token: await getOperatorAccessToken(signal), signal },
    subscriptionId,
  );
}

export async function fetchOperatorVehicles(signal?: AbortSignal) {
  return listVehicles(await getOperatorAccessToken(signal), signal);
}

export async function fetchOperatorDashboard(signal?: AbortSignal) {
  const session = await getOperatorSession(signal);
  const token = session.access_token;
  const profilePromise = loadOperatorProfile(token, session.user.email ?? null, signal)
    .then((profile) => ({ profile, profileError: null }))
    .catch((error) => {
      if (signal?.aborted) throw error;
      return {
        profile: null,
        profileError: error instanceof Error ? error.message : "Operator profile is unavailable.",
      };
    });
  const [vehicles, profileData] = await Promise.all([listVehicles(token, signal), profilePromise]);
  let counts: { pendingPayments: number; todayBookings: number } | null = null;
  let bookingError: string | null = null;

  try {
    counts = await countDashboardBookings(token, vehicles, signal);
  } catch (error) {
    if (signal?.aborted) throw error;
    bookingError = error instanceof Error ? error.message : "Bookings are unavailable.";
  }

  return {
    vehicles,
    profile: profileData.profile,
    profileError: profileData.profileError,
    pendingPayments: counts?.pendingPayments ?? null,
    todayBookings: counts?.todayBookings ?? null,
    bookingError,
  };
}

/** Counts from the bookings endpoint: one page of size 1 per vehicle reads the total. */
async function countDashboardBookings(
  token: string,
  vehicles: OperatorVehicle[],
  signal?: AbortSignal,
) {
  const today = todayInIndia();
  const totals = await Promise.all(
    vehicles.map(async (vehicle) => {
      const [review, todays] = await Promise.all([
        vehicleBookingsApi.list({ token, signal }, vehicle.id, {
          offset: 0,
          limit: 1,
          state: "review",
        }),
        vehicleBookingsApi.list({ token, signal }, vehicle.id, {
          offset: 0,
          limit: 1,
          from: today,
          to: today,
        }),
      ]);
      return { pending: review.total, today: todays.total };
    }),
  );
  return {
    pendingPayments: totals.reduce((sum, total) => sum + total.pending, 0),
    todayBookings: totals.reduce((sum, total) => sum + total.today, 0),
  };
}

export async function fetchOperatorBookings(
  { vehicleId = null, ...filters }: OperatorBookingsQuery,
  signal?: AbortSignal,
): Promise<OperatorBookingListItem[]> {
  const token = await getOperatorAccessToken(signal);
  const vehicles = await listVehicles(token, signal);
  const scoped = vehicleId ? vehicles.filter((vehicle) => vehicle.id === vehicleId) : vehicles;
  const bookings = await loadOperatorBookings(token, scoped, filters, signal);
  return withVehicleDetails(bookings, vehicles);
}

function withVehicleDetails(
  bookings: OperatorBooking[],
  vehicles: OperatorVehicle[],
): OperatorBookingListItem[] {
  const vehicleById = new Map(vehicles.map((vehicle) => [vehicle.id, vehicle]));
  return bookings
    .flatMap((booking) => {
      const vehicle = vehicleById.get(booking.trip.vehicle_id);
      return vehicle
        ? [{ ...booking, vehicle: { id: vehicle.id, plate_no: vehicle.plate_no } }]
        : [];
    })
    .sort((left, right) => right.created_at.localeCompare(left.created_at));
}

export const reviewBookingPayment = vehicleBookingsApi.reviewPayment;

async function loadOperatorBookings(
  token: string,
  vehicles: OperatorVehicle[],
  filters: BookingListFilters,
  signal?: AbortSignal,
): Promise<OperatorBooking[]> {
  const perVehicle = await Promise.all(
    vehicles.map(async (vehicle) => {
      const bookings: OperatorBooking[] = [];
      let offset = 0;
      while (true) {
        const page = await vehicleBookingsApi.list({ token, signal }, vehicle.id, {
          ...filters,
          offset,
        });
        bookings.push(...page.bookings);
        offset += page.pagination.limit;
        if (!page.bookings.length || bookings.length >= page.total) return bookings;
      }
    }),
  );
  return perVehicle.flat();
}

export async function fetchOperatorTrips(vehicles: OperatorVehicle[], signal?: AbortSignal) {
  const token = await getOperatorAccessToken(signal);
  const tripGroups = await Promise.all(
    vehicles.map((vehicle) => tripsApi.list({ token, signal }, vehicle.id)),
  );
  return {
    vehicles,
    trips: tripGroups.flatMap((group) => group.trips),
  };
}

export async function fetchOperatorTripDetails(tripId: string, signal?: AbortSignal) {
  const token = await getOperatorAccessToken(signal);
  const vehicles = await listVehicles(token, signal);
  const tripGroups = await Promise.all(
    vehicles.map(async (vehicle) => ({
      vehicle,
      ...(await tripsApi.list({ token, signal }, vehicle.id)),
    })),
  );
  const match = tripGroups
    .flatMap(({ vehicle, trips }) => trips.map((trip) => ({ vehicle, trip })))
    .find(({ trip }) => trip.id === tripId);
  if (!match) throw new Error("Trip not found for your vehicles.");

  const trip = { vehicle_id: match.vehicle.id, trip_id: tripId };
  const [stopResult, fareData, locations] = await Promise.all([
    stopsApi.list({ token, signal }, trip),
    faresApi.list({ token, signal }, trip),
    catalogApi.locations({ token, signal }),
  ]);

  return {
    trip: match.trip,
    vehicle: match.vehicle,
    stops: stopResult.stops,
    fareData,
    locations,
  };
}
