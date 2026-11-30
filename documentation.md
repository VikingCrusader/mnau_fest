# Mňau Fest 2027 – Project Documentation

> Fictional cat festival · Letná Park, Prague · 6–8 August 2027
> Team: Zhang Yiwen, Chien Ching-Wen, Liu Yu-jia, Huong Huong Nguyen· Seminar group: _[…]_

> **Note for the team:** sections marked **TODO** depend on events that have not happened yet (cross-review, consultations) or on your own experience (team collaboration, critical assessment of AI). Do not submit them as they are; the course explicitly requires specific, factual content.

## Contents of the submission

| Path | Content |
|---|---|
| `project-specification.md` | Deliverable 1: identity, purpose, target groups, information architecture, scenarios, data model |
| `data.json`, `data.xml` | Data foundation (same content in two formats): 1 festival, 4 venues, 62 performers, 64 programme items, 3 shelters, 20 cats |
| `prototype/index.html` | Low-fidelity mobile-first wireframes of scenarios S1–S3 + desktop layout (open in a browser) |
| `web/` | Final website – open `web/index.html` in a browser; no installation, build or server needed |
| `review/received-review.md` | Cross-review we received from another team |

How to run: open `web/index.html` directly in a browser (works from `file://`), or serve the folder with any static web server.

## 1. Project Development and Changes

### 1.1 Interim versions

| Version | Seminar | What was delivered | Main decisions |
|---|---|---|---|
| Specification + data | 2 | `project-specification.md`, `data.json/xml` | Fictional cat festival in Letná Park; visitors' own cats not admitted (welfare); 4 venues incl. reservation-only Quiet Garden; 3 key scenarios (S1 family, S2 adopter, S3 music fan) |
| Prototype | 3 | `prototype/index.html`, `progress-02.md` | Mobile-first; 5 main navigation items + Search and My Programme always visible; no user accounts – personal data stored in the browser |
| First implementation | 4 | `web/` (162 pages, 7 functions), `progress-03.md`, `presentation-seminar4.html` | Full test round (2 256 width checks, 15 flow tests, contrast); clash note stays on programme cards; micro-animations with `prefers-reduced-motion`; map labels fixed; mobile filter panel put on the backlog |
| Review-ready version | 5 | complete `web/`, `progress-04.md`, `presentation-seminar5.html` | Answered the Seminar 4 feedback: timetable is the default view from 768 px and the List/Timetable choice is kept (URL + remembered); Home rebuilt (task shortcuts for S1–S3, day tabs, Now & next → timetable); save, clash and “now” line in the timetable; “Show N events” on phones. Outside validation: W3C Nu (0 errors), axe-core (0 violations, 1 false positive rejected), 2 397 width checks, keyboard tests, JSON-LD vs. visible content |
| Final version | after 6 | `web/`, `documentation.md` | Cross-review changes (see 1.3) |

### 1.2 Changes compared with the specification (Seminar 2)

The final website follows the specification; the changes below are small and justified (well under the ~15 % limit).

