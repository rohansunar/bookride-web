"use client";

import Icon from "@/src/features/operator/components/ui/Icon";
import RevealPanel from "@/src/features/operator/components/ui/RevealPanel";
import Link from "next/link";
import { Suspense, useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { tripsApi } from "@/src/features/operator/api";
import {
  fetchOperatorTrips,
  fetchSubscriptions,
  fetchOperatorVehicles,
  operatorQueryKeys,
  useOperatorMutation,
} from "@/src/features/operator/queries";
import { subscriptionState, tripsLockReason } from "@/src/features/operator/subscription";
import type { OperatorTrip } from "@/src/features/operator/types";
import TripCard from "@/src/features/operator/components/trips/TripCard";
import TripFormCard from "@/src/features/operator/components/trips/TripFormCard";
import {
  blankTrip,
  fromTrip,
  type TripForm,
} from "@/src/features/operator/components/trips/trip-form";
import ErrorCard from "@/src/features/operator/components/ui/ErrorCard";
import PageHeader from "@/src/features/operator/components/ui/PageHeader";
import RetryButton from "@/src/features/operator/components/ui/RetryButton";

export default function TripsView() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-7 sm:py-9">
          <TripsSkeleton />
        </main>
      }
    >
      <OperatorTrips />
    </Suspense>
  );
}

function TripsSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-line bg-white p-6">
      <div className="h-5 w-44 rounded bg-field" />
      <div className="mt-5 h-20 rounded-xl bg-field" />
    </div>
  );
}

