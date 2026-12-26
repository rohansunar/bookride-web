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

See `APP_ARCHITECTURE.md` sections 3 and 4 for the folder layout and the customer and operator flows.

## 4. Customer Feature Inventory

| Feature | Figma reference | Design observations | Backend dependency | Current status |
|---|---|---|---|---|
| Home | Home (`1:635`, `6:364`) | Customer landing with booking-mode tabs, route search, bottom nav | Route-search API + **public locations API (missing)** | IMPLEMENTED (UI); Shared Cab search uses the live documented endpoint (no sample route fallback); validation remains in place; Private Cab hidden (`PRIVATE_CAB_ENABLED` is off); header "Find booking" link → `/find-booking`; bottom nav shows only the centered Home item; temporary location list remains until a public locations API contract is supplied |
| Login | Login | Login interface | Authentication API | DESIGN AVAILABLE; NOT IMPLEMENTED |
| Shared Cab Search Results | Shared Cab Booking (`1:191`) | Ride cards with times, duration, vehicle, seats-left, CTA | `POST /search-available-routes` | IMPLEMENTED (live API only; no fixture fallback) |
| Private Cab Booking | Private Cab Booking | Vehicle selection: Hatchback, Sedan, Premium SUV and Tempo Traveller; sticky bottom action | Private Cab search API — NOT AVAILABLE | SWITCHED OFF via `PRIVATE_CAB_ENABLED` (no home tab, `/book/private` returns 404); Coming Soon screen code retained; vehicle-selection design NOT IMPLEMENTED |
| Shared Cab Booking (seat selection) | Shared Cab Booking (`1:191`), Seat Selection (`5:25`) | Seat map with legend, vehicle art, boarding/drop-off fields, sticky Continue CTA | `GET /get-vehicle-seats` — **schema verified live**; stops/boarding-point API NOT documented | IMPLEMENTED — real seat selection works (fixture + live); `seats` param only filters rides (`minSeats`); customer picks 1 to min(8, bookable seats) seats, fare summary shows per-seat fares and total; stale selections pruned on availability change; boarding/drop-off selects use labelled demo stops (`mock-booking.ts`) pending stops API; Continue → `/book/details` |
| Add Your Details | Add Your Details (`1:573`) | Name/phone/email form, teal Continue CTA, bottom nav | Customer details submit API — NOT documented | IMPLEMENTED (UI + validation; empty fields, no prefill; sessionStorage only, no submit) |
| Trip Summary & Pay (Booking Confirmation `1:311`) | Itinerary timeline, co-passenger/driver card, seat chips, fare breakdown, Confirm & Pay CTA | `POST /booking-summary` (server-computed itinerary, points, operator, seats, fares, total); `POST /create-booking` on Confirm; driver API — NOT documented | IMPLEMENTED at `/book/summary` matching Figma `1:311` — real trip/seat/fare data; unavailable Figma elements (booking ref, driver, KYC, fee split) omitted or demo-labelled; Confirm & Pay → `/book/payment-confirmation` as demo navigation (no payment processed) |
| Payment Confirmation (`4:10`) | Payment Success layout: paid pill, trip details, boarding reminder, View My Bookings + boarding-pass CTAs | Payment initiation/verification + booking confirmation APIs — NOT documented | IMPLEMENTED at `/book/payment-confirmation` — the customer-facing booking reference (`booking_number`) is shown with a copy button; the boarding-pass and "View My Bookings" CTAs were removed; the primary CTA is "Book Another Journey" → `/` |
| Booking Confirmation | Booking Confirmation | Confirmation interface and itinerary content | Booking API and confirmed booking data | COVERED by `/book/payment-confirmation` demo preview |
| Live Ride Tracking (`1:419`) | Boarding QR, driver card, status/itinerary sections | Tracking/location API — NOT documented | REMOVED — the `/bookings/track` page and its boarding-pass view were deleted; no tracking API exists |
| My Bookings (`1:502`) | Upcoming/Completed/Cancelled tabs, booking cards, bottom nav | Customer booking API — NOT documented | REMOVED — `/bookings` route, MyBookings component, Bookings bottom-nav item, and `nav-bookings.svg` icon were deleted |
| Find Booking | Booking reference lookup | Public `GET find-booking?reference=` Edge Function | IMPLEMENTED at `/find-booking` — looks up a booking by its 8-character reference (case-insensitive) and shows reference, status, payment status, and trip details; no customer PII is returned |
| Profile & Settings | Profile & Settings | Customer account settings interface | Customer profile API | DESIGN AVAILABLE; NOT IMPLEMENTED |

