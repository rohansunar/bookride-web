// DEMO / FIXTURE DATA — NOT backend records.
// Boarding/drop-off stops and customer profile used only until the
// customer-facing stops/profile APIs are documented. Do not submit
// MOCK_PROFILE or these stops as real booking data.

export const MOCK_STOPS: Record<string, string[]> = {
  Bengaluru: [
    "Indiranagar Metro Gate 2 (Transit Hub)",
    "MG Road – Church Street",
    "Kempegowda Airport – T2",
    "Electronic City – Phase 1",
  ],
  Mysuru: [
    "Mysuru Bus Stand – Platform 3",
    "Railway Station – Main Exit",
    "DV Hall – City Center",
  ],
  Mumbai: [
    "Bandra West – Linking Road",
    "Andheri – Infinity Mall",
    "CSMT – Platform 5",
    "Airport T2 – Pickup Bay",
  ],
  Pune: [
    "Hinjewadi Phase 1 – Wakad Bridge",
    "Pune Station – East Exit",
    "Baner – Balewadi Stadium",
  ],
  Delhi: [
    "IGI Airport T3 – Departure Curb",
    "Connaught Place – Gate 6",
    "Karol Bagh – Ajmal Khan Road",
  ],
  Jaipur: [
    "Jaipur Junction – Platform 1",
    "MI Road – GPO",
    "Airport – Arrival Forecourt",
  ],
  Goa: ["Mapusa Bus Stand", "Panaji – Bus Stand", "Margao Railway Station"],
  Hyderabad: [
    "LB Nagar – ORR",
    "Secunderabad Station – North Exit",
    "Gachibowli – Financial District",
  ],
  Chennai: ["Guindy – CMBT", "Egmore Station – Main Entrance", "OMR – Sholinganallur"],
  Kochi: [
    "Ernakulam Junction – Platform 2",
    "Cochin Airport – Arrival",
    "Kakkanad – Infopark",
  ],
  Mangalore: ["Mangalore Central – Platform 1", "Kudroli – Hampankatta"],
  Hubballi: ["Hubballi City Bus Stand", "Railway Station – Main Exit"],
  Belagavi: ["Belagavi City Bus Stand", "Railway Station – Platform 2"],
  Shivamogga: ["Shivamogga Bus Stand", "Railway Station – City Exit"],
  Udupi: ["Udupi Bus Stand – Krishna Market", "Railway Station – Main Exit"],
  Tumkur: ["Tumkur Bus Stand – Central", "Railway Station – Platform 1"],
  Darjeeling: [
    "Darjeeling Mall – Chowrasta",
    "Darjeeling Bus Stand",
    "NJP Station – Main Exit",
    "Darjeeling Himalayan Railway Station",
  ],
  Siliguri: [
    "Siliguri Junction – Platform 1",
    "Siliguri Tenzing Norgay Bus Terminus",
    "Bagdogra Airport – Arrival",
    "Hill Cart Road – Central",
  ],
};

export function mockStopsFor(city: string): string[] {
  return MOCK_STOPS[city.trim()] ?? [];
}

export const MOCK_PROFILE = {
  name: "Demo Customer",
  phone: "9876543210",
  email: "demo@example.com",
} as const;
