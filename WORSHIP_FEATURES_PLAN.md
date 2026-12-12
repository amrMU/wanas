# Wanas — Calm Worship Features Delivery Plan

Last updated: 2026-12-12 (Africa/Cairo)

Overall implementation status: **Phase 1 ready for review — protected domain-plan handoff pending**

This document records the agreed product direction and the delivery sequence.
Writing this plan does not mean its features have been implemented. Existing
prayer, Quran, reading, and account features are a foundation to inspect and
reuse, not evidence that the phases below are complete.

## Product goal

Help users worship throughout the day through an uncluttered home screen,
effortless dhikr, Quran-linked tafsir, sourced adhkar and duas, a full-year
fasting calendar, optional prayer tracking, and meaningful personal history.

The experience should feel satisfying, beautiful, and calm. Use gentle visual
feedback and optional personal goals. Avoid leaderboards, guilt, compulsory
streaks, religious reward estimates, and excessive notifications.

## Status and delivery rules

| Status           | Meaning                                                                           |
| ---------------- | --------------------------------------------------------------------------------- |
| Not started      | No implementation work has begun.                                                 |
| Planned          | Scheduled as the next phase; implementation and acceptance checks have not begun. |
| In progress      | Implementation is underway; acceptance checks remain.                             |
| Blocked          | A named decision or dependency prevents completion.                               |
| Ready for review | Implementation and relevant checks pass; visual or content review remains.        |
| Completed        | Acceptance criteria, relevant tests, and user-facing verification are complete.   |

- Deliver phases in the order below. Finish and review one phase before beginning the next.
- Update the phase status, task checkboxes, evidence, and next action in this file in the same change.
- Record a concrete reason and unblock action for every blocked phase.
- Preserve existing uncommitted work and current user data.
- Read applicable project rules and domain skills before implementation; verify installed package versions before relying on their APIs.
- Reuse existing components, reading operations, persistence, routes, and prayer schedules where appropriate.
- No new dependency or base directory is assumed or approved by this plan.
- Changes to prayer timing, dates, calendars, or notifications must follow `.agents/prayer-times/` and update its `PLAN.md` when the domain roadmap changes.

## Phase overview

| Phase | Deliverable                                                | Dependencies | Implementation status |
| ----- | ---------------------------------------------------------- | ------------ | --------------------- |
| 1     | Baseline audit, content policy, and UX contracts           | None         | Ready for review      |
| 2     | Reliable activity recording and persistence                | 1            | Not started           |
| 3     | Global tasbih, istighfar, and salawat counter              | 2            | Not started           |
| 4     | Home-screen dhikr and daily summary                        | 3            | Not started           |
| 5     | Monthly and yearly personal progress                       | 4            | Not started           |
| 6     | Sourced adhkar and dua library                             | 5            | Not started           |
| 7     | Tafsir integrated with the Mushaf                          | 6            | Not started           |
| 8     | Full-year fasting calendar and tracking                    | 7            | Not started           |
| 9     | Optional prayer and nawafil support                        | 8            | Not started           |
| 10    | Unified reminders, accessibility, and release verification | 9            | Not started           |

## Phase 1 — Baseline audit and product contracts

**Implementation status:** Ready for review

**Outcome:** Define what can be reused and resolve decisions that affect data correctness.

- [x] Inspect the current reading context, completion operations, guest/account behavior, local persistence, account switching, and synchronization.
- [x] Inspect application layout, home cards, Quran interactions, notification scheduling, and calendar integration.
- [x] Establish one daily activity timezone and an explicit travel/timezone-change policy. Store event timestamps and their recording timezone; do not silently reassign historical days.
- [x] Define reading-session boundaries, repeat-reading behavior, correction behavior, and completed-khatma criteria.
- [x] Define current-device persistence first; explicitly decide whether new worship activity participates in account sync. Existing reading sync must remain intact.
- [x] Define the Hijri display authority and the distinction between calculated dates and officially announced month starts before releasing fasting dates.
- [x] Select content sources, verify redistribution rights, and define attribution and content-review requirements for tafsir, adhkar, duas, and fasting rules.
- [x] Review compact home, global dhikr panel, and progress layouts in Arabic RTL, dark mode, and narrow windows.

**Acceptance:** Reuse points and decisions are recorded here. No unresolved decision is hidden inside implementation defaults.

**Evidence:** All eight audit/contract tasks completed on 2026-12-12, with source findings, decisions, rights references, UX contracts, and remaining implementation gaps below. Existing Home visually reviewed at 1280×720 and 600×800 in light/dark; the narrow-card fix was verified after build in both themes. Global-panel/progress review is contract-level only; those features remain scheduled for Phases 3/5.

