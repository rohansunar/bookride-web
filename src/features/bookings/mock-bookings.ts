// DEMO / FIXTURE DATA — NOT backend records.
// Sample bookings used only until a customer bookings API is documented.
// IDs are demo labels, statuses are illustrative — never treat as real
// bookings, payments or confirmations.

export type DemoBookingStatus = "upcoming" | "completed" | "cancelled";

export interface DemoBooking {
  demoId: string;
  status: DemoBookingStatus;
  from: string;
  to: string;
  date: string;
  departsAt: string;
  arrivesAt: string;
  durationMin: number;
  vehicleName: string;
  operatorName: string;
  plateNo: string;
  seatCodes: string[];
  fare: number;
  boarding: string;
  dropoff: string;
}

export const DEMO_BOOKINGS: DemoBooking[] = [
  {
    demoId: "DEMO-001",
    status: "upcoming",
    from: "Darjeeling",
    to: "Siliguri",
    date: "2026-12-20",
    departsAt: "2026-12-20T06:30:00Z",
    arrivesAt: "2026-12-20T09:40:00Z",
    durationMin: 170,
    vehicleName: "Toyota Innova Crysta",
    operatorName: "Hill Routes",
    plateNo: "WB-73A-1001",
    seatCodes: ["2C"],
    fare: 1550,
    boarding: "Darjeeling Bus Stand",
    dropoff: "Siliguri Junction – Platform 1",
  },
  {
    demoId: "DEMO-002",
    status: "upcoming",
    from: "Bengaluru",
    to: "Mysuru",
    date: "2026-12-22",
    departsAt: "2026-12-22T06:30:00Z",
    arrivesAt: "2026-12-22T09:40:00Z",
    durationMin: 190,
    vehicleName: "Maruti Ertiga",
    operatorName: "CityLine Cabs",
    plateNo: "KA-05-MJ-2210",
    seatCodes: ["R1", "R2"],
    fare: 2899,
    boarding: "Indiranagar Metro Gate 2",
    dropoff: "Mysuru Bus Stand – Platform 3",
  },
  {
    demoId: "DEMO-003",
    status: "completed",
    from: "Pune",
    to: "Mumbai",
    date: "2026-11-28",
    departsAt: "2026-11-28T07:00:00Z",
    arrivesAt: "2026-11-28T11:30:00Z",
    durationMin: 270,
    vehicleName: "Honda City Sedan",
    operatorName: "Express Route",
    plateNo: "MH-12-AB-3345",
    seatCodes: ["F1"],
    fare: 1899,
    boarding: "Hinjewadi Phase 1",
    dropoff: "CSMT – Platform 5",
  },
  {
    demoId: "DEMO-004",
    status: "cancelled",
    from: "Delhi",
    to: "Jaipur",
    date: "2026-11-15",
    departsAt: "2026-11-15T06:00:00Z",
    arrivesAt: "2026-11-15T10:30:00Z",
    durationMin: 270,
    vehicleName: "Toyota Innova Crysta",
    operatorName: "Royal Cabs",
    plateNo: "DL-8C-AB-1122",
    seatCodes: ["2A"],
    fare: 2199,
    boarding: "IGI Airport T3",
    dropoff: "Jaipur Junction – Platform 1",
  },
];

// Same param names the booking flow already uses — lets demo bookings
// deep-link into /book/summary and /bookings/track without a second
// source of truth.
export function demoBookingQuery(b: DemoBooking) {
  return new URLSearchParams({
    from: b.from,
    to: b.to,
    date: b.date,
    seats: String(b.seatCodes.length),
    trip_id: b.demoId,
    vehicle_id: "demo",
    seat_codes: b.seatCodes.join(","),
    fare: String(b.fare),
    boarding: b.boarding,
    dropoff: b.dropoff,
    vehicle_name: b.vehicleName,
    operator_name: b.operatorName,
    plate_no: b.plateNo,
    departs_at: b.departsAt,
    arrives_at: b.arrivesAt,
    duration_min: String(b.durationMin),
  }).toString();
}
