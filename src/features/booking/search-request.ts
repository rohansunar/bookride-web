import type { SearchRoutesRequest } from "@/src/lib/api/types";

export function buildSearchRequest(
  params: URLSearchParams
): SearchRoutesRequest | null {
  const from = params.get("from")?.trim() ?? "";
  const to = params.get("to")?.trim() ?? "";
  const travelDate = params.get("date")?.trim() ?? "";
  const minSeats = Number.parseInt(params.get("seats") ?? "", 10);

  if (
    !from ||
    !to ||
    !/^\d{4}-\d{2}-\d{2}$/.test(travelDate) ||
    Number.isNaN(minSeats) ||
    minSeats < 1
  ) {
    return null;
  }
  return { from, to, travelDate, minSeats };
}