Do not assume specific booking, cancellation, payment or tracking rules from these screen names.

## 5. Operator Feature Inventory

| Feature | Figma reference | Design observations | Backend dependency | Current status |
|---|---|---|---|---|
| Operator Home | Operator Home | Operator dashboard with vehicle, payment-review and today's booking counts | `operator-vehicles`, paginated `operator-vehicle-bookings` | IMPLEMENTED at `/operator/dashboard` |
| Operator Booking List | NEEDS CONFIRMATION | Bookings awaiting payment review, confirmed, and cancelled after payment; filters by vehicle, travel from/to, and payment status; pagination; confirm/reject for awaiting-review bookings | `operator-vehicle-bookings` GET (`state`, `from`, `to`) and PATCH; `bookings.payment_review` permission | IMPLEMENTED on `/operator/bookings` |
| Operator Profile | Operator Profile | Operator profile interface | Operator profile API | DESIGN AVAILABLE; NOT IMPLEMENTED |
| Driver Registration | Operator Driver & Vehicle Registration | Driver registration interface | Driver management API | DESIGN AVAILABLE; NOT IMPLEMENTED |
| Operator Google Login | Login | Operator-only Google sign-in | Supabase Auth Google provider | IMPLEMENTED at `/operator/login`; callback at `/operator/auth/callback`; API authorization remains server-enforced |
| Vehicle Registration | Operator Driver & Vehicle Registration | Registration plate and seat layout selection | `operator-vehicles`; vehicle layout catalog read | IMPLEMENTED at `/operator/vehicles`; catalog access requires Supabase Data API read permission |
| Vehicle Management | Operator Vehicles | Vehicle listing, creation, update and removal; a switch turns bookings on (`active`) or off (`approved`) for approved vehicles | `operator-vehicles` (`PATCH ?resource=bookings`) | IMPLEMENTED at `/operator/vehicles` |
| Vehicle Subscription | Operator Vehicles | After adding a vehicle: choose a plan, pay by UPI QR, submit the UTR (same as seat booking); status shown per vehicle on the vehicles page and the dashboard (plan name and status badge) with Subscribe / Upgrade plan / Complete payment. A running subscription can only move to a longer plan (no same-length renewal, no downgrade), and nothing can be bought while a payment is under review; enforced by the Edge Function | `operator-vehicle-subscriptions` | IMPLEMENTED at `/operator/vehicles`; design NOT in Figma; plans, prices and the payee UPI ID are set in the admin panel |
| Trip Management | Operator Home | Vehicle schedules; one-time and weekly recurring trips | `operator-trips` | IMPLEMENTED at `/operator/trips`, opened from "Manage stops & fares" on the vehicle list (locked without an active subscription) |
| Trip Stops | Operator Home | Ordered locations with arrival/departure times and the pickup/drop-off points offered at each | `operator-trip-stops`; location catalog read | IMPLEMENTED at `/operator/trips/[tripId]`; uses existing location catalog and RLS visibility |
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
| Customer search → seats → details → booking → payment | Implemented against the live APIs |
| My Bookings | This device only; needs a customer bookings API |
| Live tracking, Private Cab | Not available |
| Operator vehicles, trips, stops, fares, payment review | Implemented |
| Tests | `npm test`: API client, booking contract, search validation |
