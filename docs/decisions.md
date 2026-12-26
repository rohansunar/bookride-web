# WAYO — Decision Log

## 2026-09 — Home route and navigation placeholders

- Home search lives at `/` via the `(public)` route group; currently unprotected (no auth exists).
- Bottom nav label is "Bookings" (overrides the Figma "My Bookings" variant label).
- Boarding/Bookings nav items are placeholders — no approved destinations. The Profile nav item was removed (no approved destination).

## 2026-12-12 — Private Cab deferred; pickup moved after seat selection

- Private Cab backend is not available. `/book/private` is a Coming Soon screen that makes **no API calls** and must not reuse `search-available-routes` or display shared results as private.
- Pickup-point selection was removed from the homepage search form. Required order: search → results → ride → seat selection → pickup selection. Pickup is never sent in the search request (the API has no such field).
- `/book/seat` implements the real Figma seat-selection screen (node `5:25`) backed by `GET /get-vehicle-seats` — its response schema was verified against a live call. Seat layout derives from `seat_rows`; "D" marks the driver (non-bookable). No vehicle-category tabs are shown because no category field exists in the API.
- Boarding/drop-off selection lives on `/book/seat` after seat selection. No customer stops API is documented, so stop options come from `src/features/booking/mock-booking.ts` (`mockStopsFor`) and are explicitly labelled "Demo stops (mock data)". Real stop data requires the pending customer stops contract; fixtures must be replaced, not treated as production data.
- `/book/seat` Continue navigates to `/book/details` (Figma `1:573`) carrying seat codes, fare, stops and trip context via query params — no reservation is claimed.
- Passenger count semantics: the `seats` URL param maps only to the search API's `minSeats` field (minimum available seats filter). It no longer fixes the booking size. On `/book/seat` the customer selects any number of seats from 1 up to the lower of `MAX_PASSENGERS` (8) and the bookable seats on that ride, and the total is the sum of the selected seats' fares for the pickup/drop-off pair (same figure the booking RPC totals). Continue is enabled once at least one seat and both stops are chosen. If seat data reloads and a selected seat becomes booked/unavailable, it is automatically dropped from the selection — fare and count always derive from currently-available seats. NEEDS CONFIRMATION: whether the selection should be capped at the searched count or at `MAX_PASSENGERS`.
- Booking-context params are parsed and validated by `parseBookingContext()` (`src/features/booking/booking-context.ts`) — shared by `/book/summary` and `/book/payment-confirmation`. It rejects missing required keys, malformed dates (`YYYY-MM-DD`), empty `seat_codes`, non-numeric/`<=0` `fare`, invalid `seats`, and non-integer stop orders/duration. These params are a **UI/demo contract only — not server-authoritative booking state**; a real booking state model is pending backend APIs.
- `/book/details` validates name/phone/email client-side. Fields start empty (no demo prefill) but are **restored from `sessionStorage` when navigating back** so entered details are not lost; submitted details are stored in `sessionStorage` only and never sent to a backend.
- `/book/summary` implements Figma `1:311` "Trip Summary & Pay" / Booking Confirmation. Real data only: itinerary times/duration, boarding/drop-off (demo stops, labelled), operator/vehicle/plate, seat codes, fare — all carried via query params (vehicle/operator/times added to the param chain). Figma elements without backend data (booking reference, driver profile/rating, KYC badge, co-passenger names, fee breakdown, payment icon) are omitted or demo-labelled rather than fabricated.
- The "Confirm & Pay" CTA on `/book/summary` is enabled as **demo navigation only** → `/book/payment-confirmation` with the same booking params. The footer explicitly states no payment is processed and no seat is reserved; no fake payment gateway or success simulation exists.
- `/book/payment-confirmation` implements the Figma `4:10` Payment Success layout as a **demo/pending** page: real booking params only; "PAID", booking reference, PNR, verified-driver and fee-split elements are replaced with pending/demo equivalents because no payment or booking-confirmation API exists. "View My Bookings" → `/bookings`.
- `/bookings` implements Figma `1:502` My Bookings with Upcoming/Completed/Cancelled tabs over **demo fixtures** (`src/features/bookings/mock-bookings.ts`) — demo IDs and statuses are illustrative, not real bookings; no bookings API is documented. Demo bookings reuse the booking-flow query params so they can deep-link into `/book/summary`.
- `/bookings/track` (Figma `1:419` Live Ride Tracking, boarding-pass view) was REMOVED. It is no longer routed, and the "Open Boarding Pass" button and "View ticket" action that led to it are gone. The earlier notes below describe the removed page: boarding-pass placeholder, operator/vehicle/itinerary cards, and an explicit "tracking unavailable" banner. No map, GPS, driver location, ETA or trip progress is fabricated. Its sticky CTA sits above the fixed bottom nav (66px offset) to avoid overlap.
- `/book/details` remains a separate page (approved decision): demo form only, sessionStorage persistence with back-navigation restore, empty initial fields, no API submit.
- Bottom nav shows two items: Home and Bookings, both enabled links. The disabled Boarding placeholder was removed.
- Home search validation: travel date must be `YYYY-MM-DD` and not in the past (`min` attribute + submit check against local today); seats capped at 8 (UI sanity limit pending backend passenger rules). `buildSearchRequest` also rejects malformed dates.
- Missing/invalid booking-context screens across `/book/details`, `/book/summary`, `/book/payment-confirmation` share the `NoticeState` component (`src/components/shared/`) for consistent wording, spacing and link styling.

