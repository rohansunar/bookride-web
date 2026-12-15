# WAYO Frontend — Application Architecture

## 1. Purpose

This document records the verified frontend architecture and the planned architectural direction for WAYO.

Client API reads use TanStack Query v5. Operator writes use `useMutation` through `useOperatorMutation`, which invalidates all `["operator"]` queries after a successful save. The root layout mounts a shared `QueryClientProvider` with bounded retries and a short stale time. Query functions pass TanStack's `AbortSignal` to network requests so obsolete customer searches and operator reads can be canceled. Operator query keys and reusable fetchers are defined in `src/features/operator/queries.ts`; customer route search and seat availability use query keys scoped to their search parameters.

It must distinguish the current starter implementation from future architecture.

Do not treat proposed folders, features, routes or integrations as existing code.

## 2. Verified Technology

The current frontend package uses:

- Next.js 16.4.6
- React 19.3.0
- React DOM 19.3.0
- TypeScript 5.x
- Tailwind CSS 4.3.3
- Next.js App Router
- ESLint 9.x

The exact installed versions are defined in `package.json` and `package-lock.json`.

## 3. Current Source Architecture

The uploaded project currently contains:

```text
wayo-frontend/
├── AGENTS.md
├── README.md
├── package.json
├── package-lock.json
├── next.config.ts
├── tsconfig.json
├── eslint.config.mjs
├── docs/
│   ├── PROJECT_RULES.md
│   ├── APP_ARCHITECTURE.md
│   ├── ROUTE_MAP.md
│   ├── FEATURE_INDEX.md
│   └── decisions.md
├── public/
│   ├── images/
│   └── icons/
└── src/
    ├── app/
    │   ├── (public)/
    │   ├── (customer)/
    │   ├── (operator-auth)/
    │   ├── (operator)/
    │   ├── favicon.ico
    │   ├── globals.css
    │   └── layout.tsx
    ├── components/
    ├── features/
    │   ├── booking/
    │   ├── home/
    │   └── operator/
    └── lib/
        ├── api/
        ├── supabase/
        └── utils/
```

The current source contains customer feature modules and the operator feature module described below. Other planned areas remain unimplemented unless listed in the route inventory.

## 4. Current Implementation Status

### Implemented routes

