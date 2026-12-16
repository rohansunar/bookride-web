export interface SearchRoutesRequest {
  from: string;
  to: string;
  travelDate: string;
  minSeats: number;
}

export interface RouteResult {
  trip_id: string;
  operator_id: string;
  operator_name: string;
  vehicle_id: string;
  vehicle_name: string;
  plate_no: string;
  trip_origin: string;
  trip_destination: string;
  trip_departs_at: string;
  trip_arrives_at: string;
  from_stop_order: number;
  to_stop_order: number;
  travel_date: string;
  travel_time_minutes: number;
  available_seat_count: number;
}

export interface SearchRoutesResponse {
  routes: RouteResult[];
}

// Verified against live GET /get-vehicle-seats response (2026-12-12).
export interface VehicleSeat {
  seat_code: string;
  booked: boolean;
  total_price: number | null;
}

export interface VehicleSeatsData {
  trip_id: string;
  vehicle_id: string;
  plate_no: string;
  seat_count: number;
  seat_rows: string[][];
  from_stop_order: number;
  to_stop_order: number;
  seats: VehicleSeat[];
}

export interface VehicleSeatsResponse {
  vehicle: VehicleSeatsData;
}

export interface GetVehicleSeatsParams {
  vehicle_id: string;
  trip_id: string;
  from_stop_order: number;
  to_stop_order: number;
  travel_date: string;
}