## 2026-12-14 — Home page validation & security hardening

- **Location selection is explicit**: From/To count as chosen only when picked from the suggestion list (`fromSelected`/`toSelected` flags). Any manual edit clears the flag; typed-but-unselected text is rejected at submit with an inline hint. Suggestions come from `LOCATION_OPTIONS` (`{id, name}`) in `mock-data.ts` — fixture ids are placeholders for a future locations API that must supply canonical ids + names. Empty suggestion lists show a "No matching locations" status; inputs are capped at 80 chars.
- **Strict date validation**: `isRealCalendarDate` (`src/lib/utils/date.ts`) rejects impossible dates (e.g. Feb 30) using local-time construction — no UTC shift. Today-or-future enforced via local `todayLocal()`; `min` attribute set; validated on change AND before navigation. Max advance booking is configurable via `NEXT_PUBLIC_MAX_ADVANCE_BOOKING_DAYS` (default 15) pending backend rules.
- **Passenger count**: `MAX_PASSENGERS = 8` in `search/schema.ts` is a temporary frontend policy pending backend confirmation. Stepper disables at bounds; revalidated before navigation. `seats` maps to API `minSeats` (availability filter), not a booking count; the booking size is chosen on `/book/seat`.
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

## 2026-12-15 — Live Supabase integration verified

- `.env.local` created (gitignored via `.env*`) with `NEXT_PUBLIC_WAYO_API_MODE=live` + the documented functions base URL. Only public `NEXT_PUBLIC_*` config; no secrets in browser code.
- **`POST /search-available-routes` verified live**: request `{from,to,travelDate,minSeats}` → `{routes:[{trip_id,operator_id,operator_name,vehicle_id,vehicle_name,plate_no,trip_origin,trip_destination,trip_departs_at,trip_arrives_at,from_stop_order,to_stop_order,travel_date,travel_time_minutes,available_seat_count}]}`. End-to-end UI test returned a real route (Darjeeling→Siliguri, "Swift Desire"/"Himalayan Valley Travels"); unsupported city pairs return an honest empty state.
- **No customer-facing locations endpoint is documented or verified** — autocomplete remains on fixture `LOCATION_OPTIONS`. Required future contract: function returning active locations with canonical `id` + display `name` (shape already matches `LocationOption`). Do not substitute the operator stops API.
- `get-vehicle-seats` live call with fixture IDs correctly errors — real seat data requires real `trip_id`/`vehicle_id` from live search results (already the flow).

