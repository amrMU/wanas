# Quran broadcast radio rollout

## Product scope

Curated Quran broadcast stations equivalent to Cairo Quran Radio. No generic
station directory imports, reciter playlists, or placeholder stations.

## Cairo implementation

Implemented one persistent audio element in the existing Inertia layout, shared
by the radio page and footer. Includes manual play/stop, volume, connecting/live/
error/offline/blocked states, a 20-second timeout, two bounded reconnect attempts,
explicit retry, and reconnection at the live edge. Internet restoration resumes
only a still-requested listening session. Stop and unmount release audio, event
listeners, and timers; stale events and rejected promises cannot affect new sessions.
Local adhan and dua temporarily interrupt the radio; stopping during interruption
cancels resumption. No audio redistribution or recording.

Official station page: https://www.maspero.eg/stream/7
Candidate relay: https://stream.radiojar.com/8s5u5tpdtwzuv

Independent radio directories associate this relay with Cairo; its ownership and
current audio identity were not confirmed from official HTML. The official page
currently embeds a Dailymotion player. Direct fetching from the executor was
restricted; browser verification inside Wanas successfully reached the media
playing state using this relay. Auditory confirmation of the station identity
and NativePHP/Electron verification remain pending.

## Acceptance checks remaining

- Listen and confirm the Cairo announcement and broadcast content.
- Verify NativePHP/Electron playback and OS-specific behavior.
- Browser manual verification of offline recovery and volume remains pending.

## Verified on 2026-12-11

- Browser: manual start reaches live playback; playback survives navigation among
  radio, home and settings; dua playback interrupts radio, and stopping dua resumes
  the live connection; footer stop updates both controls to stopped.
- 14 isolated player tests cover manual start, live events, stop/release, bounded
  reconnect/retry, startup and buffering deadlines, interruption/resumption, stop
  during interruption, deferred start, offline recovery, denied playback, stale
  promise rejection, disposal, and volume/mute preservation. No live network calls.
- Frontend suite: 18 tests passed including the existing prayer tests.
- TypeScript, formatting/lint and production build passed.

## Saudi Arabia and Gulf rollout

Research Saudi Arabia, Kuwait, UAE, Qatar, Bahrain and Oman individually. Add only
matching Quran broadcast stations with verified identity, attributable sources and
working HTTPS streams. Multiple stations per country are allowed when each meets
these conditions. Keep this catalogue curated in resources/js/lib/radio.ts.

## Documentation location

The executor denied writing .agents/radio/PLAN.md; this plan is kept at the project
root instead. Prayer-time rules and roadmap are unchanged.

## Gulf catalogue and listening-room UI — 2026-12-11

- Added candidate Saudi Quran Radio, Sharjah Quran Radio and Oman Quran Radio
  broadcasts alongside Cairo. Source discovery: Saudi Broadcasting Authority
  stream documented in egyjs/afnon-android-tv-launcher releases; Sharjah direct
  stream listed at https://tingfm.com/radio/64807; Oman stream documented at
  https://hottub.fm/quran-program-oman/om. Broadcaster sites are linked in the UI.
- These additions still require auditory identity confirmation and individual
  NativePHP playback verification. Kuwait, Qatar and Bahrain remain pending;
  no generic reciter channels or TV channels were substituted for their radios.
- Added station switching with connection disposal, preserved interruption state
  and volume, persisted station/volume/favorites, search and country/favorite
  filters, a responsive listening hero, dark-theme surfaces and reduced motion.
- HLS uses native support where available, otherwise a lazy, pinned hls.js 1.6.13
  ESM distribution from jsDelivr. Maintainer approved hls.js addition. npm install
  failed with registry DNS ENOTFOUND in this environment; the CDN adapter is used
  instead of an unresolved package import. Bundling the library locally remains
  a follow-up once registry access is available. No dependency or lockfile edits
  were made for hls.js. Loading failures use the player's bounded retry behavior.
- Frontend tests cover station replacement without overlapping audio, volume
  preservation, switching during interruption, and late/active HLS cleanup.
- TypeScript and production build passed. Browser inspection confirmed the
  updated layout and station/control changes. Full audible and OS verification
  remains pending; this is not a claim that every stream is currently reachable.

## Programme guide and notification delivery — 2026-12-11

### Implemented

