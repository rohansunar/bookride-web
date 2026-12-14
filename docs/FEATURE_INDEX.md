# WAYO Frontend — Feature Index

## 1. Purpose

This document tracks WAYO features across four separate states:

1. Design reference exists.
2. Product requirements are approved.
3. Frontend implementation exists.
4. Implementation has been tested.

These states must not be treated as interchangeable.

A Figma screen does not prove that its feature is implemented or that its business rules are finalized.

## 2. Feature Status Definitions

| Status | Meaning |
|---|---|
| DESIGN AVAILABLE | A corresponding Figma design has been identified |
| NEEDS CONFIRMATION | Requirements or behavior are incomplete |
| PROPOSED | Suggested functionality awaiting approval |
| APPROVED | Product requirements have been approved |
| IN PROGRESS | Implementation has started |
| IMPLEMENTED | Working frontend functionality exists |
| TESTED | Relevant tests have actually passed |

Record design availability separately from implementation status.

## 3. Current Frontend Implementation

The source now contains:
- Next.js root layout with Plus Jakarta Sans and WAYO metadata.
- WAYO design tokens in `src/app/globals.css`.
- Home screen at `/home` (customer route group).
- Shared Cab search results at `/book/search`.
- Shared Cab seat step `/book/seat`, details step `/book/details`, demo summary `/book/summary`, demo payment-confirmation `/book/payment-confirmation`, My Bookings `/bookings` and demo Track Ride `/bookings/track`; `/book/pickup` remains a blocked placeholder.
- Private Cab Coming Soon screen at `/book/private`.
- Booking fixtures in `src/features/booking/mock-booking.ts` (demo stops) and `src/features/bookings/mock-bookings.ts` (demo bookings) — clearly labelled, kept separate from API types.
- API layer in `src/lib/api/` (types, config, request function, fixtures, per-route response validation; 10s timeouts on live calls).
- Home search validation in `src/features/home/search-validation.ts` (pure helpers, hybrid on-change/on-blur/on-submit timing) with vitest unit tests (`npm test`).
- Shared `BottomNav` in `src/components/layout/`.
- Development-only `ApiModeBadge` (`src/components/shared/`) showing Fixture/Live API mode.
- Default Next.js starter homepage at `/` (unchanged).

Feature modules exist under `src/features/home` and `src/features/booking` (search results only).

NOTE: From/To location suggestions on Home currently use **temporary fixture lists** (`src/features/home/mock-data.ts`). They are not backend-supported locations — submission is restricted to values in that list until a locations API is supplied. Boarding/drop-off stop options on `/book/seat` use **demo fixtures** (`src/features/booking/mock-booking.ts`), clearly labelled as mock data pending a customer stops API; the old `/book/pickup` step is a blocked placeholder.

## 4. Customer Feature Inventory

