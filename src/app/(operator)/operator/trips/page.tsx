"use client";

import Link from "next/link";
import { Suspense, useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { operatorRequest } from "@/src/features/operator/api";
import { fetchOperatorTrips, fetchOperatorVehicles, operatorQueryKeys, useOperatorMutation } from "@/src/features/operator/queries";
import type { OperatorTrip, OperatorVehicle } from "@/src/features/operator/types";
import { ErrorCard, PageHeader, RetryButton } from "@/src/features/operator/components/OperatorShell";

type TripForm = {
  id: string;
  vehicle_id: string;
  operating_days: number[] | null;
  time_zone: string;
};

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const blankTrip = (vehicleId = ""): TripForm => ({ id: "", vehicle_id: vehicleId, operating_days: null, time_zone: "Asia/Kolkata" });

export default function OperatorTripsPage() {
  return (
    <Suspense fallback={<main className="mx-auto max-w-6xl px-4 py-6 sm:px-7 sm:py-9"><TripsSkeleton /></main>}>
      <OperatorTrips />
    </Suspense>
  );
}

function TripsSkeleton() {
  return <div className="animate-pulse rounded-2xl border border-line bg-white p-6"><div className="h-5 w-44 rounded bg-field"/><div className="mt-5 h-20 rounded-xl bg-field"/></div>;
}

function OperatorTrips() {
  const router = useRouter();
  const vehicleId = useSearchParams().get("vehicle_id");
  const vehiclesQuery = useQuery({ queryKey: operatorQueryKeys.vehicles, queryFn: ({ signal }) => fetchOperatorVehicles(signal) });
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

  const saveTrip = useOperatorMutation((token, values: TripForm) => {
    const fields = { operating_days: values.operating_days, time_zone: values.time_zone };
    return values.id
      ? operatorRequest("operator-trips", token, { method: "PATCH", query: { trip_id: values.id }, body: fields })
      : operatorRequest("operator-trips", token, { method: "POST", body: { ...fields, vehicle_id: values.vehicle_id } });
  });
  const removeTrip = useOperatorMutation((token, tripId: string) =>
    operatorRequest("operator-trips", token, { method: "DELETE", query: { trip_id: tripId } }),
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
      {vehicleId && <Link href="/operator/vehicles" className="mb-5 inline-flex text-sm font-semibold text-brand hover:underline">← Back to vehicles</Link>}
      <PageHeader eyebrow="Schedules" title={selectedVehicle ? `${selectedVehicle.plate_no} · Stops & fares` : "Trips, stops & fares"} description={vehicleId ? "Stops and fares belong to a trip. Choose a trip, or create one first." : "Create a trip schedule, then add its stops and seat fares."} action={<button disabled={!formVehicles.length} onClick={() => setForm(blankTrip(formVehicles[0]?.id))} className="rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-cta disabled:opacity-50">Create trip</button>} />
      {error && <div className="mb-4"><ErrorCard message={error.message} />{(vehiclesQuery.isError || tripsQuery.isError) && <RetryButton onClick={retry} />}</div>}
      {vehicleId && vehiclesQuery.isSuccess && vehicles.length > 0 && !selectedVehicle && <div className="mb-4"><ErrorCard message="Vehicle not found for your account." /></div>}
      {form && <TripFormCard form={form} setForm={setForm} vehicles={formVehicles} saving={saveTrip.isPending} onSubmit={submit} onClose={() => setForm(null)} />}
      {(vehiclesQuery.isPending || (vehiclesQuery.isSuccess && tripsQuery.isPending)) && <TripsSkeleton />}
      {vehiclesQuery.isSuccess && vehicles.length === 0 && <div className="rounded-2xl border border-dashed border-line bg-white px-5 py-14 text-center"><h2 className="font-bold text-ink">Add a vehicle first</h2><p className="mt-1 text-sm text-muted">Trips are always linked to one of your vehicles.</p><Link href="/operator/vehicles" className="mt-5 inline-flex rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white">Go to vehicles</Link></div>}
      {tripsQuery.data && formVehicles.length > 0 && trips.length === 0 && <div className="rounded-2xl border border-dashed border-line bg-white px-5 py-14 text-center"><span className="mx-auto grid size-12 place-items-center rounded-2xl bg-brand-soft text-xl text-brand">⇄</span><h2 className="mt-4 font-bold text-ink">No trips set up</h2><p className="mt-1 text-sm text-muted">Create a schedule to start adding stops and fares.</p><button onClick={() => setForm(blankTrip(formVehicles[0]?.id))} className="mt-5 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white">Create your first trip</button></div>}
      {trips.length > 0 && <div className="space-y-3">{trips.map((trip) => {
        const vehicle = vehicleFor(trip.vehicle_id);
        const recurrence = trip.operating_days?.map((day) => WEEKDAYS[day - 1]?.slice(0, 3)).join(", ");
        return <article key={trip.id} className="rounded-2xl border border-line bg-white p-4 shadow-route sm:p-5"><div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div className="flex min-w-0 items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-lg text-brand">⇄</span><div className="min-w-0"><p className="truncate font-bold text-ink">{vehicle?.plate_no ?? "Vehicle"} <span className="font-normal text-muted">· {trip.operating_days ? `Repeats ${recurrence}` : "One-time trip"}</span></p><p className="mt-1 text-sm text-muted">{trip.operating_days ? `Runs ${recurrence}` : "Set dates and times for each stop"} · {vehicle?.seat_count ?? "—"} seats</p><p className="mt-1 text-xs capitalize text-muted">{trip.status} schedule</p></div></div><div className="flex flex-wrap gap-2 sm:justify-end"><button onClick={() => setForm(fromTrip(trip))} className="rounded-lg border border-line px-3 py-2 text-xs font-semibold text-ink hover:bg-surface">Edit schedule</button><button onClick={() => remove(trip)} disabled={removeTrip.isPending} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50">Delete</button><button onClick={() => router.push(`/operator/trips/${trip.id}`)} className="rounded-lg bg-brand px-3 py-2 text-xs font-semibold text-white hover:bg-brand-dark">Manage stops & fares</button></div></div></article>;
      })}</div>}
    </main>
  );
}

function TripFormCard({ form, setForm, vehicles, saving, onSubmit, onClose }: { form: TripForm; setForm: (form: TripForm | null) => void; vehicles: OperatorVehicle[]; saving: boolean; onSubmit: (event: FormEvent<HTMLFormElement>) => void; onClose: () => void }) {
  const set = (key: keyof TripForm, value: TripForm[keyof TripForm]) => setForm({ ...form, [key]: value });
  const operatingDays = form.operating_days ?? [];
  const toggleDay = (day: number) => set("operating_days", operatingDays.includes(day) ? operatingDays.filter((value) => value !== day) : [...operatingDays, day].sort());
  const changeScheduleType = (repeating: boolean) => set("operating_days", repeating ? (form.operating_days ?? [1, 2, 3, 4, 5, 6, 7]) : null);
  return <form onSubmit={onSubmit} className="mb-6 rounded-2xl border border-line bg-white p-5 shadow-route sm:p-6"><div className="mb-5 flex items-start justify-between gap-4"><div><h2 className="text-lg font-bold text-ink">{form.id ? "Edit trip schedule" : "New trip schedule"}</h2><p className="mt-1 text-sm text-muted">Choose a vehicle and set a one-time or repeating schedule.</p></div><button type="button" onClick={onClose} aria-label="Close form" className="rounded-lg px-3 py-1 text-xl text-muted hover:bg-field">×</button></div>
    <div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold text-ink">Vehicle<select required disabled={Boolean(form.id)} value={form.vehicle_id} onChange={(event) => set("vehicle_id", event.target.value)} className={inputClass}><option value="" disabled>Select a vehicle</option>{vehicles.map((vehicle) => <option key={vehicle.id} value={vehicle.id}>{vehicle.plate_no} · {vehicle.seat_count} seats</option>)}</select></label><label className="text-sm font-semibold text-ink">Schedule type<select value={form.operating_days === null ? "once" : "recurring"} onChange={(event) => changeScheduleType(event.target.value === "recurring")} className={inputClass}><option value="once">One-time trip</option><option value="recurring">Repeats on selected days</option></select></label>
      {form.operating_days !== null ? <fieldset className="sm:col-span-2"><legend className="text-sm font-semibold text-ink">Runs every week on</legend><div className="mt-2 flex flex-wrap gap-2">{WEEKDAYS.map((day, index) => <label key={day} className={`cursor-pointer rounded-full border px-3 py-2 text-xs font-semibold ${operatingDays.includes(index + 1) ? "border-brand bg-brand-soft text-brand-dark" : "border-line text-muted"}`}><input type="checkbox" className="sr-only" checked={operatingDays.includes(index + 1)} onChange={() => toggleDay(index + 1)} />{day}</label>)}</div>{!operatingDays.length && <p className="mt-2 text-xs text-red-700">Choose at least one day.</p>}</fieldset> : <p className="sm:col-span-2 text-sm text-muted">Set the date and time for each stop after creating this trip.</p>}
      <label className="text-sm font-semibold text-ink">Time zone<input required maxLength={100} value={form.time_zone} onChange={(event) => set("time_zone", event.target.value)} className={inputClass}/></label>
    </div><p className="mt-3 text-xs text-muted">Stops and their arrival times are managed after the trip is created.</p><div className="mt-5 flex gap-3"><button disabled={saving || !form.vehicle_id || (form.operating_days !== null && form.operating_days.length === 0)} className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{saving ? "Saving…" : form.id ? "Save schedule" : "Create trip"}</button><button type="button" onClick={onClose} className="rounded-xl border border-line px-5 py-2.5 text-sm font-semibold text-ink">Cancel</button></div>
  </form>;
}

function fromTrip(trip: OperatorTrip): TripForm {
  return { id: trip.id, vehicle_id: trip.vehicle_id, operating_days: trip.operating_days, time_zone: trip.time_zone };
}

const inputClass = "mt-1.5 h-11 w-full rounded-xl border border-line bg-white px-3 text-sm font-normal text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15";
