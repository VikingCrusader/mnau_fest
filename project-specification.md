# Mňau Fest 2027 – Project Specification

> Fictional festival · Web Design course project · Deliverable 1 (Seminar 2)
> Team: Zhang Yiwen, Chien Ching-Wen, Liu Yu-jia, Huong Huong Nguyen
>
> **Revision after Seminar 2 feedback (Seminar 3):** (1) a simulated, optional sign-up / log-in was added to the information architecture and to scenarios S1 and S2; (2) the personal plan (My Programme) now explicitly contains Quiet Garden reservations, and booking creates a reserved-slot entry in it. Changed parts are marked *(rev.)*. All other content is unchanged.

## 1. Festival Identity

| Attribute                | Value                                                                                                                                                                                                        |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Name**                 | Mňau Fest ("mňau" = Czech for "meow")                                                                                                                                                                        |
| **Edition / year**       | 2nd edition, 2027                                                                                                                                                                                            |
| **Location**             | Letná Park (Letenské sady), Praha 7, Prague, Czech Republic                                                                                                                                                  |
| **Date range**           | Friday 6 – Sunday 8 August 2027 (Fri 14:00–23:00, Sat 10:00–23:00, Sun 10:00–20:00)                                                                                                                          |
| **Type / character**     | Outdoor, multi-genre, family-friendly festival dedicated to cats and cat lovers; non-profit, in partnership with cat shelters                                                                                |
| **Main genres / themes** | Cat care & behaviour talks · adoption & rescue · live music (indie, folk, jazz, swing, ambient) · cat agility & breed shows · workshops (illustration, crafts, photography) · children's theatre · cat films |

**Concept.** Mňau Fest is a festival _for people who love cats_, not a place to bring your cat. Cats are easily stressed by crowds and noise, so the only cats on site are registered performing cats (in short, supervised shows) and shelter cats in the reservation-only **Quiet Garden**. The last day, 8 August, is International Cat Day. Cat welfare is part of the festival's identity and is reflected on the website (rules, Quiet Garden booking, a panel on the ethics of cat shows).

**Scope of the data foundation (`data.json` / `data.xml`):** 3 days · 4 venues · 62 performers · 64 programme items · 3 partner shelters · 20 cats for adoption.

## 2. Purpose of the Website

**What the website is for.** It is the festival's main information channel. Visitors use it to discover the programme, plan their visit and, for some of them, start adopting a cat. It is used before the festival (planning, tickets) and on a phone during the festival (what's on now, where is it).

**Main objectives**

1. Help visitors find relevant programme items quickly, despite 4 venues running in parallel.
2. Let visitors build and keep a personal programme – as a guest, or with an optional (simulated) account that keeps the plan under their name. *(rev.)*
3. Give practical information (tickets, getting there, rules, accessibility) clearly enough that visitors don't need to email the organisers.
4. Connect potential adopters with shelter cats and manage the Quiet Garden capacity through timed reservations.
5. Communicate the festival's cat-welfare rules, especially that visitors' own cats are not admitted.

**Key user actions**

- Browse and **filter the programme** by day, venue, category and audience (e.g., "kids").
- **Save programme items to My Programme** and get a warning when two items in the plan overlap.
- **Sign up / log in (optional, simulated)** to keep My Programme under one's name and get it back after logging in again. *(rev.)*
- **Search** performers, programme items and cats.
- View **performer details** and their programme items.
- Browse **cats for adoption**, filter by temperament / suitability, and **reserve a Quiet Garden time slot**, which then appears in My Programme. *(rev.)*
- Find **practical information**: tickets, opening hours, transport, accessibility, rules, FAQ.

## 3. Target Groups