| Change | Reason | What led to it |
|---|---|---|
| Venue detail URLs use readable slugs (`venues/quiet-garden.html`) instead of IDs (`/venues/{id}`) | Readable URLs are better for users and for search engines | Implementation; the spec left final URLs open |
| Added a **timetable view** (one column per venue) next to the list view | With 4 parallel venues, the list alone made overlaps hard to see | _TODO: e.g. prototype walkthrough of S1 in Seminar 3_ |
| Added **calendar export (.ics)** to event detail and My Programme | Visitors want the plan in their own calendar app | _TODO: e.g. feedback in seminar / own testing_ |
| Added `entity` (person/group) to performers and `slug` to venues in the data | Needed for correct schema.org types (Person / MusicGroup / PerformingGroup) and URLs | Implementation of structured data |
| Images: first SVG illustrations (Seminars 3–4), then **AI-generated images** for the hero, the 4 venues, the 20 cats and 16 performers (Seminar 5); 46 performers keep SVG cat avatars | SVGs were quick placeholders; the teacher's Seminar 4 feedback asked to move “from prototype to the real web”. No photo-realistic portraits of fictional people | Teacher feedback on Seminar 4; course rule: images AI-generated or free. Checks and decisions per image: `ai-images/README.md` |
| Added an optional **simulated sign-up / log-in** (`account.html`, account icon in the header) to the IA and to scenarios S1/S2 | The IA had no login step; the account keeps My Programme under the user's name. It stays optional so guests are not blocked; it is simulated (localStorage) because the site must be client-only | Teacher feedback on the Seminar 2 deliverable |
| **Quiet Garden reservations became entries of the personal plan**: booking adds a reserved-slot card to the My Programme day timeline (clash check, .ics, cancel); reservations store `venueId` | The spec had no booking → My Programme relationship although S2 expected the booking to be visible there | Teacher feedback on the Seminar 2 deliverable; a team member noticed the step was missing in the S2 wireframe |
| **Timetable is the default programme view** on screens ≥ 768 px; the chosen view is kept in the URL and remembered | Overlaps between 4 parallel venues are easier to see; reopening the programme lost the choice | Teacher feedback on Seminar 4 |
| **Home: “Plan your visit”** shortcuts (one per key scenario) and **day tabs** instead of fixed highlights; tickets/welfare merged into “at a glance” | Visitors with one of the three main goals reach the result in one tap; duplicated facts removed. IA unchanged (no new section) | Teacher feedback on Seminar 4 (“move from prototype to the real web”) |
| _TODO: further changes_ | | |

### 1.3 Changes after Seminar 6 (cross-review)

_TODO – fill in after receiving the review. For each implemented change: what changed, why, and which finding (see section 2) caused it._

## 2. Cross-Review

Feedback received from team _[…]_ (full text in `review/received-review.md`).

| Comment | Severity | Decision | Implemented change / justification for rejection |
|---|---|---|---|
| _TODO_ | _critical / major / minor_ | _accepted / partially / rejected_ | _…_ |
| | | | |

## 3. Work Process

### 3.1 Phases

1. **Analysis (Seminar 1–2)** – course requirements, choice of theme, target groups, information architecture, scenarios, data model.
2. **Data foundation** – data written as Python structures in `tools/build_data.py`, exported to `data.json` and `data.xml` and validated automatically (see 3.4).
3. **Prototype (Seminar 3)** – HTML wireframes for scenarios S1–S3 on mobile and the desktop layout.
4. **Implementation (Seminar 4–5)** – static pages generated from the data, CSS (mobile-first), JavaScript for interactive functions.
5. **Testing** – automatic checks, browser walkthroughs of the key scenarios, mobile-width checks (see 3.5).
6. **Cross-review and final changes (Seminar 5–6+)** – _TODO_.

### 3.2 Tools

| Tool | Used for |
|---|---|
| Claude Code (Anthropic) | Concept, specification draft, data, code generation, testing in the browser (see section 4) |
| Python 3 (standard library + Pillow for the share image) | Data generation/validation, generating the static pages, static site checks – **development only**, not needed to run the website |
| Node.js | Only `node --check` for JavaScript syntax – development only |
| Google Chrome + DevTools | Scenario walkthroughs, mobile-width tests, console errors |
| _TODO: W3C Validator, Lighthouse, WAVE, Rich Results Test, …_ | _results – see 3.5_ |
| _TODO: team communication / versioning tools_ | |

### 3.3 Key design and technical decisions

**Information architecture and navigation**
- 5 main navigation items (Programme, Performers, Venues, Adopt a Cat, Info); Search and My Programme are utilities always visible in the header (the My Programme icon shows the number of saved items).
- Breadcrumbs on all pages below the home page; every entity links to related entities (event ↔ performers ↔ venue; cat ↔ shelter ↔ booking ↔ adoption events).
- The filter state is stored in the URL (e.g. `programme.html?day=sat&audience=kids`), so filtered views can be bookmarked and shared, and the home page day cards link to filtered programme views.

