import { describe, expect, it } from "vitest";
import { blankTrip } from "./trip-form";

describe("blankTrip", () => {
  it("starts as a trip that runs every day", () => {
    expect(blankTrip("v").operating_days).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });
});
