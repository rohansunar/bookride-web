import { describe, expect, it } from "vitest";
import {
  DEFAULT_BOOKING_FILTERS,
  hasActiveFilters,
  hasInvalidDateRange,
  toBookingsQuery,
} from "./booking-filters";

describe("toBookingsQuery", () => {
  it("sends no narrowing for the default filters", () => {
    expect(toBookingsQuery(DEFAULT_BOOKING_FILTERS)).toEqual({
      vehicleId: null,
      from: null,
      to: null,
      state: null,
    });
  });

  it("passes each chosen filter through", () => {
    expect(
      toBookingsQuery({
        vehicleId: "v1",
        from: "2027-01-01",
        to: "2027-01-31",
        state: "review",
      }),
    ).toEqual({ vehicleId: "v1", from: "2027-01-01", to: "2027-01-31", state: "review" });
  });
});

describe("hasInvalidDateRange", () => {
  it("flags a travel-to date before travel-from", () => {
    expect(hasInvalidDateRange({ ...DEFAULT_BOOKING_FILTERS, from: "2027-02-01", to: "2027-01-31" })).toBe(true);
  });

  it("accepts one-sided and same-day ranges", () => {
    expect(hasInvalidDateRange({ ...DEFAULT_BOOKING_FILTERS, from: "2027-02-01" })).toBe(false);
    expect(hasInvalidDateRange({ ...DEFAULT_BOOKING_FILTERS, from: "2027-02-01", to: "2027-02-01" })).toBe(false);
  });
});

describe("hasActiveFilters", () => {
  it("is false only for the defaults", () => {
    expect(hasActiveFilters(DEFAULT_BOOKING_FILTERS)).toBe(false);
    expect(hasActiveFilters({ ...DEFAULT_BOOKING_FILTERS, state: "cancelled" })).toBe(true);
  });
});