- `/` — `src/app/(public)/page.tsx`: default Next.js starter page (unchanged).
- `/home` — `src/app/(customer)/home/page.tsx`: WAYO Home screen. Temporary UI milestone; **not protected** (no auth exists). Shared Cab search navigates to `/book/search` with query params.
- `/book/search` — `src/app/(customer)/book/search/page.tsx`: Shared Cab search results. Client-side fetch via `src/lib/api/`.
- `/book/private` — `src/app/(customer)/book/private/page.tsx`: Private Cab **Coming Soon** screen (`PrivateComingSoon`). Makes no API calls; Private Cab backend is not available.
- `/book/seat` — `src/app/(customer)/book/seat/page.tsx`: Shared Cab seat selection (Figma `5:25`). Fetches the trip via route search, then real seat data via `get-vehicle-seats`; seat map layout derives from `seat_rows`. Boarding/drop-off selects appear after ≥1 seat is selected using **demo stops** from `mock-booking.ts` (labelled mock data — no customer stops API documented). Continue requires seat + both stops and navigates to `/book/details` with full booking context in query params; no reservation is created.
- `/book/details` — `src/app/(customer)/book/details/page.tsx`: Add Your Details form (Figma `1:573`). Client-side validation (name, 10-digit Indian phone, email); fields start empty (no demo prefill); valid submit stores non-sensitive demo details in `sessionStorage` and routes to `/book/summary`. No backend submit.
- `/book/summary` — `src/app/(customer)/book/summary/page.tsx`: Trip Summary & Pay matching Figma `1:311` (Booking Confirmation). Shows real itinerary (times/duration/stops), operator/vehicle/plate, selected-seat chips, fare total and sessionStorage customer details. Labelled demo — no booking ref, driver/KYC or fee-split data exists. "Confirm & Pay" is enabled as demo navigation → `/book/payment-confirmation` (footer note: no payment processed, no seat reserved).
- `/book/payment-confirmation` — `src/app/(customer)/book/payment-confirmation/page.tsx`: Payment Confirmation layout (Figma `4:10`) in demo/pending state — real trip/seat/fare/stop params, all success/payment elements replaced with honest pending labels. "View My Bookings" → `/bookings`; "Open Boarding Pass & Track Ride" → `/bookings/track`.
- `/bookings` — `src/app/(customer)/bookings/page.tsx`: My Bookings (Figma `1:502`). Upcoming/Completed/Cancelled tabs over demo booking fixtures (`src/features/bookings/mock-bookings.ts` — `DEMO_BOOKINGS`, labelled demo IDs, no bookings API). Card actions deep-link into `/bookings/track` and `/book/summary` via `demoBookingQuery()`.
- `/bookings/track` — `src/app/(customer)/bookings/track/page.tsx`: Track Ride (Figma `1:419`) in honest demo state — boarding-pass placeholder (no QR until a real booking exists), operator/vehicle/seat card, static itinerary, explicit "tracking unavailable" banner. No map, GPS, driver location, ETA or progress is fabricated.
- `/book/pickup` — `src/app/(customer)/book/pickup/page.tsx`: blocked placeholder page, unreachable via normal UI (superseded by boarding/drop-off fields on `/book/seat`).
- `/operator/login` and `/operator/auth/callback` — Supabase Google OAuth entry and server-side callback, which exchanges the code, provisions the operator through `provision_current_user_operator`, and refreshes the session.
- `/operator/dashboard` — vehicle count and future booking count.
- `/operator/vehicles` — operator vehicle CRUD.
- `/operator/trips` — one-time and recurring trip schedule CRUD. It has no menu item; each vehicle opens it as `/operator/trips?vehicle_id=…`.
- `/operator/trips/[tripId]` — ordered trip stops and per-seat stop-pair fare CRUD.

### API layer (`src/lib/api/`)

- `types.ts` — `SearchRoutesRequest`, `RouteResult`, `SearchRoutesResponse` matching `APIs (1).md`.
- `config.ts` — `API_BASE_URL` (`NEXT_PUBLIC_WAYO_API_BASE_URL`, defaults to the documented Supabase functions URL) and `API_MODE` (`NEXT_PUBLIC_WAYO_API_MODE=live` or `NEXT_PUBLIC_API_MODE=live` enables live calls; default `fixture`; WAYO var takes priority). Live mode never falls back to fixtures — backend failures surface as errors.
- `search.ts` — `searchAvailableRoutes()` POSTs to `/search-available-routes`; no auth headers (none documented for this endpoint). Exports `requestSignal()` which combines the 10s `AbortSignal.timeout` with an optional caller `AbortSignal` (React Query cancellation) via `AbortSignal.any`, with a manual `AbortController` fallback for older runtimes; caller aborts are rethrown untouched while timeouts map to a distinct "Request timed out" error (`isTimeoutError`). Validates every route object field-by-field; malformed responses throw a normalized `SearchApiError` with generic user-facing messages (no server internals leaked).
- `seats.ts` — `getVehicleSeats()` GETs `/get-vehicle-seats` with the five documented query params; same `requestSignal()` timeout/cancellation handling and validation style. Response schema verified against a live call: `{vehicle: {trip_id, vehicle_id, plate_no, seat_count, seat_rows, from_stop_order, to_stop_order, seats[{seat_code, booked, total_price}]}}`. Validation requires non-empty `seat_code`, boolean `booked`, and finite positive `total_price`. Fixture mode returns sample data.
- `fixtures.ts` — sample Darjeeling→Siliguri route + sample seat map from the API doc/verified response; returns empty/unavailable for other queries.
- `src/lib/supabase/browser.ts`, `server.ts`, and `proxy.ts` — Supabase SSR clients use cookie-based session storage and the `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` settings, matching `car-seat-booking`.
- `src/proxy.ts` refreshes sessions and redirects unauthenticated `/operator/*` requests to `/operator/login`; the login and callback routes remain public.
- `src/features/operator/api.ts` — typed operator Edge Function requests and read-only location/layout catalog queries.

