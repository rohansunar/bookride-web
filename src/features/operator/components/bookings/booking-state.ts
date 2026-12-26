import type { BookingListState, OperatorBooking } from "@/src/features/operator/types";

/**
 * Where a booking is in payment review, or null when the operator does not see it.
 * Unpaid, rejected and expired bookings are never listed.
 */
export function bookingListState(
  booking: Pick<OperatorBooking, "payment_status" | "status">,
): BookingListState | null {
  if (booking.payment_status === "submitted") return "review";
  if (booking.payment_status === "verified")
    return booking.status === "cancelled" ? "cancelled" : "confirmed";
  return null;
}

export const BOOKING_STATE_META: Record<
  BookingListState,
  { label: string; className: string }
> = {
  review: { label: "Awaiting review", className: "bg-amber-50 text-amber-800" },
  confirmed: { label: "Confirmed", className: "bg-emerald-50 text-emerald-800" },
  cancelled: { label: "Cancelled after payment", className: "bg-red-50 text-red-700" },
};
