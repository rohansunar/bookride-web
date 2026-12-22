import { apiRequest, parseResponse } from "@/src/lib/api/client";
import { ENDPOINTS } from "@/src/lib/api/endpoints";
import { bookingLookupResponseSchema, type FoundBooking } from "./schema";

export async function findBooking(
  reference: string,
  signal?: AbortSignal
): Promise<FoundBooking> {
  const data = await apiRequest(ENDPOINTS.findBooking, {
    query: { reference },
    signal,
  });
  return parseResponse(bookingLookupResponseSchema, data).booking;
}