### Operator API contracts

- `operator-vehicles`: `GET` list; `POST` create; `PATCH`/`DELETE` with `vehicle_id`. Vehicle create/update fields are `plate_no`, `vehicle_layout_id`, and optional `status` (`draft` or `pending`).
- `operator-trips`: `GET` by `vehicle_id`; `POST` with `vehicle_id`, `departs_at`, `arrives_at`, `operating_days`, and `time_zone`; `PATCH`/`DELETE` with `trip_id`. One-time trips use timestamps and null `operating_days`; weekly trips use null timestamps and unique ISO weekdays 1–7.
- `operator-trip-stops`: `GET` with `vehicle_id` and `trip_id`; `POST` with those IDs plus `location_id` and the applicable timestamp or time fields; `PATCH`/`DELETE` also use `stop_id`. The backend appends new stops and permits deletion of the final stop only.
- `operator-trip-fares`: `GET` with vehicle/trip IDs returns the seat fare grid; `POST` creates a price; `PATCH` updates a price; `DELETE` removes it. Fare writes identify a seat and a `from_stop_order`/`to_stop_order` pair.
- `operator-vehicle-bookings`: paginated `GET` by `vehicle_id`, `limit`, and `offset`. The dashboard counts future `service_date` values for all pages, comparing in `Asia/Kolkata`.
- `locations` and `vehicle_layouts` are read through the authenticated Supabase Data API because no operator catalog Edge Functions are present. Location reads follow the supplied RLS policy. Layouts are shared catalog data, and the supplied schema does not enable RLS for that table; the project must grant the required Data API read access.
- The supplied `platform-admin-dashboard` is not used for operator counts because it is platform-admin scoped.

### Feature modules

- `src/features/home/` — HomeHeader (bookings icon → `/bookings`), HomeSearchSection (Shared/Private tabs; remounts search card per mode), RouteSearchCard (hybrid validation — touched/submitted timing over pure helpers), `search-validation.ts` (framework-free field/cross-field/form validators, unit-tested), PopularRoutes (static cards marked "Demo"), `mock-data.ts` (**temporary** `LOCATIONS`/`LOCATION_OPTIONS` — NOT backend data; replace when a locations API supplying canonical ids is supplied). Pickup selection was removed from the homepage; it now belongs to the post-seat `/book/pickup` step.
- `src/features/booking/` — SearchResults, RideResultCard, PrivateComingSoon, SeatSelection, SeatMap, BookingDetails, BookingSummary, PaymentConfirmation, PickupSelection (placeholder), `search-request.ts` (shared query-param → request builder with date/seats validation), `booking-context.ts` (`parseBookingContext` — validated booking params shared by summary/payment/track pages), `mock-booking.ts` (demo stops only — fixtures, never mixed into API types/responses).
- `src/features/bookings/` — MyBookings, TrackRide, `mock-bookings.ts` (demo bookings only — fixtures, never mixed into API types/responses).
- `src/components/layout/BottomNav.tsx` — shared customer bottom nav (Home → `/home`, Bookings → `/bookings` active on nested routes; Boarding/Profile placeholders).
- `src/components/shared/ApiModeBadge.tsx` — development-only indicator showing Fixture/Live API mode; renders nothing in production builds (`NODE_ENV` check).
- `src/components/shared/NoticeState.tsx` — shared centered notice (message + action link) for missing/invalid booking-context screens across the booking flow.

### Known API gaps