## 2026-12-15 — Search retry & no-results UX fixes

- **Root cause of stuck Search button**: `submitting` was a `useState` flag set before `router.push`; Next.js App Router preserves client state when restoring a page via back/forward navigation, so the flag stayed `true` forever. Fixed by replacing it with `useTransition`'s `isPending` — tied to the navigation lifecycle, it resets when navigation commits and is `false` when the page state is later restored.
- Home `RouteSearchCard` now prefills From/To/date/seats from URL params on mount (`/?from=…&to=…&date=…&seats=…`). Prefilled locations count as selected only if they match a known fixture location (`isKnownLocation` exported from `search-validation.ts`). Preserved component state still covers back/forward returns; params cover fresh mounts (e.g. "Edit Search").
- `/book/search` empty state now names the route/date, states the required seat count ("at least N available seats"), and offers an **Edit Search** action linking to `/?{original params}`. The backend response has no field distinguishing "no routes" from "no routes with enough seats" — the copy covers both without inventing availability. Header back arrow and error-state link also carry the params.
- Verified via CDP journey (live mode): seats=8 → honest empty state → Edit Search restores all values → seats=2 → real results ("Swift Desire", 4 seats left) → browser Back → button enabled, values preserved → resubmit works. Network failure (CDP `Fetch.failRequest`) and malformed JSON (`Fetch.fulfillRequest`) both show the error state; Retry recovers. `seats` param still maps to backend `minSeats` only — never auto-reduced.

## 2026-12-15 — Guaranteed Home search-state restoration

- On valid Shared Cab submit, `window.history.replaceState` rewrites the `/` history entry to `/?from&to&date&seats` before `router.push` to results (Next.js native History API integration — verified: `history.length` grows by exactly 1, zero root RSC/document requests, no duplicate entries). Browser Back therefore always lands on a param-carrying URL, so the form restores **even if the page segment remounts** instead of being state-preserved. URL-only; no localStorage/sessionStorage.
- Restoration touched-state is per-field: initial `touched` is computed by running `validateSearchForm` on the restored values — only fields that actually fail show errors. Valid restores are silent; fresh `/` (no params) stays clean; incomplete params (e.g. `?from=` only) flag just the missing field.
- Prefilled locations count as selected only via `isKnownLocation`; seats params outside 1–8 fall back to 1 (never silently kept out-of-policy); date param used as-is so invalid dates surface validation errors rather than being silently replaced.
- All `/book/search` exit links (Edit Search, header back, error state) carry the same params.

## 2026-12-15 — Production-readiness audit fixes

- **Invalid `seats` URL param no longer silently clamps**: `parseSeatsParam` (pure, in `search-validation.ts`) preserves explicit integers as-is (0, 9, -3 → validation error shown, value displayed honestly) and returns `NaN` for malformed values ("3.5", "abc" → "—" display + error). Missing param still defaults to 1. Steppers recover `NaN` to a valid count. Verified live: `seats=9`→"9 Seats"+error, `seats=abc`→"—"+error, `seats=3`→clean.
- Passenger error now associated via `aria-describedby="passengers-error"` on both stepper buttons.
- New `src/lib/api/search.test.ts`: 7 unit tests with mocked fetch — contract payload, success, empty, non-2xx (no server-detail leakage), malformed JSON, invalid structure, network error, timeout mapping. Total suite: 28 tests.
- Audit evidence: CWV measured on dev server (LCP/FCP ≈1.2s, CLS 0 — dev-mode numbers, production expected better); a11y probe clean (labels, combobox semantics, describedby resolution, nav disabled states); live API matrix re-verified incl. real 10s timeout→error (~14s observed). Cross-browser: Chromium only — Safari remote automation disabled on this machine; mobile browsers untested.

## 2026-12-15 — Devil's-advocate review fixes