- Independent prayer audio and notification channels. Disabling adhan audio no
  longer disables prayer notifications. Notification failure cannot prevent adhan.
- Per-channel local receipts, bounded retry frequency within a 90-second due
  window, wake/focus checks, today/tomorrow events, and visible permission errors.
- Settings show the current browser permission, a real notification test, an
  adhan test, pending permission feedback and OS/website permission guidance.
  A request accepted by the browser/native bridge is not proof that the OS
  displayed a banner; Focus/Do Not Disturb and OS permissions can still suppress it.
- Prayer retrieval now retries on online/focus and periodically, preserves a
  successful day when only the other day fails, ignores aborted results and
  retains same-request schedules during a transient refresh failure.
- NativePHP 2.5 local notification bridge with 2/5-second connection/request
  limits, no browser Notification dependency and no automatic network retries.
- Native-only, CSRF-protected reminder writes; persisted UTC prayer events and
  programme follows stay in the NativePHP local storage directory. Coordinates
  are not included in reminder payloads or stored reminder files.
- Local scheduler processes due prayer events independently of the renderer.
  Receipts prevent duplicate foreground/background deliveries; replacing a
  schedule cancels obsolete entries and revision numbers reject late writes.
- Electron tray restores the hidden window; closing the main window hides it.
  Explicit Quit still terminates the app and stops delivery. Hidden renderer
  audio uses the existing audio path and NativePHP backgroundThrottling=false;
  background notifications do not depend on that renderer timer.
- Dated programme guide with source attribution, source-update and fetched times,
  scheduled previous/current/next, past/upcoming lists, and 0/5/10/15-minute
  programme follows. Native programme notifications handle rescheduling and
  explicit source cancellations with persisted receipts; website reminders run
  only while a page remains open. No recordings are created.
- Schedule feed validation rejects missing dates, timezone-free times, invalid
  durations, overlapping slots and unknown stations. Unavailable and stale states
  are explicit. Stale data does not generate programme reminders.

### Source availability and feed contract

No live programme feed has been verified for the four stations. All optional
RADIO_*_SCHEDULE_URL values are empty by default; the real UI therefore reports
that the schedule is unavailable and does not display invented programmes.
Saudi Radio+ https://radioplus.sba.sa/program-grid/4 was inspected: it displayed a
programme name and time range, but no date/timezone suitable for reliable ingest.

A configured verified feed receives station and date query parameters and returns:

```json
{
    "date": "2026-12-11",
    "updatedAt": "2026-12-11T10:50:00Z",
    "programs": [
        {
            "id": "stable-airing-id",
            "programId": "stable-series-id",
            "title": "Programme title from the source",
            "startsAt": "2026-12-11T14:00:00+03:00",
            "endsAt": "2026-12-11T14:30:00+03:00",
            "cancelled": false
        }
    ]
}
```

Airings keep their IDs when rescheduled/cancelled. Follow preferences use series
IDs, never translated titles or start times. The broadcaster/source association
in config must be verified before enabling a feed. Feeds are polled and cached
for five minutes, not presented as real-time on-air metadata. Changes made closer
to airtime can be discovered late. Recording/replay needs a separate licensed
source and is not implemented.

### Operating boundaries and remaining verification

- Website: open-page system alerts and audio, subject to browser permissions,
  autoplay and background suspension. No web push or closed-tab playback.
- Desktop: close-to-tray implementation and local scheduler, but no resident
  service after explicit Quit, reboot autostart, wake-from-sleep scheduling or
  notification delivery while the computer is powered off. These are not claimed.
- Mobile: not implemented. UTC event/follow contracts can be consumed by a future
  OS local-notification/push adapter. Browser notification code is not a mobile
  background scheduler.
- Root and Native Electron builds passed. Automated PHP tests fake all providers
  and the notification bridge; they do not send real SMS, notifications or prayer
  data to external services. JavaScript tests cover channel isolation, receipt
  persistence, failed deliveries, permission failures, timing boundaries and tray
  restore/quit behavior.
- Browser review confirmed adhan media advancing with paused=false and no media
  error, updated settings controls and honest unavailable guide state. The in-app
  browser did not complete a real notification permission response, so OS-banner
  delivery has not been verified.
