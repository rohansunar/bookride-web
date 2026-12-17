// Booking-flow query params carried between /book/details → /book/summary →
// /book/payment-confirmation → /bookings/track.
//
// These params are a UI/demo contract only — they are NOT a booking
// record and must never be treated as server-authoritative state.
// Customer PII (name/phone/email) is never part of this contract.
import { z } from "zod";

const required = z.string().min(1);
const text = z.string().nullable().transform((value) => value ?? "");
const optionalInt = z
  .string()
  .nullable()
  .transform((value) => {
    const n = Number.parseInt(value ?? "", 10);
    return Number.isFinite(n) ? n : null;
  });

const BookingContextSchema = z.object({
  from: required,
  to: required,
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  seats: optionalInt.pipe(z.number().min(1).nullable()),
  seatCodes: required
    .transform((value) => value.split(",").map((s) => s.trim()).filter(Boolean))
    .pipe(z.array(z.string()).min(1)),
  fare: required.transform(Number).pipe(z.number().positive()),
  boarding: required,
  dropoff: required,
  tripId: text,
  vehicleId: text,
  fromStopOrder: optionalInt,
  toStopOrder: optionalInt,
  vehicleName: text,
  operatorName: text,
  plateNo: text,
  departsAt: text,
  arrivesAt: text,
  durationMin: optionalInt,
});

export type BookingContext = Omit<z.infer<typeof BookingContextSchema>, "seats"> & {
  seats: number;
};

// Returns null when required params are missing or malformed; the page then
// shows its "missing context" restart prompt.
export function parseBookingContext(
  params: Pick<URLSearchParams, "get">
): BookingContext | null {
  const parsed = BookingContextSchema.safeParse({
    from: params.get("from"),
    to: params.get("to"),
    date: params.get("date"),
    seats: params.get("seats"),
    seatCodes: params.get("seat_codes"),
    fare: params.get("fare"),
    boarding: params.get("boarding"),
    dropoff: params.get("dropoff"),
    tripId: params.get("trip_id"),
    vehicleId: params.get("vehicle_id"),
    fromStopOrder: params.get("from_stop_order"),
    toStopOrder: params.get("to_stop_order"),
    vehicleName: params.get("vehicle_name"),
    operatorName: params.get("operator_name"),
    plateNo: params.get("plate_no"),
    departsAt: params.get("departs_at"),
    arrivesAt: params.get("arrives_at"),
    durationMin: params.get("duration_min"),
  });
  if (!parsed.success) return null;

  const { seats, seatCodes } = parsed.data;
  return { ...parsed.data, seats: seats ?? seatCodes.length };
}
