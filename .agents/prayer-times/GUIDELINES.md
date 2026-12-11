# Prayer Times Guidelines

## Product intent

Wanas is a Muslim desktop companion for prayer times, iqama, Quran, radio, and
daily spiritual routines. Prayer information is a trust-sensitive feature:
clarity and correctness take priority over decorative UI or provider-specific
shortcuts.

## Non-negotiable domain rules

1. Latitude and longitude are the source of truth for prayer calculations.
   Country, city, village, district, road, and display name are descriptive
   labels only. Never switch calculation to `timingsByCity` or another
   city-only endpoint.
2. A missing village or district label must not block prayer calculations.
   Reverse geocoding depends on OpenStreetMap coverage and may return only a
   city or country.
3. Always support the five daily prayers plus these required timings:
   `Imsak`, `Sunrise`, `Sunset`, `Midnight`, `Firstthird`, and `Lastthird`.
4. Display both Gregorian and Hijri dates. Calendar navigation must support
   past and future days and expose Hijri holidays when the provider returns
   them.
5. The next prayer must be derived from a complete today-and-tomorrow schedule.
   After Isha, tomorrow's Fajr is the next prayer. The countdown updates on the
   client and must never use hard-coded sample values.
6. Iqama is a user-configured offset from adhan, not a value claimed to come
   from AlAdhan. Keep this distinction visible in naming and UI.
7. Iqama is a desktop and in-app notification, not a second adhan recording.
   Do not bundle broadcast or historic reciter audio without documented
   redistribution rights.
8. Calculation method is explicit user state. Method 5 (Egyptian General
   Authority of Survey) is the current default; do not infer a new method from
   a translated place label without a documented rule and tests.

## Privacy and location

- Ask for geolocation only after a clear user action.
- Precise coordinates are sensitive. Do not log them, add them to analytics,
  expose them in error messages, or persist them on a remote server without an
  explicit product decision.
- Current desktop settings are stored locally under the versioned key
  `wanas.prayer-settings.v2`; version 1 is migrated on first load.
- Backend requests may send coordinates only to configured prayer-time and
  reverse-geocoding providers for the requested feature.
- UI copy must explain that calculation uses coordinates even when the address
  label is incomplete.
- The platform-reported accuracy radius is part of the saved location. A reverse
  geocoded address is always an approximate label for the coordinates, never a
  replacement for them or a claim that the returned building is exact.

## Backend rules

- Browser code must not call AlAdhan or Nominatim directly. External services
  are accessed through Laravel provider interfaces.
- Keep controllers limited to validated HTTP input, provider coordination, and
  JSON responses.
- Use Form Requests for coordinate, date, year, month, and method validation.
- Configure provider base URLs and identification headers in `config/services.php`.
- Use connection timeouts, response timeouts, safe GET retries, explicit
  `throw()`, and bounded caching.
- Normalize provider responses. Frontend code must not depend on unrelated
  fields from a third-party payload.
- Never include precise coordinates in cache keys with less precision than the
  calculation requires. Current prayer cache precision is six decimal places.
- Nominatim requests must identify Wanas with a configured User-Agent and must
  remain cached to respect public-service usage limits.
- Public Nominatim place search is explicit-submit only. Do not implement
  autocomplete, systematic place enumeration, or bulk requests against the
  public instance. Cache normalized search results and rate-limit the endpoint.
- If Nominatim has no result, use the bundled GeoNames Egypt populated-place
  index through the composite searcher. Keep GeoNames attribution and its source
  date beside the dataset; never silently hand-maintain individual village fixes.
- A searched or map-picked coordinate is a draft until the user explicitly
  confirms it. Moving the map must not silently replace the saved prayer location.
- Interactive map tiles must show OpenStreetMap attribution. Keep the tile URL
  configurable so a maintainer can replace the public service or use a lawful
  self-hosted/offline source without changing the location component.

## Frontend rules

- Use Wayfinder-generated controller or named-route functions. Do not hardcode
  Laravel endpoint paths.
- Keep provider transport in `resources/js/services`, stateful retrieval in
  hooks, persistent prayer preferences in the prayer settings context, and
  display logic in reusable components.
- Pages must render a useful location-empty state, loading state, provider
  failure state, and successful state.
- Preserve RTL layout, the existing Wanas visual system, responsive behavior,
  and dark-mode variables.
- Do not add Axios or another state/request dependency for this feature without
  approval. Use the installed stack and native Fetch/Inertia capabilities.
- Avoid duplicated prayer-name, icon, date, and time calculations. Reuse
  `resources/js/lib/prayers.ts`.
- Use `PrayerDay.meta.timezone` when converting provider-local prayer times to
  instants. Never interpret an AlAdhan `HH:mm` value in the device timezone.
- Per-prayer minute adjustments apply consistently to displayed adhan, iqama,
  next-prayer countdown, calendar preview, audio, and notification scheduling.
- Adhan playback consumes the normalized today schedule through `AdhanContext`.
  It must not call a provider or maintain a second timing algorithm.
- The post-adhan dua starts only after adhan playback ends. Iqama uses its own
  deduplication key and notice; it must not reuse the adhan audio event.

## Error handling and resilience

- Provider outages return a localized `503` response; validation failures
  return `422`.
- A reverse-geocoding failure must preserve usable coordinates. Address lookup
  is optional metadata; prayer-time calculation is the primary operation.
- Cached prayer schedules may be used to reduce provider calls, but the UI must
  not present static design data as live prayer data.
- Changes involving time zones, daylight-saving time, madhab, high-latitude
  rules, or Hijri adjustment require explicit product decisions and tests.

## Definition of done

Run the narrowest relevant checks during development and all of these before
final hand-off for a cross-layer prayer change:

```text
vendor/bin/pint --dirty --format agent
php artisan test --compact
npm run check
npm run types:check
npm run build
git diff --check
```

Also review `/`, `/prayers`, and `/settings` visually at desktop and narrow
widths. Do not use a contributor's real location for automated verification;
use documented sample coordinates such as `31.0187, 31.4411`.
