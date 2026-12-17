import { z } from "zod";
import type { SearchRoutesRequest } from "@/src/lib/api/types";
import { isRealCalendarDate } from "@/src/lib/utils/date";

// Temporary frontend passenger policy — pending backend confirmation.
// Maps to the API's `minSeats` availability filter, NOT a booking count.
export const MAX_PASSENGERS = 8;

const SearchRequestSchema = z
  .object({
    from: z.string().trim().min(1),
    to: z.string().trim().min(1),
    travelDate: z.string().refine(isRealCalendarDate),
    minSeats: z.number().int().min(1).max(MAX_PASSENGERS),
  })
  .refine(({ from, to }) => from.toLowerCase() !== to.toLowerCase());

// Validates the body of POST /search-available-routes, whether it comes from
// the Home form or from the stored copy of an earlier search.
export function buildSearchRequest(data: unknown): SearchRoutesRequest | null {
  const parsed = SearchRequestSchema.safeParse(data);
  return parsed.success ? parsed.data : null;
}
