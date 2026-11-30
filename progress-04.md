# Mňau Fest 2027 – Progress 04 (Seminar 5, review-ready version)

> Team: Zhang Yiwen, Chien Ching-Wen, Liu Yu-jia, Huong Huong Nguyen
> Based on `project-specification.md` (Seminar 2, revised after its feedback), `progress-02.md` and `progress-03.md`. Key scenarios S1–S3 unchanged.

## Contents of this submission

| Path | What it is | How to open |
|---|---|---|
| `web/` | Review-ready website: 162 static HTML pages generated from our data, CSS, JavaScript | Open `web/index.html` in a browser (works from `file://`; no installation, build or server) |
| `project-specification.md` | Festival, target groups, IA, scenarios S1–S3 (for the reviewing team) | Markdown |
| `progress-04.md` | This document | Markdown |
| `presentation-seminar5.html` | Interactive HTML slides (arrow keys; **N** speaker notes, **/** slide list, **F** fullscreen) | Open in a browser, works offline |

## 0. Response to the Seminar 4 feedback

| Feedback (18 Nov 2026) | What we changed | Evidence |
|---|---|---|
| “Home and Programme HTML are identical to the Seminar 3 submission. You need to move from prototype phase to the real web.” | Home rebuilt (sections 1.1), Programme extended (1.2). Both pages are now different files: `index.html` +83 / −62 lines, `programme.html` +10 / −7 lines compared with Seminar 4 (git diff), plus the timetable, which is built by `app.js` | Before/after screenshots in the presentation; `git diff b36af6c HEAD` |
| “The best practices table has no references. Much of the discussion describes practices already present in Seminar 3.” | Section 2 lists **only practices introduced in this iteration**. Each has a source that we opened and read, and the claims we make from it were checked against the text (section 5.2 shows three claims we had to correct) | Section 2, References |
| “Isn't the timetable better for a default view?” | Yes on tablets and desktops: the programme now opens as a **timetable** from 768 px. On phones it opens as a **list**, because four venue columns need about 800 px and would need sideways scrolling (WCAG 1.4.10 allows two-dimensional layouts such as timetables, but S1 and S3 are phone scenarios) | `tools/tests/programme-view.mjs` |
| “The List/Timetable choice is lost when reopening the programme, while filter selections persist in the URL.” | Reproduced first (Seminar 4 version: choose *Timetable*, open *Programme* from the menu → *List* again). Now the view is **in the URL like the filters**, and the last choice is also **remembered** (localStorage). Order: link in the URL > last choice > default | Same test, 6 checks for this (Back, menu, reload, shared link, reset, phone) |

## 1. Current status

All required sections exist and are connected: Home, Programme (+ 64 event pages), Performers (+ 62), Venues + map (+ 4), Adopt a Cat (+ 20 cats, Quiet Garden booking), Info + FAQ, My Programme, Search, Account (simulated), About, 404. Scenarios S1–S3 can be completed on phone and desktop (tested, section 4).

### 1.1 Home (new in this iteration)

| Change | Why |
|---|---|
| **“Plan your visit”**: three cards, one per key scenario – *A morning with children* (→ Saturday + kids, the 3 events of S1), *Meeting a cat to adopt* (→ cats good with kids + OK in a flat, 11 cats, S2), *Here for the music* (→ concerts in the timetable, S3) | The first screen of Seminar 4 only offered “Explore the programme”. A visitor with one of our three main goals now reaches the filtered result with one tap. The cards are labelled by **task**, not by audience (“for parents”), and sit **next to** the normal navigation – see the NN/g warning in section 2 |
| **“What's on each day”**: tabs Fri / Sat / Sun, each with the day's theme, opening hours, number of events, three highlights (with Save) and a link to that day's timetable | Replaces two blocks (“Three days, four venues” and six fixed highlight cards that mixed all days). During the festival the tab of **today** is selected |
| **Now & next → timetable**: the button opens the timetable of that day with a red “now” line at the same moment | Connects the “what's on now” question (S3) with the full overview |
| Tickets table and “leave your cat at home” box merged into **Festival at a glance** (all four prices, gate sale, rules link) | The same facts were on the page twice |

### 1.2 Programme (new in this iteration)

- **Timetable as default** on wider screens and **remembered view** (section 0).
- **Save from the timetable**: each block has a heart button (32 × 32 px), the same function as in the list.
- **Clashes in the timetable**: two overlapping saved events get a striped background and a “Clash” label on both blocks (before: only in the list and in My Programme).
- **“Now” line** in the timetable during the festival (test with `programme.html?view=timetable&now=2027-08-07T12:20`); the timetable opens on today.
- **Time column stays visible** while scrolling the timetable sideways on phones.
- **“Show 3 events ↓”** button on phones (from our Seminar 4 backlog: on a 390 × 844 phone the filter panel filled the whole first screen). The button shows the live number of results and moves focus to them.
- Fixed: the first hour label (14:00) was half hidden under the venue names (Seminar 4 bug, found in a screenshot).

### 1.3 Fixes found by this iteration's validation (section 4)

Header wrapped to two lines at 320–352 px (also in Seminar 4), title links in event cards were 22 px high (WCAG 2.2 asks for 24 px), a `<section>` without a heading on the Quiet Garden page, clipped text and focus ring in short timetable blocks.

### 1.4 AI-generated images (new)

The simple SVG illustrations were replaced by AI-generated images (Google Gemini, Hydrogen model): the **home hero** (plus the 1200 × 630 share image cut from it), **4 venue pictures** (venues list, venue pages, and as a smaller picture on every event page) and **portraits of all 20 cats** (Adopt a Cat list and cat pages). All prompts were written from `data.json` (coat, age, temperament, venue description), so each picture can be checked against the text next to it. Every image has a written `alt`; images are WebP with `srcset`/`sizes` (the phone loads the 800 px version). The originals, the rejected images and a table with the check and decision for each image are in `ai-images/` (see 5.2). **All 62 performers** got AI images too: the 8 cat teams as photos (they are cats), and the 54 people and groups as **illustrations in one style** showing what they do on stage or in the workshop – we decided against photo-realistic portraits of fictional people, which could be mistaken for real persons.

## 2. New best practices in this iteration – with sources

Only practices that are **new since Seminar 4**. “Source says” is a short summary of the part we used; the full list is under References.

| Practice | Source says | How we implemented it | Evidence |
|---|---|---|---|
| Minimum target size 24 × 24 CSS px | WCAG 2.2 SC 2.5.8 (AA): targets at least 24 × 24 px, or enough spacing; inline links in sentences are exempt [1] | Timetable hearts 32 × 32 px. Event title links were 22 px high (found by axe) → now ≥ 24 px. We keep 44 px for header and filter controls (our own Seminar 3 decision) | axe: 0 target-size violations |
| Tabs widget | WAI-ARIA APG Tabs pattern: Tab enters the tab list on the active tab, Left/Right arrows move between tabs (and wrap), Home/End optional; a tab panel whose first content is not focusable gets `tabindex="0"` [2] | Home day tabs: `role="tablist/tab/tabpanel"`, `aria-selected`, only the selected tab is in the Tab order, Left/Right wrap, Home/End, automatic activation; panels get `tabindex="0"` (they start with a heading) | `keyboard.mjs`, `home.mjs` |
| Progressive enhancement | GOV.UK Service Manual: use JavaScript only to enhance HTML and CSS, so the service still works if JavaScript fails [3] | Without JS, the three day panels are shown one after another and the tab buttons are hidden; the tab roles are added by JS only when the tabs work | `home.mjs` (static HTML check) |
| Whole card clickable without wrapping it in a link | Inclusive Components “Cards”: stretch the heading link over the card with a positioned `::after`, so the link text stays short; show focus on the card with `:focus-within` [4] | “Plan your visit” cards: the `<h3>` link is the only link, `::after` covers the card, the card gets the focus ring | `home.mjs` (click near the bottom of a card hits the link) |
| Be careful with audience-based entry points | NN/g “Audience-Based Navigation: 5 Reasons to Avoid It”: users don't know which group they belong to, self-identifying adds a step; prioritise tasks and topics, use audience links only as secondary navigation [5] | The cards name a **task** (“A morning with children”), are an extra shortcut next to the topic navigation (Programme, Adopt a Cat…), and lead straight to results | Section 5.2 |
| Visibility of system status | NN/g usability heuristic #1: keep users informed about what is going on [6] | “Now” line in the timetable; clash labels on the timetable blocks; the jump button shows the live number of results | `programme-view.mjs` |
| Result count always visible when filtering on mobile | NN/g “Mobile Faceted Search with a Tray”: the total number of results should always be visible and results should update as filters are selected [7] | Filters already update immediately (since Seminar 3). New: the live count is also on the “Show N events” button. The article does **not** propose a jump button – that is our own adaptation for a filter panel that is not a tray | `programme-view.mjs` (button visible in the first screen at 390 × 844) |
| Reflow at 320 px; 2-D content may scroll | WCAG 2.2 SC 1.4.10 (AA): content usable at 320 CSS px without two-dimensional scrolling, except content that needs a 2-D layout, e.g. data tables [8] | Sweep from 320 px (section 4). The timetable is the only part that scrolls sideways (inside its own region, page does not scroll); it is not the phone default | `sweep.mjs` |
| Visible focus | WCAG 2.2 SC 2.4.7 (AA) [9] | Keyboard test of every Tab stop on Home; the ring of the timetable hearts was clipped by the block → drawn inside the button | `keyboard.mjs` + screenshot |
| Structured data = visible content | Google Search Central: don't mark up content that is not visible; structured data must be a true representation of the page [10]. Event: required `name`, `startDate`, `location` (+ address); `image` recommended [11] | New check over all 162 pages: every name, start time, venue, price and FAQ question in JSON-LD is looked up in the visible text | `jsonld_visible.py`: 0 problems. Every event page now has `image` = the venue picture, which is also shown on that page (so the mark-up stays “visible content”) |
| Truncating long titles in fixed-height blocks | MDN `line-clamp`: the unprefixed property is not yet Baseline; use `-webkit-line-clamp` with `display: -webkit-box` [12] | Timetable titles get as many lines as the block can hold (30 min = 1, 45 min = 2, ≥ 60 min = 3); full title in the link text, tooltip and list view | `programme-view.mjs`: nothing cut off in any block (all 64 saved, 3 days, desktop + phone) |
| Automated accessibility tools find only part of the problems | Deque: its automated tests found 57.38 % of the issues in first-time audits (vendor data) [13]. Lighthouse scores accessibility as a weighted average of audits, weighted by axe user impact [14] | We use axe-core **and** keyboard tests, screenshots and the planned NVDA/user tests – an axe result of 0 is not called “accessible” | Section 4 |

## 3. Known shortcomings

| # | Shortcoming | Severity (our view) | Plan |
|---|---|---|---|
| 3.1 | All pictures are AI images now (1.4). Some performer and cat pictures were cut from multi-panel grids, so they are 226–361 px Cat portraits were cut from 2 × 2 grids, so they are 320–361 px – sharp in the 271 px card, slightly soft on high-density screens | minor | Performers: team decision (illustrations, not photo-realistic people); cats: regenerate single portraits if time allows |
| 3.2 | Public transport data (tram stops, walking times) are approximate and not yet checked against PID / a map | minor | Check before final submission |
| 3.3 | Account, booking and e-mail are **simulated** in the browser (localStorage); a booking is not sent anywhere; data disappear when browser data are cleared | by design (client-only rule) | Clearly labelled “demo” on the pages |
| 3.4 | Phone timetable needs sideways scrolling (4 venues); long titles are shortened with “…” in 30–45-min blocks | minor | List is the phone default; full titles in tooltip and list |
| 3.5 | Not yet tested with a screen reader (NVDA) or with real users; Lighthouse not run (performance is not meaningful from `file://`) | — | Before the final submission; we hope the cross-review adds the outside view |
| 3.6 | “Now & next” and the “now” line need the festival dates (or `?now=` for testing) | by design | Preview text explains it |

## 4. What we tested and how

All tests ran on the current `web/`. Browser tests: headless Chrome driven by small Node scripts over the Chrome DevTools Protocol (no packages, `tools/tests/`). They can be re-run by anyone with Node and Chrome.

| Check | Method | Result |
|---|---|---|
| HTML validity | **W3C Nu HTML Checker** (validator.w3.org/nu): 16 page types as static HTML **and** 6 JS-rendered states (home tabs, timetable with clashes, list with clash notes, My Programme, search results, Quiet Garden) serialised from the browser | 1 warning (section without heading, Quiet Garden) → fixed; now **0 errors, 0 warnings** on all 22 |
| Accessibility (automated) | **axe-core 4.10** with WCAG 2.0/2.1/2.2 A+AA and best-practice rules, 17 page states × desktop + phone + open phone menu = 35 runs, with a saved clash so clash states are included | First run 9 groups: **target-size** (title links 22 px) → fixed; **color-contrast** on clash notes → **false positive** (axe measured during the 0.3 s fade-in; after the animation the contrast is #881337 on #ffe4e6, far above 4.5 : 1) → test now waits for animations. Now **0 violations** |
| Keyboard | Real key presses (CDP `Input.dispatchKeyEvent`): skip link on 16 pages, every Tab stop on Home, tabs with arrows/Home/End, Save in the timetable with Enter, jump link, menu + Escape | **13 / 13**. Skip link is first on 15 / 16 (search puts focus in the field on purpose). Screenshot showed a clipped focus ring → fixed |
| Responsive | 17 page states × every width 320–1440 px in 8 px steps = **2 397 checks**: page scrolls sideways, elements outside the viewport (except inside scroll regions), header height | Header **wrapped at 320–352 px** (also in Seminar 4 – our Seminar 4 check used a too loose threshold, see 5.2) → fixed; now **0 problems**, header 65 px at all widths |
| Programme functions | `programme-view.mjs`: default view, view memory (menu, Back, reload, shared link, reset, phone), S1 (Sat + kids = 3), save/clash/unsave in the timetable, 14:00 label, now line, target size, jump link in first screen, nothing cut off in any timetable block (all 64 saved, 3 days, 2 widths) | **27 / 27**, 0 JS errors |
| Home functions | `home.mjs`: section order, tabs (selection, roving tabindex, wrap, today), Save in a panel, the 3 paths lead to the S1/S2/S3 results (3 events / 11 cats / concerts), whole card clickable, Now & next → timetable with the same moment, static HTML without JS | **17 / 17** |
| Structured data | `jsonld_visible.py`: all JSON-LD on 162 pages vs. visible text; Google Event required fields | **0 problems**; all 64 event pages have the recommended `image` |
| Links, headings, ids, labels, `alt`, titles, descriptions | `tools/check_site.py` on 162 pages | 0 problems |
| Data consistency | `tools/build_data.py` validator | passes (3 days, 4 venues, 62 performers, 64 events) |
| Before/after | The Seminar 4 version (git commit `b36af6c`) run with the same scripts | e.g. view lost on reopening (bug reproduced), header wrap at 320 px present in S4 |

**For the reviewing team – quick start:** open `web/index.html`. S1: Home → *A morning with children* → save *Puppet Theatre* and *Mňaukestr* → clash → My Programme. S2: *Meeting a cat to adopt* → Zuzka → book Saturday 14:30. S3: Programme → Friday → Whisker Stage → The Velvet Paws. Festival-time features: add `?now=2027-08-06T18:00` to Home or Programme.

## 5. Use of AI and verification of AI outputs

### 5.1 Process

The same loop as in Seminar 4 (prompt from a need → look at the result → break it → think like a visitor), with one new step this time: **outside checks**. Tools that are not AI (W3C validator, axe-core, real key presses, the published sources themselves) check what the AI (Claude Code) wrote – including the AI's own test scripts.

### 5.2 This iteration: what AI did, how we verified it, our decision

| What | How we verified it | Decision |
|---|---|---|
| Fix for “view lost on reopening” | Reproduced the bug in the Seminar 4 version first (`git` commit), then the same script on the new version | **Accepted** |
| Phone default = list (AI proposal for the teacher's question) | Measured: 4 columns need ~800 px (`min-width` of the grid); S1/S3 are phone scenarios | **Accepted**, justified in section 0 |
| Home “Plan your visit” cards (one per scenario) | Checked the design against NN/g [5], which warns against audience-based navigation (users must self-identify). Our cards already name a task and do not replace the topic navigation | **Accepted**; we wrote down why it fits the NN/g advice (section 2) instead of assuming it |
| Timetable heart + clash label | Tests passed, but a **screenshot** showed the focus ring and 30-min titles cut off | **Modified** twice: first fix (one-line titles) still failed on phones → general line clamp; added a test that checks every block |
| “Show N events” button | The AI's own longer intro text pushed the button to 856 px – below the 844 px phone screen; the test caught it | **Modified**: shorter intro, button on the result line |
| axe findings | Opened each finding | target-size **accepted** (fixed); contrast **rejected** as false positive (animation) – test changed to wait |
| AI's keyboard test | 2 failures were in the test (focus ring is on the card, not the link; programmatic focus) | **Test fixed**, not the site |
| Width sweep | Found a header wrap at 320–352 px that **our Seminar 4 report said did not exist** (threshold 90 px too loose; header 81 px) | **Accepted**; corrects our own Seminar 4 claim |
| Structured-data check (validator.schema.org has no public API → AI wrote its own) | First version reported 402 problems – compound names like “Whisker Stage, Letná Park” vs. visible “Whisker Stage” + “Letná Park”, and festival *references* treated as events | **Modified** the rule; 0 real problems |
| AI images (36 prompts from `data.json`, generated by the team with **Google Gemini (Hydrogen model)**, checked by us one by one; table in `ai-images/README.md`) | Each picture compared with the data and our rules, zoomed in for details, duplicates found by comparing pixel hashes | **Accepted** 20 generated images (hero, 4 venues, 5 cat grids = 20 portraits, 10 performer grids = 62 performers). **Rejected** 2: Purr Pavilion showed **visitors with dogs** (our rules: no dogs except assistance dogs) → regenerated with “no dogs, no animals”; the share image repeated the **mirrored Prague** of the hero. **Modified** 5: hero mirrored (seen from Letná the Castle is on the right, the AI put it on the left), pseudo-text “SOOS” and the word “shelter” on signs painted over, a script logo imitating a real amplifier brand covered, misspelled captions that Gemini added to two grids (“Veterinariran”, “Textitie artist”) cropped off, the word “shelter” painted over a second time, a detached tail-like shape and a black blob cropped out of two cat portraits. Bára is a *dilute* calico → alt text says so |
| 18 sources suggested by AI for section 2 | Every link opened (18 × HTTP 200); then the claim we wanted to use was compared with the page text | **3 claims corrected**: Lighthouse docs do not literally say “uses axe-core” (only axe impact weighting); APG does not use the term “roving tabindex” and the panel `tabindex` rule is conditional; NN/g mobile filters article does **not** recommend a “show results” button (ours is our own adaptation). Kept: 14 sources |
| Picking highlights and texts on Home | Numbers are computed from `data.json`, not typed (“3 kids' events”, “11 cats”, “14 concerts”). The AI removed a genre list (“swing, jazz, folk”) as “not in the data” **without checking** – the performers' tags do contain jazz, folk, indie rock and electro swing | **Modified**: genre text restored from the real tags. Lesson: an AI correction also needs checking |

### 5.3 Limitations of AI we identified

- **AI tests pass while the page is still wrong**: three problems (clipped focus ring, cut-off titles, half-hidden 14:00) were seen only in screenshots. We now look at screenshots for every visual change and turn each finding into a test.
- **AI-written checks can be too loose or too strict**: the Seminar 4 header threshold hid a real bug; the first JSON-LD check showed 402 false problems. A check is only trusted after we have seen it fail for the right reason.
- **Sources: links can be real while the claim is not in them.** Opening the link is not enough; the sentence has to be found on the page.
- **Tool findings are not always bugs** (axe contrast during an animation).
- **Automated checks cover only part of accessibility** (Deque: ~57 % of issues [13]); screen-reader and user tests are still needed (3.5).
- **Image generators repeat their mistakes and do not know our rules**: the mirrored Prague came back in the next image, dogs appeared at a festival that does not admit them, signs got fake letters, cats got extra body parts. Age (“14 years”) is hardly visible in a generated cat. Every image needs a look at full size.

## References

1. W3C. *Understanding SC 2.5.8 Target Size (Minimum)*, WCAG 2.2. https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
2. W3C WAI. *Tabs Pattern*, ARIA Authoring Practices Guide. https://www.w3.org/WAI/ARIA/apg/patterns/tabs/
3. GOV.UK Service Manual. *Building a robust frontend using progressive enhancement*. https://www.gov.uk/service-manual/technology/using-progressive-enhancement
4. Pickering, H. (2018). *Cards*. Inclusive Components. https://inclusive-components.design/cards/
5. Sherwin, K. (2015). *Audience-Based Navigation: 5 Reasons to Avoid It*. Nielsen Norman Group. https://www.nngroup.com/articles/audience-based-navigation/
6. Harley, A. (2018). *Visibility of System Status (Usability Heuristic #1)*. Nielsen Norman Group. https://www.nngroup.com/articles/visibility-system-status/
7. Whitenton, K. (2015). *Mobile Faceted Search with a Tray: New and Improved Design Pattern*. Nielsen Norman Group. https://www.nngroup.com/articles/mobile-faceted-search/
8. W3C. *Understanding SC 1.4.10 Reflow*, WCAG 2.2. https://www.w3.org/WAI/WCAG22/Understanding/reflow.html
9. W3C. *Understanding SC 2.4.7 Focus Visible*, WCAG 2.2. https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html
10. Google Search Central. *General structured data guidelines*. https://developers.google.com/search/docs/appearance/structured-data/sd-policies
11. Google Search Central. *Event (Event, EventSeries) structured data*. https://developers.google.com/search/docs/appearance/structured-data/event
12. MDN Web Docs. *line-clamp*. https://developer.mozilla.org/en-US/docs/Web/CSS/line-clamp
13. Deque Systems. *The Automated Accessibility Coverage Report*. https://www.deque.com/automated-accessibility-testing-coverage/
14. Chrome for Developers. *Lighthouse accessibility scoring*. https://developer.chrome.com/docs/lighthouse/accessibility/scoring

Tools: W3C Nu HTML Checker (https://validator.w3.org/nu/), axe-core 4.10.2 (https://github.com/dequelabs/axe-core). All sources accessed 30 November 2026.