**Technical architecture (purely client-side)**
- Every page is a **real, static HTML file** with all content (162 pages: one per event, performer, venue and cat). Content is therefore visible without JavaScript, for search engines and AI crawlers, and the website meets the "no build process, no server" rule.
- The pages are generated by `tools/build_site.py` from the data foundation, so the website content is always consistent with `data.json`. The generated output is plain HTML; the website does not need the script to run.
- JavaScript reads `web/js/data.js` – the same data as `data.json` wrapped in a `<script>` – because `fetch()` of a local JSON file is blocked when the site is opened from `file://`.
- **Progressive enhancement:** without JavaScript the full programme, performers, cats and info are still readable; only interactive controls (filters, Save, booking, search) are hidden (`.no-js .js-only`).
- **Optional simulated account, no backend:** My Programme (saved events + Quiet Garden reservations) works for guests; an optional account (`account.html`) keeps the plan under the user's name – sign-up/log-in merges the guest plan into the account, log-out leaves it there. Everything is stored in `localStorage`; passwords are only length-checked and never stored, and the booking email is validated but not stored, as the site is a demo. If `localStorage` is unavailable (private mode), the state is kept in memory for the current page.
- **No external fonts or libraries:** system fonts and no third-party requests, which means fast loading, works offline, and no GDPR problem with fonts loaded from Google servers.

**Interactive functions** (each linked to a user need – see the table at the end of `prototype/index.html`)
1. Programme filters (day, venue, type, audience) with live result count + list / timetable view.
2. My Programme: one timeline per day with saved events **and reserved Quiet Garden slots**, clash detection between any two items (toast after saving + red note), calendar export (.ics), print, clear with two-step confirmation (no blocking `confirm()` dialog).
3. Adopt a Cat filters (children, other cats, flat, age, sex, shelter).
4. Quiet Garden booking: slots generated from the venue's `reservation` data, live capacity (other visitors' bookings are simulated deterministically), accessible validation (error summary + messages at fields), confirmation, cancel.
5. Site search across performers, events, cats and visitor information; diacritics-insensitive ("mnau" finds "Mňau"), results grouped by type with highlighted matches; the results page works with `search.html?q=…`.
6. "Now & next" on the home page – what is on at every venue at the current Prague time; outside the festival it shows a preview of Friday 18:00 (testable with `index.html?now=2027-08-07T14:00`).
7. Simulated account: sign up, log in, log out; account icon with signed-in state in the header; guest plan merged at log-in; booking form pre-filled for signed-in users.

**Visual design**
- Warm "cat" palette (ginger orange `#c2410c` as primary colour, cream background), each venue has its own colour used consistently on cards, map, timetable and venue pages.
- Illustrations: SVG cat portraits generated from the data (coat colour of each cat; a type accessory for performers – headphones for music, glasses for speakers, etc.).

### 3.4 Data foundation and consistency

`tools/build_data.py` validates the data on every build:
- unique IDs; every `venueId`, `performerIds[]` and `shelterId` exists;
- every performer has at least one programme item;
- no overlapping items at the same venue, no performer in two places at once;
- every item lies within the opening hours of its day;
- minimum scope: 3 days, ≥ 2 venues, ≥ 60 performers, ≥ 60 programme items (actual: 3 / 4 / 62 / 64).

To change data: edit `tools/build_data.py`, then run `python tools/build_site.py`. This regenerates `data.json`, `data.xml` and all pages; `web/css/style.css` and `web/js/app.js` are hand-written and never overwritten.

### 3.5 Testing and checks

