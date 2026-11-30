# Mňau Fest 2027 – Progress 03 (Seminar 4)

> Team: Zhang Yiwen, Chien Ching-Wen, Liu Yu-jia, Huong Huong Nguyen
> Based on `project-specification.md` (Seminar 2, revised after its feedback) and `progress-02.md` (Seminar 3). Key scenarios S1–S3 unchanged.

## Contents of this submission

| Path | What it is | How to open |
|---|---|---|
| `web/` | Current website: 162 static HTML pages generated from our data, CSS, JavaScript | Open `web/index.html` in a browser (works from `file://`; no installation, build or server) |
| `progress-03.md` | This document | Markdown |
| `presentation-seminar4.html` | Interactive HTML slides (10 slides (incl. a thank-you slide) + 1 backup slide with prompt examples; speaker notes with **N**, slide list with **/**, fullscreen with **F**, arrow keys to move) | Open in a browser; works offline, all images and fonts are embedded |

**Seminar 3 feedback:** “AI and creation process in presentation not sufficiently addressed.” We took this into account. This time the presentation and section 5 of this document describe our process step by step, with real examples from this project.

## 1. What has been implemented

The Seminar 4 minimum is met:

| Requirement | State |
|---|---|
| Home page | `index.html`: festival at a glance, day cards linked to filtered programme views, “Now & next” per venue |
| Pages with substantially different content | Programme (list + timetable), 64 event pages, performers (list + 62 detail pages), venues + map (4 detail pages), Adopt a Cat (20 cat pages), Quiet Garden booking, Info + FAQ, My Programme, Search, Account, About, 404 |
| Functional main navigation | 5 main sections (Programme, Performers, Venues, Adopt a Cat, Info) behind “Menu” on phones and in a row from 960 px; Search, Account and My Programme (with a count badge) always visible; breadcrumbs below Home; `aria-current` for the current section; Esc closes the menu and returns focus |
| Responsive, mobile-first | Base CSS is the phone layout, `min-width` media queries add the desktop layout; fluid type (`clamp()`), `auto-fill/minmax` grids |
| Functional interactive features | 7 functions (below) |
| Semantic HTML, CSS, JS | `header`, `nav`, `main`, `section`, `article`, `aside`, `footer`, `time`, `address`, lists, tables only for tabular data, labelled forms; hand-written `css/style.css` and `js/app.js` |

Interactive functions:
1. **Programme filters + list/timetable view**: filter by day, venue, type and audience, with a live count. The filter state is kept in the URL.
2. **My Programme**: saved events and Quiet Garden bookings in one timeline per day. It has clash detection, .ics export, print, and a two-step “Clear all”.
3. **Adopt a Cat filters**: children, other cats, flat, age, sex, shelter.
4. **Quiet Garden booking**: 30-minute slots with live capacity and an accessible error summary. The booking is added to My Programme.
5. **Site search + results page**: ignores accents (“mnau” finds “Mňau”); results are grouped by type and highlighted.
6. **Now & next** on the home page, testable with `?now=2027-08-06T18:00`.
7. **Optional simulated account**: sign up, log in, log out. The guest plan is merged into the account.

### New in this iteration (since Seminar 3)

| Change | Why | Where |
|---|---|---|
| **The clash note stays on the programme cards.** When two saved events overlap, both cards show “Clashes with …” until one is removed | Before, the clash was shown only in a toast. That toast disappears after 7 s, and the next save replaces it. A visitor saving several events quickly could miss the clash (found while testing S1; see 5.2) | `js/app.js` (`updateButtons`), `css/style.css` |
| **Micro-animations**: the heart “pops” on Save, the My Programme badge “bumps” when the count changes, the mobile menu slides in, the clash note fades in, cards lift on hover (only on devices with a mouse) | Feedback that shows *where* the saved item went (the header badge). They are short (≤ 0.4 s), never block input, and are switched off by `prefers-reduced-motion` | `css/style.css` (micro-interactions section), `js/app.js` (`replayAnimation`) |
| **Map labels fixed**: “← Hradčanská (metro A)” and “Letenské náměstí · main entrance” were cut off at the edges of the venues map | Found by the width sweep (5.2). Fixed in the generator (`tools/build_site.py`) instead of the HTML, because the HTML is regenerated | `venues.html` |

## 2. Current UX and design best practices and how we implemented them

| Practice / trend | How we implemented it |
|---|---|
| Mobile-first, fluid instead of device breakpoints | Base styles for phones; `clamp()` type; grids with `minmax(min(100%, 15rem), 1fr)`; tested at **every** width from 320 to 1440 px, not only at a few device sizes |
| Thumb-friendly controls (WCAG 2.2 target size; 44 px common guideline) | Buttons, chips and nav links ≥ 44 px high; checkboxes have 44 px labels (measured, see 5.2) |
| Purposeful micro-interactions + `prefers-reduced-motion` | Animations only as feedback for an action (save, count, open menu), ≤ 0.4 s; all off for users who ask for less motion |
| Feedback that does not disappear too early | Clash warning both as a toast (`aria-live`) and as a note that stays on the card |
| Progressive enhancement | All content is in static HTML. Without JS, everything is readable and only the controls are hidden (`.no-js .js-only`) |
| Shareable state in the URL | Programme filters and search query (`programme.html?day=sat&audience=kids`, `search.html?q=…`) |
| No dark patterns / no sign-up barrier | Account optional; “Clear all” confirmed inline instead of a blocking `confirm()`; honest “demo” notes at forms |
| Accessible forms | `<label>`/`<legend>` for every control; error summary with links to the fields; `aria-invalid` + `aria-describedby`; focus moved to the summary |
| Visible focus, skip link, landmarks | `:focus-visible` outline; skip link is the first Tab stop; one `h1` per page |
| Answer-first content and structured data (SEO / AEO / GEO) | “Festival at a glance” on Home, visible FAQ; JSON-LD (`Festival`, events, `Person`/`MusicGroup`, `Place`, `FAQPage`, `BreadcrumbList`) matching the visible content; `sitemap.xml`, `robots.txt`, `llms.txt` |

## 3. Changes compared with the prototype (Seminar 3) and why

| Change | Reason |
|---|---|
| Clash note on programme cards (new) | The prototype showed clashes only in My Programme. Testing S1 showed that the toast alone is easy to miss (see 1) |
| Micro-animations (new) | The prototype was low-fidelity with no motion. In the browser, saving an event gave no visible link to the header badge |
| Map labels inside the map | Rendering bug of the implementation, found by testing |
| Timetable view, .ics export, optional account, bookings in My Programme | Already introduced in Seminar 3 (see `progress-02.md`), now fully working and tested |

All changes are small and within the ~15 % limit. Festival identity, target groups, IA and key scenarios are unchanged.

**Considered, not changed yet (backlog for Seminar 5):** on a 390 × 844 phone the programme filter panel fills the whole first screen, so the results start below the fold (only “Showing 3 of 64 events” is visible). Options: collapse the filters into a disclosure after the first choice, or add a “Show results” jump link. The team will decide after a short test with real users.

## 4. Tests and checks performed

All tests ran on the current `web/` in headless Chrome, driven by small Node scripts (Chrome DevTools Protocol, no packages), plus our Python checkers.

| Check | Method | Result |
|---|---|---|
| Responsive layout at **every** width | 16 page types (Home, Programme, event, Performers, performer, Venues, venue, Adopt, cat, Quiet Garden, Info, My Programme, Search, Account, About, 404) × every width from 320 to 1440 px in 8 px steps = **2 256 checks**: horizontal scroll, elements past the viewport, header wrapping | 1 real issue: the map labels (fixed, see 1). After the fix: **0 overflow, 0 header wraps** |
| Tap target size | All controls at 360 px, flagged if < 24 px | Flags were hidden radio inputs (1 × 1 px) and 21 px checkboxes. We measured their labels: **44 px**, so a false alarm and no change |
| Buttons and flows (S1, menu, search) | 15 scripted checks: menu opens with slide animation; Esc closes it and returns focus; Sat + kids → **3 events**; Save → “Saved”, badge = 1; heart/badge animations run; clash toast after the 2nd save; the 3rd save replaces the toast; **clash notes stay on both cards**; unsave removes them; My Programme lists 3 + clash notes; “mnau” finds “Mňau” | **15 / 15 pass**, 0 JS errors. The first run had 2 failures caused by the test itself (it counted hidden cards); the test was fixed, not the site |
| Colour contrast (WCAG AA) | Computed text colour vs. effective background for every visible text element on 15 pages (4.5 : 1, 3 : 1 for large text) | **2 077 elements, 0 below AA** |
| Keyboard: skip link | First Tab on 15 pages | Skip link first on 14 / 15. `search.html` puts focus in the search field on load (on purpose), so focus is already in the main content |
| Links, anchors, ids, labels, `alt`, headings, title + description, JSON-LD syntax | `python tools/check_site.py` on all 162 pages | **0 problems** |
| Data consistency | `tools/build_data.py` validator | passes (3 days / 4 venues / 62 performers / 64 events) |
| JavaScript syntax | `node --check web/js/app.js` | passes |
| Before/after evidence | Screenshots of the old version (from git) and the new version | in the presentation (slides 4 and 6) |

Not done yet (planned for Seminar 5): W3C HTML validator, Lighthouse, WAVE/axe, NVDA screen-reader walkthrough, short tests with real users.

## 5. Use of AI and verification of AI outputs

### 5.1 Our process with AI (Claude Code)

We use one loop for every feature:

1. **Prompt from a need.** A short prompt that starts from a scenario (S1 family, S2 adopter, S3 music fan): who the user is, what they want, and our limits (mobile-first, client-only, our data). Example: *“Build the programme page from data.json. Mobile-first. Filter by day, venue, type, audience. Keep filters in the URL so a plan can be shared.”*
2. **Look at the result.** We open it in the browser and compare with the **expected result from the specification**, using concrete numbers from our data (S1: Saturday + kids = 3 events), not “looks fine”.
3. **Break it on purpose.** Edge cases: resize from 320 to 1440 px, click every button, send empty or wrong forms, keyboard only, reload. AI writes the test scripts quickly, and we check that the tests themselves are right.
4. **Think like a visitor.** Is this button in the right place? Would people miss the link, or tap it by mistake? Does the feedback stay long enough? Would a small animation help? Is there a new scenario? The answers become new prompts (step 1).

### 5.2 This iteration: what AI did, how we verified it, our decision

| What | How we verified it | Decision |
|---|---|---|
| Width sweep script (2 256 checks) | Read the script; looked at the screenshot for each finding before changing anything | **Accepted** finding “map labels cut off” (screenshot confirmed). **Rejected** finding “1 × 1 px inputs / 21 px checkboxes” after measuring the labels (44 px) |
| Fix for the map labels | The broken labels are in generated HTML; a hand edit would be lost on the next run of `tools/build_site.py` | **Accepted**, fixed in the generator; checked with screenshots at 700 px and a second full sweep |
| Functional test script | First run: “Sat + kids → 64 events” FAIL. We knew from our data that it must be 3 and looked at the page: the filter works and hides cards, but the test counted hidden ones | **Modified the test, not the site**; 15 / 15 after the fix |
| Clash note on the cards | Test: 2 notes appear on the 2 clashing cards, are removed after unsave, and My Programme notes are unchanged; before/after screenshots | **Accepted** |
| Micro-animations | Test that the classes run; checked that `prefers-reduced-motion` turns them off (existing global rule); duration ≤ 0.4 s | **Accepted** |
| Suggestion to redesign the mobile filter panel | Its effect on S1 is unclear without users | **Postponed**: team decision after user tests |
| Contrast and keyboard check scripts | Read the scripts (WCAG formula, 4.5 : 1 / 3 : 1 thresholds); the one keyboard exception (Search) was checked by hand | **Accepted**, to be confirmed with WAVE/axe for Seminar 5 |
| Interactive HTML presentation | Every number compared with the test output in section 4; screenshots taken from the real pages (before-screenshots from the git version) | **Accepted** after layout fixes (3 slides had overlapping or cut-off content at 1366 × 768) |

Earlier decisions (still valid, see `progress-02.md`): **rejected** storing passwords in localStorage, a blocking `confirm()` dialog, the theme “Lumen Drift” and the name “Purrague”; **modified** the required login to an optional one and fixed the header wrapping at 385–390 px.

### 5.3 Limitations of AI we identified

- **Its own tests can be wrong** (hidden cards counted, false alarms on tap targets). We therefore compare with expected values from our specification and look at the page ourselves.
- **Automatic checks miss things**: no script can say whether a visitor will *notice* a warning. The clash-toast problem was found by thinking through the scenario, not by a rule.
- **It knows rules, not our visitors.** Priorities such as the filter panel on mobile need user testing and a team decision.
- Facts about real places (tram stops, walking times) are only approximate and must be checked against PID and a map.
