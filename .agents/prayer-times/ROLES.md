# Prayer Times Roles and Hand-offs

One contributor may perform several roles, but every responsibility below must
be covered before a milestone is accepted. A role is a responsibility set, not
a new framework layer or required team size.

## Product and Islamic-domain owner

- Defines which calculation methods, madhab rules, Hijri policy, and iqama
  behavior Wanas communicates to users.
- Approves Arabic terminology and avoids presenting configurable estimates as
  authoritative mosque schedules.
- Resolves open product decisions in `PLAN.md`.
- Supplies acceptance examples with coordinates, dates, expected provider
  method, and user-visible wording.

Hand-off: written acceptance criteria and any jurisdiction-specific assumptions.

## Laravel backend owner

- Maintains Form Requests, controllers, provider interfaces, adapters,
  configuration, cache behavior, and localized API errors.
- Keeps third-party payloads outside the frontend contract.
- Verifies package versions and searches version-specific Laravel documentation.
- Adds HTTP fakes, prevents stray requests, and tests success, validation,
  timeout/provider failure, and normalization decisions.

Hand-off: endpoint contract, provider/config changes, cache implications, and
the narrowest passing Pest command.

## Inertia and React owner

- Maintains typed transport, prayer settings context, retrieval hooks, derived
  next-prayer logic, and reusable components.
- Uses Wayfinder for backend routes and the installed React/Inertia stack.
- Covers empty, loading, error, success, past-day, future-day, and after-Isha states.
- Preserves RTL, responsive layout, accessibility names, and dark-mode behavior.

Hand-off: affected pages, state transitions, TypeScript/lint results, and visual
screens reviewed.

## NativePHP and Electron owner

- Owns OS permission manifests, geolocation behavior, notification scheduling,
  background/sleep/wake behavior, packaging, and desktop release verification.
- Reuses the normalized Laravel/React schedule and does not introduce a hidden
  second source of prayer data.
- Documents OS-specific recovery paths when location or notification permission
  is denied.

Hand-off: OS/version matrix, permission behavior, packaging results, and known
platform limitations.

## QA and accuracy owner

- Builds a coordinate/date/method regression matrix, including day boundaries,
  month boundaries, after-Isha rollover, DST changes, and provider failures.
- Distinguishes provider agreement from application correctness: tests should
  confirm requested inputs, normalization, calculations, and display behavior.
- Uses sample coordinates, never a contributor's private home location.
- Runs the complete definition-of-done command set from `GUIDELINES.md`.

Hand-off: passed matrix, failures with reproducible inputs, and screenshots for
visual defects.

## Privacy and security reviewer

- Reviews every new place coordinates are stored, logged, transmitted, cached,
  exported, or included in diagnostics.
- Confirms location access remains user-triggered and least-privileged.
- Reviews provider identification, rate limits, attribution, and privacy wording.
- Rejects analytics or remote persistence of precise coordinates without an
  explicit approved product change.

Hand-off: data-flow review, provider list, retention behavior, and unresolved risks.

## Maintainer and release reviewer

- Confirms the change follows `GUIDELINES.md` and `ARCHITECTURE.md`.
- Ensures `PLAN.md` accurately reflects delivered and remaining work.
- Rejects city-only calculation, direct browser-to-provider calls, duplicated
  timing algorithms, untested provider behavior, or undisclosed dependencies.
- Confirms generated Wayfinder types, formatting, tests, build, and visual
  review are complete before merge.

Hand-off: final review summary, intentionally deferred items, and release notes.

## Required cross-role review triggers

The following changes require more than one responsibility set:

- Calculation method, madhab, Hijri adjustment, or iqama semantics: product,
  backend, frontend, and QA.
- Location storage, provider, analytics, or sync: backend/native, privacy, and QA.
- Notifications/background execution: product, NativePHP, frontend, privacy, and QA.
- Public provider replacement or self-hosting: backend, privacy, maintainer, and QA.
- New dependency or architectural boundary: relevant implementation owner plus
  maintainer approval.
