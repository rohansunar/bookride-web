import { z } from "zod";
import { apiRequest, parseResponse } from "@/src/lib/api/client";
import { ENDPOINTS } from "@/src/lib/api/endpoints";

// Shape returned by the `get-locations` Edge Function, kept exactly as the backend sends it.
export const locationSchema = z.object({
  id: z.string(),
  name: z.string(),
  created_at: z.string(),
});

export type Location = z.infer<typeof locationSchema>;

const locationsResponseSchema = z.object({
  locations: z.array(locationSchema),
});

export async function fetchLocations({ signal }: { signal?: AbortSignal } = {}): Promise<Location[]> {
  const data = await apiRequest(ENDPOINTS.getLocations, { signal });
  return parseResponse(locationsResponseSchema, data).locations;
}
