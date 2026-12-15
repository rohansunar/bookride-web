# WAYO Frontend — Route Map

## 1. Purpose

This document records actual Next.js routes and the relationship between routes and the WAYO Figma screens.

A Figma frame is not automatically a browser route. Record a route as confirmed only after its URL and navigation behavior have been approved.

## 2. Route Status Definitions

| Status | Meaning |
|---|---|
| SOURCE EXISTS | A corresponding Next.js page file exists |
| IMPLEMENTED | The route has working WAYO functionality |
| DESIGN AVAILABLE | A corresponding Figma screen exists |
| PROPOSED | Suggested route awaiting approval |
| NEEDS CONFIRMATION | URL, behavior or access requirements are unknown |
| NOT IMPLEMENTED | Approved route does not yet have its implementation |

Do not use IMPLEMENTED merely because a page file exists. The page must contain the relevant working functionality.

## 3. Actual Source-Code Routes

| Browser URL | Source file | Current content | Status |
|---|---|---|---|
| `/` | `src/app/(public)/page.tsx` | Default Next.js starter page | SOURCE EXISTS; WAYO functionality NOT IMPLEMENTED |
| `/home` | `src/app/(customer)/home/page.tsx` | WAYO Home screen (Figma `1:635`/`6:364`) | IMPLEMENTED (UI milestone; unprotected, search-only) |
| `/book/search` | `src/app/(customer)/book/search/page.tsx` | Shared Cab search results (Figma `1:191`) | IMPLEMENTED (UI + route-search API/fixture integration) |
| `/book/private` | `src/app/(customer)/book/private/page.tsx` | Private Cab **Coming Soon** screen | IMPLEMENTED (UI only — no API calls; Private Cab backend not available) |
| `/book/seat` | `src/app/(customer)/book/seat/page.tsx` | Shared Cab seat selection (Figma `5:25`) | IMPLEMENTED — real seat map via `GET /get-vehicle-seats` (schema verified live); boarding/drop-off selects use labelled demo stops (`mock-booking.ts`) pending stops API; Continue → `/book/details` |
| `/book/details` | `src/app/(customer)/book/details/page.tsx` | Add Your Details form (Figma `1:573`) | IMPLEMENTED (UI + client validation; fields start empty; details stored in sessionStorage only — no submit API) |
| `/book/summary` | `src/app/(customer)/book/summary/page.tsx` | Trip Summary & Pay — Booking Confirmation design (Figma `1:311`) | IMPLEMENTED as DEMO FLOW — real trip/seat/fare data; driver/passenger/KYC elements omitted or labelled demo; "Confirm & Pay" navigates to `/book/payment-confirmation` (demo navigation, no payment processed) |
| `/book/payment-confirmation` | `src/app/(customer)/book/payment-confirmation/page.tsx` | Payment Confirmation design (Figma `4:10`) | IMPLEMENTED as DEMO PREVIEW — layout matches Figma but all success/payment elements replaced with pending/demo states; no booking/payment API |
| `/bookings` | `src/app/(customer)/bookings/page.tsx` | My Bookings (Figma `1:502`) | IMPLEMENTED with DEMO bookings (`mock-bookings.ts`) — Upcoming/Completed/Cancelled tabs; no bookings API |
| `/bookings/track` | `src/app/(customer)/bookings/track/page.tsx` | Live Ride Tracking (Figma `1:419`) | IMPLEMENTED as DEMO — trip/boarding-pass details only; live tracking unavailable, no map/GPS/ETA fabricated |
| `/book/pickup` | `src/app/(customer)/book/pickup/page.tsx` | Shared Cab pickup-point step (**preliminary UI**) | BLOCKED — superseded by boarding/drop-off fields on `/book/seat`; unreachable via normal UI |
| `/operator/login` | `src/app/(operator-auth)/operator/login/page.tsx` | Google sign-in for operators | Supabase Auth Google OAuth | IMPLEMENTED — requires Supabase env configuration and an active operator membership for API access |
| `/operator/auth/callback` | `src/app/(operator-auth)/operator/auth/callback/route.ts` | Exchanges Supabase OAuth code, provisions the operator, and refreshes the session | Supabase Auth + `provision_current_user_operator` | IMPLEMENTED |
| `/operator/dashboard` | `src/app/(operator)/operator/dashboard/page.tsx` | Vehicle count and future booking count | `operator-vehicles`, `operator-vehicle-bookings` | IMPLEMENTED — future bookings are paginated and counted by service date in Asia/Kolkata |
| `/operator/vehicles` | `src/app/(operator)/operator/vehicles/page.tsx` | Vehicle list and create, edit, delete forms | `operator-vehicles`; authenticated `vehicle_layouts` read | IMPLEMENTED — layout catalog access depends on Supabase Data API grants |
| `/operator/trips` | `src/app/(operator)/operator/trips/page.tsx` | Vehicle trip schedules and create, edit, delete forms; `?vehicle_id=` limits it to one vehicle | `operator-trips`, `operator-vehicles` | IMPLEMENTED |
| `/operator/trips/[tripId]` | `src/app/(operator)/operator/trips/[tripId]/page.tsx` | Ordered stops and seat fares management | `operator-trip-stops`, `operator-trip-fares`; authenticated `locations` read | IMPLEMENTED — locations are restricted by the configured RLS policy |

