import { apiRequest, parseResponse } from "@/src/lib/api/client";
import { bookingLookupResponseSchema, type FoundBooking } from "./schema";

export async function findBooking(
  reference: string,
  signal?: AbortSignal
): Promise<FoundBooking> {
  const data = await apiRequest("find-booking", {
    query: { reference },
    signal,
  });
  return parseResponse(bookingLookupResponseSchema, data).booking;
}
