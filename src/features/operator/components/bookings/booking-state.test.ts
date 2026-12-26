import { describe, expect, it } from "vitest";
import { bookingListState } from "./booking-state";

describe("bookingListState", () => {
  it("shows a submitted payment as awaiting review", () => {
    expect(bookingListState({ payment_status: "submitted", status: "confirmed" })).toBe("review");
  });

  it("shows a verified payment as confirmed while the booking runs", () => {
    expect(bookingListState({ payment_status: "verified", status: "confirmed" })).toBe("confirmed");
  });

  it("shows a verified payment on a cancelled booking as cancelled after payment", () => {
    expect(bookingListState({ payment_status: "verified", status: "cancelled" })).toBe("cancelled");
  });

  it("hides bookings whose payment is unpaid or rejected", () => {
    expect(bookingListState({ payment_status: "not_submitted", status: "pending" })).toBeNull();
    expect(bookingListState({ payment_status: "rejected", status: "cancelled" })).toBeNull();
  });
});