The route groups `(public)`, `(customer)`, `(operator)` and `(operator-auth)` are omitted from browser URLs.

The root layout is:

`src/app/layout.tsx`

It wraps the application but is not a separate browser route.

### `/home` details

- Post-login customer Home per product decision; **not protected yet** — no auth mechanism exists.
- Shared Cab search submits to `/book/search?from=&to=&date=&seats=`. **No pickup field is collected or sent** — pickup selection moved to a post-seat-selection step (`/book/pickup`).
- Search validation (Home form, hybrid timing — see `search-validation.ts`): From/To must be **explicitly picked from suggestions** — typed-but-unselected text shows an error on blur and is rejected at submit; locations must match the fixture list and differ; travel date must be a real calendar date (`YYYY-MM-DD`, no Feb 30), today-or-future, within `NEXT_PUBLIC_WAYO_MAX_ADVANCE_BOOKING_DAYS` (default 365); seats integer 1–8 (`MAX_PASSENGERS`, temporary UI policy). Errors appear on blur/change once touched and all at once on submit; `buildSearchRequest` revalidates independently on `/book/search`. Unit tests: `npm test` (vitest).
- From/To autocomplete uses **temporary fixture locations** (`src/features/home/mock-data.ts` → `LOCATION_OPTIONS` `{id, name}`) — not backend data; only picked suggestions can be submitted. A locations API must supply canonical ids + names to replace fixtures.
- Private Cab CTA navigates to `/book/private` (Coming Soon screen). It performs **no API calls** and shows no results.
- Booking flow: `/book/search` → ride card CTA → `/book/seat?…&trip_id=&vehicle_id=&from_stop_order=&to_stop_order=` → seat map (real `get-vehicle-seats` data) → seat + boarding/drop-off selection (demo stops) → `/book/details` → `/book/summary` (demo preview). `/book/pickup` remains a blocked placeholder.
- Bottom nav: Home → `/home` and Bookings → `/bookings` are enabled (Bookings stays active on `/bookings/track`); Boarding and Profile are visibly disabled placeholders (`aria-disabled` + reduced opacity, no navigation).

### `/book/search` details