| Group                                                                                             | Needs                                                                           | Expectations                                                        | Information / functions needed                                                                                                                                                |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1. Cat owners and enthusiasts** (20–45, often own 1–2 cats, come for talks and music)           | Expert advice; good concerts; not missing the talks they care about             | Detailed, well-organised programme; information about the speakers  | Programme filters (category: talk / concert), performer detail pages, My Programme with clash warnings, search                                                                |
| **2. Families with children** (parents 30–45, children 3–12)                                      | Activities suitable for children at times that fit their day; practical comfort | Quick answer to "what can we do with the kids on Saturday morning?" | Audience filter "kids", programme by day, Yarn Tent overview, family ticket, toilets / food / buggy access, rules about cats                                                  |
| **3. Potential adopters** (all ages, considering adopting a cat)                                  | Find a cat that fits their home and lifestyle; understand the adoption process  | Honest cat profiles; simple booking for meeting cats                | Cat list with filters (good with kids / other cats, apartment-suitable, age), cat detail, Quiet Garden slot reservation, shelter information, adoption talks in the programme |
| **4. International visitors / tourists in Prague** (English-speaking, often visiting for one day) | Understand whether the festival is worth visiting and how to get there          | Content in English; language of each event clearly marked           | Language labels on programme items, getting-there information, day ticket, opening hours, map of venues in Letná Park                                                         |

## 4. Information Architecture

### 4.1 Sitemap

```
Home  /
├── Programme  /programme
│   └── Programme item detail  /programme/{id}        (also shown in context as an expandable panel)
├── My Programme  /my-programme                       (utility; personal plan = saved programme items + Quiet Garden reservations) (rev.)
├── Account  /account                                 (utility; log in / create account / log out – simulated, optional) (rev.)
├── Performers  /performers
│   └── Performer detail  /performers/{slug}
├── Venues  /venues
│   └── Venue detail  /venues/{slug}                    (Whisker Stage, Purr Pavilion, Yarn Tent, Quiet Garden)
├── Adopt a Cat  /adopt
│   ├── Cat detail  /adopt/{slug}
│   └── Quiet Garden booking  /adopt/quiet-garden
├── Practical Info  /info
│   ├── Tickets               (section anchor #tickets)
│   ├── Getting there & map   (#getting-there)
│   ├── Opening hours         (#hours)
│   ├── Rules & cat welfare   (#rules)
│   ├── Accessibility         (#accessibility)
│   └── FAQ                   (#faq)
├── Search results  /search?q=…
└── About the festival  /about                        (footer: story, welfare charter, partners, contact, press)
```

_Final URLs and file names will be decided at implementation (no build process or server is allowed, so detail pages will be either pre-made HTML files or one template page reading a query parameter)._

### 4.2 Main navigation

- **Mobile (default):** header with logo (→ Home), search icon, account icon (shows the signed-in state), My Programme icon with the number of items in the plan, and a menu button opening the main navigation. *(rev.)*
- **Desktop:** the same header with the main navigation visible as a horizontal bar.
- **Main navigation items (5):** Programme · Performers · Venues · Adopt a Cat · Info
- **Utility:** Search · Account (log in / sign up) · My Programme · language note (EN) *(rev.)*
- **Footer:** About, contact, press, partners (shelters), social links, rules link.
- **Breadcrumbs** on all pages below the first level, e.g. `Home › Performers › The Velvet Paws`, `Home › Adopt a Cat › Mourek`.

### 4.3 Relationships between sections

The data entities link the sections together, so a user can move from any entity to the related ones:

```
Programme item ──(performed by 1..n)──► Performer
Programme item ──(takes place at 1)───► Venue
Cat ─────────────(cared for by 1)─────► Shelter
Quiet Garden (venue) ◄──(booking)─────── Adopt a Cat

Personal plan (rev.):
Account (optional, 0..1) ──(owns 1)──► Personal plan = My Programme
Personal plan ──(contains 0..n)──► saved Programme item
Personal plan ──(contains 0..n)──► Quiet Garden reservation ──► Venue (Quiet Garden), day, 30-min slot, (0..1) Cat
```

**Personal plan model (client-side, not part of `data.json`)** *(rev.)*

