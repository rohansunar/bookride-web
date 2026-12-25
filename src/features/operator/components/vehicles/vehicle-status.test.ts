import { describe, expect, it } from "vitest";
import { NOT_APPROVED_HINT, VEHICLE_STATUS_META, canToggleBookings } from "./vehicle-status";

describe("canToggleBookings", () => {
  it("allows switching only for approved and active vehicles", () => {
    expect(canToggleBookings("approved")).toBe(true);
    expect(canToggleBookings("active")).toBe(true);
    expect(canToggleBookings("draft")).toBe(false);
    expect(canToggleBookings("pending")).toBe(false);
    expect(canToggleBookings("suspended")).toBe(false);
  });

  it("explains every status that cannot be switched", () => {
    for (const status of ["draft", "pending", "suspended"] as const) {
      expect(NOT_APPROVED_HINT[status]).toBeTruthy();
    }
  });
});

describe("VEHICLE_STATUS_META", () => {
  it("has a label for every status", () => {
    for (const status of ["draft", "pending", "approved", "active", "suspended"] as const) {
      expect(VEHICLE_STATUS_META[status].label).toBeTruthy();
    }
  });
});