**Next action:** Reconcile the protected prayer-domain plan with the handoff below, then proceed to Phase 2 using these contracts. Phase 1 is not marked Completed while that required handoff is outstanding.

**Verification:** `php artisan test --compact tests/Feature/ReadingSyncTest.php tests/Feature/ReadingVerificationTest.php tests/Feature/PrayerCalendarControllerTest.php tests/Feature/DesktopNotificationTest.php` passed (26 tests, 136 assertions). `npm run test` passed (15 source files, 91 tests) after the discovery fix. `npm run types:check` passed. `npm run build` passed with existing font optimization, CSS at-rule, chunk-size, and mixed-import warnings; these are not treated as resolved. Formatting/lint and whitespace results are recorded in the handoff below.

**Concrete fixes:** `vite.config.ts` now discovers tests only under the source `resources/js` tree, preventing false failures from copies in packaged NativePHP/vendor builds. `resources/css/wanas/responsive.css` stacks Home's lower cards at ≤800px, fixing cramped Arabic text/actions at 600px. No PHP runtime, dependency, reading-sync API, or user-data changes were made.

### Baseline audit — 2026-12-12

| Area                  | Verified existing behavior                                                                                                                                                                                                  | Reuse point / gap                                                                                                                                                                       |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reading ownership     | `ReadingContext.tsx` uses `ReadingSyncClient.ts`; guest users have no reading snapshot or completion queue. Account profiles are isolated by user ID and central origin. Logout refuses pending unsynced operations.        | Preserve existing authenticated reading synchronization. New guest worship records need their own owner scope; never silently attach them on login.                                     |
| Durable reading state | `readingStorage.ts` stores the per-origin device snapshot and pending operations in IndexedDB `wanas-reading-v1`. Writes commit before projected state changes.                                                             | Reuse durable-before-success behavior, not the whole-device overwrite mechanism for new multi-window activity. Separate clients can overwrite stale snapshots.                          |
| Confirmed reading     | `ReadingSync.php` locks the user, deduplicates operation IDs by payload hash, and inserts each khatma/page only once. `QuranReadingProgress.tsx` confirms reading explicitly; browsing and listening do not complete pages. | Preserve one confirmation contributing to both wird and khatma. Snapshots lack reliable repeat-session timestamps and correction operations; do not turn them into historical activity. |
| Guest Mushaf          | `quranPosition.ts` persists guest browse position with a bookmark fallback in localStorage. `QuranContext.tsx` maintains separate account browse/listen positions.                                                          | Resume position is not evidence of reading. No guest khatma/completion support exists today.                                                                                            |
| Shared layout         | `AppLayout.tsx` persists prayer, audio, reading, and Quran providers above page content, with Sidebar, Footer, and PrayerEventNotice.                                                                                       | Mount the future shared activity provider and dhikr panel here; never recreate a counter per page.                                                                                      |
| Home and Mushaf       | `index.tsx` composes PrayerHero, PrayerTable, radio, and wird summary. QuranReadingProgress and ReadingJourney share khatma progress.                                                                                       | Add one compact dhikr card alongside the existing summary; preserve the prayer hero and current Mushaf controls.                                                                        |
| Notifications         | `AdhanContext.tsx` consumes the normalized schedule; reading reminders poll every 30 seconds with a five-minute window and per-account/day receipts. Desktop prayer/radio delivery has separate native services and tests.  | Reuse notification transport, audio priority, and receipt patterns; do not assume future worship reminders run while the app is quit.                                                   |
| Calendar              | `PrayerCalendar.tsx` browses Gregorian months with AlAdhan Hijri metadata; coordinate-based `AladhanPrayerDataProvider.php` supplies timings and timezone.                                                                  | Reuse normalized dates and timing data. Existing holidays are provider metadata, not an official moon-sighting announcement or a fasting rule catalogue.                                |

Paths above are relative to `resources/js/contexts`, `resources/js/lib`,
`resources/js/pages`, or `app` as appropriate. No existing user data has been
migrated, reset, or backfilled during this audit.

### Activity and persistence contracts — decided

These contracts specify Phase 2 behavior; they are not claims that a new
activity store or reporting interface already exists.

