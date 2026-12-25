import { z } from "zod";

// Mirrors the seat_map JSON in the database (see car-seat-booking/supabase/schemas/tables/12a_seat_maps.sql).
// Rows list cells front to back; rows may differ in length. Only "seat" cells are bookable.

export const seatPositionSchema = z.enum(["window", "middle", "aisle", "none"]);
export const seatFacingSchema = z.enum(["forward", "backward", "left", "right"]);

export const seatCellSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("seat"),
    code: z.string().min(1),
    position: seatPositionSchema,
    facing: seatFacingSchema,
  }),
  z.object({ type: z.literal("driver"), facing: seatFacingSchema }),
  z.object({ type: z.literal("space") }),
]);

const storedSeatMapSchema = z.object({
  rows: z.array(z.array(seatCellSchema)),
});

export const seatMapSchema = storedSeatMapSchema.transform((map) => withSeatPositions(map));

export const vehicleLayoutSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  seat_count: z.number().int(),
  seat_map: seatMapSchema,
});

export type SeatPosition = z.infer<typeof seatPositionSchema>;
export type SeatFacing = z.infer<typeof seatFacingSchema>;
export type SeatCell = z.infer<typeof seatCellSchema>;
export type SeatMap = z.infer<typeof storedSeatMapSchema>;
export type VehicleLayout = z.infer<typeof vehicleLayoutSchema>;

/**
 * Fills in window / middle / aisle for a layout that has no positions at all, which is
 * how layouts are stored until someone sets them. The two ends of a row are by a
 * window; an inner seat next to a gap is an aisle seat, any other inner seat is middle.
 * A layout with even one position set is returned unchanged: it is taken as authoritative.
 */
export function withSeatPositions(map: SeatMap): SeatMap {
  const cells = map.rows.flat();
  if (cells.some((cell) => cell.type === "seat" && cell.position !== "none")) return map;
  return {
    rows: map.rows.map((row) =>
      row.map((cell, index) => {
        if (cell.type !== "seat") return cell;
        const atEnd = index === 0 || index === row.length - 1;
        const byGap = row[index - 1]?.type === "space" || row[index + 1]?.type === "space";
        return { ...cell, position: atEnd ? "window" : byGap ? "aisle" : "middle" };
      }),
    ),
  };
}

/** Codes of bookable seats in seat order. Driver and gap cells are excluded. */
export function bookableSeatCodes(map: SeatMap): string[] {
  return map.rows.flatMap((row) =>
    row.flatMap((cell) => (cell.type === "seat" ? [cell.code] : [])),
  );
}