function OperatorTrips() {
  const vehicleId = useSearchParams().get("vehicle_id");
  const vehiclesQuery = useQuery({
    queryKey: operatorQueryKeys.vehicles,
    queryFn: ({ signal }) => fetchOperatorVehicles(signal),
  });
  const vehicles = vehiclesQuery.data ?? [];
  const tripsQuery = useQuery({
    queryKey: [...operatorQueryKeys.trips, vehicles.map((vehicle) => vehicle.id)],
    queryFn: ({ signal }) => fetchOperatorTrips(vehicles, signal),
    enabled: vehiclesQuery.isSuccess,
  });
  const allTrips = tripsQuery.data?.trips ?? [];
  const selectedVehicle = vehicles.find((vehicle) => vehicle.id === vehicleId);
  const trips = vehicleId ? allTrips.filter((trip) => trip.vehicle_id === vehicleId) : allTrips;
  const formVehicles = vehicleId ? (selectedVehicle ? [selectedVehicle] : []) : vehicles;
  const [form, setForm] = useState<TripForm | null>(null);
  const [formRequest, setFormRequest] = useState(0);
  const openForm = (next: TripForm) => {
    setForm(next);
    setFormRequest((count) => count + 1);
  };
  const subscriptionsQuery = useQuery({
    queryKey: operatorQueryKeys.subscriptions,
    queryFn: ({ signal }) => fetchSubscriptions(signal),
  });
  const lockReason = (id: string) =>
    tripsLockReason(
      subscriptionState((subscriptionsQuery.data ?? []).filter((item) => item.vehicle_id === id)),
      subscriptionsQuery.isPending ? "loading" : subscriptionsQuery.isError ? "failed" : "ready",
    );

  const saveTrip = useOperatorMutation(
    (token, values: TripForm) => {
      const fields = { operating_days: values.operating_days, time_zone: values.time_zone };
      return values.id
        ? tripsApi.update(token, values.id, fields)
        : tripsApi.create(token, { ...fields, vehicle_id: values.vehicle_id });
    },
    ({ id }) => (id ? "Schedule saved" : "Trip created"),
  );
  const removeTrip = useOperatorMutation(
    (token, tripId: string) => tripsApi.remove(token, tripId),
    "Trip deleted",
  );
  const error = saveTrip.error ?? removeTrip.error ?? tripsQuery.error ?? vehiclesQuery.error;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form) return;
    removeTrip.reset();
    saveTrip.mutate(form, { onSuccess: () => setForm(null) });
  };

  const remove = (trip: OperatorTrip) => {
    if (!window.confirm("Remove this trip? A trip with bookings cannot be deleted.")) return;
    saveTrip.reset();
    removeTrip.mutate(trip.id);
  };

  const vehicleFor = (vehicleId: string) => vehicles.find((vehicle) => vehicle.id === vehicleId);
  const retry = () => {
    if (vehiclesQuery.isError) void vehiclesQuery.refetch();
    if (tripsQuery.isError) void tripsQuery.refetch();
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-7 sm:py-9">
      {vehicleId && (
        <Link
          href="/operator/vehicles"
          className="mb-5 inline-flex text-sm font-semibold text-brand hover:underline"
        >
          ← Back to vehicles
        </Link>
      )}
      <PageHeader
        eyebrow="Schedules"
        title={
          selectedVehicle ? `${selectedVehicle.plate_no} · Stops & fares` : "Trips, stops & fares"
        }
        description={
          vehicleId
            ? "Stops and fares belong to a trip. Choose a trip, or create one first."
            : "Create a trip schedule, then add its stops and seat fares."
        }
        action={
          <button
            disabled={!formVehicles.length}
            onClick={() => openForm(blankTrip(formVehicles[0]?.id))}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-cta disabled:opacity-50"
          >
            <Icon name="plus" />
            Create trip
          </button>
        }
      />
      {error && (
        <div className="mb-4">
          <ErrorCard message={error.message} />
          {(vehiclesQuery.isError || tripsQuery.isError) && <RetryButton onClick={retry} />}
        </div>
      )}
      {vehicleId && vehiclesQuery.isSuccess && vehicles.length > 0 && !selectedVehicle && (
        <div className="mb-4">
          <ErrorCard message="Vehicle not found for your account." />
        </div>
      )}
      {form && (
        <RevealPanel request={formRequest}>
          <TripFormCard
            form={form}
            setForm={setForm}
            vehicles={formVehicles}
            saving={saveTrip.isPending}
            onSubmit={submit}
            onClose={() => setForm(null)}
          />
        </RevealPanel>
      )}
      {(vehiclesQuery.isPending || (vehiclesQuery.isSuccess && tripsQuery.isPending)) && (
        <TripsSkeleton />
      )}
      {vehiclesQuery.isSuccess && vehicles.length === 0 && (
        <div className="rounded-2xl border border-dashed border-line bg-white px-5 py-14 text-center">
          <h2 className="font-bold text-ink">Add a vehicle first</h2>
          <p className="mt-1 text-sm text-muted">
            Trips are always linked to one of your vehicles.
          </p>
          <Link
            href="/operator/vehicles"
            className="mt-5 inline-flex rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white"
          >
            Go to vehicles
          </Link>
        </div>
      )}
      {tripsQuery.data && formVehicles.length > 0 && trips.length === 0 && (
        <div className="rounded-2xl border border-dashed border-line bg-white px-5 py-14 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-brand-soft text-xl text-brand">
            <Icon name="route" className="size-6" />
          </span>
          <h2 className="mt-4 font-bold text-ink">No trips set up</h2>
          <p className="mt-1 text-sm text-muted">
            Create a schedule to start adding stops and fares.
          </p>
          <button
            onClick={() => openForm(blankTrip(formVehicles[0]?.id))}
            className="mt-5 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white"
          >
            Create your first trip
          </button>
        </div>
      )}
      {trips.length > 0 && (
        <div className="space-y-3">
          {trips.map((trip) => (
            <TripCard
              key={trip.id}
              trip={trip}
              vehicle={vehicleFor(trip.vehicle_id)}
              removing={removeTrip.isPending}
              onEdit={() => openForm(fromTrip(trip))}
              onRemove={() => remove(trip)}
              manageLockReason={lockReason(trip.vehicle_id)}
            />
          ))}
        </div>
      )}
    </main>
  );
}
