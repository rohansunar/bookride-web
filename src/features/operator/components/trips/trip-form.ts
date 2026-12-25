import type { OperatorTrip } from "@/src/features/operator/types";

export type TripForm = {
  id: string;
  vehicle_id: string;
  operating_days: number[] | null;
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
  operating_days: null,
  time_zone: "Asia/Kolkata",
});

export function fromTrip(trip: OperatorTrip): TripForm {
  return {
    id: trip.id,
    vehicle_id: trip.vehicle_id,
    operating_days: trip.operating_days,
    time_zone: trip.time_zone,
  };
}