| Concern         | Decision                                                                                                                                                                                                                                                                                                                                                                                                                                       | Required verification in Phase 2                                                                                                 |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Activity day    | Capture the device IANA timezone once on first activity-store initialization and persist it per owner. Use that zone for every new worship activity type, independent of the selected prayer location. Store UTC occurrence timestamp, recording timezone, and local Gregorian activity date on each event.                                                                                                                                    | Two devices/zones, local midnight, DST gap and repeated hour; totals use saved event dates.                                      |
| Travel          | Device timezone or prayer-location changes do not silently change the activity zone. An explicit activity-timezone change affects only subsequent events and begins new sessions; old dates remain unchanged. Keep existing khatma and reminder timezones intact and label differences.                                                                                                                                                        | Change Cairo to another zone near midnight; existing events, legacy khatma dates, and reminders remain unchanged.                |
| Offline time    | Record the device timestamp when an intentional action occurs, not when it is later synchronized. No elapsed-time credit, idle-time inference, or offline backfill.                                                                                                                                                                                                                                                                            | Replay a persisted event tomorrow without moving its original date.                                                              |
| Ownership       | Namespace the new store by central API origin (or current origin), then `guest` or authenticated user ID. Guest records remain on this device; login/logout/account changes switch scope without merging, deletion, or retroactive ownership changes. Account worship records are device-local too.                                                                                                                                            | Guest → account A → account B → guest preserves isolated histories. In-flight work retains the captured owner.                   |
| Storage         | Use native IndexedDB through a dedicated adapter in existing `resources/js/lib`, with versioned event/session/settings stores separate from `wanas-reading-v1`. No dependency or database migration is needed for this device-local ledger.                                                                                                                                                                                                    | Restart/offline persistence; blocked upgrade, quota, and transaction failure produce an honest error, never a false saved state. |
| Atomic activity | Insert each stable operation ID and update its session in one readwrite transaction. Repeated delivery of the same ID/payload is a no-op; changed payload under the same ID fails. Use atomic event inserts rather than whole-device snapshot replacement.                                                                                                                                                                                     | Rapid intentional taps, retries, overlapping writes from two windows, and restart produce exactly the expected total.            |
| Shared state    | One activity service/provider owns the state above navigation; Home and global panel call the same service. Cross-window invalidation only triggers a fresh read of committed IndexedDB data; it is not the persistence mechanism.                                                                                                                                                                                                             | Both surfaces/windows converge after commit, focus, and restart. No debounce drops taps.                                         |
| Synchronization | Do not add new worship events to the existing reading sync API in this delivery. Display “محفوظ على هذا الجهاز” for new activity, including signed-in users. Any later remote sync needs its own contract and explicit merge flow.                                                                                                                                                                                                             | No new activity appears in reading API requests; existing account reading sync remains operational.                              |
| Reading session | Begin with the first explicit page confirmation, not opening the Mushaf. Scope by owner and activity day. Continue until explicit finish, owner/zone/day change, or 30 minutes without a confirmed page; navigation and closing the panel do not finish it. Persist the session ID and last confirmation.                                                                                                                                      | Resume after navigation/restart within 30 minutes; the next confirmation after the boundary starts a new session.                |
| Repeat reading  | A normal confirmation records a page once per session. A separate explicit “قرأت الصفحة مرة أخرى” action creates a new intentional occurrence ID. Retrying the same confirmation cannot create another occurrence. Repeat pages count as reading activity, but a page contributes to a given khatma only once.                                                                                                                                 | Same-page retry versus deliberate reread; two khatmas do not multiply one reading event in overall totals.                       |
| Wird and khatma | One confirmed page occurrence is the activity fact. Wird is its daily projection and khatma progress is its unique-page association, not two events. A complete Quran khatma requires all 604 distinct pages (1–604); finishing a shorter range is labelled completed reading range, not a full Quran khatma.                                                                                                                                  | Missing page, out-of-order pages, last page, partial range, and repeat completion.                                               |
| Corrections     | Append a correction referencing the original event, preserving its date and audit trail. Undo reduces only the referenced quantity; a repeated undo is idempotent and totals never become negative. Reset closes a counter session without deleting lifetime events.                                                                                                                                                                           | Repeated undo, undo after midnight, session reset, and undo that reopens an activity-derived khatma.                             |
| Legacy reading  | Existing completion snapshots retain their current sync behavior. Show them as legacy khatma progress, not timestamped sessions. Bridge newly confirmed reading with a stable occurrence ID and a durable pending-link record, so retrying either store cannot double-count; surface incomplete linking for retry. Corrections to existing server khatma completions are unsupported until an explicit compatible correction operation exists. | Offline confirmation, crash between ledger commit and reading enqueue, retry after sync success, and legacy completed pages.     |
| Reports         | Gregorian day/month/year periods by stored activity date, explicitly labelled “ميلادي”. Hijri dates are context, not mixed period boundaries. Recorded sessions, pages read including deliberate repeats, unique pages, and complete Quran khatmas are separate metrics.                                                                                                                                                                        | Month/year rollover and repeat pages reconcile with events; zero activity means unrecorded, not missed worship.                  |

