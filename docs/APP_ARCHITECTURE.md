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

```text
src/
├── app/          routes only: each page renders one feature component
├── features/
│   ├── search/   form, results, request/response schema, API, store
│   ├── booking/  seats, details, summary, payment: schema, API, draft store
│   ├── bookings/ saved bookings and reference lookup
│   ├── operator/ operator screens, typed CRUD APIs, queries
│   └── auth/     operator sign-in and provisioning
├── components/   shared UI, layout, providers
└── lib/
    ├── api/      the single HTTP client and base URLs
    ├── storage/  schema-validated Web Storage stores
    ├── supabase/ authentication clients only
    └── utils/    date and formatting helpers
```

Rules: a feature owns its `api.ts`, `schema.ts` and `components/`. All backend calls go through `lib/api/client.ts`, and every endpoint path and base URL is defined once in `lib/api/endpoints.ts` (`ENDPOINTS`). Add or change an endpoint there only. The Supabase SDK is used for authentication only. Tests sit beside the code they cover.

### Operator feature layout

```text
features/operator/
├── api.ts, queries.ts, types.ts   Edge Function calls, data loading, shared types
├── session.ts                     recovery from a rejected token
├── subscription.ts, profile.ts    pure business rules
└── components/
    ├── shell/       layout, sign-in check, navigation
    ├── dashboard/   overview page
    ├── vehicles/    list, form, subscription steps
    ├── trips/       trips, stops, seat fares
    ├── bookings/    bookings page and list
    ├── profile/     operator profile
    └── ui/          pieces shared by these screens
```

A `*View.tsx` file owns a page's data and actions; the files beside it render one part each. Logic that needs no React lives in a plain `.ts` file with a test.

### Debugging

- `ApiError.request` names the failed call (for example `GET operator-vehicles`) and `ApiError.status` its HTTP status. In development each failure is also logged as `[api] ...`.
- Run `npm run check` (type-check, lint, tests) before committing.

## 4. Current Implementation Status

Customer flow (no sign-in):

| Step | Route | Backend call |
|---|---|---|
| Search and results | `/` | `POST search-available-routes` |
| Seats, pickup and drop-off | `/book/seat?trip_id=` | `GET get-vehicle-seats` |
| Passenger details | `/book/details` | none |
| Review | `/book/summary` | `POST booking-summary` (read-only review), then `POST create-booking` on Confirm (holds seats 10 minutes) |
| Payment and confirmation | `/book/payment-confirmation` | `POST submit-booking-payment` |
| Find booking | `/find-booking` | `GET find-booking?reference=` |

`/book/private` is a Coming Soon screen, currently switched off (404) by `PRIVATE_CAB_ENABLED` in `src/config/features.ts`.

Operator: `/operator/login`, `/operator/auth/callback`, `/operator/dashboard`, `/operator/bookings`, `/operator/vehicles`, `/operator/trips`, `/operator/trips/[tripId]`. CRUD uses the `operator-*` Edge Functions through `features/operator/api.ts`. Locations, vehicle layouts and operator provisioning have no Edge Function and use the Supabase REST API.

### Contracts

`create-booking` takes `trip_id`, `pickup_stop_id`, `dropoff_stop_id`, `pickup_point_id`, `dropoff_point_id`, `travel_date`, `seat_codes`, `customer_name`, `customer_phone`, `customer_email` and returns `booking_id`, `status`, `payment_status`, `total_amount`. This follows the backend function source; the backend's `APIs.md` currently shows the payment body for it.

`booking-summary` takes the same body as `create-booking` and returns `summary` with `origin`, `destination`, `departs_at`, `arrives_at`, `duration_minutes`, `pickup_point`, `dropoff_point`, `operator`, `vehicle`, `seats`, `fare_breakdown` (`items`, `total`) and `customer`. It is public and holds nothing; the summary page shows its fares and total instead of computing them.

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

`lib/api/client.ts` builds URLs, attaches the token and `apikey`, applies timeouts (10s reads, 20s booking writes) and normalizes errors into `ApiError`. Messages from 4xx responses are shown to the user; 5xx details are not. Customer responses are validated with zod; operator responses are typed only.

`NEXT_PUBLIC_SUPABASE_URL` is the project root; a trailing `/functions/v1` is tolerated.

## 11. State Management

TanStack Query holds server data. The current search and booking draft are tab-scoped `sessionStorage`; completed bookings are `localStorage` without name, phone or email.

## 12. Authentication and Authorization

The Figma inventory includes a Login screen and customer/operator experiences.

The operator workspace uses Supabase Auth Google OAuth and an SSR cookie-based browser client. Supabase Edge Functions validate bearer JWTs and active operator membership/permissions. The operator shell redirects users without a session to `/operator/login`; the shell does not replace backend authorization. When the backend answers `401` to an operator request, the session is refreshed and the request retried once; if that fails, this device's session is cleared and the shell redirects to login (`features/operator/session.ts`). Sign out ends the session on the current device only. Google sign-in always asks which account to use, and cached operator data is discarded whenever the signed-in account changes. Customer authentication, driver login policy, and customer route access remain unimplemented.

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
