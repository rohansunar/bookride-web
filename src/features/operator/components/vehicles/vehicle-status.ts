import type { VehicleStatus } from "@/src/features/operator/types";

export const VEHICLE_STATUS_META: Record<VehicleStatus, { label: string; className: string }> = {
  draft: { label: "Draft", className: "bg-field text-muted" },
  pending: { label: "Awaiting approval", className: "bg-amber-100 text-amber-800" },
  approved: { label: "Approved · bookings off", className: "bg-field text-ink" },
  active: { label: "Taking bookings", className: "bg-brand-soft text-brand" },
  suspended: { label: "Suspended", className: "bg-red-50 text-red-700" },
};

/** Only an approved vehicle can be switched on or off; staff own every other status. */
export function canToggleBookings(status: VehicleStatus): boolean {
  return status === "approved" || status === "active";
}

/** Why bookings cannot be switched on, shown next to the disabled switch. */
export const NOT_APPROVED_HINT: Partial<Record<VehicleStatus, string>> = {
  draft: "Submit this vehicle for approval to take bookings.",
  pending: "Waiting for platform approval.",
  suspended: "Suspended. Contact support to reinstate it.",
};
