import { z } from "zod";

export const bookingReferencePattern = /^[A-HJ-NP-Z2-9]{8}$/;

export function normalizeBookingReference(value: string): string {
  return value.trim().toUpperCase();
}

export const bookingReferenceSchema = z
  .string()
  .transform(normalizeBookingReference)
  .refine(
    (value) => bookingReferencePattern.test(value),
    "Enter a valid 8-character booking reference (letters and numbers, excluding 0, O, 1 and I)."
  );

const text = z.string().min(1);
const pointSchema = z.object({ id: text, name: text });

export const foundBookingSchema = z.object({
  id: text,
  booking_number: text,
  status: text,
  payment_status: text,
  total_amount: z.number(),
  service_date: text,
  trip: z.object({
    trip_id: text,
    origin: text,
    destination: text,
    departs_at: z.string().nullable(),
    arrives_at: z.string().nullable(),
    duration_minutes: z.number().nullable(),
    operator: z.object({
      name: z.string().nullable(),
      phone: z.string().nullable(),
      email: z.string().nullable(),
    }),
    vehicle: z.object({ name: text, plate_no: text }),
  }),
  seats: z.object({ count: z.number().int().min(1), codes: z.array(text).min(1) }),
  pickup_point: pointSchema.nullable(),
  dropoff_point: pointSchema.nullable(),
  payment: z.object({
    transaction_id: z.string().nullable(),
  }),
});

export const bookingLookupResponseSchema = z.object({ booking: foundBookingSchema });

export type FoundBooking = z.infer<typeof foundBookingSchema>;
