import { z } from "zod";
import { isRealCalendarDate } from "@/src/lib/utils/date";

// Temporary frontend passenger policy — pending backend confirmation.
// Maps to the API's `minSeats` availability filter, NOT a booking count.
export const MAX_PASSENGERS = 10;

export const searchRequestSchema = z
  .object({
    from: z.string().trim().min(1),
    to: z.string().trim().min(1),
    travelDate: z.string().refine(isRealCalendarDate),
    minSeats: z.number().int().min(1).max(MAX_PASSENGERS),
  })
  .refine(({ from, to }) => from.toLowerCase() !== to.toLowerCase());

export type SearchRequest = z.infer<typeof searchRequestSchema>;

const text = z.string().min(1);

const routeSchema = z.object({
  trip_id: text,
  operator_id: text,
  operator_name: text,
  vehicle_id: text,
  vehicle_name: text,
  plate_no: text,
  // Complete image URL from the backend (default image applied).
  vehicle_image_url: z.string().url(),
  trip_origin: text,
  trip_destination: text,
  trip_departs_at: text,
  trip_arrives_at: text,
  travel_date: text,
  from_stop_order: z.number(),
  to_stop_order: z.number(),
  travel_time_minutes: z.number(),
  available_seat_count: z.number(),
  min_fare: z.number().nullish(),
  max_fare: z.number().nullish(),
});

export const searchResponseSchema = z.object({ routes: z.array(routeSchema) });

export type RouteResult = z.infer<typeof routeSchema>;

/** Validates the search body; returns null when it must not be sent. */
export function buildSearchRequest(data: unknown): SearchRequest | null {
  const parsed = searchRequestSchema.safeParse(data);
  return parsed.success ? parsed.data : null;
}
