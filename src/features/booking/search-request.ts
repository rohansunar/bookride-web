import type { SearchRoutesRequest } from "@/src/lib/api/types";
import { isRealCalendarDate } from "@/src/lib/utils/date";

// Temporary frontend passenger policy — pending backend confirmation.
// Maps to the API's `minSeats` availability filter, NOT a booking count.
export const MAX_PASSENGERS = 8;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// Independent revalidation of the /book/search query params. The Home
// form validates before navigating; this guards hand-edited URLs.
export function buildSearchRequest(
  params: URLSearchParams
): SearchRoutesRequest | null {
  const from = params.get("from")?.trim() ?? "";
  const to = params.get("to")?.trim() ?? "";
  const travelDate = params.get("date")?.trim() ?? "";
  // Strict integer parse — parseInt would silently accept "2.9"->2 and
  // "3abc"->3, bypassing the integer-only passenger policy.
  const seatsRaw = params.get("seats")?.trim() ?? "";
  const minSeats = /^-?\d+$/.test(seatsRaw) ? Number(seatsRaw) : Number.NaN;

  if (
    !from ||
    !to ||
    from.toLowerCase() === to.toLowerCase() ||
    !DATE_RE.test(travelDate) ||
    !isRealCalendarDate(travelDate) ||
    Number.isNaN(minSeats) ||
    minSeats < 1 ||
    minSeats > MAX_PASSENGERS
  ) {
    return null;
  }
  return { from, to, travelDate, minSeats };
}
