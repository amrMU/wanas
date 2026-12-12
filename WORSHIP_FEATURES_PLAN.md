# Wanas — Calm Worship Features Delivery Plan

Last updated: 2026-12-12 (Africa/Cairo)

Overall implementation status: **Not started**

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

| Status | Meaning |
| --- | --- |
| Not started | No implementation work has begun. |
| In progress | Implementation is underway; acceptance checks remain. |
| Blocked | A named decision or dependency prevents completion. |
| Ready for review | Implementation and relevant checks pass; visual or content review remains. |
| Completed | Acceptance criteria, relevant tests, and user-facing verification are complete. |

- Deliver phases in the order below. Finish and review one phase before beginning the next.
- Update the phase status, task checkboxes, evidence, and next action in this file in the same change.
- Record a concrete reason and unblock action for every blocked phase.
- Preserve existing uncommitted work and current user data.
- Read applicable project rules and domain skills before implementation; verify installed package versions before relying on their APIs.
- Reuse existing components, reading operations, persistence, routes, and prayer schedules where appropriate.
- No new dependency or base directory is assumed or approved by this plan.
- Changes to prayer timing, dates, calendars, or notifications must follow `.agents/prayer-times/` and update its `PLAN.md` when the domain roadmap changes.

## Phase overview

| Phase | Deliverable | Dependencies | Implementation status |
| --- | --- | --- | --- |
| 1 | Baseline audit, content policy, and UX contracts | None | Not started |
| 2 | Reliable activity recording and persistence | 1 | Not started |
| 3 | Global tasbih, istighfar, and salawat counter | 2 | Not started |
| 4 | Home-screen dhikr and daily summary | 3 | Not started |
| 5 | Monthly and yearly personal progress | 4 | Not started |
| 6 | Sourced adhkar and dua library | 5 | Not started |
| 7 | Tafsir integrated with the Mushaf | 6 | Not started |
| 8 | Full-year fasting calendar and tracking | 7 | Not started |
| 9 | Optional prayer and nawafil support | 8 | Not started |
| 10 | Unified reminders, accessibility, and release verification | 9 | Not started |

## Phase 1 — Baseline audit and product contracts

**Implementation status:** Not started

**Outcome:** Define what can be reused and resolve decisions that affect data correctness.

- [ ] Inspect the current reading context, completion operations, guest/account behavior, local persistence, account switching, and synchronization.
- [ ] Inspect application layout, home cards, Quran interactions, notification scheduling, and calendar integration.
- [ ] Establish one daily activity timezone and an explicit travel/timezone-change policy. Store event timestamps and their recording timezone; do not silently reassign historical days.
- [ ] Define reading-session boundaries, repeat-reading behavior, correction behavior, and completed-khatma criteria.
- [ ] Define current-device persistence first; explicitly decide whether new worship activity participates in account sync. Existing reading sync must remain intact.
- [ ] Define the Hijri display authority and the distinction between calculated dates and officially announced month starts before releasing fasting dates.
- [ ] Select content sources, verify redistribution rights, and define attribution and content-review requirements for tafsir, adhkar, duas, and fasting rules.
- [ ] Review compact home, global dhikr panel, and progress layouts in Arabic RTL, dark mode, and narrow windows.

**Acceptance:** Reuse points and decisions are recorded here. No unresolved decision is hidden inside implementation defaults.

**Evidence:** Pending.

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

| Subject | Primary reference |
| --- | --- |
| White days | [Egyptian Dar al-Ifta, fatwa 12420](https://www.dar-alifta.org/ar/fatwa/details/12420/المراد-بالأيام-البيض-وأصل-تسميتها-بذلك) |
| Six days of Shawwal | [Egyptian Dar al-Ifta, fatwa 16972](https://dar-alifta.org/ar/fatwa/details/16972/حكم-صيام-الستة-أيام-من-شوال) |
| Ashura and an adjacent day | [Egyptian Dar al-Ifta, fatwa 21976](https://www.dar-alifta.org/ar/Fatwa/Details/21976/حكم-صيام-الحادي-عشر-مع-عاشوراء-بدلًا-من-التاسع) |
| Dhul-Hijjah, Arafah, and Eid restrictions | [Egyptian Dar al-Ifta, fatwa 17209](https://www.dar-alifta.org/ar/Fatwa/Details/17209/فضل-صيام-الثمانية-أيام-الأول-من-ذي-الحجة،-ويوم-عرفة) |
| Tashriq and the Hajj exception | [Egyptian Dar al-Ifta, fatwa 18972](https://www.dar-alifta.org/ar/fatwa/details/18972/حكم-صيام-أيام-التشريق-للمتمتع) |
| Friday-only fasting | [Egyptian Dar al-Ifta, fatwa 19559](https://www.dar-alifta.org/ar/Fatwa/Details/19559/حكم-إفراد-يوم-الجمعة-بالصيام) |
| Day of doubt | [Egyptian Dar al-Ifta, fatwa 12667](https://www.dar-alifta.org/ar/fatwa/details/12667/بيان-المراد-بيوم-الشك-والحكمة-من-النهي-عن-صيامه) |
| Fasting in Shaban | [Egyptian Dar al-Ifta, fatwa 22462](https://dar-alifta.org/ar/fatwa/details/22462/حكم-الإكثار-من-الصوم-في-شهر-شعبان) |

## Decisions and blockers register

| Decision | Current state | Resolve before |
| --- | --- | --- |
| Activity timezone and travel behavior | Pending | Phase 2 |
| New activity persistence and optional account sync | Pending audit of existing reading system | Phase 2 |
| Reading-session boundaries and repeated pages | Pending | Phase 2 |
| Default Gregorian/Hijri report periods | Pending | Phase 5 |
| Adhkar/dua texts, review, and usage rights | Pending | Phase 6 |
| Tafsir provider, attribution, and usage rights | Pending | Phase 7 |
| Hijri authority and official announcement handling | Pending | Phase 8 |
| Supported desktop release platforms | Pending | Phase 10 |

Pending decisions do not require stopping unrelated work. Resolve routine
implementation choices from project conventions; ask for product input only
when it materially changes behavior or requires authorization.

## Implementation handoff

**Next action:** Start Phase 1. Inspect existing behavior and record the minimum
decisions needed for Phase 2. Do not start implementing several phases at once.

For each phase, replace “Evidence: Pending” with affected files, relevant test
commands/results, visual/content review results, and any known limitations.
Do not mark a phase complete from code presence alone.

## Change log

| Date | Change | Implementation effect |
| --- | --- | --- |
| 2026-12-12 | Created the phased delivery plan from the agreed product direction. | Documentation only; no feature implementation started. |
