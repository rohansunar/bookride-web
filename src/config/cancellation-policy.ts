// Cancellation policy shown in the ride card popup. Wording supplied by the
// product owner. Two rules (the last two points) still NEEDS CONFIRMATION: their
// booking-time conditions overlap as written. Each entry is one short point.
export const CANCELLATION_POLICY: { title: string; points: string[] } | null = {
  title: "Cancellation policy",
  points: [
    "A ticket cannot be cancelled after the scheduled vehicle departure time from the first boarding point.",
    "Cancellation charges are calculated per seat.",
    "Cancelled 24 hours or more before travel: a cancellation charge of Rs 100 per seat + 5% GST applies.",
    "Cancelled within 24 hours but at least 12 hours before travel: a cancellation charge of Rs 200 per seat + 5% GST applies.",
    "Cancelled within 12 hours of travel, booked within 1 hour from now: a cancellation charge of Rs 200 per seat + 5% GST applies.",
    "Cancelled within 12 hours of travel, booked before 1 hour from now: 100% of the fare is non-refundable.",
  ],
};
