// Shared parsing/validation for the booking-flow query params carried
// between /book/seat → /book/details → /book/summary →
// /book/payment-confirmation → /bookings/track.
//
// These params are a UI/demo contract only — they are NOT a booking
// record and must never be treated as server-authoritative state.
// Customer PII (name/phone/email) is never part of this contract.

export interface BookingContext {
  from: string;
  to: string;
  date: string; // YYYY-MM-DD
  seats: number; // requested passenger count
  seatCodes: string[];
  fare: number; // INR, sum of selected seat prices
  boarding: string;
  dropoff: string;
  tripId: string;
  vehicleId: string;
  fromStopOrder: number | null;
  toStopOrder: number | null;
  vehicleName: string;
  operatorName: string;
  plateNo: string;
  departsAt: string;
  arrivesAt: string;
  durationMin: number | null;
}

const REQUIRED_KEYS = [
  "from",
  "to",
  "date",
  "seat_codes",
  "fare",
  "boarding",
  "dropoff",
];

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function optionalInt(raw: string | null): number | null {
  if (raw === null || raw.trim() === "") return null;
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) ? n : null;
}

// Returns a validated BookingContext, or null when required params are
// missing or numeric fields are malformed. A null result means the page
// should show its "missing context" restart prompt.
export function parseBookingContext(
  params: Pick<URLSearchParams, "get">
): BookingContext | null {
  for (const key of REQUIRED_KEYS) {
    if (!params.get(key)) return null;
  }

  const date = params.get("date") ?? "";
  if (!DATE_RE.test(date)) return null;

  const seatCodes = (params.get("seat_codes") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (seatCodes.length === 0) return null;

  const fare = Number(params.get("fare"));
  if (!Number.isFinite(fare) || fare <= 0) return null;

  const seats = optionalInt(params.get("seats"));
  if (seats !== null && seats < 1) return null;

  const durationMin = optionalInt(params.get("duration_min"));

  return {
    from: params.get("from") ?? "",
    to: params.get("to") ?? "",
    date,
    seats: seats ?? seatCodes.length,
    seatCodes,
    fare,
    boarding: params.get("boarding") ?? "",
    dropoff: params.get("dropoff") ?? "",
    tripId: params.get("trip_id") ?? "",
    vehicleId: params.get("vehicle_id") ?? "",
    fromStopOrder: optionalInt(params.get("from_stop_order")),
    toStopOrder: optionalInt(params.get("to_stop_order")),
    vehicleName: params.get("vehicle_name") ?? "",
    operatorName: params.get("operator_name") ?? "",
    plateNo: params.get("plate_no") ?? "",
    departsAt: params.get("departs_at") ?? "",
    arrivesAt: params.get("arrives_at") ?? "",
    durationMin,
  };
}