| Check | How | Result |
|---|---|---|
| Data consistency | `build_data.py` validation (see 3.4) | passes |
| Broken links, missing anchors, duplicate ids, `for`/`aria-*` references, `alt` on images, one `h1` per page, heading levels, `<title>` + description on every page, JSON-LD syntax | `python tools/check_site.py` on all 162 pages (the checker itself was tested on a page with planted errors) | 0 problems |
| JavaScript syntax | `node --check web/js/app.js` | passes |
| S1 in browser | `programme.html?day=sat&audience=kids` → 3 events; saving the puppet theatre + sing-along concert shows a clash toast; My Programme shows 2 clash notes | as expected |
| S2 in browser | Adopt filters children + flat → 11 cats incl. Zuzka; booking with an empty form → error summary with 3 errors, focus moves to it; Sat 14:30 for 2 visitors → confirmation, booking listed in My Programme | as expected |
| S3 / search | Now & next preview; search "senior" → 1 performer, 1 event, 3 cats; "bring my cat" → Rules & cat welfare | as expected |
| Responsiveness | All main page types loaded at 360 px width: no horizontal overflow, menu collapses and opens/closes (Esc); header fits on one line at 375 px | passes (header wrapping at very narrow widths was found and fixed) |
| Console errors | Chrome console on tested pages | none |
| _TODO: W3C HTML validator_ | https://validator.w3.org/ | |
| _TODO: Lighthouse (performance, accessibility, SEO)_ | Chrome DevTools | |
| _TODO: WAVE / axe accessibility check, keyboard-only walkthrough, screen reader (NVDA)_ | | |
| _TODO: Google Rich Results Test / Schema.org validator_ | https://validator.schema.org/ | |

### 3.6 Current trends and best practices and how we implemented them

**UX and accessibility**
- *Mobile-first* CSS (base styles for phones, `min-width` media queries), fluid typography with `clamp()`, layouts with `auto-fit/minmax` grids that adapt to any width instead of fixed device breakpoints.
- Touch targets ≥ 44 px, visible focus (`:focus-visible`), skip link, `prefers-reduced-motion`, `aria-current` in navigation and breadcrumbs, `aria-live` for result counts and toast messages, focus management after booking and in error summaries.
- Accessible forms: every control has a `<label>`/`<legend>`, errors are listed in a summary with links to the fields and shown next to fields with `aria-invalid` / `aria-describedby`.
- No dark patterns: no forced accounts, clear "Clear all" two-step confirmation, honest demo notice at the booking form.
- Colour contrast: text colours were checked against WCAG AA (e.g. primary `#c2410c` on the cream background ≈ 4.9 : 1, white on primary ≈ 5.2 : 1). _TODO: confirm with a contrast tool._

**SEO and optimisation for AI search and agents (AEO / GEO)**

What we found (_TODO: add your sources, e.g. Google Search Central documentation on structured data and events, schema.org, the llms.txt proposal, articles on GEO_):
- Search engines and AI answer engines need content in the HTML itself (not rendered only by JavaScript), clear headings and short factual answers.
- Structured data (schema.org JSON-LD) helps machines understand events, places and people, but it must match what is visible on the page.
- AI crawlers are controlled through `robots.txt`; the proposed `/llms.txt` file gives language models a short Markdown summary with links.
- Machine-readable open data helps AI agents (e.g. an agent planning a visit).

How we implemented it:
- Every entity has its own static, indexable page with a unique, specific `<title>` (e.g. "Ginger & Tuna – Fri 6 Aug, 18:30, Whisker Stage | Mňau Fest 2027") and `meta description`, canonical URL, Open Graph and Twitter Card metadata and a share image.
- JSON-LD: `Festival` with `Offer`s for every ticket type, `WebSite` with `SearchAction` and `Organization` (home); `MusicEvent` / `EducationEvent` / `ChildrensEvent` / `ScreeningEvent` with `performer`, `location` and `superEvent` (event pages); `Person` / `MusicGroup` / `PerformingGroup` with `performerIn` (performer pages); `Place` with `GeoCoordinates` (venue pages; coordinates are shown on the page); `FAQPage` (info page – same questions as the visible FAQ); `BreadcrumbList` on all subpages.
- "Answer-first" content: the home page starts with "Festival at a glance" (What / When / Where / Tickets / Cats); the info page has a visible FAQ.
- `sitemap.xml` (all indexable pages), `robots.txt` explicitly allowing search and AI crawlers (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended) and excluding the personal My Programme page; `llms.txt` with key facts and links; `data/festival.json` with the complete open data.
- Semantic HTML: `header`, `nav` (main, breadcrumbs, footer, table of contents), `main`, `section`, `article` (events, performers, cats, venues), `aside` (related content), `footer`, `time datetime`, `address`, lists, tables only for ticket prices and opening hours, `figure/figcaption` for the map, `details/summary` for FAQ.
- `SITE` URL in the generator is a placeholder (`https://mnaufest.example`) – canonical URLs, sitemap and JSON-LD must be regenerated with the real domain when deployed.

