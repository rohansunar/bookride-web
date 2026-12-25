export const MAX_LOCATION_LENGTH = 80;
// Pure validation helpers for the Home search form — no React, no DOM.
// Display timing is decided by the component via touched/submitted state.
import { isRealCalendarDate, todayLocal, addDaysLocal } from "@/src/lib/utils/date";
import { MAX_PASSENGERS } from "./schema";
// 15 days when the env var is unset; 365 when it is set to something that is not a number.
const configuredAdvanceDays = Number(process.env.NEXT_PUBLIC_MAX_ADVANCE_BOOKING_DAYS ?? "15");
export const MAX_ADVANCE_DAYS = Number.isFinite(configuredAdvanceDays)
  ? configuredAdvanceDays
  : 365;

export interface SearchFormValues {
  from: string;
  to: string;
  fromSelected: boolean;
  toSelected: boolean;
  travelDate: string;
  seats: number;
}

export interface SearchFormErrors {
  from?: string;
  to?: string;
  travelDate?: string;
  passengers?: string;
}

export type SearchFormTouched = Record<keyof SearchFormErrors, boolean>;

export const EMPTY_TOUCHED: SearchFormTouched = {
  from: false,
  to: false,
  travelDate: false,
  passengers: false,
};

export const ALL_TOUCHED: SearchFormTouched = {
  from: true,
  to: true,
  travelDate: true,
  passengers: true,
};

/**
 * Suggestions for one location field: names containing what was typed, minus
 * the other field's location so From and To cannot match.
 */
export function locationSuggestions(
  locations: { name: string }[],
  typed: string,
  exclude: string,
): string[] {
  const query = typed.trim().toLowerCase();
  const excluded = exclude.trim().toLowerCase();
  return locations
    .map((location) => location.name)
    .filter(
      (name) =>
        name.toLowerCase() !== excluded && (query === "" || name.toLowerCase().includes(query)),
    );
}

/**
 * Check if a value matches a known location from the provided list.
 * When no locations list is provided, returns true (lenient validation).
 */
export function isKnownLocation(value: string, locations?: { id: string; name: string }[]) {
  if (!locations || locations.length === 0) return true;
  return locations.some((loc) => loc.name.toLowerCase() === value.trim().toLowerCase());
}

// A location is valid only when it was explicitly picked from the
// suggestion list AND still matches a known location.
export function locationError(
  value: string,
  selected: boolean,
  label: "From" | "To",
  locations?: { id: string; name: string }[],
): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return `Please select a ${label} location.`;
  if (!selected || !isKnownLocation(trimmed, locations))
    return `Please select ${label} from the suggestions.`;
  return undefined;
}

export function travelDateError(value: string): string | undefined {
  if (!value) return "Please select a travel date.";
  if (!isRealCalendarDate(value)) return "Please enter a valid calendar date (YYYY-MM-DD).";
  const today = todayLocal();
  if (value < today) return "Travel date cannot be in the past.";
  if (value > addDaysLocal(today, MAX_ADVANCE_DAYS))
    return `Travel date must be within the next ${MAX_ADVANCE_DAYS} days.`;
  return undefined;
}

export function passengersError(seats: number): string | undefined {
  if (!Number.isInteger(seats) || seats < 1 || seats > MAX_PASSENGERS)
    return `Please select between 1 and ${MAX_PASSENGERS} seats.`;
  return undefined;
}

// Whole-form validation — submit-time authoritative. Cross-field rule:
// From and To must differ (case-insensitive); reported on `to`.
export function validateSearchForm(
  values: SearchFormValues,
  locations?: { id: string; name: string }[],
): SearchFormErrors {
  const errors: SearchFormErrors = {};

  const fromErr = locationError(values.from, values.fromSelected, "From", locations);
  if (fromErr) errors.from = fromErr;

  const toErr = locationError(values.to, values.toSelected, "To", locations);
  if (toErr) {
    errors.to = toErr;
  } else if (values.from.trim().toLowerCase() === values.to.trim().toLowerCase()) {
    errors.to = "From and To locations must be different.";
  }

  const dateErr = travelDateError(values.travelDate);
  if (dateErr) errors.travelDate = dateErr;

  const seatErr = passengersError(values.seats);
  if (seatErr) errors.passengers = seatErr;

  return errors;
}
