"use client";

import Icon from "@/src/features/operator/components/ui/Icon";
import RevealPanel from "@/src/features/operator/components/ui/RevealPanel";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { vehiclesApi } from "@/src/features/operator/api";
import {
  fetchOperatorVehicles,
  fetchSubscriptionPlans,
  fetchSubscriptions,
  fetchVehicleLayouts,
  operatorQueryKeys,
  useOperatorMutation,
} from "@/src/features/operator/queries";
import { subscriptionState } from "@/src/features/operator/subscription";
import VehicleForm from "@/src/features/operator/components/vehicles/VehicleForm";
import VehicleRow from "@/src/features/operator/components/vehicles/VehicleRow";
import VehicleSubscriptionFlow from "@/src/features/operator/components/vehicles/VehicleSubscriptionFlow";
import type {
  OperatorSubscription,
  OperatorVehicle,
  VehicleFields,
} from "@/src/features/operator/types";
import ErrorCard from "@/src/features/operator/components/ui/ErrorCard";
import PageHeader from "@/src/features/operator/components/ui/PageHeader";
import RetryButton from "@/src/features/operator/components/ui/RetryButton";

const BLANK_VEHICLE: OperatorVehicle = {
  id: "",
  operator_id: "",
  plate_no: "",
  status: "draft",
  seat_count: 0,
  vehicle_layout_id: "",
};

