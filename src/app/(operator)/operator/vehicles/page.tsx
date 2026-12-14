"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { getSupabaseBrowserClient } from "@/src/lib/supabase/browser";
import { getVehicleLayouts, operatorRequest } from "@/src/features/operator/api";
import type { OperatorVehicle, VehicleLayout } from "@/src/features/operator/types";
import { ErrorCard, PageHeader } from "@/src/features/operator/components/OperatorShell";

type LoadState = "loading" | "ready" | "error";

export default function OperatorVehiclesPage() {
  const [state, setState] = useState<LoadState>("loading");
  const [vehicles, setVehicles] = useState<OperatorVehicle[]>([]);
  const [layouts, setLayouts] = useState<VehicleLayout[]>([]);
  const [error, setError] = useState("");
  const [layoutError, setLayoutError] = useState("");
  const [editing, setEditing] = useState<OperatorVehicle | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await getSupabaseBrowserClient().auth.getSession();
      const token = data.session?.access_token;
      if (!token) throw new Error("Your session has ended. Sign in again to continue.");
      const [vehicleResult, layoutResult] = await Promise.all([
        operatorRequest<{ vehicles: OperatorVehicle[] }>("operator-vehicles", token),
        getVehicleLayouts().catch((caught: unknown) => {
          setLayoutError(caught instanceof Error ? caught.message : "Vehicle types are unavailable.");
          return [];
        }),
      ]);
      setVehicles(vehicleResult.vehicles);
      setLayouts(layoutResult);
      setState("ready");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load vehicles.");
      setState("error");
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const body = {
      plate_no: String(form.get("plate_no") ?? "").trim().toUpperCase(),
      vehicle_layout_id: String(form.get("vehicle_layout_id") ?? ""),
      ...(!editing ? { status: "draft" as const } : {}),
    };
    try {
      const { data } = await getSupabaseBrowserClient().auth.getSession();
      const token = data.session?.access_token;
      if (!token) throw new Error("Your session has ended. Sign in again to continue.");
      if (editing) {
        await operatorRequest("operator-vehicles", token, { method: "PATCH", query: { vehicle_id: editing.id }, body });
      } else {
        await operatorRequest("operator-vehicles", token, { method: "POST", body });
      }
      setEditing(null);
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to save vehicle.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (vehicle: OperatorVehicle) => {
    if (!window.confirm(`Remove vehicle ${vehicle.plate_no}?`)) return;
    try {
      const { data } = await getSupabaseBrowserClient().auth.getSession();
      const token = data.session?.access_token;
      if (!token) throw new Error("Your session has ended. Sign in again to continue.");
      await operatorRequest("operator-vehicles", token, { method: "DELETE", query: { vehicle_id: vehicle.id } });
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to remove vehicle.");
    }
  };

  const layoutName = (layoutId: string) => layouts.find((layout) => layout.id === layoutId)?.name ?? "Vehicle layout";

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-7 sm:py-9">
      <PageHeader eyebrow="Fleet" title="Vehicles" description="Keep your registrations and seat capacity up to date." action={<button onClick={() => setEditing({ id: "", operator_id: "", plate_no: "", status: "draft", seat_count: 0, vehicle_layout_id: "" })} className="rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-cta hover:bg-brand-dark">Add vehicle</button>} />
      {error && <div className="mb-4"><ErrorCard message={error} /></div>}
      {layoutError && <div className="mb-4"><ErrorCard message={`Vehicle types could not be loaded: ${layoutError}`} /></div>}
      {editing && <form onSubmit={save} className="mb-6 rounded-2xl border border-line bg-white p-5 shadow-route sm:p-6">
        <div className="mb-5 flex items-start justify-between gap-4"><div><h2 className="text-lg font-bold text-ink">{editing.id ? "Update vehicle" : "New vehicle"}</h2><p className="mt-1 text-sm text-muted">Enter the registration number and choose a seat layout.</p></div><button type="button" onClick={() => setEditing(null)} aria-label="Close form" className="rounded-lg px-3 py-1 text-xl text-muted hover:bg-field">×</button></div>
        <div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold text-ink">Registration number<input name="plate_no" required maxLength={20} defaultValue={editing.plate_no} placeholder="WB 73A 1234" className={inputClass} /></label><label className="text-sm font-semibold text-ink">Vehicle type and seats<select name="vehicle_layout_id" required defaultValue={editing.vehicle_layout_id} className={inputClass}><option value="" disabled>Select a vehicle type</option>{layouts.map((layout) => <option key={layout.id} value={layout.id}>{layout.name} · {layout.seat_count} seats</option>)}</select></label></div>
        {!layouts.length && <p className="mt-3 text-xs leading-5 text-amber-800">No vehicle layouts are available to this account. Ask a platform administrator to check the vehicle layout catalog access.</p>}
        <div className="mt-5 flex gap-3"><button disabled={saving || !layouts.length} className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{saving ? "Saving…" : editing.id ? "Save changes" : "Create vehicle"}</button><button type="button" onClick={() => setEditing(null)} className="rounded-xl border border-line px-5 py-2.5 text-sm font-semibold text-ink">Cancel</button></div>
      </form>}
      {state === "loading" && <div className="animate-pulse rounded-2xl border border-line bg-white p-6"><div className="h-5 w-40 rounded bg-field"/><div className="mt-5 h-16 rounded-xl bg-field"/><div className="mt-3 h-16 rounded-xl bg-field"/></div>}
      {state === "error" && <button onClick={() => { setState("loading"); setError(""); void load(); }} className="mt-3 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white">Retry</button>}
      {state === "ready" && vehicles.length === 0 && <div className="rounded-2xl border border-dashed border-line bg-white px-5 py-14 text-center"><span className="mx-auto grid size-12 place-items-center rounded-2xl bg-brand-soft text-xl text-brand">▣</span><h2 className="mt-4 font-bold text-ink">No vehicles added</h2><p className="mx-auto mt-1 max-w-sm text-sm text-muted">Add a registration and seat layout so your team can set up trips.</p><button onClick={() => setEditing({ id: "", operator_id: "", plate_no: "", status: "draft", seat_count: 0, vehicle_layout_id: "" })} className="mt-5 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white">Add your first vehicle</button></div>}
      {state === "ready" && vehicles.length > 0 && <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-route"><div className="hidden grid-cols-[1fr_1fr_130px_150px] gap-3 bg-surface px-5 py-3 text-xs font-bold uppercase tracking-wide text-muted sm:grid"><span>Registration</span><span>Vehicle type</span><span>Status</span><span className="text-right">Actions</span></div><div className="divide-y divide-line">{vehicles.map((vehicle) => <article key={vehicle.id} className="grid gap-3 px-4 py-4 sm:grid-cols-[1fr_1fr_130px_150px] sm:items-center sm:px-5"><div><p className="text-[10px] font-bold uppercase tracking-wide text-muted sm:hidden">Registration</p><p className="font-bold text-ink">{vehicle.plate_no}</p><p className="mt-0.5 text-xs text-muted sm:hidden">{vehicle.seat_count} seats · {layoutName(vehicle.vehicle_layout_id)}</p></div><p className="hidden text-sm text-ink sm:block">{layoutName(vehicle.vehicle_layout_id)} <span className="text-muted">· {vehicle.seat_count} seats</span></p><span className="w-fit rounded-full bg-field px-2.5 py-1 text-xs font-semibold capitalize text-muted">{vehicle.status}</span><div className="flex gap-2 sm:justify-end"><button onClick={() => setEditing(vehicle)} className="rounded-lg border border-line px-3 py-2 text-xs font-semibold text-ink hover:bg-surface">Edit</button><button onClick={() => void remove(vehicle)} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50">Remove</button></div></article>)}</div></div>}
    </main>
  );
}

const inputClass = "mt-1.5 h-11 w-full rounded-xl border border-line bg-white px-3 text-sm font-normal text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15";
