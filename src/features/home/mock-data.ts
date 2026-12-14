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

// Selection shape a future locations API should return: a stable
// canonical id plus the display name. Fixture ids are derived from the
// name only until a real API exists — never treat them as backend ids.
export interface LocationOption {
  id: string;
  name: string;
}

export const LOCATION_OPTIONS: LocationOption[] = LOCATIONS.map((name) => ({
  id: `fixture-${name.toLowerCase().replace(/\s+/g, "-")}`,
  name,
}));
