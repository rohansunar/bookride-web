"use client";

import Icon from "@/src/features/operator/components/ui/Icon";
import RevealPanel from "@/src/features/operator/components/ui/RevealPanel";
import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { faresApi, stopsApi } from "@/src/features/operator/api";
import {
  fetchOperatorTripDetails,
  operatorQueryKeys,
  useOperatorMutation,
} from "@/src/features/operator/queries";
import type {
  FareKey,
  OperatorStop,
  StopFields,
  TripFareRoute,
} from "@/src/features/operator/types";
import SeatFareSection from "@/src/features/operator/components/trips/SeatFareSection";
import StopForm from "@/src/features/operator/components/trips/StopForm";
import StopList from "@/src/features/operator/components/trips/StopList";
import { fareDraftKey, parseFare } from "@/src/features/operator/components/trips/fare-input";
import {
  blankStop,
  stopToForm,
  type StopFormState,
} from "@/src/features/operator/components/trips/stop-form";
import ErrorCard from "@/src/features/operator/components/ui/ErrorCard";
import PageHeader from "@/src/features/operator/components/ui/PageHeader";
import RetryButton from "@/src/features/operator/components/ui/RetryButton";

export default function TripDetailsView() {
  return (
    <Suspense fallback={<TripDetailsSkeleton />}>
      <TripDetails />
    </Suspense>
  );
}

function TripDetailsSkeleton() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-7">
      <div className="animate-pulse rounded-2xl border border-line bg-white p-6">
        <div className="h-5 w-40 rounded bg-field" />
        <div className="mt-5 h-32 rounded-xl bg-field" />
      </div>
    </main>
  );
}

