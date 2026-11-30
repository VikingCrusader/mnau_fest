/* Mňau Fest 2027 – client-side interactivity.
   Data comes from js/data.js (window.MNAU_DATA), generated from the project's data.json.
   Personal data (saved events, Quiet Garden bookings, simulated accounts) is kept only in this browser (localStorage).
   Every page works without JavaScript; this file adds filtering, My Programme, booking and search. */
(() => {
  'use strict';

  const D = window.MNAU_DATA;
  const L = window.MNAU_LABELS;
  if (!D || !L) return;

  const ROOT = document.body.dataset.root || '';
  const PAGE = document.body.dataset.page;

  // ---------------------------------------------------------------- helpers
  const index = (list) => Object.fromEntries(list.map((x) => [x.id, x]));
  const EVENTS = index(D.programme);
  const PERFORMERS = index(D.performers);
  const VENUES = index(D.venues);
  const SHELTERS = index(D.shelters);
  const DAYS = index(D.festival.days);
  const QUIET = VENUES['v-quiet'];

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const escapeHTML = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const hm = (iso) => iso.slice(11, 16);
  const local = (iso) => iso.slice(0, 16); // festival local time "YYYY-MM-DDTHH:MM"
  const dayShort = (id) => `${DAYS[id].label.slice(0, 3)} ${Number(DAYS[id].date.slice(8))} Aug`;
  const dayLong = (id) => `${DAYS[id].label} ${Number(DAYS[id].date.slice(8))} August`;
  const toMin = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
  const fromMin = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const byStart = (a, b) => a.start.localeCompare(b.start) || a.venueId.localeCompare(b.venueId);
  const overlaps = (a, b) => a.start < b.end && b.start < a.end;
  const url = {
    event: (e) => `${ROOT}programme/${e.id}.html`,
    performer: (p) => `${ROOT}performers/${p.slug}.html`,
    venue: (v) => `${ROOT}venues/${v.slug}.html`,
    cat: (c) => `${ROOT}adopt/${c.slug}.html`,
  };

  function setQuery(params) {
    const qs = params.toString();
    try { history.replaceState(null, '', qs ? `?${qs}` : location.pathname); } catch (err) { /* e.g. file:// restrictions */ }
  }

  function debounce(fn, ms) {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
  }

  // ---------------------------------------------------------------- storage
  const memory = {};
  const store = {
    get(key, fallback) {
      if (key in memory) return memory[key];
      try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch (err) { return fallback; }
    },
    set(key, value) {
      memory[key] = value;
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (err) { /* private mode: keep in memory */ }
      if (key === SAVED || key === BOOKINGS) syncAccountPlan();
    },
  };
  // Personal plan (My Programme) = saved programme items + Quiet Garden reservations.
  const SAVED = 'mnau.saved.v1';        // [programme item id]
  const BOOKINGS = 'mnau.bookings.v1';  // [{ id, venueId: 'v-quiet', day, start, end, size, name, catId }]
  // Simulated accounts (client-only demo, no backend): the signed-in user and each user's stored plan.
  const ACCOUNT = 'mnau.account.v1';    // { name, email } or null
  const USERS = 'mnau.users.v1';        // { [email]: { name, createdAt, plan: { saved, bookings } } }
  const VIEW = 'mnau.programmeView.v1'; // last programme view the visitor chose: 'timetable' | 'list'
  const getSaved = () => store.get(SAVED, []).filter((id) => EVENTS[id]);
  const getBookings = () => store.get(BOOKINGS, []).filter((b) => b && DAYS[b.day]);
  const getAccount = () => store.get(ACCOUNT, null);
  const getUsers = () => store.get(USERS, {});

  // Plan items share one shape so events and reservations can be sorted and checked for clashes together.
  const bookingStart = (b) => `${DAYS[b.day].date}T${b.start}:00+02:00`;
  const bookingEnd = (b) => `${DAYS[b.day].date}T${b.end}:00+02:00`;
  const eventItem = (e) => ({ kind: 'event', id: e.id, start: e.start, end: e.end, title: e.title, place: VENUES[e.venueId].name, href: url.event(e) });
  const bookingItem = (b) => ({ kind: 'booking', id: b.id, start: bookingStart(b), end: bookingEnd(b), title: 'Quiet Garden visit', place: QUIET.name, href: `${ROOT}adopt/quiet-garden.html` });
  const planItems = () => [...getSaved().map((id) => eventItem(EVENTS[id])), ...getBookings().map(bookingItem)];
  const clashesWith = (item, items = planItems()) => items.filter((o) => !(o.kind === item.kind && o.id === item.id) && overlaps(item, o));

  function syncAccountPlan() {
    const acc = getAccount();
    if (!acc) return;
    const users = getUsers();
    if (!users[acc.email]) return;
    users[acc.email].plan = { saved: getSaved(), bookings: getBookings() };
    store.set(USERS, users);
  }

  // Signing in merges what the visitor saved as a guest into the account's plan.
  function signIn(email) {
    const users = getUsers();
    const user = users[email];
    const plan = user.plan || { saved: [], bookings: [] };
    const saved = [...new Set([...plan.saved, ...getSaved()])];
    const bookings = [...plan.bookings, ...getBookings().filter((b) => !plan.bookings.some((p) => p.id === b.id))];
    store.set(ACCOUNT, { name: user.name, email });
    store.set(SAVED, saved);
    store.set(BOOKINGS, bookings);
  }

  function signOut() {
    store.set(ACCOUNT, null);  // first, so clearing the guest plan does not touch the account's copy
    store.set(SAVED, []);
    store.set(BOOKINGS, []);
  }

  // ---------------------------------------------------------------- feedback
  let toastTimer;
  function toast(message, warning = false) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = message;
    el.classList.toggle('is-warning', warning);
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), warning ? 7000 : 4000);
  }

  // Restart a CSS animation class (micro-interactions; disabled by prefers-reduced-motion in CSS).
  function replayAnimation(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth; // reflow so the animation can start again
    el.classList.add(cls);
    el.addEventListener('animationend', () => el.classList.remove(cls), { once: true });
  }

  // ---------------------------------------------------------------- My Programme state
  function updateButtons() {
    const saved = new Set(getSaved());
    $$('[data-save]').forEach((btn) => {
      const on = saved.has(btn.dataset.save);
      btn.classList.toggle('is-saved', on);
      const label = $('.save-label', btn);
      if (label) label.textContent = on ? 'Saved' : 'Save';
    });
    // Timetable blocks: outline saved ones and mark clashes there too (Seminar 5)
    const plan = planItems();
    $$('.tt-event').forEach((el) => {
      const on = saved.has(el.dataset.id);
      el.classList.toggle('is-saved', on);
      const clashes = on && EVENTS[el.dataset.id] ? clashesWith(eventItem(EVENTS[el.dataset.id]), plan) : [];
      const old = $('.tt-clash', el);
      if (clashes.length && !old) $('time', el).insertAdjacentHTML('afterend', ' <span class="tt-clash">Clash</span>');
      if (!clashes.length && old) old.remove();
      el.classList.toggle('has-clash', clashes.length > 0);
    });
    // Seminar 4: keep the clash visible on the card itself (the toast disappears after a few seconds
    // or is replaced by the next save). My Programme renders its own notes, so only "live" notes are managed here.
    const items = planItems();
    $$('.event-card[data-id]').forEach((card) => {
      if ($('.clash-note:not([data-live-clash])', card) || !EVENTS[card.dataset.id]) return;
      const clashes = saved.has(card.dataset.id) ? clashesWith(eventItem(EVENTS[card.dataset.id]), items) : [];
      const old = $('[data-live-clash]', card);
      const html = clashNoteHTML(clashes).replace('<p class="clash-note"', '<p class="clash-note" data-live-clash');
      if (old && old.outerHTML === html) return;
      if (old) old.remove();
      if (html) card.insertAdjacentHTML('beforeend', html);
    });
    const count = saved.size + getBookings().length;
    $$('[data-saved-count]').forEach((badge) => {
      const changed = badge.textContent !== String(count);
      badge.textContent = count; badge.hidden = count === 0;
      if (changed && !badge.hidden) replayAnimation(badge, 'is-bumping');
    });
    const acc = getAccount();
    $$('[data-account-link]').forEach((a) => a.classList.toggle('is-signed-in', !!acc));
    $$('[data-account-label]').forEach((el) => { el.textContent = acc ? `Account (signed in as ${acc.name})` : 'Log in or sign up'; });
  }

  function refresh() {
    updateButtons();
    document.dispatchEvent(new CustomEvent('mnau:change'));
  }

  function toggleSaved(id) {
    const saved = getSaved();
    const e = EVENTS[id];
    const i = saved.indexOf(id);
    if (i >= 0) {
      saved.splice(i, 1);
      store.set(SAVED, saved);
      toast(`Removed “${e.title}” from My Programme.`);
    } else {
      saved.push(id);
      store.set(SAVED, saved);
      const clash = clashesWith(eventItem(e));
      if (clash.length) {
        const c = clash[0];
        toast(`Saved “${e.title}”, but it clashes with “${c.title}” (${hm(c.start)}, ${c.place}).`, true);
      } else {
        toast(`Saved “${e.title}” to My Programme.`);
      }
    }
    refresh();
  }

  function cancelBooking(id) {
    store.set(BOOKINGS, getBookings().filter((b) => b.id !== id));
    toast('Quiet Garden visit cancelled.');
    refresh();
    const box = $('#my-bookings');
    if (box) { box.tabIndex = -1; box.focus(); }
  }

  // ---------------------------------------------------------------- calendar export
  const icsDate = (iso) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const icsText = (s) => String(s).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');

  function downloadICS(events, bookings, filename) {
    const stamp = icsDate(new Date().toISOString());
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Mnau Fest 2027//My Programme//EN', 'CALSCALE:GREGORIAN'];
    const add = (uid, start, end, summary, location, description) => lines.push(
      'BEGIN:VEVENT', `UID:${uid}@mnaufest.example`, `DTSTAMP:${stamp}`, `DTSTART:${icsDate(start)}`, `DTEND:${icsDate(end)}`,
      `SUMMARY:${icsText(summary)}`, `LOCATION:${icsText(location)}`, `DESCRIPTION:${icsText(description)}`, 'END:VEVENT');
    events.forEach((e) => add(e.id, e.start, e.end, `${e.title} – Mňau Fest`, `${VENUES[e.venueId].name}, Letná Park, Praha 7`, e.description));
    bookings.forEach((b) => {
      const date = DAYS[b.day].date;
      add(b.id, `${date}T${b.start}:00+02:00`, `${date}T${b.end}:00+02:00`, 'Quiet Garden visit – Mňau Fest',
        'Quiet Garden, Letná Park, Praha 7', `Booking for ${plural(b.size, 'visitor', 'visitors')}.`);
    });
    lines.push('END:VCALENDAR');
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  // ---------------------------------------------------------------- shared markup (mirrors tools/build_site.py)
  const HEART = ($('.icon-heart') || {}).outerHTML || '';

  function eventCardHTML(e, { showDay = true, clashes = [] } = {}) {
    const v = VENUES[e.venueId];
    const names = e.performerIds.map((id) => PERFORMERS[id].name).join(', ');
    const reg = e.requiresRegistration ? '<li class="tag tag-reg">Registration needed</li>' : '';
    return `<article class="event-card venue-${v.slug}" data-id="${e.id}">
  <p class="event-time">${showDay ? `<span class="event-day">${dayShort(e.dayId)}</span> ` : ''}<time datetime="${e.start}">${hm(e.start)}</time>–<time datetime="${e.end}">${hm(e.end)}</time></p>
  <h3 class="event-title"><a href="${url.event(e)}">${escapeHTML(e.title)}</a></h3>
  <p class="event-meta"><span class="venue-name">${escapeHTML(v.name)}</span> · ${escapeHTML(names)}</p>
  <ul class="tags"><li class="tag">${L.category[e.category]}</li><li class="tag">${L.audience[e.audience]}</li><li class="tag">${L.language[e.language]}</li>${reg}</ul>
  <button type="button" class="save-btn" data-save="${e.id}">${HEART}<span class="save-label">Save</span><span class="visually-hidden"> – ${escapeHTML(e.title)}</span></button>
  ${clashNoteHTML(clashes)}
</article>`;
  }

  function clashNoteHTML(clashes) {
    if (!clashes.length) return '';
    return `<p class="clash-note">Clashes with ${clashes.map((c) => `<a href="${c.href}">${escapeHTML(c.title)}</a> (${hm(c.start)}–${hm(c.end)}, ${escapeHTML(c.place)})`).join(' and ')}</p>`;
  }

  // A reserved Quiet Garden slot as an entry of the personal plan (same card layout as a saved event).
  function bookingCardHTML(b, { clashes = [] } = {}) {
    const cat = b.catId && D.cats.find((c) => c.id === b.catId);
    return `<article class="event-card booking-card venue-${QUIET.slug}" data-booking="${b.id}">
  <p class="event-time"><time datetime="${bookingStart(b)}">${b.start}</time>–<time datetime="${bookingEnd(b)}">${b.end}</time></p>
  <h3 class="event-title"><a href="${ROOT}adopt/quiet-garden.html">Quiet Garden visit</a></h3>
  <p class="event-meta"><span class="venue-name">${escapeHTML(QUIET.name)}</span> · ${plural(b.size, 'visitor', 'visitors')}${cat ? ` · to meet <a href="${url.cat(cat)}">${escapeHTML(cat.name)}</a>` : ''}</p>
  <ul class="tags"><li class="tag tag-reg">Reserved slot</li></ul>
  <button type="button" class="btn btn-ghost btn-small booking-cancel" data-cancel-booking="${b.id}">Cancel<span class="visually-hidden"> Quiet Garden visit on ${dayShort(b.day)} at ${b.start}</span></button>
  ${clashNoteHTML(clashes)}
</article>`;
  }

  function bookingsHTML() {
    const list = getBookings().slice().sort((a, b) => (DAYS[a.day].date + a.start).localeCompare(DAYS[b.day].date + b.start));
    if (!list.length) return '<p>No bookings yet.</p>';
    return `<ul class="booking-list">${list.map((b) => {
      const cat = b.catId && D.cats.find((c) => c.id === b.catId);
      return `<li class="booking-item"><p><strong>${dayShort(b.day)}, ${b.start}–${b.end}</strong> · ${plural(b.size, 'visitor', 'visitors')}${cat ? ` · to meet <a href="${url.cat(cat)}">${escapeHTML(cat.name)}</a>` : ''}</p>
<button type="button" class="btn btn-ghost btn-small" data-cancel-booking="${b.id}">Cancel<span class="visually-hidden"> visit on ${dayShort(b.day)} at ${b.start}</span></button></li>`;
    }).join('')}</ul>`;
  }

  function renderBookings() {
    const box = $('#my-bookings');
    if (box) box.innerHTML = bookingsHTML();
  }

  // ---------------------------------------------------------------- navigation
  function initNav() {
    const btn = $('.menu-toggle');
    const nav = $('#main-nav');
    if (!btn || !nav) return;
    const set = (open) => { btn.setAttribute('aria-expanded', String(open)); nav.classList.toggle('is-open', open); };
    btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { set(false); btn.focus(); }
    });
  }

  // ---------------------------------------------------------------- home: now & next
  function festivalNow() {
    const param = new URLSearchParams(location.search).get('now');
    if (param && /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(param)) return { now: param, demo: false };
    let now;
    try {
      const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Prague', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
      }).formatToParts(new Date()).map((p) => [p.type, p.value]));
      now = `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
    } catch (err) {
      now = new Date().toISOString().slice(0, 16);
    }
    const day = D.festival.days.find((d) => d.date === now.slice(0, 10));
    if (day && now.slice(11) >= day.opens && now.slice(11) < day.closes) return { now, demo: false };
    return { now: '2027-08-06T18:00', demo: true }; // outside the festival: show a preview moment
  }

  function initHome() {
    initDayTabs();
    const box = $('#now-next');
    if (!box) return;
    const { now, demo } = festivalNow();
    const day = D.festival.days.find((d) => d.date === now.slice(0, 10));
    if (!day) return;
    const sorted = D.programme.slice().sort(byStart);
    const line = (label, e, extra, live) => `<p><span class="nn-label${live ? ' nn-live' : ''}">${label}</span> <a href="${url.event(e)}">${escapeHTML(e.title)}</a> <span class="hint">${extra}</span></p>`;
    const cards = D.venues.map((v) => {
      const list = sorted.filter((e) => e.venueId === v.id && e.date === day.date);
      const current = list.find((e) => local(e.start) <= now && now < local(e.end));
      const next = list.find((e) => local(e.start) > now);
      return `<li><article class="nn-card venue-${v.slug}">
  <h3><a href="${url.venue(v)}">${escapeHTML(v.name)}</a></h3>
  ${current ? line('Now', current, `until ${hm(current.end)}`, true) : '<p><span class="nn-label">Now</span> Nothing on right now</p>'}
  ${next ? line('Next', next, `at ${hm(next.start)}`, false) : '<p><span class="nn-label">Next</span> No more events today</p>'}