- Requires query params `from`, `to`, `date` (YYYY-MM-DD), `seats`. Missing/invalid params show an error state.
- Empty state names route/date and required seat count, with an **Edit Search** action → `/home?{from,to,date,seats}` which prefills the Home form (params trusted as text only; locations must match known locations to count as selected). On Home, invalid restored `seats` params are shown honestly (0/9/-3 display + passenger error, malformed → "—" + error) via `parseSeatsParam` — never silently clamped.
- Fetches `POST {API_BASE_URL}/search-available-routes` in live mode (10s `AbortSignal.timeout`, field-level response validation, generic user-facing errors) — **contract verified live 2026-12-15** — or local fixtures in fixture mode (default). `.env.local` currently sets `NEXT_PUBLIC_WAYO_API_MODE=live`.
- Env: `NEXT_PUBLIC_WAYO_API_MODE` (`fixture` default | `live`), `NEXT_PUBLIC_WAYO_API_BASE_URL` (defaults to the documented Supabase functions URL).
- The "Select Seats & Boarding Point" CTA on each ride card links to `/book/seat`.
- `/book/seat` calls `GET /get-vehicle-seats` with `vehicle_id`, `trip_id`, `from_stop_order`, `to_stop_order`, `travel_date` (from the selected search result, not raw URL params — React Query `useQuery` with key `["customer","ride-seats",request,tripId]`, AbortSignal cancellation, `refetchOnWindowFocus`). Verified live response schema: `{vehicle: {trip_id, vehicle_id, plate_no, seat_count, seat_rows: string[][], from_stop_order, to_stop_order, seats: [{seat_code, booked, total_price}]}}`. **Status 2026-12-15: endpoint returns HTTP 500 for all well-formed requests — live seat loading is blocked on a backend fix.**
- Seat map positions derive from `seat_rows` ("D" = driver, non-bookable). Available seats are selectable up to the searched passenger count; booked seats are disabled; selected seats accumulate `total_price` for the CTA fare.
- Passenger-count semantics: the `seats` param is the requested passenger count — it maps to the API's `minSeats` search filter and is also the **exact** number of seats that must be selected before Continue is enabled. If seat data reloads and a selected seat becomes booked/unavailable, it is dropped automatically. When bookable seats are fewer than the requested count (including zero), an explicit notice is shown and the CTA reports the shortfall instead of an unreachable Continue.
- `seats.ts` validation requires non-empty `seat_code`, boolean `booked`, and finite positive `total_price` — malformed fares can no longer produce "₹NaN" or downstream `parseBookingContext` rejection.
- Boarding Point / Drop-off Point selects appear after ≥1 seat is selected. Stop options come from **demo fixtures** (`src/features/booking/mock-booking.ts` → `mockStopsFor`), clearly labelled "Demo stops (mock data)" — **no customer stops API is documented** (search response exposes only `from_stop_order`/`to_stop_order` integers, no stop names/IDs list). Continue requires ≥1 seat + both stops and navigates to `/book/details` carrying all booking context via query params (`seat_codes`, `fare`, `boarding`, `dropoff`, trip/vehicle IDs, stop orders).
- `/book/pickup` shows a blocked notice unconditionally — superseded by the in-page boarding/drop-off step; kept as a placeholder.

### `/book/details` details

- Requires the full booking context params emitted by `/book/seat` (`from`, `to`, `date`, `seats`, `trip_id`, `vehicle_id`, `seat_codes`, `fare`, `boarding`, `dropoff`; stop orders optional). Missing context shows a "complete seat and stop selection first" prompt.
- Form (Figma `1:573`): User Name (required, non-empty), Phone Number (required, 10-digit Indian mobile — accepts `+91`/`91` prefix), Email ID (required, format-validated). Inline error messages; controlled inputs.
- Fields start empty — no demo prefill — but previously submitted details are restored from `sessionStorage` when navigating back. On valid submit, details are written to `sessionStorage` (`wayo_booking_details`, non-sensitive demo data only) and the user is routed to `/book/summary` with the booking params. **Nothing is submitted to a backend.**

### `/book/summary` details

- Rebuilt to match Figma `1:311` "Booking Confirmation" (verified via exported screenshot + pixel/text analysis while Figma MCP was rate-limited): white header with back link, "Trip Summary & Pay" title, "Shared Cab" pill, demo notice line; Itinerary Timeline card (real depart/arrive times, duration, boarding/drop-off); Co-Passenger & Driver card (real operator/vehicle/plate + selected-seat chips, "Demo data" badge — no driver/KYC data exists); Fare Breakdown card (seat fare + total payable from real `fare` param); Customer Details card (sessionStorage demo data); sticky disabled "Confirm & Pay" CTA.
- Reads booking context from URL params — now also `vehicle_name`, `operator_name`, `plate_no`, `departs_at`, `arrives_at`, `duration_min` passed through from `/book/seat` → `/book/details`. Params are validated by `parseBookingContext()` (`src/features/booking/booking-context.ts`): missing keys, malformed dates, empty seat codes, non-positive/non-numeric fare, invalid seat counts and non-integer stop orders/duration all show the restart prompt. These params are a UI/demo contract only — not server-authoritative booking state.
- Prominently labelled "Demo booking — not a confirmed booking"; states that no seat is reserved and no payment made. Figma elements without backend data (booking ref `#WY-…`, driver name/rating, KYC Verified badge, co-passenger names/gender, fare fee split, payment icon) are omitted or replaced with honest equivalents — nothing fabricated.
- Footer "Confirm & Pay ₹X" is enabled as a **demo navigation** → `/book/payment-confirmation` with the same booking params. Footer note states "Demo flow — no payment is processed. Booking and payment APIs are pending; no seat reserved."

