"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/src/lib/supabase/browser";
import { formatTripTime, formatTravelDate } from "@/src/lib/utils/format";
import { operatorRequest } from "@/src/features/operator/api";
import type { OperatorTrip, OperatorVehicle } from "@/src/features/operator/types";
import { ErrorCard, PageHeader, RetryButton } from "@/src/features/operator/components/OperatorShell";

type TripForm = {
  id: string;
  vehicle_id: string;
  repeating: boolean;
  departs_at: string;
  arrives_at: string;
  operating_days: number[];
  time_zone: string;
};

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const blankTrip = (vehicleId = ""): TripForm => ({ id: "", vehicle_id: vehicleId, repeating: false, departs_at: "", arrives_at: "", operating_days: [1, 2, 3, 4, 5, 6, 7], time_zone: "Asia/Kolkata" });

export default function OperatorTripsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [vehicles, setVehicles] = useState<OperatorVehicle[]>([]);
  const [trips, setTrips] = useState<OperatorTrip[]>([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState<TripForm | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await getSupabaseBrowserClient().auth.getSession();
      const token = data.session?.access_token;
      if (!token) throw new Error("Your session has ended. Sign in again to continue.");
      const result = await operatorRequest<{ vehicles: OperatorVehicle[] }>("operator-vehicles", token);
      const tripGroups = await Promise.all(result.vehicles.map((vehicle) => operatorRequest<{ trips: OperatorTrip[] }>("operator-trips", token, { query: { vehicle_id: vehicle.id } })));
      setVehicles(result.vehicles);
      setTrips(tripGroups.flatMap((group) => group.trips));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load trips.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form) return;
    setSaving(true);
    setError("");
    const fields = form.repeating
      ? { departs_at: null, arrives_at: null, operating_days: form.operating_days, time_zone: form.time_zone }
      : { departs_at: new Date(form.departs_at).toISOString(), arrives_at: new Date(form.arrives_at).toISOString(), operating_days: null, time_zone: form.time_zone };
    try {
      const { data } = await getSupabaseBrowserClient().auth.getSession();
      const token = data.session?.access_token;
      if (!token) throw new Error("Your session has ended. Sign in again to continue.");
      if (form.id) {
        await operatorRequest("operator-trips", token, { method: "PATCH", query: { trip_id: form.id }, body: fields });
      } else {
        await operatorRequest("operator-trips", token, { method: "POST", body: { ...fields, vehicle_id: form.vehicle_id } });
      }
      setForm(null);
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to save trip.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (trip: OperatorTrip) => {
    const label = trip.departs_at ? formatTripTime(trip.departs_at) : "recurring trip";
    if (!window.confirm(`Remove the ${label} trip? A trip with bookings cannot be deleted.`)) return;
    try {
      const { data } = await getSupabaseBrowserClient().auth.getSession();
      const token = data.session?.access_token;
      if (!token) throw new Error("Your session has ended. Sign in again to continue.");
      await operatorRequest("operator-trips", token, { method: "DELETE", query: { trip_id: trip.id } });
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to remove trip.");
    }
  };

  const vehicleFor = (vehicleId: string) => vehicles.find((vehicle) => vehicle.id === vehicleId);

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-7 sm:py-9">
      <PageHeader eyebrow="Schedules" title="Trips, stops & fares" description="Create a trip schedule, then add its stops and seat fares." action={<button disabled={!vehicles.length} onClick={() => setForm(blankTrip(vehicles[0]?.id))} className="rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-cta disabled:opacity-50">Create trip</button>} />
      {error && <div className="mb-4"><ErrorCard message={error} /><RetryButton onClick={() => { setLoading(true); setError(""); void load(); }} /></div>}
      {form && <TripFormCard form={form} setForm={setForm} vehicles={vehicles} saving={saving} onSubmit={submit} onClose={() => setForm(null)} />}
      {loading && <div className="animate-pulse rounded-2xl border border-line bg-white p-6"><div className="h-5 w-44 rounded bg-field"/><div className="mt-5 h-20 rounded-xl bg-field"/></div>}
      {!loading && vehicles.length === 0 && <div className="rounded-2xl border border-dashed border-line bg-white px-5 py-14 text-center"><h2 className="font-bold text-ink">Add a vehicle first</h2><p className="mt-1 text-sm text-muted">Trips are always linked to one of your vehicles.</p><Link href="/operator/vehicles" className="mt-5 inline-flex rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white">Go to vehicles</Link></div>}
      {!loading && vehicles.length > 0 && trips.length === 0 && <div className="rounded-2xl border border-dashed border-line bg-white px-5 py-14 text-center"><span className="mx-auto grid size-12 place-items-center rounded-2xl bg-brand-soft text-xl text-brand">⇄</span><h2 className="mt-4 font-bold text-ink">No trips set up</h2><p className="mt-1 text-sm text-muted">Create a schedule for one of your vehicles.</p><button onClick={() => setForm(blankTrip(vehicles[0]?.id))} className="mt-5 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white">Create your first trip</button></div>}
      {!loading && trips.length > 0 && <div className="space-y-3">{trips.map((trip) => {
        const vehicle = vehicleFor(trip.vehicle_id);
        const recurrence = trip.operating_days?.map((day) => WEEKDAYS[day - 1]?.slice(0, 3)).join(", ");
        return <article key={trip.id} className="rounded-2xl border border-line bg-white p-4 shadow-route sm:p-5"><div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div className="flex min-w-0 items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-lg text-brand">⇄</span><div className="min-w-0"><p className="truncate font-bold text-ink">{vehicle?.plate_no ?? "Vehicle"} <span className="font-normal text-muted">· {trip.departs_at ? formatTravelDate(trip.departs_at.slice(0, 10)) : recurrence}</span></p><p className="mt-1 text-sm text-muted">{trip.departs_at ? `${formatTripTime(trip.departs_at)} – ${trip.arrives_at ? formatTripTime(trip.arrives_at) : "Arrival time not set"}` : `Repeats ${recurrence}`} · {vehicle?.seat_count ?? "—"} seats</p><p className="mt-1 text-xs capitalize text-muted">{trip.status} schedule</p></div></div><div className="flex flex-wrap gap-2 sm:justify-end"><button onClick={() => setForm(fromTrip(trip))} className="rounded-lg border border-line px-3 py-2 text-xs font-semibold text-ink hover:bg-surface">Edit schedule</button><button onClick={() => void remove(trip)} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50">Delete</button><button onClick={() => router.push(`/operator/trips/${trip.id}`)} className="rounded-lg bg-brand px-3 py-2 text-xs font-semibold text-white hover:bg-brand-dark">Manage stops & fares</button></div></div></article>;
      })}</div>}
    </main>
  );
}

