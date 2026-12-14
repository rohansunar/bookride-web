"use client";

import Link from "next/link";
import { Suspense, useMemo, useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { operatorRequest } from "@/src/features/operator/api";
import { fetchOperatorTripDetails, operatorQueryKeys, useOperatorMutation } from "@/src/features/operator/queries";
import type { OperatorStop, TripFareRoute } from "@/src/features/operator/types";
import { formatTripTime } from "@/src/lib/utils/format";
import { ErrorCard, PageHeader, RetryButton } from "@/src/features/operator/components/OperatorShell";

type StopFormState = { id: string; location_id: string; arrives: string; departs: string };
type StopFields = { location_id: string; arrives_at: string | null; departs_at: string | null; arrives_time: string | null; departs_time: string | null };
type FareQuery = { vehicle_id: string; trip_id: string; from_stop_order: number; to_stop_order: number; seat_code: string };

export default function TripDetailsPage() {
  return (
    <Suspense fallback={<TripDetailsSkeleton />}>
      <TripDetails />
    </Suspense>
  );
}

function TripDetailsSkeleton() {
  return <main className="mx-auto max-w-6xl px-4 py-8 sm:px-7"><div className="animate-pulse rounded-2xl border border-line bg-white p-6"><div className="h-5 w-40 rounded bg-field"/><div className="mt-5 h-32 rounded-xl bg-field"/></div></main>;
}

function TripDetails() {
  const params = useParams<{ tripId: string }>();
  const tripId = params.tripId;
  const details = useQuery({ queryKey: operatorQueryKeys.trip(tripId), queryFn: ({ signal }) => fetchOperatorTripDetails(tripId, signal) });
  const trip = details.data?.trip ?? null;
  const vehicle = details.data?.vehicle ?? null;
  const stops = details.data?.stops ?? [];
  const locations = useMemo(() => details.data?.locations ?? [], [details.data]);
  const fareData = details.data?.fareData ?? null;
  // Unsaved fare inputs only; anything not typed here shows the server price.
  const [fareDrafts, setFareDrafts] = useState<Record<string, string>>({});
  const [fareError, setFareError] = useState("");
  const [stopForm, setStopForm] = useState<StopFormState | null>(null);

  const saveStopRequest = useOperatorMutation((token, { stopId, vehicleId, fields }: { stopId: string; vehicleId: string; fields: StopFields }) =>
    stopId
      ? operatorRequest("operator-trip-stops", token, { method: "PATCH", query: { vehicle_id: vehicleId, trip_id: tripId, stop_id: stopId }, body: fields })
      : operatorRequest("operator-trip-stops", token, { method: "POST", body: { vehicle_id: vehicleId, trip_id: tripId, ...fields } }),
  );
  const deleteStopRequest = useOperatorMutation((token, query: { vehicle_id: string; trip_id: string; stop_id: string }) =>
    operatorRequest("operator-trip-stops", token, { method: "DELETE", query }),
  );
  const saveFareRequest = useOperatorMutation((token, { exists, query, price }: { exists: boolean; query: FareQuery; price: number }) =>
    exists
      ? operatorRequest("operator-trip-fares", token, { method: "PATCH", query, body: { price } })
      : operatorRequest("operator-trip-fares", token, { method: "POST", body: { ...query, price } }),
  );
  const deleteFareRequest = useOperatorMutation((token, query: FareQuery) =>
    operatorRequest("operator-trip-fares", token, { method: "DELETE", query }),
  );
  const mutations = [saveStopRequest, deleteStopRequest, saveFareRequest, deleteFareRequest];
  const saving = mutations.some((mutation) => mutation.isPending);
  const error = fareError || mutations.find((mutation) => mutation.error)?.error?.message || details.error?.message;
  const resetErrors = () => {
    setFareError("");
    mutations.forEach((mutation) => { if (mutation.isError) mutation.reset(); });
  };
  const clearFareDraft = (key: string) => setFareDrafts((drafts) => Object.fromEntries(Object.entries(drafts).filter(([draftKey]) => draftKey !== key)));

  const locationsById = useMemo(() => new Map(locations.map((location) => [location.id, location])), [locations]);
  const isRecurring = trip?.operating_days !== null && trip !== null;
  const locationName = (locationId: string) => {
    const location = locationsById.get(locationId);
    return location ? `${location.name}, ${location.city}` : "Location unavailable";
  };

  const saveStop = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!stopForm || !vehicle) return;
    const form = new FormData(event.currentTarget);
    const locationId = String(form.get("location_id") ?? "");
    const arrives = String(form.get("arrives") ?? "");
    const departs = String(form.get("departs") ?? "");
    const fields = isRecurring
      ? { location_id: locationId, arrives_at: null, departs_at: null, arrives_time: arrives || null, departs_time: departs || null }
      : { location_id: locationId, arrives_at: arrives ? new Date(arrives).toISOString() : null, departs_at: departs ? new Date(departs).toISOString() : null, arrives_time: null, departs_time: null };
    resetErrors();
    saveStopRequest.mutate({ stopId: stopForm.id, vehicleId: vehicle.id, fields }, { onSuccess: () => { setStopForm(null); setFareDrafts({}); } });
  };

  const deleteStop = (stop: OperatorStop) => {
    if (!vehicle || !window.confirm(`Remove ${locationName(stop.location_id)} from this trip?`)) return;
    resetErrors();
    deleteStopRequest.mutate({ vehicle_id: vehicle.id, trip_id: tripId, stop_id: stop.id }, { onSuccess: () => setFareDrafts({}) });
  };

  const fareQuery = (vehicleId: string, route: TripFareRoute, seatCode: string): FareQuery => ({ vehicle_id: vehicleId, trip_id: tripId, from_stop_order: route.from_stop_order, to_stop_order: route.to_stop_order, seat_code: seatCode });

  const saveFare = (route: TripFareRoute, seatCode: string) => {
    if (!vehicle) return;
    const key = fareKey(route.from_stop_order, route.to_stop_order, seatCode);
    const existing = route.seats.find((seat) => seat.seat_code === seatCode)?.price;
    const priceText = fareDrafts[key] ?? String(existing ?? "");
    const price = Number(priceText);
    resetErrors();
    if (!priceText.trim() || !Number.isFinite(price) || price < 0 || Math.round(price * 100) !== price * 100) {
      setFareError("Enter a fare of ₹0 or more, with up to two decimal places.");
      return;
    }
    saveFareRequest.mutate({ exists: existing !== null && existing !== undefined, query: fareQuery(vehicle.id, route, seatCode), price }, { onSuccess: () => clearFareDraft(key) });
  };

  const deleteFare = (route: TripFareRoute, seatCode: string) => {
    if (!vehicle || !window.confirm("Remove this seat fare?")) return;
    resetErrors();
    deleteFareRequest.mutate(fareQuery(vehicle.id, route, seatCode), { onSuccess: () => clearFareDraft(fareKey(route.from_stop_order, route.to_stop_order, seatCode)) });
  };

  if (details.isPending) return <TripDetailsSkeleton />;

  return <main className="mx-auto max-w-6xl px-4 py-6 sm:px-7 sm:py-9">
    <Link href={vehicle ? `/operator/trips?vehicle_id=${vehicle.id}` : "/operator/vehicles"} className="mb-5 inline-flex text-sm font-semibold text-brand hover:underline">← {vehicle ? "Back to trips" : "Back to vehicles"}</Link>
    <PageHeader eyebrow="Trip setup" title={vehicle && trip ? `${vehicle.plate_no} trip` : "Trip details"} description={trip?.operating_days ? "Repeating weekly schedule · set a time for each stop." : "One-time schedule · set date and time for each stop."} />
    {error && <div className="mb-5"><ErrorCard message={error} />{details.isError && <RetryButton onClick={() => void details.refetch()} />}</div>}
    {trip && vehicle && <>
      <section className="rounded-2xl border border-line bg-white p-5 shadow-route sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-bold text-ink">Stops in order</h2><p className="mt-1 text-sm text-muted">Pickup and drop-off fares use the order shown here.</p></div><button onClick={() => setStopForm(blankStop(locations[0]?.id ?? ""))} disabled={!locations.length} className="rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">Add stop</button></div>
        {!locations.length && <ErrorCard message="No locations are available for this operator. Add a location to the catalog or use a location already available to your account." />}
        {stops.length === 0 ? <div className="rounded-xl bg-surface px-5 py-8 text-center"><p className="font-semibold text-ink">No stops added yet</p><p className="mt-1 text-sm text-muted">Add your first location to start building the route.</p></div> : <ol className="space-y-2">{stops.map((stop, index) => <li key={stop.id} className="flex items-center gap-3 rounded-xl border border-line px-3 py-3 sm:px-4"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-soft text-sm font-bold text-brand">{stop.stop_order}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-ink">{locationName(stop.location_id)}</p><p className="mt-0.5 text-xs text-muted">{isRecurring ? `${stop.arrives_time ? `Arrives ${stop.arrives_time.slice(0, 5)}` : ""}${stop.arrives_time && stop.departs_time ? " · " : ""}${stop.departs_time ? `Departs ${stop.departs_time.slice(0, 5)}` : ""}` : `${stop.arrives_at ? `Arrives ${formatTripTime(stop.arrives_at)}` : ""}${stop.arrives_at && stop.departs_at ? " · " : ""}${stop.departs_at ? `Departs ${formatTripTime(stop.departs_at)}` : ""}`}</p></div><button onClick={() => setStopForm(stopToForm(stop, isRecurring))} className="rounded-lg border border-line px-3 py-2 text-xs font-semibold text-ink">Edit</button>{index === stops.length - 1 && <button onClick={() => deleteStop(stop)} disabled={saving} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700">Remove</button>}</li>)}</ol>}
      </section>
      {stopForm && <form onSubmit={saveStop} className="mt-4 rounded-2xl border border-brand/30 bg-white p-5 shadow-route sm:p-6"><div className="mb-4 flex items-start justify-between gap-3"><div><h3 className="font-bold text-ink">{stopForm.id ? "Edit stop" : "Add a stop"}</h3><p className="mt-1 text-xs text-muted">New stops are added at the end of the route.</p></div><button type="button" onClick={() => setStopForm(null)} aria-label="Close form" className="rounded-lg px-2 text-xl text-muted">×</button></div><div className="grid gap-4 sm:grid-cols-3"><label className="text-sm font-semibold text-ink sm:col-span-1">Location<select name="location_id" required defaultValue={stopForm.location_id} className={inputClass}><option value="" disabled>Choose a location</option>{locations.map((location) => <option key={location.id} value={location.id}>{location.name} · {location.city}</option>)}</select></label><label className="text-sm font-semibold text-ink">Arrival {isRecurring ? "time" : "date and time"}<input name="arrives" type={isRecurring ? "time" : "datetime-local"} defaultValue={stopForm.arrives} className={inputClass}/></label><label className="text-sm font-semibold text-ink">Departure {isRecurring ? "time" : "date and time"}<input name="departs" type={isRecurring ? "time" : "datetime-local"} defaultValue={stopForm.departs} className={inputClass}/></label></div><div className="mt-4 flex gap-3"><button disabled={saving} className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{saving ? "Saving…" : "Save stop"}</button><button type="button" onClick={() => setStopForm(null)} className="rounded-xl border border-line px-5 py-2.5 text-sm font-semibold text-ink">Cancel</button></div></form>}
      <section className="mt-5 rounded-2xl border border-line bg-white p-5 shadow-route sm:p-6"><div className="mb-5"><h2 className="font-bold text-ink">Seat fares</h2><p className="mt-1 text-sm text-muted">Set a price for each seat and pickup/drop-off segment. Prices are shown in Indian rupees.</p></div>{!stops.length || !fareData?.fares.length ? <div className="rounded-xl bg-surface px-5 py-8 text-center"><p className="font-semibold text-ink">Add at least two stops first</p><p className="mt-1 text-sm text-muted">Fare options appear for every valid part of this route.</p></div> : <div className="space-y-5">{fareData.fares.map((route) => <div key={`${route.from_stop_order}-${route.to_stop_order}`} className="overflow-hidden rounded-xl border border-line"><div className="bg-surface px-4 py-3"><p className="text-sm font-bold text-ink">{stopNameAt(route.from_stop_order)} <span className="text-brand">→</span> {stopNameAt(route.to_stop_order)}</p><p className="mt-0.5 text-xs text-muted">Stop {route.from_stop_order} to stop {route.to_stop_order}</p></div><div className="grid gap-2 p-3 sm:grid-cols-2 lg:grid-cols-3">{route.seats.map((seat) => <div key={seat.seat_code} className="rounded-lg border border-line p-3"><label className="text-xs font-semibold text-muted">Seat {seat.seat_code}<span className="sr-only"> fare in rupees</span><div className="mt-1 flex items-center gap-2"><span className="text-sm text-muted">₹</span><input type="number" min="0" step="0.01" value={fareDrafts[fareKey(route.from_stop_order, route.to_stop_order, seat.seat_code)] ?? String(seat.price ?? "")} onChange={(event) => setFareDrafts({ ...fareDrafts, [fareKey(route.from_stop_order, route.to_stop_order, seat.seat_code)]: event.target.value })} placeholder="Set fare" className="h-9 min-w-0 flex-1 rounded-lg border border-line px-2 text-sm text-ink outline-none focus:border-brand"/></div></label><div className="mt-2 flex justify-end gap-2"><button onClick={() => saveFare(route, seat.seat_code)} disabled={saving} className="rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50">Save</button>{seat.price !== null && <button onClick={() => deleteFare(route, seat.seat_code)} disabled={saving} className="rounded-lg px-2 py-1.5 text-xs font-semibold text-red-700">Remove</button>}</div></div>)}</div></div>)}</div>}</section>
    </>}
  </main>;

  function stopNameAt(order: number) {
    const stop = stops.find((item) => item.stop_order === order);
    return stop ? locationName(stop.location_id) : `Stop ${order}`;
  }
}

function blankStop(locationId: string): StopFormState {
  return { id: "", location_id: locationId, arrives: "", departs: "" };
}

function stopToForm(stop: OperatorStop, recurring: boolean): StopFormState {
  return { id: stop.id, location_id: stop.location_id, arrives: recurring ? (stop.arrives_time?.slice(0, 5) ?? "") : (stop.arrives_at ? toLocalDateTime(stop.arrives_at) : ""), departs: recurring ? (stop.departs_time?.slice(0, 5) ?? "") : (stop.departs_at ? toLocalDateTime(stop.departs_at) : "") };
}

function toLocalDateTime(value: string) {
  const date = new Date(value);
  const pad = (part: number) => String(part).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function fareKey(from: number, to: number, seat: string) { return `${from}:${to}:${seat}`; }

const inputClass = "mt-1.5 h-11 w-full rounded-xl border border-line bg-white px-3 text-sm font-normal text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15";