The existing reading outbox has no cross-window atomic merge, and its completion
API cannot undo or record repeated-page history. These are audited limitations,
not fixed runtime behavior in Phase 1. The new ledger must not inherit them;
Phase 2 must prove the bridge failure cases before it is marked complete.

### Hijri and content policy — decided

- Retain AlAdhan's returned Hijri date as calculated display metadata. Do not
  label it an official announcement or derive confirmed fasting obligations
  from its holiday array. Gregorian activity reporting rolls over at midnight;
  it does not claim that the religious Hijri day begins then.
- For the initial Egypt release, official month-start confirmation uses the
  Egyptian Dar al-Ifta's published announcement, with source URL, authority,
  Hijri month/year, corresponding Gregorian start, and review timestamp.
  [Dar al-Ifta's moon-sighting procedure](https://www.dar-alifta.org/ar/Fatwa/Details/12825)
  is the authority reference, not a substitute for the specific month's
  announcement.
- Phase 8 must keep calculated dates and reviewed official month starts
  separate. Until a month has a reviewed announcement, show “تاريخ هجري
  تقديري” and provisional fasting suggestions. Do not extrapolate an old
  announcement, silently apply a global day offset, or imply worldwide
  authority. Other countries remain calculated/provisional until an explicit
  authority policy is added. Prayer calculations remain coordinate-based.

Source policies below were checked on 2026-12-12. This is source selection
and rights-policy review; no complete content catalogue has been imported or
religiously reviewed yet.

| Content                   | Selected source                                                                                         | Usage and release contract                                                                                                                                                                                                                                                                                                                                     |
| ------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tafsir                    | [QuranEnc Arabic Al-Mukhtasar](https://quranenc.com/ar/browse/arabic_mokhtasar), key `arabic_mokhtasar` | The page's “الشروط والسياسات” permits republication subject to unchanged text, publisher/source attribution, version preservation, updates, correction reporting, and appropriate advertising. Retain the edition's actual publisher/version from official metadata before import. Do not invent its version or present generated explanations as this tafsir. |
| Prophetic adhkar and duas | [HadeethEnc](https://hadeethenc.com/ar/home), official Arabic records                                   | Published terms require unaltered content, attribution, retained edition information, updates, reporting corrections, and appropriate advertising. Select only individually verified records with source collection, hadith reference, and grading. A category title alone cannot establish a prescribed count or time.                                        |
| Quranic duas              | Existing verified Mushaf text, with surah/ayah references                                               | Retain the existing Quran edition's attribution and usage conditions; review each selected verse and do not copy a separate unlicensed compilation. Do not infer a prescribed repetition from a personal goal.                                                                                                                                                 |
| Fasting rules             | Exact Egyptian Dar al-Ifta references in this document                                                  | Use reviewed, independently written factual rule summaries with links, conditions, and review dates. No permission to redistribute whole fatwas or site datasets has been established; exclude those from bundled content. Reopen each exact fatwa during Phase 8 review.                                                                                      |

The [official IslamHouse API hub usage policy](https://github.com/IslamHouse-API/multilingual-quran-hadith-islamic-content-database-api-hub#-republishing-conditions)
also permits app integration and offline storage with preserved original text,
source metadata, and updates. Its code licence does not replace content terms.

Every shipped item must carry a stable source ID, canonical URL, publisher,
edition/version when supplied, retrieval/review date, usage-policy URL, and
content hash. Keep original provider text separate from Wanas navigation and
personal-goal wording. Review Arabic text, verse mapping, counts, timing,
grading, exceptions, and attribution before publication; unreviewed items stay
unpublished. On each content release check upstream versions and preserve
attribution in offline copies. If an item lacks coverage or adequate rights,
omit it and record the gap rather than substitute an unverified dataset.

### UX contracts and baseline review

| Surface            | Layout and interaction contract                                                                                                                                                                                                                                                            | Review / follow-up                                                                                                                                                                             |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home               | Keep PrayerHero first, then a compact dhikr card and existing wird summary, with one secondary suggestion. Label “هذه الجلسة” and “إجمالي اليوم” separately. No dashboard wall of charts.                                                                                                  | Existing Home visually inspected at 1280×720 and 600×800, light/dark. At 600px the two lower cards squeezed Arabic text and actions; stack them at ≤800px in `responsive.css`.                 |
| Global dhikr       | One labelled entry in the persistent layout opens a compact panel without navigation; use an accessible sheet on narrow windows, keep the footer/audio controls reachable, return focus on close, and close on Escape. Keep the selected dhikr/session when dismissed.                     | Provider belongs above page content in AppLayout; do not put counter state in PageTopbar or Home. Rendered panel verification belongs to Phase 3 because no panel exists yet.                  |
| Progress           | Detail page with Today/Month/Year, Gregorian period labels, separate metrics, neutral empty days, and readable day details; Home shows only today's compact summary.                                                                                                                       | Reuse tokens, cards, and Arabic typography. Rendered progress verification belongs to Phase 5 because no progress page exists yet.                                                             |
| RTL, theme, motion | Use logical inline properties, visible focus, descriptive Arabic names, 44px minimum primary tap targets, theme tokens, and no motion dependency. Space increments only on the focused active counter and ignores held-key repeat. Avoid announcing every rapid tap through a live region. | Existing RTL shell, light/dark tokens, and reduced-motion rules inspected. Each shipping surface must be checked in both themes at wide/narrow widths, with keyboard and screen-reader review. |

The Phase 1 UX review covers the current shell and these layout/interaction
contracts. It does not certify accessibility or rendered appearance of features
that have not been implemented.

## Phase 2 — Activity recording and persistence

**Implementation status:** Not started

**Outcome:** All later counters and reports consume a consistent activity history.

- [ ] Define typed activity records with stable identifiers, activity type, timestamp, local activity date/timezone, source, and quantity/unit as needed.
- [ ] Separate dhikr sessions, daily totals, personal goals, and historical records. A session reset must never erase lifetime history.
- [ ] Persist activity locally and safely across navigation, restart, and offline use, using the storage approach selected in Phase 1.
- [ ] Apply each intentional input exactly once; handle duplicate delivery, stale state, multiple surfaces, and supported multiple-window behavior without lost increments.
- [ ] Preserve legitimate fast tapping; do not use a debounce that silently drops intentional repetitions.
- [ ] Support explicit undo/correction without producing negative totals or corrupting previous days.
- [ ] Connect confirmed Quran completion to history. Opening a page, scrolling, listening, and viewing tafsir must not count as confirmed reading.
- [ ] Let one confirmed reading event contribute to its wird and khatma without counting twice in overall reading totals.
- [ ] Do not fabricate historical sessions from existing completion snapshots. Label imported legacy totals or the start of reliable tracking where appropriate.
- [ ] Isolate guest and account data; define merge behavior before adding new activity synchronization.

**Acceptance:** Navigation/restart/offline checks preserve counts; undo, midnight rollover, duplicate input delivery, and guest/account isolation have focused regression coverage.

**Evidence:** Pending.

## Phase 3 — Global dhikr experience

**Implementation status:** Not started

**Outcome:** Users can make dhikr from every app page without losing their place.

- [ ] Add a discreet persistent entry point that opens a compact panel above the current page.
- [ ] Offer tasbih, tahmid, takbir, istighfar, and salawat upon the Prophet ﷺ with clear Arabic labels.
- [ ] Provide a large comfortable tap target and a focused keyboard interaction, including Space only when the counter is active.
- [ ] Avoid intercepting typing, unrelated shortcuts, or held-key repeat unintentionally.
- [ ] Show session count and today's total with unmistakable labels.
- [ ] Preserve selected dhikr and session state when closing the panel, navigating, or restarting.
- [ ] Add subtle tap feedback, a calm progress ring for a selected goal, reduced-motion support, and optional sound disabled by default.
- [ ] Let users continue beyond a goal. Label personal targets separately from sourced prescribed counts.
- [ ] Add undo and a confirmed session-reset action; retain recorded history.
- [ ] Ensure counter sounds do not compete with adhan, Quran playback, or radio.

**Acceptance:** A user starts on Home, continues on Quran, closes/reopens the panel, and restarts the app without losing or duplicating repetitions. Keyboard, focus, screen-reader labels, and reduced motion work.

**Evidence:** Pending.

## Phase 4 — Home-screen daily companion

**Implementation status:** Not started

**Outcome:** Dhikr stays immediately available throughout the day on the first screen.

- [ ] Add a compact “Moment of dhikr” card with quick switching between tasbih, istighfar, and salawat.
- [ ] Use the same shared activity state as the global panel; never maintain a second counter.
- [ ] Show a small daily summary beside the existing Quran/wird and next-prayer experience.
- [ ] Keep prayer timing prominent and use progressive disclosure for secondary details.
- [ ] Reserve one contextual suggestion area for morning/evening adhkar and upcoming fasting opportunities; connect it when those phases ship.
- [ ] Use helpful empty states without simulated progress or judgmental copy.

**Acceptance:** Home and the global panel update together, changing the chosen dhikr preserves each count, and the desktop/narrow layouts remain uncluttered in both themes.

**Evidence:** Pending.

## Phase 5 — Personal progress: today, month, and year

**Implementation status:** Not started

**Outcome:** Users can see consistent practice and recorded accomplishments clearly.

- [ ] Add an “Your journey” or “Your activity” detail view with Today, Month, and Year filters, plus previous-period navigation.
- [ ] Show Quran reading days, confirmed sessions, confirmed pages, and completed khatmas as separate metrics.
- [ ] Show istighfar and salawat repetitions, plus tasbih/tahmid/takbir breakdowns and a clearly defined combined dhikr total.
- [ ] Add sourced-adhkar completion, fasting days, and prayer records when their phases ship; hide unavailable metrics until then.
- [ ] Add a subtle activity calendar with selectable day details and text alternatives.
- [ ] Show neutral empty days, optional personal goals, and gentle completion feedback.
- [ ] Apply defined period boundaries and keep Gregorian/Hijri period labels explicit. Default reporting periods must be decided and labeled, not mixed.
- [ ] Explain that results represent recorded activity; an unrecorded prayer or fast is not a missed act of worship.
- [ ] Provide a clearly scoped correction flow and protect historical records from accidental session resets.

**Acceptance:** Reports reconcile with recorded events, handle day/month/year boundaries, distinguish repeat reading from duplicate events, and never double-count a page because it satisfied both wird and khatma.

**Evidence:** Pending.

## Phase 6 — Adhkar and dua library

**Implementation status:** Not started

**Outcome:** A readable, sourced collection with easy continuation.

- [ ] Add morning, evening, sleep, and after-prayer adhkar, plus Quranic and prophetic duas.
- [ ] Store reviewed text, source references, prescribed counts where applicable, and relevant hadith grading/attribution.
- [ ] Present one readable item at a time with clear next/previous navigation, optional counting, and adjustable readable text.
- [ ] Preserve progress separately for each routine and activity day.
- [ ] Record a routine as completed only through its defined completion flow; viewing it is not completion.
- [ ] Keep prescribed repetition counts distinct from optional personal dhikr goals.
- [ ] Add favorites and make approved bundled/cached text available offline where permitted.
- [ ] Connect the relevant routine to the Home suggestion and progress history.

**Acceptance:** Every shipped item has reviewed attribution; routine resumption, counts, corrections, offline behavior, and completion history work without duplicated activity.

**Evidence:** Pending.

## Phase 7 — Tafsir inside the Mushaf

**Implementation status:** Not started

**Outcome:** Users understand an ayah while keeping their reading position.

- [ ] Start with one verified tafsir source whose text usage and distribution are permitted.
- [ ] Add a clear ayah action for Tafsir alongside existing listening/bookmark actions.
- [ ] Open a side panel, or an accessible sheet on narrow windows, with the ayah, surah name, ayah number, tafsir, and source.
- [ ] Support previous/next ayah, including surah boundaries, without resetting Mushaf position or disrupting existing audio controls.
- [ ] Handle loading, unavailable content, provider failure, and cached/offline content honestly.
- [ ] Keep remote content access behind existing Laravel integration conventions.
- [ ] Add an optional reflection entry based on the user's actual wird without inventing tafsir or interpreting verses through generated text.

**Acceptance:** Ayah-to-tafsir mapping is checked at surah boundaries, opening/closing preserves position, and viewing tafsir does not inflate reading metrics.

**Evidence:** Pending.

## Phase 8 — Full-year fasting calendar

**Implementation status:** Not started

**Outcome:** Every date can explain relevant fasting opportunities and restrictions with sources.

- [ ] Build a reviewed rule catalogue based primarily on Egyptian Dar al-Ifta; store each rule's source, conditions, exceptions, and review date.
- [ ] Cover Ramadan, Mondays/Thursdays, the white days, six flexible days of Shawwal, Ashura with associated days, the first nine days of Dhul-Hijjah, and Arafah for non-pilgrims.
- [ ] Cover seasonal encouragement in Muharram and Shaban without inventing specifically prescribed dates.
- [ ] Support optional personal tracking for Ramadan make-up days; treat vows and expiations as personal obligations requiring their own applicable guidance, not automatically assigned calendar days.
- [ ] Identify Eid al-Fitr, Eid al-Adha, and the days of Tashriq; explain relevant Hajj exceptions in details.
- [ ] Apply prohibitions before optional recommendations. In particular, 13 Dhul-Hijjah must not receive a white-day voluntary-fasting recommendation.
- [ ] Handle Friday-only fasting and the day of doubt with their conditions and exceptions. Never equate every 30 Shaban with the day of doubt.
- [ ] Review other conditional/disputed cases with exact source attribution instead of displaying unconditional prohibition badges.
- [ ] Show future Hijri-derived dates as provisional until an authoritative announcement is available; label the authority and adjustment policy.
- [ ] Provide monthly browsing across the full year and day details, with a compact Home suggestion and opt-in preparation reminders.
- [ ] Record fasting only when the user confirms it; allow correction, and show progress such as “2 of 6 Shawwal days.”
- [ ] Reuse the normalized location-based prayer schedule for Fajr/Maghrib context. Do not present Imsak as the obligatory fasting start.
- [ ] Connect confirmed fasts to daily/monthly/yearly history.

**Acceptance:** Reviewed fixtures cover Eid/white-day conflicts, Shawwal boundaries, Ramadan month changes, Arafah context, conditional rulings, provisional dates, and corrected fasting records.

**Evidence:** Pending.

## Phase 9 — Prayer and nawafil support

**Implementation status:** Not started

**Outcome:** Optional gentle support for prayer, without assuming performance from notifications.

- [ ] Add optional user-confirmed records for obligatory prayers and distinguish them from voluntary prayers.
- [ ] Add reviewed guidance for regular sunnah prayers, Duha, Witr, and night prayer, with sources and applicable timing conditions.
- [ ] Reuse the existing location-based prayer data and timezone; do not create another timing algorithm in page components.
- [ ] Respect applicable restricted prayer times and distinguish timing guidance from recorded performance.
- [ ] Let users choose reminders individually, complete/correct records easily, and keep unrecorded activity neutral.
- [ ] Connect confirmed records to personal progress without scoring religious worth.

**Acceptance:** A prayer notification never marks a prayer as performed. Timing fixtures, duplicate confirmation, corrections, and mandatory/voluntary reporting are verified.

**Evidence:** Pending.

## Phase 10 — Reminders and release verification

**Implementation status:** Not started

**Outcome:** All shipped features feel consistent and remain reliable in the desktop application.

- [ ] Unify controls for dhikr, adhkar, reading, fasting, and voluntary-prayer reminders; keep each new reminder opt-in.
- [ ] Provide quiet hours, rate limits, and deduplication; avoid interrupting adhan or active Quran reading/playback.
- [ ] Verify permission-denied, offline, restart, sleep/wake, timezone-change, and relevant background behaviors on supported release platforms.
- [ ] State accurately which reminders work with the window closed versus the app fully quit; do not promise unverified background behavior.
- [ ] Verify keyboard-only use, visible focus, screen-reader labels, contrast, reduced motion, Arabic RTL, both themes, and narrow desktop windows.
- [ ] Review religious text, source links, provisional dates, and personal-goal wording.
- [ ] Verify persistence, historical totals, data corrections, guest/account isolation, and any explicitly implemented sync behavior.
- [ ] Run relevant automated checks and production build; record platform results and remaining limitations here.

**Acceptance:** The supported-platform checklist passes, content has been reviewed, and all earlier phases have recorded completion evidence.

**Evidence:** Pending.

## Content references for verification

These references were identified during product discussion. They are starting
points for content review, not permission to redistribute an entire source or
evidence that a complete rule catalogue has been verified. Reopen the exact
fatwa and verify its conditions before encoding it. Tafsir and adhkar source
selection remains part of Phase 1.

| Subject                                   | Primary reference                                                                                                                         |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| White days                                | [Egyptian Dar al-Ifta, fatwa 12420](https://www.dar-alifta.org/ar/fatwa/details/12420/المراد-بالأيام-البيض-وأصل-تسميتها-بذلك)              |
| Six days of Shawwal                       | [Egyptian Dar al-Ifta, fatwa 16972](https://dar-alifta.org/ar/fatwa/details/16972/حكم-صيام-الستة-أيام-من-شوال)                            |
| Ashura and an adjacent day                | [Egyptian Dar al-Ifta, fatwa 21976](https://www.dar-alifta.org/ar/Fatwa/Details/21976/حكم-صيام-الحادي-عشر-مع-عاشوراء-بدلًا-من-التاسع)       |
| Dhul-Hijjah, Arafah, and Eid restrictions | [Egyptian Dar al-Ifta, fatwa 17209](https://www.dar-alifta.org/ar/Fatwa/Details/17209/فضل-صيام-الثمانية-أيام-الأول-من-ذي-الحجة،-ويوم-عرفة) |
| Tashriq and the Hajj exception            | [Egyptian Dar al-Ifta, fatwa 18972](https://www.dar-alifta.org/ar/fatwa/details/18972/حكم-صيام-أيام-التشريق-للمتمتع)                      |
| Friday-only fasting                       | [Egyptian Dar al-Ifta, fatwa 19559](https://www.dar-alifta.org/ar/Fatwa/Details/19559/حكم-إفراد-يوم-الجمعة-بالصيام)                       |
| Day of doubt                              | [Egyptian Dar al-Ifta, fatwa 12667](https://www.dar-alifta.org/ar/fatwa/details/12667/بيان-المراد-بيوم-الشك-والحكمة-من-النهي-عن-صيامه)    |
| Fasting in Shaban                         | [Egyptian Dar al-Ifta, fatwa 22462](https://dar-alifta.org/ar/fatwa/details/22462/حكم-الإكثار-من-الصوم-في-شهر-شعبان)                       |

## Decisions and blockers register

| Decision                                           | Current state                                                                                                                            | Resolve before            |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| Activity timezone and travel behavior              | Decided: saved device-initialized owner zone; explicit changes affect future events only                                                 | Implement/test in Phase 2 |
| New activity persistence and optional account sync | Decided: separate transactional IndexedDB ledger; guest/account isolation; no new remote activity sync                                   | Implement/test in Phase 2 |
| Reading-session boundaries and repeated pages      | Decided: explicit confirmations; 30-minute gap; intentional rereads distinct from retries; legacy bridge/correction limitations recorded | Implement/test in Phase 2 |
| Default Gregorian/Hijri report periods             | Decided: Gregorian periods by recorded activity date; explicit calendar labels                                                           | Implement in Phase 5      |
| Adhkar/dua texts, review, and usage rights         | Source/policy selected: HadeethEnc and existing Mushaf; per-item catalogue and content review remain pending                             | Phase 6 release           |
| Tafsir provider, attribution, and usage rights     | Selected: QuranEnc `arabic_mokhtasar`, unchanged text with publisher/version/source attribution; pin official edition at import          | Phase 7 release           |
| Hijri authority and official announcement handling | Decided: calculated AlAdhan metadata; reviewed Dar al-Ifta month announcements for Egypt, provisional otherwise                          | Implement in Phase 8      |
| Protected prayer-domain plan update                | Blocked: write to `.agents/prayer-times/PLAN.md` automatically rejected by workspace permissions. Required handoff is preserved below.   | Phase 1 completion        |
| Supported desktop release platforms                | Initial target: macOS arm64, matching the current mac-only build request and script; packaged release verification remains pending       | Phase 10                  |

Pending decisions do not require stopping unrelated work. Resolve routine
implementation choices from project conventions; ask for product input only
when it materially changes behavior or requires authorization.

## Implementation handoff

**Next action:** Finish the protected domain-plan handoff, then implement Phase 2
one checklist item at a time. Phase 2 has not been started in this change.

The workspace rejected the required write to `.agents/prayer-times/PLAN.md`.
No alternative write method was used. The pending update is:

- Record the saved activity timezone policy without changing prayer-location,
  khatma, or reminder timezones.
- Resolve its Hijri authority decision with the calculated AlAdhan / reviewed
  Egyptian Dar al-Ifta announcement distinction above; mark the overlay as
  planned for Phase 8, not delivered. Other countries need their own policy.
- Record new worship activity as device-local with guest/account isolation;
  existing reading synchronization and prayer settings remain unchanged.

This is a documentation handoff blocker; it does not imply any prayer timing
algorithm, official date overlay, or notification scheduler was changed.

Final checks: `npm run check` passed (104 files formatted; 80 files linted,
zero lint warnings/errors). `git diff --check` passed. Existing unrelated
macOS packaging changes were preserved.

For each phase, replace “Evidence: Pending” with affected files, relevant test
commands/results, visual/content review results, and any known limitations.
Do not mark a phase complete from code presence alone.

## Change log

| Date       | Change                                                                                                                                                              | Implementation effect                                                                                                                             |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-12 | Created the phased delivery plan from the agreed product direction.                                                                                                 | Documentation only; no feature implementation started.                                                                                            |
| 2026-12-12 | Set Phase 1 and the overall delivery status to Planned; recorded its next action.                                                                                   | Documentation only; audit and implementation remain pending.                                                                                      |
| 2026-12-12 | Executed Phase 1 audit, resolved data/content/UX contracts, and checked off all eight tasks as completed. Fixed packaged-copy test discovery and narrow Home cards. | Phase 1 ready for review; protected domain-plan update remains blocked. No Phase 2 activity ledger or later worship feature has been implemented. |
