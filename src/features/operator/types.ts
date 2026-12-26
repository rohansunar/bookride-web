import type { VehicleLayout } from "@/src/features/seat-map/schema";

export type { VehicleLayout };

export type VehicleStatus = "draft" | "pending" | "approved" | "active" | "suspended";

export type OperatorVehicle = {
  id: string;
  operator_id: string;
  plate_no: string;
  status: VehicleStatus;
  seat_count: number;
  vehicle_layout_id: string;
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
  /** Active catalog points of the stop's location. Only the stop list returns them. */
  points: StopPoint[];
};

export type StopPoint = { id: string; name: string; selected: boolean };

export type TripFareRoute = {
  from_stop_order: number;
  to_stop_order: number;
  seats: Array<{ seat_code: string; price: number | null }>;
};

export type TripFareData = {
  layout: Pick<VehicleLayout, "id" | "seat_count" | "seat_map"> | null;
  fares: TripFareRoute[];
};

export type BookingPaymentStatus = "not_submitted" | "submitted" | "verified" | "rejected";
export type BookingStatus = "pending" | "confirmed" | "cancelled";

/**
 * The bookings an operator can see, by where they are in payment review:
 * awaiting review, confirmed, or cancelled after the payment was verified.
 */
export type BookingListState = "review" | "confirmed" | "cancelled";

/** Filters for the bookings list. Dates are travel dates (YYYY-MM-DD), inclusive. */
export type BookingListFilters = {
  from?: string | null;
  to?: string | null;
  state?: BookingListState | null;
};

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
  /** Sent only with a rejection; shown to the customer. */
  rejectionReason?: string;
};

export type SubscriptionStatus =
  "pending_payment" | "payment_submitted" | "active" | "rejected" | "expired" | "cancelled";

export type SubscriptionPlan = {
  id: string;
  name: string;
  months: number;
  base_price: number;
  discount_percent: number;
  /** What the operator pays: base_price less discount_percent. 0 means free. */
  price: number;
};

export type OperatorSubscription = {
  id: string;
  vehicle_id: string;
  plan_id: string;
  plan_name: string;
  months: number;
  discount_percent: number;
  amount: number;
  status: SubscriptionStatus;
  payment_submitted_at: string | null;
  starts_at: string | null;
  ends_at: string | null;
  created_at: string;
};

/** UPI request for an unpaid subscription. `qr_svg` is an SVG document rendered as an image. */
export type SubscriptionPayment = {
  subscription_id: string;
  plan_name: string;
  months: number;
  plate_no: string;
  amount: string;
  currency: "INR";
  payee_name: string;
  upi_id: string;
  upi_uri: string;
  qr_svg: string;
};

export type VehicleFields = { plate_no: string; vehicle_layout_id: string };
export type TripFields = { operating_days: number[]; time_zone: string };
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
