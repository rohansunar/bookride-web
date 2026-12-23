"use client";

import NoticeState from "@/src/components/ui/NoticeState";
import { bookingsStore } from "@/src/features/bookings/store";

/** Shown when the customer goes back to a step after their seats are already held. */
export default function HeldSeatsNotice({ bookingId }: { bookingId: string }) {
  const saved = bookingsStore.useValue();
  const submitted = saved?.some((booking) => booking.id === bookingId);

  return (
    <NoticeState
      icon={submitted ? "success" : "seat"}
      title={submitted ? "Booking submitted" : "Your seats are reserved"}
      message={
        submitted
          ? "Your payment details have been sent to the operator for verification."
          : "Your seats are already held under these details. Complete the payment to confirm your booking."
      }
      action={{
        href: "/book/payment-confirmation",
        label: submitted ? "View booking" : "Continue to payment",
      }}
      secondaryAction={{ href: "/", label: "Back to Home" }}
    />
  );
}
