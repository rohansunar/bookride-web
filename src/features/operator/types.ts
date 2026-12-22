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


export type TripFareRoute = {
  from_stop_order: number;
  to_stop_order: number;
  seats: Array<{ seat_code: string; price: number | null }>;
};

export type TripFareData = {
  layout: Pick<VehicleLayout, "id" | "seat_count" | "seat_rows"> | null;
  fares: TripFareRoute[];
};

export type BookingPaymentStatus = "not_submitted" | "submitted" | "verified" | "rejected";
export type BookingStatus = "pending" | "confirmed" | "cancelled";

export type OperatorBooking = {
  id: string;
  booking_number: number | string;
  service_date: string;
  status: BookingStatus;
  payment_status: BookingPaymentStatus;
  upi_transaction_id: string | null;
  total_amount: number | string;
  created_at: string;
  customer: { name: string; email: string | null; phone: string | null } | null;
  pickup: { location: { name: string } | null } | null;
  dropoff: { location: { name: string } | null } | null;
  seats: Array<{ seat_code: string; segment_no: number; active: boolean }>;
  trip: { vehicle_id: string };
};

export type OperatorBookingListItem = OperatorBooking & {
  vehicle: Pick<OperatorVehicle, "id" | "plate_no">;
};

export type ReviewBookingPaymentInput = {
  vehicleId: string;
  bookingId: string;
  decision: "confirm" | "reject";
};


export type VehicleFields = { plate_no: string; vehicle_layout_id: string };
export type TripFields = { operating_days: number[] | null; time_zone: string };
export type StopFields = {
  location_id: string;
  arrives_at: string | null;
  departs_at: string | null;
  arrives_time: string | null;
  departs_time: string | null;
};
export type FareKey = {
  vehicle_id: string;
  trip_id: string;
  from_stop_order: number;
  to_stop_order: number;
  seat_code: string;
};

export type OperatorStatus = "pending" | "approved" | "suspended";

export type OperatorProfile = {
  id: string;
  display_name: string | null;
  phone: string | null;
  upi_id: string | null;
  status: OperatorStatus;
  created_at: string;
};

export type OperatorProfileInput = {
  display_name: string;
  phone: string | null;
  upi_id: string | null;
};
