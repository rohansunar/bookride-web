import { describe, expect, it } from "vitest";
import {
  ALL_TOUCHED,
  EMPTY_TOUCHED,
  locationError,
  passengersError,
  travelDateError,
  locationSuggestions,
  MAX_ADVANCE_DAYS,
  validateSearchForm,
  type SearchFormValues,
} from "./validation";
import { addDaysLocal, isRealCalendarDate, todayLocal } from "@/src/lib/utils/date";
import { MAX_PASSENGERS, buildSearchRequest } from "./schema";

const KNOWN_LOCATIONS = [
  { id: "1", name: "Darjeeling" },
  { id: "2", name: "Gangtok" },
  { id: "3", name: "Siliguri" },
];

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
    expect(locationError("Darjeeling", false, "From", KNOWN_LOCATIONS)).toMatch(/suggestions/);
  });
  it("rejects unknown locations even if flagged selected", () => {
    expect(locationError("Atlantis", true, "From", KNOWN_LOCATIONS)).toMatch(/suggestions/);
  });
  it("accepts a picked known location", () => {
    expect(locationError("Darjeeling", true, "From", KNOWN_LOCATIONS)).toBeUndefined();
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
    expect(travelDateError(addDaysLocal(todayLocal(), MAX_ADVANCE_DAYS))).toBeUndefined();
  });
  it("enforces the configurable advance window", () => {
    expect(travelDateError(addDaysLocal(todayLocal(), MAX_ADVANCE_DAYS + 1))).toMatch(
      /within the next/,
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

describe("buildSearchRequest (POST body validation)", () => {
  const body = { from: "A", to: "B", travelDate: "2026-12-20", minSeats: 2 };
  it("builds a request from a valid body", () => {
    expect(buildSearchRequest(body)).toEqual(body);
  });
  it.each([
    { from: "" },
    { to: "a" },
    { travelDate: "2026-02-30" },
    { minSeats: 0 },
    { minSeats: MAX_PASSENGERS + 1 },
    { minSeats: 2.5 },
    { minSeats: "2" },
  ])("rejects %j", (override) => {
    expect(buildSearchRequest({ ...body, ...override })).toBeNull();
  });
});

describe("touched state constants", () => {
  it("starts untouched and can mark all fields", () => {
    expect(Object.values(EMPTY_TOUCHED).every((v) => v === false)).toBe(true);
    expect(Object.values(ALL_TOUCHED).every((v) => v === true)).toBe(true);
  });
});

describe("locationSuggestions", () => {
  const list = [{ name: "Darjeeling" }, { name: "Gangtok" }, { name: "Siliguri" }];

  it("lists every location when nothing is typed", () => {
    expect(locationSuggestions(list, "", "")).toEqual(["Darjeeling", "Gangtok", "Siliguri"]);
  });

  it("matches anywhere in the name, ignoring case and spaces around the text", () => {
    expect(locationSuggestions(list, "  GANG ", "")).toEqual(["Gangtok"]);
    expect(locationSuggestions(list, "ling", "")).toEqual(["Darjeeling"]);
  });

  it("leaves out the location chosen in the other field", () => {
    expect(locationSuggestions(list, "", "siliguri")).toEqual(["Darjeeling", "Gangtok"]);
  });
});