- `buildSearchRequest` now strict-parses `seats` (`/^-?\d+$/`) — `parseInt` previously accepted `2.9`→2 and `3abc`→3, bypassing the integer-only policy on hand-edited `/book/search` URLs. Verified live: both now rejected.
- `MAX_ADVANCE_DAYS` falls back to 365 when the env var is non-numeric (previously `NaN` silently disabled the advance-window check).
- Keyboard focus indicator restored on location/date inputs (`focus-visible` brand outline) — `outline-none` had removed all focus visibility.
- Autocomplete opposite-endpoint exclusion is now case-insensitive.
- `.gitignore` now excludes root-level `/*.png` verification screenshots.
- Production CWV (`next start`, localhost): LCP 180ms, FCP 180ms, CLS 0.052, TTFB ~26ms, 233KB transfer / 24 requests — single local run, not field data.
- `/book/pickup` remains a blocked placeholder, unreachable via the normal UI. A `seat` query param is not accepted as proof of seat selection.

## 2026-12-13 — Operator workspace

- Operator routes use `/operator/login`, `/operator/auth/callback`, `/operator/dashboard`, `/operator/bookings`, `/operator/vehicles`, `/operator/trips`, and `/operator/trips/[tripId]`.
- Google OAuth follows the `car-seat-booking` Supabase SSR flow: server callback exchanges the code, calls `provision_current_user_operator`, and refreshes the session so the operator claim is present. Browser/server/proxy clients use `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Add the local site and `/operator/auth/callback` URL to the Supabase Auth redirect allowlist. Edge Function JWT and operator permission checks remain authoritative.
- Operator writes use the supplied `operator-vehicles`, `operator-trips`, `operator-trip-stops`, and `operator-trip-fares` contracts. Booking payments use the `payment_status` enum (`not_submitted`, `submitted`, `verified`, `rejected`); operators with `bookings.payment_review` may verify or reject submitted payments through `operator-vehicle-bookings`. `operator-vehicle-bookings` returns only bookings whose payment is `submitted` (awaiting review), `verified` and confirmed, or `verified` and cancelled. It filters by `state`, `from` and `to` on the server. The dashboard counts awaiting-review bookings and today's bookings by reading `total` for each vehicle with `limit=1`.
- Location and vehicle-layout pickers read the Supabase Data API catalogs. Locations are constrained by `locations_select` RLS. `vehicle_layouts` currently has no RLS policy in the supplied schema and only contains shared layout definitions; access still depends on the project's Data API grants.
- Figma screens were not accessible through the available browser tool; the operator UI follows the existing WAYO frontend styles and responsive conventions pending visual review.

## 2026-12-14 — Stops and fares are reached from Vehicles

- "Trips & fares" was removed from the operator menu. Each vehicle row has "Manage stops & fares", which opens `/operator/trips?vehicle_id=…`; stops and fares are then managed per trip.
- The dashboard's "Trips, stops & fares" quick link still opens the unfiltered trip list.
- Operator reads and writes use TanStack `useQuery` and `useMutation`.


## 2026-12-16 — Home search moved to root

- Removed the `/home` route. The WAYO Home search experience now renders at `/` in `src/app/(public)/page.tsx`.
- Updated Home navigation, search restoration/edit links, booking fallback links, and operator login links to use `/`.

## 2026-12-17 — Customer search uses live route APIs

- Route search and seat availability now call their documented live APIs only. Removed the runtime fixture fallback and the sample route/seat fixture module; API errors surface in the existing error states.
- Removed the static Popular Routes sample cards from the root search page.
- The API reference has no public customer locations endpoint. The locations table policy requires authentication, so From/To autocomplete remains on the old temporary list pending a public endpoint contract with canonical IDs and display names.

## 2026-12-17 — Submit route search from the root page

- The root search form calls `POST /search-available-routes` before navigating to `/book/search`. Search results reuse the matching TanStack Query cache entry, avoiding a duplicate POST on normal client navigation. Directly opened results URLs still fetch through the same POST endpoint.

## 2026-12-17 — Search criteria out of the URL

Supersedes the earlier decisions about `/book/search` and `/?from&to&date&seats` URLs.

- The `/` form submits by POST and the URL stays `/`. Criteria live in tab-scoped `sessionStorage`; old parameterized links are ignored.
- `/book/seat` needs only `trip_id`. A seat link opened without a stored search asks the customer to select a ride first.
- Later booking steps (`/book/details` onward) still carry booking context in query params.
- `get-vehicle-seats` remains a GET, as documented by the backend.
- `zod` is a declared dependency, used for the search request and booking context.

## 2026-12-17 — Feature structure and live booking flow

Supersedes earlier notes about demo stops, demo bookings and query-param booking context.

- All backend calls go through `lib/api/client.ts`; the Supabase SDK is kept for authentication only.
- Pickup and drop-off points come from `get-vehicle-seats`.
- The booking is created when the customer confirms the summary, then paid by submitting a UPI transaction ID.
- `/book/pickup` and the demo fixtures were removed.

Needs confirmation: a public locations endpoint; a customer bookings endpoint. (The UPI payment request is now served by `booking-payment` — see the payment decision below.)

## 2026-12 — UPI payment on `/book/payment-confirmation`
- The UPI payment request comes from `GET /booking-payment?booking_id=` (car-seat-booking `supabase/functions/booking-payment`). The backend uses the booking's stored total and the operator's `upi_id`, and returns a `upi://pay` URI plus a server-generated QR SVG. The frontend never builds the amount or the payee.
- App shortcuts (Google Pay, PhonePe, Paytm, other UPI) reuse the same query string with each app's URL scheme (`src/features/booking/upi-apps.ts`). Scheme names are unverified on devices: NEEDS CONFIRMATION.
- The app tiles are text placeholders in brand colours, not official logos: NEEDS CONFIRMATION (approved logo assets).
- The payee name is the operator owner's profile name, falling back to "WAYO Intercity": NEEDS CONFIRMATION.

