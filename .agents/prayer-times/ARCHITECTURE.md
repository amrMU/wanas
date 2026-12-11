# Prayer Times Architecture

## Architectural style

The feature uses a ports-and-adapters boundary inside the existing Laravel and
Inertia application. Laravel owns third-party integrations and validation.
React owns interaction, countdown state, local desktop preferences, and
presentation. NativePHP/Electron remains the desktop shell.

No additional framework or runtime is part of this architecture.

## Data flow

```text
User action
  -> Browser geolocation OR explicit place search OR draggable map pin
  -> PrayerSettingsContext (local, versioned settings)
  -> Wayfinder URL
  -> Laravel Form Request
  -> API Controller
  -> Domain port
  -> AlAdhan or Nominatim adapter
  -> normalized JSON
  -> React data hook
  -> reusable prayer components
  -> AdhanContext (timezone-aware schedule consumer)
  -> Home / Prayers / Settings pages
```

## Backend boundaries

### HTTP boundary

- `DailyPrayerTimesRequest` validates exact coordinates, ISO date, and method.
- `PrayerCalendarRequest` validates exact coordinates, year, month, and method.
- `ReverseGeocodeRequest` validates exact coordinates.
- `LocationSearchRequest` validates an explicit place-search query.
- Controllers under `app/Http/Controllers/Api` return normalized JSON and
  localized service-unavailable responses.

### Domain ports

- `App\PrayerTimes\PrayerDataProvider` defines daily and monthly prayer data.
- `App\PrayerTimes\ReverseGeocoder` defines coordinate-to-address resolution.
- `App\PrayerTimes\LocationSearcher` defines text-to-coordinate candidates.
- Bindings live in `AppServiceProvider`; consumers depend on interfaces rather
  than concrete providers.

### Infrastructure adapters

- `AladhanPrayerDataProvider` calls coordinate-based timing and calendar
  endpoints, normalizes the response, and caches it.
- `NominatimReverseGeocoder` resolves descriptive address labels, identifies
  Wanas in request headers, and uses a longer cache lifetime.
- `NominatimLocationSearcher` performs explicit, rate-limited searches and
  returns at most five normalized candidates. It is not an autocomplete service.
- `CompositeLocationSearcher` uses Nominatim first, then the bundled
  `GeoNamesLocationSearcher` for Egyptian populated places missing from OSM.
  The compressed source index lives under `resources/data/geonames` with its
  CC BY attribution and retrieval date.
- Provider URLs and the Nominatim User-Agent live in `config/services.php`.

### Public application routes

- `GET /api/prayer-times/daily`
- `GET /api/prayer-times/calendar`
- `GET /api/locations/reverse`
- `GET /api/locations/search`

Frontend callers must resolve these via Wayfinder, not string literals.

## Frontend boundaries

### Transport

`resources/js/services/prayerApi.ts` is the only browser-side module that
knows the JSON endpoints. It uses generated Wayfinder actions and native Fetch.

`LocationPickerMap` owns MapLibre lifecycle, OpenStreetMap rendering, map-click
and marker-drag interactions. Pages receive coordinates from it but only
`PrayerSettingsContext.setCoordinates()` commits a confirmed location.

### Persistent settings

`PrayerSettingsContext` owns:

- exact saved coordinates;
- resolved country, city, district/village, road, and display name;
- calculation method;
- per-prayer iqama offsets;
- per-prayer minute adjustments;
- geolocation accuracy and capture time;
- adhan volume/enabled and system-notification preferences;
- location permission/loading/error state.

The current persistence adapter is localStorage. If it moves to a NativePHP
store later, keep the context contract stable and migrate the versioned data.

### Retrieval and derived state

- `useTodayPrayerTimes` fetches today and tomorrow together.
- `usePrayerCalendar` fetches one Gregorian month with Hijri metadata.
- `useNextPrayer` updates the countdown every second, converts provider-local
  times with `PrayerDay.meta.timezone`, and derives tomorrow's Fajr after Isha.
- `resources/js/lib/prayers.ts` owns shared names, icons, time formatting,
  iqama offsets, and next-prayer calculations.
- `AdhanContext` schedules local adhan audio, the post-adhan dua sequence, and
  optional system notifications from the same normalized schedule. Adhan and
  iqama use separate local deduplication keys; iqama emits an in-app/desktop
  notice without playing an iqama recording.

### Presentation

- `PrayerHero` owns location-empty, loading, error, next-prayer, and countdown UI.
- `PrayerEventNotice` presents the current adhan/dua state and iqama notice.
- `PrayerTable` owns daily prayers, iqama offsets, and solar/night markers.
- `PrayerCalendar` owns dual-date month navigation and day selection.
- `/`, `/prayers`, and `/settings` compose these components; they must not
  duplicate timing algorithms.

## Contracts and invariants

- Daily and calendar responses share the same `PrayerDay` shape.
- Timing strings are provider-local `HH:mm` values after normalization.
- `PrayerDay.meta.timezone` is authoritative when turning provider-local
  `HH:mm` values into countdown and adhan instants.
- The required timing keys are filtered explicitly on the backend and typed on
  the frontend.
- Address fields are nullable. Coordinates are mandatory once a location has
  been saved.
- Local settings changes invalidate the relevant frontend request effects
  through React dependencies; no manual page reload is required.

## Extension rules

- A second prayer provider implements `PrayerDataProvider`; do not branch on
  provider names inside controllers or React pages.
- A second geocoder implements `ReverseGeocoder`.
- Desktop notifications consume normalized prayer state; they do not call
  AlAdhan independently.
- Offline persistence should cache normalized `PrayerDay` objects behind a
  dedicated adapter, keeping pages unaware of storage mechanics.