### `/book/payment-confirmation` details

- Implements the Figma `4:10` "Payment Success" layout in an honestly-labelled **demo/pending** state (no payment, booking or verification API exists).
- Header: "Booking Confirmation" title + "Shared Cab • Demo preview — payment pending" subtitle (Figma's "Booking confirmed"/`#WY-…` ref replaced — no booking IDs may be fabricated).
- Status card: amber "PAYMENT PENDING" pill (Figma "PAID"), real fare as total payable, selected seat codes with explicit "not confirmed / no payment made" text.
- Trip card: real route, date, times, duration, vehicle/plate, operator; Figma's BOOKING REFERENCE/PNR fields replaced with honest STATUS "Pending — demo" and SEATS rows; fare shows total only (no invented GST/fee split).
- Pickup card: real boarding/drop-off params, labelled demo stops.
- "View My Bookings" links to `/bookings`; "Open Boarding Pass & Track Ride" links to `/bookings/track` with the same booking params — both are demo destinations (no booking/payment/boarding-pass APIs exist).
- Requires the same validated booking context as `/book/summary` (via `parseBookingContext()`); missing/invalid params show a restart prompt. No PII in URL; customer details remain in sessionStorage only.

### `/bookings` details

- My Bookings (Figma `1:502`): header + "Demo data" badge, Upcoming/Completed/Cancelled tablist, booking cards with route, date/times, vehicle/plate/operator, seats/fare, demo ID, status pill.
- Card actions: "Track Ride" (upcoming only) → `/bookings/track?<booking params>`; "Booking details" → `/book/summary?<booking params>`.
- Data is **demo fixtures only** (`src/features/bookings/mock-bookings.ts`, `DEMO_BOOKINGS`) — clearly labelled; no customer bookings API is documented. Empty state per tab.

### `/bookings/track` details

- Track Ride (Figma `1:419`): honest demo state — "Live tracking is not available yet" banner (no tracking/driver-location/ETA API documented); boarding-pass card with placeholder QR frame (real QR requires a confirmed booking); operator/vehicle/seat card; static itinerary card; "Back to My Bookings" CTA.
- **No map, GPS position, driver location, ETA or trip progress is fabricated.**
- Requires validated booking context params (same parser as `/book/summary`); demo bookings deep-link with `demoBookingQuery()`. Missing/invalid params show a restart prompt.

### `/book/private` details

- **Coming Soon screen only.** Accepts `from`, `to`, `date` params and displays them as "search details"; makes no API calls and shows no rides, prices or vehicle availability.
- Buttons: "Search Shared Cabs" (→ `/book/search` with the same params when present, else `/home`) and "Back to Home".
- Private Cab backend search is NOT available — do not reuse `search-available-routes` for private bookings.

## 4. Figma Screen Inventory

### Operator route behavior

- `/operator/login` starts Google OAuth through Supabase Auth and returns to `/operator/auth/callback`.
- `src/proxy.ts` refreshes the Supabase cookie session and redirects unauthenticated operator pages to `/operator/login`. The callback provisions the signed-in user through the supplied `provision_current_user_operator` RPC. Protected Edge Functions remain the authorization boundary and check operator membership and permissions.
- Dashboard vehicle count comes from `operator-vehicles`. Future booking count pages through `operator-vehicle-bookings` for each vehicle and counts bookings whose `service_date` is today or later in `Asia/Kolkata`.
- Trips are created against an existing vehicle. Trip detail manages stops in order and fares per seat and stop pair.
- This implementation uses the existing WAYO frontend tokens; operator screens have not been visually verified against Figma because the linked file was not accessible in the available browser tool.

Figma file:

https://www.figma.com/design/L5Z79ZR6yluksLbYuHa4s7/wayo?node-id=6-427

The following screen names are included in the existing WAYO design inventory.

### Customer screens

| Figma screen | Design content identified | Browser URL |
|---|---|---|
| Home | Customer landing experience | NEEDS CONFIRMATION |
| Login | Login interface | NEEDS CONFIRMATION |
| Private Cab Booking | Vehicle selection, including Hatchback, Sedan, Premium SUV and Tempo Traveller; sticky bottom action | NEEDS CONFIRMATION |
| Shared Cab Booking | Available ride cards and action to select seats and boarding point | NEEDS CONFIRMATION |
| Booking Confirmation | Booking confirmation interface and itinerary content | NEEDS CONFIRMATION |
| Live Ride Tracking | Ride tracking interface | NEEDS CONFIRMATION |
| My Bookings | Customer booking list/management interface | NEEDS CONFIRMATION |
| Profile & Settings | Customer account settings | NEEDS CONFIRMATION |

### Operator screens

| Figma screen | Design content identified | Browser URL |
|---|---|---|
| Operator Home | Operator landing/dashboard | NEEDS CONFIRMATION |
| Operator Profile | Operator profile interface | NEEDS CONFIRMATION |
| Operator Driver & Vehicle Registration | Driver and vehicle registration interface | NEEDS CONFIRMATION |
| Operator Vehicles | Vehicle listing/management interface | NEEDS CONFIRMATION |
| Edit Vehicle Details | Vehicle editing form | NEEDS CONFIRMATION |

The Edit Vehicle Details design includes fields or controls for:
- Category.
- Seat capacity.
- Make and model.
- Registration plate number.
- Supported booking modes.
- Route origin and destination.
- Stoppages.
- Route start time.
- Return start time.
- Travel days.

These are design observations, not confirmation of backend validation rules or final data requirements.

## 5. Proposed Route Organization

The following is a possible route organization for review. It is not the current source structure and is not an approved URL specification.

```text
src/app/
├── (public)/
│   ├── page.tsx
│   └── login/
│       └── page.tsx
├── (customer)/
│   ├── booking/
│   │   ├── private/
│   │   └── shared/
│   ├── booking-confirmation/
│   ├── live-tracking/
│   ├── bookings/
│   └── profile/
├── (operator)/
│   ├── dashboard/
│   ├── profile/
│   ├── registration/
│   └── vehicles/
│       └── [vehicleId]/
│           └── edit/
├── layout.tsx
└── globals.css
```

This proposal must be checked against:
- The Figma prototype's actual navigation.
- Approved customer and operator journeys.
- Authentication and access requirements.
- Final browser URL preferences.
- Backend dependencies.

Do not create these route folders until the relevant routes and requirements are approved.

## 6. Route Documentation Template

For every approved route, record:

| Field | Description |
|---|---|
| Browser URL | Final URL visible in the browser |
| Source file | Next.js page file |
| Page name | Approved page name |
| User role | Public, customer, operator or other approved role |
| Authentication | Required, not required or undecided |
| Figma reference | Frame name and node ID |
| Navigation entry | How the user reaches the route |
| Backend dependency | Required API functionality |
| Status | Current implementation status |
| Notes | Missing requirements or dependencies |

## 7. Access Rules Requiring Confirmation

The Figma screen inventory does not establish the complete access policy.

Confirm:
- Whether the Home screen is public or requires login.
- Whether Login is shared by customers and operators.
- Whether customer routes require authentication.
- Whether operator routes require operator authentication.
- Whether drivers have separate accounts or routes.
- Whether an admin interface is part of this frontend.
- Whether users can access booking information before signing in.

Do not implement access assumptions without approval.

## 8. Route Change Policy

Before adding or changing a route:

1. Confirm the user journey.
2. Inspect the relevant Figma screen and prototype navigation.
3. Confirm the browser URL.
4. Confirm the user role.
5. Confirm authentication requirements.
6. Identify backend dependencies.
7. Update this document.
8. Implement the route after required details are approved.

## 9. Design Reference Limitation

Figma screen names and frame contents are design references. They do not by themselves confirm:
- Final browser URLs.
- Complete navigation behavior.
- API contracts.
- Authentication requirements.
- Business rules.
- Every responsive layout.

Mark missing information as NEEDS CONFIRMATION.
