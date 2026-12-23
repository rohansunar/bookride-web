import { z } from "zod";
import { seatMapSchema } from "@/src/features/seat-map/schema";

const text = z.string().min(1);

const pointSchema = z.object({ id: text, name: text });

export const seatLayoutResponseSchema = z.object({
  vehicle: z.object({
    trip_id: text,
    vehicle_id: text,
    vehicle_name: text,
    plate_no: text,
    seat_map: seatMapSchema,
    /** Optional drawing of the vehicle uploaded by the platform admin. */
    seat_layout_image_url: z.string().nullish(),
    from_stop_id: text,
    to_stop_id: text,
    seats: z.array(
      z.object({
        seat_code: text,
        booked: z.boolean(),
        total_price: z.number().nullable(),
      })
    ),
    pickup_points: z.array(pointSchema),
    dropoff_points: z.array(pointSchema),
  }),
});

export type SeatLayout = z.infer<typeof seatLayoutResponseSchema>["vehicle"];
export type VehicleSeat = SeatLayout["seats"][number];

export interface SeatLayoutParams {
  vehicle_id: string;
  trip_id: string;
  from_stop_order: number;
  to_stop_order: number;
  travel_date: string;
}

export const customerSchema = z.object({
  name: z.string().trim().min(1, "Please enter your full name.").max(120),
  phone: z
    .string()
    .trim()
    .max(30)
    .refine((value) => {
      const digits = value.replace(/\D/g, "");
      const national =
        digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;
      return /^[6-9]\d{9}$/.test(national);
    }, "Enter a valid 10-digit Indian mobile number."),
  email: z.string().trim().max(254).pipe(z.email("Enter a valid email address.")),
});

export type Customer = z.infer<typeof customerSchema>;

export interface CreateBookingRequest {
  trip_id: string;
  pickup_stop_id: string;
  dropoff_stop_id: string;
  pickup_point_id: string;
  dropoff_point_id: string;
  travel_date: string;
  seat_codes: string[];
  customer_name: string;
  customer_phone: string;
  customer_email: string;
}

export const createBookingResponseSchema = z.object({
  booking_id: text,
  status: text,
  payment_status: text,
  total_amount: z.number(),
});

/** Server-computed review of a seat selection, shown before the seats are held. */
export const bookingSummarySchema = z.object({
  trip_id: text,
  hold_minutes: z.number().int().positive(),
  travel_date: text,
  origin: text,
  destination: text,
  departs_at: z.string().nullable(),
  arrives_at: z.string().nullable(),
  duration_minutes: z.number().nullable(),
  pickup_point: pointSchema,
  dropoff_point: pointSchema,
  operator: z.object({ name: z.string().nullable() }),
  vehicle: z.object({ name: text, plate_no: text }),
  seats: z.object({ count: z.number().int().min(1), codes: z.array(text).min(1) }),
  fare_breakdown: z.object({
    currency: z.literal("INR"),
    items: z.array(z.object({ seat_code: text, amount: z.number() })).min(1),
    total: z.number(),
  }),
  customer: z.object({ name: text, phone: text, email: text }),
});

export const bookingSummaryResponseSchema = z.object({ summary: bookingSummarySchema });

export type BookingSummary = z.infer<typeof bookingSummarySchema>;

export const upiTransactionIdSchema = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9/-]{6,64}$/, "Use 6 to 64 letters, numbers, slashes or hyphens.");

export const paymentResponseSchema = z.object({
  booking_id: text,
  // Optional, and numeric in backends that predate the alphanumeric reference: a payment must never fail on it.
  booking_number: z.union([text, z.number().transform(String)]).nullish(),
  booking_status: text,
  payment_status: text,
});

/** UPI payment request for a held booking. `qr_svg` is an SVG document rendered as an image. */
export const upiPaymentResponseSchema = z.object({
  booking_id: text,
  amount: text,
  currency: z.literal("INR"),
  payee_name: text,
  upi_id: text,
  upi_uri: text,
  qr_svg: text,
  expires_at: text,
  hold_minutes: z.number().int().positive(),
});

export type UpiPayment = z.infer<typeof upiPaymentResponseSchema>;

export const tripSummarySchema = z.object({
  tripId: text,
  from: text,
  to: text,
  travelDate: text,
  departsAt: text,
  arrivesAt: text,
  durationMin: z.number(),
  vehicleName: text,
  plateNo: text,
  operatorName: text,
});

/** Everything gathered between seat selection and payment. */
export const draftSchema = z.object({
  trip: tripSummarySchema,
  pickupStopId: text,
  dropoffStopId: text,
  pickupPoint: pointSchema,
  dropoffPoint: pointSchema,
  seats: z.array(z.object({ code: text, price: z.number() })).min(1),
  customer: customerSchema.nullable(),
  /** Set once the backend holds the seats; cleared if the hold expires. */
  booking: z.object({ id: text, totalAmount: z.number() }).nullable(),
});

export type BookingDraft = z.infer<typeof draftSchema>;

export const seatTotal = (draft: BookingDraft) =>
  draft.seats.reduce((sum, seat) => sum + seat.price, 0);

export function toCreateBookingRequest(
  draft: BookingDraft,
  customer: Customer
): CreateBookingRequest {
  return {
    trip_id: draft.trip.tripId,
    pickup_stop_id: draft.pickupStopId,
    dropoff_stop_id: draft.dropoffStopId,
    pickup_point_id: draft.pickupPoint.id,
    dropoff_point_id: draft.dropoffPoint.id,
    travel_date: draft.trip.travelDate,
    seat_codes: draft.seats.map((seat) => seat.code),
    customer_name: customer.name,
    customer_phone: customer.phone,
    customer_email: customer.email,
  };
}