function TripDetails() {
  const params = useParams<{ tripId: string }>();
  const tripId = params.tripId;
  const details = useQuery({
    queryKey: operatorQueryKeys.trip(tripId),
    queryFn: ({ signal }) => fetchOperatorTripDetails(tripId, signal),
  });
  const trip = details.data?.trip ?? null;
  const vehicle = details.data?.vehicle ?? null;
  const stops = details.data?.stops ?? [];
  const locations = useMemo(() => details.data?.locations ?? [], [details.data]);
  const fareData = details.data?.fareData ?? null;
  // Unsaved fare inputs only; anything not typed here shows the server price.
  const [fareDrafts, setFareDrafts] = useState<Record<string, string>>({});
  const [fareError, setFareError] = useState("");
  const [stopForm, setStopForm] = useState<StopFormState | null>(null);
  const [stopRequest, setStopRequest] = useState(0);
  const openStopForm = (next: StopFormState) => {
    setStopForm(next);
    setStopRequest((count) => count + 1);
  };

  const saveStopRequest = useOperatorMutation(
    (
      token,
      { stopId, vehicleId, fields }: { stopId: string; vehicleId: string; fields: StopFields },
    ) => {
      const ref = { vehicle_id: vehicleId, trip_id: tripId };
      return stopId
        ? stopsApi.update(token, ref, stopId, fields)
        : stopsApi.create(token, ref, fields);
    },
    ({ stopId }) => (stopId ? "Stop updated" : "Stop added"),
  );
  const deleteStopRequest = useOperatorMutation(
    (token, { vehicleId, stopId }: { vehicleId: string; stopId: string }) =>
      stopsApi.remove(token, { vehicle_id: vehicleId, trip_id: tripId }, stopId),
    "Stop removed",
  );
  const savePointsRequest = useOperatorMutation(
    (
      token,
      { stopId, vehicleId, pointIds }: { stopId: string; vehicleId: string; pointIds: string[] },
    ) =>
      stopsApi.setPoints(token, { vehicle_id: vehicleId, trip_id: tripId }, stopId, pointIds),
    "Points saved",
  );
  const saveFareRequest = useOperatorMutation(
    (token, { exists, fare, price }: { exists: boolean; fare: FareKey; price: number }) =>
      exists ? faresApi.update(token, fare, price) : faresApi.create(token, fare, price),
    "Fare saved",
  );
  const deleteFareRequest = useOperatorMutation(
    (token, fare: FareKey) => faresApi.remove(token, fare),
    "Fare removed",
  );
  const mutations = [
    saveStopRequest,
    deleteStopRequest,
    savePointsRequest,
    saveFareRequest,
    deleteFareRequest,
  ];
  const saving = mutations.some((mutation) => mutation.isPending);
  const error =
    fareError ||
    mutations.find((mutation) => mutation.error)?.error?.message ||
    details.error?.message;
  const resetErrors = () => {
    setFareError("");
    mutations.forEach((mutation) => {
      if (mutation.isError) mutation.reset();
    });
  };
  const clearFareDraft = (key: string) =>
    setFareDrafts((drafts) =>
      Object.fromEntries(Object.entries(drafts).filter(([draftKey]) => draftKey !== key)),
    );

  const locationsById = useMemo(
    () => new Map(locations.map((location) => [location.id, location])),
    [locations],
  );
  const isRecurring = trip?.operating_days !== null && trip !== null;
  const locationName = (locationId: string) => {
    const location = locationsById.get(locationId);
    return location?.name ?? "Location unavailable";
  };

  const saveStop = (fields: StopFields) => {
    if (!stopForm || !vehicle) return;
    resetErrors();
    saveStopRequest.mutate(
      { stopId: stopForm.id, vehicleId: vehicle.id, fields },
      {
        onSuccess: () => {
          setStopForm(null);
          setFareDrafts({});
        },
      },
    );
  };

  const deleteStop = (stop: OperatorStop) => {
    if (!vehicle || !window.confirm(`Remove ${locationName(stop.location_id)} from this trip?`))
      return;
    resetErrors();
    deleteStopRequest.mutate(
      { vehicleId: vehicle.id, stopId: stop.id },
      { onSuccess: () => setFareDrafts({}) },
    );
  };

  const savePoints = (stop: OperatorStop, pointIds: string[], onSaved: () => void) => {
    if (!vehicle) return;
    resetErrors();
    savePointsRequest.mutate(
      { stopId: stop.id, vehicleId: vehicle.id, pointIds },
      { onSuccess: onSaved },
    );
  };

  const fareQuery = (vehicleId: string, route: TripFareRoute, seatCode: string): FareKey => ({
    vehicle_id: vehicleId,
    trip_id: tripId,
    from_stop_order: route.from_stop_order,
    to_stop_order: route.to_stop_order,
    seat_code: seatCode,
  });

  const saveFare = (route: TripFareRoute, seatCode: string) => {
    if (!vehicle) return;
    const key = fareDraftKey(route.from_stop_order, route.to_stop_order, seatCode);
    const existing = route.seats.find((seat) => seat.seat_code === seatCode)?.price;
    const priceText = fareDrafts[key] ?? String(existing ?? "");
    const price = parseFare(priceText);
    resetErrors();
    if (price === null) {
      setFareError("Enter a fare of ₹0 or more, with up to two decimal places.");
      return;
    }
    saveFareRequest.mutate(
      {
        exists: existing !== null && existing !== undefined,
        fare: fareQuery(vehicle.id, route, seatCode),
        price,
      },
      { onSuccess: () => clearFareDraft(key) },
    );
  };

  const deleteFare = (route: TripFareRoute, seatCode: string) => {
    if (!vehicle || !window.confirm("Remove this seat fare?")) return;
    resetErrors();
    deleteFareRequest.mutate(fareQuery(vehicle.id, route, seatCode), {
      onSuccess: () =>
        clearFareDraft(fareDraftKey(route.from_stop_order, route.to_stop_order, seatCode)),
    });
  };

  if (details.isPending) return <TripDetailsSkeleton />;

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-7 sm:py-9">
      <Link
        href={vehicle ? `/operator/trips?vehicle_id=${vehicle.id}` : "/operator/vehicles"}
        className="mb-5 inline-flex text-sm font-semibold text-brand hover:underline"
      >
        ← {vehicle ? "Back to trips" : "Back to vehicles"}
      </Link>
      <PageHeader
        eyebrow="Trip setup"
        title={vehicle && trip ? `${vehicle.plate_no} trip` : "Trip details"}
        description={
          trip?.operating_days
            ? "Repeating weekly schedule · set a time for each stop."
            : "One-time schedule · set date and time for each stop."
        }
      />
      {error && (
        <div className="mb-5">
          <ErrorCard message={error} />
          {details.isError && <RetryButton onClick={() => void details.refetch()} />}
        </div>
      )}
      {trip && vehicle && (
        <>
          <section className="rounded-2xl border border-line bg-white p-5 shadow-route sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-ink">Stops in order</h2>
                <p className="mt-1 text-sm text-muted">
                  Pickup and drop-off fares use the order shown here.
                </p>
              </div>
              <button
                onClick={() => openStopForm(blankStop(locations[0]?.id ?? ""))}
                disabled={!locations.length}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
              >
                <Icon name="plus" />
                Add stop
              </button>
            </div>
            {!locations.length && (
              <ErrorCard message="No locations are available for this operator. Add a location to the catalog or use a location already available to your account." />
            )}
            {stops.length === 0 ? (
              <div className="rounded-xl bg-surface px-5 py-8 text-center">
                <p className="font-semibold text-ink">No stops added yet</p>
                <p className="mt-1 text-sm text-muted">
                  Add your first location to start building the route.
                </p>
              </div>
            ) : (
              <StopList
                stops={stops}
                isRecurring={isRecurring}
                saving={saving}
                locationName={locationName}
                onEdit={(stop) => openStopForm(stopToForm(stop, isRecurring))}
                onRemove={deleteStop}
                onSavePoints={savePoints}
              />
            )}
          </section>
          {stopForm && (
            <RevealPanel key={stopForm.id} request={stopRequest}>
              <StopForm
                stop={stopForm}
                locations={locations}
                isRecurring={isRecurring}
                saving={saving}
                onSave={saveStop}
                onClose={() => setStopForm(null)}
              />
            </RevealPanel>
          )}
          <section className="mt-5 rounded-2xl border border-line bg-white p-5 shadow-route sm:p-6">
            <div className="mb-5">
              <h2 className="font-bold text-ink">Seat fares</h2>
              <p className="mt-1 text-sm text-muted">
                Choose a pickup and drop-off segment, then select a seat to set its price. Prices
                are shown in Indian rupees.
              </p>
            </div>
            {!stops.length || !fareData?.fares.length ? (
              <div className="rounded-xl bg-surface px-5 py-8 text-center">
                <p className="font-semibold text-ink">Add at least two stops first</p>
                <p className="mt-1 text-sm text-muted">
                  Fare options appear for every valid part of this route.
                </p>
              </div>
            ) : (
              fareData && (
                <SeatFareSection
                  fareData={fareData}
                  stopNameAt={stopNameAt}
                  saving={saving}
                  draftValue={(route, seatCode) =>
                    fareDrafts[
                      fareDraftKey(route.from_stop_order, route.to_stop_order, seatCode)
                    ] ??
                    String(route.seats.find((seat) => seat.seat_code === seatCode)?.price ?? "")
                  }
                  onDraftChange={(route, seatCode, value) =>
                    setFareDrafts({
                      ...fareDrafts,
                      [fareDraftKey(route.from_stop_order, route.to_stop_order, seatCode)]: value,
                    })
                  }
                  onSave={saveFare}
                  onRemove={deleteFare}
                />
              )
            )}
          </section>
        </>
      )}
    </main>
  );

  function stopNameAt(order: number) {
    const stop = stops.find((item) => item.stop_order === order);
    return stop ? locationName(stop.location_id) : `Stop ${order}`;
  }
}