- No locations/cities endpoint documented or verified — From/To autocomplete currently uses a **temporary fixture list** (`src/features/home/mock-data.ts` → `LOCATION_OPTIONS`), not backend data. Required contract: active locations with canonical `id` + `name`.
- Boarding/drop-off stop selection uses demo fixtures (`mockStopsFor` in `mock-booking.ts`) because no customer endpoint lists stop names/IDs — the UI is clearly labelled "Demo stops (mock data)". Real stops integration remains pending the customer stops API contract.
- `get-vehicle-seats` response schema was verified live on 2026-12-12, but the endpoint currently returns **HTTP 500 `"Unable to retrieve vehicle seat layout."` for every well-formed request** (re-verified 2026-12-15, including bogus IDs — param validation 400s work correctly, so the failure is inside layout retrieval; root cause requires Edge Function source/logs which are not in this repo). Live seat selection is blocked until the backend is fixed; fixture mode works. No seat-hold/reservation or booking-creation endpoint is documented, so `/book/summary` and `/book/payment-confirmation` are labelled demo states and no payment is processed.
- No customer bookings list API — `/bookings` renders labelled demo fixtures (`mock-bookings.ts`). No tracking/location/ETA API — `/bookings/track` shows an explicit tracking-unavailable state with no fabricated map/GPS/ETA.
- Search response lacks price, rating, vehicle make/model, stop location names and captain type shown in Figma — those card elements are omitted rather than fabricated.
- No Private Cab search endpoint — `/book/private` is a Coming Soon screen and intentionally calls no API.

### `src/app/layout.tsx`

The root layout currently:
- Imports the global stylesheet.
- Loads Plus Jakarta Sans through `next/font/google`.
- Defines WAYO metadata.
- Renders the root HTML and body elements.

### `src/app/(public)/page.tsx`

The homepage currently renders default Next.js starter content.

It is the only page source currently present in the uploaded project.

The `(public)` route group does not appear in the browser URL. The page maps to `/`.

### `src/app/globals.css`

The stylesheet currently:
- Imports Tailwind CSS.
- Defines starter background and foreground variables.
- Defines starter font theme variables.
- Contains a dark-mode media query.
- Uses starter body styling.

It does not yet contain a verified WAYO design-token system.

### `public/`

Contains the project's public asset directory structure. Inspect actual asset files before reusing them. Do not assume that a particular WAYO logo, icon or image exists without checking.

## 5. Planned Frontend Architecture

Document the actual directory tree separately from the proposed architecture.:

```text
src/
├── app/
│   ├── (public)/
│   ├── (auth)/
│   ├── (customer)/
│   ├── (operator)/
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ui/
│   ├── layout/
│   └── shared/
├── features/
│   ├── auth/
│   ├── booking/
│   ├── trips/
│   ├── vehicles/
│   ├── drivers/
│   └── users/
├── hooks/
├── lib/
│   └── api/
├── config/
└── types/
```

This is not an instruction to create every directory immediately. Introduce folders when the corresponding implementation requires them. Confirm the final organization before a major restructuring.

## 6. Responsibilities of Planned Areas

### `src/app/`

Next.js routes, layouts, page entry points, metadata and route-level loading/error handling.

Pages should compose feature components rather than contain all feature logic.

### `src/components/`

Reusable UI, layout and shared components. Only place a component here when it is genuinely reusable.

### `src/features/`

Feature-specific UI, state, types and feature-level API functions.

Do not create feature modules merely because their names appear in the Figma file.

### `src/hooks/`

Custom hooks shared across features.

### `src/lib/`

Shared utilities and infrastructure, including the API client when approved.

### `src/config/`

Application configuration.

### `src/types/`

Shared application-level TypeScript types. Feature-specific types may remain inside their feature folder.

## 7. Frontend and Backend Boundary

The frontend and backend are intended to be separate applications.

The backend is described as a NestJS application, but its source code and API contracts are not included in this frontend archive.