export default function VehiclesView() {
  const vehiclesQuery = useQuery({
    queryKey: operatorQueryKeys.vehicles,
    queryFn: ({ signal }) => fetchOperatorVehicles(signal),
  });
  const layoutsQuery = useQuery({
    queryKey: operatorQueryKeys.layouts,
    queryFn: ({ signal }) => fetchVehicleLayouts(signal),
  });
  // Subscriptions are secondary: a failure here must not hide the vehicle list.
  const subscriptionsQuery = useQuery({
    queryKey: operatorQueryKeys.subscriptions,
    queryFn: ({ signal }) => fetchSubscriptions(signal),
  });
  const vehicles = vehiclesQuery.data ?? [];
  const plansQuery = useQuery({
    queryKey: operatorQueryKeys.subscriptionPlans,
    queryFn: ({ signal }) => fetchSubscriptionPlans(signal),
  });
  const subscriptions = subscriptionsQuery.data ?? [];
  const [subscribing, setSubscribing] = useState<{
    vehicle: Pick<OperatorVehicle, "id" | "plate_no">;
    resume: OperatorSubscription | null;
    currentMonths: number;
  } | null>(null);
  const subscriptionsLookup = subscriptionsQuery.isPending
    ? "loading"
    : subscriptionsQuery.isError
      ? "failed"
      : "ready";
  // Raised on every click so an already-open form scrolls back into view.
  const [formRequest, setFormRequest] = useState(0);
  const [planRequest, setPlanRequest] = useState(0);
  const stateOf = (vehicleId: string) =>
    subscriptionState(subscriptions.filter((item) => item.vehicle_id === vehicleId));
  const layouts = layoutsQuery.data ?? [];
  const [editing, setEditing] = useState<OperatorVehicle | null>(null);

  const openForm = (vehicle: OperatorVehicle) => {
    setEditing(vehicle);
    setFormRequest((count) => count + 1);
  };
  const openPlans = (next: NonNullable<typeof subscribing>) => {
    setSubscribing(next);
    setPlanRequest((count) => count + 1);
  };

  const saveVehicle = useOperatorMutation(
    (token, { id, body }: { id: string; body: VehicleFields }) =>
      id
        ? vehiclesApi.update(token, id, body)
        : vehiclesApi.create(token, { ...body, status: "draft" }),
    ({ id }) => (id ? "Vehicle updated" : "Vehicle added"),
  );
  const removeVehicle = useOperatorMutation(
    (token, vehicleId: string) => vehiclesApi.remove(token, vehicleId),
    "Vehicle removed",
  );
  const toggleBookings = useOperatorMutation(
    (token, { vehicleId, accepting }: { vehicleId: string; accepting: boolean }) =>
      vehiclesApi.setBookingStatus(token, vehicleId, accepting),
    ({ accepting }) => (accepting ? "Now taking bookings" : "Bookings turned off"),
  );
  const error =
    saveVehicle.error ?? removeVehicle.error ?? toggleBookings.error ?? vehiclesQuery.error;

  const save = (body: VehicleFields) => {
    const id = editing?.id ?? "";
    removeVehicle.reset();
    saveVehicle.mutate(
      { id, body },
      {
        onSuccess: ({ vehicle }) => {
          setEditing(null);
          // A new vehicle goes straight to choosing its subscription plan.
          if (!id) openPlans({ vehicle, resume: null, currentMonths: 0 });
        },
      },
    );
  };

  const remove = (vehicle: OperatorVehicle) => {
    if (!window.confirm(`Remove vehicle ${vehicle.plate_no}?`)) return;
    saveVehicle.reset();
    removeVehicle.mutate(vehicle.id);
  };

  const layoutName = (layoutId: string) =>
    layouts.find((layout) => layout.id === layoutId)?.name ?? "Vehicle layout";

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-7 sm:py-9">
      <PageHeader
        eyebrow="Fleet"
        title="Vehicles"
        description="Keep your registrations and seat capacity up to date."
        action={
          <button
            onClick={() => openForm(BLANK_VEHICLE)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-cta hover:bg-brand-dark"
          >
            <Icon name="plus" />
            Add vehicle
          </button>
        }
      />
      {error && (
        <div className="mb-4">
          <ErrorCard message={error.message} />
        </div>
      )}
      {layoutsQuery.error && (
        <div className="mb-4">
          <ErrorCard message={`Vehicle types could not be loaded: ${layoutsQuery.error.message}`} />
        </div>
      )}
      {subscribing && (
        <RevealPanel key={`subscribe-${subscribing.vehicle.id}`} request={planRequest}>
          <VehicleSubscriptionFlow
            vehicle={subscribing.vehicle}
            resume={subscribing.resume}
            currentMonths={subscribing.currentMonths}
            onClose={() => setSubscribing(null)}
          />
        </RevealPanel>
      )}
      {editing && (
        <RevealPanel key={`edit-${editing.id}`} request={formRequest}>
          <VehicleForm
            vehicle={editing}
            layouts={layouts}
            saving={saveVehicle.isPending}
            onSave={save}
            onClose={() => setEditing(null)}
          />
        </RevealPanel>
      )}
      {vehiclesQuery.isPending && (
        <div className="animate-pulse rounded-2xl border border-line bg-white p-6">
          <div className="h-5 w-40 rounded bg-field" />
          <div className="mt-5 h-16 rounded-xl bg-field" />
          <div className="mt-3 h-16 rounded-xl bg-field" />
        </div>
      )}
      {vehiclesQuery.isError && <RetryButton onClick={() => void vehiclesQuery.refetch()} />}
      {vehiclesQuery.data && vehicles.length === 0 && (
        <div className="rounded-2xl border border-dashed border-line bg-white px-5 py-14 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-brand-soft text-xl text-brand">
            <Icon name="vehicle" className="size-6" />
          </span>
          <h2 className="mt-4 font-bold text-ink">No vehicles added</h2>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted">
            Add a registration and seat layout so your team can set up trips.
          </p>
          <button
            onClick={() => openForm(BLANK_VEHICLE)}
            className="mt-5 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white"
          >
            Add your first vehicle
          </button>
        </div>
      )}
      {vehicles.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-route">
          <div className="hidden grid-cols-[1fr_1fr_150px_400px] gap-3 bg-surface px-5 py-3 text-xs font-bold uppercase tracking-wide text-muted md:grid">
            <span>Registration</span>
            <span>Vehicle type</span>
            <span>Status</span>
            <span className="text-right">Actions</span>
          </div>
          <div className="divide-y divide-line">
            {vehicles.map((vehicle) => (
              <VehicleRow
                key={vehicle.id}
                vehicle={vehicle}
                layoutName={layoutName(vehicle.vehicle_layout_id)}
                state={stateOf(vehicle.id)}
                plans={plansQuery.data ?? []}
                subscriptionsLookup={subscriptionsLookup}
                removing={removeVehicle.isPending}
                bookingBusy={toggleBookings.isPending}
                onToggleBookings={(accepting) => {
                  toggleBookings.reset();
                  toggleBookings.mutate({ vehicleId: vehicle.id, accepting });
                }}
                onSubscribe={(resume, currentMonths) =>
                  openPlans({ vehicle, resume, currentMonths })
                }
                onEdit={() => openForm(vehicle)}
                onRemove={() => remove(vehicle)}
              />
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
