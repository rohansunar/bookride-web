# WAYO Intercity

WAYO's booking frontend and operator workspace use Next.js App Router, React, TypeScript, and Tailwind CSS.

API reads use TanStack Query for request cancellation, caching, retry behavior, and refresh. The shared `QueryClientProvider` lives in `src/components/providers/TanStackQueryProvider.tsx`; operator query keys and fetchers are in `src/features/operator/queries.ts`.

## Local development

1. Copy `.env.example` to `.env.local`.
2. Set the Supabase project URL, publishable key, and Edge Functions URL. The auth client reads `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, matching `car-seat-booking`.
3. In Supabase Auth, enable Google and add `http://localhost:3000/operator/auth/callback` to the redirect URL allowlist.
4. Run the app:

```bash
npm install
npm run dev
```

Open `http://localhost:3000/operator/login` to sign in to the operator workspace. The signed-in Google account must have an active operator membership and the permissions required by the operator APIs.

## Operator features

- `/operator/dashboard` — vehicle and future booking counts.
- `/operator/vehicles` — create, update, and remove vehicles.
- `/operator/trips` — create, update, and remove one-time or weekly trip schedules.
- `/operator/trips/[tripId]` — manage ordered stops and fares by seat and stop pair.

Operator writes go through the permission-checked Supabase Edge Functions. Location and vehicle-layout pickers read the Supabase Data API using the authenticated session. Review `docs/APP_ARCHITECTURE.md` for the API contracts and data-access notes.

## Checks

```bash
npx tsc --noEmit
npm run lint
npm run build
```
