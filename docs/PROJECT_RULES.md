# WAYO Frontend — Project Development Rules

## 1. Purpose

These rules apply to every developer, IDE and AI coding assistant working on the WAYO frontend.

The root `AGENTS.md` is the primary project instruction file. This document provides the detailed development standards.

**Important:** Always distinguish between:
- Existing implementation: verified in the current source code.
- Design reference: visible in the approved WAYO Figma file.
- Planned architecture: an agreed or proposed future structure.
- Unconfirmed requirements: details that need product-owner confirmation.

Do not describe a planned folder, feature, route or integration as implemented.

## 2. Verified Technology Stack

The uploaded project currently uses:

| Technology | Verified version / setup |
|---|---|
| Next.js | 16.4.6 |
| React | 19.3.0 |
| React DOM | 19.3.0 |
| TypeScript | 5.x |
| Tailwind CSS | 4.3.3 |
| Next.js routing | App Router |
| ESLint | 9.x |

Use the versions in `package.json` and `package-lock.json` as the source of truth.

The backend is described as a separate NestJS application, but backend source code and API contracts are not included in this frontend ZIP.

Do not assume additional libraries are installed. Check `package.json` before using a dependency.

## 3. Verified Source Structure

The current source files include:

```text
src/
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

These planned directories currently contain no implementation files:

```text
src/hooks/
src/config/
src/types/
```

Introduce files there only when the architecture requires them. Do not assume files or reusable components already exist inside them.

The `(public)` directory is a Next.js route group. Its name does not appear in the browser URL. The current homepage source maps to `/`.

## 4. General Development Principles

- Inspect the actual source before implementing a feature.
- Read `AGENTS.md` and all relevant documentation.
- Follow the existing project conventions.
- Reuse existing code where it exists.
- Keep changes focused and maintainable.
- Avoid duplicate functionality.
- Do not modify unrelated files.
- Do not remove working functionality without approval.
- Do not introduce a new framework or major dependency without approval.
- Do not claim that a feature is implemented merely because it appears in Figma.

## 5. Naming Conventions

Use consistent naming:

- React components: PascalCase.
- Hooks: camelCase beginning with `use`.
- Utility functions: camelCase.
- Types and interfaces: PascalCase.
- Constants: UPPER_SNAKE_CASE where appropriate.
- Route folders: Next.js App Router conventions.

Examples:

```text
BookingCard.tsx
VehicleDetails.tsx
useBooking.ts
formatCurrency.ts
booking.types.ts
```

Follow an established local convention if one is introduced and consistently used.

## 6. TypeScript Standards

- Prefer explicit types for public interfaces.
- Avoid `any`.
- Use `unknown` when a value is genuinely unknown and narrow it safely.
- Avoid unnecessary type assertions.
- Keep API request/response types distinct from UI component types.
- Handle nullable and optional values explicitly.
- Do not suppress TypeScript errors without a documented reason.

## 7. React and Next.js Standards

- Use Next.js App Router conventions.
- Prefer Server Components by default.
- Use Client Components when browser APIs, interactive state or event handlers are required.
- Keep Client Component boundaries as small as practical.
- Follow the Rules of Hooks.
- Avoid unnecessary state and effects.
- Use stable keys for rendered collections.
- Add route-level loading, error and not-found handling where appropriate.
- Do not use frontend route protection as the only authorization boundary.

## 8. Styling and Figma Rules

The approved WAYO Figma file is the visual source of truth:

https://www.figma.com/design/L5Z79ZR6yluksLbYuHa4s7/wayo?node-id=6-427

- Use the existing Tailwind CSS v4 setup.
- Inspect the relevant Figma screen before implementing its UI.
- Match verified layout, hierarchy, text, controls and visual states.
- Reuse verified design tokens when available.
- Do not invent brand colors, typography, spacing, shadows, radii or breakpoints.
- Do not redesign approved screens without permission.
- Do not assume that a Figma screen defines its complete interaction or backend behavior.
- Check responsive behavior against the actual design references and confirm missing responsive specifications.

The current `globals.css` contains starter styles, not a verified WAYO design system.

## 9. API Integration

The frontend must use documented backend API contracts.

- Do not invent API endpoints.
- Keep API communication separate from presentation components.
- Define typed request and response contracts.
- Handle network failures and API errors.
- Avoid duplicate requests.
- Do not hardcode private credentials.
- Do not fabricate mock API responses and present them as live backend data.

The API base URL, authentication transport, response format and endpoint contracts must be confirmed before integration.

## 10. Forms and Validation

- Use controlled or appropriately managed form state.
- Provide understandable validation messages.
- Prevent accidental duplicate submissions.
- Display loading and submission states.
- Preserve user input after recoverable errors where appropriate.
- Validate user input for usability.
- Treat backend validation as authoritative for business rules and security.

Do not infer mandatory fields or validation rules from example values alone.

## 11. Authentication and Security

- Follow the confirmed backend authentication contract.
- Do not assume the authentication mechanism.
- Do not store sensitive long-lived authentication secrets in localStorage.
- Do not trust browser-supplied roles, prices or ownership information.
- Never expose database credentials or private backend secrets.
- Treat all user input as untrusted.
- Avoid logging sensitive information.
- Backend authorization must protect sensitive operations.

## 12. Accessibility

- Use semantic HTML.
- Provide accessible labels.
- Support keyboard navigation.
- Maintain visible focus indicators.
- Provide appropriate alternative text.
- Do not rely on color alone to communicate important information.
- Use accessible dialogs and interactive controls.

## 13. Responsive Design

The Figma file includes mobile-sized screen frames, including 390 × 884 px examples.

This confirms mobile design references exist; it does not establish all responsive breakpoints or desktop/tablet layouts.

- Follow verified Figma responsive references.
- Do not invent exact breakpoints.
- Check overflow, touch targets and content hierarchy at supported widths.
- Ask for confirmation when a required layout has no design reference.

## 14. Loading, Empty, Success and Error States

For data-driven features, consider:

- Initial loading.
- Empty data.
- Successful data.
- API errors.
- Network failures.
- Unauthorized access.
- Invalid user input.

Do not invent state designs when the relevant Figma screen or product requirements do not define them. Record the missing state for confirmation.

## 15. Testing and Quality

Run applicable checks before completing a task:

```bash
npx tsc --noEmit
npm run lint
npm run build
```

Run tests if a test framework and relevant tests are configured.

Do not claim a check passed unless it was actually executed. Report checks that could not be run.

## 16. Dependencies

Before adding a dependency:

1. Check whether the functionality already exists.
2. Check installed dependencies.
3. Explain why the dependency is needed.
4. Request approval when it changes architecture or adds significant maintenance.

## 17. Git and Generated Files

- Use meaningful commit messages.
- Keep changes focused.
- Do not commit secrets.
- Do not commit generated build folders.
- Review changes before committing.
- Do not overwrite unrelated work.

## 18. Documentation Maintenance

Update documentation when:

- Source folders or architecture change.
- Routes are added, removed or changed.
- Features are added or removed.
- API contracts change.
- Approved business decisions change.
- Development conventions change.

Keep documented implementation status synchronized with the actual source code.

## 19. Completion Report

Every completed development task should report:

1. Summary of work.
2. Files created.
3. Files modified.
4. Dependencies changed.
5. Checks performed and results.
6. Known limitations.
7. Decisions requiring approval.
