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

| Browser URL | Feature component | Status |
|---|---|---|
| `/` | `search/HomeSearchSection` | IMPLEMENTED |
| `/book/seat?trip_id=` | `booking/SeatSelection` | IMPLEMENTED |
| `/book/details` | `booking/BookingDetails` | IMPLEMENTED |
| `/book/summary` | `booking/BookingSummary` | IMPLEMENTED (creates the booking) |
| `/book/payment-confirmation` | `booking/PaymentConfirmation` | IMPLEMENTED (submits the UPI transaction ID) |
| `/book/private` | `booking/PrivateComingSoon` | Coming Soon |
| `/bookings` | `bookings/MyBookings` | PARTIAL: this device only; no customer bookings API |
| `/bookings/track?booking=` | `bookings/TrackRide` | PARTIAL: boarding pass only; no tracking API |
| `/operator/*` | `auth/OperatorLogin`, `operator/*View` | IMPLEMENTED |

- Search criteria and booking data never appear in the URL.
- Steps opened without the earlier data show a restart notice.
- Location suggestions are a fixed list (`search/locations.ts`) until a public locations endpoint exists.

## 4. Figma Screen Inventory

### Operator route behavior

- `/operator/login` starts Google OAuth through Supabase Auth and returns to `/operator/auth/callback`.
- `src/proxy.ts` refreshes the Supabase cookie session and redirects unauthenticated operator pages to `/operator/login`. The callback provisions the signed-in user through the supplied `provision_current_user_operator` RPC. Protected Edge Functions remain the authorization boundary and check operator membership and permissions.
- Dashboard vehicle count comes from `operator-vehicles`. Booking pages are loaded from `operator-vehicle-bookings` for each vehicle; the dashboard counts future service dates and payments whose status is `submitted`.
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
