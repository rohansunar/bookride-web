import { describe, expect, it } from "vitest";
import { pointsSummary } from "./stop-points";

const point = (name: string, selected: boolean) => ({ id: name, name, selected });

describe("pointsSummary", () => {
  it("lists the selected points", () => {
    expect(pointsSummary([point("Mall", true), point("Station", false)])).toBe("Mall");
    expect(pointsSummary([point("Mall", true), point("Station", true)])).toBe("Mall, Station");
  });

  it("falls back to every point when none is selected", () => {
    expect(pointsSummary([point("Mall", false)])).toBe("All points in this location (default)");
  });

  it("says when the catalog has no points", () => {
    expect(pointsSummary([])).toContain("can't be booked online");
  });
});