## 2026-12 — Booking reference on the confirmation page
- The confirmation page shows the booking reference (`bookings.booking_number`), not the internal UUID. It is an 8-character code from A-Z and 2-9 with look-alikes (0/O, 1/I) removed. It is generated by `generate_booking_number()` and checked for uniqueness. Existing bookings were re-coded by migration `20261220100000_booking_reference_code.sql`.
- The reference is returned by `POST /submit-booking-payment` (`booking_number`) and saved on this device with the booking. Bookings saved before this change have no reference and show "Not available".
- The boarding-pass "Open Boarding Pass" button, the `/bookings/track` route, and the "View ticket" action were removed. The bottom-nav "Boarding" item and its `nav-boarding.svg` icon were also removed.

## 2026-12-20 — Single Home nav, booking lookup by reference
- Removed the Bookings item from the bottom nav and deleted `/bookings`, `MyBookings`, and `nav-bookings.svg`. The bottom nav now shows only the centered Home item.
- Removed "View My Bookings" from `/book/payment-confirmation`; the remaining CTA is "Book Another Journey" → `/`.
- Added `/find-booking`, reachable from the "Find booking" link in the home header. It looks up a booking reference (trimmed, case-insensitive) in the bookings saved on this device and shows the booking reference, status, payment status, and trip details.
- No public customer booking lookup API is documented, so cross-device lookup is NEEDS CONFIRMATION and not implemented; the UI states that bookings completed on this device can be checked.

## 2026-12-20 — Seat-selection stop guidance and payment-reference UI
- `/book/seat` labels seat selection as Step 1 and boarding/drop-off as Step 2. After the first seat is selected, the boarding/drop-off section is highlighted, scrolled into view, and shows a clear prompt for the missing stop fields until both are chosen.
- `/book/payment-confirmation` labels Scan & pay as Step 1 and Confirm your payment as Step 2. The UPI transaction ID / UTR field is highlighted with instructions on where to find the payment reference and a clearer submit label.

