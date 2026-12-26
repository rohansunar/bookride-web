import { describe, expect, it } from "vitest";
import { parseFare } from "./fare-input";
import { stopFormError, stopTimes, stopToForm, toStopFields } from "./stop-form";
import type { OperatorStop } from "@/src/features/operator/types";

const stop: OperatorStop = {
  id: "s",
  trip_id: "t",
  location_id: "l",
  stop_order: 1,
  arrives_at: null,
  departs_at: null,
  arrives_time: "09:00:00",
  departs_time: null,
  points: [],
};

describe("stop form", () => {
  it("shows only the times that are set", () => {
    expect(stopTimes(stop, true)).toBe("Arrives 09:00");
    expect(stopTimes({ ...stop, departs_time: "09:15:00" }, true)).toBe(
      "Arrives 09:00 · Departs 09:15",
    );
  });

  it("sends times of day for repeating trips", () => {
    expect(toStopFields(stopToForm(stop, true), true)).toMatchObject({
      arrives_time: "09:00",
      departs_time: null,
      arrives_at: null,
    });
  });

  it("keeps the instant of a one-time trip through the form", () => {
    const at = "2027-03-01T03:30:00.000Z";
    const form = stopToForm({ ...stop, arrives_at: at }, false);
    expect(toStopFields(form, false)).toMatchObject({ arrives_at: at, arrives_time: null });
  });
});

describe("parseFare", () => {
  it("accepts rupees with up to two decimals", () => {
    expect(parseFare("0")).toBe(0);
    expect(parseFare("250.5")).toBe(250.5);
  });

  it.each(["", " ", "-1", "abc", "1.234"])("rejects %j", (text) => {
    expect(parseFare(text)).toBeNull();
  });
});

describe("stopFormError", () => {
  const base = {
    location_id: "l",
    arrives_at: null,
    departs_at: null,
    arrives_time: null,
    departs_time: null,
  };

  it("accepts a one-time stop with only a departure, as route search expects for the first stop", () => {
    expect(stopFormError({ ...base, departs_at: "2027-03-01T09:00:00.000Z" }, false)).toBeNull();
  });

  it("accepts a repeating stop with only an arrival time", () => {
    expect(stopFormError({ ...base, arrives_time: "09:00" }, true)).toBeNull();
  });

  it("requires at least one time", () => {
    expect(stopFormError(base, false)).toMatch(/Enter/);
    expect(stopFormError(base, true)).toMatch(/Enter/);
  });

  it("rejects a departure before the arrival on a one-time trip", () => {
    expect(
      stopFormError(
        { ...base, arrives_at: "2027-03-01T10:00:00.000Z", departs_at: "2027-03-01T09:00:00.000Z" },
        false,
      ),
    ).toMatch(/cannot be before/);
  });
});
