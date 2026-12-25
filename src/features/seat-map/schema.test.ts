import { describe, expect, it } from "vitest";
import { bookableSeatCodes, seatMapSchema, vehicleLayoutSchema, withSeatPositions } from "./schema";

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

describe("withSeatPositions", () => {
  const seat = (code: string, position: "none" | "window" = "none") =>
    ({ type: "seat", code, position, facing: "forward" }) as const;
  const driver = { type: "driver", facing: "forward" } as const;
  const space = { type: "space" } as const;
  const positions = (rows: Parameters<typeof withSeatPositions>[0]["rows"]) =>
    withSeatPositions({ rows }).rows.map((row) =>
      row.flatMap((cell) => (cell.type === "seat" ? [cell.position] : [])),
    );

  it("puts row ends by a window and inner seats in the middle", () => {
    expect(
      positions([
        [seat("1A"), driver],
        [seat("2A"), seat("2B"), seat("2C")],
        [seat("3A"), seat("3B"), seat("3C"), seat("3D")],
      ]),
    ).toEqual([
      ["window"],
      ["window", "middle", "window"],
      ["window", "middle", "middle", "window"],
    ]);
  });

  it("marks an inner seat beside a gap as aisle", () => {
    expect(positions([[seat("1A"), seat("1B"), space, seat("1C")]])).toEqual([
      ["window", "aisle", "window"],
    ]);
  });

  it("keeps a layout that already has positions", () => {
    expect(positions([[seat("1A"), seat("1B", "window")]])).toEqual([["none", "window"]]);
  });
});
