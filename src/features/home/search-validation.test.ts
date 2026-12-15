import { describe, expect, it } from "vitest";
import {
  ALL_TOUCHED,
  EMPTY_TOUCHED,
  locationError,
  parseSeatsParam,
  passengersError,
  travelDateError,
  validateSearchForm,
  type SearchFormValues,
} from "./search-validation";
import {
  addDaysLocal,
  isRealCalendarDate,
  todayLocal,
} from "@/src/lib/utils/date";
import { MAX_PASSENGERS } from "@/src/features/booking/search-request";
import { buildSearchRequest } from "@/src/features/booking/search-request";

const validValues: SearchFormValues = {
  from: "Darjeeling",
  to: "Siliguri",
  fromSelected: true,
  toSelected: true,
  travelDate: addDaysLocal(todayLocal(), 7),
  seats: 2,
};

describe("locationError", () => {
  it("requires a value", () => {
    expect(locationError("", true, "From")).toMatch(/select a From/);
    expect(locationError("   ", true, "To")).toMatch(/select a To/);
  });
  it("rejects typed-but-unselected text", () => {
    expect(locationError("Darjeeling", false, "From")).toMatch(/suggestions/);
  });
  it("rejects unknown locations even if flagged selected", () => {
    expect(locationError("Atlantis", true, "From")).toMatch(/suggestions/);
  });
  it("accepts a picked known location", () => {
    expect(locationError("Darjeeling", true, "From")).toBeUndefined();
  });
});

describe("travelDateError", () => {
  it("requires a date", () => {
    expect(travelDateError("")).toMatch(/select a travel date/);
  });
  it("rejects malformed and impossible dates", () => {
    expect(travelDateError("20-12-2026")).toMatch(/valid calendar date/);
    expect(travelDateError("2026-02-30")).toMatch(/valid calendar date/);
    expect(travelDateError("2025-02-29")).toMatch(/valid calendar date/);
  });
  it("accepts leap day on leap years", () => {
    // Calendar-valid; a past date then fails only the past-date rule.
    expect(isRealCalendarDate("2028-02-29")).toBe(true);
    expect(travelDateError("2024-02-29")).toMatch(/past/);
  });
  it("rejects past dates, accepts today and future", () => {
    expect(travelDateError(addDaysLocal(todayLocal(), -1))).toMatch(/past/);
    expect(travelDateError(todayLocal())).toBeUndefined();
    expect(travelDateError(addDaysLocal(todayLocal(), 30))).toBeUndefined();
  });
  it("enforces the configurable advance window", () => {
    expect(travelDateError(addDaysLocal(todayLocal(), 400))).toMatch(
      /within the next/
    );
  });
});

describe("passengersError", () => {
  it("enforces integer bounds 1..MAX", () => {
    expect(passengersError(0)).toBeDefined();
    expect(passengersError(MAX_PASSENGERS + 1)).toBeDefined();
    expect(passengersError(1.5)).toBeDefined();
    expect(passengersError(1)).toBeUndefined();
    expect(passengersError(MAX_PASSENGERS)).toBeUndefined();
  });
});

describe("validateSearchForm", () => {
  it("returns no errors for a valid form", () => {
    expect(validateSearchForm(validValues)).toEqual({});
  });
  it("reports every invalid field at submit", () => {
    const errors = validateSearchForm({
      from: "",
      to: "",
      fromSelected: false,
      toSelected: false,
      travelDate: "2020-01-01",
      seats: 0,
    });
    expect(errors.from).toBeDefined();
    expect(errors.to).toBeDefined();
    expect(errors.travelDate).toBeDefined();
    expect(errors.passengers).toBeDefined();
  });
  it("rejects identical From and To", () => {
    const errors = validateSearchForm({
      ...validValues,
      to: "Darjeeling",
      toSelected: true,
    });
    expect(errors.to).toMatch(/must be different/);
  });
  it("clears the pair error once locations differ", () => {
    const errors = validateSearchForm(validValues);
    expect(errors.to).toBeUndefined();
  });
});

describe("buildSearchRequest (independent URL revalidation)", () => {
  const q = (s: string) => new URLSearchParams(s);
  it("builds a request from valid params", () => {
    expect(
      buildSearchRequest(q("from=A&to=B&date=2026-12-20&seats=2"))
    ).toEqual({ from: "A", to: "B", travelDate: "2026-12-20", minSeats: 2 });
  });
  it("rejects hand-edited invalid params", () => {
    expect(buildSearchRequest(q("from=&to=B&date=2026-12-20&seats=1"))).toBeNull();
    expect(buildSearchRequest(q("from=A&to=a&date=2026-12-20&seats=1"))).toBeNull();
    expect(buildSearchRequest(q("from=A&to=B&date=2026-02-30&seats=1"))).toBeNull();
    expect(buildSearchRequest(q("from=A&to=B&date=2026-12-20&seats=0"))).toBeNull();
    expect(buildSearchRequest(q("from=A&to=B&date=2026-12-20&seats=9"))).toBeNull();
    expect(buildSearchRequest(q("from=A&to=B&date=2026-12-20&seats=abc"))).toBeNull();
    // Non-integer strings must not be silently truncated by parseInt.
    expect(buildSearchRequest(q("from=A&to=B&date=2026-12-20&seats=2.9"))).toBeNull();
    expect(buildSearchRequest(q("from=A&to=B&date=2026-12-20&seats=3abc"))).toBeNull();
  });
});

describe("parseSeatsParam (URL restoration)", () => {
  it("defaults to 1 when the param is missing", () => {
    expect(parseSeatsParam(null)).toBe(1);
  });
  it("restores valid integers 1..8 as-is", () => {
    for (const v of ["1", "4", "8"]) expect(parseSeatsParam(v)).toBe(Number(v));
  });
  it("preserves out-of-policy integers so validation can flag them", () => {
    expect(parseSeatsParam("0")).toBe(0);
    expect(parseSeatsParam("9")).toBe(9);
    expect(parseSeatsParam("-3")).toBe(-3);
    expect(passengersError(parseSeatsParam("9"))).toBeDefined();
    expect(passengersError(parseSeatsParam("0"))).toBeDefined();
  });
  it("returns NaN for malformed values", () => {
    for (const v of ["abc", "3.5", "", "  ", "1e2", "0x10"]) {
      expect(Number.isNaN(parseSeatsParam(v))).toBe(true);
      expect(passengersError(parseSeatsParam(v))).toBeDefined();
    }
  });
});

describe("touched state constants", () => {
  it("starts untouched and can mark all fields", () => {
    expect(Object.values(EMPTY_TOUCHED).every((v) => v === false)).toBe(true);
    expect(Object.values(ALL_TOUCHED).every((v) => v === true)).toBe(true);
  });
});
