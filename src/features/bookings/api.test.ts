import { afterEach, describe, expect, it, vi } from "vitest";
import { findBooking } from "./api";
import { bookingReferenceSchema } from "./schema";

const response = {
  booking: {
    id: "booking-1",
    booking_number: "7K3M9Q2X",
    status: "confirmed",
    payment_status: "submitted",
    total_amount: 1750,
    service_date: "2026-12-20",
    trip: {
      trip_id: "trip-1",
      origin: "Darjeeling",
      destination: "Siliguri",
      departs_at: "2026-12-20T00:30:00.000Z",
      arrives_at: "2026-12-20T05:00:00.000Z",
      duration_minutes: 270,
      operator: { name: "Operator", phone: "9845010001", email: "ops@example.com" },
      vehicle: { name: "Van", plate_no: "WB-1" },
    },
    seats: { count: 1, codes: ["2A"] },
    pickup_point: { id: "p1", name: "Chowk Bazaar" },
    dropoff_point: { id: "p2", name: "NJP" },
    payment: { transaction_id: "123456789012" },
  },
};

afterEach(() => vi.restoreAllMocks());

describe("find booking API", () => {
  it("normalizes and validates booking references", () => {
    expect(bookingReferenceSchema.parse(" 7k3m9q2x ")).toBe("7K3M9Q2X");
    expect(bookingReferenceSchema.safeParse("7K3M9Q2").success).toBe(false);
    expect(bookingReferenceSchema.safeParse("70K3M9Q2").success).toBe(false);
  });

  it("calls the find-booking endpoint with the reference", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response(JSON.stringify(response)));

    await expect(findBooking("7K3M9Q2X")).resolves.toEqual(response.booking);

    const url = new URL(String(fetchMock.mock.calls[0]?.[0]));
    expect(url.pathname).toBe("/functions/v1/find-booking");
    expect(url.searchParams.get("reference")).toBe("7K3M9Q2X");
  });

  it("rejects malformed responses", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ booking: { id: "missing-fields" } }))
    );

    await expect(findBooking("7K3M9Q2X")).rejects.toThrow(
      "Unexpected response from server."
    );
  });

  it("surfaces the not-found error from the backend", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({ error: "Booking not found. Check the booking reference and try again." }),
        { status: 404 }
      )
    );

    await expect(findBooking("7K3M9Q2X")).rejects.toThrow(
      "Booking not found. Check the booking reference and try again."
    );
  });
});