function TripFormCard({ form, setForm, vehicles, saving, onSubmit, onClose }: { form: TripForm; setForm: (form: TripForm | null) => void; vehicles: OperatorVehicle[]; saving: boolean; onSubmit: (event: FormEvent<HTMLFormElement>) => void; onClose: () => void }) {
  const set = (key: keyof TripForm, value: TripForm[keyof TripForm]) => setForm({ ...form, [key]: value });
  const toggleDay = (day: number) => set("operating_days", form.operating_days.includes(day) ? form.operating_days.filter((value) => value !== day) : [...form.operating_days, day].sort());
  return <form onSubmit={onSubmit} className="mb-6 rounded-2xl border border-line bg-white p-5 shadow-route sm:p-6"><div className="mb-5 flex items-start justify-between gap-4"><div><h2 className="text-lg font-bold text-ink">{form.id ? "Edit trip schedule" : "New trip schedule"}</h2><p className="mt-1 text-sm text-muted">Choose a vehicle and set a one-time or repeating schedule.</p></div><button type="button" onClick={onClose} aria-label="Close form" className="rounded-lg px-3 py-1 text-xl text-muted hover:bg-field">×</button></div>
    <div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold text-ink">Vehicle<select required disabled={Boolean(form.id)} value={form.vehicle_id} onChange={(event) => set("vehicle_id", event.target.value)} className={inputClass}><option value="" disabled>Select a vehicle</option>{vehicles.map((vehicle) => <option key={vehicle.id} value={vehicle.id}>{vehicle.plate_no} · {vehicle.seat_count} seats</option>)}</select></label><label className="text-sm font-semibold text-ink">Schedule type<select value={form.repeating ? "recurring" : "once"} onChange={(event) => set("repeating", event.target.value === "recurring")} className={inputClass}><option value="once">One-time trip</option><option value="recurring">Repeats on selected days</option></select></label>
      {form.repeating ? <fieldset className="sm:col-span-2"><legend className="text-sm font-semibold text-ink">Runs every week on</legend><div className="mt-2 flex flex-wrap gap-2">{WEEKDAYS.map((day, index) => <label key={day} className={`cursor-pointer rounded-full border px-3 py-2 text-xs font-semibold ${form.operating_days.includes(index + 1) ? "border-brand bg-brand-soft text-brand-dark" : "border-line text-muted"}`}><input type="checkbox" className="sr-only" checked={form.operating_days.includes(index + 1)} onChange={() => toggleDay(index + 1)} />{day}</label>)}</div>{!form.operating_days.length && <p className="mt-2 text-xs text-red-700">Choose at least one day.</p>}</fieldset> : <><label className="text-sm font-semibold text-ink">Departure date and time<input required type="datetime-local" value={form.departs_at} onChange={(event) => set("departs_at", event.target.value)} className={inputClass}/></label><label className="text-sm font-semibold text-ink">Arrival date and time<input required type="datetime-local" min={form.departs_at || undefined} value={form.arrives_at} onChange={(event) => set("arrives_at", event.target.value)} className={inputClass}/></label></>}
      <label className="text-sm font-semibold text-ink">Time zone<input required maxLength={100} value={form.time_zone} onChange={(event) => set("time_zone", event.target.value)} className={inputClass}/></label>
    </div><p className="mt-3 text-xs text-muted">Stops and their arrival times are managed after the trip is created.</p><div className="mt-5 flex gap-3"><button disabled={saving || !form.vehicle_id || (form.repeating && form.operating_days.length === 0)} className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{saving ? "Saving…" : form.id ? "Save schedule" : "Create trip"}</button><button type="button" onClick={onClose} className="rounded-xl border border-line px-5 py-2.5 text-sm font-semibold text-ink">Cancel</button></div>
  </form>;
}

function fromTrip(trip: OperatorTrip): TripForm {
  return { id: trip.id, vehicle_id: trip.vehicle_id, repeating: trip.operating_days !== null, departs_at: trip.departs_at ? toLocalDateTime(trip.departs_at) : "", arrives_at: trip.arrives_at ? toLocalDateTime(trip.arrives_at) : "", operating_days: trip.operating_days ?? [], time_zone: trip.time_zone };
}

function toLocalDateTime(value: string) {
  const date = new Date(value);
  const pad = (part: number) => String(part).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

const inputClass = "mt-1.5 h-11 w-full rounded-xl border border-line bg-white px-3 text-sm font-normal text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15";