## 2026-12-20 — Find booking uses backend lookup endpoint
- Added public read-only Supabase Edge Function `find-booking` (`GET /functions/v1/find-booking?reference=`) in `car-seat-booking/supabase/functions/find-booking`. It validates the 8-character reference, looks up `bookings.booking_number` case-insensitively, and returns booking status, payment status, total, trip times/route, operator/vehicle, seats, and pickup/drop-off points. It returns no customer name, phone, or email and sends `Cache-Control: no-store`.
- `/find-booking` now calls this endpoint through `features/bookings/api.ts` with TanStack Query instead of searching localStorage. It distinguishes loading, not-found (404), error with retry, and success states.
- Follow-up: `find-booking` now also returns the operator's `payment.upi_id` and `payment.payee_name` (no customer PII). `/find-booking` shows a compact single-screen result with booking reference, trip details, and Payment information (UPI ID with copy action, payee name, status, and amount paid); the search form is replaced by a "Search another booking" action after a successful lookup.
- Follow-up: `find-booking` payment details now return the booking's `upi_transaction_id` as `payment.transaction_id` instead of the operator UPI ID. The result view shows Transaction ID (with copy) and amount; the "Search another booking" action is replaced by a collapsible "Search booking" toggle that expands the search form on demand.

## 2026-12-20 — Mobile-friendly operator sign-in
- Reworked `/operator/login` for mobile: compact brand header, focused sign-in card, safe-area padding, touch-sized actions, and the desktop split hero is hidden below `lg`.
- Extracted reusable `WayoLogo` (also used by `OperatorShell`), `GoogleMark`, `AuthAlert`, and browser OAuth helpers (`features/auth/oauth.ts`) to reduce duplication in the auth flow.
- Refactor: split the login UI into reusable `AuthLayout` and `GoogleSignInButton`, moved OAuth state into `useOperatorGoogleSignIn`, and kept `OperatorLogin` presentational. Added `overflow-x-hidden` and tighter safe-area spacing for small mobile viewports.

## 2026-12-20 — Mobile-friendly operator dashboard and operator UI separation
- Reworked `/operator/dashboard` for small screens: compact two-column metric cards, reduced card padding/typography on mobile, stacked header actions, touch-sized buttons/inputs, and mobile-friendly quick-link rows.
- Consolidated the mobile operator shell into one sticky top area (logo, account action, horizontal navigation) with safe-area padding and `aria-current` navigation state.
- Extracted `PageHeader`, `ErrorCard`, and `RetryButton` into `features/operator/components/ui/` and split dashboard widgets into `features/operator/components/dashboard/` for reuse and maintainability.

## 2026-12-20 — Operator profile and account status
- Added `/operator/profile` (nav item "Profile") using existing `GET/POST operator-profile` Edge Function. Editable fields are Name, Phone, and UPI ID with client validation; email is read-only from the signed-in Google account.
- Dashboard now loads the operator profile with non-blocking error handling, shows current operator status (pending/approved/suspended), and displays an incomplete-profile prompt linking to `/operator/profile` when Name, Phone, or UPI ID is missing.
- Added reusable operator profile helpers (`profile.ts`) and `OperatorStatusBadge`/`DashboardAccountCard` components.

## 2026-12-20 — Profiles/customers tables removed; Customer role seeded
- Dropped `public.profiles` and `public.customers` from the Supabase schema via `20261220120000_remove_profiles_customers.sql` (and schema files). User FKs now reference `auth.users(id)`; active member/profile reads use shared auth helpers (`user_display_name`, `user_phone`).
- Operator profile display name and phone are saved in `auth.users` metadata (`display_name`, `phone`); UPI ID remains in `operators.upi_id`. `/operator/profile` continues to update these through `operator-profile`, and email stays read-only from the auth account.
- Booking customer details are stored directly on `bookings` (`customer_name`, `customer_phone`, `customer_email`); guest and logged-in booking RPCs and backend services return the same customer shape without the `customers` table.
- Added seeded `Customer` role and `customer` role scope in `seeds/02_roles.sql` / schema.

