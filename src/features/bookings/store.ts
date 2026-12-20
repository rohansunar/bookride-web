import { z } from "zod";
import { tripSummarySchema } from "@/src/features/booking/schema";
import { createJsonStore } from "@/src/lib/storage/json-store";

// There is no customer bookings API yet, so this device remembers what it
// booked. No name, phone or email is stored here.
const savedBookingSchema = z.object({
  id: z.string(),
  // Optional so bookings saved before references existed still load.
  reference: z.string().optional(),
  trip: tripSummarySchema,
  seatCodes: z.array(z.string()),
  totalAmount: z.number(),
  pickup: z.string(),
  dropoff: z.string(),
  status: z.string(),
  paymentStatus: z.string(),
});

export type SavedBooking = z.infer<typeof savedBookingSchema>;

export const bookingsStore = createJsonStore(
  "wayo_bookings",
  z.array(savedBookingSchema),
  "local"
);

export function saveBooking(booking: SavedBooking) {
  const others = (bookingsStore.get() ?? []).filter((item) => item.id !== booking.id);
  bookingsStore.set([booking, ...others]);
}