| Object | Fields | Created / changed by |
| --- | --- | --- |
| Guest plan | `saved[]` (programme item IDs), `reservations[]` | Save button; Quiet Garden booking; Cancel / Remove; Clear all |
| Reservation | `id`, `venueId` (= Quiet Garden), `day`, `start`, `end` (30-minute slot), `size` (number of visitors, 1–4), `catId` (optional) | Quiet Garden booking form → entry added to My Programme; Cancel in My Programme or on the booking page removes it and frees the place |
| Account (simulated) | `name`, `email`, `plan` (`saved[]`, `reservations[]`) | Sign up; log in merges the guest plan into the account plan; log out leaves the plan in the account and shows an empty guest plan |

In the client-only prototype/website all of this is kept in the browser (localStorage); there is no backend and passwords are not stored. My Programme shows saved items and reservations in **one timeline per day**, with clash warnings between any two items and one calendar export (.ics).

| From             | Links to                                                                                         |
| ---------------- | ------------------------------------------------------------------------------------------------ |
| Programme item   | its performer(s), its venue, "add to My Programme"                                               |
| Performer detail | all their programme items (with day, time, venue)                                                |
| Venue detail     | the venue's programme by day; location on the park map; practical info (accessibility)           |
| Cat detail       | shelter, Quiet Garden booking, adoption-related programme items (Adoption Q&A, adoption talks)   |
| Home             | today's highlights / "now and next", featured performers, Adopt a Cat teaser, key practical info |
| Practical Info   | venue map, tickets; rules linked from Adopt a Cat and Venues (Quiet Garden)                      |
| Search results   | performers, programme items and cats, grouped by type                                            |
| Quiet Garden booking | creates a reservation entry in My Programme; cat detail (optional cat) *(rev.)*              |
| My Programme     | its saved programme items, its reservations (→ Quiet Garden booking), Account *(rev.)*          |
| Account          | My Programme (the account's plan); back to the page where log-in started *(rev.)*               |

### 4.4 Purpose of each section

| Section                   | Purpose                                                                                                                                                         |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Home**                  | Introduce the festival (what, when, where, why), show what's on now/next during the festival, and lead users to the programme, tickets and adoption.            |
| **Programme**             | Complete schedule of all 64 items; filter by day, venue, category and audience; view as a list or a timetable by venue; save items to My Programme.             |
| **Programme item detail** | Time, venue, performers, language, audience, registration requirement, description.                                                                             |
| **My Programme**          | The user's personal plan: saved programme items **and Quiet Garden reservations** in one timeline per day, with clash warnings, removal/cancel and calendar export; works for guests and signed-in users. *(rev.)* |
| **Account**               | Optional, simulated sign-up / log-in / log-out. Keeps My Programme under the user's name; the guest plan is moved into the account at sign-up/log-in. *(rev.)* |
| **Performers**            | Overview of all 62 performers; filter by type (music, speaker, workshop, cat team, kids, film); A–Z sorting.                                                    |
| **Performer detail**      | Bio, origin, tags, and all the performer's programme items.                                                                                                     |
| **Venues**                | The 4 venues on a park map with a short description, capacity and accessibility.                                                                                |
| **Venue detail**          | The venue's programme by day, how to find it, accessibility; Quiet Garden explains the reservation rules.                                                       |
| **Adopt a Cat**           | Cats from 3 partner shelters; filters for temperament and suitability; adoption process explained.                                                              |
| **Cat detail**            | Cat profile (age, temperament, needs, story), shelter, link to booking.                                                                                         |
| **Quiet Garden booking**  | Choose day and 30-minute slot (max 10 visitors per slot); on-screen confirmation; the reserved slot is added to My Programme; signed-in users get their details filled in (demo, no backend). *(rev.)* |
| **Practical Info**        | Tickets and prices, getting there (tram/metro to Letná), opening hours, rules (no own cats, no dogs except assistance dogs), accessibility, food, toilets, FAQ. |
| **Search results**        | Results for a query grouped into Performers / Programme / Cats.                                                                                                 |
| **About**                 | Festival story, cat-welfare charter, partner shelters, contact, press.                                                                                          |

## 5. User Scenarios

Scenarios **S1–S3** are the **key scenarios** used in prototyping, implementation and validation.

### S1 – Planning a Saturday morning with children ⭐ key

- **User:** parent (target group 2), on a phone, Thursday evening before the festival.
- **Goal:** find activities suitable for a 5-year-old on Saturday morning and save them.
- **Initial situation:** has never been to Mňau Fest and doesn't know the venues.
- **Expected outcome:** in Programme, the parent selects _Saturday_ and audience _Kids_, sees the puppet theatre (10:00, Yarn Tent), the sing-along concert (10:30, Whisker Stage) and the storytelling (11:30, Yarn Tent). Saving the puppet theatre and the concert shows a **clash warning** in My Programme, so they replace the concert with the storytelling. My Programme then shows a clash-free morning plan with venues. To keep the plan for the festival day, the parent follows "Create an account" in the My Programme guest banner, signs up (simulated) and is returned to My Programme, now "Signed in as …"; the two saved events have been moved into the account and come back after logging out and in again. *(rev.)*

### S2 – Meeting a cat to adopt ⭐ key

- **User:** potential adopter (target group 3), living in a flat with a 7-year-old child, using a laptop.
- **Goal:** find a cat that suits a flat with a child and book a time to meet it.
- **Initial situation:** has heard there are shelter cats at the festival but doesn't know how it works.
- **Expected outcome:** the user logs in (simulated account; or continues as a guest), in Adopt a Cat filters _apartment-suitable_ + _good with kids_, opens the profile of a suitable cat (e.g., Zuzka), reads that the Quiet Garden is reservation-only and books **Saturday 14:30–15:00** for 2 visitors (name and email are filled in from the account). The confirmation says the slot was added to My Programme, where it appears as a **reserved-slot entry** in the Saturday timeline (Quiet Garden, 14:30–15:00, 2 visitors, to meet Zuzka) next to any saved events, with a Cancel button. *(rev.)*

### S3 – What's on tonight at the main stage ⭐ key

- **User:** music fan (target group 1), at the festival on Friday at about 18:00, on a phone with one hand.
- **Goal:** find out who is playing on Whisker Stage tonight and save the best concert.
- **Initial situation:** standing on the Letná plain; doesn't know the bands.
- **Expected outcome:** from the Home "now & next" block or Programme (_Friday_ + _Whisker Stage_), the user sees Ginger & Tuna (18:30), The Velvet Paws (20:00) and the open-air cinema; opens The Velvet Paws' detail page, reads the bio and adds the 20:00 concert to My Programme.

### S4 – Tourist checking whether to go

- **User:** English-speaking tourist (target group 4), staying in Prague for 3 days.
- **Goal:** decide whether to visit on Sunday and how to get there.
- **Initial situation:** found the festival through a search engine; travels with a partner, no children.
- **Expected outcome:** in Practical Info they find the Sunday opening hours, the day-ticket price (290 CZK) and directions to Letná (tram / metro A Hradčanská + walk). In Programme they filter Sunday and see language labels; they choose English talks in the Purr Pavilion.

### S5 – Searching for a topic

- **User:** owner of a 13-year-old cat (target group 1).
- **Goal:** find anything about older cats.
- **Initial situation:** doesn't know the speakers' names.
- **Expected outcome:** searching "senior" returns the talk _Caring for Senior Cats_ (Sat 11:30, Purr Pavilion), the speaker MVDr. Ondřej Malý and senior cats for adoption (Bára, Rudla and Ema, all 10+ years).

### S6 – Can I bring my cat?

- **User:** cat owner (target group 1), planning to come with their cat.
- **Goal:** check whether cats are allowed.
- **Initial situation:** assumes it's like a dog festival.
- **Expected outcome:** the rule "visitors' own cats are not admitted" is visible in Practical Info (Rules & FAQ) with the reason (cat welfare). The user understands it before arriving.

## 6. Planned Interactive Functions (preview for Seminar 3)

| Function                                                                               | Supports scenarios |
| -------------------------------------------------------------------------------------- | ------------------ |
| Programme filter (day, venue, category, audience) + list / timetable view              | S1, S3, S4         |
| My Programme (saved items + Quiet Garden reservations) with clash detection (localStorage) | S1, S2, S3     |
| Simulated account: sign up / log in / log out (optional) *(rev.)*                      | S1, S2             |
| Adoptable-cat filter (age, temperament, kids, other cats, flat)                        | S2, S5             |
| Quiet Garden slot reservation with capacity (localStorage demo)                        | S2                 |
| Site search with grouped results page                                                  | S5                 |
| "Now & next" block on Home (based on current time, or a demo date during the semester) | S3                 |

## 7. Data Foundation

Files: `data.json` (primary) and `data.xml` (the same content, generated from the same source). All relationships use IDs.

| Entity       | Count | Key fields                                                                                                                                           | Relationships                                  |
| ------------ | ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| `festival`   | 1     | name, edition, year, startDate/endDate, location (address, geo), days (opening hours, day theme), tickets, rules                                     | –                                              |
| `venues`     | 4     | id, name, slug, type, capacity, description, locationNote, geo, accessibility, reservation (Quiet Garden only)                                       | referenced by programme items                  |
| `performers` | 62    | id, name, slug, type, entity (person/group), origin, tags, bio, image                                                                                | referenced by programme items (`performerIds`) |
| `programme`  | 64    | id, title, dayId, date, start, end (ISO 8601 with time zone), venueId, performerIds, category, audience, language, requiresRegistration, description | → 1 venue, → 1..n performers                   |
| `shelters`   | 3     | id, name, city                                                                                                                                       | referenced by cats                             |
| `cats`       | 20    | id, name, slug, sex, ageYears, coat, shelterId, temperament, goodWithKids, goodWithCats, apartmentSuitable, story, image                             | → 1 shelter                                    |

**Code lists:** performer `type` = music · speaker · workshop · cat-team · kids · film. Programme `category` = concert · talk · panel · workshop · cat-show · kids · film · quiet. `audience` = all · kids · teens · adults. `language` = en · cs · cs+en · none (non-verbal).

**Consistency rules (checked automatically by the generator script):**

- every ID is unique; every `venueId`, `performerIds[]` and `shelterId` refers to an existing record;
- every performer has at least one programme item;
- no two programme items overlap at the same venue, and no performer is in two places at once;
- every item is within the opening hours of its day and ends after it starts;
- the minimum scope is met: 3 days, ≥2 venues, ≥60 performers, ≥60 programme items.

## 8. Use of AI and Verification

| What | AI tool | What we checked and how | Accepted / modified / rejected |
| --- | --- | --- | --- |
| Analysis of the course requirements | Claude (Claude Code) | We compared the AI summary with the original assignment in Moodle | **Accepted** |
| Festival theme | Claude (Claude Code) | Compared with our own idea | **Rejected** the first proposal (music & light festival "Lumen Drift"); we chose our own theme: a cat festival in Letná Park, Prague |
| Festival concept (rules, venues) | Claude (Claude Code) | The AI raised the welfare problem itself; we checked it against external sources on cat stress in crowded and noisy environments, which confirmed it | **Accepted** the AI's point that cats are stressed by crowds → visitors' own cats not admitted, reservation-only Quiet Garden |
| Festival name | Claude (Claude Code) | Team choice between proposals | **Rejected** "Purrague", **chose** "Mňau Fest" |
| First draft of this specification | Claude (Claude Code) | Scenarios checked against the data: S5 originally named a cat whose profile did not contain the search term → **modified**. We then checked the whole specification against the course requirements for Seminar 2 | Modified |
| Performer, cat and programme data + generator/validator script | Claude (Claude Code) | The script checks unique IDs, references, overlaps at venues and of performers, opening hours and the minimum scope. We also checked manually that the invented names do not match real bands or people, that the times are realistic and that the venue descriptions fit Letná Park; no problems found | **Accepted** |

**Known limitations:** all performers, shelters and cats are fictional (names checked – no matches with real bands or people found). Venue positions in Letná Park are approximate and the map on the website will be schematic. Public transport details will be checked against PID before they are published on the website.