### Frontend responsibilities

- Rendering interfaces.
- Navigation.
- User interaction.
- UI state.
- Form-level validation.
- API communication.
- Displaying backend data and operation results.
- Loading, empty, success and error feedback.

### Backend responsibilities

Subject to the confirmed backend requirements:

- Authentication and authorization.
- Business-rule enforcement.
- Booking validation and confirmation.
- Availability validation.
- Final fare calculation.
- Payment verification.
- Persistence.
- Ownership and permission validation.

The frontend must not directly access the backend database or become the authoritative source of sensitive business decisions.

## 8. Proposed Component Flow

```text
Next.js Route
      |
      v
Feature Page / Container
      |
      +---- Feature Components
      |
      +---- Shared UI Components
      |
      +---- Feature Hooks / State
      |
      +---- Feature API Functions
                    |
                    v
              Shared API Client
                    |
                    v
             NestJS HTTP API
```

This is a proposed logical architecture. The current ZIP does not yet contain these feature or API layers.

## 9. Server and Client Components

- Prefer Server Components by default.
- Use Client Components when browser APIs, event handlers or interactive client state are needed.
- Keep client boundaries small.
- Do not add `use client` to an entire page without a reason.
- Do not expose private environment variables to browser code.

The current homepage and root layout should be inspected before deciding how to split future interactive screens.

## 10. API Integration

A centralized API integration layer is recommended.

Proposed responsibilities:

### Feature API functions

- Define feature-specific requests.
- Use confirmed endpoint paths.
- Use typed request and response contracts.
- Translate backend errors into feature-appropriate handling where needed.

### Shared API client

- Read the approved API base URL from environment configuration.
- Apply common request behavior.
- Handle common error formats.
- Support the confirmed authentication transport.

The `/api/v1/` prefix has been discussed as a plan, but it is not verified by this frontend ZIP. Confirm the actual backend API base URL and version prefix before implementation.

## 11. State Management

Use the simplest solution that satisfies the feature.

Separate:
- Local UI state.
- Server data.
- Shared application state.

Do not install a global state library until the need is established and approved.

The data fetching, caching and shared-state strategy remains to be confirmed.

## 12. Authentication and Authorization

The Figma inventory includes a Login screen and customer/operator experiences.

The operator workspace uses Supabase Auth Google OAuth and an SSR cookie-based browser client. Supabase Edge Functions validate bearer JWTs and active operator membership/permissions. The operator shell redirects users without a session to `/operator/login`; the shell does not replace backend authorization. Customer authentication, driver login policy, and customer route access remain unimplemented.

Frontend route handling is not sufficient authorization. The backend must validate the authenticated identity and permissions for protected operations.

## 13. Figma Design Architecture

The approved WAYO Figma file is the visual source of truth:

https://www.figma.com/design/L5Z79ZR6yluksLbYuHa4s7/wayo?node-id=6-427

The Figma inventory includes customer booking and account screens, plus operator and vehicle-management screens.

Use the relevant Figma frame when implementing each screen. Do not infer exact tokens or interaction behavior from screen names alone.

The current global stylesheet does not yet implement a verified WAYO design system.

## 14. Decisions Requiring Confirmation

Before implementing dependent functionality, confirm:

1. Authentication mechanism and session behavior.
2. Customer, operator and any driver access model.
3. API base URL, version prefix and endpoint contracts.
4. API success and error response formats.
5. Data fetching and caching strategy.
6. Shared state requirements.
7. Payment integration and payment return flow.
8. Booking, availability and pricing rules.
9. Route and schedule management responsibilities.
10. Responsive layouts not shown in the supplied Figma references.

## 15. Architecture Change Policy

Before a major architecture change:

1. Describe the existing implementation.
2. Explain the proposed change and reason.
3. Identify affected routes and features.
4. Identify migration requirements.
5. Obtain approval where the change affects established architecture.
6. Update this document after the change is made.
