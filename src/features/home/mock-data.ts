// TEMPORARY development data — NOT backend-supported locations.
// Replace with a real locations API when the backend contract is supplied.
// Used only until a locations endpoint exists; do not treat as production data.

export const LOCATIONS = [
  "Bengaluru",
  "Mysuru",
  "Mumbai",
  "Pune",
  "Delhi",
  "Jaipur",
  "Goa",
  "Hyderabad",
  "Chennai",
  "Kochi",
  "Mangalore",
  "Hubballi",
  "Belagavi",
  "Shivamogga",
  "Udupi",
  "Tumkur",
  "Darjeeling",
  "Siliguri",
];

export const MOCK_PICKUPS: Record<string, string[]> = {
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
  Hyderabad: ["LB Nagar – ORR", "Secunderabad Station – North Exit", "Gachibowli – Financial District"],
  Chennai: ["Guindy – CMBT", "Egmore Station – Main Entrance", "OMR – Sholinganallur"],
  Kochi: ["Ernakulam Junction – Platform 2", "Cochin Airport – Arrival", "Kakkanad – Infopark"],
  Mangalore: ["Mangalore Central – Platform 1", "Kudroli – Hampankatta"],
  Hubballi: ["Hubballi City Bus Stand", "Railway Station – Main Exit"],
  Belagavi: ["Belagavi City Bus Stand", "Railway Station – Platform 2"],
  Shivamogga: ["Shivamogga Bus Stand", "Railway Station – City Exit"],
  Udupi: ["Udupi Bus Stand – Krishna Market", "Railway Station – Main Exit"],
  Tumkur: ["Tumkur Bus Stand – Central", "Railway Station – Platform 1"],
  Darjeeling: ["Darjeeling Mall – Chowrasta", "NJP Station – Main Exit", "Darjeeling Himalayan Railway Station"],
  Siliguri: ["Siliguri Junction – Platform 1", "Bagdogra Airport – Arrival", "Hill Cart Road – Central"],
};
