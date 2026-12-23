import { describe, expect, it } from "vitest";
import { bookableSeatCodes, seatMapSchema, vehicleLayoutSchema } from "./schema";

const map = {
  rows: [
    [
      { type: "driver", facing: "forward" },
      { type: "space" },
      { type: "seat", code: "1A", position: "window", facing: "forward" },
    ],
    [
      { type: "seat", code: "2A", position: "middle", facing: "forward" },
      { type: "seat", code: "2B", position: "aisle", facing: "forward" },
    ],
  ],
};

describe("seat map schema", () => {
  it("accepts drivers, gaps and seats with position and facing", () => {
    expect(seatMapSchema.safeParse(map).success).toBe(true);
  });

  it("rejects an unknown cell type", () => {
    const bad = { rows: [[{ type: "table" }]] };
    expect(seatMapSchema.safeParse(bad).success).toBe(false);
  });

  it("rejects a seat without a position", () => {
    const bad = { rows: [[{ type: "seat", code: "1A", facing: "forward" }]] };
    expect(seatMapSchema.safeParse(bad).success).toBe(false);
  });

  it("lists only bookable seats, in seat order", () => {
    expect(bookableSeatCodes(seatMapSchema.parse(map))).toEqual(["1A", "2A", "2B"]);
  });

  it("validates a catalog layout", () => {
    const layout = { id: "l1", name: "Van", seat_count: 3, seat_map: map };
    expect(vehicleLayoutSchema.safeParse(layout).success).toBe(true);
    expect(vehicleLayoutSchema.safeParse({ ...layout, seat_map: undefined }).success).toBe(false);
  });
});