| Feature | Figma reference | Design observations | Backend dependency | Current status |
|---|---|---|---|---|
| Home | Home (`1:635`, `6:364`) | Customer landing with booking-mode tabs, route search, popular routes, bottom nav | Route-search API + **locations API (missing)** | IMPLEMENTED (UI); Shared Cab search hardened (explicit suggestion selection, strict calendar-date + advance-window validation, seats 1–8, duplicate-submit guard); Private Cab CTA labelled "Coming Soon" → `/book/private` preview; Popular Routes marked "Demo"; header bookings icon → `/bookings`; locations are temporary fixtures |
| Login | Login | Login interface | Authentication API | DESIGN AVAILABLE; NOT IMPLEMENTED |
| Shared Cab Search Results | Shared Cab Booking (`1:191`) | Ride cards with times, duration, vehicle, seats-left, CTA | `POST /search-available-routes` | IMPLEMENTED (fixture mode default; live mode via env) |
| Private Cab Booking | Private Cab Booking | Vehicle selection: Hatchback, Sedan, Premium SUV and Tempo Traveller; sticky bottom action | Private Cab search API — NOT AVAILABLE | Coming Soon screen IMPLEMENTED at `/book/private` (no API calls, no results); vehicle-selection design NOT IMPLEMENTED |
| Shared Cab Booking (seat selection) | Shared Cab Booking (`1:191`), Seat Selection (`5:25`) | Seat map with legend, vehicle art, boarding/drop-off fields, sticky Continue CTA | `GET /get-vehicle-seats` — **schema verified live**; stops/boarding-point API NOT documented | IMPLEMENTED — real seat selection works (fixture + live); `seats` param = passenger count = exact seats required; stale selections pruned on availability change; boarding/drop-off selects use labelled demo stops (`mock-booking.ts`) pending stops API; Continue → `/book/details` |
| Add Your Details | Add Your Details (`1:573`) | Name/phone/email form, teal Continue CTA, bottom nav | Customer details submit API — NOT documented | IMPLEMENTED (UI + validation; empty fields, no prefill; sessionStorage only, no submit) |
| Trip Summary & Pay (Booking Confirmation `1:311`) | Itinerary timeline, co-passenger/driver card, seat chips, fare breakdown, Confirm & Pay CTA | `GET /get-vehicle-seats` data + booking params; booking/driver/payment APIs — NOT documented | IMPLEMENTED at `/book/summary` matching Figma `1:311` — real trip/seat/fare data; unavailable Figma elements (booking ref, driver, KYC, fee split) omitted or demo-labelled; Confirm & Pay → `/book/payment-confirmation` as demo navigation (no payment processed) |
| Payment Confirmation (`4:10`) | Payment Success layout: paid pill, trip details, boarding reminder, View My Bookings + boarding-pass CTAs | Payment initiation/verification + booking confirmation APIs — NOT documented | IMPLEMENTED at `/book/payment-confirmation` as DEMO PREVIEW — Figma layout preserved but PAID/booking ref/PNR/driver-verified/fee-split replaced with pending/demo states; CTAs link to `/bookings` and `/bookings/track` |
| Booking Confirmation | Booking Confirmation | Confirmation interface and itinerary content | Booking API and confirmed booking data | COVERED by `/book/payment-confirmation` demo preview |
| Live Ride Tracking (`1:419`) | Boarding QR, driver card, status/itinerary sections | Tracking/location API — NOT documented | IMPLEMENTED at `/bookings/track` as DEMO — honest "tracking unavailable" state; no map/GPS/ETA fabricated; boarding-pass QR is a labelled placeholder |
| My Bookings (`1:502`) | Upcoming/Completed/Cancelled tabs, booking cards, bottom nav | Customer booking API — NOT documented | IMPLEMENTED at `/bookings` with labelled DEMO bookings (`mock-bookings.ts`); Track Ride + Booking details actions wired |
| Profile & Settings | Profile & Settings | Customer account settings interface | Customer profile API | DESIGN AVAILABLE; NOT IMPLEMENTED |

Do not assume specific booking, cancellation, payment or tracking rules from these screen names.

## 5. Operator Feature Inventory

| Feature | Figma reference | Design observations | Backend dependency | Current status |
|---|---|---|---|---|
| Operator Home | Operator Home | Operator dashboard with vehicle, future booking, and payment-review counts | `operator-vehicles`, paginated `operator-vehicle-bookings` | IMPLEMENTED at `/operator/dashboard` |
| Operator Booking List | NEEDS CONFIRMATION | Booking details, service-date and payment-status filters, pagination, and submitted-payment review actions | `operator-vehicle-bookings` GET/PATCH; `bookings.payment_review` permission | IMPLEMENTED on `/operator/dashboard` and `/operator/bookings` |
| Operator Profile | Operator Profile | Operator profile interface | Operator profile API | DESIGN AVAILABLE; NOT IMPLEMENTED |
| Driver Registration | Operator Driver & Vehicle Registration | Driver registration interface | Driver management API | DESIGN AVAILABLE; NOT IMPLEMENTED |
| Operator Google Login | Login | Operator-only Google sign-in | Supabase Auth Google provider | IMPLEMENTED at `/operator/login`; callback at `/operator/auth/callback`; API authorization remains server-enforced |
| Vehicle Registration | Operator Driver & Vehicle Registration | Registration plate and seat layout selection | `operator-vehicles`; vehicle layout catalog read | IMPLEMENTED at `/operator/vehicles`; catalog access requires Supabase Data API read permission |
| Vehicle Management | Operator Vehicles | Vehicle listing, creation, update and removal | `operator-vehicles` | IMPLEMENTED at `/operator/vehicles` |
| Trip Management | Operator Home | Vehicle schedules; one-time and weekly recurring trips | `operator-trips` | IMPLEMENTED at `/operator/trips`, opened from "Manage stops & fares" on the vehicle list |
| Trip Stops | Operator Home | Ordered locations with arrival/departure times | `operator-trip-stops`; location catalog read | IMPLEMENTED at `/operator/trips/[tripId]`; uses existing location catalog and RLS visibility |
| Trip Fares | Operator Home | Fares by stop pair and passenger seat | `operator-trip-fares` | IMPLEMENTED at `/operator/trips/[tripId]` |

