import type { OperatorTrip } from "@/src/features/operator/types";

export type TripForm = {
  id: string;
  vehicle_id: string;
  operating_days: number[];
  time_zone: string;
};

export const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export const blankTrip = (vehicleId = ""): TripForm => ({
  id: "",
  vehicle_id: vehicleId,
  operating_days: WEEKDAYS.map((_, index) => index + 1),
  time_zone: "Asia/Kolkata",
});

export function fromTrip(trip: OperatorTrip): TripForm {
  return {
    id: trip.id,
    vehicle_id: trip.vehicle_id,
    // Only repeating trips can be edited; see TripCard.
    operating_days: trip.operating_days ?? [],
    time_zone: trip.time_zone,
  };
}
