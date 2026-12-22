import type { OperatorProfile, OperatorStatus } from "./types";

export const OPERATOR_PROFILE_FIELDS = [
  { key: "display_name", label: "Name" },
  { key: "phone", label: "Phone" },
  { key: "upi_id", label: "UPI ID" },
] as const;

export type OperatorProfileFieldKey =
  (typeof OPERATOR_PROFILE_FIELDS)[number]["key"];

export const OPERATOR_STATUS_META: Record<
  OperatorStatus,
  { label: string; description: string; className: string }
> = {
  pending: {
    label: "Pending approval",
    description: "Your operator account is waiting for platform approval.",
    className: "bg-amber-50 text-amber-800",
  },
  approved: {
    label: "Approved",
    description: "Your operator account is approved and active.",
    className: "bg-emerald-50 text-emerald-800",
  },
  suspended: {
    label: "Suspended",
    description: "Your operator account is suspended. Contact WAYO support.",
    className: "bg-red-50 text-red-700",
  },
};

export function getMissingProfileFields(
  profile: Pick<OperatorProfile, OperatorProfileFieldKey> | null
): string[] {
  if (!profile) return OPERATOR_PROFILE_FIELDS.map((field) => field.label);
  return OPERATOR_PROFILE_FIELDS.filter((field) => {
    const value = profile[field.key];
    return typeof value !== "string" || value.trim() === "";
  }).map((field) => field.label);
}

export function formatFieldList(fields: string[]): string {
  if (fields.length <= 1) return fields[0] ?? "";
  if (fields.length === 2) return `${fields[0]} and ${fields[1]}`;
  return `${fields.slice(0, -1).join(", ")}, and ${fields[fields.length - 1]}`;
}

export const UPI_ID_PATTERN = /^[A-Za-z0-9.\-_]{2,256}@[A-Za-z][A-Za-z0-9]{1,63}$/;