## 2026-12-21 — Payment hold progress bar
- Replaced the UPI panel's "Seats held m:ss" badge with a decreasing hold-time progress bar (`PaymentHoldProgress`) using a shared `useHoldCountdown` hook. One sentence combines both hold status and remaining time, with warning/expired colors as time runs low.

## 2026-12-21 — Compact payment confirmation and expiry CTA
- Removed the top Total payable card on `/book/payment-confirmation`; total payable amount (with seats and operator) now appears below the QR code in the UPI panel. Compacted QR/paddings to keep payment info on one screen.
- Expired holds now show a highlighted "Start a new booking" button in the hold-progress panel and in the expired-booking notice; `NoticeState` links are styled as visible buttons.

## 2026-12-23 — Seat maps replace flat seat rows (feature 1 of seat-layout work)
- `vehicle_layouts` is keyed by `id`, not `seat_count`, so several layouts can share a capacity. Layouts may belong to an operator (`operator_id`; null = platform catalog). `vehicles.seat_count` was removed; capacity comes from the linked layout.
- `seat_rows` is replaced by `seat_map`: rows of cells (`seat`, `driver`, `space`). Each seat carries `position` (window | middle | aisle | none) and `facing`. Rows may differ in length, so bench rows and rows of four are representable. Schema: `schemas/tables/12a_seat_maps.sql`; migration: `migrations/20261223100000_seat_maps.sql`.
- Existing layouts were converted in place with positions set to `none`. Window/middle/aisle must be set per seat by the operator.
- `seat_count` is still stored as a declared capacity and is not checked against the seat cells. Seeded data disagrees for Tata Savari (10 declared, 10 seats + driver) and Force Traveller (14 declared, 15 seats + driver); left unchanged pending confirmation.
- The API keeps returning `seat_rows` (driver as "D", gaps dropped) so the current seat screen works; `seat_map` is added to `get-vehicle-seats`. Remove `seat_rows` once the seat map is rendered directly.

## 2026-12-23 — Frontend reads seat maps (vehicle layout update)
- `src/features/seat-map/schema.ts` is the single zod schema for layout seat maps. The customer seat response (`get-vehicle-seats`) and the operator layout catalog both validate against it.
- `SeatMap` draws from the cells: a driver cell shows "Driver" (no more `"D"` string check), gap cells keep spacing, and seats are matched to availability by code. The seat grid looks the same as before.
- Operator layout catalog rows are validated on read. Layouts are read-only for operators; only platform admins edit them.
- The response still includes the legacy `seat_rows`, which the web app no longer reads. It can be removed from the backend once deployed clients are confirmed to be on this version.

## 2026-12-23 — Seat selection redesign (requested by product owner)
- Departs from the Figma seat screen (`5:25`) on request: the fixed car artwork is replaced by a vehicle body whose height follows the seat-map rows, with uniform top-view seats rotated by `facing`. Existing colour tokens only.
- Each seat shows its fare. Window seats (`position: "window"`) have an accent edge; sold and no-fare seats look different. The legend lists only the states present.
- `seat_layout_image_url`, when set, is shown as an optional "View vehicle drawing" reference. Seats are not overlaid on it: the image carries no seat coordinates.
- "Step 1/2" labels and the separate selected-seats card were removed; selected codes and the single total are in the sticky footer.

## 2026-12-23 — Operator sets fares on the seat map
- The operator trip screen's seat fares use the same top-view seat map as the customer seat screen. Shared drawing code lives in `src/features/seat-map/components/seat-map-layout.tsx` (vehicle body, seat shape, facing, window marker, tooltip, legend); each screen supplies its own seat control.
- Flow: pick a pickup/drop-off segment, select a seat, then set or remove its fare in the editor below the map. Saving and removing reuse the existing fare endpoints and validation.
- Seats with no fare show "Set fare" with a dashed outline. Window, middle and aisle labels appear on hover, the same as the customer screen.