- Native app launch was attempted with native:run --no-dependencies --no-queue;
  startup failed after a PHP-binary manifest DNS failure and npm dev exit 1.
  Packaged macOS/Windows/Linux notification and tray QA remains pending.
- Full PHPStan analysis still reports six pre-existing type errors in
  AladhanPrayerDataProvider, GeoNamesLocationSearcher and NominatimLocationSearcher.
  No new reminder/guide files remain in the PHPStan error list.
- Updating .agents/prayer-times/PLAN.md was rejected by the environment's write
  approval settings. This root-file checkpoint records the change in scope;
  prayer PLAN/ARCHITECTURE must be updated when write access is available.

## Native launch environment guard

The supplied Docker log selected linux/arm64 PHP while attempting to execute
Electron.app/Contents/MacOS/Electron from a host-mounted node_modules directory.
Added an Artisan CommandStarting guard that rejects native:run inside Docker
before its dependency-install step. Native builds and ordinary Sail commands
are unaffected. Run the desktop app on the host OS; keep Sail for web/database
services. From the Mac project directory, repair/check host dependencies with
`npm --prefix nativephp/electron install`, then run
`php artisan native:run --no-dependencies`. No dependency upgrades or automatic
`npm audit fix --force` were applied.

## Desktop launch size and native cache contention

User screenshots confirmed the desktop app now launches, but the NativePHP
400x400 default window and unrestricted minimum dimensions made the layout
unusable. The main window now starts at 1280x820 with a 1060x700 minimum, centres
inside the active display's work area, and clamps both size and minimums to
smaller displays. Resizing remains enabled; no page zoom or global UI scaling
was introduced, and old tiny dimensions are not restored.

Native logs also showed SQLite database-lock failures on cache writes. Desktop
runtime cache and rate limiting now use local files, while website cache settings
remain unchanged. Background-sync errors clear after a successful retry, and the
error notice is compact and positioned above the audio player.

Five new isolated tests cover three display/work-area configurations (including
an external display with negative coordinates) and desktop/web cache isolation.
The targeted window/notification suite passed 11 tests; frontend formatting,
lint, TypeScript and build passed. Live desktop visual inspection was attempted
but failed because macOS screen capture could not start. The new launch bounds
still require a complete app restart to review in the running desktop app.

### Desktop location and first-run setup — 2026-12-12

- Settings Save now commits the selected map/search coordinates, rather than only displaying a saved label. Coordinates become available before optional reverse geocoding finishes; name lookup failure does not discard location.
- Native settings persist atomically in the local application storage and hydrate Inertia on launch. Writes are serialized and revision guarded; failed writes remain retryable. Browser storage remains a separate profile.
- First-run setup requests location and notification access through an explicit activation button, tests notification delivery, and offers manual location selection or continuing without permissions. System permission remains controlled by the OS.
- Debounced autocomplete uses the bundled Egyptian GeoNames index, with keyboard selection and stale-request cancellation. Explicit comprehensive search retains global OpenStreetMap lookup; public Nominatim is not used for autocomplete.
- Electron permissions are limited to the local application origin. Packaged macOS metadata and location entitlement are configured. Actual OS location access and notification banner delivery still require device verification, including macOS development runtime permissions.
- Validation: 60 PHP tests and 67 frontend tests pass; frontend lint, formatting, TypeScript, frontend production build and Electron main-process build pass.

### OS notification delivery diagnostics — 2026-12-12

- Electron 45 macOS notifications use UNNotification and require a properly code-signed application. Local Electron runtime inspection reports an ad-hoc linker signature, unbound Info.plist, no team identity. A successful HTTP bridge request previously hid asynchronous notification failures.
- Application-owned Vite route override now waits for Electron show/failed events and returns a localized OS-specific error on failure or missing confirmation. PHP and frontend propagate the error; failed reminders remain retryable. This override preserves NativePHP API authentication and does not modify vendor/plugin generated files.
- First-run setup no longer presents the internal notifications preference as confirmed OS permission. OS permission cannot be enabled silently.
- Windows NativePHP already sets AppUserModelID; installed Start Menu identity is required. Linux needs a desktop notification service and session D-Bus. No real Windows/Linux device verification performed.
- Validation: 7 notification feature tests, 70 frontend tests, TypeScript, frontend and Electron production compilation pass. Actual macOS notification delivery remains dependent on a correctly signed bundle and user permission; not verified as delivered.