The presence of a driver registration design does not establish whether drivers have their own login accounts or can manage their own profiles. Driver registration is not included in this operator-only scope.

## 6. Feature Areas Requiring Confirmation

These are potential product areas, not confirmed requirements:

- Operator trip and schedule management.
- Route creation and management.
- Driver assignment.
- Vehicle availability.
- Seat selection and seat holds.
- Booking cancellation.
- Refund management.
- Payment history.
- Notifications.
- Admin management.
- Reporting and analytics.

Do not implement these simply because they are common in booking platforms.

## 7. Feature Documentation Template

Every feature should have an entry containing:

### Feature Name

**Description:**  
What the feature does.

**User role:**  
Who can use the feature.

**Related route:**  
Approved browser URL.

**Figma reference:**  
Screen name and node ID.

**User journey:**  
Steps the user follows, based on approved requirements and prototype behavior.

**Frontend responsibilities:**  
UI, state, validation and API integration.

**Backend dependencies:**  
Required API functionality and confirmed contract.

**Business rules:**  
Link to the relevant approved decision document.

**Loading state:**  
Expected behavior while data is loading.

**Empty state:**  
Expected behavior when no data exists.

**Error state:**  
Expected behavior when an operation fails.

**Success state:**  
Expected behavior after a successful operation.

**Responsive behavior:**  
Verified Figma references and any outstanding requirements.

**Implementation status:**  
PROPOSED / NEEDS CONFIRMATION / APPROVED / IN PROGRESS / IMPLEMENTED / TESTED.

**Design status:**  
DESIGN AVAILABLE or NEEDS DESIGN.

## 8. Feature Implementation Rules

Before implementing a feature:

1. Inspect the current source to see whether it already exists.
2. Inspect the corresponding Figma screen.
3. Review prototype navigation when available.
4. Confirm the route and user role.
5. Read related approved business decisions.
6. Identify backend API dependencies.
7. Identify reusable components that actually exist.
8. Confirm required loading, empty, error and success states.
9. Record missing requirements.
10. Update the documentation as implementation progresses.

## 9. Feature Completion Checklist

A feature can be marked IMPLEMENTED only when:

- Approved requirements are satisfied.
- The relevant screen follows the approved Figma reference.
- The correct route and navigation are implemented.
- API integration uses documented contracts, where required.
- Loading and error states are handled.
- Empty and success states are handled where applicable.
- Responsive behavior is verified against agreed requirements.
- TypeScript and lint checks pass.
- Relevant tests pass where configured.
- Documentation is updated.

Mark a feature TESTED only after the relevant tests have actually been executed and passed.

## 10. Current Project Status

| Area | Status |
|---|---|
| Next.js application setup | Present |
| Root layout | Present; Plus Jakarta Sans font, WAYO metadata |
| WAYO design tokens | Implemented in `src/app/globals.css` `@theme` |
| Home screen (`/home`) | Implemented (UI milestone; unprotected) |
| Shared Cab search (`/book/search`) | Implemented; fixture mode default, live mode via env |
| Shared Cab seat step (`/book/seat`) | Implemented — real seat map via `get-vehicle-seats`; boarding/drop-off selects use labelled demo stops pending stops API |
| Shared Cab details step (`/book/details`) | Implemented — Figma `1:573` form with validation; empty fields; no backend submit |
| Shared Cab summary (`/book/summary`) | Implemented matching Figma `1:311` Trip Summary & Pay; demo-labelled, payment CTA disabled pending booking/payment APIs |
| Shared Cab payment confirmation (`/book/payment-confirmation`) | Implemented matching Figma `4:10` layout in demo/pending state; all payment/booking actions disabled pending backend APIs |
| Shared Cab pickup/boarding step | Implemented as demo-stop selects on `/book/seat`; real stops API still pending; `/book/pickup` is an unreachable placeholder |
| Private Cab (`/book/private`) | Coming Soon screen implemented; backend unavailable |
| API client (`src/lib/api/`) | Present: types, config, search request, fixtures |
| Customer feature implementation | Partial (Home + Shared Cab search only) |
| Operator feature implementation | Not found |
| Shared component library | Partial (`BottomNav` in `src/components/layout/`) |
| Feature modules | `src/features/home`, `src/features/booking` (search only) |
| Figma screen references | Available in the WAYO Figma file |
| Backend API contract | `APIs (1).md` — search-available-routes documented; get-vehicle-seats response schema missing |

Update this table as the actual source changes.
