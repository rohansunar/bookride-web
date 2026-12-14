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
- Passenger count semantics: the `seats` URL param is the **requested passenger count**. It maps to the search API's `minSeats` field (minimum available seats filter) AND is the **exact** number of seats the customer must select on `/book/seat` (one seat per passenger) before Continue is enabled. If seat data reloads and a selected seat becomes booked/unavailable, it is automatically dropped from the selection — fare and count always derive from currently-available seats.
- Booking-context params are parsed and validated by `parseBookingContext()` (`src/features/booking/booking-context.ts`) — shared by `/book/summary`, `/book/payment-confirmation` and `/bookings/track`. It rejects missing required keys, malformed dates (`YYYY-MM-DD`), empty `seat_codes`, non-numeric/`<=0` `fare`, invalid `seats`, and non-integer stop orders/duration. These params are a **UI/demo contract only — not server-authoritative booking state**; a real booking state model is pending backend APIs.
- `/book/details` validates name/phone/email client-side. Fields start empty (no demo prefill) but are **restored from `sessionStorage` when navigating back** so entered details are not lost; submitted details are stored in `sessionStorage` only and never sent to a backend.
- `/book/summary` implements Figma `1:311` "Trip Summary & Pay" / Booking Confirmation. Real data only: itinerary times/duration, boarding/drop-off (demo stops, labelled), operator/vehicle/plate, seat codes, fare — all carried via query params (vehicle/operator/times added to the param chain). Figma elements without backend data (booking reference, driver profile/rating, KYC badge, co-passenger names, fee breakdown, payment icon) are omitted or demo-labelled rather than fabricated.
- The "Confirm & Pay" CTA on `/book/summary` is enabled as **demo navigation only** → `/book/payment-confirmation` with the same booking params. The footer explicitly states no payment is processed and no seat is reserved; no fake payment gateway or success simulation exists.
- `/book/payment-confirmation` implements the Figma `4:10` Payment Success layout as a **demo/pending** page: real booking params only; "PAID", booking reference, PNR, verified-driver and fee-split elements are replaced with pending/demo equivalents because no payment or booking-confirmation API exists. "View My Bookings" → `/bookings`; "Open Boarding Pass & Track Ride" → `/bookings/track`.
- `/bookings` implements Figma `1:502` My Bookings with Upcoming/Completed/Cancelled tabs over **demo fixtures** (`src/features/bookings/mock-bookings.ts`) — demo IDs and statuses are illustrative, not real bookings; no bookings API is documented. Demo bookings reuse the booking-flow query params so they can deep-link into `/book/summary` and `/bookings/track`.
- `/bookings/track` implements Figma `1:419` Live Ride Tracking as an honest demo: boarding-pass placeholder, operator/vehicle/itinerary cards, and an explicit "tracking unavailable" banner. No map, GPS, driver location, ETA or trip progress is fabricated. Its sticky CTA sits above the fixed bottom nav (66px offset) to avoid overlap.
- `/book/details` remains a separate page (approved decision): demo form only, sessionStorage persistence with back-navigation restore, empty initial fields, no API submit.
- Bottom nav keeps all four items visible: Home and Bookings are enabled links; Boarding and Profile render visibly disabled (`aria-disabled`, `opacity-50`, `cursor-not-allowed`, "Coming soon" tooltip) and never navigate.
- Home search validation: travel date must be `YYYY-MM-DD` and not in the past (`min` attribute + submit check against local today); seats capped at 8 (UI sanity limit pending backend passenger rules). `buildSearchRequest` also rejects malformed dates.
- Missing/invalid booking-context screens across `/book/details`, `/book/summary`, `/book/payment-confirmation` and `/bookings/track` share the `NoticeState` component (`src/components/shared/`) for consistent wording, spacing and link styling.

## 2026-12-14 — Home page validation & security hardening

- **Location selection is explicit**: From/To count as chosen only when picked from the suggestion list (`fromSelected`/`toSelected` flags). Any manual edit clears the flag; typed-but-unselected text is rejected at submit with an inline hint. Suggestions come from `LOCATION_OPTIONS` (`{id, name}`) in `mock-data.ts` — fixture ids are placeholders for a future locations API that must supply canonical ids + names. Empty suggestion lists show a "No matching locations" status; inputs are capped at 80 chars.
- **Strict date validation**: `isRealCalendarDate` (`src/lib/utils/date.ts`) rejects impossible dates (e.g. Feb 30) using local-time construction — no UTC shift. Today-or-future enforced via local `todayLocal()`; `min` attribute set; validated on change AND before navigation. Max advance booking is configurable via `NEXT_PUBLIC_WAYO_MAX_ADVANCE_BOOKING_DAYS` (default 365) pending backend rules.
- **Passenger count**: `MAX_PASSENGERS = 8` in `search-request.ts` is a temporary frontend policy pending backend confirmation. Stepper disables at bounds; revalidated before navigation. `seats` maps to API `minSeats` (availability filter), not a booking count.
- **`buildSearchRequest` independently revalidates** hand-edited `/book/search` URLs: non-empty distinct locations, real calendar date, seats integer 1–8.
- **Booking modes**: only Shared/Private exist. Private Cab CTA is labelled "Private Cab — Coming Soon" and navigates only to the `/book/private` preview — no private search flow. `RouteSearchCard` remounts on mode switch (`key={mode}`) so validation state never leaks.
- **Submission safety**: `submitting` flag blocks duplicate navigation; params go through `URLSearchParams` (proper encoding); no PII/credentials in URLs.
- **API hardening**: both live clients use `AbortSignal.timeout(10s)` with a distinct "Request timed out" error; existing field-level response validation retained; errors never expose server internals; fixture/live modes unchanged. No auth mechanism added — none documented.
- **Home content honesty**: Popular Routes cards carry a "Demo" badge (illustrative fares/counts, not live availability); avatar alt text no longer implies a real identity; the header bookings icon links to `/bookings`.
- Client-side validation is UX only — **backend remains authoritative** for all booking rules.

## 2026-12-14 — Hybrid form validation (Home search)

- Validation split into three layers: pure helpers (`src/features/home/search-validation.ts` — per-field + cross-field + whole-form, framework-free and unit-tested), the React component (touched/submitted state + display timing), and `buildSearchRequest` (independent revalidation of URL params — never trusts the form).
- **Timing**: location errors appear on blur (typing alone doesn't mark touched — the amber "select a suggestion" hint covers in-progress typing; once touched, errors update live on change and clear immediately when corrected). Date/passenger fields mark touched on change. Submit marks ALL fields touched and revalidates everything before navigation.
- **No validation library added** — the rule set is small, cross-field logic is trivial, and the helpers are pure functions already unit-tested with vitest (15 tests, `npm test`, `vitest.config.ts` added). Zod/RHF would add bundle weight without benefit at this scale; revisit if forms grow.
- Accessibility: `aria-invalid` + `aria-describedby` link inputs to error messages; errors use consistent red styling near their fields; no errors on initial load; `role="alert"`-style submit feedback via visible errors; autocomplete keyboard nav preserved.
- Interactive states verified via CDP-driven headless Chrome (initial, submit-errors, blur-error, date-error, seats-max, valid→navigation).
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
