# Prayer Times Delivery Plan

Keep this file current. Move an item to **Delivered** only when implementation,
tests, and user-facing verification are complete.

## Delivered foundation

- [x] Coordinate-based daily prayer times through Laravel and AlAdhan.
- [x] Coordinate-based monthly calendar data.
- [x] Required `Imsak`, `Sunrise`, `Sunset`, `Midnight`, `Firstthird`, and
      `Lastthird` timings.
- [x] Gregorian and Hijri date display with provider holidays.
- [x] Today/tomorrow next-prayer calculation and one-second countdown.
- [x] Reverse geocoding for country, city, village/district, road, and display name.
- [x] Local desktop persistence for coordinates, method, and iqama offsets.
- [x] Home, prayer calendar, and settings integration.
- [x] Backend validation, timeouts, retries, caching, normalized responses, and
      provider failure handling.
- [x] Feature tests for success, validation, and provider failure boundaries.
- [x] TypeScript, lint/format, production build, and desktop visual review.
- [x] Multi-reading high-accuracy geolocation with saved accuracy radius and
      manual coordinate fallback.
- [x] Location-timezone-aware next-prayer countdown and adhan scheduling.
- [x] Per-prayer minute corrections applied to display, iqama, countdown,
      calendar preview, audio, and notifications.
- [x] Bundled local CC0 adhan audio with an in-app test/stop control.
- [x] Optional system notification permission and per-prayer deduplication.
- [x] Post-adhan dua playback after the adhan audio finishes.
- [x] Separate iqama countdown and in-app/desktop notification without an iqama
      recording.

## Next milestone: desktop location and notification hardening

- [ ] Verify NativePHP/Electron production permission behavior on macOS,
      Windows, and Linux, not only browser development mode.
- [ ] Add clear permission-recovery instructions for each supported OS.
- [ ] Add a privacy note before the first location request describing which
      providers receive coordinates.
- [x] Add foreground desktop/web notifications for adhan using the single
      normalized schedule; do not create a second provider integration.
- [ ] Add background NativePHP scheduling so notifications remain reliable
      while the window or application is fully closed.
- [ ] Define behavior across sleep, wake, restart, clock changes, and missed
      notification windows.
- [ ] Add tests for notification scheduling and deduplication.

## Accuracy milestone

- [ ] Decide and document Asr school/madhab selection.
- [x] Allow users to apply per-prayer minute adjustments from -30 to +30.
- [x] Use the saved schedule's IANA timezone when it differs from the device
      timezone.
- [ ] Define daylight-saving and system-clock-change behavior.
- [ ] Evaluate high-latitude calculation rules before expanding to affected regions.
- [ ] Decide whether Hijri date adjustment is user-configurable and how it is labeled.
- [ ] Add regression fixtures for Egypt and at least two other calculation methods.

## Location UX milestone

- [x] Provide a manual coordinate fallback when geolocation permission or
      desktop accuracy is insufficient.
- [ ] Allow users to correct display labels without changing calculation coordinates.
- [x] Show coordinate accuracy when the platform supplies it.
- [ ] Define an offline fallback for the last known address and schedule.
- [x] Make the bundled adhan audio attribution visible in settings and source.
- [x] Add explicit place search with five normalized results and no autocomplete.
- [x] Add an OpenStreetMap/MapLibre picker with click and draggable-pin selection.
- [x] Require explicit confirmation before a searched or map-picked coordinate
      replaces the saved prayer location.
- [x] Add an offline GeoNames Egypt fallback for populated places missing from
      OpenStreetMap, including Arabic alternate-name matching and attribution.

## Reliability and offline milestone

- [ ] Persist normalized schedules for offline startup.
- [ ] Add stale-data labeling and a deliberate refresh action.
- [ ] Add frontend tests for next-prayer boundaries, month transitions, leap
      years, midnight, and countdown cleanup.
- [ ] Add desktop end-to-end coverage for location-empty, permission-denied,
      successful-location, provider-down, and offline states.
- [ ] Review public-provider rate limits and document a self-hosted or alternate
      provider strategy before large-scale distribution.

## Open product decisions

These require an explicit maintainer/product decision before implementation:

1. Whether settings remain device-local or sync between devices.
2. Whether iqama offsets are global defaults, mosque-specific, or both.
3. Whether prayer notifications run while the desktop app is fully closed.
4. Which Hijri authority/adjustment policy Wanas claims to follow.
5. Which operating systems are release-blocking for the first open-source build.
