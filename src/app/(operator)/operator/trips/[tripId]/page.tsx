"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import { getLocations, operatorRequest } from "@/src/features/operator/api";
import type { OperatorLocation, OperatorStop, OperatorTrip, OperatorVehicle, TripFareData, TripFareRoute } from "@/src/features/operator/types";
import { getSupabaseBrowserClient } from "@/src/lib/supabase/browser";
import { formatTripTime } from "@/src/lib/utils/format";
import { ErrorCard, PageHeader, RetryButton } from "@/src/features/operator/components/OperatorShell";

type StopFormState = { id: string; location_id: string; arrives: string; departs: string };

export default function TripDetailsPage() {
  const params = useParams<{ tripId: string }>();
  const tripId = params.tripId;
  const [trip, setTrip] = useState<OperatorTrip | null>(null);
  const [vehicle, setVehicle] = useState<OperatorVehicle | null>(null);
  const [stops, setStops] = useState<OperatorStop[]>([]);
  const [locations, setLocations] = useState<OperatorLocation[]>([]);
  const [fareData, setFareData] = useState<TripFareData | null>(null);
  const [farePrices, setFarePrices] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stopForm, setStopForm] = useState<StopFormState | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await getSupabaseBrowserClient().auth.getSession();
      const token = data.session?.access_token;
      if (!token) throw new Error("Your session has ended. Sign in again to continue.");
      const { vehicles } = await operatorRequest<{ vehicles: OperatorVehicle[] }>("operator-vehicles", token);
      const tripResults = await Promise.all(vehicles.map((item) => operatorRequest<{ trips: OperatorTrip[] }>("operator-trips", token, { query: { vehicle_id: item.id } }).then((result) => ({ vehicle: item, trips: result.trips }))));
      const match = tripResults.flatMap((result) => result.trips.map((item) => ({ vehicle: result.vehicle, trip: item }))).find((item) => item.trip.id === tripId);
      if (!match) throw new Error("Trip not found for your vehicles.");
      const [stopResult, fareResult, locationResult] = await Promise.all([
        operatorRequest<{ stops: OperatorStop[] }>("operator-trip-stops", token, { query: { vehicle_id: match.vehicle.id, trip_id: tripId } }),
        operatorRequest<TripFareData>("operator-trip-fares", token, { query: { vehicle_id: match.vehicle.id, trip_id: tripId } }),
        getLocations(),
      ]);
      setTrip(match.trip);
      setVehicle(match.vehicle);
      setStops(stopResult.stops);
      setLocations(locationResult);
      setFareData(fareResult);
      const prices: Record<string, string> = {};
      fareResult.fares.forEach((route) => route.seats.forEach((seat) => { prices[fareKey(route.from_stop_order, route.to_stop_order, seat.seat_code)] = seat.price === null ? "" : String(seat.price); }));
      setFarePrices(prices);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load trip details.");
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const locationsById = useMemo(() => new Map(locations.map((location) => [location.id, location])), [locations]);
  const isRecurring = trip?.operating_days !== null && trip !== null;
  const locationName = (locationId: string) => {
    const location = locationsById.get(locationId);
    return location ? `${location.name}, ${location.city}` : "Location unavailable";
  };

  const saveStop = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!stopForm || !vehicle || !trip) return;
    setSaving(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const locationId = String(form.get("location_id") ?? "");
    const arrives = String(form.get("arrives") ?? "");
    const departs = String(form.get("departs") ?? "");
    const fields = isRecurring
      ? { location_id: locationId, arrives_at: null, departs_at: null, arrives_time: arrives || null, departs_time: departs || null }
      : { location_id: locationId, arrives_at: arrives ? new Date(arrives).toISOString() : null, departs_at: departs ? new Date(departs).toISOString() : null, arrives_time: null, departs_time: null };
    try {
      const { data } = await getSupabaseBrowserClient().auth.getSession();
      const token = data.session?.access_token;
      if (!token) throw new Error("Your session has ended. Sign in again to continue.");
      if (stopForm.id) {
        await operatorRequest("operator-trip-stops", token, { method: "PATCH", query: { vehicle_id: vehicle.id, trip_id: trip.id, stop_id: stopForm.id }, body: fields });
      } else {
        await operatorRequest("operator-trip-stops", token, { method: "POST", body: { vehicle_id: vehicle.id, trip_id: trip.id, ...fields } });
      }
      setStopForm(null);
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to save stop.");
    } finally {
      setSaving(false);
    }
  };

  const deleteStop = async (stop: OperatorStop) => {
    if (!vehicle || !trip || !window.confirm(`Remove ${locationName(stop.location_id)} from this trip?`)) return;
    try {
      const { data } = await getSupabaseBrowserClient().auth.getSession();
      const token = data.session?.access_token;
      if (!token) throw new Error("Your session has ended. Sign in again to continue.");
      await operatorRequest("operator-trip-stops", token, { method: "DELETE", query: { vehicle_id: vehicle.id, trip_id: trip.id, stop_id: stop.id } });
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to remove stop.");
    }
  };

  const saveFare = async (route: TripFareRoute, seatCode: string) => {
    if (!vehicle || !trip || !fareData) return;
    const priceText = farePrices[fareKey(route.from_stop_order, route.to_stop_order, seatCode)] ?? "";
    const price = Number(priceText);
    if (!priceText.trim() || !Number.isFinite(price) || price < 0 || Math.round(price * 100) !== price * 100) {
      setError("Enter a fare of ₹0 or more, with up to two decimal places.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const { data } = await getSupabaseBrowserClient().auth.getSession();
      const token = data.session?.access_token;
      if (!token) throw new Error("Your session has ended. Sign in again to continue.");
      const query = { vehicle_id: vehicle.id, trip_id: trip.id, from_stop_order: route.from_stop_order, to_stop_order: route.to_stop_order, seat_code: seatCode };
      const existing = route.seats.find((seat) => seat.seat_code === seatCode)?.price;
      if (existing === null || existing === undefined) {
        await operatorRequest("operator-trip-fares", token, { method: "POST", body: { ...query, price } });
      } else {
        await operatorRequest("operator-trip-fares", token, { method: "PATCH", query, body: { price } });
      }
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to save fare.");
    } finally {
      setSaving(false);
    }
  };

  const deleteFare = async (route: TripFareRoute, seatCode: string) => {
    if (!vehicle || !trip || !window.confirm("Remove this seat fare?")) return;
    setSaving(true);
    setError("");
    try {
      const { data } = await getSupabaseBrowserClient().auth.getSession();
      const token = data.session?.access_token;
      if (!token) throw new Error("Your session has ended. Sign in again to continue.");
      await operatorRequest("operator-trip-fares", token, { method: "DELETE", query: { vehicle_id: vehicle.id, trip_id: trip.id, from_stop_order: route.from_stop_order, to_stop_order: route.to_stop_order, seat_code: seatCode } });
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to remove fare.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <main className="mx-auto max-w-6xl px-4 py-8 sm:px-7"><div className="animate-pulse rounded-2xl border border-line bg-white p-6"><div className="h-5 w-40 rounded bg-field"/><div className="mt-5 h-32 rounded-xl bg-field"/></div></main>;

  return <main className="mx-auto max-w-6xl px-4 py-6 sm:px-7 sm:py-9">
    <Link href="/operator/trips" className="mb-5 inline-flex text-sm font-semibold text-brand hover:underline">← Back to trips</Link>
    <PageHeader eyebrow="Trip setup" title={vehicle && trip ? `${vehicle.plate_no} trip` : "Trip details"} description={trip?.operating_days ? "Repeating weekly schedule · set a time for each stop." : "One-time schedule · set date and time for each stop."} />
    {error && <div className="mb-5"><ErrorCard message={error} /><RetryButton onClick={() => { setLoading(true); setError(""); void load(); }} /></div>}
    {trip && vehicle && <>
      <section className="rounded-2xl border border-line bg-white p-5 shadow-route sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-bold text-ink">Stops in order</h2><p className="mt-1 text-sm text-muted">Pickup and drop-off fares use the order shown here.</p></div><button onClick={() => setStopForm(blankStop(locations[0]?.id ?? ""))} disabled={!locations.length} className="rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">Add stop</button></div>
        {!locations.length && <ErrorCard message="No locations are available for this operator. Add a location to the catalog or use a location already available to your account." />}
        {stops.length === 0 ? <div className="rounded-xl bg-surface px-5 py-8 text-center"><p className="font-semibold text-ink">No stops added yet</p><p className="mt-1 text-sm text-muted">Add your first location to start building the route.</p></div> : <ol className="space-y-2">{stops.map((stop, index) => <li key={stop.id} className="flex items-center gap-3 rounded-xl border border-line px-3 py-3 sm:px-4"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-soft text-sm font-bold text-brand">{stop.stop_order}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-ink">{locationName(stop.location_id)}</p><p className="mt-0.5 text-xs text-muted">{isRecurring ? `${stop.arrives_time ? `Arrives ${stop.arrives_time.slice(0, 5)}` : ""}${stop.arrives_time && stop.departs_time ? " · " : ""}${stop.departs_time ? `Departs ${stop.departs_time.slice(0, 5)}` : ""}` : `${stop.arrives_at ? `Arrives ${formatTripTime(stop.arrives_at)}` : ""}${stop.arrives_at && stop.departs_at ? " · " : ""}${stop.departs_at ? `Departs ${formatTripTime(stop.departs_at)}` : ""}`}</p></div><button onClick={() => setStopForm(stopToForm(stop, isRecurring))} className="rounded-lg border border-line px-3 py-2 text-xs font-semibold text-ink">Edit</button>{index === stops.length - 1 && <button onClick={() => void deleteStop(stop)} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700">Remove</button>}</li>)}</ol>}
      </section>
      {stopForm && <form onSubmit={saveStop} className="mt-4 rounded-2xl border border-brand/30 bg-white p-5 shadow-route sm:p-6"><div className="mb-4 flex items-start justify-between gap-3"><div><h3 className="font-bold text-ink">{stopForm.id ? "Edit stop" : "Add a stop"}</h3><p className="mt-1 text-xs text-muted">New stops are added at the end of the route.</p></div><button type="button" onClick={() => setStopForm(null)} aria-label="Close form" className="rounded-lg px-2 text-xl text-muted">×</button></div><div className="grid gap-4 sm:grid-cols-3"><label className="text-sm font-semibold text-ink sm:col-span-1">Location<select name="location_id" required defaultValue={stopForm.location_id} className={inputClass}><option value="" disabled>Choose a location</option>{locations.map((location) => <option key={location.id} value={location.id}>{location.name} · {location.city}</option>)}</select></label><label className="text-sm font-semibold text-ink">Arrival {isRecurring ? "time" : "date and time"}<input name="arrives" type={isRecurring ? "time" : "datetime-local"} defaultValue={stopForm.arrives} className={inputClass}/></label><label className="text-sm font-semibold text-ink">Departure {isRecurring ? "time" : "date and time"}<input name="departs" type={isRecurring ? "time" : "datetime-local"} defaultValue={stopForm.departs} className={inputClass}/></label></div><div className="mt-4 flex gap-3"><button disabled={saving} className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{saving ? "Saving…" : "Save stop"}</button><button type="button" onClick={() => setStopForm(null)} className="rounded-xl border border-line px-5 py-2.5 text-sm font-semibold text-ink">Cancel</button></div></form>}
      <section className="mt-5 rounded-2xl border border-line bg-white p-5 shadow-route sm:p-6"><div className="mb-5"><h2 className="font-bold text-ink">Seat fares</h2><p className="mt-1 text-sm text-muted">Set a price for each seat and pickup/drop-off segment. Prices are shown in Indian rupees.</p></div>{!stops.length || !fareData?.fares.length ? <div className="rounded-xl bg-surface px-5 py-8 text-center"><p className="font-semibold text-ink">Add at least two stops first</p><p className="mt-1 text-sm text-muted">Fare options appear for every valid part of this route.</p></div> : <div className="space-y-5">{fareData.fares.map((route) => <div key={`${route.from_stop_order}-${route.to_stop_order}`} className="overflow-hidden rounded-xl border border-line"><div className="bg-surface px-4 py-3"><p className="text-sm font-bold text-ink">{stopNameAt(route.from_stop_order)} <span className="text-brand">→</span> {stopNameAt(route.to_stop_order)}</p><p className="mt-0.5 text-xs text-muted">Stop {route.from_stop_order} to stop {route.to_stop_order}</p></div><div className="grid gap-2 p-3 sm:grid-cols-2 lg:grid-cols-3">{route.seats.map((seat) => <div key={seat.seat_code} className="rounded-lg border border-line p-3"><label className="text-xs font-semibold text-muted">Seat {seat.seat_code}<span className="sr-only"> fare in rupees</span><div className="mt-1 flex items-center gap-2"><span className="text-sm text-muted">₹</span><input type="number" min="0" step="0.01" value={farePrices[fareKey(route.from_stop_order, route.to_stop_order, seat.seat_code)] ?? ""} onChange={(event) => setFarePrices({ ...farePrices, [fareKey(route.from_stop_order, route.to_stop_order, seat.seat_code)]: event.target.value })} placeholder="Set fare" className="h-9 min-w-0 flex-1 rounded-lg border border-line px-2 text-sm text-ink outline-none focus:border-brand"/></div></label><div className="mt-2 flex justify-end gap-2"><button onClick={() => void saveFare(route, seat.seat_code)} disabled={saving} className="rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50">Save</button>{seat.price !== null && <button onClick={() => void deleteFare(route, seat.seat_code)} disabled={saving} className="rounded-lg px-2 py-1.5 text-xs font-semibold text-red-700">Remove</button>}</div></div>)}</div></div>)}</div>}</section>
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
