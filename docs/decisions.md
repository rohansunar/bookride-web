# WAYO — Decision Log

## 2026-09 — Home route and navigation placeholders

- Home lives at `/home` via the `(customer)` route group; post-login screen, currently unprotected (no auth exists).
- Bottom nav label is "Bookings" (overrides the Figma "My Bookings" variant label).
- Boarding/Bookings/Profile nav items are placeholders — no approved destinations.

## 2026-12-12 — Private Cab deferred; pickup moved after seat selection

- Private Cab backend is not available. `/book/private` is a Coming Soon screen that makes **no API calls** and must not reuse `search-available-routes` or display shared results as private.
- Pickup-point selection was removed from the homepage search form. Required order: search → results → ride → seat selection → pickup selection. Pickup is never sent in the search request (the API has no such field).
- `/book/seat` and `/book/pickup` are **preliminary UI steps only**. Seat picking is blocked on the `get-vehicle-seats` response schema; pickup selection is blocked on a customer pickup-location API. A `seat` query param is not accepted as proof of seat selection — `/book/pickup` shows the blocked notice unconditionally and cannot be reached through the normal UI. No mock seats, fake availability or fabricated pickup locations are shown.