## 2026-12-24 — Seat hold length is a setting
- The hold length lives in the database table `setting` (key `booking_hold_minutes`). `booking_hold_interval()` reads it, and `book_seats` / `book_guest_seats` use that function. To change it, run `update setting set int_value = <minutes> where key = 'booking_hold_minutes';`. No migration is needed.
- The backend sends `hold_minutes` in the booking summary (`booking-summary`) and in the UPI payment response (`booking-payment`), read through `_shared/booking-hold.ts`. The frontend has no copy: the summary text and the payment progress bar use these values.
- Deploy order: the database migration and both edge functions must be live before the frontend. The frontend now rejects responses without `hold_minutes`.

## 2026-12-23 — Renamed booking_settings table to setting
- Added migration `20261225100000_rename_booking_settings_to_setting.sql` to rename `public.booking_settings` to `public.setting` (including primary key/check constraint names) and redefined `booking_hold_interval()` to read `setting`.
- Updated schema/seed files, shared `booking-hold` helper, `admin-booking-settings` service, and API docs to use `public.setting`.
- Follow-up: renamed the admin feature and Edge Function from `admin-booking-settings` / "Booking settings" to `admin-settings` / "Settings" (`features/settings`, `SettingsManagement`), matching the renamed `setting` table. API docs and config updated.

## 2026-12-23: Notice screens and booking flow animation

- Empty, unavailable and error states use the shared `NoticeState` card (icon, title, message, full-width buttons).
- The "seats are reserved" notice appears only when the customer returns to Details or Summary after the seats are held, not while Summary is moving to payment.
- Seat page exits are labelled "Back to Home".
- Animations are CSS only (`rise`, `pop`, `.stagger`) and respect reduced motion.

## Trips always repeat

- The trip form has no schedule type: new trips repeat on the chosen days, every day by default (form, `operator-trips` and the `trips.operating_days` column default).
- One-time trips created earlier are not converted. They keep working, but their schedule cannot be edited.

## Seat positions (window / middle / aisle)

- Stored layouts carry `position: "none"` for every seat, so the frontend fills positions in when a layout has none at all: row ends are window seats, an inner seat beside a gap is aisle, other inner seats are middle (`withSeatPositions` in `src/features/seat-map/schema.ts`). NEEDS CONFIRMATION that this matches the real vehicles.
- A layout with any position set is used exactly as stored.

## Operator: stops and fares need an active subscription

- "Manage stops & fares" is locked until the vehicle has an active subscription (none, unpaid and under-review are all locked). It stays open if subscriptions cannot be loaded. Rule: `tripsLockReason` in `features/operator/subscription.ts`.
- This is a screen-level lock only. The trip pages opened by URL and the trip, stop and fare Edge Functions do not check the subscription. NEEDS CONFIRMATION whether the server should.
- The plan picker marks the paid plan with the lowest price per month as "Best value" (`bestValuePlan`). Nothing is preselected.
- Forms opened by a button use `RevealPanel`, so pressing the button again scrolls back to the open form. Finished actions are confirmed with `showToast`.

## 2026-12-26 — Private Cab switched off

- `PRIVATE_CAB_ENABLED` in `src/config/features.ts` is `false`: the home booking-mode tabs are hidden (only Shared Cab remains) and `/book/private` returns 404. The code is kept; set the flag to `true` to restore it.

## 2026-12-26 — Operator-selected pickup and drop-off points

- On each trip stop an operator ticks points from the admin catalog (`/operator/trips/[tripId]`, saved by `PUT operator-trip-stops`). There is no per-selection usage field: a selected point serves both boarding and drop-off.
- With nothing ticked, or every ticked point deactivated, customers see all the location's active points as before.
- The rule lives in the database function `trip_stop_point_options`; the functions that list or validate points call it.
- Seat selection preselects a point when only one is offered.
