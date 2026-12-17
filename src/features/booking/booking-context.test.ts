import { describe, expect, it } from "vitest";
import { DEMO_BOOKINGS, demoBookingQuery } from "@/src/features/bookings/mock-bookings";
import { parseBookingContext } from "./booking-context";

const demo = () => new URLSearchParams(demoBookingQuery(DEMO_BOOKINGS[1]));

describe("parseBookingContext", () => {
  it("parses URL strings into typed values", () => {
    expect(parseBookingContext(demo())).toMatchObject({
      seats: 2,
      seatCodes: ["R1", "R2"],
      fare: 2899,
      durationMin: 190,
      fromStopOrder: null,
    });
  });

  it("defaults the seat count to the number of seat codes", () => {
    const params = demo();
    params.delete("seats");
    expect(parseBookingContext(params)?.seats).toBe(2);
  });

  it.each([
    ["from", ""],
    ["date", "20-12-2026"],
    ["seat_codes", ","],
    ["fare", "abc"],
    ["fare", "0"],
    ["seats", "0"],
  ])("rejects %s=%j", (key, value) => {
    const params = demo();
    params.set(key, value);
    expect(parseBookingContext(params)).toBeNull();
  });
});
