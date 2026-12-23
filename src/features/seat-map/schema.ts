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

export const seatMapSchema = z.object({
  rows: z.array(z.array(seatCellSchema)),
});

export const vehicleLayoutSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  seat_count: z.number().int(),
  seat_map: seatMapSchema,
});

export type SeatPosition = z.infer<typeof seatPositionSchema>;
export type SeatFacing = z.infer<typeof seatFacingSchema>;
export type SeatCell = z.infer<typeof seatCellSchema>;
export type SeatMap = z.infer<typeof seatMapSchema>;
export type VehicleLayout = z.infer<typeof vehicleLayoutSchema>;

/** Codes of bookable seats in seat order. Driver and gap cells are excluded. */
export function bookableSeatCodes(map: SeatMap): string[] {
  return map.rows.flatMap((row) =>
    row.flatMap((cell) => (cell.type === "seat" ? [cell.code] : [])),
  );
}
