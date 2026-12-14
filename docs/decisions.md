# WAYO — Decision Log

## 2026-09 — Home route and navigation placeholders

- Home lives at `/home` via the `(customer)` route group; post-login screen, currently unprotected (no auth exists).
- Bottom nav label is "Bookings" (overrides the Figma "My Bookings" variant label).
- Boarding/Bookings/Profile nav items are placeholders — no approved destinations.

## 2026-12-12 — Private Cab deferred; pickup moved after seat selection

- Private Cab backend is not available. `/book/private` is a Coming Soon screen that makes **no API calls** and must not reuse `search-available-routes` or display shared results as private.
- Pickup-point selection was removed from the homepage search form. Required order: search → results → ride → seat selection → pickup selection. Pickup is never sent in the search request (the API has no such field).
- `/book/seat` implements the real Figma seat-selection screen (node `5:25`) backed by `GET /get-vehicle-seats` — its response schema was verified against a live call. Seat layout derives from `seat_rows`; "D" marks the driver (non-bookable). No vehicle-category tabs are shown because no category field exists in the API.
- Boarding/drop-off selection lives on `/book/seat` after seat selection. No customer stops API is documented, so stop options come from `src/features/booking/mock-booking.ts` (`mockStopsFor`) and are explicitly labelled "Demo stops (mock data)". Real stop data requires the pending customer stops contract; fixtures must be replaced, not treated as production data.
- `/book/seat` Continue navigates to `/book/details` (Figma `1:573`) carrying seat codes, fare, stops and trip context via query params — no reservation is claimed.
- `/book/details` validates name/phone/email client-side. Fields start empty (no demo prefill); submitted details are stored in `sessionStorage` only and never sent to a backend.
- `/book/summary` implements Figma `1:311` "Trip Summary & Pay" / Booking Confirmation. Real data only: itinerary times/duration, boarding/drop-off (demo stops, labelled), operator/vehicle/plate, seat codes, fare — all carried via query params (vehicle/operator/times added to the param chain). Figma elements without backend data (booking reference, driver profile/rating, KYC badge, co-passenger names, fee breakdown, payment icon) are omitted or demo-labelled rather than fabricated. Confirm & Pay stays disabled — no booking/payment API exists.
- `/book/payment-confirmation` implements the Figma `4:10` Payment Success layout as a **demo/pending** page: real booking params only; "PAID", booking reference, PNR, verified-driver and fee-split elements are replaced with pending/demo equivalents because no payment or booking-confirmation API exists. All action buttons are disabled. Reached via an explicit "Preview payment confirmation (demo)" link on `/book/summary` — the real Confirm & Pay CTA stays disabled.
- `/book/pickup` remains a blocked placeholder, unreachable via the normal UI. A `seat` query param is not accepted as proof of seat selection.

## 2026-12-13 — Operator workspace

- Operator routes use `/operator/login`, `/operator/auth/callback`, `/operator/dashboard`, `/operator/bookings`, `/operator/vehicles`, `/operator/trips`, and `/operator/trips/[tripId]`.
- Google OAuth follows the `car-seat-booking` Supabase SSR flow: server callback exchanges the code, calls `provision_current_user_operator`, and refreshes the session so the operator claim is present. Browser/server/proxy clients use `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Add the local site and `/operator/auth/callback` URL to the Supabase Auth redirect allowlist. Edge Function JWT and operator permission checks remain authoritative.
- Operator writes use the supplied `operator-vehicles`, `operator-trips`, `operator-trip-stops`, and `operator-trip-fares` contracts. Booking payments use the `payment_status` enum (`not_submitted`, `submitted`, `verified`, `rejected`); operators with `bookings.payment_review` may verify or reject submitted payments through `operator-vehicle-bookings`. The dashboard counts future service dates and submitted payments by paging bookings for each vehicle.
- Location and vehicle-layout pickers read the Supabase Data API catalogs. Locations are constrained by `locations_select` RLS. `vehicle_layouts` currently has no RLS policy in the supplied schema and only contains shared layout definitions; access still depends on the project's Data API grants.
- Figma screens were not accessible through the available browser tool; the operator UI follows the existing WAYO frontend styles and responsive conventions pending visual review.

## 2026-12-14 — Stops and fares are reached from Vehicles

- "Trips & fares" was removed from the operator menu. Each vehicle row has "Manage stops & fares", which opens `/operator/trips?vehicle_id=…`; stops and fares are then managed per trip.
- The dashboard's "Trips, stops & fares" quick link still opens the unfiltered trip list.
- Operator reads and writes use TanStack `useQuery` and `useMutation`.