### 3.7 Team collaboration

_TODO: who did what, how you divided tasks, how you communicated and merged work, what worked and what did not._

## 4. Use of AI

### 4.1 Tools

- **Claude Code** (Anthropic, model Claude Opus 5.5) in the terminal: reading the course requirements, proposing the theme, writing the specification draft, data and code, running checks and testing the website in Chrome.
- Image generator: **Google Gemini (Hydrogen model)** – hero, venue pictures, cat portraits and 16 performer pictures; prompts generated from `data.json` (`tools/images/make_prompts.py`), every result checked by us (`ai-images/README.md`).
- _TODO: other tools (ChatGPT, Copilot, …) if used._

### 4.2 What AI was used for – representative prompts

| Prompt (translated from Chinese) | What AI produced | Our verification and decision |
|---|---|---|
| "Read the text and analyse the requirements of this course project." | Structured summary of deliverables, hard requirements and risks (e.g. 15 % change limit) | Compared with the original assignment in Moodle – **accepted** |
| "Help me think of a theme." | Music + light festival "Lumen Drift" and two alternatives | **Rejected** – we wanted our own theme |
| "I want a pet festival (e.g. cats), city and place Prague Letná Park." | Cat festival concept; AI pointed out that cats are stressed by crowds and proposed "no own cats" + reservation-only Quiet Garden | **Accepted** – became the core of the concept |
| (choice of name) | Names "Purrague" and "Mňau Fest" | **We chose "Mňau Fest"** |
| (specification + data) | `project-specification.md`, generator with automatic validation | AI checked its own scenario S5 against the data and corrected it (the original example cat did not match the search term). We checked the specification against the Seminar 2 requirements and the data manually – **accepted** |
| "Generate the complete project according to the final requirements." | Website, prototype, this documentation skeleton, check scripts | _TODO: what you reviewed, changed or rejected_ |

### 4.3 How we checked the outputs

- Automatic checks that do not depend on trusting the AI: data validator, link/heading/id/label checker (verified on a page with planted errors), JavaScript syntax check.
- Scenario walkthroughs in a real browser with measured results (section 3.5).
- Seminar 2 (manual checks by the team): AI requirement summary compared with the Moodle assignment; cat-welfare concept checked against external sources on cat stress; specification checked against the course requirements; invented names checked against real bands/people, times and Letná venue descriptions checked – no problems found.
- _TODO (later phases): public transport details against PID; texts proofread; W3C / Lighthouse / WAVE results._

### 4.4 AI suggestions we modified or rejected

- The first theme proposal (music + light festival) was rejected in favour of our own cat-festival idea.
- The name "Purrague" was rejected; we chose "Mňau Fest".
- During testing, the header wrapped onto two lines on narrow phones; the layout was corrected (smaller logo, shorter header).
- _TODO: your own modifications._

### 4.5 Limitations and errors found

- AI-generated facts about real places (tram stops, walking times, park layout) are approximations and had to be verified; venue positions on the map are schematic.
- AI cannot run a cross-review or user tests for us – those parts are based on real feedback.
- _TODO: further errors you found._

### 4.6 Our critical assessment of the benefits of AI

_TODO: your own opinion – where AI saved time, where it was wrong or generic, what you learned._