</article></li>`;
    }).join('');
    const note = demo
      ? '<p class="demo-note">Preview: the festival takes place 6–8 August 2027. This is what you would see on <strong>Friday at 18:00</strong>.</p>'
      : `<p class="demo-note">${dayLong(day.id)}, ${now.slice(11)} Prague time</p>`;
    // Seminar 5: jump straight into the timetable at this moment (the preview passes its time as ?now=)
    const tt = `${ROOT}programme.html?day=${day.id}&view=timetable${demo ? `&now=${now}` : ''}`;
    box.innerHTML = `${note}<ul class="nn-grid">${cards}</ul><p><a class="btn btn-secondary btn-small" href="${tt}">${dayLong(day.id)} in the timetable</a></p>`;
  }

  // ---------------------------------------------------------------- home: "What's on each day" tabs
  // WAI-ARIA Authoring Practices "Tabs" pattern: one Tab stop, arrow keys / Home / End move between days.
  // Without JS all three day panels are shown one after another (the tab buttons are .js-only).
  function initDayTabs() {
    const root = $('[data-day-tabs]');
    if (!root) return;
    const tabs = $$('[role="tab"]', root);
    tabs.forEach((t) => { // panels become tab panels only when the tabs work
      const panel = $(`#${t.getAttribute('aria-controls')}`);
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', t.id);
      panel.tabIndex = 0;
    });
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        $(`#${t.getAttribute('aria-controls')}`).hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab, false));
      tab.addEventListener('keydown', (ev) => {
        const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[ev.key];
        if (to === undefined) return;
        ev.preventDefault();
        select(tabs[(to + tabs.length) % tabs.length], true);
      });
    });
    const { now, demo } = festivalNow();
    const today = !demo && D.festival.days.find((d) => d.date === now.slice(0, 10));
    select($(`#tab-${today ? today.id : Object.keys(DAYS)[0]}`, root) || tabs[0], false);
  }

  // ---------------------------------------------------------------- programme: filters + timetable
  function initProgramme() {
    const form = $('#programme-filters');
    const list = $('#programme-list');
    const tt = $('#timetable');
    const empty = $('#no-results');
    const count = $('#result-count');
    if (!form || !list) return;
    const cards = $$('.event-card', list);
    const params = new URLSearchParams(location.search);
    // View: the URL wins (shared link, Back), then the visitor's last choice, then the default.
    // Default = timetable (parallel venues at a glance); on narrow phones the list, because
    // four venue columns do not fit and the timetable would need sideways scrolling.
    const VIEWS = ['timetable', 'list'];
    const defaultView = () => (matchMedia('(min-width: 48em)').matches ? 'timetable' : 'list');
    let view = [params.get('view'), store.get(VIEW, null)].find((v) => VIEWS.includes(v)) || defaultView();

    const dayRadio = form.querySelector(`input[name="day"][value="${CSS.escape(params.get('day') || '')}"]`);
    if (dayRadio) dayRadio.checked = true;
    ['venue', 'category', 'audience'].forEach((name) => {
      const value = params.get(name);
      const select = form.elements[name];
      if (value && Array.from(select.options).some((o) => o.value === value)) select.value = value;
    });

    tt.tabIndex = 0;
    tt.setAttribute('role', 'region');
    tt.setAttribute('aria-label', 'Timetable');

    const read = () => ({
      day: form.elements.day.value, venue: form.elements.venue.value,
      category: form.elements.category.value, audience: form.elements.audience.value,
    });
    const matches = (e, f) => (!f.day || e.dayId === f.day) && (!f.venue || e.venueId === f.venue)
      && (!f.category || e.category === f.category) && (!f.audience || e.audience === f.audience);

    function renderTimetable(f) {
      const day = DAYS[f.day];
      const venues = D.venues.filter((v) => !f.venue || v.id === f.venue);
      const STEP = 15;
      const open = toMin(day.opens);
      const rows = (toMin(day.closes) - open) / STEP;
      const saved = new Set(getSaved());
      const parts = ['<div class="tt-head" style="grid-column:1;grid-row:1"></div><div class="tt-gutter" style="grid-column:1;grid-row:2 / -1"></div>'];
      venues.forEach((v, i) => parts.push(`<div class="tt-head venue-${v.slug}" style="grid-column:${i + 2};grid-row:1">${escapeHTML(v.name)}</div>`));
      for (let m = open; m < toMin(day.closes); m += 60) {
        const row = (m - open) / STEP + 3; // row 1 = venue names, row 2 = spacer so the first hour label is not hidden
        parts.push(`<div class="tt-time" style="grid-column:1;grid-row:${row}">${fromMin(m)}</div><div class="tt-line" style="grid-column:2 / -1;grid-row:${row}"></div>`);
      }
      const venueIndex = (id) => venues.findIndex((v) => v.id === id);
      D.programme.filter((e) => matches(e, f))
        .sort((a, b) => venueIndex(a.venueId) - venueIndex(b.venueId) || a.start.localeCompare(b.start))
        .forEach((e) => {
          const r1 = (toMin(hm(e.start)) - open) / STEP + 3;
          const r2 = (toMin(hm(e.end)) - open) / STEP + 3;
          // Seminar 5: save straight from the timetable (same delegated [data-save] handler as the list)
          parts.push(`<div class="tt-event venue-${VENUES[e.venueId].slug}${saved.has(e.id) ? ' is-saved' : ''}" data-id="${e.id}" style="grid-column:${venueIndex(e.venueId) + 2};grid-row:${r1} / ${r2};--lines:${Math.max(1, Math.min(3, r2 - r1 - 1))}"><time datetime="${e.start}">${hm(e.start)}–${hm(e.end)}</time><a href="${url.event(e)}" title="${escapeHTML(e.title)}">${escapeHTML(e.title)}</a><button type="button" class="save-btn save-icon" data-save="${e.id}">${HEART}<span class="visually-hidden"><span class="save-label">Save</span> – ${escapeHTML(e.title)}</span></button></div>`);
        });
      // "Now" line when the shown day is today and the festival is open (testable with ?now=2027-08-06T18:00)
      const { now, demo } = festivalNow();
      let nowNote = '';
      if (!demo && now.slice(0, 10) === day.date) {
        const m = toMin(now.slice(11));
        if (m >= open && m < toMin(day.closes)) {
          const row = Math.floor((m - open) / STEP) + 3;
          const offset = ((m - open) % STEP) / STEP;
          parts.push(`<div class="tt-now" style="grid-column:1 / -1;grid-row:${row};--offset:${offset}" aria-hidden="true"><span>${now.slice(11)}</span></div>`);
          nowNote = ` The red line marks the current time, ${now.slice(11)}.`;
        }
      }
      tt.innerHTML = `<p class="tt-note">${dayLong(f.day)}, ${day.opens}–${day.closes}. Tap the heart to save an event; saved events are outlined and clashes are marked.${nowNote} On small screens, scroll sideways to see all venues.</p>
<div class="timetable" style="--cols:${venues.length};grid-template-columns:4rem repeat(${venues.length}, minmax(11rem, 1fr));grid-template-rows:auto .75rem repeat(${rows}, 1.4rem)">${parts.join('')}</div>`;
      updateButtons();
    }

    function apply() {
      const f = read();
      form.classList.toggle('is-timetable', view === 'timetable');
      if (view === 'timetable' && !f.day) { // a timetable shows one day at a time ("All days" is hidden)
        const today = D.festival.days.find((d) => !festivalNow().demo && d.date === festivalNow().now.slice(0, 10));
        f.day = today ? today.id : Object.keys(DAYS)[0]; // during the festival: today, otherwise the first day
        form.querySelector(`input[name="day"][value="${f.day}"]`).checked = true;
      }
      let shown = 0;
      cards.forEach((card) => {
        const ok = matches(EVENTS[card.dataset.id], f);
        card.parentElement.hidden = !ok;
        if (ok) shown += 1;
      });
      $$('[data-day-section]', list).forEach((sec) => {
        sec.hidden = !$$('.event-list > li', sec).some((li) => !li.hidden);
      });
      count.textContent = `Showing ${shown} of ${plural(D.programme.length, 'event', 'events')}`;
      // Seminar 5: on phones the filter panel fills the first screen – a jump link to the results (S4 backlog)
      $$('[data-results-jump]', form).forEach((a) => { a.textContent = shown ? `Show ${plural(shown, 'event', 'events')} ↓` : 'No results ↓'; });
      empty.hidden = shown !== 0;
      list.hidden = view !== 'list' || shown === 0;
      tt.hidden = view !== 'timetable' || shown === 0;
      if (view === 'timetable' && shown) renderTimetable(f);
      $$('[data-view]', form).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
      const q = new URLSearchParams();
      Object.entries(f).forEach(([k, v]) => { if (v) q.set(k, v); });
      q.set('view', view); // always in the URL, like the filters, so Back / reload / shared links keep it
      setQuery(q);
    }

    form.addEventListener('change', apply);
    form.addEventListener('submit', (ev) => ev.preventDefault());
    form.addEventListener('reset', () => setTimeout(apply));
    $$('[data-view]', form).forEach((b) => b.addEventListener('click', () => { view = b.dataset.view; store.set(VIEW, view); apply(); }));
    $$('[data-reset-filters]').forEach((b) => b.addEventListener('click', () => form.reset()));
    apply();
  }

  // ---------------------------------------------------------------- performers: filter + sort
  function initPerformers() {
    const form = $('#performer-filters');
    const list = $('#perf-list');
    if (!form || !list) return;
    const items = $$('#perf-list > li');
    const params = new URLSearchParams(location.search);
    const typeRadio = form.querySelector(`input[name="type"][value="${CSS.escape(params.get('type') || '')}"]`);
    if (typeRadio) typeRadio.checked = true;
    form.elements.q.value = params.get('q') || '';
    if (['az', 'za', 'time'].includes(params.get('sort'))) form.elements.sort.value = params.get('sort');

    function apply() {
      const type = form.elements.type.value;
      const tokens = norm(form.elements.q.value).split(/\s+/).filter(Boolean);
      const sort = form.elements.sort.value;
      let shown = 0;
      items.forEach((li) => {
        const card = li.firstElementChild;
        const ok = (!type || card.dataset.type === type) && tokens.every((t) => card.dataset.search.includes(t));
        li.hidden = !ok;
        if (ok) shown += 1;
      });
      const key = (li) => (sort === 'time' ? li.firstElementChild.dataset.first : li.firstElementChild.dataset.name);
      items.slice().sort((a, b) => key(a).localeCompare(key(b)) * (sort === 'za' ? -1 : 1)).forEach((li) => list.appendChild(li));
      $('#result-count').textContent = `Showing ${shown} of ${items.length} performers`;
      $('#no-results').hidden = shown !== 0;
      const q = new URLSearchParams();
      if (type) q.set('type', type);
      if (form.elements.q.value.trim()) q.set('q', form.elements.q.value.trim());
      if (sort !== 'az') q.set('sort', sort);
      setQuery(q);
    }

    form.addEventListener('input', debounce(apply, 150));
    form.addEventListener('change', apply);
    form.addEventListener('submit', (ev) => ev.preventDefault());
    form.addEventListener('reset', () => setTimeout(apply));
    $$('[data-reset-filters]').forEach((b) => b.addEventListener('click', () => form.reset()));
    apply();
  }

  // ---------------------------------------------------------------- adopt: cat filters
  function initAdopt() {
    const form = $('#cat-filters');
    if (!form) return;
    const items = $$('#cat-list > li');
    const params = new URLSearchParams(location.search);
    ['kids', 'cats', 'flat'].forEach((k) => { form.elements[k].checked = params.get(k) === '1'; });
    ['age', 'sex', 'shelter'].forEach((k) => {
      const v = params.get(k);
      if (v && Array.from(form.elements[k].options).some((o) => o.value === v)) form.elements[k].value = v;
    });

    function apply() {
      const f = {
        kids: form.elements.kids.checked, cats: form.elements.cats.checked, flat: form.elements.flat.checked,
        age: form.elements.age.value, sex: form.elements.sex.value, shelter: form.elements.shelter.value,
      };
      let shown = 0;
      items.forEach((li) => {
        const d = li.firstElementChild.dataset;
        const ok = (!f.kids || d.kids === 'true') && (!f.cats || d.cats === 'true') && (!f.flat || d.flat === 'true')
          && (!f.age || d.age === f.age) && (!f.sex || d.sex === f.sex) && (!f.shelter || d.shelter === f.shelter);
        li.hidden = !ok;
        if (ok) shown += 1;
      });
      $('#result-count').textContent = `Showing ${shown} of ${items.length} cats`;
      $('#no-results').hidden = shown !== 0;
      const q = new URLSearchParams();
      ['kids', 'cats', 'flat'].forEach((k) => { if (f[k]) q.set(k, '1'); });
      ['age', 'sex', 'shelter'].forEach((k) => { if (f[k]) q.set(k, f[k]); });
      setQuery(q);
    }

    form.addEventListener('change', apply);
    form.addEventListener('submit', (ev) => ev.preventDefault());
    form.addEventListener('reset', () => setTimeout(apply));
    $$('[data-reset-filters]').forEach((b) => b.addEventListener('click', () => form.reset()));
    apply();
  }

  // ---------------------------------------------------------------- Quiet Garden booking
  function initBooking() {
    const form = $('#booking-form');
    if (!form || !QUIET.reservation) return;
    const res = QUIET.reservation;
    const dayIds = Object.keys(res.hours);
    const slotList = $('#slot-list');
    const errors = $('#booking-errors');
    const confirmBox = $('#booking-confirmation');
    const params = new URLSearchParams(location.search);

    const catParam = params.get('cat');
    if (catParam && Array.from(form.elements.cat.options).some((o) => o.value === catParam)) form.elements.cat.value = catParam;
    const dayRadio = form.querySelector(`input[name="day"][value="${CSS.escape(params.get('day') || '')}"]`);
    if (dayRadio) dayRadio.checked = true;

    function slotsFor(day) {
      const [from, to] = res.hours[day].map(toMin);
      const out = [];
      for (let m = from; m + res.slotMinutes <= to; m += res.slotMinutes) {
        out.push({ index: out.length, start: fromMin(m), end: fromMin(m + res.slotMinutes) });
      }
      return out;
    }
    // Simulated bookings by other visitors so the demo shows realistic capacity (deterministic, no backend).
    const takenByOthers = (day, i) => (dayIds.indexOf(day) * 31 + i * 17) % (res.visitorsPerSlot + 1);
    const mine = (day, start) => getBookings().filter((b) => b.day === day && b.start === start).reduce((s, b) => s + b.size, 0);
    const placesLeft = (day, slot) => Math.max(0, res.visitorsPerSlot - takenByOthers(day, slot.index) - mine(day, slot.start));

    function renderSlots() {
      const day = form.elements.day.value;
      const checked = form.querySelector('input[name="slot"]:checked');
      const prev = checked ? checked.value : '';
      slotList.innerHTML = slotsFor(day).map((s) => {
        const left = placesLeft(day, s);
        const id = `slot-${day}-${s.start.replace(':', '')}`;
        return `<div><input type="radio" name="slot" id="${id}" value="${s.start}"${left === 0 ? ' disabled' : ''}${s.start === prev && left > 0 ? ' checked' : ''}>
<label for="${id}"><span>${s.start}–${s.end}</span><span class="slot-places">${left === 0 ? 'Full' : `${plural(left, 'place', 'places')} left`}</span></label></div>`;
      }).join('');
    }

    function setFieldError(input, message) {
      input.setAttribute('aria-invalid', message ? 'true' : 'false');
      const el = document.getElementById(`${input.id}-error`);
      if (el) { el.textContent = message; el.hidden = !message; }
    }

    form.addEventListener('change', (ev) => {
      if (ev.target.name === 'day') renderSlots();
    });

    errors.addEventListener('click', (ev) => {
      const a = ev.target.closest('a');
      if (!a) return;
      ev.preventDefault();
      const target = document.getElementById(a.hash.slice(1));
      if (target) target.focus();
    });

    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const day = form.elements.day.value;
      const slotInput = form.querySelector('input[name="slot"]:checked');
      const size = Number(form.elements.size.value);
      const name = form.elements.name.value.trim();
      const email = form.elements.email.value.trim();
      const problems = [];

      const slot = slotInput && slotsFor(day).find((s) => s.start === slotInput.value);
      if (!slot) {
        const first = slotList.querySelector('input:not(:disabled)');
        problems.push({ id: first ? first.id : 'slot-list', message: 'Choose a time slot.' });
      } else if (size > placesLeft(day, slot)) {
        const left = placesLeft(day, slot);
        problems.push({ id: 'b-size', message: `Only ${plural(left, 'place is', 'places are')} left at ${slot.start}. Choose fewer visitors or another slot.` });
      }
      const nameMsg = name ? '' : 'Enter your name.';
      const emailMsg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? '' : 'Enter a valid email address, for example jana@example.com.';
      setFieldError(form.elements.name, nameMsg);
      setFieldError(form.elements.email, emailMsg);
      if (nameMsg) problems.push({ id: 'b-name', message: nameMsg });
      if (emailMsg) problems.push({ id: 'b-email', message: emailMsg });

      if (problems.length) {
        errors.innerHTML = `<h2>Please fix ${problems.length === 1 ? 'this problem' : `these ${problems.length} problems`}</h2>
<ul>${problems.map((p) => `<li><a href="#${p.id}">${escapeHTML(p.message)}</a></li>`).join('')}</ul>`;
        errors.hidden = false;
        errors.focus();
        return;
      }
      errors.hidden = true;

      const cat = D.cats.find((c) => c.slug === form.elements.cat.value);
      // The email is only validated, not stored: this is a client-side demo.
      const booking = { id: `b${Date.now()}`, venueId: QUIET.id, day, start: slot.start, end: slot.end, size, name, catId: cat ? cat.id : null };
      store.set(BOOKINGS, [...getBookings(), booking]);
      const acc = getAccount();
      const clash = clashesWith(bookingItem(booking));
      confirmBox.innerHTML = `<h2 id="h-confirm">Your visit is booked</h2>
<p>Thank you, ${escapeHTML(name)}. See you in the Quiet Garden on <strong>${dayLong(day)}, ${slot.start}–${slot.end}</strong> (${plural(size, 'visitor', 'visitors')})${cat ? `, to meet <a href="${url.cat(cat)}">${escapeHTML(cat.name)}</a>` : ''}.</p>
<p>Please arrive 5 minutes early at the Quiet Garden gate in the eastern part of Letná Park. The reserved slot has been added to <a href="${ROOT}my-programme.html">My Programme</a>${acc ? ` and saved to your account (${escapeHTML(acc.email)})` : ''}.</p>
${clash.length ? `<p class="clash-note">Note: this visit overlaps with ${clash.map((c) => `<a href="${c.href}">${escapeHTML(c.title)}</a> (${hm(c.start)}–${hm(c.end)})`).join(' and ')} in your programme.</p>` : ''}`;
      confirmBox.hidden = false;
      confirmBox.focus();
      toast('Quiet Garden visit booked and added to My Programme.');
      refresh();
    });

    const acc = getAccount();
    if (acc) {
      if (!form.elements.name.value) form.elements.name.value = acc.name;
      if (!form.elements.email.value) form.elements.email.value = acc.email;
      const hint = $('#b-account-hint');
      if (hint) hint.innerHTML = `Signed in as <strong>${escapeHTML(acc.name)}</strong> – the visit will be saved to your account's My Programme.`;
    }

    document.addEventListener('mnau:change', () => { renderSlots(); renderBookings(); });
    renderSlots();
    renderBookings();
  }

  // ---------------------------------------------------------------- My Programme page
  function initMyProgramme() {
    const box = $('#my-events');
    const summary = $('#my-summary');
    const actions = $('.my-actions');
    if (!box) return;
    summary.tabIndex = -1;

    const accountBox = $('#my-account');
    function renderAccount() {
      if (!accountBox) return;
      const acc = getAccount();
      const next = encodeURIComponent('my-programme.html');
      accountBox.innerHTML = acc
        ? `<p><strong>Signed in as ${escapeHTML(acc.name)}</strong> (${escapeHTML(acc.email)}). Your programme is saved to your account. <a href="${ROOT}account.html">Account</a></p>`
        : `<p><strong>You are using My Programme as a guest.</strong> <a href="${ROOT}account.html?mode=login&amp;next=${next}">Log in</a> or <a href="${ROOT}account.html?mode=signup&amp;next=${next}">create an account</a> to keep your programme under your name – what you saved so far is moved to the account.</p>`;
      accountBox.classList.toggle('is-signed-in', !!acc);
    }

    function render() {
      const hadFocus = box.contains(document.activeElement);
      const events = getSaved().map((id) => EVENTS[id]);
      const bookings = getBookings();
      const items = planItems();
      const entries = [
        ...events.map((e) => ({ day: e.dayId, start: e.start, html: () => eventCardHTML(e, { showDay: false, clashes: clashesWith(eventItem(e), items) }) })),
        ...bookings.map((b) => ({ day: b.day, start: bookingStart(b), html: () => bookingCardHTML(b, { clashes: clashesWith(bookingItem(b), items) }) })),
      ].sort((a, b) => a.start.localeCompare(b.start));
      const clashing = items.filter((it) => clashesWith(it, items).length).length;

      renderAccount();
      if (!entries.length) {
        summary.innerHTML = '';
        box.innerHTML = `<div class="empty"><p><strong>Your programme is empty.</strong></p>
<p>Press <em>Save</em> on any event in the programme, or book a Quiet Garden visit, and it will appear here.</p>
<p><a class="btn btn-primary" href="${ROOT}programme.html">Browse the programme</a></p></div>`;
      } else {
        summary.innerHTML = `<p>You have <strong>${plural(events.length, 'saved event', 'saved events')}</strong> and <strong>${plural(bookings.length, 'Quiet Garden visit', 'Quiet Garden visits')}</strong>.
${clashing ? `<span class="clash-count">${clashing} items in your plan overlap – see the red notes.</span>` : 'No time clashes.'}</p>`;
        box.innerHTML = Object.keys(DAYS).filter((d) => entries.some((x) => x.day === d)).map((d) => `<section class="day-section" aria-labelledby="my-${d}">
<h2 id="my-${d}">${dayLong(d)}</h2>
<ol class="event-list">${entries.filter((x) => x.day === d).map((x) => `<li>${x.html()}</li>`).join('')}</ol>
</section>`).join('');
      }
      actions.hidden = !entries.length;
      updateButtons();
      if (hadFocus && !document.activeElement.closest('main')) summary.focus();
    }

    $('[data-ics-all]').addEventListener('click', () => {
      downloadICS(getSaved().map((id) => EVENTS[id]).sort(byStart), getBookings(), 'mnau-fest-my-programme.ics');
    });
    $('[data-print]').addEventListener('click', () => window.print());
    const clearBtn = $('[data-clear-all]');
    let disarm;
    clearBtn.addEventListener('click', () => {
      if (!clearBtn.classList.contains('is-armed')) {
        clearBtn.classList.add('is-armed');
        clearBtn.textContent = 'Press again to clear everything';
        disarm = setTimeout(() => { clearBtn.classList.remove('is-armed'); clearBtn.textContent = 'Clear all'; }, 5000);
        return;
      }
      clearTimeout(disarm);
      clearBtn.classList.remove('is-armed');
      clearBtn.textContent = 'Clear all';
      store.set(SAVED, []);
      store.set(BOOKINGS, []);
      toast('My Programme cleared.');
      refresh();
      summary.focus();
    });

    document.addEventListener('mnau:change', render);
    render();
  }

  // ---------------------------------------------------------------- account (simulated sign-up / log-in)
  function initAccount() {
    const outBox = $('#account-signed-out');
    const inBox = $('#account-signed-in');
    if (!outBox || !inBox) return;
    const params = new URLSearchParams(location.search);
    const nextParam = params.get('next') || '';
    const next = /^[a-z0-9-]+\.html$/.test(nextParam) ? nextParam : '';  // only local pages, no open redirect
    const validEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);

    function showErrors(form, problems) {
      const summaryBox = $('.error-summary', form);
      $$('input', form).forEach((input) => {
        const p = problems.find((x) => x.id === input.id);
        input.setAttribute('aria-invalid', p ? 'true' : 'false');
        const el = document.getElementById(`${input.id}-error`);
        if (el) { el.textContent = p ? p.message : ''; el.hidden = !p; }
      });
      if (!problems.length) { summaryBox.hidden = true; return false; }
      summaryBox.innerHTML = `<h2>Please fix ${problems.length === 1 ? 'this problem' : `these ${problems.length} problems`}</h2>
<ul>${problems.map((p) => `<li><a href="#${p.id}">${escapeHTML(p.message)}</a></li>`).join('')}</ul>`;
      summaryBox.hidden = false;
      summaryBox.focus();
      return true;
    }

    function finish(message) {
      toast(message);
      refresh();
      if (next) { location.href = ROOT + next; return; }
      render();
      $('#h-signed-in').focus();
    }

    function render() {
      const acc = getAccount();
      outBox.hidden = !!acc;
      inBox.hidden = !acc;
      if (acc) {
        $('#acc-name').textContent = acc.name;
        $('#acc-email').textContent = acc.email;
        $('#acc-plan').textContent = `${plural(getSaved().length, 'saved event', 'saved events')} and ${plural(getBookings().length, 'Quiet Garden visit', 'Quiet Garden visits')}`;
      }
    }

    $$('.error-summary').forEach((box) => box.addEventListener('click', (ev) => {
      const a = ev.target.closest('a');
      if (!a) return;
      ev.preventDefault();
      const target = document.getElementById(a.hash.slice(1));
      if (target) target.focus();
    }));

    $('#signup-form').addEventListener('submit', (ev) => {
      ev.preventDefault();
      const f = ev.target.elements;
      const name = f.name.value.trim();
      const email = f.email.value.trim().toLowerCase();
      const problems = [];
      if (!name) problems.push({ id: 'su-name', message: 'Enter your name.' });
      if (!validEmail(email)) problems.push({ id: 'su-email', message: 'Enter a valid email address, for example jana@example.com.' });
      else if (getUsers()[email]) problems.push({ id: 'su-email', message: 'An account with this email already exists. Log in instead.' });
      if (f.password.value.length < 8) problems.push({ id: 'su-password', message: 'Use a password with at least 8 characters.' });
      if (showErrors(ev.target, problems)) return;
      const users = getUsers();
      users[email] = { name, createdAt: new Date().toISOString(), plan: { saved: [], bookings: [] } };
      store.set(USERS, users);
      signIn(email);
      ev.target.reset();
      finish(`Account created. Welcome, ${name}!`);
    });

    $('#login-form').addEventListener('submit', (ev) => {
      ev.preventDefault();
      const f = ev.target.elements;
      const email = f.email.value.trim().toLowerCase();
      const problems = [];
      if (!validEmail(email)) problems.push({ id: 'li-email', message: 'Enter a valid email address.' });
      else if (!getUsers()[email]) problems.push({ id: 'li-email', message: 'There is no account with this email in this browser. Create an account first.' });
      if (f.password.value.length < 8) problems.push({ id: 'li-password', message: 'Enter your password (at least 8 characters).' });
      if (showErrors(ev.target, problems)) return;
      signIn(email);
      ev.target.reset();
      finish(`Signed in as ${getAccount().name}.`);
    });

    $('[data-sign-out]').addEventListener('click', () => {
      signOut();
      toast('You are signed out. Your programme stays saved in your account.');
      refresh();
      render();
      $('#h-account').focus();
    });

    const mode = params.get('mode');
    render();
    if (!getAccount() && (mode === 'login' || mode === 'signup')) {
      const target = $(mode === 'login' ? '#li-email' : '#su-name');
      if (target) target.focus();
    }
    document.addEventListener('mnau:change', render);
  }

  // ---------------------------------------------------------------- search
  const INFO_PAGES = [
    { title: 'Log in or create an account', url: 'account.html', text: 'account log in login sign up signup register profile my programme' },
    { title: 'Tickets', url: 'info.html#tickets', text: 'tickets prices price cost day pass weekend family children free gate CZK buy' },
    { title: 'Opening hours', url: 'info.html#hours', text: 'opening hours times when open close' },
    { title: 'Getting there', url: 'info.html#getting-there', text: 'getting there transport tram metro Hradcanska Letenske namesti address directions bike car parking' },
    { title: 'Rules & cat welfare', url: 'info.html#rules', text: 'rules bring my cat own cats pets dogs allowed not admitted welfare' },
    { title: 'Accessibility', url: 'info.html#accessibility', text: 'accessibility wheelchair step-free toilets assistance dog disability' },
    { title: 'Food & facilities', url: 'info.html#facilities', text: 'food drinks vegan vegetarian water toilets first aid vet info desk lost found' },
    { title: 'Frequently asked questions', url: 'info.html#faq', text: 'faq questions rain weather workshop registration children adopt same day' },
    { title: 'Book a Quiet Garden visit', url: 'adopt/quiet-garden.html', text: 'book booking reservation quiet garden visit meet cats slot' },
    { title: 'Venues & map', url: 'venues.html', text: 'map venues stages where location letna park' },
    { title: 'About & cat welfare charter', url: 'about.html', text: 'about story charter contact press organiser partners shelters' },
  ];

  function highlight(text, tokens) {
    const chars = Array.from(text);
    const flat = chars.map((c) => { const n = norm(c); return n.length === 1 ? n : (n[0] || ' '); }).join('');
    const marked = new Array(chars.length).fill(false);
    tokens.forEach((t) => {
      for (let i = flat.indexOf(t); i !== -1; i = flat.indexOf(t, i + 1)) {
        for (let k = i; k < i + t.length; k += 1) marked[k] = true;
      }
    });
    let out = '';
    let open = false;
    chars.forEach((c, i) => {
      if (marked[i] !== open) { out += open ? '</mark>' : '<mark>'; open = marked[i]; }
      out += escapeHTML(c);
    });
    return open ? `${out}</mark>` : out;
  }

  function initSearch() {
    const form = $('#search-form');
    const input = $('#q');
    const status = $('#search-status');
    const out = $('#search-results');
    if (!form) return;

    const entries = [
      ...D.performers.map((p) => ({
        group: 'Performers', title: p.name, url: url.performer(p), meta: `${L.type[p.type]} · ${p.origin}`, snippet: p.bio,
        key: norm(p.name), text: norm([p.name, p.bio, p.origin, L.type[p.type], ...p.tags].join(' ')),
      })),
      ...D.programme.map((e) => ({
        group: 'Programme', title: e.title, url: url.event(e), meta: `${dayShort(e.dayId)}, ${hm(e.start)} · ${VENUES[e.venueId].name}`, snippet: e.description,
        key: norm(e.title),
        text: norm([e.title, e.description, ...e.performerIds.map((id) => PERFORMERS[id].name), VENUES[e.venueId].name,
          L.category[e.category], L.audience[e.audience], L.language[e.language], DAYS[e.dayId].label].join(' ')),
      })),
      ...D.cats.map((c) => ({
        group: 'Cats for adoption', title: c.name, url: url.cat(c), meta: `${plural(c.ageYears, 'year', 'years')} · ${c.sex} · ${c.coat}`, snippet: c.story,
        key: norm(c.name),
        text: norm([c.name, 'cat adopt adoption', c.coat, c.sex, c.ageYears < 2 ? 'kitten young' : c.ageYears >= 10 ? 'senior old' : 'adult',
          ...c.temperament, c.story, SHELTERS[c.shelterId].name, c.goodWithKids ? 'good with kids children' : '',
          c.apartmentSuitable ? 'flat apartment indoor' : ''].join(' ')),
      })),
      ...INFO_PAGES.map((p) => ({
        group: 'Visitor information', title: p.title, url: ROOT + p.url, meta: '', snippet: '', key: norm(p.title), text: norm(`${p.title} ${p.text}`),
      })),
    ];
    const groups = ['Performers', 'Programme', 'Cats for adoption', 'Visitor information'];

    function run(raw) {
      const query = raw.trim();
      const tokens = norm(query).split(/[^a-z0-9]+/).filter(Boolean);
      const q = new URLSearchParams();
      if (query) q.set('q', query);
      setQuery(q);
      if (!tokens.length) { status.textContent = ''; out.innerHTML = ''; return; }
      const hits = entries
        .filter((item) => tokens.every((t) => item.text.includes(t)))
        .map((item) => ({ ...item, score: tokens.reduce((s, t) => s + (item.key.includes(t) ? 3 : 1), 0) }));
      status.textContent = hits.length
        ? `${plural(hits.length, 'result', 'results')} for “${query}”`
        : `No results for “${query}”. Check the spelling or try one of the popular searches.`;
      out.innerHTML = groups.map((g, gi) => {
        const list = hits.filter((h) => h.group === g).sort((a, b) => b.score - a.score);
        if (!list.length) return '';
        return `<section class="search-group" aria-labelledby="sg-${gi}"><h2 id="sg-${gi}">${g} (${list.length})</h2>
<ul class="result-list">${list.map((h) => `<li class="result"><h3><a href="${h.url}">${highlight(h.title, tokens)}</a></h3>${h.meta ? `<p>${escapeHTML(h.meta)}</p>` : ''}${h.snippet ? `<p>${highlight(h.snippet, tokens)}</p>` : ''}</li>`).join('')}</ul></section>`;
      }).join('');
    }

    const initial = new URLSearchParams(location.search).get('q') || '';
    input.value = initial;
    form.addEventListener('submit', (ev) => { ev.preventDefault(); run(input.value); });
    input.addEventListener('input', debounce(() => run(input.value), 300));
    run(initial);
    if (!initial) input.focus();
  }

  // ---------------------------------------------------------------- global listeners & start
  document.addEventListener('click', (ev) => {
    const save = ev.target.closest('[data-save]');
    if (save) {
      toggleSaved(save.dataset.save);
      if (save.classList.contains('is-saved')) replayAnimation(save, 'is-popping');
      return;
    }
    const ics = ev.target.closest('[data-ics]');
    if (ics) { downloadICS([EVENTS[ics.dataset.ics]], [], `mnau-fest-${ics.dataset.ics}.ics`); return; }
    const cancel = ev.target.closest('[data-cancel-booking]');
    if (cancel) cancelBooking(cancel.dataset.cancelBooking);
  });

  window.addEventListener('storage', (ev) => {
    if ([SAVED, BOOKINGS, ACCOUNT, USERS].includes(ev.key)) { delete memory[ev.key]; refresh(); }
  });

  initNav();
  const pages = {
    home: initHome, programme: initProgramme, performers: initPerformers, adopt: initAdopt,
    quiet: initBooking, my: initMyProgramme, search: initSearch, account: initAccount,
  };
  if (pages[PAGE]) pages[PAGE]();
  updateButtons();
})();
