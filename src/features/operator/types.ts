export type VehicleStatus =
  | "draft"
  | "pending"
  | "approved"
  | "active"
  | "suspended";

export type OperatorVehicle = {
  id: string;
  operator_id: string;
  plate_no: string;
  status: VehicleStatus;
  seat_count: number;
  vehicle_layout_id: string;
};

export type VehicleLayout = {
  id: string;
  name: string;
  seat_count: number;
  seat_rows: string[][];
};

export type OperatorTrip = {
  id: string;
  operator_id: string;
  vehicle_id: string;
  driver_user_id: string | null;
  departs_at: string | null;
  arrives_at: string | null;
  operating_days: number[] | null;
  time_zone: string;
  status: "draft" | "scheduled" | "completed" | "cancelled";
};

export type OperatorStop = {
  id: string;
  trip_id: string;
  location_id: string;
  stop_order: number;
  arrives_at: string | null;
  departs_at: string | null;
  arrives_time: string | null;
  departs_time: string | null;
};

export type OperatorLocation = { id: string; name: string; city: string };

export type TripFareRoute = {
  from_stop_order: number;
  to_stop_order: number;
  seats: Array<{ seat_code: string; price: number | null }>;
};

export type TripFareData = {
  layout: Pick<VehicleLayout, "id" | "seat_count" | "seat_rows"> | null;
  fares: TripFareRoute[];
};

export type OperatorBooking = { id: string; service_date: string };

export type ApiError = Error & { status?: number };
