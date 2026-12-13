import type {
  GetVehicleSeatsParams,
  SearchRoutesRequest,
  SearchRoutesResponse,
  VehicleSeatsData,
} from "./types";

// SAMPLE DATA — mirrors the example response in APIs (1).md.
// Returned only for the documented Darjeeling → Siliguri sample route.
// Not live backend availability.
const SAMPLE_ROUTES: SearchRoutesResponse = {
  routes: [
    {
      trip_id: "50000000-0000-4000-8000-000000000001",
      operator_id: "20000000-0000-4000-8000-000000000001",
      operator_name: "Himalayan Valley Travels",
      vehicle_id: "40000000-0000-4000-8000-000000000001",
      vehicle_name: "WB-73A-1001",
      plate_no: "WB-73A-1001",
      trip_origin: "Darjeeling",
      trip_destination: "Siliguri",
      trip_departs_at: "2026-12-06T00:30:00+00:00",
      trip_arrives_at: "2026-12-06T05:00:00+00:00",
      from_stop_order: 1,
      to_stop_order: 4,
      travel_date: "2026-12-06",
      travel_time_minutes: 270,
      available_seat_count: 4,
    },
  ],
};

const norm = (s: string) => s.trim().toLowerCase();

export function searchRoutesFixture(
  request: SearchRoutesRequest
): SearchRoutesResponse {
  const matchesSample =
    norm(request.from) === "darjeeling" && norm(request.to) === "siliguri";
  return matchesSample ? SAMPLE_ROUTES : { routes: [] };
}

// SAMPLE DATA — mirrors the verified live GET /get-vehicle-seats response
// shape for the fixture trip. Not live backend availability.
const SAMPLE_SEATS: VehicleSeatsData = {
  trip_id: "50000000-0000-4000-8000-000000000001",
  vehicle_id: "40000000-0000-4000-8000-000000000001",
  plate_no: "WB-73A-1001",
  seat_count: 5,
  seat_rows: [["1A", "D"], ["2A", "2B", "2C"]],
  from_stop_order: 1,
  to_stop_order: 4,
  seats: [
    { seat_code: "1A", booked: true, total_price: 1600 },
    { seat_code: "2A", booked: true, total_price: 1750 },
    { seat_code: "2B", booked: true, total_price: 1600 },
    { seat_code: "2C", booked: false, total_price: 1550 },
  ],
};

export function vehicleSeatsFixture(
  params: GetVehicleSeatsParams
): VehicleSeatsData {
  const matches =
    params.trip_id === SAMPLE_SEATS.trip_id &&
    params.vehicle_id === SAMPLE_SEATS.vehicle_id;
  if (!matches) {
    throw new Error("No fixture seats for this vehicle.");
  }
  return SAMPLE_SEATS;
}
