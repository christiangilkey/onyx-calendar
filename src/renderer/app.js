/* global FullCalendar, onyx */
(() => {
  'use strict';

  // Titles, notes and locations come from outside calendars, so they are only
  // ever written with text nodes (h() below), never as HTML.

  const ICONS = {
    sticky: '<path d="M5 4h14a1 1 0 0 1 1 1v9l-6 6H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"/><path d="M14 20v-5a1 1 0 0 1 1-1h5"/>',
    bridge: '<path d="M2 17h20"/><path d="M4 17v-2.5a8 6 0 0 1 16 0V17"/><path d="M8 17v-4.5M12 17v-5.5M16 17v-4.5"/>',
    pencil: '<path d="M4 20h4L18.5 9.5a2.1 2.1 0 0 0-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>',
    eraser: '<path d="M9 20h11"/><path d="M4.7 14.7l9-9a2 2 0 0 1 2.8 0l3 3a2 2 0 0 1 0 2.8L12.2 18.8H8.8l-4.1-4.1a.6.6 0 0 1 0-.9z"/><path d="M9.6 9.8l5 5"/>',
    hand: '<path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V12"/><path d="M11 11.5V5a1.5 1.5 0 0 1 3 0v6.5"/><path d="M14 11.5V7a1.5 1.5 0 0 1 3 0v7a6 6 0 0 1-6 6h-.6a6 6 0 0 1-4.6-2.2L4 14.6a1.5 1.5 0 0 1 2.3-1.9L8 14.5"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    // 1.144.0: a whiteboard on its stand, with a marker line drawn on it.
    board: '<rect x="3" y="3.5" width="18" height="12.5" rx="1.8"/><path d="M6.8 11.5c1.4-2.6 2.6-3 3.6-1.2s2.4 1.6 3.7-.6 2.4-2 3.1-.9"/><path d="M12 16v2.2M8.5 21l2.2-4.8M15.5 21l-2.2-4.8"/>',
    unstick: '<path d="M13.5 2.5 5 13.5h6l-1 8 8.5-11h-6z"/>',
    wave: '<path d="M2 10c2.5 0 2.5-3 5-3s2.5 3 5 3 2.5-3 5-3 2.5 3 5 3"/><path d="M2 16c2.5 0 2.5-3 5-3s2.5 3 5 3 2.5-3 5-3 2.5 3 5 3"/>',
    waves: '<path d="M3 8c1.5-1.5 3-1.5 4.5 0s3 1.5 4.5 0 3-1.5 4.5 0 3 1.5 4.5 0"/><path d="M3 13c1.5-1.5 3-1.5 4.5 0s3 1.5 4.5 0 3-1.5 4.5 0 3 1.5 4.5 0"/><path d="M3 18c1.5-1.5 3-1.5 4.5 0s3 1.5 4.5 0 3-1.5 4.5 0 3 1.5 4.5 0"/>',
    left: '<path d="M15 6l-6 6 6 6"/>',
    right: '<path d="M9 6l6 6-6 6"/>',
    down: '<path d="M6 9l6 6 6-6"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/>',
    sliders: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.4"/><circle cx="8" cy="17" r="2.4"/>',
    tasks: '<rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="M8.5 12.3l2.4 2.4 4.6-5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    phone: '<path d="M6.5 3.5h3l1.5 4-2 1.5a12 12 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2z"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    inbox: '<path d="M4 13.5l2.3-6.9A2.3 2.3 0 0 1 8.5 5h7a2.3 2.3 0 0 1 2.2 1.6l2.3 6.9V17.7A2.3 2.3 0 0 1 17.7 20H6.3A2.3 2.3 0 0 1 4 17.7z"/><path d="M4 13.5h4.6l1.3 2.2h4.2l1.3-2.2H20"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    sparkles: '<path d="M10 3l1.7 4.6L16.5 9.3l-4.8 1.7L10 15.6 8.3 11 3.5 9.3l4.8-1.7z"/><path d="M18 14l.9 2.1 2.1.9-2.1.9L18 20l-.9-2.1-2.1-.9 2.1-.9z"/>',
    // Adaptive Add: a day with blocks fitted into its free time.
    fit: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M7.5 8h5"/><path d="M7.5 12h9"/><path d="M7.5 16h3"/><path d="M14 16h2.5"/>',
    car: '<path d="M5 16.5V12l1.8-4.6A1.5 1.5 0 0 1 8.2 6.5h7.6a1.5 1.5 0 0 1 1.4.9L19 12v4.5"/><path d="M4 16.5h16M5 12h14"/><circle cx="8" cy="16.5" r="1.7"/><circle cx="16" cy="16.5" r="1.7"/>',
    flag: '<path d="M5.5 21V4"/><path d="M5.5 4.5h11.5l-2.4 3.8 2.4 3.8H5.5"/>',
    stove: '<rect x="3.5" y="9" width="17" height="11.5" rx="2"/><circle cx="8.5" cy="14.5" r="2.2"/><circle cx="15.5" cy="14.5" r="2.2"/><path d="M8 3.5c-.8 1 .8 1.8 0 3M12 3c-.8 1 .8 1.8 0 3M16 3.5c-.8 1 .8 1.8 0 3"/>',
    repeat: '<path d="M4.5 10.5a6.5 6.5 0 0 1 11.3-3.8L18 9"/><path d="M18 4.5V9h-4.5"/><path d="M19.5 13.5a6.5 6.5 0 0 1-11.3 3.8L6 15"/><path d="M6 19.5V15h4.5"/>',
    news: '<rect x="3.5" y="4.5" width="17" height="12.5" rx="2.5"/><path d="M8.5 20.5h7M12 17v3.5"/><path d="M10.2 8.3l4.3 2.45-4.3 2.45z"/>',
    play: '<path d="M7 4.8v14.4L19 12z"/>',
    next: '<path d="M6 5.5v13l9-6.5z"/><path d="M18 5.5v13"/>',
    archive: '<rect x="3.5" y="4.5" width="17" height="4.5" rx="1.5"/><path d="M5.5 9v9.5a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5V9M10 13h4"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/>',
    moon: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>',
    bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    hammer: '<path d="M13.6 3.6l6.8 6.8-2.6 2.6-6.8-6.8z"/><path d="M12.3 8.8 4.1 17a1.8 1.8 0 0 0 2.6 2.6l8.2-8.2"/>',
    leave: '<path d="M10 4h8v16h-8"/><path d="M4 12h9M10 9l3 3-3 3"/>',
    'bell-off': '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0M4 4l16 16"/>',
    calendar: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>',
    note: '<path d="M5 6h14M5 11h14M5 16h9"/>',
    lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
    pin: '<path d="M12 21s6.5-5.6 6.5-10.5a6.5 6.5 0 0 0-13 0C5.5 15.4 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.3"/>',
    tag: '<path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.5 1.5 0 0 1 0 2.1l-6.3 6.3a1.5 1.5 0 0 1-2.1 0z"/><circle cx="8" cy="8" r="1.4"/>',
    graph: '<circle cx="12" cy="12" r="2.6"/><circle cx="5" cy="6" r="1.8"/><circle cx="19" cy="7" r="1.8"/><circle cx="17.5" cy="18.5" r="1.8"/><circle cx="5.5" cy="17" r="1.8"/><path d="M6.5 7l3.6 3.4M17.4 7.9l-3.3 2.6M16.3 17.2l-2.4-3.2M7.1 16l2.7-2.2"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    device: '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/>',
    target: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.5"/>',
    ban: '<circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.3 3.9 5.1 3.9 8.5s-1.3 6.2-3.9 8.5c-2.6-2.3-3.9-5.1-3.9-8.5s1.3-6.2 3.9-8.5z"/>',
    link: '<path d="M14 5h5v5M19 5l-8 8M11 7H6v11h11v-5"/>',
    update: '<path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/><path d="M12 8v6M9.5 11.5L12 14l2.5-2.5"/>',
    camera: '<path d="M4 8.5A2.5 2.5 0 0 1 6.5 6H8l1.5-2h5L16 6h1.5A2.5 2.5 0 0 1 20 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5z"/><circle cx="12" cy="12.5" r="3.5"/>',
    shield: '<path d="M12 3.5l7 2.8v5.2c0 4.3-2.9 7.6-7 9-4.1-1.4-7-4.7-7-9V6.3z"/><path d="M9 12.2l2.2 2.2 4-4.3"/>',
    cloudoff: '<path d="M8 18.5h8.5a3.8 3.8 0 0 0 1.6-7.2M15.6 7.1A5.5 5.5 0 0 0 7.7 9a4.8 4.8 0 0 0-.4 9.4"/><path d="M4 4l16 16"/>',
    pin: '<path d="M12 21s-6-5.4-6-10.5a6 6 0 0 1 12 0C18 15.6 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.2"/>',
    monitor: '<rect x="3.5" y="4.5" width="17" height="11.5" rx="2"/><path d="M9 20h6M12 16v4"/>',
    grip: '<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01"/>',
    drop: '<path d="M12 3.5s-6 6.6-6 11a6 6 0 0 0 12 0c0-4.4-6-11-6-11z"/>',
    send: '<path d="M20.5 3.5L3.5 10.6l6.8 2.6 2.6 6.8z"/><path d="M10.3 13.2l4.4-4.4"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    qr: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><rect x="8" y="8" width="3" height="3"/><rect x="13" y="8" width="3" height="3"/><rect x="8" y="13" width="3" height="3"/><path d="M13 13h3v3"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0"/><path d="M12 17.5V21"/>',
  };
  const COLORS = ['#8b7cff', '#4aa8ff', '#3fd0c9', '#5fd38d', '#f5b83d', '#ff9f4a', '#ff6b6b', '#ff7eb6', '#b9b9c2'];
  const PROVIDER = { google: 'Google', microsoft: 'Outlook', ics: 'Link', sheet: 'Sheet', local: 'Local' };

  const $ = (sel, root = document) => root.querySelector(sel);

  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v === false || v == null) continue;
      if (k === 'class') el.className = v;
      else if (k === 'css') for (const [name, val] of Object.entries(v)) el.style.setProperty(name, val);
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k in el && k !== 'list') el[k] = v; // an input's `list` can only be set as an attribute
      else el.setAttribute(k, v);
    }
    for (const kid of kids.flat(Infinity)) {
      if (kid != null && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    }
    return el;
  }

  function icon(name) {
    const el = h('span', { class: 'ico' });
    el.innerHTML = `<svg viewBox="0 0 24 24">${ICONS[name]}</svg>`; // constant markup from ICONS only
    return el;
  }

  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const hm = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const fromYmd = (s) => new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
  const toDate = (v) => (v.length === 10 ? fromYmd(v) : new Date(v));
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, d.getHours(), d.getMinutes());
  const at = (date, time) => { const d = fromYmd(date); const [hh, mm] = time.split(':').map(Number); d.setHours(hh, mm, 0, 0); return d; };
  const sameDay = (a, b) => ymd(a) === ymd(b);

  let S = null;          // app state from the main process
  let calendar = null;   // FullCalendar instance
  let tasks = [];
  let goals = [];        // long-term goals with their steps and progress (goals.js)
  let forceNext = false; // next event fetch bypasses the cache
  let miniMonth = new Date();
  let closePopover = () => {};
  const tagFilter = new Set(); // tags picked in the sidebar: everything else is dimmed
  // The Android app (remote.js) and narrow windows get the phone layout.
  // Onyx on the web goes by the screen: a phone's layout on a phone, the PC's on a wide window.
  const MOBILE = (!!onyx.isPhone && !onyx.isWeb) || matchMedia('(max-width: 760px)').matches;
  // Where Onyx on the web lives: built by scripts/build-web.js and published to GitHub Pages with each release.
  const WEB_APP = 'https://christiangilkey.github.io/onyx-calendar/';

  // ------------------------------------------------------------ tags

  const tagInfo = (name) => S.tags.find((t) => t.name.toLowerCase() === String(name).toLowerCase());
  const tagColor = (name) => tagInfo(name)?.color || '#8b7cff';
  const matchesFilter = (tags) => !tagFilter.size || (tags || []).some((t) => tagFilter.has(t.toLowerCase()));

  async function reloadTags() {
    try {
      S.tags = (await onyx.state()).tags;
    } catch { /* keep the old list */ }
    renderSidebar();
    if (graph.on) renderClusters(); // the Clusters tab lists the tags too
  }

  /**
   * A row of tag chips with a text box to add more. get() returns the tags; toggle(name)
   * adds or removes one; onChange(tags) runs whenever they change.
   */
  function tagField(initial, onChange) {
    let tags = [...(initial || [])];
    const input = h('input', { type: 'text', placeholder: tags.length ? 'Add tag' : 'Add tags…', spellcheck: false, autocomplete: 'off' });
    const chips = h('span', { class: 'chips' });
    // Existing tags to tap, shown while typing (the browser's own suggestion list draws
    // badly in the Android app, so this is ours). Filtered by what is typed.
    const suggest = h('div', { class: 'tag-suggest', hidden: true });
    const box = h('div', { class: 'tags-field', onclick: () => input.focus() }, chips, input, suggest);
    const has = (name) => tags.some((x) => x.toLowerCase() === name.toLowerCase());
    const showSuggestions = () => {
      const q = input.value.replace(/^#+/, '').trim().toLowerCase();
      const list = S.tags.filter((t) => !has(t.name) && (!q || t.name.toLowerCase().includes(q))).slice(0, 12);
      suggest.hidden = !list.length || document.activeElement !== input;
      suggest.replaceChildren(...list.map((t) => h('button', {
        type: 'button', class: 'tag-pick', css: { '--t': t.color },
        onpointerdown: (e) => e.preventDefault(), // keep the keyboard up
        onclick: (e) => { e.stopPropagation(); tags.push(t.name); input.value = ''; draw(); showSuggestions(); },
      }, `#${t.name}`)));
    };
    input.addEventListener('focus', showSuggestions);
    input.addEventListener('input', showSuggestions);
    input.addEventListener('blur', () => { suggest.hidden = true; });
    const draw = () => {
      chips.replaceChildren(...tags.map((t) => h('span', { class: 'chip', css: { '--t': tagColor(t) } }, `#${t}`,
        h('button', { type: 'button', title: 'Remove tag', onclick: (e) => { e.stopPropagation(); tags = tags.filter((x) => x !== t); draw(); } }, icon('x')))));
      input.placeholder = tags.length ? 'Add tag' : 'Add tags…';
      onChange?.(tags);
    };
    const add = () => {
      for (const part of input.value.split(',')) {
        const t = part.replace(/^#+/, '').trim();
        if (t && !tags.some((x) => x.toLowerCase() === t.toLowerCase())) tags.push(tagInfo(t)?.name || t);
      }
      input.value = '';
      draw();
    };
    input.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ',' || e.key === 'Tab') && input.value.trim()) { e.preventDefault(); e.stopPropagation(); add(); }
      else if (e.key === 'Backspace' && !input.value && tags.length) { tags.pop(); draw(); }
    });
    draw();
    const toggle = (name) => {
      const has = tags.some((x) => x.toLowerCase() === name.toLowerCase());
      tags = has ? tags.filter((x) => x.toLowerCase() !== name.toLowerCase()) : [...tags, name];
      draw();
    };
    return { el: box, input, toggle, get: () => { if (input.value.trim()) add(); return tags; } };
  }

  const sameTags = (a, b) => (a || []).join('\n') === (b || []).join('\n');

  // ------------------------------------------------------------ pomodoro
  // A block of time split into work and rest chunks (hub.js setPomodoro). The calendar
  // draws the chunks inside the block, and the top bar runs the timer while it is on.

  /** The chunks of a block `total` minutes long: [{ kind: 'work'|'rest', from, to }] in minutes (focus-plan.js). */
  function pomodoroChunks(total, p) {
    return OnyxFocus.pomodoroChunks(total, p);
  }
  const chunkSummary = (total, p) => {
    const chunks = pomodoroChunks(total, p);
    const work = chunks.filter((c) => c.kind === 'work').length;
    const rest = chunks.length - work;
    return `${work} × ${p.work} min work${rest ? `, ${rest} × ${p.rest} min rest` : ''}`;
  };

  /**
   * The Pomodoro switch and its work / rest lengths (and, for a task, how long it runs).
   * `duration()` gives the block's minutes for the summary line.
   */
  function pomodoroField(cfg, { length = false, duration = () => 60, extra = [] } = {}) {
    const pick = (values, value, unit = 'min') => {
      const all = [...new Set([...values, value])].sort((a, b) => a - b);
      const sel = h('select', null, all.map((v) => h('option', { value: v }, `${v} ${unit}`)));
      sel.value = String(value);
      return sel;
    };
    const on = h('input', { type: 'checkbox', checked: !!cfg });
    const work = pick([15, 20, 25, 30, 45, 50, 60, 90], cfg?.work || 25);
    const rest = pick([3, 5, 10, 15, 20, 30], cfg?.rest || 5);
    const len = length && pick([30, 45, 60, 90, 120, 150, 180, 240], cfg?.minutes || 60);
    const summary = h('small', { class: 'pomo-summary' });
    // What to do on a break, written by you: each break shows the next one. A new pomodoro starts from the last list you wrote.
    const lastIdeas = (() => { try { return localStorage.getItem('onyx.break-ideas') || ''; } catch { return ''; } })();
    const ideas = h('textarea', { class: 'pomo-ideas', rows: 2, spellcheck: true, placeholder: 'Break ideas: stretch, drink water, walk to the window…',
      title: 'What to do on a break. Separate them with commas or new lines; each break shows the next one.',
      value: cfg ? (cfg.activities || []).join(', ') : lastIdeas });
    const body = h('div', { class: 'pomo-opts' }, ...extra, h('span', null, 'Work'), work, h('span', null, 'Rest'), rest, len && h('span', null, 'for'), len, ideas);
    const get = () => {
      if (!on.checked) return null;
      const acts = OnyxFocus.parseActivities(ideas.value);
      return { work: +work.value, rest: +rest.value, ...(len ? { minutes: +len.value } : {}), ...(acts.length ? { activities: acts } : {}) };
    };
    const sync = () => {
      body.hidden = !on.checked;
      const p = get();
      summary.textContent = p ? chunkSummary(len ? p.minutes : duration(), p) : 'Split it into work and rest chunks, with a timer in the top bar';
    };
    for (const el of [on, work, rest, len].filter(Boolean)) el.addEventListener('change', sync);
    ideas.addEventListener('change', () => { try { localStorage.setItem('onyx.break-ideas', ideas.value); } catch { /* this visit only */ } });
    sync();
    const el = h('div', { class: 'pomo-field' }, h('label', { class: 'check' }, on, h('b', null, 'Pomodoro')), body, summary);
    return { el, get, sync };
  }
  const samePomodoro = (a, b) => JSON.stringify(a || null) === JSON.stringify(b || null);

  // ---- the timer in the top bar: starts by itself when a pomodoro block's time comes

  const pomoRun = { blocks: [], key: '', dismissed: new Set(), parts: null, loading: false };

  /**
   * On the phone: the alarms coming up, handed to Android's alarm clock, which wakes the phone
   * and rings until a button is pressed. Each start ("Alarm as things start"), and the call time
   * of each entry whose escalation is Alarm.
   */
  let handedAlarms = '';
  function handAlarms(items) {
    if (!onyx.isPhone || !onyx.setAlarms) return;
    const now = Date.now();
    const list = [];
    for (const e of items) {
      const start = new Date(e.start).getTime();
      const base = { id: e.id, title: e.title, start, kind: e.kind };
      if (start > now) list.push({ ...base, at: start, why: 'start' });
      if (!e.callAck) {
        for (const a of e.piAlerts || []) {
          if (a.kind !== 'alarm') continue; // an alarm among its escalation's modes: the phone rings for it
          const at = new Date(a.at).getTime();
          if (at > now) list.push({ ...base, at, why: 'alarm' });
        }
      }
    }
    const f = focus.s;
    if (f && f.phase === 'focus' && f.plannedEnd > now) {
      list.push({ id: 'hyperfocus-stop', title: `Hyperfocus stop: ${f.goal}`, start: f.plannedEnd, kind: 'event', at: f.plannedEnd, why: 'alarm' });
    }
    list.sort((a, b) => a.at - b.at);
    // Wake-up and bedtime (1.148.0): every day, rung by the phone itself (daily: it works out the next one).
    const days = dayAlarmsOf(S?.settings);
    const daily = [['wake', 'Wake up'], ['sleep', 'Bedtime']].filter(([k]) => days[k].on)
      .map(([k, title]) => { const at = nextDaily(days[k].at); return { id: `day-${k}`, title, kind: k, daily: days[k].at, start: at, at, why: 'alarm', ...(days[k].note ? { note: days[k].note } : {}) }; });
    const send = [...daily, ...list.slice(0, 40 - daily.length)];
    const key = JSON.stringify(send);
    if (key === handedAlarms) return;
    handedAlarms = key;
    onyx.setAlarms(send).catch(() => { handedAlarms = ''; });
  }

  /** The wake-up and bedtime alarms as set (Settings > General), off unless switched on. */
  function dayAlarmsOf(s) {
    const d = s?.dayAlarms || {};
    const one = (k, at) => {
      const c = { on: false, at, ...d[k] };
      return { on: c.on === true, at: /^\d{1,2}:\d{2}$/.test(c.at) ? c.at : at, note: typeof c.note === 'string' ? c.note.trim().slice(0, 600) : '' };
    };
    return { wake: one('wake', '06:00'), sleep: one('sleep', '23:00') };
  }

  /** The next time it is HH:MM, in ms. */
  function nextDaily(at) {
    const [hh, mm] = at.split(':').map(Number);
    const d = new Date();
    d.setHours(hh, mm, 0, 0);
    if (d.getTime() <= Date.now()) d.setDate(d.getDate() + 1);
    return d.getTime();
  }

  // ---- the wake-up and bedtime lines (1.150.0): straight across the whole time grid, every day, at the times set,
  // red for the morning and purple for the night. Drag one to move its time (in 15-minute steps; on a phone, by
  // its chip in the hours); click it for its alarm, the morning note and the review it opens.
  const DAY_LINES = [['wake', 'Wake up', 'sun'], ['sleep', 'Bedtime', 'moon']];
  const dayLine = { picked: null, drag: null, queued: false };
  const DAY_LINE_SNAP = 15;
  const lineMinutes = (t) => { const [hh, mm] = t.split(':').map(Number); return hh * 60 + mm; };
  const lineTime = (m) => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;
  const lineClock = (m) => new Date(2000, 0, 1, Math.floor(m / 60), m % 60).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: !!S?.settings?.hour12 });
  const dayLinesOn = () => S?.settings?.dayLines !== false;

  /** Where the time grid's midnight is (px from the top of its body) and how tall a minute is, or null. */
  function gridScale(body) {
    const lane0 = body.querySelector('.fc-timegrid-slot-lane[data-time="00:00:00"]'), lane12 = body.querySelector('.fc-timegrid-slot-lane[data-time="12:00:00"]');
    if (!lane0 || !lane12) return null;
    const b = body.getBoundingClientRect().top, t0 = lane0.getBoundingClientRect().top;
    return { top0: t0 - b, perMin: (lane12.getBoundingClientRect().top - t0) / 720 };
  }

  function queueDayLines() {
    if (dayLine.queued) return;
    dayLine.queued = true;
    // A timer, not an animation frame: those wait while the window is hidden, and the lines would be missing on its return.
    setTimeout(() => { dayLine.queued = false; drawDayLines(); }, 0);
  }

  function drawDayLines() {
    const body = $('#calendar .fc-timegrid-body');
    for (const el of document.querySelectorAll('#calendar .day-line')) if (!body || !dayLinesOn() || el.parentNode !== body) el.remove();
    if (!body || !dayLinesOn() || !S) return;
    const g = gridScale(body);
    if (!g) return;
    const axis = body.querySelector('.fc-timegrid-slot-label')?.getBoundingClientRect().width || 48;
    const d = dayAlarmsOf(S.settings);
    for (const [kind, label, ic] of DAY_LINES) {
      let el = body.querySelector(`.day-line[data-kind="${kind}"]`);
      if (!el) { el = makeDayLine(kind, label, ic); body.append(el); }
      const m = dayLine.drag?.kind === kind ? dayLine.drag.minutes : lineMinutes(d[kind].at);
      el.style.top = `${g.top0 + m * g.perMin}px`;
      el.style.setProperty('--axis-w', `${axis}px`);
      el.classList.toggle('off', !d[kind].on);
      el.classList.toggle('picked', dayLine.picked === kind);
      el.classList.toggle('moving', dayLine.drag?.kind === kind);
      el.querySelector('.day-line-time').textContent = lineClock(m).replace(/\s?[AP]M$/i, ''); // the sun or moon says which half of the day
      el.querySelector('.day-line-name').textContent = `${label}${d[kind].on ? '' : ' · alarm off'}`;
      el.title = `${label}, every day at ${lineClock(m)}${d[kind].on ? '' : ' (its alarm is off)'}. Drag to change it, click for its alarm and review.`;
    }
  }

  function makeDayLine(kind, label, ic) {
    const el = h('div', { class: `day-line day-line-${kind}`, 'data-kind': kind, tabindex: 0, role: 'button', 'aria-label': label },
      h('span', { class: 'day-line-chip' }, icon(ic), h('span', { class: 'day-line-time' })),
      h('span', { class: 'day-line-name' }, label));
    // The calendar's own presses (a new block dragged out, a click that opens one, the swipe to another week) are not this line's.
    for (const type of ['mousedown', 'touchstart', 'click', 'dblclick', 'contextmenu']) el.addEventListener(type, (e) => e.stopPropagation());
    el.addEventListener('pointerdown', (e) => dayLineDown(e, kind, el));
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDayLine(kind, el); } });
    return el;
  }

  function dayLineDown(e, kind, el) {
    if (e.button) return;
    e.stopPropagation();
    const body = el.parentNode;
    const g = body && gridScale(body);
    if (!g) return;
    // On a touch screen the line itself scrolls the day like the rest of it (a tap picks it); its chip in the hours is what drags.
    const byChip = !!e.target.closest('.day-line-chip');
    const touch = e.pointerType === 'touch';
    const from = lineMinutes(dayAlarmsOf(S.settings)[kind].at);
    const scroller = body.closest('.fc-scroller');
    const grab = e.clientY - (body.getBoundingClientRect().top + g.top0 + from * g.perMin);
    const drag = { kind, from, minutes: from, moved: false, x: e.clientX, y: e.clientY };
    if (!touch || byChip) { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* the pointer is already gone */ } }
    const move = (ev) => {
      if (!drag.moved) {
        if (Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) < (touch ? 8 : 4)) return;
        if (touch && !byChip) { finish(); return; } // a swipe: the day scrolls
        drag.moved = true;
        dayLine.drag = drag;
        closePopover();
        document.body.classList.add('moving-day-line');
      }
      // Near the top or bottom of the grid, it scrolls on.
      const area = scroller?.getBoundingClientRect();
      if (area && ev.clientY < area.top + 24) scroller.scrollTop -= 12;
      else if (area && ev.clientY > area.bottom - 24) scroller.scrollTop += 12;
      const now = gridScale(body);
      const m = (ev.clientY - grab - body.getBoundingClientRect().top - now.top0) / now.perMin;
      drag.minutes = Math.min(1440 - DAY_LINE_SNAP, Math.max(0, Math.round(m / DAY_LINE_SNAP) * DAY_LINE_SNAP));
      drawDayLines();
    };
    const finish = () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', cancel);
      document.body.classList.remove('moving-day-line');
      dayLine.drag = null;
    };
    const up = () => {
      const moved = drag.moved;
      finish();
      if (!moved) { openDayLine(kind, el); return; }
      if (drag.minutes === from) { drawDayLines(); return; }
      moveDayLine(kind, lineTime(drag.minutes));
    };
    const cancel = () => { finish(); drawDayLines(); };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', cancel);
  }

  /** Changes the wake-up or bedtime alarm (its time, on or off, its note): shown at once, put back if it can't be kept. */
  async function setDayAlarm(kind, patch) {
    const d = dayAlarmsOf(S.settings);
    const was = { wake: d.wake, sleep: d.sleep };
    const next = { ...was, [kind]: { ...d[kind], ...patch } };
    S.settings.dayAlarms = next;
    drawDayLines();
    try {
      const res = await onyx.settings({ dayAlarms: next });
      if (res?.settings) S.settings = res.settings;
      handAlarms(nextRun.items || []);
      drawDayLines();
      return true;
    } catch (err) {
      S.settings.dayAlarms = was;
      drawDayLines();
      fail(err);
      return false;
    }
  }

  async function moveDayLine(kind, to) {
    const from = dayAlarmsOf(S.settings)[kind].at;
    if (!await setDayAlarm(kind, { at: to })) return;
    const name = kind === 'wake' ? 'Wake up' : 'Bedtime';
    const on = dayAlarmsOf(S.settings)[kind].on;
    toast(`${name} at ${lineClock(lineMinutes(to))}, every day${on ? '' : ' (its alarm is off: click the line to turn it on)'}`);
    recordAction(`Moved ${kind === 'wake' ? 'the wake-up time' : 'bedtime'} to ${lineClock(lineMinutes(to))}`,
      () => setDayAlarm(kind, { at: from }), () => setDayAlarm(kind, { at: to }));
  }

  /** The review each line opens: the morning, last night's (it holds today's plan); bedtime, tonight's (after midnight, the day just gone). */
  function dayLineReview(kind) {
    const now = new Date();
    return ymd(kind === 'wake' || now.getHours() < 5 ? addDays(now, -1) : now);
  }

  /** A click on a line: picked, with its card beside it (its time, its alarm, the morning note, its review). */
  function openDayLine(kind, el) {
    const d = dayAlarmsOf(S.settings)[kind];
    const wake = kind === 'wake';
    dayLine.picked = kind;
    drawDayLines();
    const time = h('input', { type: 'time', value: d.at, step: 900,
      onchange: (e) => { if (/^\d{2}:\d{2}$/.test(e.target.value) && e.target.value !== dayAlarmsOf(S.settings)[kind].at) moveDayLine(kind, e.target.value); } });
    const ring = toggle(d.on, async (v) => {
      if (await setDayAlarm(kind, { on: v })) toast(v ? `The ${wake ? 'wake-up' : 'bedtime'} alarm is on: your phone rings at ${lineClock(lineMinutes(dayAlarmsOf(S.settings)[kind].at))}` : `The ${wake ? 'wake-up' : 'bedtime'} alarm is off; the line stays`);
    });
    // From the reviews: the plan this morning follows (written last night), or the one tonight's review is for.
    const plan = wake ? aarRun.yesterday?.plan : aarRun.today?.plan;
    const planBox = h('div', { class: 'dl-plan' },
      h('b', null, wake ? "Today's plan" : "Tomorrow's plan"),
      plan ? h('p', null, plan) : h('small', null, wake ? 'Nothing planned in last night\'s review.' : 'Not written yet: tonight\'s review asks for it.'));
    const note = wake && h('textarea', { class: 'day-alarm-note', rows: 3, maxlength: 600, spellcheck: true, value: d.note || '',
      placeholder: 'A note for the morning, e.g. "Phone on the desk. Water, then the first block."',
      onchange: (e) => setDayAlarm('wake', { note: e.target.value.trim() }).then((ok) => ok && toast(e.target.value.trim() ? 'The note will show when the alarm rings' : 'Note taken off')) });
    const review = dayLineReview(kind);
    showPopover(el.querySelector('.day-line-chip').getBoundingClientRect(), [
      h('div', { class: `dl-head dl-${kind}` }, icon(wake ? 'sun' : 'moon'), h('b', null, wake ? 'Wake up' : 'Bedtime'),
        h('small', null, 'Every day. Drag the line to move it.')),
      h('div', { class: 'row' }, icon('clock'), time),
      h('div', { class: 'row dl-ring' }, icon('bell'),
        h('span', { class: 'txt' }, h('b', null, 'Alarm on your phone'), h('small', null, 'Full screen, over the lock screen, until you press a button. Turning it off opens the review.')),
        ring),
      wake && h('label', { class: 'day-alarm-note-row' }, h('small', null, 'Note on the wake-up screen'), note),
      planBox,
      h('div', { class: 'pop-actions' },
        h('button', { type: 'button', class: 'btn ghost', title: 'Take both lines off the calendar (Settings > General brings them back)',
          onclick: () => { closePopover(); saveSettings({ dayLines: false }, true).then(() => { drawDayLines(); toast('The lines are off. Settings > General, under Wake-up and bedtime, brings them back.'); }); } }, 'Hide lines'),
        h('div', { class: 'grow' }),
        h('button', { type: 'button', class: 'btn primary', onclick: () => { closePopover(); openAar(review); } }, icon('flag'), wake ? "Last night's review" : "Tonight's review")),
    ], () => { dayLine.picked = null; drawDayLines(); });
  }

  /** The lines follow the grid: another week or view, a new size, a redraw of the calendar's own parts. */
  function watchDayLines() {
    const cal = $('#calendar');
    new ResizeObserver(queueDayLines).observe(cal);
    new MutationObserver(() => {
      const body = cal.querySelector('.fc-timegrid-body');
      if (dayLinesOn() && body && !body.querySelector(':scope > .day-line')) queueDayLines();
    }).observe(cal, { childList: true, subtree: true });
    queueDayLines();
  }

  async function refreshPomodoros() {
    if (!S) return;
    // One read at a time; a change made during a read is read again straight after (it was
    // dropped before, so a task just made could miss the bar).
    if (pomoRun.loading) { pomoRun.again = true; return; }
    pomoRun.loading = true;
    pomoRun.again = false;
    const now = new Date();
    const from = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1); // a block may have started yesterday
    try {
      // A week ahead, so late in the evening the next thing is still found.
      const { events } = await onyx.events(from.toISOString(), addDays(from, 9).toISOString());
      pomoRun.blocks = events.filter((e) => e.pomodoro && !e.allDay && e.end && visible(e.calendarId));
      // The next-thing bar uses the same read: every timed entry and task still to come.
      // A block just to keep in mind is never the next thing (nor its cues, popups or alarms).
      nextRun.items = events.filter((e) => !e.allDay && e.end && !e.done && !e.aware && (e.kind === 'event' || (e.kind === 'task' && !e.mirror)) && visible(e.calendarId));
      // And the open tasks due today with no time: shown when nothing timed is coming today.
      const today = ymd(now);
      nextRun.today = events.filter((e) => e.kind === 'task' && e.allDay && !e.done && !e.mirror && visible(e.calendarId) && String(e.start).slice(0, 10) === today);
      // 1.143.0: how much of today's plan is done, for the thin bar under the pills. Blocks and
      // tasks on today (all-day calendar entries, like holidays, are not things to do).
      const todays = events.filter((e) => !e.aware && visible(e.calendarId) && ((e.kind === 'event' && !e.allDay) || (e.kind === 'task' && !e.mirror)) && sameDay(toDate(e.start), now));
      nextRun.progress = { done: todays.filter((e) => e.done).length, total: todays.length };
      nextRun.loaded = true;
      if (aarRun.day !== today) loadAar();
      handAlarms(nextRun.items);
    } catch { /* keep the last list */ }
    pomoRun.loading = false;
    tickPomodoro();
    tickNext();
    if (pomoRun.again) refreshPomodoros();
  }

  /** Where `now` falls in a pomodoro block: the chunk it is in, time left, and which round. */
  function pomodoroPhase(e, now) {
    const start = new Date(e.start), end = new Date(e.end);
    if (now < start || now >= end) return null;
    const total = (end - start) / 60000;
    const t = (now - start) / 60000;
    const chunks = pomodoroChunks(total, e.pomodoro);
    const index = chunks.findIndex((c) => t >= c.from && t < c.to);
    if (index < 0) return null;
    const c = chunks[index];
    const works = chunks.filter((x) => x.kind === 'work');
    return {
      kind: c.kind, index, left: (c.to - t) * 60000, length: c.to - c.from,
      round: works.filter((w) => w.from <= c.from).length, rounds: works.length,
    };
  }

  // ---- the due screen (the phone): when something is about to start or has just started, it
  // takes over the app: what it is, a countdown that grows more urgent, and what to do.
  const due = { el: null, key: '', hidden: new Map() }; // key -> hidden until (ms)
  const DUE_AHEAD = 10 * 60000, DUE_AFTER = 15 * 60000;
  // Full-screen pop-ups (the phone's Settings → Home & lock screen), off unless turned on: then the due
  // screen and the full-screen cards stay away, and the bars at the top say what is due. Hyperfocus keeps its own.
  const cover = { on: false };
  onyx.launcher?.info?.().then((i) => { cover.on = !!i?.cover; }).catch(() => {});

  function tickDue() {
    if (!MOBILE || !nextRun.loaded) return;
    if (!cover.on) {
      if (due.el) { due.el.remove(); due.el = null; due.key = ''; document.body.classList.remove('due-on'); }
      return;
    }
    const now = Date.now();
    // The one that matters most: about to start (soonest first), else just started.
    const list = nextRun.items.map((e) => ({ e, s: new Date(e.start).getTime(), f: new Date(e.end).getTime() }))
      .filter((x) => !x.e.done && !x.e.callAck && x.s - now <= DUE_AHEAD && now - x.s <= DUE_AFTER && x.f > now)
      .filter((x) => (due.hidden.get(`${x.e.id}|${x.e.start}`) || 0) < now)
      .sort((a, b) => Math.abs(a.s - now) - Math.abs(b.s - now));
    const x = list[0];
    if (!x) {
      if (due.el) { due.el.remove(); due.el = null; due.key = ''; document.body.classList.remove('due-on'); }
      return;
    }
    const key = `${x.e.id}|${x.e.start}`;
    if (!due.el || due.key !== key) {
      due.el?.remove();
      due.key = key;
      const hide = (ms) => { due.hidden.set(key, ms === Infinity ? Infinity : Date.now() + ms); tickDue(); };
      const isTask = x.e.kind === 'task';
      const parts = {
        label: h('div', { class: 'due-label' }),
        title: h('div', { class: 'due-title' }, x.e.title),
        count: h('div', { class: 'due-count' }),
        sub: h('div', { class: 'due-sub' }),
        pomo: h('div', { class: 'due-pomo' }),
      };
      due.el = h('div', { class: 'due-screen', role: 'alertdialog', 'aria-live': 'assertive' },
        h('div', { class: 'due-ring' }, h('div', { class: 'due-ring-in' }, parts.count)),
        parts.label, parts.title, parts.sub, parts.pomo,
        h('div', { class: 'due-actions' },
          h('button', { class: 'btn primary', onclick: () => {
            hide(Infinity);
            if (isTask) completeTask(tasks.find((t) => t.id === x.e.id) || { id: x.e.id, label: x.e.title });
            else if (x.e.piCall) onyx.ackCall?.(x.e.id).then(() => refreshPomodoros()).catch(() => {});
          } }, isTask ? 'Done' : 'Leaving now'),
          h('button', { class: 'btn', onclick: () => hide(5 * 60000) }, 'Snooze 5 min'),
          h('button', { class: 'btn ghost', onclick: () => hide(Infinity) }, 'Dismiss'),
          h('button', { class: 'btn ghost', onclick: () => { hide(Infinity); openNextItem(x.e, { left: 20, right: 20, top: 80, bottom: 80, width: 0, height: 0 }); } }, 'Open')));
      due.parts = parts;
      document.body.append(due.el);
      document.body.classList.add('due-on');
    }
    const p = due.parts;
    const toStart = x.s - now;
    const started = toStart <= 0;
    const leaveAt = x.e.leaveBy ? x.s : null; // the travel is the first part of the block
    const left = started ? x.f - now : toStart;
    // Calm (green) over 5 minutes away, amber within 5, red from a minute before to after it starts.
    const tone = started || toStart <= 60000 || (leaveAt && leaveAt <= now) ? 'urgent' : toStart <= 5 * 60000 ? 'near' : 'calm';
    due.el.dataset.tone = tone;
    p.label.textContent = started ? (now - x.s < 60000 ? 'Starting now' : 'On now') : 'Coming up';
    p.count.textContent = countdown(left);
    p.sub.textContent = started
      ? `Started ${fmtTime(new Date(x.s))} · ends ${fmtTime(new Date(x.f))}`
      : `At ${fmtTime(new Date(x.s))}${leaveAt ? ` · ${x.e.leaveBy} min trip, there by ${fmtTime(new Date(x.s + x.e.leaveBy * 60000))}` : ''}`; // the trip is the first part of the block
    // The ring fills toward the start, then drains through the block.
    const fill = started ? (x.f - now) / Math.max(1, x.f - x.s) : 1 - Math.min(1, toStart / DUE_AHEAD);
    due.el.style.setProperty('--fill', `${(fill * 100).toFixed(1)}%`);
    const ph = started && x.e.pomodoro ? pomodoroPhase(x.e, new Date(now)) : null;
    p.pomo.hidden = !ph;
    if (ph) {
      p.pomo.className = `due-pomo ${ph.kind}`;
      const idea = ph.kind === 'rest' ? OnyxFocus.breakIdea(x.e.pomodoro?.activities, ph.round) : '';
      p.pomo.textContent = `${ph.kind === 'work' ? 'Work' : 'Break'} · ${countdown(ph.left)} left · round ${ph.round} of ${ph.rounds}${idea ? ` · ${idea}` : ''}`;
    }
  }

  // ---- Turn off: whatever is going off right now (the phone's alarm ringing, the Pi calling or reminding, the
  // due screen, the PC's popups) in a bar across the top of the app, with one button that turns all of it off
  // and marks it seen, so no more calls come. Up as soon as the app opens; the lock screen has the same button.
  const ringingNow = { phone: null, popups: [], at: 0, busy: false, el: null };
  const CALL_SHOWS = 30 * 60000; // as on the phone (LauncherData.CALL_SHOWS)
  /** What is going off now: [{ key, id, title, kind, from }], the alarm first. */
  function goingOff() {
    const now = Date.now(), out = [], seen = new Set();
    const add = (x) => { if (!x.id || seen.has(x.id)) return; seen.add(x.id); out.push(x); };
    const r = ringingNow.phone;
    if (r?.ringing) add({ id: r.ringing.id || 'alarm', title: r.ringing.title, kind: r.ringing.kind, from: 'alarm' });
    for (const c of r?.calling || []) add({ id: c.id, title: c.title, kind: c.kind, from: 'phone' });
    for (const e of nextRun.items || []) {
      if (e.done || e.callAck || !e.piCall || !e.piAlerts?.length) continue;
      const start = new Date(e.start).getTime();
      if (e.piAlerts.some((a) => { const at = Date.parse(a.at); return at <= now && now < start && now - at < CALL_SHOWS; })) add({ id: e.id, title: e.title, kind: e.kind || 'event', from: 'call' });
    }
    for (const t of tasks) {
      if (!t.call || t.call.quiet || t.done || t.mirror || !t.start || t.callAck) continue;
      const at = Date.parse(t.call.at), start = Date.parse(t.start);
      if (at <= now && now < start && now - at < CALL_SHOWS) add({ id: t.id, title: t.label || t.title, kind: 'task', from: 'call' });
    }
    for (const p of ringingNow.popups) if (['call', 'push', 'leave'].includes(p.kind)) add({ id: p.id || p.key, title: p.title, kind: 'event', from: 'popup' });
    if (due.el && due.key) { const [id] = due.key.split('|'); add({ id, title: due.parts?.title?.textContent || '', kind: 'event', from: 'due' }); }
    return out;
  }
  /** Asks the phone (and the PC) what is going off; every couple of seconds while the app shows. */
  async function readRinging(force) {
    if (document.hidden || ringingNow.busy || (!force && Date.now() - ringingNow.at < 2000)) return;
    ringingNow.busy = true;
    ringingNow.at = Date.now();
    try {
      if (onyx.alerts) {
        // Turned off on the lock screen while the PC was out of reach: sent now, through the app's own way.
        const s = await onyx.alerts.state().catch(() => null);
        if (s?.later) { const t = await onyx.alerts.take().catch(() => null); sendLater(t?.toSend); }
        ringingNow.phone = s;
      }
      if (onyx.openAlerts) ringingNow.popups = await onyx.openAlerts().catch(() => []) || [];
    } finally { ringingNow.busy = false; }
    paintRinging();
  }
  function sendLater(list) {
    for (const x of list || []) {
      if (!x?.id) continue;
      if (x.done) { const t = tasks.find((y) => y.id === x.id); if (t) completeTask(t); }
      onyx.ackCall?.(x.id).catch(() => {}); // kept and sent later when the PC is out of reach (remote.js outbox)
    }
  }
  function paintRinging() {
    const list = goingOff();
    if (!list.length) { ringingNow.el?.remove(); ringingNow.el = null; document.body.classList.remove('ringing-on'); return; }
    const alarm = list.find((x) => x.from === 'alarm');
    const head = alarm ? 'Alarm ringing' : list.some((x) => x.from === 'call' || x.from === 'phone' || x.from === 'popup') ? 'Going off now' : 'Due now';
    const label = `${list[0].title || 'Your next thing'}${list.length > 1 ? ` and ${list.length - 1} more` : ''}`;
    if (!ringingNow.el) {
      ringingNow.el = h('div', { id: 'ringing-bar', role: 'alertdialog', 'aria-live': 'assertive' },
        h('span', { class: 'rb-ico', 'aria-hidden': 'true' }, icon('bell')),
        h('div', { class: 'rb-txt' }, h('small'), h('b')),
        h('button', { type: 'button', class: 'btn rb-off', onclick: () => turnOffAll() }, 'Turn off'));
      document.body.append(ringingNow.el);
    }
    ringingNow.el.querySelector('small').textContent = head;
    ringingNow.el.querySelector('b').textContent = label;
    ringingNow.el.querySelector('.rb-off').textContent = list.length > 1 ? 'Turn off all' : 'Turn off';
    document.body.classList.add('ringing-on');
  }
  /** Turns off everything going off: the ringing stops, each one is marked seen, and the PC told. */
  async function turnOffAll() {
    const list = goingOff();
    const btn = ringingNow.el?.querySelector('.rb-off');
    if (btn) btn.disabled = true;
    try {
      if (onyx.alerts) { const s = await onyx.alerts.off().catch(() => null); if (s) ringingNow.phone = s; const t = await onyx.alerts.take().catch(() => null); sendLater(t?.toSend); }
      if (onyx.closeAlerts) await onyx.closeAlerts().catch(() => {});
      ringingNow.popups = [];
      for (const x of list) {
        if (x.from === 'alarm' || x.from === 'phone') continue; // the phone has sent (or kept) its own
        const e = (nextRun.items || []).find((y) => y.id === x.id);
        if (e) e.callAck = true;
        const t = tasks.find((y) => y.id === x.id);
        if (t) t.callAck = true;
        onyx.ackCall?.(x.id).catch(() => {});
      }
      if (due.key) { due.hidden.set(due.key, Infinity); tickDue(); }
      toast(list.length > 1 ? `Turned off ${list.length} alerts` : 'Turned off');
    } finally {
      if (btn) btn.disabled = false;
      paintRinging();
      setTimeout(() => readRinging(true), 800);
    }
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) readRinging(true); });

  /** A soft two-note chime: rising for work, falling for rest. */
  function chime(kind) {
    try {
      const ctx = chime.ctx || (chime.ctx = new AudioContext());
      ctx.resume?.();
      (kind === 'work' ? [587, 880] : [880, 587]).forEach((f, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain(), t0 = ctx.currentTime + i * 0.2;
        o.type = 'sine';
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.22, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.5);
        o.connect(g).connect(ctx.destination);
        o.start(t0);
        o.stop(t0 + 0.55);
      });
    } catch { /* no sound: the top bar still shows it */ }
  }

  function announce(e, p, first) {
    if (focusHold()) { holdFor(e.title); return; }
    chime(p.kind);
    const title = first ? `Pomodoro: ${e.title}` : p.kind === 'work' ? `Back to work: ${e.title}` : `Rest: ${e.title}`;
    const idea = p.kind === 'rest' ? OnyxFocus.breakIdea(e.pomodoro?.activities, p.round) : '';
    const body = `${p.kind === 'work' ? 'Work' : 'Rest'} for ${Math.round(p.length)} min (round ${p.round} of ${p.rounds})${idea ? `. Try: ${idea}` : ''}`;
    toast(`${title}. ${body}`);
    try {
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') new Notification(title, { body, silent: true });
      else if (typeof Notification !== 'undefined' && Notification.permission === 'default') Notification.requestPermission();
    } catch { /* the toast is enough */ }
  }

  function stopPomodoroTimer(block) {
    if (!block) return;
    pomoRun.dismissed.add(block);
    tickPomodoro();
    tickNext();
  }

  function tickPomodoro() {
    const box = $('#pomo-timer');
    const now = new Date();
    const live = pomoRun.blocks.map((e) => ({ e, p: pomodoroPhase(e, now) }))
      .find((x) => x.p && !pomoRun.dismissed.has(`${x.e.id}|${x.e.start}`));
    if (!live) { pomoRun.key = ''; box.hidden = true; return; }
    const { e, p } = live;
    const block = `${e.id}|${e.start}`;
    const key = `${block}|${p.index}`;
    if (key !== pomoRun.key) {
      const first = !pomoRun.key.startsWith(`${block}|`);
      pomoRun.key = key;
      announce(e, p, first);
    }
    // Built once and updated in place, so the stop button can be clicked between ticks.
    if (!pomoRun.parts) {
      const parts = { label: h('span', { class: 'pomo-label' }), time: h('span', { class: 'pomo-time' }), round: h('span', { class: 'pomo-round' }) };
      parts.stop = h('button', { class: 'pomo-stop', title: 'Stop the timer for this block', onclick: () => { pomoRun.dismissed.add(parts.block); tickPomodoro(); } }, icon('x'));
      box.replaceChildren(icon('clock'), parts.label, parts.time, parts.round, parts.stop);
      pomoRun.parts = parts;
    }
    const parts = pomoRun.parts;
    parts.block = block;
    const secs = Math.max(0, Math.ceil(p.left / 1000));
    parts.label.textContent = `${e.title} - ${p.kind === 'work' ? 'working' : 'rest'}`;
    parts.time.textContent = `${Math.floor(secs / 60)}:${pad(secs % 60)}`;
    parts.round.textContent = `${p.round}/${p.rounds}`;
    box.className = p.kind;
    box.style.setProperty('--done', `${Math.min(100, 100 - (p.left / (p.length * 60000)) * 100)}%`);
    box.title = `${e.title}: ${p.kind === 'work' ? 'working' : 'resting'}, round ${p.round} of ${p.rounds}. Ends ${fmtTime(new Date(e.end))}.`;
    box.hidden = false;
  }

  // ---- a quote in the top bar (1.146.0, quotes.js)
  // A new one each time Onyx is looked at: opened, brought back to the front, or moved to another
  // view or week. They come in a shuffled order, so none repeats until all have shown. Click for
  // the next one; hover for the whole quote and where it is from. Settings → General turns it off.
  const quoteOn = () => S?.settings?.quotes !== false;
  let quoteAt = 0;
  // Fits: the next one in the bag that fits two lines of the space there is (a long one waits for a wider window).
  function nextQuote(room = Infinity) {
    const all = window.OnyxQuotes || [];
    if (!all.length) return null;
    let bag = [];
    try { bag = JSON.parse(localStorage.getItem('onyx.quote-bag') || '[]'); } catch { /* a new bag */ }
    if (!Array.isArray(bag) || !bag.length || bag.some((i) => i >= all.length)) {
      bag = all.map((_, i) => i);
      for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
    }
    const fits = (q) => q.text.length + q.who.length + 4 <= room;
    let at = bag.findIndex((i) => fits(all[i]));
    if (at < 0) at = bag.reduce((best, i, k) => (all[i].text.length < all[bag[best]].text.length ? k : best), 0);
    const [i] = bag.splice(at, 1);
    try { localStorage.setItem('onyx.quote-bag', JSON.stringify(bag)); } catch { /* this visit only */ }
    return all[i];
  }
  // 1.147.0: where the quote goes. In the top bar when there is room for a real line of it (300 px);
  // on a narrower window, like the phone, a thin line of its own under the top bar. Looked at again
  // when the window is resized.
  const QUOTE_ROOM = 300;
  function placeQuote() {
    const el = $('#quote'), slot = $('#titlebar .grow');
    if (!el || !slot) return;
    const strip = MOBILE || slot.clientWidth < QUOTE_ROOM;
    if (strip && el.parentElement === slot) $('#saved-bar').before(el);
    else if (!strip && el.parentElement !== slot) slot.append(el);
    else return;
    el.classList.toggle('strip', strip);
    requestAnimationFrame(() => calendar?.updateSize()); // the calendar gets shorter or taller
  }
  let quoteResize = null;
  window.addEventListener('resize', () => { clearTimeout(quoteResize); quoteResize = setTimeout(placeQuote, 200); });

  function showQuote(force) {
    const el = $('#quote');
    if (!el) return;
    if (!quoteOn()) { el.hidden = true; return; }
    if (!force && Date.now() - quoteAt < 4000) return; // one look, one quote (not one per arrow press)
    el.hidden = false;
    placeQuote();
    // About 6.3 px a letter at this size: how many letters two lines hold here.
    const width = el.clientWidth - 36;
    const q = nextQuote(width > 60 ? Math.floor((width / 6.3) * 2) : Infinity);
    if (!q) return;
    quoteAt = Date.now();
    el.hidden = false;
    el.classList.remove('in');
    el.replaceChildren(h('span', { class: 'q-text' }, `“${q.text}”`), h('span', { class: 'q-who' }, `${q.who}`));
    el.title = `“${q.text}”\n\n— ${q.who}${q.source ? `, ${q.source}` : ''}\n\nClick for another`;
    void el.offsetWidth; // start the fade again
    el.classList.add('in');
  }

  // ---- Unstick (1.144.0, unstick.js): when you know what to do and can't start
  // Pick what's in the way, do the first card. Or "Don't make me choose": breathe, shrink the
  // first step, five minutes. The timer keeps going if the sheet is closed, and rings at the end.
  const unstickRun = { timer: null, endAt: 0, total: 0, onTick: null, breath: null, steps: [], task: '' };
  const fmtMS = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`; };
  function unstickTimer(minutes) {
    clearInterval(unstickRun.timer);
    unstickRun.total = minutes * 60000;
    unstickRun.endAt = Date.now() + unstickRun.total;
    unstickRun.timer = setInterval(() => {
      const left = unstickRun.endAt - Date.now();
      unstickRun.onTick?.(left);
      if (left > 0) return;
      clearInterval(unstickRun.timer);
      unstickRun.timer = null;
      try { chime('work'); } catch { /* the toast says it */ }
      toast(`${Math.round(unstickRun.total / 60000)} minutes done. Stop or keep going: both count.`);
    }, 250);
    unstickRun.onTick?.(unstickRun.total);
  }

  function openUnstick(stateId) {
    const U = window.OnyxUnstick;
    if (!U) return;
    const pane = h('div', { class: 'pane unstick-pane' });
    const body = h('div', { class: 'us-body' });
    const stop = () => { clearInterval(unstickRun.breath); unstickRun.breath = null; unstickRun.onTick = null; };
    const close = () => { stop(); closeSettings(); };

    // ---- the tools
    const timerTool = (minutes) => {
      stop();
      const C = 2 * Math.PI * 52;
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 120 120');
      const track = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      for (const [k, v] of Object.entries({ cx: 60, cy: 60, r: 52, class: 'us-track' })) track.setAttribute(k, v);
      const bar = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      for (const [k, v] of Object.entries({ cx: 60, cy: 60, r: 52, class: 'us-bar', 'stroke-dasharray': C })) bar.setAttribute(k, v);
      svg.append(track, bar);
      const digits = h('div', { class: 'us-digits' }, fmtMS(minutes * 60000));
      const sub = h('small', null, 'ready');
      let pick = minutes;
      const presets = h('div', { class: 'us-presets' }, [2, 5, 10, 25].map((m) => h('button', { type: 'button', class: m === pick ? 'on' : '', onclick: (e) => {
        pick = m;
        for (const b of e.currentTarget.parentElement.children) b.classList.toggle('on', b === e.currentTarget);
        if (!unstickRun.timer) { digits.textContent = fmtMS(m * 60000); bar.setAttribute('stroke-dashoffset', 0); }
      } }, `${m} min`)));
      unstickRun.onTick = (left) => {
        digits.textContent = fmtMS(left);
        bar.setAttribute('stroke-dashoffset', String(C * (1 - Math.max(0, left) / unstickRun.total)));
        sub.textContent = left > 0 ? 'going' : 'done: stop or keep going';
      };
      if (unstickRun.timer) unstickRun.onTick(unstickRun.endAt - Date.now());
      return h('div', { class: 'us-tool' },
        h('div', { class: 'us-ring' }, svg, h('div', { class: 'us-read' }, digits, sub)), presets,
        h('div', { class: 'us-row' },
          h('button', { class: 'btn primary', onclick: () => unstickTimer(pick) }, 'Start'),
          h('button', { class: 'btn', onclick: () => { clearInterval(unstickRun.timer); unstickRun.timer = null; digits.textContent = fmtMS(pick * 60000); bar.setAttribute('stroke-dashoffset', 0); sub.textContent = 'ready'; } }, 'Reset')));
    };
    const breatheTool = (minutes = 1) => {
      stop();
      const orb = h('div', { class: 'us-orb' });
      const cue = h('div', { class: 'us-cue' }, 'Ready when you are');
      const left = h('small', { class: 'us-left' }, '');
      let pick = minutes;
      const presets = h('div', { class: 'us-presets' }, [1, 3, 5].map((m) => h('button', { type: 'button', class: m === pick ? 'on' : '', onclick: (e) => {
        pick = m;
        for (const b of e.currentTarget.parentElement.children) b.classList.toggle('on', b === e.currentTarget);
      } }, `${m} min`)));
      // In through the nose (2 s), a short top-up sniff (1 s), a long slow breath out (5 s).
      const PHASES = [['In through the nose', 2000, 1], ['Top up: a short sniff', 1000, 1.12], ['Long, slow breath out', 5000, 0.62]];
      const go = () => {
        clearInterval(unstickRun.breath);
        const end = Date.now() + pick * 60000;
        let i = 0, next = 0;
        const step = () => {
          const now = Date.now();
          if (now >= end) { clearInterval(unstickRun.breath); unstickRun.breath = null; cue.textContent = 'Done. Now the tiniest first step.'; orb.style.transform = 'scale(.7)'; left.textContent = ''; return; }
          left.textContent = fmtMS(end - now);
          if (now < next) return;
          const [text, ms, scale] = PHASES[i % PHASES.length];
          cue.textContent = text;
          orb.style.transitionDuration = `${ms}ms`;
          orb.style.transform = `scale(${scale})`;
          next = now + ms;
          i++;
        };
        step();
        unstickRun.breath = setInterval(step, 200);
      };
      return h('div', { class: 'us-tool' }, h('div', { class: 'us-orb-wrap' }, orb), cue, left, presets,
        h('div', { class: 'us-row' }, h('button', { class: 'btn primary', onclick: go }, 'Start')));
    };
    const shrinkTool = () => {
      stop();
      const task = h('input', { type: 'text', placeholder: 'The task, in a few words (e.g. Write the memo)', value: unstickRun.task });
      const step = h('input', { type: 'text', placeholder: 'Open the laptop' });
      const list = h('ul', { class: 'us-steps' });
      const now = h('div', { class: 'us-now' });
      const paint = () => {
        const open = unstickRun.steps.filter((s) => !s.done);
        list.replaceChildren(...unstickRun.steps.map((s) => h('li', { class: s.done ? 'done' : '' }, h('span', null, s.text))));
        if (!open.length) { now.hidden = true; return; }
        now.hidden = false;
        now.replaceChildren(h('small', null, 'Do this now'), h('b', null, open[0].text), h('div', { class: 'us-row' },
          h('button', { class: 'btn primary', onclick: () => { open[0].done = true; paint(); toast('Done. Next one, or stop: both count.'); } }, 'Done'),
          h('button', { class: 'btn', onclick: () => { step.placeholder = `Smaller than "${open[0].text}"…`; step.focus(); } }, 'Still too big'),
          h('button', { class: 'btn', onclick: () => { body.replaceChildren(head('Five minutes on it'), timerTool(5)); unstickTimer(5); } }, '+ 5-min timer')));
      };
      const add = () => {
        const text = step.value.trim();
        if (!text) return;
        // "Still too big": the new, smaller step goes before the one it replaces.
        const at = unstickRun.steps.findIndex((s) => !s.done);
        if (step.placeholder.startsWith('Smaller than') && at >= 0) unstickRun.steps.splice(at, 0, { text, done: false });
        else unstickRun.steps.push({ text, done: false });
        step.value = '';
        step.placeholder = 'And then?';
        paint();
      };
      step.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } });
      task.addEventListener('input', () => { unstickRun.task = task.value; });
      paint();
      setTimeout(() => (task.value ? step : task).focus(), 50);
      return h('div', { class: 'us-tool us-shrink' }, task, now,
        h('label', { class: 'us-label' }, "What's the first thing your hands do?"),
        h('div', { class: 'us-inline' }, step, h('button', { class: 'btn primary', onclick: add }, 'Add')),
        h('small', { class: 'hint' }, 'Smaller than feels necessary. "Open the doc" beats "start writing".'),
        list,
        h('div', { class: 'us-row' },
          h('button', { class: 'btn', onclick: () => { unstickRun.steps = []; paint(); } }, 'Clear steps'),
          h('button', { class: 'btn', onclick: async () => {
            const title = (task.value || unstickRun.steps.find((s) => !s.done)?.text || '').trim();
            if (!title) { toast('Write the task first.'); return; }
            const steps = unstickRun.steps.filter((s) => !s.done).map((s) => `- ${s.text}`).join('\n');
            try { await onyx.createTask({ title, notes: steps ? `First steps:\n${steps}` : '' }); toast('Added to your tasks'); loadTasks?.(true); } catch (err) { fail(err); }
          } }, 'Save as a task')));
    };
    const toolFor = (t) => (t[0] === 'timer' ? timerTool(t[1]) : t[0] === 'breathe' ? breatheTool(1) : shrinkTool());
    const toolName = (t) => (t[0] === 'timer' ? `Start a ${t[1]}-min timer` : t[0] === 'breathe' ? 'Breathing guide' : 'Step shrinker');
    const head = (title) => h('div', { class: 'us-head' }, h('button', { class: 'icon-btn', title: 'Back', onclick: () => home() }, icon('left')), h('h4', null, title));

    // ---- a technique card
    const card = (id, first) => {
      const t = U.T[id];
      return h('article', { class: `us-card${first ? ' first' : ''}` },
        h('div', { class: 'us-card-top' }, h('b', null, `${first ? 'Start here: ' : ''}${t.name}`), h('small', null, t.time)),
        h('ol', null, t.steps.map((s) => h('li', null, s))),
        t.tool ? h('div', { class: 'us-row' }, h('button', { class: first ? 'btn primary' : 'btn', onclick: () => {
          body.replaceChildren(head(t.name), toolFor(t.tool));
          if (t.tool[0] === 'timer') unstickTimer(t.tool[1]);
        } }, toolName(t.tool))) : '',
        h('details', { class: 'us-why' }, h('summary', null, 'Why this works ', h('span', { class: `us-ev ${t.ev}` }, U.EVIDENCE[t.ev])),
          h('p', null, t.why),
          h('p', { class: 'us-src' }, t.src.map((n) => h('a', { href: U.SOURCES[n - 1][1], target: '_blank', rel: 'noopener', title: U.SOURCES[n - 1][0] }, `[${n}]`)))));
    };

    // ---- "Don't make me choose": three steps, no decisions
    const rescue = () => {
      stop();
      body.replaceChildren(head('Follow along'),
        h('p', { class: 'hint' }, 'No decisions. Just these three.'),
        ...[
          ['1', 'Three long breaths out', 'In through the nose, a short top-up sniff, long slow breath out. One minute.', 'Breathe for 1 min', () => body.replaceChildren(head('Breathe'), breatheTool(1))],
          ['2', 'Name the tiniest first movement', "What's the first thing your hands do? Make it almost silly.", 'Write the first step', () => body.replaceChildren(head('Shrink it'), shrinkTool())],
          ['3', 'Five minutes, then decide', 'Start the timer and do the step. When it rings, stopping is allowed.', 'Start 5-min timer', () => { body.replaceChildren(head('Five minutes'), timerTool(5)); unstickTimer(5); }],
        ].map(([n, title, text, label, run]) => h('div', { class: 'us-seq' }, h('span', { class: 'us-n' }, n),
          h('div', null, h('b', null, title), h('p', null, text), h('button', { class: 'btn primary', onclick: run }, label)))));
    };

    // ---- a state's cards
    const showState = (st) => {
      stop();
      body.replaceChildren(head(st.label), h('p', { class: 'hint' }, "Do the first card. Try the next only if it doesn't move you."), ...st.cards.map((id, i) => card(id, i === 0)));
      body.scrollTop = 0;
    };

    const home = () => {
      stop();
      body.replaceChildren(
        h('button', { class: 'us-rescue', onclick: rescue }, h('span', null, h('b', null, "Don't make me choose"), h('small', null, 'Three steps, about 7 minutes. Just follow along.')), icon('right')),
        h('h4', { class: 'us-q' }, "What's in the way right now?", h('small', null, 'Pick the closest. Close is good enough.')),
        h('div', { class: 'us-states' }, U.STATES.map((st) => h('button', { class: 'us-state', onclick: () => showState(st) }, h('b', null, st.label), h('small', null, st.sub)))),
        h('div', { class: 'us-dock' },
          h('button', { class: 'btn', onclick: () => body.replaceChildren(head('Timer'), timerTool(5)) }, icon('clock'), unstickRun.timer ? fmtMS(unstickRun.endAt - Date.now()) : 'Timer'),
          h('button', { class: 'btn', onclick: () => body.replaceChildren(head('Breathe'), breatheTool(1)) }, icon('drop'), 'Breathe'),
          h('button', { class: 'btn', onclick: () => body.replaceChildren(head('Shrink it'), shrinkTool()) }, icon('sparkles'), 'Shrink it')),
        h('p', { class: 'us-note' }, 'A self-help tool, not medical advice. If being stuck lasts for weeks or comes with low mood most days, that is worth bringing to a doctor or therapist.'));
    };

    pane.append(
      h('button', { class: 'icon-btn close', onclick: close }, icon('x')),
      h('h3', { class: 'magic-h' }, icon('unstick'), 'Unstick'),
      h('p', { class: 'us-lede' }, "You know what to do. Your brain won't hand over the keys. Tap what's in the way, do the first card, and stop reading."),
      body);
    $('#modal').replaceChildren(h('div', { class: 'sheet unstick' }, pane));
    $('#modal').hidden = false;
    const st = stateId && U.STATES.find((s) => s.id === stateId);
    if (stateId === 'rescue') rescue(); else if (st) showState(st); else home();
  }

  // ---- The craving breaker (1.153.0, craving.js): for the moment a craving hits, whatever it is for.
  // No choosing: it opens on a 10-minute timer with a slow breath (in 4, out 6), one way to see the
  // craving for what it is, things to do right now, and both ways played forward. Then "It passed" or
  // "I gave in", what set it off, and an if-then plan for next time (cravings.js keeps them).
  const cravingRun = { timer: null, breath: null, endAt: 0, total: 0, began: 0, reframe: -1 };
  function stopCraving() {
    clearInterval(cravingRun.timer);
    clearInterval(cravingRun.breath);
    cravingRun.timer = cravingRun.breath = null;
  }
  function openCraving() {
    const K = window.OnyxCraving;
    if (!K) return;
    stopCraving();
    const pane = h('div', { class: 'pane craving-pane' });
    const close = () => { stopCraving(); closeSettings(); };
    const record = h('p', { class: 'cr-record' });
    const showStats = (s) => {
      if (!s || typeof s !== 'object' || !Number.isFinite(s.beaten)) return;
      record.textContent = s.beaten || s.slips
        ? `${s.beaten} ${s.beaten === 1 ? 'craving' : 'cravings'} beaten${s.week ? ` · ${s.week} this week` : ''} · ${s.days} ${s.days === 1 ? 'day' : 'days'} strong`
        : 'Your first one. Ride it out and it counts.';
    };
    const stats = onyx.cravings ? onyx.cravings().catch(() => null) : Promise.resolve(null);
    stats.then(showStats);

    // The wave: a ring that empties over the minutes, with the breath in the middle.
    const C = 2 * Math.PI * 52;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 120 120');
    const circle = (attrs) => { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); for (const [k, v] of Object.entries(attrs)) c.setAttribute(k, v); return c; };
    const bar = circle({ cx: 60, cy: 60, r: 52, class: 'cr-bar', 'stroke-dasharray': C, 'stroke-dashoffset': 0 });
    svg.append(circle({ cx: 60, cy: 60, r: 52, class: 'cr-track' }), bar);
    const orb = h('div', { class: 'cr-orb' });
    const digits = h('div', { class: 'cr-digits' }, fmtMS(K.MINUTES * 60000));
    const cue = h('div', { class: 'cr-cue' }, 'Breathe in…');
    const more = h('button', { class: 'btn ghost', onclick: () => { cravingRun.endAt = Math.max(cravingRun.endAt, Date.now()) + 5 * 60000; cravingRun.total += 5 * 60000; if (!cravingRun.timer) runTimer(); } }, '+5 minutes');
    const tick = () => {
      if (!pane.isConnected) { stopCraving(); return; } // closed another way (Esc, the backdrop)
      const left = cravingRun.endAt - Date.now();
      digits.textContent = fmtMS(left);
      bar.setAttribute('stroke-dashoffset', String(C * (1 - Math.max(0, left) / cravingRun.total)));
      if (left <= 0) {
        clearInterval(cravingRun.timer);
        cravingRun.timer = null;
        digits.textContent = '0:00';
        cue.textContent = 'Time. How strong is it now?';
        clearInterval(cravingRun.breath);
        cravingRun.breath = null;
        orb.classList.remove('in', 'out');
      }
    };
    const runTimer = () => {
      clearInterval(cravingRun.timer);
      cravingRun.timer = setInterval(tick, 500);
      tick();
      if (!cravingRun.breath) {
        let at = 0; // a 10-second breath: in for 4, out for 6
        const step = () => {
          if (!pane.isConnected) { stopCraving(); return; }
          const inn = at % 10 < 4;
          cue.textContent = inn ? 'Breathe in…' : 'Breathe out, slowly…';
          orb.classList.toggle('in', inn);
          orb.classList.toggle('out', !inn);
          at++;
        };
        step();
        cravingRun.breath = setInterval(step, 1000);
      }
    };

    // See it for what it is: a different one each time it opens, and another on a tap.
    cravingRun.reframe = (cravingRun.reframe + 1 + Math.floor(Math.random() * (K.REFRAMES.length - 1))) % K.REFRAMES.length;
    const reframe = h('p', null, K.REFRAMES[cravingRun.reframe]);
    const another = h('button', { class: 'btn ghost small', onclick: () => { cravingRun.reframe = (cravingRun.reframe + 1) % K.REFRAMES.length; reframe.textContent = K.REFRAMES[cravingRun.reframe]; } }, 'Another');
    const card = (title, ...kids) => h('div', { class: 'cr-card' }, h('h5', null, title), ...kids);
    const lastPlan = h('div', { class: 'cr-card cr-plan', hidden: true });
    stats.then((s) => { if (s?.plan) { lastPlan.replaceChildren(h('h5', null, 'Your plan'), h('p', null, s.plan)); lastPlan.hidden = false; } });

    const ride = () => [
      h('div', { class: 'cr-wave' }, h('div', { class: 'cr-ring' }, svg, h('div', { class: 'cr-read' }, orb, digits)), cue,
        h('p', { class: 'cr-lede' }, "A craving rises, peaks and falls like a wave, usually within minutes. Don't fight it and don't obey it: watch it pass."), more),
      lastPlan,
      card('See it for what it is', reframe, another),
      card('Do one now', h('ul', { class: 'cr-acts' }, K.ACTIONS.map(([what, why]) => h('li', null,
        h('label', null, h('input', { type: 'checkbox' }), h('span', null, h('b', null, what), h('small', null, why))))))),
      card('Play it forward', h('p', null, K.FORWARD.give), h('p', null, K.FORWARD.ride)),
      h('div', { class: 'cr-end' },
        h('button', { class: 'btn primary', onclick: () => finish('passed') }, icon('check'), 'It passed'),
        h('button', { class: 'btn', onclick: () => finish('slip') }, 'I gave in')),
      h('details', { class: 'cr-src' }, h('summary', null, 'Where this comes from'), h('ul', null, K.SOURCES.map((s) => h('li', null, s)))),
      h('p', { class: 'us-note' }, 'A self-help tool, not medical treatment. Stopping heavy drinking or some drugs suddenly can be dangerous: talk to a doctor first. If a craving comes with thoughts of harming yourself, call your local emergency number or a crisis line.'),
    ];

    // After: what set it off, and the if-then plan for next time.
    function finish(outcome) {
      const secs = Math.round((Date.now() - cravingRun.began) / 1000);
      stopCraving();
      const picked = new Set();
      const plan = h('input', { type: 'text', class: 'cr-plan-input', placeholder: K.PLANS[0], maxlength: 300 });
      const chips = h('div', { class: 'cr-chips' }, K.TRIGGERS.map((t) => h('button', { type: 'button', class: 'cr-chip', onclick: (e) => {
        if (picked.has(t)) picked.delete(t); else picked.add(t);
        e.currentTarget.classList.toggle('on', picked.has(t));
      } }, t)));
      const done = h('button', { class: 'btn primary', onclick: async () => {
        done.disabled = true;
        try {
          const s = await onyx.cravingLog({ outcome, triggers: [...picked], plan: plan.value, secs, at: cravingRun.began });
          showStats(s);
          toast(outcome === 'passed' ? 'Craving beaten. It counts.' : 'Logged. Back on track.');
          close();
        } catch (err) {
          done.disabled = false;
          fail(err);
        }
      } }, outcome === 'passed' ? 'Done' : 'Back on track');
      body.replaceChildren(
        outcome === 'passed'
          ? h('div', { class: 'cr-won' }, icon('check'), h('h4', null, 'Craving beaten'), h('p', null, 'That was the habit losing its grip. The next one will be weaker.'))
          : h('div', { class: 'cr-won slip' }, h('h4', null, 'Logged, no shame'), h('p', null, K.SLIP)),
        card('What set it off? (optional)', chips),
        card('Next time', h('p', { class: 'hint' }, 'One line: "If … then I …". It shows here the next time a craving hits.'), plan),
        h('div', { class: 'cr-end' }, done, h('button', { class: 'btn ghost', onclick: close }, 'Skip')));
      body.scrollTop = 0;
    }

    const body = h('div', { class: 'cr-body' }, ...ride());
    pane.append(
      h('button', { class: 'icon-btn close', onclick: close }, icon('x')),
      h('h3', { class: 'magic-h' }, icon('wave'), 'Ride it out'),
      record,
      body);
    $('#modal').replaceChildren(h('div', { class: 'sheet craving' }, pane));
    $('#modal').hidden = false;
    cravingRun.total = K.MINUTES * 60000;
    cravingRun.began = Date.now();
    cravingRun.endAt = cravingRun.began + cravingRun.total;
    runTimer();
  }

  // ---- the daily after-action review (1.143.0, src/main/aar.js)
  // Three answers at the end of a day: what I did, what could go better, the plan for tomorrow.
  // The next day the top bar shows that plan, one click from the whole review. In the evening it
  // asks for today's. On the phone it is the flag in the top strip.
  const aarRun = { day: '', today: null, yesterday: null };
  const AAR_EVENING = 19; // from 7 pm the bar asks for today's review
  async function loadAar() {
    if (!onyx.aarGet) return;
    const now = new Date();
    const today = ymd(now), yday = ymd(addDays(now, -1));
    try {
      const [t, y] = await Promise.all([onyx.aarGet(today), onyx.aarGet(yday)]);
      Object.assign(aarRun, { day: today, today: t, yesterday: y });
    } catch { /* an older PC: no reviews yet */ }
    paintAar();
  }
  const firstLine = (s) => String(s || '').split('\n').map((l) => l.replace(/^\s*([-*•]|\d+[.)]|\[[ xX]?\])\s*/, '').trim()).find(Boolean) || '';
  /** What the review chip says now: [label, preview, title, which day it opens, accent]. */
  function aarState() {
    const now = new Date();
    const today = ymd(now), yday = ymd(addDays(now, -1));
    if (aarRun.day !== today) return ['Review', '', 'After-action review', today, false];
    if (now.getHours() >= AAR_EVENING && !aarRun.today) return ['Review today', '', "Time for today's after-action review: what you did, what could go better, and tomorrow's plan", today, true];
    if (aarRun.yesterday?.plan) return ["Today's plan", firstLine(aarRun.yesterday.plan), `Your plan for today, from last night's review:\n\n${aarRun.yesterday.plan}\n\nClick to open the whole review`, yday, false];
    if (aarRun.today) return ["Today's review", '', "Today's after-action review", today, false];
    return ['Review', '', 'After-action review: what you did, what could go better, and the plan for tomorrow', today, false];
  }
  function paintAar() {
    const [label, preview, title, , accent] = aarState();
    const chip = nextRun.parts?.aar;
    if (chip) {
      chip.replaceChildren(icon('flag'), h('b', null, label), preview ? h('span', { class: 'what' }, preview) : '');
      chip.title = title;
      chip.classList.toggle('accent', accent);
    }
    const btn = $('#aar-btn');
    if (btn) { btn.title = title; btn.classList.toggle('accent', accent); }
  }
  // 1.146.0: proof of starts (src/main/proof.js). The record of what you actually did, never of misses:
  // a dot for each of the last two weeks, filled on a day you showed up, and the comebacks counted.
  function proofCard(p) {
    const dots = h('div', { class: 'proof-dots' }, p.days.map((d) => h('i', {
      class: d.showed ? 'on' : '',
      title: `${fmtDay(fromYmd(d.day))}: ${d.showed ? [d.done && `${d.done} done`, d.sessions && `${d.sessions} Hyperfocus (${d.minutes} min)`].filter(Boolean).join(', ') : 'rest'}`,
    })));
    return h('div', { class: 'proof-card' },
      h('div', { class: 'proof-top' }, h('b', null, 'Your proof'), dots),
      h('p', null, p.line),
      p.comebacks ? h('small', null, `${p.comebacks} comeback${p.comebacks > 1 ? 's' : ''} in two weeks: you came back after a day off.`) : '');
  }

  function openAarNow() {
    const [, , , day] = aarState();
    openAar(day);
  }

  async function openAar(day) {
    const date = fromYmd(day);
    const today = ymd(new Date());
    const prev = ymd(addDays(date, -1)), next = ymd(addDays(date, 1));
    let saved = null, before = null, proof = null;
    try { [saved, before] = await Promise.all([onyx.aarGet(day), onyx.aarGet(prev)]); } catch (err) { fail(err); return; }
    try { proof = await onyx.proofGet?.(14); } catch { /* an older PC: no record yet */ }
    // What the day held: done, and planned but not done (fills "What did I do?" when it is empty).
    let done = [], missed = [];
    try {
      const { events } = await onyx.events(date.toISOString(), addDays(date, 1).toISOString());
      const mine = events.filter((e) => !e.aware && visible(e.calendarId) && ((e.kind === 'event' && !e.allDay) || (e.kind === 'task' && !e.mirror)) && sameDay(toDate(e.start), date));
      const line = (e) => `${e.title}${e.allDay ? '' : ` (${fmtTime(toDate(e.start))})`}`;
      done = mine.filter((e) => e.done).map(line);
      missed = mine.filter((e) => !e.done && toDate(e.end || e.start) < new Date()).map(line);
    } catch { /* written by hand */ }

    const area = (key, label, hint, rows) => {
      const t = h('textarea', { class: 'aar-text', rows, placeholder: hint, 'data-k': key });
      t.value = saved?.[key] || '';
      return { key, t, el: h('label', { class: `aar-field aar-${key}` }, h('b', null, label), t) };
    };
    const tomorrowName = day === today ? 'tomorrow' : fmtDay(addDays(date, 1));
    const did = area('did', 'What did I do?', 'What got done, what happened.', 5);
    const better = area('better', 'What could go better?', 'What got in the way, and why. Behaviour, not character.', 4);
    const plan = area('plan', `Plan for ${tomorrowName}`, 'The first thing, and what you will do differently. Small and specific.', 4);
    if (!saved && done.length) did.t.value = done.map((l) => `- ${l}`).join('\n');
    const fields = [did, better, plan];
    const startText = JSON.stringify(fields.map((f) => f.t.value));
    const changed = () => JSON.stringify(fields.map((f) => f.t.value)) !== startText;

    const when = saved ? new Date(saved.updated || saved.at) : null;
    const status = h('small', { class: 'aar-status' }, when ? `Saved ${fmtTime(when)}${sameDay(when, new Date()) ? '' : `, ${fmtDay(when)}`}` : '');
    const save = async (close) => {
      try {
        const r = await onyx.aarSet(day, Object.fromEntries(fields.map((f) => [f.key, f.t.value])));
        if (day === today) aarRun.today = r;
        if (day === ymd(addDays(new Date(), -1))) aarRun.yesterday = r;
        paintAar();
        toast(r ? 'Review saved' : 'Review cleared');
        if (close) closeSettings();
        else status.textContent = r ? `Saved ${fmtTime(new Date())}` : '';
      } catch (err) { fail(err); }
    };
    const go = (d) => async () => { if (changed()) await save(false); openAar(d); };

    const pane = h('div', { class: 'pane aar-pane' });
    pane.append(
      h('button', { class: 'icon-btn close', onclick: () => (changed() ? save(true) : closeSettings()) }, icon('x')),
      h('div', { class: 'aar-head' },
        h('h3', { class: 'magic-h' }, icon('flag'), 'After-action review'),
        h('div', { class: 'aar-nav' },
          h('button', { class: 'icon-btn', title: 'The day before', onclick: go(prev) }, icon('left')),
          h('span', null, day === today ? `Today, ${fmtDay(date)}` : fmtDay(date)),
          h('button', { class: 'icon-btn', title: 'The day after', disabled: day >= today, onclick: go(next) }, icon('right')))),
      proof ? proofCard(proof) : '',
      before?.plan ? h('div', { class: 'aar-was' }, h('b', null, `The plan for ${day === today ? 'today' : 'this day'}`), h('p', null, before.plan)) : '',
      did.el,
      missed.length ? h('p', { class: 'aar-missed' }, h('b', null, 'Planned, not done: '), missed.join(' · ')) : '',
      better.el, plan.el,
      h('div', { class: 'aar-go' }, status, h('button', { class: 'btn primary', onclick: () => save(true) }, 'Save')));
    pane.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); save(true); } });
    $('#modal').replaceChildren(h('div', { class: 'sheet aar' }, pane));
    $('#modal').hidden = false;
    // Opened for a plan to follow: the plan is what you came for. Otherwise, the first empty answer.
    const target = day !== today && plan.t.value ? plan.t : fields.find((f) => !f.t.value)?.t || plan.t;
    setTimeout(() => { target.focus({ preventScroll: false }); if (day !== today) plan.el.classList.add('aar-hot'); }, 50);
  }

  // ---- the next-thing bar: time made visible and audible at the point of action
  // A strip under the top bar counts down to the next timed thing (or shows how long the
  // current one has left), shrinking and changing colour as it gets close, and chimes 5
  // minutes before and when it starts.

  const nextRun = { items: [], loaded: false, fired: new Set(), parts: null, key: '' };
  const NEXT_WARN_MIN = 5;
  const NEXT_HORIZON_MIN = 60; // the bar shrinks over the last hour before the next thing
  const nextSoundOn = () => { try { return localStorage.getItem('onyx.next-sound') !== '0'; } catch { return true; } };
  const nextBarOn = () => S?.settings?.nextBar !== false;

  /** "42 min", "1 h 05 min", or "4:32" in the last ten minutes. */
  function untilText(ms, seconds) {
    const total = Math.max(0, Math.round(ms / 1000));
    if (seconds && total < 600) return `${Math.floor(total / 60)}:${pad(total % 60)}`;
    const mins = Math.ceil(total / 60);
    if (mins < 60) return `${mins} min`;
    return `${Math.floor(mins / 60)} h${mins % 60 ? ` ${pad(mins % 60)} min` : ''}`;
  }

  /** A single soft note: the "five minutes to go" cue. */
  function warnTone() {
    try {
      const ctx = chime.ctx || (chime.ctx = new AudioContext());
      ctx.resume?.();
      const o = ctx.createOscillator(), g = ctx.createGain(), t0 = ctx.currentTime;
      o.type = 'sine';
      o.frequency.value = 660;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.2, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.7);
      o.connect(g).connect(ctx.destination);
      o.start(t0);
      o.stop(t0 + 0.75);
    } catch { /* the bar still shows it */ }
  }

  function cue(e, starting) {
    if (focusHold()) { holdFor(e.title); return; }
    const title = starting ? `Starting now: ${e.title}` : `In ${NEXT_WARN_MIN} minutes: ${e.title}`;
    if (nextSoundOn()) (starting ? chime('work') : warnTone());
    toast(title);
    try {
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') new Notification(title, { body: `${fmtTime(new Date(e.start))} · ${e.calendarName || ''}`.replace(/ · $/, ''), silent: true });
    } catch { /* the toast is enough */ }
  }

  function openNextItem(e, anchor) {
    if (e.kind === 'task') openTask(tasks.find((t) => t.id === e.id) || { id: e.id, title: e.title, label: e.title, listName: e.calendarName }, anchor);
    else openEditor({ src: e, start: toDate(e.start), end: toDate(e.end), allDay: false }, anchor);
  }

  function shortCount(ms) {
    const t = Math.max(0, Math.round(ms / 1000));
    const hh = Math.floor(t / 3600), mm = Math.floor((t % 3600) / 60), ss = t % 60;
    return hh ? `${hh}h ${pad(mm)}m` : `${mm}:${pad(ss)}`;
  }

  function tickNext() {
    const bar = $('#next-bar');
    const show = nextBarOn() && nextRun.loaded;
    if (document.body.classList.contains('has-next') !== show) {
      document.body.classList.toggle('has-next', show);
      requestAnimationFrame(() => calendar?.updateSize()); // the calendar gets shorter or taller
    }
    if (!show) { placeStatus(false); bar.hidden = true; return; }
    const now = Date.now();
    const timed = nextRun.items.map((e) => ({ e, s: new Date(e.start).getTime(), f: new Date(e.end).getTime() }));
    // Now: what has started and not ended (the one that started last); next: the soonest start to come.
    const current = timed.filter((x) => x.s <= now && x.f > now).sort((a, b) => b.s - a.s)[0] || null;
    const next = timed.filter((x) => x.s > now).sort((a, b) => a.s - b.s)[0] || null;

    // Cues: five minutes before, and as it starts (within the last minute, so a late tick still counts).
    for (const x of timed) {
      const left = x.s - now;
      const key = `${x.e.id}|${x.e.start}`;
      if (left <= NEXT_WARN_MIN * 60000 && left > (NEXT_WARN_MIN - 1) * 60000 && !nextRun.fired.has(`${key}|warn`)) { nextRun.fired.add(`${key}|warn`); cue(x.e, false); }
      if (left <= 0 && left > -60000 && !nextRun.fired.has(`${key}|start`)) {
        nextRun.fired.add(`${key}|start`);
        nextRun.fired.add(`${key}|warn`);
        if (popupsOn()) showPopup(popupFor(x.e, 'start')); else cue(x.e, true);
      }
    }

    if (!nextRun.parts) {
      // A pill: [icon] NOW: name | ● 09m 22s, with a gauge that runs down.
      const pillParts = (cls) => {
        const q = {
          el: h('button', { class: `next-pill ${cls}` }),
          kindIcon: h('span', { class: 'next-kind' }),
          kind: h('b', { class: 'next-kind-label' }),
          what: h('span', { class: 'what' }),
          leave: h('span', { class: 'next-leave' }),
          live: h('span', { class: 'next-live', 'aria-hidden': 'true' }),
          count: h('span', { class: 'next-count' }),
          gauge: h('span', { class: 'next-gauge', 'aria-hidden': 'true' }, h('i')),
        };
        q.when = h('span', { class: 'next-when' });
        // Stops the timer for the pomodoro block it shows (the pill is a button, so this is a span acting as one).
        q.stop = h('span', { class: 'next-stop', role: 'button', tabindex: '0', title: 'Stop the timer for this block', hidden: true,
          onclick: (ev) => { ev.preventDefault(); ev.stopPropagation(); stopPomodoroTimer(q.stopKey); },
          onkeydown: (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); ev.stopPropagation(); stopPomodoroTimer(q.stopKey); } } }, icon('x'));
        q.el.append(q.kindIcon, h('span', { class: 'next-text' }, h('span', { class: 'next-top' }, q.kind, q.when), q.what), q.leave,
          h('span', { class: 'next-sep', 'aria-hidden': 'true' }), q.live, q.count, q.stop, q.gauge);
        q.el.addEventListener('click', (ev) => q.item && openNextItem(q.item, ev.currentTarget.getBoundingClientRect()));
        return q;
      };
      const parts = {
        label: h('button', { class: 'next-label' }),
        // The focal point: what is on now (or, when nothing is, what comes next), and beside
        // it, smaller, what comes after.
        main: pillParts('main'),
        sub: pillParts('sub'),
        tools: h('div', { class: 'next-tools' }),
        sound: h('button', { class: 'next-sound', onclick: () => {
          try { localStorage.setItem('onyx.next-sound', nextSoundOn() ? '0' : '1'); } catch { /* this visit only */ }
          toast(nextSoundOn() ? 'Chimes on: 5 minutes before, and as it starts' : 'Chimes off');
          if (nextSoundOn()) warnTone();
          tickNext();
        } }),
      };
      parts.aar = h('button', { class: 'next-aar', onclick: openAarNow });
      parts.progress = h('div', { class: 'next-progress', role: 'progressbar', 'aria-valuemin': '0' }, h('i'));
      bar.replaceChildren(h('div', { class: 'next-row' },
        h('div', { class: 'next-side' }, parts.label),
        h('div', { class: 'next-center' }, parts.main.el, parts.sub.el, parts.aar, parts.progress),
        h('div', { class: 'next-side end' }, parts.tools, parts.sound)));
      nextRun.parts = parts;
      paintAar();
    }
    placeStatus(!MOBILE);
    const p = nextRun.parts;
    // How much of today is done: a thin bar under the pills (1.143.0).
    const pr = nextRun.progress;
    p.progress.hidden = !pr?.total;
    if (pr?.total) {
      p.progress.style.setProperty('--done', `${((pr.done / pr.total) * 100).toFixed(1)}%`);
      p.progress.classList.toggle('all', pr.done >= pr.total);
      p.progress.title = pr.done >= pr.total ? `All ${pr.total} done today` : `${pr.done} of ${pr.total} done today`;
      p.progress.setAttribute('aria-valuemax', String(pr.total));
      p.progress.setAttribute('aria-valuenow', String(pr.done));
      p.progress.setAttribute('aria-label', p.progress.title);
    }
    if (new Date().getSeconds() < 2) paintAar(); // the evening ask turns on by itself
    let tone = 'calm';
    p.main.el.classList.remove('pomo-on'); // set again below while a pomodoro block is on
    p.main.stop.hidden = true;

    // What comes next: its countdown, leave-by, and how urgent it is. The state: calm (green)
    // over 30 minutes, amber 10 to 30, escalate (red) under 10, counted to the leave-by time
    // when there is one (that is the real deadline). Its gauge runs down from when the wait
    // began (the last thing ending, or the current one starting); with nothing earlier, over the last hour.
    const showNext = (q, big) => {
      const left = next.s - now;
      const day = !sameDay(new Date(next.s), new Date()) ? ' tomorrow' : '';
      const leaveAt = next.e.leaveBy ? next.s : null;
      const toGo = (leaveAt ?? next.s) - now;
      tone = toGo <= 10 * 60000 ? 'urgent' : toGo <= 30 * 60000 ? 'near' : 'calm';
      const since = Math.max(0, ...timed.filter((x) => x.f <= now).map((x) => x.f), current ? current.s : 0);
      const span = since ? next.s - since : NEXT_HORIZON_MIN * 60000;
      q.item = next.e;
      q.el.dataset.tone = tone;
      q.kindIcon.replaceChildren(icon(next.e.kind === 'task' ? 'check' : 'calendar'));
      q.kind.textContent = big && next.e.kind === 'task' ? 'Next task' : 'Next';
      q.when.textContent = `${fmtTime(new Date(next.s))}${day}`;
      q.what.textContent = next.e.title;
      q.leave.textContent = leaveAt ? `${next.e.leaveBy} min trip` : '';
      q.leave.hidden = !leaveAt;
      if (MOBILE && leaveAt) q.when.textContent += ` · ${q.leave.textContent.toLowerCase()}`; // the phone shows it on the small line
      q.count.textContent = MOBILE ? shortCount(left) : big ? countdown(left) : untilText(left, true);
      q.el.title = `${untilText(left)} until ${next.e.title} at ${fmtTime(new Date(next.s))}${day}${leaveAt ? `. ${next.e.leaveBy} min trip: there by ${fmtTime(new Date(next.s + next.e.leaveBy * 60000))}` : ''}. Click to open it`;
      q.el.style.setProperty('--left', `${(Math.max(0, Math.min(1, left / span)) * 100).toFixed(2)}%`);
      q.el.disabled = false;
      q.el.hidden = false;
      q.el.classList.remove('empty');
    };

    // Nothing timed left today: the open tasks due today (they have no time) are what is next.
    const todayList = (nextRun.today || []).filter((t) => !tasks.find((x) => x.id === t.id && x.done));
    const nextToday = next && sameDay(new Date(next.s), new Date());
    const showToday = (q) => {
      const t = todayList[0];
      q.item = t;
      q.el.dataset.tone = 'calm';
      q.kindIcon.replaceChildren(icon('check'));
      q.kind.textContent = 'To do today';
      q.when.textContent = todayList.length > 1 ? `${todayList.length} due` : 'due today';
      q.what.textContent = t.title;
      q.leave.textContent = todayList.length > 1 ? `+${todayList.length - 1} more` : '';
      q.leave.hidden = todayList.length < 2;
      q.count.textContent = '';
      q.el.title = `Due today: ${todayList.map((x) => x.title).join(', ')}. Click to open it`;
      q.el.style.setProperty('--left', '0%');
      q.el.disabled = false;
      q.el.hidden = false;
      q.el.classList.remove('empty');
    };

    if (current) {
      // On now: the big pill, counting down what is left of it (amber in its last 5 minutes);
      // what comes next beside it, smaller.
      const left = current.f - now;
      const m = p.main;
      m.item = current.e;
      m.el.dataset.tone = left <= 5 * 60000 ? 'near' : 'calm';
      m.kindIcon.replaceChildren(icon(current.e.kind === 'task' ? 'check' : 'calendar'));
      m.kind.textContent = 'Now';
      m.when.textContent = `until ${fmtTime(new Date(current.f))}`;
      m.what.textContent = current.e.title;
      m.leave.hidden = true;
      m.count.textContent = MOBILE ? shortCount(left) : countdown(left);
      m.el.title = `${untilText(left)} left of ${current.e.title}, until ${fmtTime(new Date(current.f))}. Click to open it`;
      m.el.style.setProperty('--left', `${(Math.max(0, Math.min(1, left / (current.f - current.s))) * 100).toFixed(2)}%`);
      m.el.disabled = false;
      m.el.classList.remove('empty');
      // A pomodoro block: the pill is the timer, red for work and green for a break, counting down the chunk.
      const pomoBlock = `${current.e.id}|${current.e.start}`;
      const ph = current.e.pomodoro && !pomoRun.dismissed.has(pomoBlock) ? pomodoroPhase(current.e, new Date(now)) : null;
      m.el.classList.toggle('pomo-on', !!ph);
      if (ph) {
        m.stop.hidden = false;
        m.stopKey = pomoBlock;
        m.el.dataset.tone = ph.kind === 'work' ? 'work' : 'rest';
        m.kindIcon.replaceChildren(icon('clock'));
        m.kind.textContent = ph.kind === 'work' ? 'Work' : 'Break';
        m.when.textContent = `round ${ph.round}/${ph.rounds}`;
        // On a break the pill says what to do (your own list), with the block's name beside the round.
        const idea = ph.kind === 'rest' ? OnyxFocus.breakIdea(current.e.pomodoro?.activities, ph.round) : '';
        if (idea) { m.what.textContent = idea; m.when.textContent = `${current.e.title} · round ${ph.round}/${ph.rounds}`; }
        m.count.textContent = MOBILE ? shortCount(ph.left) : countdown(ph.left);
        m.leave.textContent = `round ${ph.round}/${ph.rounds}`;
        m.leave.hidden = false;
        m.el.style.setProperty('--left', `${(Math.max(0, Math.min(1, ph.left / (ph.length * 60000))) * 100).toFixed(2)}%`);
        m.el.title = `${current.e.title}: ${ph.kind === 'work' ? 'working' : 'on a break'}, ${untilText(ph.left)} left of this ${ph.kind === 'work' ? 'work' : 'break'} (round ${ph.round} of ${ph.rounds}). Ends ${fmtTime(new Date(current.f))}`;
      }
      if (next && (nextToday || !todayList.length)) showNext(p.sub, false);
      else if (todayList.length) showToday(p.sub);
      else p.sub.el.hidden = true;
      p.label.hidden = true;
    } else {
      // Nothing on: free time on the left, and what comes next as the big pill.
      p.label.hidden = false;
      p.label.replaceChildren(h('b', null, 'Now'), h('span', { class: 'what' }, 'Free time'));
      p.label.disabled = true;
      p.sub.el.hidden = true;
      if (next && (nextToday || !todayList.length)) showNext(p.main, true);
      else if (todayList.length) {
        // Tasks due today first; what is timed later (tomorrow) beside them, smaller.
        showToday(p.main);
        if (next) showNext(p.sub, false);
      } else {
        const m = p.main;
        m.item = null;
        m.el.dataset.tone = 'calm';
        m.kindIcon.replaceChildren(icon('calendar'));
        m.kind.textContent = 'Next';
        m.when.textContent = '';
        m.what.textContent = 'Nothing else timed';
        m.leave.hidden = true;
        m.count.textContent = '';
        m.el.title = '';
        m.el.disabled = true;
        m.el.classList.add('empty');
      }
    }
    drainTimers(timed.filter((x) => x.s <= now && x.f > now), now);
    const sound = nextSoundOn();
    p.sound.replaceChildren(icon(sound ? 'bell' : 'bell-off'));
    p.sound.title = sound ? 'Chimes on: 5 minutes before, and as it starts. Click to mute' : 'Chimes off. Click to turn them on';
    // The phone has one line under the pill: what comes after it, or else the free time, or else that nothing
    // else is timed (never an empty row with only the bell in it).
    if (MOBILE) {
      if (!p.sub.el.hidden) p.label.hidden = true;
      else if (p.label.hidden) {
        p.label.hidden = false;
        p.label.replaceChildren(h('b', null, 'Next'), h('span', { class: 'what' }, 'Nothing else timed'));
        p.label.disabled = true;
      }
    }
    bar.className = tone;
    bar.hidden = false;
  }

  // Two tiers: the title bar keeps navigation (dates, views, globe, tasks, settings); the bar
  // under it holds the status and the contextual actions (the pomodoro timer, undo, updates,
  // refresh). With the bar off, or on the phone, they stay in the title bar.
  const STATUS_TOOLS = ['pomo-timer', 'undo-btn', 'update-btn', 'refresh'];
  function placeStatus(inBar) {
    const tools = nextRun.parts?.tools;
    const header = $('#top-tools') || $('#titlebar'); // the phone's buttons are in a strip of their own (topTools)
    if (inBar && tools) {
      for (const id of STATUS_TOOLS) { const el = document.getElementById(id); if (el && el.parentElement !== tools) tools.append(el); }
    } else if ($('#pomo-timer').parentElement !== header) {
      header.insertBefore($('#pomo-timer'), $('#top-tools') ? $('#globe-toggle') : $('#views'));
      for (const id of STATUS_TOOLS.slice(1)) header.insertBefore(document.getElementById(id), $('#toggle-tasks'));
    }
  }

  /**
   * A Time Timer on whatever is on now: a disc in the corner of its block that drains as the
   * time runs out, smoothly (no ticking or flashing).
   */
  function drainTimers(current, now) {
    const on = new Map(current.map((x) => [x.e.id, x]));
    for (const el of document.querySelectorAll('#calendar .fc-event[data-eid]')) {
      const x = on.get(el.dataset.eid);
      let pie = el.querySelector('.ev-timer');
      if (!x || el.classList.contains('fc-event-mirror') || !el.classList.contains('fc-timegrid-event')) { pie?.remove(); continue; }
      if (!pie) { pie = h('span', { class: 'ev-timer', 'aria-hidden': 'true' }); el.append(pie); }
      pie.style.setProperty('--timer-p', Math.max(0, Math.min(1, (x.f - now) / (x.f - x.s))).toFixed(4));
      el.title = `${untilText(x.f - now)} left`;
    }
  }

  /** The countdown in the pill: "09h 22m 14s", "22m 14s", or "2d 03h" for days ahead. */
  function countdown(ms) {
    const total = Math.max(0, Math.floor(ms / 1000));
    const d = Math.floor(total / 86400), hrs = Math.floor((total % 86400) / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
    if (d) return `${d}d ${pad(hrs)}h`;
    if (hrs) return `${pad(hrs)}h ${pad(m)}m ${pad(s)}s`;
    return `${pad(m)}m ${pad(s)}s`;
  }

  // ---- popups: when the Pi phones about something, and when something starts
  // On the PC each is a small window of its own over everything (main.js, showAlert), with a
  // ring for the call and a chime for the start; on the phone it shows inside the app.

  const popups = { fired: new Set(), snoozed: [] };
  const popupsOn = () => S?.settings?.popups !== false;
  const SNOOZE_MIN = 5;

  function popupFor(e, kind, extra = {}) {
    return {
      key: `${kind}|${e.id}|${e.start}`, kind, id: e.id, title: e.title, start: e.start, end: e.end, color: e.color,
      calendar: e.calendarName || '', sound: nextSoundOn(), hour12: S.settings.hour12,
      leaveAt: e.leaveBy ? new Date(e.start).toISOString() : '',
      steps: breakdownSteps(e), ...extra,
    };
  }

  /**
   * The 2-minute breakdown of getting going: the steps written in the entry's notes (a list),
   * or a short routine for leaving.
   */
  function breakdownSteps(e) {
    const listed = String(e.notes || '').split(/\r?\n/).map((l) => (l.match(/^\s*(?:[-*•]|\d+[.)])\s+(?:\[[ xX]?\]\s+)?(.+)$/) || [])[1]).filter(Boolean);
    if (listed.length >= 2) return listed.slice(0, 7);
    return ['Save what you are doing', 'Stand up and take a breath', 'Phone, keys, wallet', 'Shoes and jacket on', e.location ? `Head to ${e.location}` : 'Out the door'];
  }

  function showPopup(a) {
    if (focusHold()) { holdFor(a.title); return; } // a Hyperfocus session: only its own exits sound
    if (onyx.alert && !onyx.isPhone) onyx.alert(a).catch(() => showAlertOverlay(a));
    else showAlertOverlay(a);
  }

  function popupAction(m) {
    const a = m?.alert;
    if (!a) return;
    if (m.action === 'leaving') {
      // The Pi makes no more calls about it (a critical one would have rung again).
      const e = nextRun.items.find((x) => x.id === a.id);
      if (e?.piCall) onyx.ackCall?.(a.id).then(() => refreshPomodoros()).catch(() => {});
      for (const s of [...popups.snoozed]) if (s.alert.id === a.id) popups.snoozed.splice(popups.snoozed.indexOf(s), 1);
      toast(`Off you go to "${a.title}". No more reminders about it.`);
    } else if (m.action === 'snooze') {
      popups.snoozed.push({ at: Date.now() + SNOOZE_MIN * 60000, alert: { ...a, key: `${a.key}|snooze|${Date.now()}`, snoozed: true } });
      toast(`Snoozed: "${a.title}" again in ${SNOOZE_MIN} minutes`);
    } else if (m.action === 'open') {
      const anchor = new DOMRect(innerWidth / 2 - 1, 130, 2, 2);
      const e = nextRun.items.find((x) => x.id === a.id && x.start === a.start) || nextRun.items.find((x) => x.id === a.id);
      if (e) openNextItem(e, anchor);
      else if (tasks.some((t) => t.id === a.id)) openTask(tasks.find((t) => t.id === a.id), anchor);
    }
  }
  onyx.onAlertAction?.(popupAction);

  // The window hidden in the tray or minimised: things that only draw (the globe) pause.
  onyx.onWindowVisibility?.((hidden) => {
    window.onyxHidden = hidden;
    if (!hidden) showQuote(); // looked at again: a new quote
    window.dispatchEvent(new CustomEvent('onyx-visibility', { detail: { hidden } }));
  });

  /** Fires the call popups (at the time the Pi phones) and the snoozed ones; start popups come from tickNext. */
  function tickPopups() {
    if (!popupsOn() || !nextRun.loaded) return;
    const now = Date.now();
    const fire = (key, make) => {
      if (popups.fired.has(key)) return;
      popups.fired.add(key);
      showPopup(make());
    };
    if (S.settings.pi?.enabled) {
      // Blocks and events with a reminder on the ladder: the full-screen action card comes up as
      // the Pi reaches out (a call rings; a push chimes), at leave-by or the picked time.
      for (const e of nextRun.items) {
        if (e.kind !== 'event' || !e.piCall || e.callAck) continue;
        const start = new Date(e.start);
        if (e.piAlerts?.length) {
          for (const al of e.piAlerts) {
            const at = Date.parse(al.at);
            if (now >= at && now - at < 90000 && start.getTime() > now) fire(`${al.kind}|${e.id}|${e.start}|${al.at}`, () => popupFor(e, al.kind, { key: `${al.kind}|${e.id}|${al.at}` }));
          }
          continue;
        }
        const c = piCallTime(start, e.callBefore ?? null);
        const at = c.at.getTime();
        const kind = e.callMode === 'push' ? 'push' : 'call';
        if (!c.quiet && now >= at && now - at < 90000 && start.getTime() > now) fire(`${kind}|${e.id}|${e.start}`, () => popupFor(e, kind, { callAt: c.at.toISOString() }));
      }
      // Google tasks with a time in their name.
      for (const t of tasks) {
        if (!t.call || t.call.quiet || t.mirror || t.done || !t.start) continue;
        const at = new Date(t.call.at).getTime();
        const start = new Date(t.start).getTime();
        if (now >= at && now - at < 90000 && start > now) {
          fire(`call|${t.id}|${t.start}`, () => popupFor({ id: t.id, title: t.label, start: t.start, end: new Date(start + 30 * 60000).toISOString(), color: t.color, calendarName: t.listName }, 'call', { callAt: t.call.at }));
        }
      }
    }
    // A leave-by time with no reminder from the Pi: the action card still comes up when it is time to go.
    for (const e of nextRun.items) {
      if (e.kind !== 'event' || !e.leaveBy || (e.piCall && S.settings.pi?.enabled)) continue;
      const start = new Date(e.start).getTime();
      const at = start; // set off as the block (its travel part) begins
      if (now >= at && now - at < 90000) fire(`leave|${e.id}|${e.start}`, () => popupFor(e, 'leave'));
    }
    for (const s of [...popups.snoozed]) {
      if (now < s.at) continue;
      popups.snoozed.splice(popups.snoozed.indexOf(s), 1);
      showPopup(s.alert);
    }
  }

  // ---- the popup inside the app (the phone, and a window that cannot open its own)
  let overlayRing = null;
  function ringOnceHere() {
    try {
      const ctx = chime.ctx || (chime.ctx = new AudioContext());
      ctx.resume?.();
      const note = (f, at, len, vol, type = 'sine') => {
        const o = ctx.createOscillator(), g = ctx.createGain(), t0 = ctx.currentTime + at;
        o.type = type;
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
        o.connect(g).connect(ctx.destination);
        o.start(t0);
        o.stop(t0 + len + 0.02);
      };
      for (const burst of [0, 0.5]) {
        for (let i = 0; i < 8; i++) note(i % 2 ? 1046.5 : 1318.5, burst + i * 0.045, 0.06, 0.09, 'triangle');
        note(659.25, burst, 0.36, 0.05);
      }
    } catch { /* no sound: the popup still shows */ }
    try { navigator.vibrate?.([400, 150, 400]); } catch { /* no buzz */ }
  }

  /** The full-screen action card inside the app (the phone): Leaving now, Snooze, a 2-minute breakdown. */
  function showActionCard(a) {
    if (document.querySelector(`.action-card[data-key="${CSS.escape(a.key)}"]`)) return;
    const start = new Date(a.start), leaveAt = a.leaveAt ? new Date(a.leaveAt) : null;
    const when = h('div', { class: 'ac-when' });
    const leave = h('div', { class: 'ac-leave' });
    const draw = () => {
      const now = Date.now();
      if (a.whenText) { when.textContent = a.whenText; return; }
      when.textContent = `${start - now > 30000 ? `Starts in ${untilText(start - now)} · ` : ''}${fmtTime(start)}${a.calendar ? ` · ${a.calendar}` : ''}`;
      if (leaveAt) {
        const left = leaveAt - now;
        leave.replaceChildren(h('b', null, left > 0 ? countdown(left) : 'Now'), h('span', null, left > 0 ? `until you leave, by ${fmtTime(leaveAt)}` : `you planned to leave at ${fmtTime(leaveAt)}`));
      }
    };
    draw();
    const timer = setInterval(draw, 1000);
    let stepsTimer = null;
    const close = (action, detail) => {
      clearInterval(timer);
      clearInterval(stepsTimer);
      if (overlayRing) { clearInterval(overlayRing); overlayRing = null; }
      shade.classList.add('leaving');
      setTimeout(() => shade.remove(), 220);
      if (a.onAction) a.onAction(action, detail);
      else if (action !== 'dismiss') popupAction({ action, alert: a });
    };
    const actions = h('div', { class: 'ac-actions' },
      h('button', { class: 'ac-btn go', onclick: () => close('leaving') }, h('span', { class: 'e' }, '🚀'), 'Leaving now'),
      h('button', { class: 'ac-btn', onclick: () => close('snooze') }, h('span', { class: 'e' }, '⏱️'), `Snooze ${SNOOZE_MIN}m`),
      h('button', { class: 'ac-btn', onclick: () => breakdown() }, h('span', { class: 'e' }, '🔀'), 'Need a 2-min breakdown'));
    const stepsBox = h('div', { class: 'ac-steps', hidden: true });
    const breakdown = () => {
      if (overlayRing) { clearInterval(overlayRing); overlayRing = null; }
      actions.hidden = true;
      stepsBox.hidden = false;
      const bar = h('i');
      const label = h('div', { class: 'ac-timer-label' });
      const list = h('ol', null, (a.steps?.length ? a.steps : breakdownSteps(a)).map((text) => {
        const li = h('li', { onclick: () => { li.classList.toggle('done'); doneSound(); } }, h('span', { class: 'box' }), h('span', { class: 't' }, text));
        return li;
      }));
      const endAt = Date.now() + 120000;
      const tick = () => {
        const left = endAt - Date.now();
        bar.style.width = `${Math.max(0, left / 1200)}%`;
        label.textContent = left > 0 ? countdown(left) : 'Time!';
        if (left <= 0) clearInterval(stepsTimer);
      };
      stepsBox.replaceChildren(list, h('div', { class: 'ac-timer' }, bar), label,
        h('button', { class: 'ac-btn go', onclick: () => close('leaving') }, h('span', { class: 'e' }, '🚀'), 'Leaving now'));
      tick();
      stepsTimer = setInterval(tick, 1000);
    };
    // The end of a Hyperfocus session: where you are and the next step, saved into the entry's notes.
    const exitBox = a.kind === 'focus' && (() => {
      let present = false;
      const quiet = () => {
        if (overlayRing) { clearInterval(overlayRing); overlayRing = null; }
        if (!present) { present = true; a.onPresent?.(); }
      };
      const where = notesField('', 'What is done, what is half-done, what you were thinking');
      const next = notesField(a.nextStep || '', 'The very first thing to do when you come back');
      for (const box of [where, next]) box.addEventListener('input', quiet);
      // How deep it went (1 to 5), for the log: later it shows the hours you focus best.
      let rating = null;
      const rate = h('div', { class: 'ac-rate', role: 'radiogroup', 'aria-label': 'How deep did you get?' }, RATINGS.map((label, i) => h('button', {
        type: 'button', class: 'ac-rate-btn', role: 'radio', 'aria-checked': 'false', title: label,
        onclick: (ev) => {
          quiet();
          rating = rating === i + 1 ? null : i + 1;
          for (const b of rate.children) { const on = b === ev.currentTarget && rating; b.classList.toggle('on', !!on); b.setAttribute('aria-checked', String(!!on)); }
          rateLabel.textContent = rating ? RATINGS[rating - 1] : '';
        },
      }, String(i + 1))));
      const rateLabel = h('small', { class: 'ac-rate-label' });
      const save = () => close('save', { where: where.value, next: next.value, rating });
      next.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) save(); });
      setTimeout(() => where.focus(), 80);
      return h('div', { class: 'ac-exit' },
        h('label', null, h('span', null, 'Where I am'), where),
        h('label', null, h('span', null, 'Next step'), next),
        h('div', { class: 'ac-rate-row' }, h('span', null, 'How deep did you get?'), rate, rateLabel),
        h('div', { class: 'ac-actions' },
          h('button', { class: 'ac-btn go', onclick: () => { quiet(); save(); } }, h('span', { class: 'e' }, '📝'), 'Save to the notes and wind down'),
          h('button', { class: 'ac-btn', onclick: () => { quiet(); close('skip', { rating }); } }, 'Skip the note')));
    })();
    const KIND = { call: ['phone', 'Reminder call'], push: ['bell', 'Heads up'], leave: ['leave', 'Time to get going'], focus: ['target', a.early ? 'Stopping here' : 'Hard stop: time is up'] };
    const [ico, label] = KIND[a.kind] || KIND.leave;
    const card = h('div', { class: `action-card ${a.kind}`, 'data-key': a.key, css: { '--c': a.color || 'var(--accent)' } },
      h('div', { class: 'alert-head' }, icon(ico), h('span', null, a.snoozed ? 'Reminder (snoozed)' : label), h('span', { class: 'grow' }),
        !exitBox && h('button', { class: 'icon-btn', title: 'Close', onclick: () => close('dismiss') }, icon('x'))),
      h('div', { class: 'ac-title' }, a.title), when, leaveAt && leave, exitBox || [actions, stepsBox]);
    const shade = h('div', { class: 'action-shade' }, card);
    shade.dismiss = () => close('dismiss'); // closed from outside (the Hyperfocus X): its timers and bell stop too
    document.body.append(shade);
    if (exitBox) {
      // The exit is meant to be heard: the bell, again every 20 seconds until something is written or pressed.
      clearInterval(overlayRing);
      let rings = 0;
      focusBell();
      overlayRing = setInterval(() => { if (++rings >= 8) { clearInterval(overlayRing); overlayRing = null; } else focusBell(); }, 20000);
      return;
    }
    if (a.sound !== false) {
      if (a.kind === 'call') {
        clearInterval(overlayRing);
        let rings = 0;
        ringOnceHere();
        overlayRing = setInterval(() => { if (++rings >= 7) { clearInterval(overlayRing); overlayRing = null; } else ringOnceHere(); }, 2600);
      } else {
        chime('work');
      }
    }
    setTimeout(() => shade.isConnected && close('dismiss'), 30 * 60000);
  }

  function showAlertOverlay(a) {
    if (['call', 'push', 'leave'].includes(a.kind)) {
      if (onyx.isPhone && !cover.on) return; // no full-screen card: the bars at the top and the phone's notification say it
      return showActionCard(a);
    }
    let box = $('#alert-stack');
    if (!box) { box = h('div', { id: 'alert-stack' }); document.body.append(box); }
    if (box.querySelector(`[data-key="${CSS.escape(a.key)}"]`)) return;
    const start = new Date(a.start), end = new Date(a.end);
    const when = h('div', { class: 'alert-when' });
    const draw = () => {
      const left = start - Date.now();
      const range = `${fmtTime(start)}${Number.isNaN(+end) ? '' : ` – ${fmtTime(end)}`}`;
      when.replaceChildren(...(left > 30000 ? [h('b', null, `in ${untilText(left)}`), ` · at ${range}`] : [range]), a.calendar ? ` · ${a.calendar}` : '');
    };
    draw();
    const timer = setInterval(draw, 1000);
    const close = (action) => {
      clearInterval(timer);
      if (overlayRing && card.dataset.ringing) { clearInterval(overlayRing); overlayRing = null; }
      card.classList.add('leaving');
      setTimeout(() => card.remove(), 220);
      if (action !== 'dismiss') popupAction({ action, alert: a });
    };
    const card = h('div', { class: `alert-card ${a.kind}`, 'data-key': a.key, css: { '--c': a.color || 'var(--accent)' } },
      h('div', { class: 'alert-head' }, icon(a.kind === 'call' ? 'phone' : 'clock'),
        h('span', null, a.snoozed ? 'Reminder (snoozed)' : a.kind === 'call' ? 'Reminder call' : 'Starting now'),
        h('span', { class: 'grow' }), h('button', { class: 'icon-btn', title: 'Close', onclick: () => close('dismiss') }, icon('x'))),
      h('div', { class: 'alert-title' }, a.title),
      when,
      h('div', { class: 'alert-row' },
        h('button', { class: 'btn primary', onclick: () => close('open') }, 'Open'),
        h('button', { class: 'btn', onclick: () => close('snooze') }, `Snooze ${SNOOZE_MIN} min`),
        h('button', { class: 'btn', onclick: () => close('dismiss') }, 'Got it')));
    box.append(card);
    if (a.sound !== false) {
      if (a.kind === 'call') {
        card.dataset.ringing = '1';
        clearInterval(overlayRing);
        let rings = 0;
        ringOnceHere();
        overlayRing = setInterval(() => { if (++rings >= 7) { clearInterval(overlayRing); overlayRing = null; } else ringOnceHere(); }, 2600);
      } else {
        chime('work');
      }
    }
    setTimeout(() => card.isConnected && close('dismiss'), 15 * 60000);
  }

  // ------------------------------------------------------------ where an entry came from

  const ORIGIN = {
    google: { calendar: ['Google Calendar', '#4aa8ff'], tasklist: ['Google Tasks', '#f5b83d'] },
    microsoft: { calendar: ['Outlook', '#3b9cf5'], tasklist: ['Microsoft To Do', '#7aa7ff'] },
    ics: { calendar: ['Calendar link', '#3fd0c9'] },
    sheet: { calendar: ['Excel sheet', '#5fd38d'] },
    local: { calendar: ['Onyx', '#8b7cff'] },
  };

  /**
   * One line at the top of an entry's window: where it lives (Google Calendar, Google
   * Tasks, Outlook, To Do, a calendar link, or Onyx), which calendar or list and account,
   * and how it got there (added from Onyx, a goal's step, a Pi reminder, a repeat...).
   */
  function originRow(x) {
    if (x.kind === 'goal') {
      const list = S.calendars.find((c) => c.id === x.listId);
      return h('div', { class: 'origin', css: { '--o': '#8b7cff' } }, h('span', { class: 'origin-badge' }, 'Onyx goal'),
        h('span', { class: 'origin-text' }, `Kept in Onyx on this PC${list ? `. Its steps are tasks in ${PROVIDER_TASKS[list.provider] || 'your tasks'}: ${list.name} · ${list.accountLabel}` : ''}`));
    }
    const isTask = x.kind === 'task' || 'listId' in x || String(x.id || '').includes('/tl~');
    const calId = x.listId || x.calendarId || String(x.id || '').split('/').slice(0, 2).join('/');
    const cal = S.calendars.find((c) => c.id === calId);
    const provider = cal?.provider || x.provider || (calId.startsWith('local/') ? 'local' : '');
    const [badge, color] = ORIGIN[provider]?.[isTask ? 'tasklist' : 'calendar'] || ['Unknown source', '#7f7f89'];
    const where = [cal?.name || x.listName || x.calendarName, provider !== 'local' && cal?.accountLabel !== cal?.name && cal?.accountLabel].filter(Boolean).join(' · ');
    const series = tasks.find((t) => t.id === x.id)?.series || x.series;
    let how;
    if (provider === 'local') how = 'A time block made in Onyx, kept on this PC';
    else if (x.mirror) how = 'Made by Onyx so the Raspberry Pi phones you about a calendar entry';
    else if (x.goal) how = `Added by Onyx as a step of the goal "${x.goal.title}"`;
    else if (series && !series.managed) how = 'Repeats in Google Tasks';
    else if (x.madeHere) how = `Added from Onyx on ${fmtDay(fromYmd(x.madeHere))}`;
    else if (provider === 'ics') how = 'From a subscribed calendar link (read-only)';
    else if (provider === 'sheet') how = 'A row of a live Excel sheet (change it in the sheet)';
    else how = `Synced from ${badge}`;
    if (x.repeat || series?.managed) how += ', repeated by Onyx';
    else if (x.recur || x.seriesId) how += `, repeats (${recurText(x.recur).replace(/^./, (c) => c.toLowerCase())})`;
    return h('div', { class: 'origin', css: { '--o': color }, title: `${badge}${where ? ` · ${where}` : ''}\n${how}` },
      h('span', { class: 'origin-badge' }, badge),
      h('span', { class: 'origin-text' }, [where, how].filter(Boolean).join('  ·  ')));
  }
  const PROVIDER_TASKS = { google: 'Google Tasks', microsoft: 'Microsoft To Do' };

  // ------------------------------------------------------------ notes on entries
  // Every task, event, block and pinned document has a notes box. Notes go to Google or
  // Outlook where the entry can be written; otherwise they are kept in Onyx (`memo`).

  const notesOf = (x) => [x?.notes, x?.memo].map((s) => (s || '').trim()).filter(Boolean).join('\n\n');
  const cleanNote = (s) => String(s || '').replace(/\s+$/, '');

  /** A notes box that grows with what is written in it. */
  /**
   * A block's tasks, in its window: a "Tasks" box that, ticked, opens the list of what to get done
   * within the block. Each task can be ticked off (for that day of the block), dragged by its handle
   * to a new place (or moved with Alt+Up / Alt+Down), and taken off with ×; + (or Enter) adds another.
   * `onTick(id, done)` saves a tick at once, on a block already saved. get() gives { on, items } in order.
   */
  /** Colours a block can wear in place of its calendar's: bright enough on the dark grid, apart from each other. */
  const BLOCK_COLORS = [
    ['#8b7cff', 'Violet'], ['#4aa8ff', 'Blue'], ['#3fd0c9', 'Teal'], ['#5fd38d', 'Green'], ['#c3e35a', 'Lime'],
    ['#f5d04a', 'Yellow'], ['#ff9f4a', 'Orange'], ['#ff6b6b', 'Red'], ['#ff7eb6', 'Pink'], ['#c69a6d', 'Brown'], ['#9aa0a8', 'Grey'],
  ];

  /**
   * A row of colour swatches: the calendar's own colour first (a block with none of its own), then the
   * palette. `pick(color | null)` is told each choice; get() gives the one chosen.
   */
  function colorSwatches(current, calColor, pick, baseName = 'The calendar\'s colour') {
    let chosen = current || null;
    const sw = (color, name) => h('button', { type: 'button', class: `bcolor${color ? '' : ' cal'}`, title: name, 'aria-label': name,
      css: { '--s': color || calColor || 'var(--accent)' }, onclick: (e) => { e.stopPropagation(); chosen = color; draw(); pick?.(color); } });
    const row = h('div', { class: 'bcolors', role: 'radiogroup', 'aria-label': 'Colour' },
      sw(null, baseName), BLOCK_COLORS.map(([c, n]) => sw(c, n)));
    const draw = () => {
      [...row.children].forEach((b, i) => {
        const on = i === 0 ? !chosen : chosen === BLOCK_COLORS[i - 1][0];
        b.classList.toggle('on', on);
        b.setAttribute('aria-checked', String(on));
        b.setAttribute('role', 'radio');
      });
    };
    draw();
    return { el: row, get: () => chosen };
  }

  /** Gives a block its own colour (or its calendar's again), from the right-click menu: undoable. */
  async function colorBlock(src, color) {
    const key = src.seriesId || src.id, before = src.ownColor ? src.color : null;
    if ((color || null) === before) return;
    try {
      await onyx.setEventColor(key, color);
      recordAction(color ? `Coloured "${src.title}"` : `"${src.title}" in its calendar's colour`, () => onyx.setEventColor(key, before), () => onyx.setEventColor(key, color));
      refetch();
    } catch (err) {
      fail(err);
    }
  }

  // A task's or a block's name is kept short: 30 characters at most where it is typed. The count shows near the
  // end (and the input just stops there). Names already longer stay as they are until edited.
  const NAME_MAX = 30;
  function limitName(input, { count = true } = {}) {
    input.maxLength = NAME_MAX;
    if (!count) return input;
    const n = h('span', { class: 'name-count', 'aria-live': 'polite' });
    const draw = () => {
      const len = input.value.length;
      n.textContent = `${len}/${NAME_MAX}`;
      n.hidden = len < NAME_MAX - 8;
      n.classList.toggle('full', len >= NAME_MAX);
    };
    input.addEventListener('input', draw);
    draw();
    requestAnimationFrame(() => { if (input.isConnected && !n.isConnected) input.after(n); });
    return input;
  }

  // ---- a block's links: a website, a Drive file or a Notion page it is about, opened from the bubble beside it
  // (showTapBubble) or from here. Kept in Onyx by the block (a repeat's by its series), on read-only calendars too.
  const linkKindText = (l) => (l.source === 'drive' ? KIND_LABEL[l.kind] || 'Google Drive file'
    : l.source === 'notion' ? `Notion${l.kind === 'database' ? ' database' : ' page'}` : hostOf(l.url));
  const linkMark = (l) => h('span', { class: `link-mark ${l.source || 'web'}` }, l.icon || (l.source === 'drive' ? '▤' : l.source === 'notion' ? 'N' : icon('link')));
  function blockLinkField(initial = []) {
    const items = (initial || []).map((l) => ({ ...l }));
    const list = h('div', { class: 'blink-list' });
    const adder = h('div', { class: 'blink-adder', hidden: true });
    const draw = () => list.replaceChildren(...items.map((l, i) => h('div', { class: 'blink' },
      linkMark(l),
      h('button', { type: 'button', class: 'blink-t', title: `Open ${l.url}`, onclick: () => onyx.open(l.url) }, h('b', null, l.title), h('small', null, linkKindText(l))),
      h('button', { type: 'button', class: 'x', title: 'Take this link off', onclick: () => { items.splice(i, 1); draw(); } }, icon('x')))));
    const add = (l) => {
      if (items.some((x) => x.url === l.url)) return toast('That one is already linked.');
      items.push(l);
      draw();
      adder.hidden = true;
      adder.replaceChildren();
    };
    const web = () => {
      const url = h('input', { type: 'url', placeholder: 'https://…', spellcheck: false, autocomplete: 'off', 'aria-label': 'Web address' });
      const name = h('input', { type: 'text', placeholder: 'Name (optional)', spellcheck: false, maxLength: 120, 'aria-label': 'Name' });
      const go = () => {
        let u = url.value.trim();
        if (!u) return url.focus();
        if (!/^https?:\/\//i.test(u)) u = `https://${u}`;
        try { new URL(u); } catch { return toast('That does not look like a web address.', 'warn'); }
        add({ url: u, title: name.value.trim() || hostOf(u), source: 'web' });
      };
      for (const el of [url, name]) el.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
      adder.replaceChildren(url, name, h('button', { type: 'button', class: 'btn primary', onclick: go }, 'Link'));
      adder.hidden = false;
      if (!MOBILE) url.focus();
    };
    const search = (source) => {
      const q = h('input', { type: 'text', placeholder: source === 'notion' ? 'Search your Notion pages…' : 'Search your Drive…', spellcheck: false, autocomplete: 'off' });
      const found = h('div', { class: 'blink-found' }, h('p', { class: 'pop-meta' }, 'Loading…'));
      let seq = 0, timer = null;
      const run = async () => {
        const mine = ++seq;
        try {
          const res = source === 'notion' ? await onyx.searchNotion(q.value) : await onyx.searchDrive(q.value);
          if (mine !== seq) return;
          found.replaceChildren(...(res.length ? res.slice(0, 8).map((r) => h('button', { type: 'button', class: 'blink-pick', onclick: () => add({ url: r.url, title: r.title, source, kind: r.kind, icon: r.icon }) },
            linkMark({ ...r, source }), h('span', null, h('b', null, r.title), h('small', null, linkKindText({ ...r, source }))))) : [h('p', { class: 'pop-meta' }, source === 'notion'
            ? 'Nothing found. Notion only shows Onyx the pages shared with it (in Notion: ••• → Connections).' : 'Nothing found.')]));
        } catch (err) {
          if (mine === seq) found.replaceChildren(h('p', { class: 'pop-meta problem' }, err.message));
        }
      };
      q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 300); });
      adder.replaceChildren(q, found);
      adder.hidden = false;
      if (!MOBILE) q.focus();
      run();
    };
    const toggle = (fn, arg) => () => { if (!adder.hidden && adder.dataset.kind === String(arg)) { adder.hidden = true; return; } adder.dataset.kind = String(arg); fn(arg); };
    draw();
    return {
      el: h('div', { class: 'blink-field' }, list,
        h('div', { class: 'blink-add' },
          h('button', { type: 'button', class: 'link-btn inline', onclick: toggle(web, 'web') }, '+ Website'),
          h('button', { type: 'button', class: 'link-btn inline', onclick: toggle(search, 'drive') }, '+ Drive'),
          h('button', { type: 'button', class: 'link-btn inline', onclick: toggle(search, 'notion') }, '+ Notion')),
        adder),
      get: () => items,
    };
  }

  function blockTaskField(initial = [], { onTick } = {}) {
    const newId = () => Math.random().toString(36).slice(2, 10);
    const on = h('input', { type: 'checkbox', checked: initial.length > 0 });
    const list = h('ol', { class: 'btask-list' });
    const count = h('span', { class: 'btask-count' });
    const note = h('small', { class: 'btask-note', hidden: true }, 'Unticked, the list comes off this block when you save.');
    const rows = () => [...list.children];
    const drawCount = () => {
      const filled = rows().filter((li) => li.q.input.value.trim());
      count.textContent = filled.length ? `${filled.filter((li) => li.q.done).length}/${filled.length}` : '';
    };
    const addRow = (t, { focus = false, after = null } = {}) => {
      const input = limitName(h('input', { type: 'text', class: 'btask-in', value: t?.text || '', placeholder: 'A task for this block', spellcheck: true, 'aria-label': 'Task' }), { count: false });
      const tick = h('button', { type: 'button', class: 'btask-tick', title: 'Done' }, icon('check'));
      const grip = h('span', { class: 'btask-grip', title: 'Drag to move it' }, icon('grip'));
      const x = h('button', { type: 'button', class: 'btask-x', title: 'Take this one off', 'aria-label': 'Take this task off' }, icon('x'));
      const li = h('li', { class: 'btask' }, grip, tick, input, x);
      li.q = { id: t?.id || newId(), done: !!t?.done, saved: !!t?.id, input };
      const drawTick = () => { li.classList.toggle('done', li.q.done); tick.setAttribute('aria-pressed', String(li.q.done)); };
      tick.addEventListener('click', () => {
        li.q.done = !li.q.done;
        drawTick();
        drawCount();
        if (li.q.done) doneSound();
        if (li.q.saved && input.value.trim()) onTick?.(li.q.id, li.q.done);
      });
      x.addEventListener('click', () => {
        const near = li.nextElementSibling || li.previousElementSibling;
        li.remove();
        drawCount();
        near?.q.input.focus();
      });
      input.addEventListener('input', drawCount);
      input.addEventListener('keydown', (e) => {
        e.stopPropagation(); // Enter here is a new task, not "save the block"
        if (e.key === 'Enter') { e.preventDefault(); addRow(null, { focus: true, after: li }); }
        else if (e.key === 'Backspace' && !input.value && list.children.length > 1) {
          e.preventDefault();
          const near = li.previousElementSibling || li.nextElementSibling;
          li.remove();
          drawCount();
          near?.q.input.focus();
        } else if (e.altKey && e.key === 'ArrowUp' && li.previousElementSibling) {
          e.preventDefault();
          li.previousElementSibling.before(li);
          input.focus();
        } else if (e.altKey && e.key === 'ArrowDown' && li.nextElementSibling) {
          e.preventDefault();
          li.nextElementSibling.after(li);
          input.focus();
        }
      });
      // Dragged by its handle, with a mouse, a pen or a finger: it takes the place of the row it passes.
      grip.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        try { grip.setPointerCapture(e.pointerId); } catch { /* a pointer the page made up: it moves without the capture */ }
        li.classList.add('dragging');
        const move = (ev) => {
          const before = rows().find((r) => r !== li && ev.clientY < r.getBoundingClientRect().top + r.getBoundingClientRect().height / 2);
          if (before) { if (li.nextElementSibling !== before) before.before(li); } else if (list.lastElementChild !== li) list.append(li);
        };
        const up = () => {
          li.classList.remove('dragging');
          grip.removeEventListener('pointermove', move);
          grip.removeEventListener('pointerup', up);
          grip.removeEventListener('pointercancel', up);
        };
        grip.addEventListener('pointermove', move);
        grip.addEventListener('pointerup', up);
        grip.addEventListener('pointercancel', up);
      });
      drawTick();
      if (after) after.after(li); else list.append(li);
      if (focus) input.focus();
      drawCount();
      return li;
    };
    const add = h('button', { type: 'button', class: 'btask-add', onclick: () => addRow(null, { focus: true }) }, icon('plus'), 'Add a task');
    const panel = h('div', { class: 'btask-panel' }, list, add);
    for (const t of initial) addRow(t);
    const sync = () => {
      panel.hidden = !on.checked;
      note.hidden = on.checked || !initial.length;
      if (on.checked && !list.children.length) addRow(null, { focus: !MOBILE });
    };
    on.addEventListener('change', sync);
    sync();
    return {
      el: h('div', { class: 'btask-field' }, h('label', { class: 'check' }, on, 'Tasks', count), panel, note),
      get: () => ({
        on: on.checked,
        items: on.checked ? rows().map((li) => ({ id: li.q.id, text: li.q.input.value.trim(), done: li.q.done })).filter((t) => t.text) : [],
      }),
    };
  }

  function notesField(value, placeholder = 'Notes: anything you want to remember about this') {
    const box = h('textarea', { class: 'notes-field', rows: 2, placeholder, value: value || '', spellcheck: true });
    const fit = () => { box.style.height = 'auto'; box.style.height = `${Math.min(box.scrollHeight + 2, 260)}px`; };
    box.addEventListener('input', fit);
    // Fit once the popup has its real width: measured earlier, the text wraps narrow and the box opens at full height.
    let width = 0;
    new ResizeObserver(() => { if (box.clientWidth && box.clientWidth !== width) { width = box.clientWidth; fit(); } }).observe(box);
    return box;
  }

  /** A short preview of an entry's notes for lists. */
  const notePreview = (text) => text && h('div', { class: 'note-preview', title: text }, icon('note'), h('span', null, text.replace(/\s*\n+\s*/g, ' · ')));

  const fmtTime = (d) => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: S.settings.hour12 });
  const fmtDay = (d) => d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
  const quietLabel = () => `${fmtTime(at('2000-01-01', S.settings.pi.quietStart))} to ${fmtTime(at('2000-01-01', S.settings.pi.quietEnd))}`;

  /** `action` ({ label, run }) adds a button to the toast, like Undo. */
  let toldOffline = 0;
  function toast(message, kind = '', action) {
    // The phone with its PC out of reach: the title bar says so already. Something tapped that needs the PC
    // gets a short, calm word (not an error), and not again and again.
    if (onyx.offlineText && message === onyx.offlineText) {
      if (Date.now() - toldOffline < 30000) return;
      toldOffline = Date.now();
      kind = '';
    }
    const ms = action ? 8000 : kind ? 6000 : 3200;
    // Fades out rather than vanishing; a tap anywhere on it (but its button) puts it away at once.
    const away = (t) => { clearTimeout(t._timer); t.classList.add('going'); setTimeout(() => t.remove(), 160); };
    // The same message again (a button tapped twice) keeps the one already showing up for longer.
    const same = !action && [...$('#toasts').children].find((t) => !t.classList.contains('has-action') && !t.classList.contains('going') && t.textContent === String(message));
    if (same) {
      clearTimeout(same._timer);
      same._timer = setTimeout(() => away(same), ms);
      return;
    }
    const el = h('div', { class: `toast ${kind}${action ? ' has-action' : ''}`, role: 'status', onclick: (e) => { if (!e.target.closest('.toast-action')) away(el); } },
      h('span', { class: 'toast-text' }, message),
      action && h('button', { class: 'toast-action', onclick: () => { away(el); action.run(); } }, action.label));
    $('#toasts').append(el);
    el._timer = setTimeout(() => away(el), ms);
  }

  // ---- bugs: a slip in Onyx's own code (not a refusal from Google, the PC or the network) shows as a
  // short word, not a line of code. What happened is kept, and sent to the PC (bugs.js), so it can be fixed.
  const BUG_RE = /Cannot read propert|Cannot set propert|is not a function|is not defined|is not iterable|Cannot access '|before initialization|Maximum call stack|Invalid time value|Invalid array length/;
  const BUGS = 'onyx.bugs';
  /** Says why something didn't work: the message as it is, or, for a bug, a short word (and the bug is kept). */
  function fail(err, kind = 'error') {
    const message = err?.message || String(err || '');
    if (err?.outdated) return toast(message, 'warn'); // an older PC: a note, not an error
    if (!BUG_RE.test(message)) return toast(message || 'Something went wrong.', kind);
    noteBug(err);
    toast('Something went wrong there. Onyx noted it so it can be fixed.', kind);
  }
  function noteBug(err) {
    console.error(err);
    try {
      const list = JSON.parse(localStorage.getItem(BUGS) || '[]');
      list.push({ at: new Date().toISOString(), where: onyx.isPhone ? 'phone' : 'window', version: S?.version || '',
        message: String(err?.message || err).slice(0, 300), stack: String(err?.stack || '').slice(0, 3000) });
      localStorage.setItem(BUGS, JSON.stringify(list.slice(-30)));
    } catch { /* not kept */ }
    setTimeout(sendBugs, 0);
  }
  let sendingBugs = false;
  /** Hands the bugs kept here to the PC; kept until it is in reach. */
  async function sendBugs() {
    if (sendingBugs || !onyx.reportBugs) return;
    let list;
    try { list = JSON.parse(localStorage.getItem(BUGS) || '[]'); } catch { return; }
    if (!list.length) return;
    sendingBugs = true;
    try {
      await onyx.reportBugs(list);
      const now = JSON.parse(localStorage.getItem(BUGS) || '[]');
      localStorage.setItem(BUGS, JSON.stringify(now.slice(list.length)));
    } catch { /* kept for the next time */ } finally {
      sendingBugs = false;
    }
  }

  // Starts that were slow, or never finished (boot.js keeps the last few, each step timed): handed to the PC
  // once, so the step that held them up can be found.
  const STARTS = 'onyx.starts';
  let sendingStarts = false;
  async function sendStarts() {
    if (sendingStarts || !onyx.reportStarts) return;
    let list;
    try { list = JSON.parse(localStorage.getItem(STARTS) || '[]'); } catch { return; }
    if (!Array.isArray(list) || !list.length) return;
    const now = list[list.length - 1]; // this start
    const worth = list.filter((s) => s && !s.sent && (s.done ? s.ms > 8000 : s !== now));
    if (!worth.length) return;
    sendingStarts = true;
    try {
      await onyx.reportStarts(worth);
      const sent = new Set(worth.map((s) => s.at));
      const kept = JSON.parse(localStorage.getItem(STARTS) || '[]');
      localStorage.setItem(STARTS, JSON.stringify(kept.map((s) => (sent.has(s?.at) ? { ...s, sent: true } : s))));
    } catch { /* kept for the next time (an older PC doesn't take them) */ } finally {
      sendingStarts = false;
    }
  }

  // The phone talking to an older Onyx on the PC: say so once, not on every reload.
  let toldOutdated = false;
  function outdated(err) {
    if (!err?.outdated) return false;
    if (!toldOutdated) toast(err.message, 'warn');
    toldOutdated = true;
    return true;
  }

  /** Saves a pomodoro split. An older PC without the timer keeps the entry and just skips the split. */
  async function savePomodoro(id, split) {
    try {
      await onyx.setPomodoro(id, split);
    } catch (err) {
      if (!outdated(err)) throw err;
    }
  }

  let lastProblems = '';
  // Accounts whose sign-in has expired (accounts.js: "<label>: the sign-in expired…"), told by the PC with
  // the events. They get a card at the top of Settings (signInCard), and the error a button that opens it.
  const expiredSignIns = new Set();
  const EXPIRED_RE = /^(.+?): the sign-in expired/;
  function showProblems(errors) {
    const list = errors || [];
    const was = [...expiredSignIns].join('|');
    expiredSignIns.clear();
    for (const e of list) { const m = EXPIRED_RE.exec(String(e)); if (m) expiredSignIns.add(m[1]); }
    const text = list.join('  ·  ');
    if (text && text !== lastProblems) toast(text, 'error', expiredSignIns.size ? { label: 'Sign in', run: () => openSettings(MOBILE ? SET_HOME : 'calendars') } : undefined);
    lastProblems = text;
    // An open Settings shows the card (or loses it) at once.
    if ([...expiredSignIns].join('|') !== was && !$('#modal').hidden && $('.sheet.settings', $('#modal'))) openSettings(settingsTab);
  }
  // 1.141.0: a bar that stays while a calendar can't be read, instead of a toast that goes. With a
  // saved copy (hub.js keptEvents) it says the entries shown are that copy, and from when; without
  // one it says plainly that the calendar is missing. Both say how to fix it.
  function showSaved(saved) {
    const bar = $('#saved-bar');
    if (!bar) return;
    const fmt = (at) => new Date(at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: S.settings.hour12 !== false });
    const copied = new Map(saved.map((s) => [s.account, s.at]));
    const missing = [...expiredSignIns].filter((a) => !copied.has(a));
    if (!copied.size && !missing.length) { bar.hidden = true; bar.replaceChildren(); return; }
    const why = expiredSignIns.size ? 'its sign-in expired' : "it can't be reached right now";
    const lines = [
      ...[...copied].map(([a, at]) => `Showing a saved copy of ${a} from ${fmt(at)}: ${expiredSignIns.has(a) ? 'its sign-in expired' : "it can't be reached right now"}. New changes won't show until it's fixed.`),
      ...missing.map((a) => `${a} isn't showing: ${why}, and there is no saved copy yet.`),
    ];
    bar.replaceChildren(h('span', { class: 'saved-what' }, icon('shield'), h('span', null, lines.join('  '))),
      expiredSignIns.size ? h('button', { class: 'btn', onclick: () => openSettings(MOBILE ? SET_HOME : 'calendars') }, onyx.isWeb ? 'Renew sign-in' : onyx.isPhone ? 'How to fix' : 'Sign in again') : null);
    bar.hidden = false;
  }

  /**
   * The phone, until it works without the PC (1.157.0): a bar that stays on the calendar and says what is
   * left to do. Without it, a phone that still needed the PC showed only what it had saved whenever the PC
   * was off, and nothing said why. Once on, the bar shows only if syncing through Google Drive stops working.
   */
  const NOPC_TEXT = {
    waiting: ['Almost there: choose Allow in Onyx on your PC. Then this phone works with the PC off.', null],
    declined: ['Your PC said no to this phone working without it, so it only shows what was saved while the PC is off.', 'Ask again'],
    'pc-off': ['This phone still needs your PC. On the PC, turn on Sync through Google Drive (Settings → Desktops), and the phone sets itself up.', 'How'],
    'old-pc': ['This phone still needs your PC. Update Onyx on the PC, and the phone sets itself up.', 'How'],
    '': ['This phone still needs your PC: while it is off, you only see what was saved. Open Onyx on your PC with the phone in reach, and choose Allow there once.', 'Set up'],
  };
  async function showNoPc() {
    const bar = $('#nopc-bar');
    if (!bar || !onyx.isPhone || onyx.isWeb || !onyx.standalone || !onyx.paired?.()) return;
    let info;
    try { info = await onyx.standalone.info(); } catch { return; }
    let text, action;
    if (info.on) {
      if ((info.state === 'ok' || info.state === 'working') && !info.error && !info.expired) { bar.hidden = true; bar.replaceChildren(); return; }
      [text, action] = [`Syncing through Google Drive has stopped${info.error ? `: ${info.error}` : ''}. With your PC off, this phone shows only what it saved.`, 'How to fix'];
    } else {
      const state = onyx.standalone.auto?.()?.state || '';
      [text, action] = NOPC_TEXT[state] || NOPC_TEXT[''];
      if (state === 'error') [text, action] = NOPC_TEXT[''];
    }
    const run = action === 'Ask again'
      ? () => { onyx.standalone.askAgain(); toast('Asked again: choose Allow in Onyx on your PC.'); setTimeout(showNoPc, 500); }
      : () => openSettings('connection');
    bar.replaceChildren(h('span', { class: 'saved-what' }, icon('device'), h('span', null, text)),
      action ? h('button', { class: 'btn', onclick: run }, action) : null);
    bar.hidden = false;
  }

  /**
   * Onyx on the web whose own copy of the sign-in ran out (1.152.0). It can't fetch the PC's new one from
   * Drive (that needs a sign-in too), so it takes a new setup link from the PC, or signs in again itself
   * when it was set up with its own Google client. Nothing kept in the browser is lost either way.
   */
  function webRenew() {
    const box = h('div', { class: 'web-renew' });
    const said = h('p', { class: 'problem', hidden: true });
    const link = h('input', { type: 'text', placeholder: 'Paste the setup link from your PC', spellcheck: false, autocomplete: 'off' });
    const code = h('input', { type: 'text', class: 'code-input', placeholder: 'Sync code: ABCD-EFGH-JKLM-NPQR', spellcheck: false, autocomplete: 'off', maxlength: 19 });
    const go = h('button', { class: 'btn primary', type: 'submit' }, 'Renew');
    const form = h('form', { class: 'connect-form', onsubmit: async (e) => {
      e.preventDefault();
      const blob = new URLSearchParams(String(link.value).replace(/^[^#]*#/, '')).get('setup') || String(link.value).trim();
      if (!blob) { said.textContent = 'Paste the setup link from your PC first.'; said.hidden = false; return; }
      go.disabled = true;
      go.textContent = 'Renewing…';
      try {
        await onyx.standalone.setUp(code.value, blob);
        location.reload();
      } catch (err) {
        said.textContent = err.message;
        said.hidden = false;
        go.disabled = false;
        go.textContent = 'Renew';
      }
    } }, link, code, go);
    box.append(
      h('p', { class: 'hint' }, 'Until then, this browser shows the saved copy. To renew it: on your PC, open Onyx, then Settings → Desktops. Under Onyx on the web, copy the setup link, and paste it here with the sync code. Nothing kept here is lost.'),
      said, form);
    onyx.standalone?.info().then((i) => {
      if (i.ownClient) box.prepend(h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: () => onyx.standalone.signIn().catch(fail) }, 'Sign in with Google again')));
    }).catch(() => {});
    return box;
  }

  /** At the top of Settings while a sign-in has expired: who, and the way to sign in again. */
  function signInCard() {
    if (!expiredSignIns.size) return null;
    const who = [...expiredSignIns];
    const providerOf = (label) => S.accounts.find((a) => a.label === label)?.provider || 'google';
    const google = who.filter((l) => providerOf(l) === 'google');
    const ms = who.filter((l) => providerOf(l) === 'microsoft');
    return h('div', { class: 'card signin-card' },
      h('h4', null, icon('shield'), 'Sign in again', h('span', { class: 'badge warn' }, 'Expired')),
      h('p', null, `The sign-in for ${who.join(', ')} expired, so its calendars and tasks can't load until you sign in again.`),
      onyx.isWeb ? webRenew()
      : onyx.isPhone
        ? h('p', { class: 'hint' }, 'Signing in happens on your PC, in its browser: open Settings in Onyx on the PC, and press Sign in again at the top.')
        : h('div', { class: 'row' },
          google.length > 0 && h('button', { class: 'btn primary', onclick: () => act(() => onyx.connectGoogle(), 'Google signed in again') }, 'Sign in with Google again'),
          ms.length > 0 && h('button', { class: 'btn primary', onclick: () => act(() => onyx.connectMicrosoft(S.microsoft.clientId), 'Outlook signed in again') }, 'Sign in with Microsoft again')));
  }

  // ------------------------------------------------------------ Pi call timing
  // Mirrors callTime() in src/main/taskname.js: the Pi checks on the hour and
  // half-hour, and phones at the first check inside the lead time.

  function piCallTime(start, before = null) {
    const pi = S.settings.pi;
    const grid = Math.max(1, Number(pi.checkEvery) || 30) * 60000; // how often the Pi looks
    const callAt = new Date(Math.ceil((start.getTime() - ((before ?? pi.leadMinutes) + 2) * 60000) / grid) * grid);
    const mins = (v) => { const [a, b] = v.split(':').map(Number); return a * 60 + b; };
    const t = callAt.getHours() * 60 + callAt.getMinutes();
    const qs = mins(pi.quietStart), qe = mins(pi.quietEnd);
    return { at: callAt, quiet: qs > qe ? (t >= qs || t < qe) : (t >= qs && t < qe) };
  }

  const hasGoogleTasks = () => S.calendars.some((c) => c.kind === 'tasklist' && c.provider === 'google');

  /** When the Pi reaches out (mirrors piAlerts in hub.js): the last look before the leave-by or picked time. */
  /** When an escalation reaches out (hub.js piAlerts): the first time, and critical's three calls, 10 minutes apart. */
  function ladderTimes(start, before, leaveBy, modes) {
    const base = before != null ? start.getTime() - before * 60000 : leaveBy ? start.getTime() : null;
    if (base == null || !modes.length) return [];
    const grid = ((S.settings.calls?.method || S.calls?.method || 'pi') === 'pi' ? Math.max(1, Number(S.settings.pi?.checkEvery) || 30) : 1) * 60000;
    const first = Math.floor(base / grid) * grid;
    if (!modes.includes('critical')) return [new Date(first)];
    return [0, 1, 2].map((i) => new Date(first + i * Math.max(grid, 600000)));
  }

  /** What the window says each chosen mode will do, in order, said the way reminders go out (Settings → Calls & alerts). */
  function ladderText(times, modes) {
    const t = times.map((d) => fmtTime(d));
    const how = S.settings.calls?.method || S.calls?.method || 'pi';
    const caller = { pi: 'The Pi phones you', twilio: 'Onyx phones you', ntfy: 'Onyx sends a loud push', alarm: 'Your phone rings an alarm' }[how];
    const pusher = { pi: 'The Pi sends a push alert', twilio: S.calls?.ntfyTopic ? 'Onyx sends a push' : 'Onyx phones you', ntfy: 'Onyx sends a push', alarm: 'Your phone rings an alarm' }[how];
    const list = (xs) => (xs.length < 2 ? xs[0] : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);
    const out = [];
    if (modes.includes('push')) out.push(`${pusher} at ${t[0]}.`);
    if (modes.includes('call')) out.push(`${caller} at ${t[0]}.`);
    // Twilio can tell an answered call (a person, not voicemail): the rest stop. Otherwise "Leaving now" stops them.
    if (modes.includes('critical')) out.push(`${caller} at ${list(t)}, ${how === 'twilio' ? 'stopping once you answer (or tap Leaving now)' : 'unless you tap Leaving now'}.`);
    if (modes.includes('alarm')) out.push(`Your phone rings an alarm at ${t[0]}, until you press a button.`);
    return out.join(' ');
  }

  /** The Pi's looks it could phone at for something starting at `start` (at least 15 minutes apart): from the day before up to the start. */
  function callSlots(start) {
    const half = Math.max(15, Number(S.settings.pi?.checkEvery) || 30) * 60000;
    const out = [];
    for (let t = Math.floor((start.getTime() - 60000) / half) * half; t > start.getTime() - 24 * 3600000 && t > Date.now(); t -= half) out.push(new Date(t));
    return out;
  }

  /** What the Pi will do for something starting at `start` (`before`: a picked call time, as minutes before): { text, tone, allowed }. */
  function piStatus(start, allDay, before = null) {
    if (!hasGoogleTasks()) return { text: 'Connect Google in Settings. The Pi reads Google Tasks.', tone: '', allowed: false };
    if (allDay) return { text: 'Needs a start time, so not for all-day entries.', tone: '', allowed: false };
    if (start <= new Date()) return { text: 'This has already started.', tone: '', allowed: false };
    const call = piCallTime(start, before);
    if (call.quiet) return { text: `Would ring at ${fmtTime(call.at)}, inside quiet hours (${quietLabel()}), so the Pi skips it.`, tone: 'warn', allowed: true };
    return { text: `The Pi phones you at ${fmtTime(call.at)}${sameDay(call.at, start) ? '' : ' the day before'}.`, tone: 'ok', allowed: true };
  }

  // ------------------------------------------------------------ calendar grid

  const visible = (id) => !S.settings.hidden[id];

  function toFc(e) {
    return {
      id: e.id, title: e.title, start: e.start, end: e.end, allDay: e.allDay,
      backgroundColor: e.color, borderColor: e.color,
      // Tasks can be dragged to another day or time, but keep their length.
      editable: e.kind === 'task' ? !!e.movable : e.writable && e.kind === 'event',
      // An entry or a timed task can be stretched by its top or bottom edge.
      durationEditable: (e.kind === 'event' && e.writable) || (e.kind === 'task' && !!e.movable && !e.allDay),
      classNames: [e.kind === 'task' ? 'is-task' : e.kind === 'goal' ? 'is-goal' : 'is-event', e.kind === 'goal' || e.aware ? '' : 'can-tick', e.aware ? 'is-aware' : '', e.done ? 'is-done' : '', matchesFilter(e.tags) ? '' : 'is-dim', e.offline ? 'is-offline' : '', e.unsaved ? 'is-unsaved' : '', e.saved ? 'saved-copy' : ''],
      extendedProps: { src: e },
    };
  }

  // A pasted entry shows at once, as it will look, while it is made (in Google or Outlook that takes a
  // moment): a stand-in, not to be opened or moved, until a load of the calendar brings the real one.
  const pending = new Set();
  function showPending(e) {
    const fc = toFc({ ...e, id: `pending:${Math.random().toString(36).slice(2)}`, pending: true, writable: false, movable: false });
    const ev = calendar.addEvent({ ...fc, editable: false, durationEditable: false, classNames: [...fc.classNames, 'is-pending'] });
    if (ev) pending.add(ev);
    return ev;
  }
  function dropPending(ev) {
    if (!ev) return;
    pending.delete(ev);
    ev.remove();
  }

  async function source(info, ok) {
    try {
      const force = forceNext;
      forceNext = false;
      const began = Date.now();
      const { events, errors, saved } = await onyx.events(info.start.toISOString(), info.end.toISOString(), force);
      showProblems(errors);
      showSaved(saved || []);
      ok(events.filter((e) => e.kind !== 'goal' && visible(e.calendarId) && !carriedOver(e)).map(toFc));
      // A stand-in goes once a load that started after its entry was made has brought the real one.
      for (const ev of [...pending]) if (ev.extendedProps.madeAt && ev.extendedProps.madeAt <= began) dropPending(ev);
    } catch (err) {
      if (!err.offline) fail(err);
      ok([]);
    }
  }

  // Reloading the entries while one is being carried pulls it out from under the finger, and its
  // outline was left stuck on the grid: a reload then waits until the drag is over.
  const midDrag = () => dragging() || !!document.querySelector('#calendar .fc-event-dragging, #calendar .fc-event-resizing');
  function refetch(force) {
    if (force) forceNext = true;
    if (midDrag()) { refetch.later = true; return; }
    refetch.later = false;
    calendar.refetchEvents();
    if (graph.on) loadGraph();
    clearTimeout(refetch.pomo);
    refetch.pomo = setTimeout(refreshPomodoros, 400); // blocks may have moved or changed
  }


  /** An open task from an earlier day: it waits in the Rollover tray, not on the timeline. */
  const carriedOver = (e) => e.kind === 'task' && !e.done && !!e.start && (e.allDay ? e.start : ymd(new Date(e.start))) < ymd(new Date());

  function eventContent(arg) {
    if (arg.event.display === 'background' && arg.event.extendedProps.occ) return chunkContent(arg);
    const src = arg.event.extendedProps.src;
    // The block being dragged out has no entry behind it yet: show just its times (a time chunk's, on a day's left half).
    if (!src) {
      const chunk = document.body.classList.contains('making-chunk');
      return { domNodes: [h('div', { class: 'ev' }, h('div', { class: 'ev-title' }, h('span', { class: 't' }, chunk ? `Time chunk${arg.timeText ? ` · ${arg.timeText}` : ''}` : arg.timeText || 'New block')))] };
    }
    const notes = notesOf(src);
    if (src.kind === 'goal') {
      // A goal's time frame: one bar with its progress.
      const p = src.progress || { done: 0, total: 0, percent: 0 };
      return { domNodes: [h('div', { class: 'ev goal-bar', css: { '--p': `${p.percent}%` }, title: `Goal: ${src.title}\n${p.done} of ${p.total} steps done${notes ? `\n\n${notes}` : ''}` },
        h('div', { class: 'ev-title' }, icon('flag'), h('span', { class: 't' }, src.title), p.total > 0 && h('span', { class: 'goal-pct' }, `${p.percent}%`)))] };
    }
    const title = h('div', { class: 'ev-title' },
      // A task's circle: clicking it ticks the task off (eventClick); the rest opens it.
      // Just to keep in mind: nothing to tick.
      (src.kind === 'task' || src.kind === 'event') && !src.aware && h('span', { class: 'dot', title: src.done ? 'Done. Tap to bring it back' : 'Mark done' }, src.done && checkMark()),
      h('span', { class: 't' }, arg.event.title),
      src.goal && h('span', { class: 'ev-goal', title: `A step toward: ${src.goal.title}` }, icon('flag')),
      src.repeat && h('span', { title: REPEAT[src.repeat] }, icon('repeat')),
      // A repeating block wears its repeat as a tag.
      src.kind === 'event' && (src.recur || src.seriesId) && h('span', { class: 'ev-recur', title: recurText(src.recur) }, icon('repeat')),
      src.pomodoro && h('span', { class: 'ev-pomo', title: `Pomodoro: ${src.pomodoro.work} min work, ${src.pomodoro.rest} min rest` }, icon('clock')),
      src.taskList?.length > 0 && h('span', { class: `ev-tasks${src.taskList.every((t) => t.done) ? ' all' : ''}`,
        title: src.taskList.map((t) => `${t.done ? '✓' : '○'} ${t.text}`).join('\n') },
        icon('tasks'), `${src.taskList.filter((t) => t.done).length}/${src.taskList.length}`),
      src.piCall && icon('phone'),
      notes && icon('note'),
      src.kind === 'event' && !src.writable && icon('lock'),
      src.tags?.length > 0 && h('span', { class: 'tagdots', title: src.tags.map((t) => `#${t}`).join(' ') },
        src.tags.slice(0, 4).map((t) => h('i', { css: { '--t': tagColor(t) } }))));
    // On the PC, hovering shows a preview card (showPeek); the phone keeps the plain tooltip.
    // A goal's step: how far along the goal is, as a bar across its block.
    const gp = src.goal?.progress;
    const goalBar = gp && gp.total > 0 && h('div', { class: 'ev-goalbar', css: { '--p': `${gp.percent}%`, '--g': src.goal.color || '#8b7cff' }, title: `${src.goal.title}: ${gp.done} of ${gp.total} steps done (${gp.percent}%)` }, h('i'));
    const travel = travelPart(arg, src);
    return { domNodes: [h('div', { class: `ev${travel ? ' has-travel' : ''}`, title: notes && MOBILE ? `${arg.event.title}\n\n${notes}` : null }, travel, title, h('div', { class: 'ev-time' }, arg.timeText || (arg.event.allDay ? 'All day' : '')), goalBar)] };
  }

  /** A block's travel time as its own band across the top, as tall as the trip is long. */
  function travelPart(arg, src) {
    const mins = src.leaveBy;
    if (!mins || arg.event.allDay || !arg.event.end || !arg.view.type.startsWith('timeGrid')) return null;
    const total = (arg.event.end - arg.event.start) / 60000;
    if (total <= mins) return null;
    const there = new Date(arg.event.start.getTime() + mins * 60000);
    return h('div', { class: 'ev-travel', css: { '--travel': `${(mins / total) * 100}%` }, title: `Travel time: ${mins} min. Leave at ${fmtTime(arg.event.start)}, there by ${fmtTime(there)}` },
      h('div', { class: 'ev-title' }, icon('car'), h('span', { class: 't' }, 'Travel time')),
      // Its times, written like every block's own.
      h('div', { class: 'ev-time' }, calendar.formatRange(arg.event.start, there, { ...timeFormats().eventTimeFormat, separator: ' - ' })));
  }

  // A preview card for the block under the pointer: its whole name, times, calendar, notes and
  // tags, which a short or narrow block cuts off. Shown after a short pause, never while dragging.
  const peek = { el: null, timer: 0 };
  document.addEventListener('scroll', () => hidePeek(), true); // the block moved away from under the card
  const dragging = () => ['dragging-entry', 'carrying', 'stretching'].some((c) => document.body.classList.contains(c));
  function showPeek(info) {
    hidePeek();
    const src = info.event.extendedProps.src;
    if (MOBILE || !src || src.kind === 'goal' || dragging() || document.body.classList.contains('banding')) return;
    peek.timer = setTimeout(() => {
      if (!info.el.isConnected || dragging()) return;
      const e = info.event;
      const notes = notesOf(src);
      const when = e.allDay ? `${fmtDay(e.start)} · all day` : `${fmtDay(e.start)} · ${fmtTime(e.start)}${e.end ? ` – ${fmtTime(e.end)}` : ''}`;
      const card = h('div', { class: 'ev-peek', css: { '--c': src.color || '#8b7cff' } },
        h('div', { class: 'peek-title' }, e.title),
        h('div', { class: 'peek-when' }, when),
        h('div', { class: 'peek-cal' }, [src.kind === 'task' ? (src.done ? 'Task · done' : 'Task') : null, src.calendarName].filter(Boolean).join(' · ')),
        src.kind === 'event' && (src.recur || src.seriesId) && h('div', { class: 'peek-recur' }, icon('repeat'), recurText(src.recur)),
        notes && h('div', { class: 'peek-notes' }, notes.length > 240 ? `${notes.slice(0, 240)}…` : notes),
        src.tags?.length > 0 && h('div', { class: 'peek-tags' }, src.tags.map((t) => h('span', { css: { '--t': tagColor(t) } }, `#${t}`))));
      document.body.append(card);
      peek.el = card;
      const r = info.el.getBoundingClientRect();
      let x = r.right + 8;
      if (x + card.offsetWidth > innerWidth - 8) x = r.left - card.offsetWidth - 8;
      card.style.left = `${Math.max(8, x)}px`;
      card.style.top = `${Math.max(8, Math.min(r.top, innerHeight - card.offsetHeight - 8))}px`;
    }, 350);
  }
  function hidePeek() {
    clearTimeout(peek.timer);
    peek.el?.remove();
    peek.el = null;
  }

  /**
   * A pomodoro block in the day and week views shows its rest chunks as darker bands, at
   * their real place and size (a 2-hour block of 25/5 has its 4 rests where they fall).
   */
  function drawPomodoroStripes(arg) {
    const p = arg.event.extendedProps.src?.pomodoro;
    if (!p || arg.event.allDay || !arg.view.type.startsWith('timeGrid') || !arg.event.end) return;
    const total = (arg.event.end - arg.event.start) / 60000;
    if (total <= 0) return;
    // The block keeps its colour; each break is a different (lighter) shade of it, where it really falls.
    // The break you are in now is a touch lighter still.
    const now = (Date.now() - arg.event.start) / 60000;
    const rests = pomodoroChunks(total, p).filter((c) => c.kind === 'rest');
    if (!rests.length) return;
    const bands = h('div', { class: 'pomo-bands' }, rests.map((c) =>
      h('i', { class: now >= c.from && now < c.to ? 'live' : '', css: { top: `${(c.from / total) * 100}%`, height: `${((c.to - c.from) / total) * 100}%` } })));
    arg.el.classList.add('pomo');
    arg.el.prepend(bands);
  }

  /**
   * Entries fit together: one carried up meets the entry above it (it starts where that one ends), one carried
   * down meets the entry below it (it ends where that one starts); a top edge stretched meets the end of the
   * entry above, a bottom edge the start of the entry below. Only once it comes within SNAP_MS of that edge
   * (either side), so small changes anywhere else stay as fine as the grid's 15 minutes. `edge` is 'move'
   * (with `from`, where it started, for the way it is going), 'start' or 'end'. { start, end, by } or null.
   * `skip`: ids it never meets (the other blocks carried with it).
   */
  const SNAP_MS = 10 * 60000;
  function magnetFor(dragged, start, end, { from = null, edge = 'move', skip = null } = {}) {
    if (!start || !end || dragged.allDay) return null;
    const len = end - start;
    const dir = edge === 'move' && from ? Math.sign(start - from) : 0;
    if (edge === 'move' && !dir) return null; // back where it started: nothing to meet
    let best = null;
    const take = (gap, s, e, by) => { if (gap > 0 && gap < SNAP_MS && (!best || gap < best.gap)) best = { gap, start: s, end: e, by }; };
    for (const o of calendar.getEvents()) {
      if (o.id === dragged.id || skip?.has(o.id) || o.allDay || o.display === 'background' || !o.end || !o.extendedProps?.src || o.extendedProps.src.pending) continue;
      // The entry above: its end, met by this one's start.
      if ((edge === 'start' || dir < 0) && sameDay(o.end, start)) {
        take(Math.abs(o.end - start), new Date(+o.end), edge === 'start' ? new Date(+end) : new Date(+o.end + len), o.title);
      }
      // The entry below: its start, met by this one's end.
      if ((edge === 'end' || dir > 0) && sameDay(o.start, new Date(end - 1))) {
        take(Math.abs(o.start - end), edge === 'end' ? new Date(+start) : new Date(+o.start - len), new Date(+o.start), o.title);
      }
    }
    if (!best || best.end - best.start < 5 * 60000) return null; // a stretch never snaps it down to nothing
    return best;
  }
  /** How long a calendar Duration is, in ms (zero for none). */
  const durMs = (d) => (d ? (d.milliseconds || 0) + (d.days || 0) * 86400000 + (d.months || 0) * 30 * 86400000 + (d.years || 0) * 365 * 86400000 : 0);

  async function onMove(info) {
    const e = info.event;
    const src = e.extendedProps.src;
    // Let go close to another entry: it meets it (carried up or down, or stretched by an edge).
    if (!e.allDay) {
      const edge = info.delta ? 'move' : durMs(info.startDelta) ? 'start' : durMs(info.endDelta) ? 'end' : null;
      const m = edge && magnetFor(e, e.start, e.end || new Date(e.start.getTime() + 3600000), { from: info.oldEvent?.start, edge });
      if (m) e.setDates(m.start, m.end);
    }
    if (src.kind === 'task') return moveTaskTo(info);
    const end = e.end || (e.allDay ? addDays(e.start, 1) : new Date(e.start.getTime() + 3600000));
    try {
      const times = e.allDay
        ? { start: ymd(e.start), end: ymd(end), allDay: true }
        : { start: e.start.toISOString(), end: end.toISOString(), allDay: false };
      // A day of a repeat moves them all (by as much, and to the same new time).
      const saved = await onyx.updateEvent(src.id, src.seriesId ? { ...times, seriesId: src.seriesId, from: src.start } : times);
      if (saved.warning) toast(saved.warning, 'warn');
      // Undo puts it back where it was (a repeat: all of it); redo moves it again.
      const old = info.oldEvent;
      const oldEnd = old.end || (old.allDay ? addDays(old.start, 1) : new Date(old.start.getTime() + 3600000));
      const before = old.allDay ? { start: ymd(old.start), end: ymd(oldEnd), allDay: true } : { start: old.start.toISOString(), end: oldEnd.toISOString(), allDay: false };
      const id = saved?.id && !src.seriesId ? saved.id : src.id;
      const verb = end - e.start !== oldEnd - old.start ? 'Resized' : 'Moved'; // an edge stretched, or the whole entry carried
      recordAction(src.seriesId ? `${verb} every repeat of "${src.title}"` : `${verb} "${src.title}"`,
        () => onyx.updateEvent(id, src.seriesId ? { ...before, seriesId: src.seriesId, from: times.start } : before),
        () => onyx.updateEvent(id, src.seriesId ? { ...times, seriesId: src.seriesId, from: before.start } : times));
      refetch();
    } catch (err) {
      info.revert();
      fail(err);
    }
  }

  /** A task dropped on another day (or time): its due date in Google Tasks / To Do follows. */
  async function moveTaskTo(info) {
    const e = info.event;
    const old = info.oldEvent;
    if (!e.allDay && !old.allDay && e.end && old.end && e.end - e.start !== old.end - old.start) return resizeTaskTo(info);
    try {
      const t = await onyx.moveTask(e.extendedProps.src.id, e.allDay ? { date: ymd(e.start) } : { start: e.start.toISOString() });
      const day = toDate(t.date).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' });
      const call = t.call && !t.call.quiet && !t.call.past ? ` · the Pi phones at ${fmtTime(new Date(t.call.at))}` : '';
      const old = info.oldEvent;
      const was = old.allDay ? { date: ymd(old.start) } : { start: old.start.toISOString() };
      const now = e.allDay ? { date: ymd(e.start) } : { start: e.start.toISOString() };
      const taskId = e.extendedProps.src.id;
      recordAction(`Moved "${e.title}" to ${day}${t.start ? ` ${fmtTime(new Date(t.start))}` : ''}${call}`,
        () => onyx.moveTask(taskId, was), () => onyx.moveTask(taskId, now));
      refetch();
      loadTasks(true);
    } catch (err) {
      info.revert();
      fail(err);
    }
  }

  // ---- dragging a task from the list (with a mouse): onto the calendar to schedule it (a time on the time
  // grid, snapped to 15 minutes, with an outline of where it lands; a day in the month or the all-day row),
  // onto the backburner to keep it for later, out of it (anywhere else in the list) to bring it back, onto
  // Today to give it today, onto No date to take its day off. Each one can be undone.
  let taskDropDone = () => {};
  function taskDrops() {
    const cal = $('#calendar');
    const ghost = h('div', { class: 'task-drop-ghost', hidden: true }, h('b'), h('small'));
    document.body.append(ghost);
    const lengthOf = (t) => (t.minutes || 30);

    /** The spot under the pointer: { day, minutes? } and where its outline goes. */
    const spotAt = (x, y) => {
      const under = document.elementsFromPoint(x, y);
      const col = under.find((el) => el.matches?.('#calendar .fc-timegrid-col[data-date]'));
      if (col) {
        const lanes = [...cal.querySelectorAll('.fc-timegrid-slot-lane[data-time]')];
        const lane = lanes.find((l) => { const r = l.getBoundingClientRect(); return y >= r.top && y < r.bottom; });
        if (!lane) return null;
        const r = lane.getBoundingClientRect(), c = col.getBoundingClientRect();
        const [hh, mm] = lane.dataset.time.split(':').map(Number);
        const slot = 30; // slotDuration
        const minutes = hh * 60 + mm + Math.min(slot - 15, Math.floor(((y - r.top) / r.height) * (slot / 15)) * 15);
        const perMin = r.height / slot;
        return { day: col.dataset.date, minutes, box: { left: c.left + 2, top: r.top + (minutes - hh * 60 - mm) * perMin, width: c.width - 4, height: Math.max(18, lengthOf(draggedTask) * perMin) } };
      }
      const cell = under.find((el) => el.matches?.('#calendar .fc-daygrid-day[data-date]'));
      if (cell) {
        const c = cell.getBoundingClientRect();
        return { day: cell.dataset.date, box: { left: c.left + 2, top: c.top + 2, width: c.width - 4, height: Math.min(c.height - 4, 26) } };
      }
      return null;
    };
    const when = (spot) => (spot.minutes != null
      ? `${fmtDay(fromYmd(spot.day))}, ${fmtTime(at(spot.day, hhmm(spot.minutes)))}` : fmtDay(fromYmd(spot.day)));
    const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    const showGhost = (spot) => {
      Object.assign(ghost.style, { left: `${spot.box.left}px`, top: `${spot.box.top}px`, width: `${spot.box.width}px`, height: `${spot.box.height}px` });
      ghost.style.setProperty('--c', draggedTask.color || 'var(--accent)');
      ghost.firstChild.textContent = draggedTask.label;
      ghost.lastChild.textContent = when(spot);
      ghost.hidden = false;
    };

    cal.addEventListener('dragover', (e) => {
      if (!draggedTask || graph.on || draggedTask.mirror) return;
      const spot = spotAt(e.clientX, e.clientY);
      if (!spot) { ghost.hidden = true; return; }
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      showGhost(spot);
    });
    cal.addEventListener('dragleave', (e) => { if (!cal.contains(e.relatedTarget)) ghost.hidden = true; });
    cal.addEventListener('drop', async (e) => {
      const t = draggedTask;
      if (!t) return;
      e.preventDefault();
      const spot = spotAt(e.clientX, e.clientY);
      ghost.hidden = true;
      if (!spot) return;
      const to = spot.minutes != null ? { start: at(spot.day, hhmm(spot.minutes)).toISOString() } : { date: spot.day };
      await taskMoved(t, () => onyx.moveTask(t.id, to), `Scheduled "${t.label}" for ${when(spot)}`, () => onyx.moveTask(t.id, to));
    });

    // The task list: the backburner, Today and No date take a dropped task.
    const box = $('#task-items');
    let lit = null;
    const light = (el) => { if (lit === el) return; lit?.classList.remove('drop-on'); lit = el; el?.classList.add('drop-on'); };
    const today = () => ymd(new Date());
    const targetOf = (e) => {
      const t = draggedTask;
      if (!t || t.mirror) return null;
      const el = e.target.closest?.('[data-drop]');
      const kind = el?.dataset.drop;
      if (kind === 'burner') return t.backburner ? null : { el, kind };
      if (kind === 'today') return t.date === today() ? null : { el, kind };
      if (kind === 'nodate') return !t.date && !t.backburner ? null : { el, kind };
      if (t.backburner && !e.target.closest?.('[data-drop="burner"]')) return { el: box, kind: 'nodate' }; // out of the backburner
      return null;
    };
    box.addEventListener('dragover', (e) => {
      const target = targetOf(e);
      if (!target) { light(null); return; }
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      light(target.el);
    });
    box.addEventListener('dragleave', (e) => { if (!box.contains(e.relatedTarget)) light(null); });
    box.addEventListener('drop', async (e) => {
      const target = targetOf(e);
      light(null);
      if (!target) return;
      e.preventDefault();
      const t = draggedTask;
      if (target.kind === 'burner') {
        await taskMoved(t, () => taskToBackburner(t));
      } else if (target.kind === 'today') {
        await taskMoved(t, () => moveToDay(t, today()), `"${t.label}" moved to today`, () => moveToDay(t, today()));
      } else if (t.backburner) {
        await taskMoved(t, () => offBackburner(t));
      } else {
        await taskMoved(t, () => onyx.updateTask(t.id, noDatePatch(t)), `"${t.label}" has no date now`, () => onyx.updateTask(t.id, noDatePatch(t)));
      }
    });
    taskDropDone = () => { ghost.hidden = true; light(null); };
  }

  /** A task's day off: a date or time written in its name goes with it (as when it goes to the backburner). */
  const noDatePatch = (t) => (t.dateInName || t.time ? { title: t.label, due: null } : { due: null });

  /** Where over the task list a point is: 'burner' (the backburner bar), 'list' (anywhere else in it), or null. */
  function listTargetAt(x, y) {
    const panel = $('#tasks');
    if (!panel || graph.on || x == null) return null;
    const r = panel.getBoundingClientRect();
    if (!r.width || x < r.left || x > r.right || y < r.top || y > r.bottom || getComputedStyle(panel).display === 'none') return null;
    const b = $('#task-items [data-drop="burner"]')?.getBoundingClientRect();
    return b && x >= b.left && x <= b.right && y >= b.top && y <= b.bottom ? 'burner' : 'list';
  }
  let listLit = null;
  function listHover(kind) {
    const el = kind === 'burner' ? $('#task-items [data-drop="burner"]') : kind === 'list' ? $('#task-items') : null;
    if (el === listLit) return;
    listLit?.classList.remove('drop-on');
    listLit = el;
    el?.classList.add('drop-on');
  }

  /**
   * An entry from the calendar let go over the task list, to do another time: a task loses its day and time
   * (onto the backburner, over that); a block becomes a task with no date, its name, notes, tags and length
   * kept (as its Backburner button does). Undo puts either back where it was.
   */
  async function laterFromCalendar(src, where) {
    if (!src || src.pending) return;
    if (src.kind === 'task') {
      const t = tasks.find((x) => x.id === src.id) || { id: src.id, title: src.title, label: src.title, start: src.allDay ? null : src.start, date: ymd(toDate(src.start)) };
      if (where === 'burner') return taskMoved(t, () => taskToBackburner(t));
      return taskMoved(t, () => onyx.updateTask(t.id, noDatePatch(t)), `"${t.label}" waits with no date`, () => onyx.updateTask(t.id, noDatePatch(t)));
    }
    if (src.kind !== 'event') return;
    if (!src.writable) return toast(`"${src.calendarName}" is read-only here, so this stays on the calendar.`, 'warn');
    if (src.seriesId) return toast('A repeating block stays on the calendar: skip a day of it from its menu instead.', 'warn');
    const burner = where === 'burner';
    try {
      const minutes = Math.round((new Date(src.end) - new Date(src.start)) / 60000);
      const keep = { title: src.title, notes: src.notes || src.memo || '', tags: src.tags || [], ...(burner ? { backburner: true } : {}) };
      let task = await onyx.createTask(keep);
      if (!src.allDay && minutes >= 5) await onyx.resizeTask(task.id, { minutes }).catch(() => {}); // Magic add plans it at this length
      await onyx.deleteEvent(src.id);
      const copy = { title: src.title, notes: src.notes || '', location: src.location || '', start: src.start, end: src.end, allDay: !!src.allDay, calendarId: src.calendarId, tags: src.tags || [] };
      let back = null;
      recordAction(burner ? `"${src.title}" on the backburner` : `"${src.title}" waits as a task with no date`,
        async () => { back = await onyx.createEvent(copy); await onyx.deleteTask(task.id); },
        async () => { task = await onyx.createTask(keep); await onyx.deleteEvent(back.id); });
    } catch (err) {
      fail(err);
    }
    refetch(true);
    loadTasks(true);
  }

  /**
   * Does a change to a dropped task and shows it. With `label`, it is recorded for Undo here (which puts the
   * task back where it was: its day and time, no date, or the backburner); without, `run` records its own.
   */
  async function taskMoved(t, run, label, redo) {
    const was = t.start ? { start: t.start } : t.date ? { date: t.date } : null;
    const burner = !!t.backburner;
    try {
      await run();
      if (label) {
        recordAction(label, async () => {
          if (was) await onyx.moveTask(t.id, was);
          else {
            await onyx.updateTask(t.id, { due: null });
            if (burner) await onyx.setBackburner(t.id, true);
          }
        }, redo);
      }
    } catch (err) {
      fail(err);
    }
    await loadTasks(true);
    refetch(true);
  }

  /** Why a block cannot be moved (null when nothing is known): said when someone tries to drag it. */
  const lockedWhy = (src) => (src?.kind === 'task' && src.mirror ? 'This task follows a calendar entry for the Pi. Move the entry instead.'
    : src?.kind === 'event' && !src.writable ? `"${src.calendarName}" is read-only here, so this cannot be moved.` : null);

  // A block that cannot be moved says why, instead of just not budging (a drag with the mouse; a long press on a phone).
  function explainLocked() {
    let press = null, timer = 0;
    const say = () => {
      if (!press) return;
      const why = lockedWhy(calendar.getEventById(press.id)?.extendedProps.src);
      press = null;
      clearTimeout(timer);
      if (why) toast(why, 'warn');
    };
    $('#calendar').addEventListener('pointerdown', (e) => {
      const el = e.target.closest?.('.fc-event[data-eid]');
      if (!el || el.classList.contains('fc-event-draggable') || e.button) { press = null; return; }
      press = { x: e.clientX, y: e.clientY, id: el.dataset.eid, touch: e.pointerType === 'touch' };
      clearTimeout(timer);
      if (press.touch) timer = setTimeout(say, 600);
    });
    document.addEventListener('pointermove', (e) => {
      if (!press) return;
      if (Math.hypot(e.clientX - press.x, e.clientY - press.y) < (press.touch ? 8 : 10)) return;
      if (press.touch) { press = null; clearTimeout(timer); return; } // a swipe is scrolling, not a drag
      say();
    });
    for (const type of ['pointerup', 'pointercancel']) document.addEventListener(type, () => { press = null; clearTimeout(timer); });
  }

  /** A task's block stretched by an edge: its new start and length are kept; undo puts both back. */
  async function resizeTaskTo(info) {
    const e = info.event, old = info.oldEvent, id = e.extendedProps.src.id;
    const spec = (x) => ({ start: x.start.toISOString(), minutes: Math.round((x.end - x.start) / 60000) });
    const now = spec(e), was = spec(old);
    try {
      await onyx.resizeTask(id, now);
      recordAction(`Resized "${e.title}" to ${fmtTime(e.start)} - ${fmtTime(e.end)}`, () => onyx.resizeTask(id, was), () => onyx.resizeTask(id, now));
      refetch();
      loadTasks(true);
    } catch (err) {
      info.revert();
      fail(err);
    }
  }

  function timeFormats() {
    const hour12 = S.settings.hour12;
    return {
      slotLabelFormat: hour12 ? { hour: 'numeric', meridiem: 'short' } : { hour: '2-digit', minute: '2-digit', hour12: false },
      eventTimeFormat: hour12 ? { hour: 'numeric', minute: '2-digit', meridiem: 'short' } : { hour: '2-digit', minute: '2-digit', hour12: false },
    };
  }

  /**
   * The month for the corner above the times: "SEP", or "SEP" over "OCT" when the days shown run into the next
   * month, with the year under it when it is not this one. Laid over the corner (styles.css), so the time
   * column keeps the width its hours give it.
   */
  function cornerMonth(start, days) {
    const end = addDays(start, days - 1);
    const name = (d) => d.toLocaleDateString([], { month: 'short' }).replace('.', '');
    const months = [name(start), ...(end.getMonth() !== start.getMonth() ? [name(end)] : [])];
    const year = end.getFullYear() !== new Date().getFullYear() ? String(end.getFullYear()) : '';
    const full = (d) => d.toLocaleDateString([], { month: 'long', year: 'numeric' });
    return { domNodes: [h('span', { class: 'axis-month', title: `${full(start)}${months.length > 1 ? ` – ${full(end)}` : ''}. Tap for the month` },
      ...months.map((m) => h('b', null, m)), year && h('small', null, year))] };
  }

  function buildCalendar() {
    // A week is too narrow on a phone: it gets three days instead, and the reverse on the desktop.
    let view = S.settings.view;
    if (MOBILE && view === 'timeGridWeek') view = 'timeGrid3';
    if (!MOBILE && view === 'timeGrid3') view = 'timeGridWeek';
    calendar = new FullCalendar.Calendar($('#calendar'), {
      initialView: view,
      // The month sits in the empty corner above the times (through the week-number slot, which is all that
      // corner can hold): nothing moves or shrinks for it. Tapping it opens the month.
      views: {
        timeGrid3: { type: 'timeGrid', duration: { days: 3 }, weekNumbers: true, weekNumberContent: (a) => cornerMonth(a.date, 3) },
        timeGridDay: { weekNumbers: true, weekNumberContent: (a) => cornerMonth(a.date, 1) },
        timeGridWeek: { weekNumbers: true, weekNumberContent: (a) => cornerMonth(a.date, 7) },
      },
      longPressDelay: 350,
      headerToolbar: false,
      height: '100%',
      expandRows: true,
      nowIndicator: true,
      firstDay: S.settings.weekStart,
      slotDuration: '00:30:00',
      snapDuration: '00:15:00',
      scrollTime: '07:00:00',
      allDayText: 'all day',
      dayMaxEvents: true,
      // Entries at the same time sit side by side, each with its own column, never on top of each other;
      // up to 5 across, and past that a "+N" that lists the rest.
      slotEventOverlap: false,
      eventMaxStack: 5,
      eventDisplay: 'block',
      eventColor: '#8b7cff',
      eventMinHeight: 22, // a 15-minute entry still shows a full line of its name
      // Hovering a block shows a preview card with what it cuts off.
      eventMouseEnter: showPeek,
      eventMouseLeave: hidePeek,
      ...timeFormats(),
      // Drag across the grid to block out time; the highlight stays until the editor closes.
      selectable: true,
      // On the phone a long press on an empty spot makes a new block, shown at once, that the finger then
      // stretches to the time it wants (newBlockMove, called at every step of the selection).
      selectAllow: (info) => { if (MOBILE) newBlockMove(info); return true; },
      // A real drag blocks out time; a click (even one that wobbles a little over an entry) never
      // turns into a new block by mistake. A plain click on an empty slot still opens one (dateClick).
      selectMinDistance: MOBILE ? 0 : 6,
      eventResizableFromStart: true, // drag the top edge too, not only the bottom
      snapDuration: '00:15:00',
      dateClick: (info) => {
        if (MOBILE) {
          // A month is too small to read on a phone: a tap on a day opens that day (not the lift of a pinch).
          if (Date.now() - pinch.at < 600) return;
          if (info.view.type === 'dayGridMonth' && !info.jsEvent.target.closest?.('.fc-event, .fc-more-link')) calendar.changeView('timeGridDay', info.date);
          return;
        }
        if (info.jsEvent.target.closest?.('.fc-event:not(.fc-bg-event), .fc-more-link')) return;
        if (Date.now() - clickOff.at < 1000) return; // this click only put the open entry away
        const start = info.date;
        if (!info.allDay && pressWasChunk(5000)) {
          const there = OnyxChunks.chunkAt(chunkList(), start);
          if (there) return isPicked(there) ? openChunk(there, pointRect(info.jsEvent)) : pickChunk(there);
          return newChunkFrom({ start, end: new Date(start.getTime() + 60 * 60000) }, pointRect(info.jsEvent));
        }
        const end = info.allDay ? addDays(start, 1) : new Date(start.getTime() + 30 * 60000);
        // Inside a time chunk, a new block starts with its category's tag.
        const inChunk = !info.allDay && OnyxChunks.chunkAt(chunkList(), start);
        openEditor({ start, end, allDay: info.allDay, ...(inChunk ? { tags: [inChunk.chunk.tag] } : {}) }, pointRect(info.jsEvent));
      },
      selectMirror: true,
      unselectAuto: false,
      editable: true,
      // The entries, and behind them the time chunks (chunkSource).
      eventSources: [{ id: 'entries', events: source }, { id: 'chunks', events: chunkSource }],
      eventContent,
      // The highlight is one of the calendar's own classes, so a redraw (its selection, say) keeps it.
      eventClassNames: (arg) => [...(clip.selected && arg.event.id === clip.selected ? ['is-selected']
        : tapBubble.group?.includes(arg.event.id) ? ['is-grouped'] : []), ...(multi.picked.has(arg.event.id) ? ['is-multi'] : [])],
      eventDidMount: (arg) => {
        if (arg.event.display === 'background' && arg.event.extendedProps.occ) return chunkMounted(arg);
        arg.el.style.setProperty('--c', arg.event.extendedProps.src?.color || '#8b7cff');
        if (arg.event.extendedProps.src) arg.el.dataset.eid = arg.event.id; // for the timer pie (drainTimers)
        drawPomodoroStripes(arg);
        const src = arg.event.extendedProps.src;
        if (src && (src.kind === 'event' || src.kind === 'task')) {
          if (clip.selected === src.id) { arg.el.classList.add('is-selected'); setTimeout(holdSelection, 0); }
          // The right-click menu is for a mouse: on a touch screen a long press is how an entry is
          // picked up to drag, and the browser calls that a right-click too.
          if (!MOBILE) arg.el.addEventListener('contextmenu', (e) => {
            if (e.sourceCapabilities?.firesTouchEvents || dragging()) return;
            e.preventDefault(); e.stopPropagation(); selectEntry(src); entryMenu(e, src);
          });
        }
      },
      // Month headers stand for a weekday, not a real date, so they use FullCalendar's own text.
      dayHeaderContent: (arg) => (arg.view.type === 'dayGridMonth'
        ? { domNodes: [h('span', { class: 'dh-dow' }, arg.text)] }
        : { domNodes: [h('span', { class: 'dh-dow' }, arg.date.toLocaleDateString([], { weekday: 'short' })), h('span', { class: 'dh-num' }, arg.date.getDate())] }),
      select: (info) => {
        if (MOBILE && holdNew.on && !info.allDay) {
          // The touch was taken away (the system took the gesture): nothing is made.
          if (holdNew.cancelled) { newBlockStop(); calendar.unselect(); return; }
          const range = { start: new Date(holdNew.start), end: new Date(holdNew.end), allDay: false };
          const r = holdNew.ghost?.getBoundingClientRect();
          const chunk = holdNew.chunk;
          newBlockStop(true);
          return chunk ? newChunkFrom(range, r || pointRect(info.jsEvent)) : blockOut(range, r || pointRect(info.jsEvent));
        }
        const marked = $('.fc-event-mirror') || $('.fc-highlight');
        const anchor = marked ? marked.getBoundingClientRect() : pointRect(info.jsEvent);
        if (!info.allDay && info.view.type.startsWith('timeGrid') && pressWasChunk()) return newChunkFrom(info, anchor);
        blockOut(info, anchor);
      },
      eventClick: (info) => {
        // A time chunk behind the blocks: the click is the day's (dateClick: its half says a chunk or a block).
        if (info.event.display === 'background' || !info.event.extendedProps.src) return;
        if (info.event.extendedProps.src?.pending) return; // a pasted entry still being made
        info.jsEvent.preventDefault();
        hidePeek();
        clearMulti(); // a plain click on one of the picked blocks: just that one, as usual
        const src = info.event.extendedProps.src;
        if (src && (src.kind === 'event' || src.kind === 'task')) selectEntry(src);
        const anchor = info.el.getBoundingClientRect();
        if ((src.kind === 'task' || src.kind === 'event') && !src.aware && info.jsEvent.target.closest?.('.dot')) {
          const dot = info.el.querySelector('.dot');
          if (info.el.classList.contains('done-anim')) return; // already on its way
          if (src.done) {
            // Ticked: the white circle empties again and it comes back.
            info.el.classList.remove('is-done');
            dot.replaceChildren();
            if (src.kind === 'task') restoreTask(src.id, src.title); else restoreEvent(src);
            return;
          }
          // The circle pops and fills white, a check draws in, a little burst and a click.
          celebrate(info.el, dot, src.color);
          const t = tasks.find((x) => x.id === src.id) || { id: src.id, label: src.title };
          (src.kind === 'task' ? completeTask(t, null, 900) : completeEvent(src, 900)).then((ok) => {
            if (ok) return;
            info.el.classList.remove('is-done', 'done-anim');
            dot.replaceChildren();
          });
          return;
        }
        // One tap (or click) highlights the entry, ready to drag, stretch or copy, with a bubble beside it that
        // shows its whole name and opens it. On the PC a double click opens it too (on a phone a quick second tap
        // fights the calendar's own touch handling, so the bubble is the way in). A goal opens at once.
        if (src.kind === 'event' || src.kind === 'task') {
          const again = !MOBILE && lastTap.id === src.id && Date.now() - lastTap.at < DOUBLE_TAP_MS;
          lastTap.id = again ? null : src.id;
          lastTap.at = Date.now();
          if (!again) {
            // Others share its time: all of them are picked out, with a small card for each to choose from.
            const peers = overlapPeers(info.event, info.el);
            if (peers.length > 1) showStackBubble(peers, src); else showTapBubble(src, info.el);
            return;
          }
        }
        openEntry(src, anchor);
      },
      // One of several picked blocks (Shift and a drag): they all move together.
      eventDrop: (info) => (carriedWith(info.event.id) ? moveMany(info) : onMove(info)),
      // While carried: where it would land, pulled to the end of an entry just above it (shown live).
      eventAllow: (drop, dragged) => { carryAt(dragged, drop); return true; },
      eventResize: onMove,
      // Held at the right (or left) edge while dragging, the calendar turns to the next (or
      // previous) week, so an entry can be carried there and dropped.
      // While it is carried, the entry itself follows the pointer freely; where it will land
      // (snapped to the grid) shows as an outline, and it snaps there when dropped.
      eventDragStart: (info) => { hidePeek(); hideTapBubble(); edgeNavStart(); floatStart(info); multiCarryStart(info); },
      eventDragStop: (info) => {
        // Let go over the task list: off the calendar, to do another time (the calendar puts it back first).
        const p = info.jsEvent?.changedTouches?.[0] || info.jsEvent;
        const toList = MOBILE || !p ? null : listTargetAt(p.clientX, p.clientY);
        edgeNavStop();
        floatStop();
        multiCarryStop();
        afterDrag(info);
        if (toList) laterFromCalendar(info.event.extendedProps.src, toList);
      },
      eventResizeStart: (info) => { hidePeek(); hideTapBubble(); stretchStart(info); },
      eventResizeStop: (info) => { stretchStop(); afterDrag(info); },
      datesSet: (info) => {
        hideTapBubble();
        showQuote(); // another view or week: a new quote
        if (!graph.on) $('#range').textContent = MOBILE ? shortTitle(info.view.currentStart, info.view.currentEnd, info.view.type) : info.view.title;
        for (const b of document.querySelectorAll('[data-view]')) b.classList.toggle('on', !graph.on && b.dataset.view === info.view.type);
        if (S.settings.view !== info.view.type) saveSettings({ view: info.view.type }, true);
        miniMonth = calendar.getDate();
        renderMini();
        queueDayLines();
      },
    });
    calendar.render();
    watchDayLines();
    explainLocked();
    watchChunkPress();
    if (!MOBILE) chunkHint();
    multiSelect();
    swipeToChangeDates($('#calendar'));
    if (MOBILE) {
      // A long press is the calendar's: the phone's own long-press menu never interrupts it.
      $('#calendar').addEventListener('contextmenu', (e) => { if (!e.target.closest('.fc-event')) e.preventDefault(); });
      const lifted = () => { if (holdNew.on) setTimeout(() => { if (holdNew.on) newBlockStop(); }, 0); };
      document.addEventListener('touchend', lifted, { capture: true, passive: true });
      document.addEventListener('touchcancel', () => { if (holdNew.on) holdNew.cancelled = true; lifted(); }, { capture: true, passive: true });
    }
    if (!MOBILE) taskDrops();
    touchDragWatchdog();
    if (!MOBILE) {
      edgeArrows();
      // Right-click on an empty spot: paste there.
      $('#calendar').addEventListener('contextmenu', (e) => { if (e.target.closest('.fc-event') || e.sourceCapabilities?.firesTouchEvents || dragging()) return; e.preventDefault(); entryMenu(e, null); });
    }
  }

  // ---- copy and paste: a click highlights an entry; Ctrl+C (or right-click → Copy) copies it,
  // and Ctrl+V (or right-click → Paste here) makes a copy where the pointer is on the calendar.
  const clip = { selected: null, entry: null, x: 0, y: 0 };
  const DOUBLE_TAP_MS = 450;
  const lastTap = { id: null, at: 0 };

  // ---- the bubble by a highlighted entry: its whole name, its time and calendar, and a tap to open it. It sits
  // beside the entry on whichever side has room (above or below a wide one, past its stretch bars), inside the
  // calendar's visible part, with an arrow to the entry. It acts on a whole tap of its own (a click), and a press on
  // it never reaches the calendar, so nothing behind it is tapped. Gone at a tap elsewhere, a scroll or a drag.
  const tapBubble = { el: null, links: null, src: null, group: null };
  function hideTapBubble() {
    const b = tapBubble.el, l = tapBubble.links;
    if (tapBubble.group) { markGroup(tapBubble.group, false); tapBubble.group = null; }
    if (!b && !l) return;
    tapBubble.el = tapBubble.links = null;
    tapBubble.src = null;
    for (const x of [b, l]) { if (!x) continue; x.classList.add('leaving'); setTimeout(() => x.remove(), 150); }
  }
  function showTapBubble(src, blockEl) {
    hideTapBubble();
    hidePeek();
    if (!blockEl?.isConnected) return;
    const s = toDate(src.start), e = toDate(src.end || src.start);
    const when = src.allDay ? 'All day' : `${fmtTime(s)} – ${fmtTime(e)}`;
    const open = () => {
      const now = document.querySelector(`#calendar .fc-event[data-eid="${CSS.escape(src.id)}"]`) || blockEl;
      const r = now.getBoundingClientRect();
      hideTapBubble();
      openEntry(src, r);
    };
    // What is written in it (its notes, and yours on a read-only calendar), as far as fits; Open shows the rest.
    const notes = notesOf(src);
    const b = h('div', { class: 'tap-bubble', css: { '--c': src.color || 'var(--accent)' } },
      h('button', { type: 'button', class: `tb-card${notes ? ' has-notes' : ''}`, 'aria-label': `Open ${src.title || 'this entry'}`, onclick: (ev) => { ev.stopPropagation(); open(); } },
        h('span', { class: 'tb-text' },
          h('span', { class: 'tb-title' }, src.title || (src.kind === 'task' ? 'Untitled task' : 'Untitled block')),
          h('span', { class: 'tb-meta' }, [when, src.calendarName].filter(Boolean).join(' · ')),
          notes && h('span', { class: 'tb-notes' }, notes.length > 600 ? `${notes.slice(0, 600)}…` : notes)),
        h('span', { class: 'tb-open' }, 'Open', h('span', { class: 'tb-chev', 'aria-hidden': 'true' }))));
    // A press on the bubble stays with the bubble: the calendar (and its touch handling) never hears of it.
    for (const type of ['pointerdown', 'mousedown', 'touchstart']) b.addEventListener(type, (ev) => ev.stopPropagation(), { passive: true });
    b.style.visibility = 'hidden';
    document.body.append(b);
    const rect = blockEl.getBoundingClientRect();
    const side = placeTapBubble(b, rect);
    b.style.visibility = '';
    tapBubble.el = b;
    tapBubble.src = src;
    // What the block links to: a bubble like it on the opposite side, each link with its own Open.
    if (src.links?.length) {
      const lb = h('div', { class: 'tap-bubble link-bubble', css: { '--c': src.color || 'var(--accent)' } },
        ...src.links.slice(0, 3).map((l) => h('button', { type: 'button', class: 'tb-card', 'aria-label': `Open ${l.title}`, title: l.url, onclick: (ev) => { ev.stopPropagation(); hideTapBubble(); onyx.open(l.url); } },
          linkMark(l),
          h('span', { class: 'tb-text' }, h('span', { class: 'tb-title' }, l.title), h('span', { class: 'tb-meta' }, linkKindText(l))),
          h('span', { class: 'tb-open' }, 'Open', h('span', { class: 'tb-chev', 'aria-hidden': 'true' })))));
      for (const type of ['pointerdown', 'mousedown', 'touchstart']) lb.addEventListener(type, (ev) => ev.stopPropagation(), { passive: true });
      lb.style.visibility = 'hidden';
      document.body.append(lb);
      const other = { right: ['left', 'right', 'top', 'bottom'], left: ['right', 'left', 'top', 'bottom'], top: ['bottom', 'top', 'left', 'right'], bottom: ['top', 'bottom', 'left', 'right'] }[side] || ['left', 'right', 'top', 'bottom'];
      placeTapBubble(lb, rect, { sides: other, avoid: b.getBoundingClientRect() });
      lb.style.visibility = '';
      tapBubble.links = lb;
    }
  }
  // ---- entries at the same time: a tap on one picks out every entry sharing its time (in its day), and
  // shows a small card for each, left to right as they sit, to choose the one meant. Up to 5.
  const MAX_PEERS = 5;
  /** The entries drawn beside this one that share some of its time, as { src, el }, left to right (itself included). */
  function overlapPeers(ev, el) {
    const col = !ev.allDay && el?.closest?.('.fc-timegrid-col');
    if (!col || !ev.start) return [];
    const span = (x) => [x.start.getTime(), (x.end || new Date(x.start.getTime() + 3600000)).getTime()];
    const [s, e] = span(ev);
    const seen = new Set(), out = [];
    for (const x of calendar.getEvents()) {
      const p = x.extendedProps.src;
      if (!p || (p.kind !== 'event' && p.kind !== 'task') || p.pending || x.allDay || x.display === 'background' || !x.start || seen.has(x.id)) continue;
      const [xs, xe] = span(x);
      if (x.id !== ev.id && !(xs < e && xe > s)) continue;
      const xel = col.querySelector(`.fc-timegrid-event[data-eid="${CSS.escape(x.id)}"]`);
      if (!xel) continue; // not in this day, or tucked under "+N"
      seen.add(x.id);
      out.push({ src: p, el: xel, near: x.id === ev.id ? -1 : Math.abs(xs - s) });
    }
    return out.sort((a, b) => a.near - b.near).slice(0, MAX_PEERS)
      .sort((a, b) => a.el.getBoundingClientRect().left - b.el.getBoundingClientRect().left || a.el.getBoundingClientRect().top - b.el.getBoundingClientRect().top);
  }
  function markGroup(ids, on) {
    for (const id of ids) for (const x of document.querySelectorAll(`#calendar .fc-event[data-eid="${CSS.escape(id)}"]`)) x.classList.toggle('is-grouped', on);
    if (!on) for (const x of document.querySelectorAll('#calendar .fc-event.is-peer-hot')) x.classList.remove('is-peer-hot');
  }
  function showStackBubble(peers, tapped) {
    const ids = peers.map((p) => p.src.id);
    if (tapBubble.group && tapBubble.el && tapBubble.group.join('|') === ids.join('|')) { clearSelection(); return; } // already showing
    hideTapBubble();
    hidePeek();
    clearSelection(); // several at once: no single one is ready to drag or delete by a key
    tapBubble.group = ids;
    markGroup(ids, true);
    const blockOf = (id) => document.querySelector(`#calendar .fc-event[data-eid="${CSS.escape(id)}"]`);
    const card = (p) => {
      const s = toDate(p.start), e = toDate(p.end || p.start);
      const meta = [p.allDay ? 'All day' : `${fmtTime(s)} – ${fmtTime(e)}`, MOBILE ? '' : p.calendarName].filter(Boolean).join(' · ');
      const hot = (on) => { const x = blockOf(p.id); if (x) x.classList.toggle('is-peer-hot', on); };
      return h('button', { type: 'button', class: `tb-card mini${p.id === tapped.id ? ' tapped' : ''}`, css: { '--c': p.color || 'var(--accent)' },
        'aria-label': `Open ${p.title || 'this entry'}`,
        onmouseenter: () => hot(true), onmouseleave: () => hot(false), onfocus: () => hot(true), onblur: () => hot(false),
        onclick: (ev) => {
          ev.stopPropagation();
          const r = (blockOf(p.id) || tapped).getBoundingClientRect?.();
          hideTapBubble();
          selectEntry(p);
          openEntry(p, r);
        } },
      h('span', { class: 'tb-text' },
        h('span', { class: 'tb-title' }, p.title || (p.kind === 'task' ? 'Untitled task' : 'Untitled block')),
        h('span', { class: 'tb-meta' }, meta)),
      h('span', { class: 'tb-chev', 'aria-hidden': 'true' }));
    };
    const b = h('div', { class: 'tap-bubble stack-bubble', role: 'group', 'aria-label': `${peers.length} entries at this time`, css: { '--c': tapped.color || 'var(--accent)' } },
      ...peers.map((p) => card(p.src)));
    for (const type of ['pointerdown', 'mousedown', 'touchstart']) b.addEventListener(type, (ev) => ev.stopPropagation(), { passive: true });
    b.style.visibility = 'hidden';
    document.body.append(b);
    // Beside the whole group, as if it were one wide entry.
    const rs = peers.map((p) => p.el.getBoundingClientRect());
    const top = Math.min(...rs.map((r) => r.top)), bottom = Math.max(...rs.map((r) => r.bottom));
    const left = Math.min(...rs.map((r) => r.left)), right = Math.max(...rs.map((r) => r.right));
    placeTapBubble(b, { top, bottom, left, right, width: right - left, height: bottom - top });
    b.style.visibility = '';
    tapBubble.el = b;
    tapBubble.src = tapped;
  }

  /** Puts a bubble by the entry `r` on the first of `sides` with room (and clear of `avoid`, the other bubble). Returns the side. */
  function placeTapBubble(b, r, { sides = ['right', 'left', 'top', 'bottom'], avoid = null } = {}) {
    const M = 8, GAP = 10, BARS = 34; // the margin to the screen's edge, the gap to the entry, its stretch bar's reach
    const area = ($('#calendar .fc-timegrid-body')?.closest('.fc-scroller') || $('#calendar .fc-view-harness') || $('#calendar')).getBoundingClientRect();
    const top0 = Math.max(area.top + 4, M), bottom0 = Math.min(area.bottom - 4, innerHeight - M);
    const bw = b.offsetWidth, bh = b.offsetHeight;
    const clampX = (x) => Math.max(M, Math.min(innerWidth - M - bw, x));
    const clampY = (y) => Math.max(top0, Math.min(bottom0 - bh, y));
    // Level with the top of the entry's visible part (where its name is), when beside it.
    const vTop = Math.max(r.top, top0), vBottom = Math.min(r.bottom, bottom0);
    const aimY = vTop + Math.min(Math.max(14, vBottom - vTop), 40) / 2;
    const at = (s) => {
      if (s === 'right') return r.right + GAP + bw <= innerWidth - M ? { x: r.right + GAP, y: clampY(aimY - bh / 2) } : null;
      if (s === 'left') return r.left - GAP - bw >= M ? { x: r.left - GAP - bw, y: clampY(aimY - bh / 2) } : null;
      const cx = clampX(r.left + r.width / 2 - bw / 2);
      if (s === 'top') return r.top - BARS - GAP - bh >= top0 ? { x: cx, y: r.top - BARS - GAP - bh } : null;
      if (s === 'bottom') return r.bottom + BARS + GAP + bh <= bottom0 ? { x: cx, y: r.bottom + BARS + GAP } : null;
      return null;
    };
    const clear = (p) => !avoid || p.x >= avoid.right + 4 || p.x + bw <= avoid.left - 4 || p.y >= avoid.bottom + 4 || p.y + bh <= avoid.top - 4;
    let side = null, x, y;
    for (const s of sides) {
      const p = at(s);
      if (p && clear(p)) { side = s; ({ x, y } = p); break; }
    }
    if (!side) {
      side = 'over';
      if (avoid) { // no side left: just under (or over) the other bubble
        x = clampX(avoid.left);
        y = avoid.bottom + 8 + bh <= bottom0 ? avoid.bottom + 8 : clampY(avoid.top - 8 - bh);
      } else { x = clampX(r.right - bw - 10); y = clampY(vTop + 10); } // a tall, wide entry: over its corner
    }
    const arrow = side === 'left' || side === 'right' ? Math.max(14, Math.min(bh - 14, aimY - y)) : Math.max(18, Math.min(bw - 18, r.left + r.width / 2 - x));
    b.dataset.side = side;
    b.style.setProperty('--arrow', `${Math.round(arrow)}px`);
    b.style.left = `${Math.round(x)}px`;
    b.style.top = `${Math.round(y)}px`;
    return side;
  }
  // A press anywhere but the bubble or its entry puts it away (another entry shows its own); so does a scroll.
  document.addEventListener('pointerdown', (e) => {
    if (!tapBubble.el || e.target.closest?.('.tap-bubble')) return;
    const ids = tapBubble.group || (tapBubble.src ? [tapBubble.src.id] : []);
    const own = ids.includes(e.target.closest?.('.fc-event[data-eid]')?.dataset.eid);
    if (!own) hideTapBubble();
  }, true);
  // Only the calendar moving (or the page) takes it away, not some other list scrolling by itself.
  document.addEventListener('scroll', (e) => {
    if (tapBubble.el && (e.target === document || e.target.closest?.('#calendar'))) hideTapBubble();
  }, { capture: true, passive: true });
  addEventListener('resize', hideTapBubble);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hideTapBubble(); });

  /** Opens an entry on the calendar: its editor (an event), its card (a task) or its goal. */
  function openEntry(src, anchor) {
    hideTapBubble();
    if (src.kind === 'task') openTask(tasks.find((t) => t.id === src.id) || { id: src.id, title: src.title, label: src.title, listName: src.calendarName }, anchor);
    else if (src.kind === 'goal') openGoalById(src.id, anchor);
    else openEditor({ src, start: toDate(src.start), end: toDate(src.end), allDay: src.allDay }, anchor);
  }
  document.addEventListener('mousemove', (e) => { clip.x = e.clientX; clip.y = e.clientY; }, { passive: true });

  function selectEntry(src) {
    if (chunkPick.occ) unpickChunk();
    clip.selected = src.id;
    for (const el of document.querySelectorAll('#calendar .fc-event.is-selected')) el.classList.remove('is-selected');
    for (const el of document.querySelectorAll(`#calendar .fc-event[data-eid="${CSS.escape(src.id)}"]`)) el.classList.add('is-selected');
    holdSelection();
  }
  function clearSelection() {
    clip.selected = null;
    for (const el of document.querySelectorAll('#calendar .fc-event.is-selected')) el.classList.remove('is-selected');
  }

  // ---- several blocks at once (PC): hold Shift and drag across the calendar, and every block the box touches is
  // picked out (each Shift-drag adds more; Shift and a click adds or takes away one). Drag any one of them and they
  // all move with it: as many days, and the same change of time. One Undo puts them all back. Esc, the bar's ×, a
  // click on the calendar's background or on a block not picked lets them go.
  // `picked`: id → the block as it was when picked, for one the week shown no longer has (carried to another week).
  const multi = { picked: new Map(), from: null, band: null, frame: 0, x: 0, y: 0, clickAfter: 0, pill: null, carried: [] };

  /** Whether a block can be moved with others: one you can move here (not read-only, a mirrored task or a stand-in). */
  const groupable = (src) => !!src && !src.pending && ((src.kind === 'event' && !!src.writable) || (src.kind === 'task' && !!src.movable && !src.mirror));
  /** The picked blocks, when the one with this id is one of several of them (null otherwise). */
  const carriedWith = (id) => (multi.picked.size > 1 && multi.picked.has(id) ? multi.picked : null);

  function markMulti() {
    for (const el of document.querySelectorAll('#calendar .fc-event[data-eid]')) el.classList.toggle('is-multi', multi.picked.has(el.dataset.eid));
    multiPill();
  }
  function clearMulti() {
    if (!multi.picked.size) return;
    multi.picked.clear();
    markMulti();
  }
  /** The bar over the calendar: how many are picked, and what to do with them. */
  function multiPill() {
    const n = multi.picked.size;
    if (!n) { multi.pill?.remove(); multi.pill = null; return; }
    if (!multi.pill) {
      multi.pill = h('div', { class: 'multi-pill', role: 'status', 'aria-live': 'polite' }, h('span', { class: 'multi-text' }),
        h('button', { class: 'multi-x', title: 'Let them go (Esc)', 'aria-label': 'Let them go', onclick: clearMulti }, icon('x')));
      $('#stage').append(multi.pill);
    }
    multi.pill.querySelector('.multi-text').textContent = n === 1
      ? '1 block picked. Shift-drag or Shift-click to pick more'
      : `${n} blocks picked. Drag one to move them all`;
  }

  /** The blocks a box on the screen touches, from where they are drawn (not the month's hidden ones under "+N more"). */
  function bandHits(r) {
    const out = [];
    for (const el of document.querySelectorAll('#calendar .fc-event[data-eid]:not(.fc-event-mirror)')) {
      const b = el.getBoundingClientRect();
      if (!b.width || b.right < r.left || b.left > r.right || b.bottom < r.top || b.top > r.bottom) continue;
      if (getComputedStyle(el).visibility !== 'visible') continue;
      const src = calendar.getEventById(el.dataset.eid)?.extendedProps?.src;
      if (groupable(src)) out.push(src);
    }
    return out;
  }

  function bandFrame() {
    multi.frame = 0;
    const f = multi.from;
    if (!f?.on || !multi.band) return;
    const r = { left: Math.min(f.x, multi.x), top: Math.min(f.y, multi.y), right: Math.max(f.x, multi.x), bottom: Math.max(f.y, multi.y) };
    Object.assign(multi.band.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.right - r.left}px`, height: `${r.bottom - r.top}px` });
    multi.picked = new Map(f.had); // the ones picked before this drag stay, with whatever the box touches now
    for (const src of bandHits(r)) multi.picked.set(src.id, src);
    markMulti();
  }

  function multiSelect() {
    if (MOBILE) return;
    const cal = $('#calendar');
    const onGrid = (t) => !!t?.closest?.('#calendar .fc-timegrid-body, #calendar .fc-daygrid-body') && !t.closest('.fc-popover');
    // Shift and a press on the days: the calendar never sees it (no new block, no drag, no text picked out).
    document.addEventListener('pointerdown', (e) => {
      if (!e.shiftKey || e.button !== 0 || e.ctrlKey || e.metaKey || e.altKey || graph.on || !onGrid(e.target)) return;
      e.preventDefault();
      e.stopPropagation();
      hideTapBubble();
      hidePeek();
      // A block already highlighted (clicked) comes too: click one, Shift-click another, and both are picked.
      const lit = clip.selected && calendar.getEventById(clip.selected)?.extendedProps?.src;
      if (!multi.picked.size && groupable(lit)) multi.picked.set(lit.id, lit);
      clearSelection();
      multi.from = { x: e.clientX, y: e.clientY, id: e.target.closest('.fc-event[data-eid]')?.dataset.eid || null, had: new Map(multi.picked), on: false };
      multi.x = e.clientX;
      multi.y = e.clientY;
      try { cal.setPointerCapture(e.pointerId); } catch { /* it still follows over the calendar */ }
      markMulti();
    }, true);
    document.addEventListener('mousedown', (e) => { if (multi.from) { e.preventDefault(); e.stopPropagation(); } }, true);
    document.addEventListener('pointermove', (e) => {
      const f = multi.from;
      if (!f) return;
      multi.x = e.clientX;
      multi.y = e.clientY;
      if (!f.on) {
        if (Math.hypot(multi.x - f.x, multi.y - f.y) < 6) return; // a click, so far
        f.on = true;
        multi.band = h('div', { class: 'multi-band', 'aria-hidden': 'true' });
        document.body.append(multi.band);
        document.body.classList.add('banding');
      }
      if (!multi.frame) multi.frame = requestAnimationFrame(bandFrame);
    }, true);
    const end = (e, cancelled) => {
      const f = multi.from;
      if (!f) return;
      cancelAnimationFrame(multi.frame);
      multi.frame = 0;
      if (f.on && !cancelled) {
        multi.x = e.clientX;
        multi.y = e.clientY;
        bandFrame();
      } else if (!f.on && !cancelled && f.id) {
        // Shift and a click on a block: picked, or let go if it already was.
        const src = calendar.getEventById(f.id)?.extendedProps?.src;
        if (!groupable(src)) toast(lockedWhy(src) || 'This one cannot be moved here, so it cannot be picked.', 'warn');
        else if (multi.picked.has(src.id)) multi.picked.delete(src.id);
        else multi.picked.set(src.id, src);
      }
      multi.from = null;
      multi.band?.remove();
      multi.band = null;
      document.body.classList.remove('banding');
      multi.clickAfter = Date.now();
      markMulti();
    };
    document.addEventListener('pointerup', (e) => end(e, false), true);
    document.addEventListener('pointercancel', (e) => end(e, true), true);
    // The click that ends it is the box's: it does not open the block under it.
    document.addEventListener('click', (e) => {
      if (Date.now() - multi.clickAfter > 400 || !e.target.closest?.('#calendar')) return;
      multi.clickAfter = 0;
      e.preventDefault();
      e.stopPropagation();
    }, true);
    // A press without Shift on the calendar, but not on a picked block (that may be the drag that moves them): let go.
    // On the background that click does nothing more, as when one highlighted block is put away (no new block there).
    document.addEventListener('pointerdown', (e) => {
      if (e.shiftKey || !multi.picked.size || !e.target.closest?.('#calendar')) return;
      const on = e.target.closest('.fc-event[data-eid]');
      if (multi.picked.has(on?.dataset.eid)) return;
      clearMulti();
      if (!on) clickOff.at = Date.now();
    }, true);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Shift') document.body.classList.add('shift-held');
      if (e.key === 'Escape' && multi.picked.size && !midDrag()) clearMulti();
    });
    document.addEventListener('keyup', (e) => { if (e.key === 'Shift') document.body.classList.remove('shift-held'); });
    addEventListener('blur', () => document.body.classList.remove('shift-held'));
  }

  /** One of the picked blocks is carried: copies of the others go along with it, where they sit beside it. */
  function multiCarryStart(info) {
    multiCarryStop();
    if (!carriedWith(info.event.id) || !float.box) return;
    const r = info.el.getBoundingClientRect();
    for (const el of document.querySelectorAll('#calendar .fc-event.is-multi[data-eid]:not(.fc-event-mirror)')) {
      if (el.dataset.eid === info.event.id || getComputedStyle(el).visibility !== 'visible') continue; // under "+N more": it moves, unseen
      const b = el.getBoundingClientRect();
      const copy = el.cloneNode(true);
      copy.classList.remove('is-multi', 'is-selected', 'fc-event-selected', 'fc-event-dragging');
      for (const extra of copy.querySelectorAll('.ev-timer, .fc-event-resizer')) extra.remove();
      float.box.append(h('div', { class: 'drag-buddy', css: { left: `${b.left - r.left}px`, top: `${b.top - r.top}px`, width: `${b.width}px`, height: `${b.height}px` } }, copy));
      el.classList.add('multi-carried');
      multi.carried.push(el);
    }
  }
  function multiCarryStop() {
    for (const el of multi.carried) el.classList.remove('multi-carried');
    multi.carried = [];
  }

  /**
   * Saving one block's move from `was` to `to` ({ start, end, allDay }), and taking it back. A repeat moves whole,
   * as when it is dragged by itself. `after`: the block as it is once moved (for the picked list).
   */
  function moveOf(src, was, to) {
    const endOf = (x) => x.end || (x.allDay ? addDays(x.start, 1) : new Date(+x.start + 3600000));
    if (src.kind === 'task') {
      const spot = (x) => (x.allDay ? { date: ymd(x.start) } : { start: x.start.toISOString() });
      const there = spot(to), back = spot(was);
      return { src, task: true, id: () => src.id, go: () => onyx.moveTask(src.id, there), back: () => onyx.moveTask(src.id, back),
        after: { ...src, start: there.date || there.start, end: to.end && !to.allDay ? to.end.toISOString() : src.end, allDay: !!to.allDay } };
    }
    const times = (x) => (x.allDay ? { start: ymd(x.start), end: ymd(endOf(x)), allDay: true } : { start: x.start.toISOString(), end: endOf(x).toISOString(), allDay: false });
    const there = times(to), back = times(was);
    let id = src.id;
    const send = (t, from) => onyx.updateEvent(id, src.seriesId ? { ...t, seriesId: src.seriesId, from } : t);
    return {
      src, id: () => id, after: { ...src, ...there },
      go: async (first) => {
        const saved = await send(there, first ? src.start : back.start);
        if (first && saved?.warning) toast(saved.warning, 'warn');
        if (first && saved?.id && !src.seriesId) id = saved.id;
      },
      back: () => send(back, there.start),
    };
  }

  /**
   * One of the picked blocks was carried and let go: every one of them moves as far, the same number of days and the
   * same change of time (an all-day one by the days alone). Each is read where it is shown now, or as it was when
   * picked if the week shown no longer has it. A repeat moves once, however many of its days were picked.
   */
  async function moveMany(info) {
    const e = info.event, old = info.oldEvent;
    const lead = e.extendedProps.src;
    let moves;
    try {
      if (!e.allDay) {
        const m = magnetFor(e, e.start, e.end || new Date(+e.start + 3600000), { from: old.start, edge: 'move', skip: multi.picked });
        if (m) e.setDates(m.start, m.end);
      }
      const days = Math.round((fromYmd(ymd(e.start)) - fromYmd(ymd(old.start))) / 86400000);
      const ms = e.allDay || old.allDay ? 0 : e.start - addDays(old.start, days);
      const shift = (d, allDay) => (allDay ? addDays(d, days) : new Date(+addDays(d, days) + ms));
      const series = new Set(lead.seriesId ? [lead.seriesId] : []);
      moves = [moveOf(lead, { start: old.start, end: old.end, allDay: old.allDay }, { start: e.start, end: e.end, allDay: e.allDay })];
      for (const [id, picked] of multi.picked) {
        if (id === lead.id) continue;
        const ev = calendar.getEventById(id);
        const src = ev?.extendedProps?.src || picked;
        if (src.seriesId) { if (series.has(src.seriesId)) continue; series.add(src.seriesId); }
        const allDay = ev ? ev.allDay : !!src.allDay;
        const start = ev ? ev.start : toDate(src.start);
        const end = ev ? ev.end : src.end ? toDate(src.end) : null;
        const to = { start: shift(start, allDay), end: end && shift(end, allDay), allDay };
        if (ev) ev.setDates(to.start, to.end, { allDay }); // there at once, while it is saved
        moves.push(moveOf(src, { start, end, allDay }, to));
      }
    } catch (err) {
      info.revert();
      fail(err);
      refetch(true);
      return;
    }
    // One after another: each account takes them in turn.
    const done = [], failed = [];
    for (const m of moves) {
      try { await m.go(true); done.push(m); } catch (err) { failed.push(err); }
    }
    if (failed.length) {
      fail(failed[0]);
      if (failed.length < moves.length) toast(`${failed.length} of ${moves.length} blocks could not be moved. The rest did.`, 'warn');
    }
    for (const m of done) { multi.picked.delete(m.src.id); multi.picked.set(m.id(), { ...m.after, id: m.id() }); }
    if (done.length) {
      // Undo and redo go through them all, and say so if any of them could not be done.
      const each = async (fn) => {
        let bad = null;
        for (const m of done) { try { await fn(m); } catch (err) { bad = bad || err; } }
        if (bad) throw bad;
      };
      recordAction(done.length === 1 ? `Moved "${done[0].src.title}"` : `Moved ${done.length} blocks`, () => each((m) => m.back()), () => each((m) => m.go(false)));
    }
    refetch(!!failed.length);
    if (moves.some((m) => m.task)) loadTasks(true);
    markMulti();
  }

  /** Deletes a calendar block; Undo brings it back with its tasks (a repeat taken whole: from this day on). */
  async function deleteBlock(src, scope = 'all') {
    await onyx.deleteEvent(src.id, src.seriesId ? { scope, seriesId: src.seriesId } : undefined);
    if (src.seriesId && scope !== 'all') return;
    const copy = { title: src.title, notes: src.notes || '', location: src.location || '', start: src.start, end: src.end, allDay: !!src.allDay, calendarId: src.calendarId, tags: src.tags || [],
      ...(src.seriesId && src.recur ? { recur: src.recur } : {}) };
    const list = src.taskList || [];
    let back = null;
    recordAction(src.seriesId ? `Deleted every repeat of "${src.title}"` : `Deleted "${src.title}"`, async () => {
      back = await onyx.createEvent(copy);
      if (list.length) await onyx.setBlockTasks(back.seriesId || back.id, list).catch(() => {});
    }, () => onyx.deleteEvent(back.id, back.seriesId ? { scope: 'all', seriesId: back.seriesId } : undefined));
  }

  /**
   * Whether a key press is for the highlighted entry (Enter opens it, Backspace or Delete deletes it): only with
   * the calendar itself in focus, or nothing in particular, and nothing else open over it. A key pressed on a
   * button, field or panel elsewhere (a chip in some window, the Tasks panel) is that control's own.
   */
  function calendarHasKeys(e) {
    if (e.target.closest?.('input, textarea, select, button, a[href], [contenteditable]')) return false;
    const at = document.activeElement;
    if (at && at !== document.body && !at.closest?.('#calendar')) return false;
    if (!$('#popover').hidden || !$('#modal').hidden || !$('#update-dialog').hidden || document.querySelector('.ctx-menu')) return false;
    return !graph.on && !focus.el;
  }

  /** Whether an entry on the calendar can be deleted here (not a read-only calendar, a mirrored task or a goal). */
  function deletable(src) {
    if (src?.kind === 'task') { const t = tasks.find((x) => x.id === src.id); return !!t && !t.mirror; }
    return src?.kind === 'event' && !!src.writable;
  }

  /**
   * Backspace or Delete on the highlighted entry, or Delete in its right-click menu. A block or a task goes at
   * once (Undo brings it back). A repeat goes as `scope` says ('one' this day, 'all' every day); with no scope
   * (the key) it asks, since one key taking every day of it would be a surprise. Read-only ones say so.
   */
  async function deleteSelected(src, scope) {
    const after = () => { clearSelection(); hidePeek(); refetch(); };
    try {
      if (src.kind === 'task') {
        const t = tasks.find((x) => x.id === src.id);
        if (!t) return; // a ticked-off task: it lives in the Archived tab now
        if (t.mirror) { toast('This task is read-only here.'); return; }
        await onyx.deleteTask(t.id);
        const copy = { title: t.title, notes: t.notes || '', listId: t.listId, ...(t.date ? { due: t.date } : {}), tags: t.tags || [] };
        let back = null;
        recordAction(`Deleted "${t.label || t.title}"`, async () => { back = await onyx.createTask(copy); }, () => onyx.deleteTask(back.id));
        after();
        await loadTasks();
        return;
      }
      if (src.kind !== 'event') return; // a goal's bar: its own window deletes it
      if (!src.writable) { toast('This calendar is read-only here.'); return; }
      if (src.seriesId && !scope) {
        toast(`"${src.title}" repeats. Right-click it to delete every repeat.`, '', { label: 'Skip this day', run: () => deleteSelected(src, 'one') });
        return;
      }
      await deleteBlock(src, scope || 'all');
      after();
    } catch (err) {
      fail(err);
    }
  }

  /**
   * The highlighted entry shows its drag bars, top and bottom, for a quick change of time. With a mouse they
   * work at once; on a touch screen the calendar only lets a selected entry be stretched (and drops its
   * selection at any tap that is not on one), so on the phone the highlighted entry is kept selected there too,
   * picked again once a sheet closes or the entries are redrawn. A tap on the calendar itself clears both.
   */
  function holdSelection() {
    if (!MOBILE || !calendar || !clip.selected || midDrag()) return;
    if (!$('#popover').hidden || !$('#modal').hidden) return; // a sheet is up: picked again when it closes
    const ev = calendar.getEventById(clip.selected);
    const id = ev?._instance?.instanceId;
    if (!id || calendar.getCurrentData?.().eventSelection === id) return;
    calendar.dispatch({ type: 'SELECT_EVENT', eventInstanceId: id });
  }
  function touchSelection() {
    if (!MOBILE) return;
    const down = { el: null, x: 0, y: 0 };
    document.addEventListener('pointerdown', (e) => { down.el = e.target; down.x = e.clientX; down.y = e.clientY; }, true);
    document.addEventListener('pointerup', (e) => {
      const el = down.el;
      down.el = null;
      const tap = Math.hypot(e.clientX - down.x, e.clientY - down.y) < 10;
      // A tap on the calendar itself (an empty slot, the times, the day names), not on an entry: nothing highlighted.
      if (tap && el?.closest?.('#calendar') && !el.closest('.fc-event') && $('#popover').hidden) clearSelection();
      setTimeout(holdSelection, 120); // after the tap's own work (a sheet closing, the calendar dropping its selection)
    }, true);
  }

  function copyEntry(src) {
    clip.entry = src;
    toast(`Copied "${src.title}". Ctrl+V (or right-click → Paste here) puts a copy where the pointer is.`);
  }

  /** The calendar day (and, on the time grid, the time) under a point on the screen. */
  function slotAt(x, y) {
    let day = null, time = null;
    for (const el of document.elementsFromPoint(x, y)) {
      if (!day && el.matches?.('.fc-timegrid-col[data-date], .fc-daygrid-day[data-date]')) day = el.dataset.date;
    }
    if (!day) return null;
    for (const lane of document.querySelectorAll('#calendar .fc-timegrid-slot-lane[data-time]')) {
      const r = lane.getBoundingClientRect();
      if (y >= r.top && y < r.bottom) { time = lane.dataset.time.slice(0, 5); break; }
    }
    return { day, time };
  }

  async function pasteEntry(place) {
    const src = clip.entry;
    if (!src) return toast('Nothing copied yet: click an entry and press Ctrl+C.');
    const slot = place || slotAt(clip.x, clip.y);
    if (!slot) return toast('Point at a day or time on the calendar, then paste.');
    const start = toDate(src.start), end = toDate(src.end || src.start);
    const length = Math.max(15 * 60000, end - start);
    let stand = null;
    try {
      if (src.kind === 'task') {
        const t = tasks.find((x) => x.id === src.id) || { label: src.title, listId: src.calendarId, notes: src.notes };
        const fields = { title: t.label || src.title, listId: t.listId || src.calendarId, notes: t.notes || '', due: slot.day, tags: src.tags || [] };
        const time = slot.time || (src.allDay ? null : hm(start));
        const begin = time ? at(slot.day, time) : null;
        stand = showPending({ ...src, title: fields.title, allDay: !begin, start: begin ? begin.toISOString() : slot.day,
          end: begin ? new Date(begin.getTime() + length).toISOString() : ymd(addDays(fromYmd(slot.day), 1)), done: false });
        let made = null;
        const make = async () => {
          made = await onyx.createTask(fields);
          if (time) await onyx.moveTask(made.id, { start: at(slot.day, time).toISOString() });
        };
        await make();
        recordAction(`Pasted "${src.title}"`, () => onyx.deleteTask(made.id), make);
        stand?.setExtendedProp('madeAt', Date.now());
        loadTasks(true);
        refetch(true); // a task moved to a time: its own read, to be sure of the time
        return;
      } else {
        const allDay = !!src.allDay;
        let s, e;
        if (src.allDay) {
          s = slot.day;
          e = ymd(addDays(fromYmd(slot.day), Math.max(1, Math.round((end - start) / 86400000))));
        } else {
          const begin = at(slot.day, slot.time || hm(start));
          s = begin.toISOString();
          e = new Date(begin.getTime() + length).toISOString();
        }
        const cal = S.calendars.find((c) => c.id === src.calendarId && c.kind === 'calendar' && c.writable) ? src.calendarId : undefined;
        const fields = { title: src.title, notes: src.notes || '', location: src.location || '', start: s, end: e, allDay, calendarId: cal, tags: src.tags || [] };
        stand = showPending({ ...src, ...fields, calendarId: cal || src.calendarId, done: false });
        let made = await onyx.createEvent(fields);
        recordAction(`Pasted "${src.title}"`, () => onyx.deleteEvent(made.id), async () => { made = await onyx.createEvent(fields); });
        // Its tasks go with it.
        if (src.taskList?.length) await onyx.setBlockTasks(made.seriesId || made.id, src.taskList.map(({ id, text }) => ({ id, text }))).catch(() => {});
        stand?.setExtendedProp('madeAt', Date.now());
      }
      // Making it marked its calendar changed, so this load reads just that one again, not every calendar.
      refetch();
    } catch (err) {
      dropPending(stand);
      fail(err);
    }
  }

  /**
   * Time dragged out on the calendar is kept at once, as a blank block (no Save needed): it shows straight away,
   * is made in the usual calendar, and its editor opens on it to name it now. Left as it is, it stays blank, to
   * fill in later. Undo takes it away.
   */
  /** Where a new block is kept: the calendar picked in Settings, or the first one that can be written to. */
  function newBlockCalendar() {
    const writable = S.calendars.filter((c) => c.kind === 'calendar' && c.writable);
    return writable.find((c) => c.id === S.settings.defaultCalendar) || writable[0];
  }

  // ---- a new block by a long press (the phone). The press makes a half-hour block there at once, with a buzz;
  // without lifting, the finger stretches it, down for a later end or up for an earlier start, a quarter hour at a
  // time, while its times show on it and by the hours. It stays on its day, though the finger drifts sideways.
  // Lifting saves it and opens it. FullCalendar does the pressing, the scrolling at the edges and the finding of
  // the time under the finger; its own outline is hidden for this one (styles.css: making-block).
  const NB_SNAP = 15 * 60000;
  const holdNew = { on: false, cancelled: false, a: 0, day: null, moved: false, start: 0, end: 0, edge: 'end', ghost: null, pill: null, cal: null, chunk: false };
  const minuteOfDay = (t, day) => Math.round((t - day) / 60000);
  const midnight = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  function newBlockMove(info) {
    if (info.allDay || !calendar.view.type.startsWith('timeGrid')) return;
    const s = +info.start, e = +info.end;
    if (!holdNew.on) {
      holdNew.on = true;
      holdNew.a = s;
      holdNew.day = midnight(info.start);
      holdNew.moved = false;
      holdNew.cancelled = false;
      holdNew.cal = newBlockCalendar();
      holdNew.chunk = pressWasChunk(5000); // pressed on the left half of the day: a time chunk
      hideTapBubble();
      clearSelection();
      const c = holdNew.chunk ? '#9aa0a8' : holdNew.cal?.color || 'var(--accent)';
      holdNew.ghost = h('div', { class: `new-block-ghost${holdNew.chunk ? ' is-chunk' : ''}`, css: { '--c': c }, 'aria-hidden': 'true' }, h('b'), h('small'));
      holdNew.pill = h('div', { class: 'new-block-pill', css: { '--c': c }, 'aria-hidden': 'true' });
      document.body.append(holdNew.ghost, holdNew.pill);
      document.body.classList.add('making-block');
      document.addEventListener('scroll', newBlockDraw, { capture: true, passive: true });
      try { navigator.vibrate?.(12); } catch { /* no buzz on this device */ }
    }
    const a = holdNew.a, day = +holdNew.day, dayEnd = +addDays(holdNew.day, 1);
    // Until the finger leaves the spot it pressed, the block is half an hour from there.
    if (!holdNew.moved && !(s === a && e === a + NB_SNAP)) holdNew.moved = true;
    if (!holdNew.moved) {
      holdNew.start = a;
      holdNew.end = Math.min(a + 2 * NB_SNAP, dayEnd);
      holdNew.edge = 'end';
    } else {
      // The quarter hour under the finger (the end of the selection that is not the pressed one), on the block's day.
      const finger = s === a ? e - NB_SNAP : s;
      const f = day + minuteOfDay(finger, +midnight(new Date(finger))) * 60000;
      holdNew.start = Math.min(a, f);
      holdNew.end = Math.min(Math.max(a, f) + NB_SNAP, dayEnd);
      holdNew.edge = f >= a ? 'end' : 'start';
    }
    newBlockDraw();
  }
  function newBlockDraw() {
    const g = holdNew.ghost, pill = holdNew.pill;
    if (!holdNew.on || !g) return;
    const lane0 = $('#calendar .fc-timegrid-slot-lane[data-time="00:00:00"]'), lane12 = $('#calendar .fc-timegrid-slot-lane[data-time="12:00:00"]');
    const col = $(`#calendar .fc-timegrid-col[data-date="${ymd(holdNew.day)}"]`);
    const scroller = $('#calendar .fc-timegrid-body')?.closest('.fc-scroller');
    if (!lane0 || !lane12 || !col || !scroller) { g.hidden = pill.hidden = true; return; }
    const top0 = lane0.getBoundingClientRect().top, perMin = (lane12.getBoundingClientRect().top - top0) / 720;
    const day = +holdNew.day;
    const y = (t) => top0 + minuteOfDay(t, day) * perMin;
    const area = scroller.getBoundingClientRect(), c = col.getBoundingClientRect();
    const y0 = y(holdNew.start), y1 = y(holdNew.end);
    const top = Math.max(y0, area.top), bottom = Math.min(y1, area.bottom);
    g.hidden = bottom - top < 2;
    Object.assign(g.style, { left: `${c.left + 2}px`, width: `${c.width - 5}px`, top: `${top}px`, height: `${Math.max(0, bottom - top)}px` });
    g.classList.toggle('cut-top', y0 < area.top);
    g.classList.toggle('cut-bottom', y1 > area.bottom);
    g.classList.toggle('edge-start', holdNew.edge === 'start');
    g.classList.toggle('roomy', y1 - y0 >= 34);
    const mins = Math.round((holdNew.end - holdNew.start) / 60000);
    g.firstChild.textContent = `${holdNew.chunk ? 'Time chunk · ' : ''}${fmtTime(new Date(holdNew.start))} – ${fmtTime(new Date(holdNew.end))}`;
    g.lastChild.textContent = mins < 60 ? `${mins} min` : `${Math.floor(mins / 60)} h${mins % 60 ? ` ${mins % 60} min` : ''}`;
    // The time of the edge being moved, by the hours on the left.
    const edgeAt = holdNew.edge === 'start' ? holdNew.start : holdNew.end, ey = y(edgeAt);
    const axis = $('#calendar .fc-timegrid-slot-label')?.getBoundingClientRect();
    pill.hidden = !axis || ey < area.top || ey > area.bottom;
    if (!pill.hidden) {
      pill.textContent = new Date(edgeAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: S.settings.hour12 }).replace(/\s?[AP]M$/i, '');
      Object.assign(pill.style, { top: `${ey}px`, left: `${axis.left + 2}px`, width: `${Math.max(30, axis.width - 4)}px` });
    }
  }
  function newBlockStop(saved) {
    if (!holdNew.on) return;
    holdNew.on = false;
    document.removeEventListener('scroll', newBlockDraw, { capture: true });
    document.body.classList.remove('making-block');
    const g = holdNew.ghost, pill = holdNew.pill;
    holdNew.ghost = holdNew.pill = null;
    pill?.remove();
    if (!g) return;
    // Saved: the block itself takes its place; let go elsewhere: it fades.
    if (saved) setTimeout(() => g.remove(), 120);
    else { g.classList.add('leaving'); setTimeout(() => g.remove(), 160); }
  }

  async function blockOut(info, anchor) {
    const cal = newBlockCalendar();
    if (!cal) return openEditor({ start: info.start, end: info.end, allDay: info.allDay }, anchor); // nowhere to keep it: the editor says so
    // Inside a time chunk, it starts with the chunk's category as its tag.
    const inChunk = !info.allDay && OnyxChunks.chunkAt(chunkList(), info.start);
    const tagsHere = inChunk ? [inChunk.chunk.tag] : [];
    const fields = info.allDay
      ? { title: '', blank: true, start: ymd(info.start), end: ymd(info.end), allDay: true, calendarId: cal.id }
      : { title: '', blank: true, start: info.start.toISOString(), end: info.end.toISOString(), allDay: false, calendarId: cal.id, ...(tagsHere.length ? { tags: tagsHere } : {}) };
    calendar.unselect();
    const stand = showPending({ kind: 'event', ...fields, color: cal.color, calendarName: cal.name, writable: true, done: false, tags: tagsHere });
    try {
      let made = await onyx.createEvent(fields);
      stand?.setExtendedProp('madeAt', Date.now());
      recordAction('Added a block', () => onyx.deleteEvent(made.id), async () => { made = await onyx.createEvent(fields); });
      refetch();
      const src = { kind: 'event', writable: true, calendarId: cal.id, calendarName: cal.name, color: cal.color, notes: '', ...made, tags: made.tags?.length ? made.tags : tagsHere, title: '' };
      openEditor({ src, start: toDate(src.start), end: toDate(src.end), allDay: !!src.allDay }, anchor);
    } catch (err) {
      dropPending(stand);
      fail(err);
    }
  }

  // ------------------------------------------------------------ time chunks
  // Time set aside for a category (time-chunks.js), drawn behind the day's blocks and tasks, which fit inside it:
  // a tint, with a band down its left side that bears its name (a click on the band opens it). On a day, a drag
  // or a click on the left half makes a time chunk; on the right half, a block, as always. A block made inside a
  // chunk starts with its category's tag, and a chunk can be filled with its category's open tasks.

  const chunkList = () => S?.timeChunks || [];
  const chunkName = (c) => c.title || `#${c.tag}`;
  const chunkColor = (c) => c.color || tagColor(c.tag);
  const spanText = (m) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`);
  const sameTag = (a, b) => String(a || '').toLowerCase() === String(b || '').toLowerCase();
  // Where the last press on a day landed: its left half (a time chunk) or its right (a block).
  const gridPress = { chunk: false, at: 0 };
  const pressWasChunk = (within = 60000) => gridPress.chunk && Date.now() - gridPress.at < within;
  let chunkOpen = false; // a new chunk's window is open: its outline on the grid stays a chunk's

  /** The calendar's second source: every day of every chunk in the range, as a background behind the blocks. */
  function chunkSource(info, ok) {
    ok(OnyxChunks.occurrences(chunkList(), info.start, info.end).map((o) => ({
      id: `tc:${o.id}`, start: o.start, end: o.end, display: 'background', editable: false,
      classNames: ['tchunk', ...(matchesFilter([o.chunk.tag]) ? [] : ['is-dim'])],
      extendedProps: { occ: o },
    })));
  }

  function setChunks(list) {
    S.timeChunks = list;
    const p = chunkPick.occ;
    if (p) {
      const c = list.find((x) => x.id === p.chunk.id);
      const day = OnyxChunks.fromYmd(p.day);
      const o = c && OnyxChunks.occurrences([c], day, new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1))[0];
      if (o) chunkPick.occ = o; else unpickChunk();
    }
    calendar?.getEventSourceById('chunks')?.refetch();
    drawPick();
  }

  /** The band down a chunk's left side, with its name; its title says the rest. */
  function chunkContent(arg) {
    const o = arg.event.extendedProps.occ, c = o.chunk;
    const tip = `${chunkName(c)}${c.title ? ` · #${c.tag}` : ''}\n${fmtTime(o.start)} – ${fmtTime(o.end)}${c.recur ? ` · ${recurText({ ...c.recur, until: c.until })}` : ''}\nClick to fill it with tasks or change it`;
    return { domNodes: [h('div', { class: 'tchunk-rail', role: 'button', tabindex: '0', title: tip.replace('Click to fill it with tasks or change it', 'Tap to pick it out, then drag its bars. Tap again to open it'), 'aria-label': `Time chunk ${chunkName(c)}` },
      h('span', { class: 'tchunk-name' }, chunkName(c)))] };
  }

  function chunkMounted(arg) {
    const o = arg.event.extendedProps.occ;
    arg.el.style.setProperty('--c', chunkColor(o.chunk));
    arg.el.dataset.occ = o.id;
    arg.el.classList.toggle('is-picked', isPicked(o));
    if (isPicked(o)) { chunkPick.occ = o; requestAnimationFrame(drawPick); } // drawn again (a reload, a change): still picked
    const rail = arg.el.querySelector('.tchunk-rail');
    if (!rail) return;
    // The band is a button of its own: the calendar under it never starts a selection from it.
    for (const type of ['pointerdown', 'mousedown', 'touchstart']) rail.addEventListener(type, (ev) => ev.stopPropagation(), { passive: true });
    // Like a block: a tap picks it out (its bars show); once picked, the band drags it, and a tap opens it.
    rail.addEventListener('pointerdown', (ev) => {
      if (ev.button) return;
      if (isPicked(o)) { chunkDrag('move', ev); return; }
      const x = ev.clientX, y = ev.clientY;
      const up = (u) => {
        document.removeEventListener('pointerup', up, true);
        if (Math.hypot(u.clientX - x, u.clientY - y) < 8) pickChunk(o);
      };
      document.addEventListener('pointerup', up, true);
    });
    rail.addEventListener('keydown', (ev) => {
      if (ev.key !== 'Enter' && ev.key !== ' ') return;
      ev.preventDefault();
      if (isPicked(o)) openChunk(o, rail.getBoundingClientRect()); else pickChunk(o);
    });
  }

  // ---- a chunk picked out, the way a block is: a white outline, and a bar above it and below it to drag, which
  // move its start and its end a quarter hour at a time; its band moves the whole of it (to another day too, for
  // one that doesn't repeat). A repeat changes every day of it, as a block's repeat does. A second tap opens its
  // window. The outline and bars are drawn over the calendar (the chunk itself is behind the blocks), and follow it.
  const chunkPick = { occ: null, el: null, drag: null };
  const isPicked = (o) => !!chunkPick.occ && chunkPick.occ.id === o.id;

  function pickChunk(o) {
    hideTapBubble();
    clearSelection(); // one thing picked at a time: a block or a chunk
    chunkPick.occ = o;
    if (!chunkPick.el) {
      const bar = (edge, title) => {
        const b = h('span', { class: `tchunk-bar ${edge}`, title });
        b.addEventListener('pointerdown', (ev) => { if (!ev.button) chunkDrag(edge, ev); });
        return b;
      };
      chunkPick.el = h('div', { class: 'tchunk-pick', hidden: true }, h('span', { class: 'tchunk-pick-time' }),
        bar('start', 'Drag to change when it starts'), bar('end', 'Drag to change when it ends'));
      document.body.append(chunkPick.el);
      document.addEventListener('scroll', drawPick, { capture: true, passive: true });
      window.addEventListener('resize', drawPick);
      // A press anywhere else lets it go (the left half of its own time keeps it: a second tap there opens it).
      document.addEventListener('pointerdown', (e) => {
        if (!chunkPick.occ || chunkPick.drag || e.target.closest?.('.tchunk-pick, #popover')) return;
        const rail = e.target.closest?.('.tchunk[data-occ]');
        if (rail?.dataset.occ === chunkPick.occ.id && e.target.closest('.tchunk-rail')) return;
        const r = chunkPick.el.getBoundingClientRect();
        if (!chunkPick.el.hidden && e.clientX >= r.left && e.clientX < r.left + r.width / 2 && e.clientY >= r.top && e.clientY <= r.bottom) return;
        unpickChunk();
      }, true);
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && chunkPick.occ && $('#popover').hidden) unpickChunk(); });
    }
    markPicked();
    drawPick();
    try { navigator.vibrate?.(8); } catch { /* no buzz here */ }
  }

  function unpickChunk() {
    chunkPick.occ = null;
    chunkPick.drag = null;
    if (chunkPick.el) chunkPick.el.hidden = true;
    markPicked();
  }

  function markPicked() {
    for (const el of document.querySelectorAll('#calendar .tchunk[data-occ]')) el.classList.toggle('is-picked', !!chunkPick.occ && el.dataset.occ === chunkPick.occ.id);
  }

  /** Where a stretch of a day is on the screen: { top, bottom, left, width, area } (null when that day isn't shown). */
  function dayGeo(day, sMin, eMin) {
    const lane0 = $('#calendar .fc-timegrid-slot-lane[data-time="00:00:00"]'), lane12 = $('#calendar .fc-timegrid-slot-lane[data-time="12:00:00"]');
    const col = $(`#calendar .fc-timegrid-col[data-date="${day}"]`);
    const scroller = $('#calendar .fc-timegrid-body')?.closest('.fc-scroller');
    if (!lane0 || !lane12 || !col || !scroller) return null;
    const top0 = lane0.getBoundingClientRect().top, perMin = (lane12.getBoundingClientRect().top - top0) / 720;
    const c = col.getBoundingClientRect();
    return { top: top0 + sMin * perMin, bottom: top0 + eMin * perMin, left: c.left, width: c.width, area: scroller.getBoundingClientRect(), perMin };
  }

  function drawPick() {
    const el = chunkPick.el, o = chunkPick.occ;
    if (!el) return;
    if (!o || !calendar.view.type.startsWith('timeGrid')) { el.hidden = true; return; }
    const d = chunkPick.drag;
    const day = d ? d.day : o.day, sMin = d ? d.start : OnyxChunks.mins(o.chunk.start), eMin = d ? d.end : OnyxChunks.mins(o.chunk.end);
    const g = dayGeo(day, sMin, eMin);
    if (!g) { el.hidden = true; return; }
    const top = Math.max(g.top, g.area.top), bottom = Math.min(g.bottom, g.area.bottom);
    el.hidden = bottom - top < 2;
    Object.assign(el.style, { left: `${g.left + 1}px`, width: `${g.width - 3}px`, top: `${top}px`, height: `${Math.max(0, bottom - top)}px` });
    el.style.setProperty('--c', chunkColor(o.chunk));
    el.classList.toggle('cut-top', g.top < g.area.top);
    el.classList.toggle('cut-bottom', g.bottom > g.area.bottom);
    el.classList.toggle('dragging', !!d?.moved);
    const at = (m) => fmtTime(new Date(2000, 0, 1, 0, m));
    el.firstChild.textContent = `${at(sMin)} – ${eMin >= 1440 ? fmtTime(new Date(2000, 0, 2)) : at(eMin)}`;
  }

  /**
   * Drags a picked chunk: 'start' or 'end' by its bars, 'move' by its band. A quarter hour at a time, never shorter
   * than the shortest chunk or past the day's ends. Let go: it is saved (one Undo puts it back). A band pressed and let
   * go without moving opens the chunk.
   */
  function chunkDrag(edge, ev) {
    const o = chunkPick.occ;
    if (!o) return;
    ev.preventDefault();
    ev.stopPropagation();
    const c = o.chunk, s0 = OnyxChunks.mins(c.start), e0 = OnyxChunks.mins(c.end);
    const g = dayGeo(o.day, s0, e0);
    if (!g) return;
    const d = chunkPick.drag = { edge, x0: ev.clientX, y0: ev.clientY, start: s0, end: e0, day: o.day, moved: false };
    try { ev.target.setPointerCapture?.(ev.pointerId); } catch { /* fine without */ }
    document.body.classList.add('dragging-chunk');
    const SNAP = 15, MIN_LEN = OnyxChunks.SHORTEST;
    const move = (e) => {
      if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 6) return;
      d.moved = true;
      const dm = Math.round((e.clientY - d.y0) / g.perMin / SNAP) * SNAP;
      if (edge === 'start') d.start = Math.max(0, Math.min(e0 - MIN_LEN, s0 + dm));
      else if (edge === 'end') d.end = Math.min(1440, Math.max(s0 + MIN_LEN, e0 + dm));
      else {
        const len = e0 - s0;
        d.start = Math.max(0, Math.min(1440 - len, s0 + dm));
        d.end = d.start + len;
        if (!c.recur) { // a chunk on one day can go to another day shown
          for (const col of document.querySelectorAll('#calendar .fc-timegrid-col[data-date]')) {
            const r = col.getBoundingClientRect();
            if (e.clientX >= r.left && e.clientX < r.right) { d.day = col.dataset.date; break; }
          }
        }
      }
      drawPick();
    };
    const done = async () => {
      document.removeEventListener('pointermove', move, true);
      document.removeEventListener('pointerup', done, true);
      document.removeEventListener('pointercancel', done, true);
      document.body.classList.remove('dragging-chunk');
      chunkPick.drag = null;
      if (!d.moved) { // a tap on a picked chunk's band opens it
        drawPick();
        if (edge === 'move') openChunk(o, chunkPick.el.getBoundingClientRect());
        return;
      }
      const next = { ...c, start: OnyxChunks.hm(d.start), end: OnyxChunks.hm(d.end), ...(c.recur ? {} : { date: d.day }) };
      if (next.start === c.start && next.end === c.end && next.date === c.date) { drawPick(); return; }
      const before = structuredClone(c);
      chunkPick.occ = { ...o, id: `${c.id}@${d.day}`, day: d.day, chunk: next }; // stays picked where it was put
      drawPick();
      if (!await putChunk(next)) { chunkPick.occ = o; drawPick(); return; }
      const when = `${fmtTime(at(d.day, next.start))} – ${d.end >= 1440 ? 'midnight' : fmtTime(at(d.day, next.end))}`;
      recordAction(`${edge === 'move' ? 'Moved' : 'Changed'} ${chunkName(c)} to ${when}${c.recur ? ' (every day of it)' : ''}`,
        () => putChunk(before), () => putChunk(next));
    };
    document.addEventListener('pointermove', move, true);
    document.addEventListener('pointerup', done, true);
    document.addEventListener('pointercancel', done, true);
  }

  /** The day under a point of the time grid: found by where it is, since the grid's empty parts are its hour rows. */
  function dayColAt(e) {
    if (!e.target.closest?.('.fc-timegrid-body') || e.target.closest('.fc-event:not(.fc-bg-event), .tchunk-rail, .fc-timegrid-slot-label, .fc-timegrid-axis')) return null;
    for (const col of document.querySelectorAll('#calendar .fc-timegrid-col[data-date]')) {
      const r = col.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX < r.right) return col;
    }
    return null;
  }

  /** Notes which half of a day a press is on (before the calendar takes it), for select and dateClick. */
  function watchChunkPress() {
    const cal = $('#calendar');
    cal.addEventListener('pointerdown', (e) => {
      gridPress.chunk = false;
      if (e.button || !calendar.view.type.startsWith('timeGrid')) return;
      const col = dayColAt(e);
      if (!col) return;
      const r = col.getBoundingClientRect();
      gridPress.chunk = e.clientX - r.left < r.width / 2;
      gridPress.at = Date.now();
      document.body.classList.toggle('making-chunk', gridPress.chunk);
    }, true);
    // A press that made nothing: the grid is back to blocks.
    document.addEventListener('pointerup', () => setTimeout(() => { if (!chunkOpen && !holdNew.on) document.body.classList.remove('making-chunk'); }, 60), true);
  }

  /** On the PC: the half-hour under the pointer says what a click or a drag there makes. */
  function chunkHint() {
    const hint = h('div', { class: 'grid-hint', hidden: true, 'aria-hidden': 'true' }, h('span'));
    document.body.append(hint);
    const cal = $('#calendar');
    const hide = () => { hint.hidden = true; };
    cal.addEventListener('mousemove', (e) => {
      if (e.buttons || dragging() || !calendar.view.type.startsWith('timeGrid') || !$('#popover').hidden) return hide();
      const col = dayColAt(e);
      const lane0 = $('#calendar .fc-timegrid-slot-lane[data-time="00:00:00"]'), lane12 = $('#calendar .fc-timegrid-slot-lane[data-time="12:00:00"]');
      const area = $('#calendar .fc-timegrid-body')?.closest('.fc-scroller')?.getBoundingClientRect();
      if (!col || !col.dataset.date || !lane0 || !lane12 || !area) return hide();
      const top0 = lane0.getBoundingClientRect().top, slot = (lane12.getBoundingClientRect().top - top0) / 24;
      const i = Math.floor((e.clientY - top0) / slot);
      const c = col.getBoundingClientRect();
      const left = e.clientX - c.left < c.width / 2;
      const top = top0 + i * slot;
      if (i < 0 || i > 47 || top < area.top - 1 || top + slot > area.bottom + 1) return hide();
      // Over a chunk's own time its band is the way in, and a block there takes its tag: no hint on the left.
      const inChunk = left && OnyxChunks.chunkAt(chunkList(), at(col.dataset.date, OnyxChunks.hm(i * 30)));
      Object.assign(hint.style, { left: `${left ? c.left + 1 : c.left + c.width / 2 + 1}px`, width: `${c.width / 2 - 3}px`, top: `${top + 1}px`, height: `${slot - 2}px` });
      hint.dataset.kind = left ? 'chunk' : 'block';
      hint.firstChild.textContent = left ? 'Time chunk' : 'Block';
      hint.hidden = !!inChunk;
    });
    cal.addEventListener('mouseleave', hide);
    cal.addEventListener('pointerdown', hide);
    document.addEventListener('scroll', hide, { capture: true, passive: true });
  }

  /** A new chunk from a stretch dragged on the left half of a day (or pressed there on the phone). */
  function newChunkFrom(range, anchor) {
    const d = OnyxChunks.fromDrag(range.start, range.end);
    const picked = tagFilter.size === 1 ? [...tagFilter][0] : '';
    openChunkEditor({ ...d, tag: picked ? (tagInfo(picked)?.name || picked) : '', title: '' }, anchor);
  }

  /** The timed blocks and tasks on the calendar now, as { start, end, title, color }: what a chunk's time is taken by. */
  function busyEntries() {
    return calendar.getEvents()
      .filter((x) => x.display !== 'background' && !x.allDay && x.start && x.extendedProps?.src && !x.extendedProps.src.pending && x.extendedProps.src.kind !== 'goal')
      .map((x) => ({ start: x.start, end: x.end || new Date(+x.start + 30 * 60000), title: x.title, color: x.extendedProps.src.color }));
  }

  function openChunk(o, anchor) { openChunkEditor(o.chunk, anchor, o); }

  /**
   * A time chunk's window: its category (a tag: one of yours, or a new one), an optional name, its day and hours,
   * and Repeat. Opened on a chunk (`occ`: the day it was opened on), it first says how much of that day is
   * planned and what is in it, and offers to fill it with its category's open tasks. In the + sheet it draws into
   * it, as the block editor does: `into` = { body, foot, close }, each part under its name, closing the sheet.
   */
  function openChunkEditor(base, anchor, occ = null, into = null) {
    const existing = occ ? occ.chunk : null;
    const done = () => (into ? into.close() : closePopover());
    let tag = base.tag || '';
    // Its category: the ones chunks already use first, then the rest of your tags.
    const chips = h('div', { class: 'tc-chips' });
    const newCat = h('input', { type: 'text', class: 'tc-newcat', placeholder: 'New category', spellcheck: false, autocomplete: 'off', maxlength: 40 });
    const drawChips = () => {
      const used = {};
      for (const c of chunkList()) used[c.tag] = (used[c.tag] || 0) + 1;
      const names = [...new Set([...Object.keys(used).sort((a, b) => used[b] - used[a]), ...S.tags.map((t) => t.name)])];
      if (tag && !names.some((n) => sameTag(n, tag)) && !newCat.value.trim()) names.unshift(tag);
      const typed = !!newCat.value.trim();
      chips.replaceChildren(...names.slice(0, 16).map((n) => h('button', {
        type: 'button', class: `tag-pick${!typed && sameTag(n, tag) ? ' on' : ''}`, css: { '--t': tagColor(n) }, 'aria-pressed': String(!typed && sameTag(n, tag)),
        onclick: () => { tag = n; newCat.value = ''; drawChips(); },
      }, `#${n}`)));
    };
    const colorPick = colorSwatches(base.color || null, tagColor(tag), null, 'The category\'s colour');
    const followTag = () => colorPick.el.firstChild.style.setProperty('--s', tagColor((newCat.value.trim() || tag).replace(/^#+/, '')) || 'var(--accent)');
    newCat.addEventListener('input', () => { tag = newCat.value.replace(/^#+/, '').trim(); drawChips(); followTag(); });
    chips.addEventListener('click', () => setTimeout(followTag, 0));
    drawChips();

    const title = limitName(h('input', { type: 'text', class: 'pop-title tc-title', placeholder: 'Name it (optional), e.g. Deep work', value: base.title || '', spellcheck: false, maxlength: 80 }));
    const date = h('input', { type: 'date', value: base.date });
    const startTime = h('input', { type: 'time', value: base.start, step: 300 });
    const endTime = h('input', { type: 'time', value: base.end === '24:00' ? '23:59' : base.end, step: 300 });
    const repeatField = recurField(base.recur || null, () => fromYmd(date.value || base.date), !!existing?.recur);
    date.addEventListener('input', () => repeatField.follow());
    const until = h('input', { type: 'date', value: base.until || '', title: 'The last day it repeats (leave it empty to keep it going)' });
    const untilRow = h('div', { class: 'row tc-until' }, h('span', { class: 'ico' }), h('span', { class: 'dash' }, 'Last day'), until, h('small', null, 'optional'));
    const repeatBox = repeatField.el.querySelector('input[type=checkbox]');
    const showUntil = () => { untilRow.hidden = !repeatBox?.checked; };
    repeatBox?.addEventListener('change', showUntil);
    showUntil();

    // Opened on one of its days: how full that day of it is, and its tasks to fill it with.
    let info = null;
    if (occ) {
      const busy = busyEntries();
      const p = OnyxChunks.planned(occ, busy);
      const inside = busy.filter((b) => +b.start < +occ.end && +b.end > +occ.start).sort((a, b) => a.start - b.start);
      const wanted = OnyxChunks.candidates(tasks, occ.chunk.tag);
      const fit = OnyxChunks.fill(occ, wanted, busy, { now: Date.now() });
      const over = +occ.end <= Date.now();
      const t = occ.chunk.tag;
      const label = over ? 'This day of it is over'
        : fit.placed.length ? `Fill with #${t} tasks (${fit.placed.length})`
        : wanted.length ? `No room left for its ${wanted.length} #${t} task${wanted.length > 1 ? 's' : ''}`
        : `No open #${t} tasks without a time`;
      info = h('div', { class: 'tc-info', css: { '--c': chunkColor(occ.chunk) } },
        h('div', { class: 'tc-when' }, h('b', null, fmtDay(occ.start)), ` · ${fmtTime(occ.start)} – ${fmtTime(occ.end)}`),
        h('div', { class: 'tc-meter', role: 'img', 'aria-label': `${p.planned} of ${p.total} minutes planned` }, h('i', { css: { width: `${Math.round((p.planned / Math.max(1, p.total)) * 100)}%` } })),
        h('small', { class: 'tc-sum' }, `${spanText(p.planned)} of ${spanText(p.total)} planned · ${spanText(p.total - p.planned)} free`),
        inside.length > 0 && h('ul', { class: 'tc-inside' }, ...inside.slice(0, 6).map((b) => h('li', { css: { '--c': b.color || 'var(--accent)' } },
          h('span', { class: 'tc-dot' }), h('span', { class: 't' }, b.title || 'Untitled'), h('small', null, fmtTime(b.start)))),
          inside.length > 6 && h('li', { class: 'more' }, `and ${inside.length - 6} more`)),
        h('button', { type: 'button', class: 'btn tc-fill', disabled: over || !fit.placed.length,
          title: 'Places the open tasks with its tag that have no time yet into its free time, soonest due first. Undo takes them out again.',
          onclick: () => { done(); fillChunk(occ); } }, icon('sparkles'), label),
        fit.left.length > 0 && fit.placed.length > 0 && h('small', { class: 'tc-left' }, `${fit.left.length} more won't fit.`));
    }

    const save = async () => {
      const t = (newCat.value.trim() || tag).replace(/^#+/, '').trim();
      if (!t) { toast('Pick a category for this time, or type a new one.', 'warn'); newCat.focus(); return; }
      const end = endTime.value === '23:59' || endTime.value === '00:00' ? '24:00' : endTime.value;
      const r = repeatField.get();
      const recur = r === undefined ? (existing ? existing.recur : base.recur || null) : r;
      const chunk = {
        id: existing?.id || OnyxChunks.newId(), tag: tagInfo(t)?.name || t, title: title.value, date: date.value, start: startTime.value, end,
        recur, until: recur ? until.value || null : null, skip: existing?.skip || [], color: colorPick.get() || null, ...(existing ? { created: existing.created } : {}),
      };
      try { OnyxChunks.clean(chunk); } catch (err) { toast(err.message, 'warn'); return; }
      const before = existing ? structuredClone(existing) : null;
      done();
      if (!await putChunk(chunk)) return;
      recordAction(before ? `Changed the time chunk ${chunkName(chunk)}` : `Added a time chunk: ${chunkName(chunk)}`,
        () => (before ? putChunk(before) : dropChunk(chunk.id)), () => putChunk(chunk));
    };
    const remove = async (oneDay) => {
      const before = structuredClone(existing);
      done();
      if (!await dropChunk(existing.id, oneDay ? occ.day : null)) return;
      recordAction(oneDay ? `Took ${fmtDay(occ.start)} out of ${chunkName(existing)}` : `Deleted the time chunk ${chunkName(existing)}`,
        () => putChunk(before), () => dropChunk(before.id, oneDay ? occ.day : null));
    };
    for (const input of [newCat, title]) input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); save(); } });

    const actions = h('div', { class: 'pop-actions' },
      existing && h('button', { type: 'button', class: 'btn danger', title: existing.recur ? 'Delete every day of it' : null, onclick: () => remove(false) }, icon('trash'), existing.recur ? 'Delete all' : 'Delete'),
      existing?.recur && h('button', { type: 'button', class: 'btn', title: 'Take just this day out; the others stay', onclick: () => remove(true) }, 'Skip this day'),
      h('div', { class: 'grow' }),
      !into && h('button', { type: 'button', class: 'btn ghost', onclick: () => done() }, 'Cancel'), // the sheet has its own close
      h('button', { type: 'button', class: 'btn primary', onclick: save }, existing ? 'Save' : 'Add chunk'));
    if (into) {
      // In the sheet: each part under its name, the day on a line of its own and then the hours.
      const field = (name, ...kids) => h('div', { class: 'mg-field' }, h('span', { class: 'mg-label' }, name), ...kids);
      title.classList.remove('pop-title');
      into.body.replaceChildren(
        field('Category', h('div', { class: 'tc-cats' }, chips, newCat)),
        field('Colour', h('div', { class: 'row color-row' }, colorPick.el)),
        field('Name', title),
        field('When', h('div', { class: 'row mg-when-date' }, date), h('div', { class: 'row mg-when-time' }, startTime, h('span', { class: 'dash' }, '–'), endTime)),
        field('Repeat', h('div', { class: 'row top recur-row' }, repeatField.el), untilRow));
      for (const input of into.body.querySelectorAll('input[type=time], input[type=date]')) scrubbable(input);
      into.foot.replaceChildren(actions);
      return { suggestName: (v) => { if (!title.value.trim()) title.value = v; } };
    }
    const nodes = [
      h('div', { class: 'tc-head' }, icon('tag'), h('b', null, existing ? 'Time chunk' : 'New time chunk'),
        h('small', null, 'Time set aside for one category. Its blocks and tasks go inside it.')),
      info,
      h('div', { class: 'row top tc-cat-row' }, icon('tag'), h('div', { class: 'tc-cats' }, chips, newCat)),
      h('div', { class: 'row color-row' }, icon('drop'), colorPick.el),
      title,
      h('div', { class: 'row' }, icon('clock'), date, startTime, h('span', { class: 'dash' }, '–'), endTime),
      h('div', { class: 'row top recur-row' }, icon('repeat'), repeatField.el),
      untilRow,
      actions,
    ];
    chunkOpen = !existing;
    if (!existing) document.body.classList.add('making-chunk');
    showPopover(anchor, nodes, () => { chunkOpen = false; document.body.classList.remove('making-chunk'); });
    if (!existing && !tag) setTimeout(() => newCat.focus(), 30);
    return null;
  }

  /** Saves a chunk; the list shown follows (on a phone with the PC out of reach, from the change itself). */
  async function putChunk(chunk) {
    try {
      const list = await onyx.saveTimeChunk(chunk);
      setChunks(Array.isArray(list) ? list : [...chunkList().filter((c) => c.id !== chunk.id), OnyxChunks.clean(chunk)]);
      // A new category: its colour comes from the PC, and the chunk is drawn again in it.
      if (!tagInfo(chunk.tag)) reloadTags().then(() => calendar?.getEventSourceById('chunks')?.refetch());
      return true;
    } catch (err) {
      fail(err);
      return false;
    }
  }

  async function dropChunk(id, day) {
    try {
      const list = await onyx.deleteTimeChunk(id, day || undefined);
      setChunks(Array.isArray(list) ? list : day
        ? chunkList().map((c) => (c.id === id ? { ...c, skip: [...(c.skip || []), day] } : c))
        : chunkList().filter((c) => c.id !== id));
      return true;
    } catch (err) {
      fail(err);
      return false;
    }
  }

  /**
   * Fills one day of a chunk with its category's open tasks that have no time yet, soonest due first, each in the
   * first free stretch long enough for it (its own length, or half an hour). One undo takes them all out again.
   */
  async function fillChunk(o) {
    const wanted = OnyxChunks.candidates(tasks, o.chunk.tag);
    const { placed, left } = OnyxChunks.fill(o, wanted, busyEntries(), { now: Date.now() });
    if (!placed.length) return toast(wanted.length ? `None of the #${o.chunk.tag} tasks fit in the free time left.` : `No open #${o.chunk.tag} tasks without a time.`, 'warn');
    const made = [];
    try {
      for (const p of placed) {
        const spec = { start: p.start.toISOString(), minutes: p.minutes };
        const r = await onyx.planTask(p.id, spec);
        made.push({ id: p.id, spec, prev: r?.prev });
      }
    } catch (err) {
      fail(err);
    }
    refetch();
    loadTasks(true);
    if (!made.length) return;
    const n = made.length;
    recordAction(`Filled ${chunkName(o.chunk)} with ${n} task${n > 1 ? 's' : ''}`,
      async () => { for (const m of made) if (m.prev) await onyx.unplanTask(m.id, m.prev); refetch(); loadTasks(true); },
      async () => { for (const m of made) m.prev = (await onyx.planTask(m.id, m.spec))?.prev; refetch(); loadTasks(true); });
    if (left.length) toast(`${n} placed. ${left.length} more #${o.chunk.tag} task${left.length > 1 ? 's' : ''} didn't fit.`);
  }

  /**
   * Sends a block to someone: by email from any connected Gmail or Outlook account, to whoever is typed (the
   * ones sent to before are offered), with its details and an invite to add it to their calendar; or onto a
   * Notion page shared with the Notion integration, as a to-do with its time. All of it is done on the PC.
   */
  async function openSend(src) {
    const s = toDate(src.start), e = toDate(src.end || src.start);
    const when = src.allDay ? fmtDay(s) : `${fmtDay(s)}, ${fmtTime(s)} – ${fmtTime(e)}`;
    const entry = {
      title: src.title || 'A block', start: src.start, end: src.end, allDay: !!src.allDay, when,
      location: src.location || '', notes: notesOf(src).replace(/<[^>]+>/g, ''),
    };
    let tab = 'email', busy = false;
    const pane = h('div', { class: 'pane send-pane' });
    const sheet = h('div', { class: 'sheet send' }, pane);
    let info = { senders: [], recents: [] };
    try { info = await onyx.shareSenders(); } catch { /* shown as no accounts */ }

    // By email
    const lastFrom = (() => { try { return localStorage.getItem('onyx.send-from') || ''; } catch { return ''; } })();
    const from = h('select', null, info.senders.map((a) => h('option', { value: a.id }, `${a.label}  ·  ${a.provider === 'microsoft' ? 'Outlook' : 'Gmail'}`)));
    if (info.senders.some((a) => a.id === lastFrom)) from.value = lastFrom;
    const to = h('input', { type: 'text', inputMode: 'email', autocomplete: 'email', spellcheck: false, list: 'send-recents', placeholder: 'name@example.com (more with commas)' });
    const recents = h('datalist', { id: 'send-recents' }, (info.recents || []).map((a) => h('option', { value: a })));
    const note = h('textarea', { rows: 3, placeholder: 'A note to go with it (optional)' });
    const problem = h('div', { class: 'send-problem', hidden: true });
    const say = (text, reconnect) => {
      problem.hidden = !text;
      problem.replaceChildren(text ? h('span', null, text) : '',
        reconnect ? h('button', { class: 'btn', onclick: () => { closeSettings(); openSettings('calendars'); } }, 'Open Settings') : '');
    };
    const sendEmail = async () => {
      if (busy) return;
      busy = true;
      say('');
      goEmail.disabled = true;
      try {
        const r = await onyx.shareEmail({ accountId: from.value, to: to.value, note: note.value, entry });
        try { localStorage.setItem('onyx.send-from', from.value); } catch { /* this visit only */ }
        closeSettings();
        toast(`Sent "${entry.title}" to ${r.to.join(', ')}`);
      } catch (err) {
        say(err.message, !!err.message && /connect it again/.test(err.message));
      }
      busy = false;
      goEmail.disabled = false;
    };
    const goEmail = h('button', { class: 'btn primary', onclick: sendEmail }, icon('send'), 'Send email');
    to.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); sendEmail(); } });
    const emailPart = info.senders.length
      ? h('div', { class: 'send-part' },
        h('label', { class: 'magic-field' }, h('span', null, 'From'), from),
        h('label', { class: 'magic-field' }, h('span', null, 'To'), to, recents),
        h('label', { class: 'magic-field' }, h('span', null, 'Note'), note),
        h('div', { class: 'send-go' }, goEmail, h('small', null, 'They get its details and an invite to add it to their calendar.')))
      : h('div', { class: 'send-part' }, h('p', { class: 'hint' }, 'Connect a Google or Outlook account to send blocks by email.'),
        h('button', { class: 'btn', onclick: () => { closeSettings(); openSettings('calendars'); } }, 'Connect an account'));

    // Onto a Notion page
    let picked = null, timer = 0;
    const find = h('input', { type: 'search', placeholder: 'Find a page by its name…', spellcheck: false });
    const pages = h('div', { class: 'send-pages' });
    const goNotion = h('button', { class: 'btn primary', disabled: true, onclick: async () => {
      if (busy || !picked) return;
      busy = true;
      goNotion.disabled = true;
      say('');
      try {
        await onyx.shareNotion({ pageId: picked.ref, entry });
        closeSettings();
        toast(`Added "${entry.title}" to ${picked.title} in Notion`, '', { label: 'Open', run: () => onyx.open(picked.url) });
      } catch (err) {
        say(err.message);
        goNotion.disabled = false;
      }
      busy = false;
    } }, icon('send'), 'Add to the page');
    const look = async () => {
      pages.replaceChildren(h('p', { class: 'hint' }, 'Looking…'));
      try {
        const r = await onyx.sharePages(find.value);
        if (!r.connected) {
          pages.replaceChildren(h('p', { class: 'hint' }, 'Connect Notion to send blocks to its pages.'),
            h('button', { class: 'btn', onclick: () => { closeSettings(); openSettings('connections'); } }, 'Connect Notion'));
          return;
        }
        if (!r.pages.length) {
          pages.replaceChildren(h('p', { class: 'hint' }, find.value ? 'No page by that name. Pages show here once they are shared with your Onyx integration in Notion.'
            : 'No pages yet. In Notion, open a page, then ••• → Connections → your Onyx integration.'));
          return;
        }
        pages.replaceChildren(...r.pages.map((p) => h('button', {
          type: 'button', class: `send-page${picked?.ref === p.ref ? ' on' : ''}`,
          onclick: (ev) => {
            picked = p;
            for (const b of pages.querySelectorAll('.send-page')) b.classList.toggle('on', b === ev.currentTarget);
            goNotion.disabled = false;
          },
        }, h('span', { class: 'sp-icon' }, p.icon || '📄'), h('span', { class: 'sp-title' }, p.title))));
      } catch (err) {
        pages.replaceChildren(h('p', { class: 'hint' }, err.message));
      }
    };
    find.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(look, 300); });
    const notionPart = h('div', { class: 'send-part' }, find, pages,
      h('div', { class: 'send-go' }, goNotion, h('small', null, 'It goes at the end of the page as a to-do with its time.')));

    const tabs = h('div', { class: 'mp-tabs', role: 'tablist' });
    const body = h('div');
    const paint = () => {
      tabs.replaceChildren(...[['email', 'Email'], ['notion', 'Notion page']].map(([k, label]) => h('button', {
        type: 'button', role: 'tab', class: `mp-tab${tab === k ? ' on' : ''}`, 'aria-selected': String(tab === k),
        onclick: () => { tab = k; say(''); paint(); if (k === 'notion' && !pages.childElementCount) look(); },
      }, label)));
      body.replaceChildren(tab === 'email' ? emailPart : notionPart);
    };
    paint();
    pane.append(
      h('button', { class: 'icon-btn close', onclick: closeSettings }, icon('x')),
      h('h3', { class: 'magic-h' }, icon('send'), 'Send'),
      h('div', { class: 'send-what' }, h('b', null, entry.title), h('small', null, when)),
      tabs, body, problem);
    $('#modal').replaceChildren(sheet);
    $('#modal').hidden = false;
    setTimeout(() => (info.senders.length ? to : find).focus({ preventScroll: true }), 50);
  }

  /** The right-click menu: on an entry (copy, paste, duplicate, open) or on an empty spot (paste here). */
  function entryMenu(e, src) {
    closeMenu();
    const slot = slotAt(e.clientX, e.clientY);
    const item = (label, run, off, cls = '') => h('button', { class: `ctx-item ${cls}`.trim(), disabled: !!off, onclick: () => { closeMenu(); run(); } }, label);
    const del = src && deletable(src);
    const menu = h('div', { class: 'ctx-menu', role: 'menu' },
      src && item('Open', () => (src.kind === 'task' ? openTask(tasks.find((t) => t.id === src.id) || { id: src.id, title: src.title, label: src.title, listName: src.calendarName }, pointRect(e)) : openEditor({ src, start: toDate(src.start), end: toDate(src.end), allDay: src.allDay }, pointRect(e)))),
      src && !MOBILE && !src.mirror && item('Hyperfocus…', () => openFocusSetup(focusEntry(src))),
      src?.kind === 'event' && h('div', { class: 'ctx-colors' },
        colorSwatches(src.ownColor ? src.color : null, src.calColor || src.color, (c) => { closeMenu(); colorBlock(src, c); }).el),
      src && item('Send…', () => openSend(src)),
      src && item('Copy   Ctrl+C', () => copyEntry(src)),
      src && item('Duplicate', () => { clip.entry = src; const d = toDate(src.start); pasteEntry({ day: ymd(addDays(d, src.allDay ? 1 : 0)), time: src.allDay ? null : hm(new Date(d.getTime() + Math.max(15 * 60000, toDate(src.end) - d))) }); }),
      item(`Paste here   Ctrl+V${clip.entry ? `: ${clip.entry.title}` : ''}`, () => pasteEntry(slot), !clip.entry || !slot),
      del && h('div', { class: 'ctx-sep' }),
      del && src.seriesId && src.kind === 'event' && item('Skip this day', () => deleteSelected(src, 'one'), false, 'danger'),
      del && item(src.seriesId && src.kind === 'event' ? 'Delete every repeat' : 'Delete   Del', () => deleteSelected(src, 'all'), false, 'danger'));
    menu.style.left = `${Math.min(e.clientX, innerWidth - 230)}px`;
    menu.style.top = `${Math.min(e.clientY, innerHeight - 160)}px`;
    document.body.append(menu);
    setTimeout(() => document.addEventListener('mousedown', closeMenuOutside, true), 0);
  }
  function closeMenuOutside(e) { if (!e.target.closest('.ctx-menu')) closeMenu(); }
  function closeMenu() {
    document.removeEventListener('mousedown', closeMenuOutside, true);
    for (const m of document.querySelectorAll('.ctx-menu')) m.remove();
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey && clip.selected && calendarHasKeys(e)) {
      const src = calendar?.getEventById(clip.selected)?.extendedProps?.src;
      const el = document.querySelector(`#calendar .fc-event[data-eid="${CSS.escape(clip.selected)}"]`);
      if (src && el) { e.preventDefault(); hidePeek(); openEntry(src, el.getBoundingClientRect()); }
      return;
    }
    if ((e.key === 'Backspace' || e.key === 'Delete') && !e.ctrlKey && !e.metaKey && !e.altKey && clip.selected && calendarHasKeys(e)) {
      const src = calendar?.getEventById(clip.selected)?.extendedProps?.src;
      if (src) { e.preventDefault(); deleteSelected(src); }
      return;
    }
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
    const k = e.key.toLowerCase();
    if (k === 'c' && clip.selected) {
      const src = calendar?.getEventById(clip.selected)?.extendedProps?.src;
      if (src) { e.preventDefault(); copyEntry(src); }
    } else if (k === 'v' && clip.entry && $('#modal').hidden && $('#popover').hidden) { // a Magic window takes Ctrl+V for its pictures
      e.preventDefault();
      pasteEntry();
    }
  });

  /** The pointer near the calendar's left or right side: an arrow there to click to the previous or next days. */
  function edgeArrows() {
    const stage = $('#calendar').parentElement;
    const arrow = (dir) => h('button', {
      class: `edge-hover ${dir > 0 ? 'next' : 'prev'}`, title: dir > 0 ? 'Next' : 'Previous', 'aria-label': dir > 0 ? 'Next' : 'Previous',
      onclick: () => (dir > 0 ? calendar.next() : calendar.prev()),
    }, dir > 0 ? '›' : '‹');
    const prev = arrow(-1), next = arrow(1);
    stage.append(prev, next);
    const ZONE = 70;
    stage.addEventListener('mousemove', (e) => {
      if (document.body.classList.contains('dragging-entry') || graph.on) { prev.classList.remove('show'); next.classList.remove('show'); return; }
      const r = stage.getBoundingClientRect();
      const axis = Math.max(40, $('#calendar .fc-timegrid-axis')?.getBoundingClientRect().width || 0);
      prev.classList.toggle('show', e.clientX - r.left < axis + ZONE);
      next.classList.toggle('show', r.right - e.clientX < ZONE);
    });
    stage.addEventListener('mouseleave', () => { prev.classList.remove('show'); next.classList.remove('show'); });
  }

  // ---- dragging to the edge turns the page
  const EDGE_ZONE = 44;      // px from the edge (or anywhere past it) that count
  const EDGE_WAIT = 600;     // ms held there before the first turn
  const EDGE_REPEAT = 1100;  // ms between turns while it stays there
  const edgeNav = { dir: 0, timer: 0, marks: null };

  function edgeMarks() {
    if (edgeNav.marks) return edgeNav.marks;
    const mark = (dir) => h('div', { class: `edge-nav ${dir > 0 ? 'next' : 'prev'}` },
      h('span', { class: 'edge-arrow' }, dir > 0 ? '›' : '‹'), h('span', { class: 'edge-label' }, dir > 0 ? 'Next' : 'Back'));
    edgeNav.marks = { next: mark(1), prev: mark(-1) };
    $('#calendar').parentElement.append(edgeNav.marks.prev, edgeNav.marks.next);
    return edgeNav.marks;
  }

  // The pointer is read on every move, but the carried copy and the edges are updated once a
  // frame, against sizes measured when the drag began: a phone sends a move event many times a
  // frame, and measuring the page each time made the drag stutter.
  const drag = { x: 0, y: 0, frame: 0, rect: null, axis: 28 };

  function dragMeasure() {
    drag.rect = $('#calendar').getBoundingClientRect();
    // The left side counts only over the time column, so the first day stays a place to drop.
    drag.axis = Math.max(28, $('#calendar .fc-timegrid-axis')?.getBoundingClientRect().width || 0);
  }

  function edgeMove(e) {
    const p = e.touches?.[0] || e;
    if (p.clientX == null) return;
    drag.x = p.clientX;
    drag.y = p.clientY;
    if (drag.frame) return;
    drag.frame = requestAnimationFrame(() => {
      drag.frame = 0;
      floatMove(drag.x, drag.y);
      if (!drag.rect) dragMeasure();
      const r = drag.rect;
      const toList = MOBILE ? null : listTargetAt(drag.x, drag.y);
      listHover(toList);
      setEdge(toList ? 0 : drag.x >= r.right - EDGE_ZONE && drag.x <= r.right ? 1 : drag.x <= r.left + drag.axis ? -1 : 0);
    });
  }

  function setEdge(dir) {
    if (dir === edgeNav.dir) return;
    edgeNav.dir = dir;
    clearTimeout(edgeNav.timer);
    const m = edgeMarks();
    m.next.classList.toggle('armed', dir > 0);
    m.prev.classList.toggle('armed', dir < 0);
    if (dir) edgeNav.timer = setTimeout(edgeTurn, EDGE_WAIT);
  }

  function edgeTurn() {
    const dir = edgeNav.dir;
    if (!dir) return;
    if (dir > 0) calendar.next(); else calendar.prev();
    const m = edgeMarks()[dir > 0 ? 'next' : 'prev'];
    m.classList.remove('turned');
    void m.offsetWidth; // restart the flash
    m.classList.add('turned');
    edgeNav.timer = setTimeout(edgeTurn, EDGE_REPEAT);
  }

  // One kind of move event: touches on the phone (the calendar drags by touch there), the pointer elsewhere.
  const MOVE_EVENT = MOBILE || matchMedia('(pointer: coarse)').matches ? 'touchmove' : 'pointermove';

  function edgeNavStart() {
    edgeMarks();
    dragMeasure();
    document.body.classList.add('dragging-entry');
    document.addEventListener(MOVE_EVENT, edgeMove, { capture: true, passive: true });
  }

  function edgeNavStop() {
    listHover(null);
    document.body.classList.remove('dragging-entry');
    document.removeEventListener(MOVE_EVENT, edgeMove, { capture: true });
    cancelAnimationFrame(drag.frame);
    drag.frame = 0;
    drag.rect = null;
    setEdge(0);
  }

  /**
   * Every trace of a carry or a stretch gone at once: the copy under the finger, the page-turning edges, the
   * classes that style the snapped outline, and the listeners that move them. A stretch left behind used to
   * keep a frozen copy of the entry on screen, moving with every later touch while the grid scrolled under it.
   */
  function dragReset() {
    edgeNavStop();
    floatStop();
    stretchStop();
    document.body.classList.remove('dragging-entry', 'carrying', 'stretching');
  }
  /** Something of a drag is still about though FullCalendar is not dragging anything: it was left behind. */
  const dragLeftBehind = () => (dragging() || float.box || stretch.box)
    && !document.querySelector('#calendar .fc-event-dragging, #calendar .fc-event-resizing');

  // A reload that waited for a drag runs once it is over.
  function afterDrag(info) {
    setTimeout(() => { if (refetch.later && !midDrag()) refetch(); }, 60);
    // The entry just carried or stretched is the highlighted one (its bars outside it, ready for more).
    const src = info?.event?.extendedProps?.src;
    if (src && (src.kind === 'event' || src.kind === 'task') && !src.pending && !multi.picked.has(src.id)) setTimeout(() => selectEntry(src), 80);
  }

  // A backstop for touch: once every finger is off the screen, a drag still going (its end got
  // lost, say to a system gesture) is ended where the finger last was, so nothing stays stuck.
  function touchDragWatchdog() {
    const last = { target: null, x: 0, y: 0 };
    const at = (e) => { const p = e.touches?.[0] || e.changedTouches?.[0]; if (p) { last.x = p.pageX; last.y = p.pageY; } };
    document.addEventListener('touchstart', (e) => {
      // A new touch never inherits a drag that was left behind (it would carry a frozen copy around).
      if (e.touches.length === 1 && dragLeftBehind()) { dragReset(); refetch(true); }
      if (e.touches.length === 1) last.target = e.target;
      at(e);
    }, { capture: true, passive: true });
    document.addEventListener('touchmove', at, { capture: true, passive: true });
    const lifted = (e) => {
      if (e.touches.length) return;
      at(e);
      const target = last.target;
      setTimeout(() => {
        const stuck = midDrag() || float.box || stretch.box || document.querySelector('#calendar .fc-event-mirror:not(.fc-event-selected)');
        if (!stuck || $('#popover:not([hidden])')) return;
        // The calendar listens for the end on the element the finger first touched.
        if (target) {
          const end = new Event('touchend', { bubbles: false });
          Object.defineProperties(end, { pageX: { value: last.x }, pageY: { value: last.y }, touches: { value: [] } });
          target.dispatchEvent(end);
        }
        setTimeout(() => {
          if (!midDrag() && !float.box && !stretch.box && !document.querySelector('#calendar .fc-event-mirror')) return;
          // Still there: clear it (a carry or a stretch) and redraw from what is saved.
          dragReset();
          for (const m of document.querySelectorAll('#calendar .fc-event-mirror')) m.closest('.fc-timegrid-event-harness, .fc-daygrid-event-harness')?.remove();
          calendar.unselect();
          refetch(true);
        }, 120);
      }, 350);
    };
    document.addEventListener('touchend', lifted, { capture: true, passive: true });
    document.addEventListener('touchcancel', lifted, { capture: true, passive: true });
  }

  // ---- stretching an entry by its top or bottom edge
  // The grid snaps the new time to 15 minutes (the dashed outline). A copy of the entry follows the
  // pointer exactly, smoothly, with the time it will land on, and settles into place when let go.
  // `off`: how far from the edge the finger took hold. A selected entry's bars sit outside it (styles.css), so the
  // finger starts some way past the edge; the copy's edge keeps that distance, moving exactly as far as the finger
  // does, which is how far the calendar moves the time. (Drawn to the finger itself, it showed a longer entry than
  // the one saved, and a short stretch that looked like a quarter hour saved nothing.)
  const stretch = { box: null, chip: null, edge: 'end', rect: null, y: 0, off: 0, frame: 0, perMin: 0, magnet: null };

  function stretchStart(info) {
    stretchStop();
    stretch.magnet = null;
    const el = info.el;
    const r = el.getBoundingClientRect();
    const target = info.jsEvent?.target;
    stretch.edge = target?.closest?.('.fc-event-resizer-start') ? 'start' : target?.closest?.('.fc-event-resizer-end') ? 'end'
      : ((info.jsEvent?.touches?.[0] || info.jsEvent)?.clientY ?? r.bottom) < r.top + r.height / 2 ? 'start' : 'end';
    stretch.rect = r;
    stretch.y = stretch.edge === 'start' ? r.top : r.bottom;
    const grabY = (info.jsEvent?.touches?.[0] || info.jsEvent?.changedTouches?.[0] || info.jsEvent)?.clientY;
    stretch.off = Number.isFinite(grabY) ? grabY - stretch.y : 0;
    const slot = $('#calendar .fc-timegrid-slot-lane') || $('#calendar .fc-timegrid-slot');
    stretch.perMin = (slot?.getBoundingClientRect().height || 28) / 30; // pixels in a minute of the grid
    const copy = el.cloneNode(true);
    copy.classList.remove('fc-event-dragging', 'fc-event-selected', 'fc-event-resizing');
    for (const extra of copy.querySelectorAll('.ev-timer, .fc-event-resizer')) extra.remove(); // the drain pie redraws every frame
    stretch.chip = h('div', { class: `stretch-chip ${stretch.edge}` });
    stretch.box = h('div', { class: 'fc stretch-float' }, copy, stretch.chip);
    Object.assign(stretch.box.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    document.body.append(stretch.box);
    document.body.classList.add('stretching');
    document.addEventListener(MOVE_EVENT, stretchMove, { capture: true, passive: true });
  }

  function stretchMove(e) {
    const p = e.touches?.[0] || e;
    if (p.clientY == null) return;
    stretch.y = p.clientY - stretch.off;
    if (!stretch.frame) stretch.frame = requestAnimationFrame(stretchFrame);
  }

  function stretchFrame() {
    stretch.frame = 0;
    const box = stretch.box;
    if (!box) return;
    // The edge that stays put is read from the snapped outline, so it holds still while the grid scrolls.
    const mirror = $('#calendar .fc-event-mirror');
    const base = mirror?.isConnected ? mirror.getBoundingClientRect() : stretch.rect;
    const area = $('#calendar .fc-timegrid-body')?.closest('.fc-scroller')?.getBoundingClientRect();
    const y = area ? Math.min(Math.max(stretch.y, area.top), area.bottom) : stretch.y;
    const MIN = 22;
    let top, height;
    if (stretch.edge === 'end') { top = base.top; height = Math.max(MIN, y - base.top); }
    else { top = Math.min(y, base.bottom - MIN); height = base.bottom - top; }
    box.style.left = `${base.left}px`;
    box.style.width = `${base.width}px`;
    box.style.top = `${top}px`;
    box.style.height = `${height}px`;
    // Where it will land: the snapped times (met with a neighbour it comes close to), and how long that makes it.
    const m = stretch.magnet;
    const mins = m ? Math.round((m.end - m.start) / 60000) : mirror ? Math.round(mirror.getBoundingClientRect().height / stretch.perMin / 15) * 15 : 0;
    const when = m ? calendar.formatRange(m.start, m.end, { ...timeFormats().eventTimeFormat, separator: ' - ' }) : mirror?.querySelector('.ev-time')?.textContent?.trim();
    stretch.chip.textContent = [when, mins > 0 ? (mins >= 60 ? `${Math.floor(mins / 60)} h${mins % 60 ? ` ${mins % 60} min` : ''}` : `${mins} min`) : '', m ? `meets ${m.by}` : ''].filter(Boolean).join(' · ');
    stretch.chip.classList.toggle('snapped', !!m);
  }

  function stretchStop() {
    document.removeEventListener(MOVE_EVENT, stretchMove, { capture: true });
    cancelAnimationFrame(stretch.frame);
    stretch.frame = 0;
    document.body.classList.remove('stretching');
    const box = stretch.box;
    stretch.box = null;
    if (!box) return;
    box.classList.add('dropping'); // it fades as the entry settles on the snapped time
    setTimeout(() => box.remove(), 160);
  }

  // ---- the carried entry: a copy that follows the pointer exactly
  const float = { box: null, dx: 0, dy: 0, time: null, chip: null, last: '', magnet: null, shift: 0 };

  /** Where a carried entry would land, met with a neighbour it comes close to (the outline moves to it in floatMove). */
  function carryAt(dragged, drop) {
    if (stretch.box) {
      // Stretched by an edge: the time it will land on, met with a neighbour's edge it comes close to (stretchFrame).
      stretch.magnet = drop.allDay ? null : magnetFor(dragged, drop.start, drop.end, { edge: stretch.edge });
      return;
    }
    if (!float.box) return;
    const m = drop.allDay ? null : magnetFor(dragged, drop.start, drop.end, { from: dragged.start, edge: 'move', skip: carriedWith(dragged.id) });
    float.magnet = m;
    float.shift = m ? (m.start - drop.start) / 60000 : 0;
  }

  function floatStart(info) {
    floatStop();
    const el = info.el;
    const r = el.getBoundingClientRect();
    const p = info.jsEvent?.touches?.[0] || info.jsEvent || {};
    float.dx = (p.clientX ?? r.left + 12) - r.left;
    float.dy = (p.clientY ?? r.top + 8) - r.top;
    const copy = el.cloneNode(true);
    copy.classList.remove('fc-event-dragging', 'fc-event-selected');
    for (const extra of copy.querySelectorAll('.ev-timer')) extra.remove(); // the drain pie redraws every frame
    copy.style.width = `${r.width}px`;
    copy.style.height = `${r.height}px`;
    copy.style.transformOrigin = `${float.dx}px ${float.dy}px`; // it shrinks toward the pointer, so it stays under it
    // Inside an element with the "fc" class, so it keeps the calendar's look.
    // The time it would land on, live: its own time line, and a label above it (a finger covers the entry on a phone).
    float.time = copy.querySelector('.ev-time');
    float.chip = h('div', { class: 'stretch-chip start drag-chip' });
    float.last = '';
    float.magnet = null;
    float.shift = 0;
    float.box = h('div', { class: 'fc drag-float' }, copy, float.chip);
    float.box.style.transform = `translate3d(${r.left}px, ${r.top}px, 0)`;
    // A grey line at the time it would land on, from the hours on the left to the entry, the time in its middle.
    float.guide = h('div', { class: 'drop-guide', hidden: true, 'aria-hidden': 'true' }, h('span'));
    document.body.append(float.guide);
    document.body.append(float.box);
    document.body.classList.add('carrying');
  }

  function floatMove(x, y) {
    if (!float.box) return;
    float.box.style.transform = `translate3d(${x - float.dx}px, ${y - float.dy}px, 0)`;
    // The snapped outline holds the time it would land on (it keeps the last one while over no day); pulled to
    // the end of an entry just above, the outline moves there and the time says so.
    const mirror = $('#calendar .fc-event-mirror');
    if (mirror) {
      const slot = $('#calendar .fc-timegrid-slot-lane') || $('#calendar .fc-timegrid-slot');
      const perMin = (slot?.getBoundingClientRect().height || 28) / 30;
      mirror.style.transform = float.shift ? `translateY(${(float.shift * perMin).toFixed(1)}px)` : '';
    }
    const t = float.magnet
      ? calendar.formatRange(float.magnet.start, float.magnet.end, { ...timeFormats().eventTimeFormat, separator: ' - ' })
      : mirror?.querySelector('.ev-time')?.textContent?.trim();
    if (t && t !== float.last) {
      float.last = t;
      if (float.time) float.time.textContent = t;
      float.chip.textContent = t;
    }
    dropGuide(mirror);
  }

  /** The grey line at the top of where the carried entry would land, across to the hours, with that time on it. */
  function dropGuide(mirror) {
    const g = float.guide;
    if (!g) return;
    const axis = $('#calendar .fc-timegrid-slot-label')?.getBoundingClientRect();
    const lane0 = $('#calendar .fc-timegrid-slot-lane[data-time="00:00:00"]'), lane12 = $('#calendar .fc-timegrid-slot-lane[data-time="12:00:00"]');
    const area = ($('#calendar .fc-timegrid-body')?.closest('.fc-scroller') || $('#calendar'))?.getBoundingClientRect();
    if (!mirror || !axis || !lane0 || !lane12 || !area || mirror.closest('.fc-daygrid')) { g.hidden = true; return; }
    const m = mirror.getBoundingClientRect(); // its snapped place (moved to a neighbour's edge when pulled there)
    const top0 = lane0.getBoundingClientRect().top, perMin = (lane12.getBoundingClientRect().top - top0) / 720;
    if (m.top < area.top || m.top > area.bottom || !perMin) { g.hidden = true; return; }
    const minutes = float.magnet ? null : Math.round((m.top - top0) / perMin / 5) * 5;
    const at = float.magnet ? new Date(float.magnet.start) : new Date(2000, 0, 1, Math.floor(minutes / 60), minutes % 60);
    g.hidden = false;
    g.style.top = `${Math.round(m.top)}px`;
    g.style.left = `${Math.round(axis.left)}px`;
    g.style.width = `${Math.max(0, Math.round(m.left - axis.left))}px`;
    g.firstChild.textContent = fmtTime(at);
  }

  function floatStop() {
    document.body.classList.remove('carrying');
    float.guide?.remove();
    float.guide = null;
    const box = float.box;
    float.box = null;
    if (!box) return;
    box.classList.add('dropping'); // it fades as the entry appears in its snapped place
    setTimeout(() => box.remove(), 160);
  }

  // Swiping left or right on the calendar goes to the next or previous days, the same as
  // the arrows. The calendar follows the finger, then slides over. A finger that rests
  // first is left to the calendar (a long press moves an entry or blocks out time), and
  // the screen's edges are left to Android's back gesture.
  //
  // A thumb swipes in an arc, not a straight line, so a move counts as a swipe as soon as it
  // goes more sideways than up and down (Android won't scroll such a move here anyway: the
  // calendar only pans up and down). A swipe that began as a scroll and then swept clearly
  // sideways still turns the days when the finger lifts.
  function swipeToChangeDates(el) {
    const EDGE = 24;
    const HOLD_MS = 330; // under the calendar's long press (longPressDelay), so a resting finger stays the calendar's
    let t = null; // { x, y, at, dx, dy, mode: null | 'h' (swiping) | 'v' (scrolling, watched) }
    const harness = () => el.querySelector('.fc-view-harness');
    const slide = (x, ms) => {
      const v = harness();
      if (!v) return;
      v.style.transition = ms ? `transform ${ms}ms ease-out, opacity ${ms}ms ease-out` : 'none';
      v.style.transform = x ? `translateX(${x}px)` : '';
      v.style.opacity = x ? String(Math.max(0.35, 1 - Math.abs(x) / el.clientWidth)) : '';
    };
    // Something of the calendar's own under the finger: making a block, or carrying or stretching an entry.
    // (A copy of an entry left in the grid by a drag that ended oddly no longer counts: it blocked every swipe.)
    const busy = () => holdNew.on || midDrag();
    const turn = (dir, slid) => {
      if (slid) slide(-dir * el.clientWidth * 0.5, 120);
      setTimeout(() => {
        nav(dir);
        slide(dir * el.clientWidth * 0.3, 0);
        requestAnimationFrame(() => requestAnimationFrame(() => slide(0, 180)));
      }, slid ? 120 : 0);
    };
    const track = (p) => { t.dx = p.clientX - t.x; t.dy = p.clientY - t.y; };

    el.addEventListener('touchstart', (e) => {
      const p = e.touches[0];
      if (e.touches.length > 1 && t?.mode === 'h') slide(0, 150); // a second finger (a pinch): the slide goes back
      t = e.touches.length === 1 && p.clientX > EDGE && p.clientX < innerWidth - EDGE && !busy()
        ? { x: p.clientX, y: p.clientY, at: Date.now(), dx: 0, dy: 0, mode: null }
        : null;
    }, { passive: true });

    el.addEventListener('touchmove', (e) => {
      if (!t) return;
      if (e.touches.length > 1 || busy()) { if (t.mode === 'h') slide(0, 150); t = null; return; }
      track(e.touches[0]);
      if (t.mode === 'v') return; // scrolling: only watched
      if (t.mode === null) {
        if (Math.abs(t.dx) < 10 && Math.abs(t.dy) < 10) return;
        if (Date.now() - t.at >= HOLD_MS) { t = null; return; } // it rested first: the calendar's own drag
        t.mode = Math.abs(t.dx) > Math.abs(t.dy) ? 'h' : 'v';
        if (t.mode === 'v') return;
        // FullCalendar would still start a time selection once the long press is up: telling it
        // the touch scrolled makes it stand down, as it does when the grid scrolls.
        window.dispatchEvent(new Event('scroll'));
      }
      e.preventDefault();
      slide(t.dx * 0.6, 0);
    }, { passive: false });

    el.addEventListener('touchend', (e) => {
      if (!t) return;
      if (e.changedTouches[0]) track(e.changedTouches[0]); // where it lifted (moves can lag while the grid scrolls)
      const { dx, dy, at, mode } = t;
      t = null;
      if (mode === 'v') {
        // A scroll that swept clearly sideways (a thumb's arc): the days turn too.
        if (Math.abs(dx) > 80 && Math.abs(dx) > Math.abs(dy) * 1.5 && !busy()) turn(dx < 0 ? 1 : -1, false);
        return;
      }
      if (mode !== 'h') return;
      const far = Math.abs(dx) > el.clientWidth * 0.22 || (Math.abs(dx) > 45 && Date.now() - at < 350);
      if (!far || busy()) return slide(0, 150);
      turn(dx < 0 ? 1 : -1, true);
    });
    el.addEventListener('touchcancel', () => { if (t?.mode === 'h') slide(0, 150); t = null; });
  }

  const pointRect = (ev) => {
    const x = ev ? ev.clientX : innerWidth / 2, y = ev ? ev.clientY : innerHeight / 2;
    return { left: x, right: x, top: y, bottom: y };
  };

  // ------------------------------------------------------------ popover

  // Web links written in an entry's notes: "https://…", "http://…" or "www.…".
  const LINK = /\bhttps?:\/\/[^\s<>"'`]+|\bwww\.[a-z0-9-]+(?:\.[a-z0-9-]+)+[^\s<>"'`]*/gi;
  function linksIn(text) {
    const found = (String(text || '').match(LINK) || [])
      .map((u) => u.replace(/[.,;:!?)\]}]+$/, ''))
      .map((u) => (/^www\./i.test(u) ? `https://${u}` : u));
    return [...new Set(found)].slice(0, 4);
  }
  const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; } };

  /**
   * An "Open link" button for every link in the window's notes (notes boxes, a note's
   * text, read-only notes), kept up to date while typing.
   */
  function addLinkButtons(pop) {
    const bar = h('div', { class: 'note-links' });
    const refresh = () => {
      const text = [...pop.querySelectorAll('textarea, .note-text')].map((el) => (el.tagName === 'TEXTAREA' ? el.value : el.textContent)).join('\n');
      const urls = linksIn(text);
      bar.hidden = !urls.length;
      bar.replaceChildren(...urls.map((u) => h('button', { class: 'btn link-open', title: u, onclick: () => onyx.open(u) },
        icon('link'), urls.length > 1 ? `Open ${hostOf(u)}` : 'Open link')));
    };
    const actions = pop.querySelector('.pop-actions');
    if (actions) actions.before(bar); else pop.append(bar);
    pop.oninput = refresh; // a property, so one popover's listener replaces the last one's
    refresh();
  }

  // ---- dates and times you can drag: press on the hour, minute, day, month or year and drag
  // right to move it up, left to move it down. A 12-hour time gets an AM/PM picker beside it.
  const TWELVE = new Intl.DateTimeFormat([], { hour: 'numeric' }).resolvedOptions().hour12 !== false;
  const DATE_ORDER = new Intl.DateTimeFormat([], { year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(2000, 0, 2))
    .filter((p) => p.type !== 'literal').map((p) => p.type);

  function scrubbable(input) {
    if (input.dataset.scrub) return;
    input.dataset.scrub = '1';
    const isTime = input.type === 'time';
    input.classList.add('scrub');
    // Which group the pointer is on: hours / minutes (/ AM-PM), or the date's parts in the order shown.
    // Measured from the text itself (in the box's own font), not the box's width, which is wider
    // than what it shows: "07:26 AM" or "10/17/2026".
    const partAt = (x) => {
      const r = input.getBoundingClientRect();
      const cs = getComputedStyle(input);
      const ctx = partAt.ctx || (partAt.ctx = document.createElement('canvas').getContext('2d'));
      ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const w = (s) => ctx.measureText(s).width;
      const at = x - r.left - parseFloat(cs.paddingLeft || '0') - parseFloat(cs.borderLeftWidth || '0');
      if (isTime) {
        if (at < w('00') + w(':') / 2) return 'h';
        if (!TWELVE || at < w('00:00') + w(' ') / 2) return 'm';
        return 'ap';
      }
      const lens = DATE_ORDER.map((p) => (p === 'year' ? '0000' : '00'));
      let edge = 0;
      for (let i = 0; i < 3; i++) {
        edge += w(lens[i]) + (i < 2 ? w('/') / 2 : 0);
        if (at < edge) return DATE_ORDER[i];
        edge += i < 2 ? w('/') / 2 : 0;
      }
      return DATE_ORDER[2];
    };
    const shift = (value, part, n) => {
      if (isTime) {
        let [hh, mm] = (value || '09:00').split(':').map(Number);
        if (part === 'h') hh += n;
        else if (part === 'm') mm += n * 5;
        else if (n % 2) hh += 12;
        const total = (((hh * 60 + mm) % 1440) + 1440) % 1440;
        return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
      }
      const d = value ? fromYmd(value) : new Date();
      if (part === 'day') d.setDate(d.getDate() + n);
      else if (part === 'month') d.setMonth(d.getMonth() + n);
      else d.setFullYear(d.getFullYear() + n);
      return ymd(d);
    };
    input.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.pointerType === 'touch' || input.disabled) return;
      const startX = e.clientX, from = input.value, part = partAt(e.clientX);
      let dragging = false, last = 0;
      const move = (ev) => {
        const dx = ev.clientX - startX;
        if (!dragging && Math.abs(dx) < 5) return;
        if (!dragging) {
          dragging = true;
          try { input.setPointerCapture(e.pointerId); } catch { /* the drag still works while over the box */ }
          input.classList.add('scrubbing');
        }
        const n = Math.trunc(dx / (part === 'ap' ? 30 : 12));
        if (n === last) return;
        last = n;
        input.value = shift(from, part, n);
        input.dispatchEvent(new Event('input', { bubbles: true }));
      };
      const up = () => {
        input.removeEventListener('pointermove', move);
        input.removeEventListener('pointerup', up);
        input.removeEventListener('pointercancel', up);
        input.classList.remove('scrubbing');
        if (dragging) input.dispatchEvent(new Event('change', { bubbles: true }));
      };
      input.addEventListener('pointermove', move);
      input.addEventListener('pointerup', up);
      input.addEventListener('pointercancel', up);
    });
    // AM/PM, picked from a list (the box cut it off).
    if (isTime && TWELVE) {
      const ap = h('select', { class: 'ampm', title: 'AM or PM', disabled: input.disabled }, h('option', { value: 'AM' }, 'AM'), h('option', { value: 'PM' }, 'PM'));
      const sync = () => { ap.value = Number((input.value || '00:00').slice(0, 2)) >= 12 ? 'PM' : 'AM'; ap.hidden = input.hidden; };
      ap.addEventListener('change', () => {
        const hh = Number((input.value || '09:00').slice(0, 2));
        const want = ap.value === 'PM' ? (hh % 12) + 12 : hh % 12;
        input.value = `${pad(want)}:${(input.value || '09:00').slice(3, 5)}`;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
      });
      input.addEventListener('input', sync);
      input.addEventListener('change', sync);
      new MutationObserver(sync).observe(input, { attributes: true, attributeFilter: ['hidden'] });
      sync();
      input.after(ap);
    }
  }

  function showPopover(anchor, nodes, onClose, { wide = false } = {}) {
    closePopover();
    const pop = $('#popover');
    pop.classList.toggle('wide', wide);
    pop.replaceChildren(...nodes.filter((n) => n && n.nodeType));
    addLinkButtons(pop);
    for (const input of pop.querySelectorAll('input[type=time], input[type=date]')) scrubbable(input);
    pop.hidden = false;
    let refit = null;
    closePopover = () => {
      closePopover = () => {};
      refit?.disconnect();
      pop.hidden = true;
      pop.replaceChildren();
      calendar.unselect();
      if (onClose) onClose();
      setTimeout(holdSelection, 0); // the highlighted entry's drag bars work again on the phone
    };
    if (MOBILE) return; // on a phone it is a sheet along the bottom (styles.css)
    // Placed beside what it is about, and kept inside the window: a panel that is taller than the window
    // scrolls (its buttons stay at the bottom), and one that grows (a repeat, a pomodoro, a longer list)
    // is moved up to fit again, so nothing is ever off the screen.
    const place = () => {
      const margin = 10, top = 58, width = pop.offsetWidth, height = pop.offsetHeight;
      let x = anchor.right + margin;
      if (x + width > innerWidth - margin) x = anchor.left - width - margin;
      if (x < margin) x = Math.min(Math.max(margin, anchor.left), innerWidth - width - margin);
      const y = Math.min(Math.max(top, anchor.top), Math.max(top, innerHeight - height - margin));
      pop.style.left = `${x}px`;
      pop.style.top = `${y}px`;
    };
    place();
    refit = new ResizeObserver(place);
    refit.observe(pop);
  }

  // A click on the calendar's background while an entry is open (or highlighted) puts it away and deselects it:
  // that click does nothing more (it used to open a new block's window there, so the window seemed to jump).
  const clickOff = { at: 0 };
  document.addEventListener('pointerdown', (e) => {
    const onGrid = !!e.target.closest?.('#calendar') && !e.target.closest('.fc-event');
    const open = !$('#popover').hidden && !$('#popover').contains(e.target);
    if (open) closePopover();
    if (onGrid && (open || clip.selected)) { clearSelection(); clickOff.at = Date.now(); }
  });

  // ------------------------------------------------------------ block editor

  // ---- repeating blocks: the rule in words, and the Repeat field in a block's window

  function recurNames() {
    // 2 January 2000 was a Sunday.
    const day = (i, weekday) => new Date(2000, 0, 2 + i).toLocaleDateString([], { weekday });
    return {
      dayShort: [0, 1, 2, 3, 4, 5, 6].map((i) => day(i, 'short')),
      dayLong: [0, 1, 2, 3, 4, 5, 6].map((i) => day(i, 'long')),
      month: [...Array(12)].map((_, i) => new Date(2000, i, 1).toLocaleDateString([], { month: 'short' })),
    };
  }
  function nth(n) { return `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th')}`; }
  function andList(xs) { return xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`; }

  /** "Every Monday and Wednesday", "Monthly on the 1st and 15th", "Yearly on the 1st of Mar and Sep". */
  function recurText(r) {
    if (!r) return 'Repeats';
    if (r.custom && r.freq !== 'daily' && !(r.days?.length || r.dates?.length)) return 'Repeats (set up in the calendar app)';
    const n = recurNames();
    const days = r.days || [];
    let s;
    if (r.freq === 'daily' || (r.freq === 'weekly' && days.length === 7)) s = 'Every day';
    else if (r.freq === 'weekly') s = days.length === 5 && [1, 2, 3, 4, 5].every((d) => days.includes(d)) ? 'Every weekday' : `Every ${andList(days.map((d) => n.dayLong[d]))}`;
    else if (r.freq === 'monthly') s = `Monthly on the ${andList((r.dates || []).map(nth))}`;
    else s = `Yearly on the ${andList((r.dates || []).map(nth))} of ${andList((r.months || []).map((m) => n.month[m - 1]))}`;
    return `${s}${r.custom ? ' (set up in the calendar app)' : ''}${r.until ? `, until ${fmtDay(fromYmd(r.until))}` : ''}`;
  }

  /**
   * Repeat: a checkbox, then how often (daily, weekly on which days, monthly on which dates,
   * yearly on which months and dates). `firstDay()` is the block's day, for the defaults.
   */
  function recurField(initial, firstDay, isSeries) {
    const n = recurNames();
    let on = !!initial;
    let touched = false;
    let r = initial ? { freq: initial.freq, days: [...(initial.days || [])], dates: [...(initial.dates || [])], months: [...(initial.months || [])] } : null;
    const defaults = (freq = 'weekly') => { const d = firstDay(); return { freq, days: [d.getDay()], dates: [d.getDate()], months: [d.getMonth() + 1] }; };
    const box = h('input', { type: 'checkbox', checked: on });
    const panel = h('div', { class: 'recur-panel' });
    const flip = (list, v) => (list.includes(v) ? (list.length > 1 ? list.filter((x) => x !== v) : list) : [...list, v].sort((a, b) => a - b));
    const chip = (label, active, title, onclick) => h('button', { type: 'button', class: `rchip${active ? ' on' : ''}`, title, 'aria-pressed': String(active), onclick: () => { touched = true; onclick(); draw(); } }, label);
    const draw = () => {
      panel.hidden = !on;
      if (!on) return panel.replaceChildren();
      const order = [0, 1, 2, 3, 4, 5, 6].map((i) => (i + (S.settings.weekStart || 0)) % 7);
      panel.replaceChildren(...[
        h('div', { class: 'segmented recur-freq' }, [['daily', 'Daily'], ['weekly', 'Weekly'], ['monthly', 'Monthly'], ['yearly', 'Yearly']]
          .map(([v, label]) => h('button', { type: 'button', class: r.freq === v ? 'on' : '', onclick: () => { touched = true; r.freq = v; draw(); } }, label))),
        r.freq === 'weekly' && h('div', { class: 'recur-days' }, order.map((i) => chip(n.dayShort[i], r.days.includes(i), n.dayLong[i], () => { r.days = flip(r.days, i); }))),
        r.freq === 'yearly' && h('div', { class: 'recur-months' }, n.month.map((m, i) => chip(m, r.months.includes(i + 1), m, () => { r.months = flip(r.months, i + 1); }))),
        (r.freq === 'monthly' || r.freq === 'yearly') && h('div', { class: 'recur-dates' },
          [...Array(31)].map((_, i) => chip(String(i + 1), r.dates.includes(i + 1), `The ${nth(i + 1)}`, () => { r.dates = flip(r.dates, i + 1); }))),
        h('small', { class: 'recur-text' }, icon('repeat'), `${recurText(touched ? r : initial && !touched ? initial : r)}${isSeries ? '. Changes go to every repeat.' : ''}`),
      ].filter(Boolean));
    };
    box.addEventListener('change', () => {
      on = box.checked;
      touched = true;
      if (on && !r) r = defaults();
      draw();
    });
    draw();
    return {
      el: h('div', { class: 'recur' }, h('label', { class: 'check recur-check' }, box, 'Repeat'), panel),
      /** The rule as picked, null for "does not repeat", or undefined when left as it was. */
      get: () => {
        if (initial && !touched) return undefined; // as it was (a rule set up elsewhere stays as it is)
        if (!on) return null;
        return {
          freq: r.freq, ...(r.freq === 'weekly' ? { days: r.days } : {}),
          ...(r.freq === 'monthly' || r.freq === 'yearly' ? { dates: r.dates } : {}), ...(r.freq === 'yearly' ? { months: r.months } : {}),
        };
      },
      /** The block's day changed: an untouched new repeat follows it. */
      follow: () => { if (on && !initial && !touched) { r = defaults(r.freq); draw(); } },
    };
  }

  function openEditor(model, anchor) {
    // In the + sheet (openMagic's add), the editor draws into it: `into` = { body, more, foot, close }, its name typed in
    // the sheet's own box (setTitle), and closing it closes the sheet. Otherwise it is a popover of its own.
    const into = model.into || null;
    const done = () => (into ? into.close() : closePopover());
    const src = model.src;
    const readOnly = !!src && !src.writable;
    const writable = S.calendars.filter((c) => c.kind === 'calendar' && c.writable);
    const lastDay = model.allDay ? addDays(model.end, -1) : model.end;
    const multiDay = !sameDay(model.start, model.allDay ? lastDay : new Date(model.end.getTime() - 1));
    let busy = false;

    const title = limitName(h('input', { type: 'text', class: 'pop-title', placeholder: 'What is this time for?', value: src ? src.title : (model.title || ''), disabled: readOnly, spellcheck: false }));
    const date = h('input', { type: 'date', value: ymd(model.start), disabled: readOnly });
    const startTime = h('input', { type: 'time', value: hm(model.start), step: 300, disabled: readOnly });
    const endTime = h('input', { type: 'time', value: hm(model.end), step: 300, disabled: readOnly });
    const endDate = h('input', { type: 'date', value: ymd(lastDay), disabled: readOnly });
    const allDay = h('input', { type: 'checkbox', checked: model.allDay, disabled: readOnly });
    // Just to keep in mind: on the calendar, but no tick, and never "Next" (kept in Onyx, so read-only calendars too).
    const aware = h('input', { type: 'checkbox', checked: !!src?.aware });
    const calendarPick = h('select', { disabled: readOnly },
      (readOnly ? [S.calendars.find((c) => c.id === src.calendarId) || { id: src.calendarId, name: src.calendarName, accountLabel: '' }] : writable)
        .map((c) => h('option', { value: c.id }, c.account === 'local' || !c.accountLabel ? c.name : `${c.name}  ·  ${c.accountLabel}`)));
    calendarPick.value = src ? src.calendarId : (writable.some((c) => c.id === S.settings.defaultCalendar) ? S.settings.defaultCalendar : writable[0]?.id);
    // Repeat (under the calendar): every day of it is the same block, so a change to one goes to all.
    const repeatField = !readOnly && recurField(src?.recur || (src?.seriesId ? { freq: 'weekly', custom: true } : null), () => fromYmd(date.value || ymd(model.start)), !!src?.seriesId);
    if (repeatField) date.addEventListener('input', () => repeatField.follow());
    // Notes are saved with the entry; on a read-only calendar yours are kept in Onyx instead.
    const notes = !readOnly && notesField(src ? src.notes : '');
    const memo = readOnly && notesField(src.memo, 'Your notes: kept in Onyx, since this calendar is read-only');
    // The escalation: how you are reached (none, or any of a push, a call, critical calls that stop
    // once one is answered, and the phone's alarm), at the leave-by time when there is one.
    let modes = src?.piCall ? [...(src.callModes?.length ? src.callModes : [src.callMode || 'call'])] : [];
    const call = h('input', { type: 'checkbox', checked: modes.length > 0, hidden: true });
    // Each says what it really does, with the way reminders go out (Settings → Calls & alerts).
    const via = { pi: 'the Pi', twilio: 'Onyx (Twilio)', ntfy: 'ntfy', alarm: 'your phone' }[S.settings.calls?.method || S.calls?.method || 'pi'];
    const LADDER = [
      ['off', 'bell-off', 'Off', 'No reminder'],
      ['push', 'bell', 'Push only', 'A notification on your phone, no ringing'],
      ['call', 'phone', 'Voice call', `One phone call from ${via}`],
      ['critical', 'phone', 'Critical', 'A call every 10 minutes, up to 3 times, until you answer'],
      ['alarm', 'clock', 'Alarm', 'Your phone rings and vibrates full screen until you press a button'],
    ];
    // One or more: each tap adds or takes away one; Off clears them. Critical's calls take the place of a single call.
    const ladder = h('div', { class: 'ladder-list', role: 'group', 'aria-label': 'Escalation: pick one or more' },
      LADDER.map(([value, ico, label, hint]) => h('button', {
        type: 'button', class: 'ladder-opt', 'data-mode': value, role: value === 'off' ? 'radio' : 'checkbox',
        onclick: () => {
          if (value === 'off') modes = [];
          else if (modes.includes(value)) modes = modes.filter((m) => m !== value);
          else modes = [...modes.filter((m) => !(value === 'critical' && m === 'call') && !(value === 'call' && m === 'critical')), value];
          call.checked = modes.length > 0;
          sync();
        },
      }, h('span', { class: 'lo-ico' }, icon(ico)), h('span', { class: 'lo-txt' }, h('b', null, label), h('small', null, hint)), h('span', { class: 'lo-dot' }, value === 'off' ? null : icon('check')))));
    // Travel time: the first part of the block is getting there. It shows as its own band on the
    // calendar, and the call to set off comes as the block starts.
    let leaveBy = src?.leaveBy ?? null;
    const LEAVE = [...new Set([0, 5, 10, 15, 20, 30, 45, 60, 90, 120, leaveBy || 0])].sort((x, y) => x - y); // keeps a length set some other way
    const leaveSel = h('select', { class: 'leave-sel', title: 'Travel time, counted inside the block: its first minutes are getting there' },
      LEAVE.map((m) => h('option', { value: m, selected: (leaveBy || 0) === m }, m ? `${m < 60 ? `${m} min` : `${m / 60} h`} travel · in the block` : 'No travel time')));
    const leaveHint = h('small', { class: 'leave-hint' });
    leaveSel.addEventListener('change', () => { leaveBy = Number(leaveSel.value) || null; sync(); });
    const callHint = h('small');
    // When the Pi phones: its usual lead time, or a half-hour picked here (kept as minutes before the start).
    // When the Pi phones: any time picked here, at the entry's own start unless changed.
    let callBefore = src?.callBefore ?? 0;
    const callWhen = h('input', { type: 'time', class: 'call-when', step: 60, title: 'When the Pi phones you (it looks every few minutes, so it rings at its first look from then)' });
    callWhen.addEventListener('change', () => {
      if (!callWhen.value) return;
      const r = range();
      callBefore = Math.round((r.at - at(ymd(r.at), callWhen.value)) / 60000);
      sync();
    });
    const untilRow = h('div', { class: 'row' }, h('span', { class: 'ico' }), h('span', { class: 'dash' }, 'until'), endDate);
    const dash = h('span', { class: 'dash' }, '–');
    const tags = tagField(src ? src.tags : model.tags || [...tagFilter].map((t) => tagInfo(t)?.name || t));

    const range = () => {
      if (allDay.checked) {
        const last = endDate.value && endDate.value >= date.value ? endDate.value : date.value;
        return { start: date.value, end: ymd(addDays(fromYmd(last), 1)), allDay: true, at: fromYmd(date.value) };
      }
      const s = at(date.value, startTime.value || '09:00');
      let e = at(multiDay && endDate.value >= date.value ? endDate.value : date.value, endTime.value || '10:00');
      if (e <= s) e = addDays(e, 1); // an end before the start means it runs past midnight
      return { start: s.toISOString(), end: e.toISOString(), allDay: false, at: s };
    };

    // Pomodoro: split the block into work and rest chunks (a timed block only).
    const blockMinutes = () => { const r = range(); return r.allDay ? 0 : Math.round((new Date(r.end) - new Date(r.start)) / 60000); };
    const pomo = pomodoroField(src?.pomodoro, { duration: blockMinutes });
    const pomoRow = h('div', { class: 'row top' }, icon('clock'), pomo.el);
    // Its colour: the calendar's, or one of its own (kept in Onyx, so read-only calendars too; a repeat's for every day).
    const calColor = () => S.calendars.find((c) => c.id === (calendarPick?.value || src?.calendarId))?.color || src?.calColor || src?.color;
    const colorPick = colorSwatches(src?.ownColor ? src.color : null, src?.calColor || calColor(), null);
    calendarPick.addEventListener('change', () => colorPick.el.firstChild.style.setProperty('--s', calColor() || 'var(--accent)')); // the calendar's colour, as picked
    // What to get done within the block: kept in Onyx (on a read-only calendar too); a tick on a saved block saves at once.
    const linksField = blockLinkField(src?.links || []);
    const tasksField = blockTaskField(src?.taskList || [], {
      onTick: src ? (taskId, done) => onyx.tickBlockTask(src.id, taskId, done).then(() => refetch()).catch((err) => fail(err)) : null,
    });

    const sync = () => {
      const r = range();
      for (const el of [startTime, endTime, dash]) el.hidden = r.allDay;
      untilRow.hidden = !r.allDay && !multiDay;
      pomoRow.hidden = r.allDay;
      pomo.sync();
      const there = r.at.getTime() + (leaveBy || 0) * 60000;
      leaveHint.textContent = leaveBy && !r.allDay
        ? (there >= new Date(r.end).getTime() ? 'Longer than the block: make it longer or the travel shorter' : `Leave at ${fmtTime(r.at)} · there by ${fmtTime(new Date(there))}`)
        : '';
      leaveHint.classList.toggle('warn', !!leaveBy && !r.allDay && there >= new Date(r.end).getTime());
      for (const b of ladder.children) {
        const on = b.dataset.mode === 'off' ? !modes.length : modes.includes(b.dataset.mode);
        b.classList.toggle('on', on);
        b.setAttribute('aria-checked', String(on));
      }
      const off = !modes.length;
      const st = piStatus(r.at, r.allDay, callBefore);
      const times = off ? [] : ladderTimes(r.at, callBefore, leaveBy, modes);
      const only = modes.length === 1 ? modes[0] : '';
      callHint.textContent = off ? 'No reminder.'
        : !st.allowed ? st.text
        : times.length ? ladderText(times, modes)
        : st.text.replace('The Pi phones you', only === 'push' ? 'The Pi sends a push alert' : only === 'alarm' ? 'Your phone rings an alarm' : 'The Pi phones you');
      callHint.className = off ? '' : st.tone;
      ladder.classList.toggle('disabled', !st.allowed && off);
      // With a leave-by time, that is when it reaches out; otherwise a time can be picked.
      callWhen.hidden = off || !st.allowed || !!leaveBy;
      // Any time of day, kept as minutes before the start (after it, too); not while it's being typed.
      if (!callWhen.hidden && document.activeElement !== callWhen) callWhen.value = hm(new Date(r.at.getTime() - (callBefore ?? 0) * 60000));
    };
    for (const el of [date, startTime, endTime, endDate, allDay]) el.addEventListener('input', sync);
    call.addEventListener('change', sync);

    // `then` (Hyperfocus on a new block) gets the saved entry once the window is closed.
    const save = async (then) => {
      if (busy) return;
      busy = true;
      const r = range();
      const data = {
        title: title.value.trim(), start: r.start, end: r.end, allDay: r.allDay, calendarId: calendarPick.value,
        ...(notes ? { notes: cleanNote(notes.value) } : {}), piCall: call.checked && !r.allDay, tags: tags.get(),
      };
      data.piCall = modes.length > 0 && !r.allDay;
      const leaveChanged = (leaveBy || null) !== (src?.leaveBy ?? null);
      if (leaveChanged) data.leaveBy = leaveBy;
      const had = src?.callModes?.length ? src.callModes : [src?.callMode || 'call'];
      const modeChanged = data.piCall && [...modes].sort().join('+') !== [...had].sort().join('+');
      if (data.piCall) data.callMode = modes;
      const callChanged = data.piCall && (callBefore !== (src?.callBefore ?? null) || modeChanged || leaveChanged);
      if (callChanged) data.callBefore = callBefore;
      const rule = repeatField ? repeatField.get() : undefined;
      if (rule !== undefined && (rule || src?.recur || src?.seriesId)) data.recur = rule; // null turns a repeat off (this day becomes its last)
      if (src?.seriesId) Object.assign(data, { seriesId: src.seriesId, from: src.start });
      try {
        let saved = null;
        if (!src) {
          saved = await onyx.createEvent(data);
          if (S.settings.defaultCalendar !== data.calendarId) saveSettings({ defaultCalendar: data.calendarId }, true);
          let made = saved;
          recordAction(`Added "${saved.title}"`, () => onyx.deleteEvent(made.id), async () => { made = await onyx.createEvent(data); });
        } else if (readOnly) {
          // A read-only calendar can still carry tags and a phone reminder: both live in Onyx.
          if (leaveChanged) await onyx.setLeaveBy(src.id, leaveBy);
          if (data.piCall !== !!src.piCall || callChanged) await onyx.setCall({ id: src.id, title: src.title, start: src.start, allDay: src.allDay }, data.piCall, data.piCall ? callBefore : null, data.piCall ? modes : undefined);
          if (!sameTags(data.tags, src.tags)) await onyx.setTags(src.seriesId || src.id, data.tags);
          if (cleanNote(memo.value) !== (src.memo || '')) await onyx.setMemo(src.seriesId || src.id, memo.value);
        } else {
          saved = await onyx.updateEvent(src.id, data);
          // Undo puts back what it was (not across a move to another calendar, which makes a new entry).
          if (!data.calendarId || data.calendarId === src.calendarId) {
            const before = { title: src.title, notes: src.notes || '', start: src.start, end: src.end, allDay: !!src.allDay, tags: src.tags || [],
              ...(src.seriesId ? { seriesId: src.seriesId, from: data.start } : {}) };
            const again = src.seriesId ? { ...data, from: src.start } : data;
            recordAction(`Edited "${data.title || src.title}"`, () => onyx.updateEvent(src.id, before), () => onyx.updateEvent(src.id, again));
          }
        }
        if (saved?.warning) toast(saved.warning, 'warn');
        // The split is kept in Onyx, by the entry's id (a new id when it moved calendar).
        const split = r.allDay ? null : pomo.get();
        const id = src?.seriesId || saved?.seriesId || saved?.id || src?.id; // a repeat's split is the series'
        if (id && !samePomodoro(split, saved?.pomodoro ?? src?.pomodoro)) await savePomodoro(id, split);
        // Its colour, kept in Onyx by the block (a repeat's by its series).
        const color = colorPick.get();
        if (id && color !== (src?.ownColor ? src.color : null)) await onyx.setEventColor(id, color);
        // Just to keep in mind: kept in Onyx by the block (a repeat's by its series).
        if (id && aware.checked !== !!src?.aware) {
          try { await onyx.setAware(id, aware.checked); } catch (err) { toast(/unknown|not a command|no such/i.test(err.message) ? 'Update Onyx on your PC to keep "Just to keep in mind".' : err.message, 'warn'); }
        }
        // The block's tasks: kept by the block (a repeat's by its series, the same every day).
        const list = tasksField.get(), had = src?.taskList || [];
        const shape = (items) => items.map((t) => `${t.id}\t${t.text}`).join('\n');
        if (id && shape(list.items) !== shape(had)) await onyx.setBlockTasks(id, list.items);
        // Its links: kept by the block too.
        const links = linksField.get(), hadLinks = src?.links || [];
        if (id && links.map((l) => `${l.url}\t${l.title}`).join('\n') !== hadLinks.map((l) => `${l.url}\t${l.title}`).join('\n')) await onyx.setBlockLinks(id, links);
        // Ticks on tasks new in this window (the others were saved as they were ticked), on this day of the block.
        const day = saved?.id || src?.id;
        for (const t of list.items) if (day && t.done && !had.some((x) => x.id === t.id)) await onyx.tickBlockTask(day, t.id, true);
        done();
        refetch();
        refreshPomodoros();
        if (!sameTags(data.tags, src?.tags)) reloadTags();
        if (typeof then === 'function') then({ ...src, ...data, ...saved, taskList: tasksField.get().items });
      } catch (err) {
        busy = false;
        fail(err);
      }
    };

    // Breakdown's steps on the calendar, each a block of its own in this block's calendar (yours, when it is read-only),
    // with its colour and tags; then this block (this day of a repeat) comes off. Undo puts it back.
    const blockToSteps = async (rows) => {
      const calId = !readOnly && calendarPick.value ? calendarPick.value
        : (writable.some((c) => c.id === S.settings.defaultCalendar) ? S.settings.defaultCalendar : writable[0]?.id);
      if (!calId) throw new Error('Connect a calendar you can write to first.');
      const name = title.value.trim() || src?.title || 'Steps';
      const original = cleanNote(notes ? notes.value : [src?.notes, memo?.value].filter(Boolean).join('\n\n'));
      const color = colorPick.get(), links = linksField.get(), tagList = tags.get();
      const datas = rows.map((r, i) => ({
        title: r.title, start: r.start.toISOString(), end: new Date(r.start.getTime() + r.minutes * 60000).toISOString(), allDay: false,
        calendarId: calId, notes: stepNotes(r, i, rows.length, name, original), tags: tagList,
      }));
      const make = async () => {
        const made = [];
        for (const d of datas) made.push(await onyx.createEvent(d));
        if (color) for (const m of made) await onyx.setEventColor(m.seriesId || m.id, color).catch(() => {});
        if (links.length && made[0]) await onyx.setBlockLinks(made[0].id, links).catch(() => {});
        return made;
      };
      let made = await make();
      const replaced = !!src && !readOnly;
      if (replaced) await onyx.deleteEvent(src.id, src.seriesId ? { scope: 'one', seriesId: src.seriesId } : undefined);
      // Undo: the steps go and the block comes back (a repeat's day as a block of its own).
      const copy = src && { title: src.title, notes: src.notes || '', location: src.location || '', start: src.start, end: src.end, allDay: !!src.allDay, calendarId: src.calendarId, tags: src.tags || [] };
      let back = null;
      recordAction(`Broke "${name}" into ${rows.length} steps`, async () => {
        for (const m of made) await onyx.deleteEvent(m.id).catch(() => {});
        if (replaced) {
          back = await onyx.createEvent(copy);
          if (src.taskList?.length) await onyx.setBlockTasks(back.id, src.taskList).catch(() => {});
        }
      }, async () => {
        made = await make();
        if (back) await onyx.deleteEvent(back.id);
      });
      done();
      refetch();
      toast(`${rows.length} steps on the calendar${replaced ? ` in place of "${name}"` : ''}.`);
    };

    const blockToBackburner = async () => {
      if (busy) return;
      busy = true;
      try {
        const minutes = Math.round((new Date(src.end) - new Date(src.start)) / 60000);
        const keep = { title: src.title, notes: src.notes || src.memo || '', tags: src.tags || [], backburner: true };
        let task = await onyx.createTask(keep);
        if (!src.allDay && minutes >= 5) await onyx.resizeTask(task.id, { minutes }).catch(() => {}); // Magic add plans it at this length
        await onyx.deleteEvent(src.id);
        const copy = { title: src.title, notes: src.notes || '', location: src.location || '', start: src.start, end: src.end, allDay: !!src.allDay, calendarId: src.calendarId, tags: src.tags || [] };
        let back = null;
        recordAction(`"${src.title}" on the backburner`,
          async () => { back = await onyx.createEvent(copy); await onyx.deleteTask(task.id); },
          async () => { task = await onyx.createTask(keep); await onyx.deleteEvent(back.id); });
        done();
        refetch();
        loadTasks(true);
      } catch (err) {
        busy = false;
        fail(err);
      }
    };

    // A repeat: "Delete" takes every day of it, "Skip this day" just this one. No asking first:
    // Undo brings a deleted block back (a repeat from this day on), with its tasks.
    const remove = async (scope = 'all') => {
      try {
        await deleteBlock(src, scope);
        done();
        refetch();
      } catch (err) {
        fail(err);
      }
    };

    const timeRow = h('div', { class: 'row' }, icon('clock'), date, startTime, dash, endTime);
    const calRow = h('div', { class: 'row' }, icon('calendar'), calendarPick, h('label', { class: 'check' }, allDay, 'All day'));
    const nodes = [
      title,
      src && originRow(src),
      timeRow,
      untilRow,
      calRow,
      h('div', { class: 'row aware-row' }, icon('bell-off'),
        h('label', { class: 'check', title: 'For things to be aware of, like meal hours or a time frame: it stays on the calendar, with no tick, and is never shown as next or reminded' }, aware, 'Just to keep in mind'),
        h('small', { class: 'aware-hint' }, 'No tick · not in Next')),
      h('div', { class: 'row color-row' }, icon('drop'), colorPick.el),
      repeatField && h('div', { class: 'row top recur-row' }, icon('repeat'), repeatField.el),
      h('div', { class: 'row top btask-row' }, icon('tasks'), tasksField.el),
      h('div', { class: 'row top blink-row' }, icon('link'), linksField.el),
      notes && h('div', { class: 'row top' }, icon('note'), notes),
      readOnly && src.notes && h('div', { class: 'row top pop-meta' }, icon('note'), h('div', { class: 'note-text' }, src.notes)),
      !readOnly && src?.memo && h('div', { class: 'row top pop-meta', title: 'Your notes, kept in Onyx' }, icon('note'), h('div', { class: 'note-text' }, src.memo)),
      memo && h('div', { class: 'row top' }, icon('note'), memo),
      h('div', { class: 'row' }, icon('tag'), tags.el),
      // The hammer, as on a task: the steps, timed into the block (or a realistic timeline after it), take its place.
      (notes || memo) && breakdownField(null, notes || memo, {
        name: () => title.value.trim() || src?.title || 'this',
        frame: () => { const r = range(); return r.allDay ? { day: r.start } : { start: r.start, end: r.end }; },
        exclude: src ? [src.id] : [],
        extra: () => breakdownExtras({ calendarNotes: readOnly ? src?.notes : '', checklist: tasksField.get().items, links: linksField.get(), place: src?.location }),
        keeps: () => (!src ? 'Each step becomes a block of its own.'
          : readOnly ? 'Its calendar is read-only, so it stays; the steps go in your own calendar.'
            : `Takes the place of "${title.value.trim() || src.title}"${src.seriesId ? ' on this day' : ''}. Undo brings it back.`),
        replace: (rows) => blockToSteps(rows),
      }),
      pomoRow,
      src?.location && h('div', { class: 'row pop-meta' }, icon('pin'), src.location),
      h('div', { class: 'row leave-row' }, icon('car'), h('span', { class: 'dash' }, 'Travel'), leaveSel, leaveHint),
      S.settings.pi.enabled && h('div', { class: 'row pi-row' },
        h('div', { class: 'txt' }, h('b', { class: 'pi-head' }, icon('phone'), 'Escalation', h('small', null, 'pick one or more')), ladder, callHint, callWhen, call)),
      readOnly && h('div', { class: 'pop-meta' }, 'This calendar is read-only here. ',
        src.link && h('a', { href: '#', onclick: (e) => { e.preventDefault(); onyx.open(src.link); } }, 'Open it in the browser')),
      h('div', { class: 'pop-actions' },
        src && !src.aware && h('button', { class: 'btn complete', title: src.done ? 'Bring it back' : 'Mark it done (Undo brings it back)', onclick: () => { done(); if (src.done) restoreEvent(src); else completeEvent(src); } },
          icon('check'), src.done ? 'Not done' : 'Complete'),
        src && !readOnly && h('button', { class: 'btn danger', title: src.seriesId ? 'Delete every repeat' : null, onclick: () => remove('all') }, icon('trash'), src.seriesId ? 'Delete all' : 'Delete'),
        src?.seriesId && !readOnly && h('button', { class: 'btn', title: 'Take just this day off; the others stay', onclick: () => remove('one') }, 'Skip this day'),
        src && !src.done && focusButton(src),
        src && h('button', { class: 'btn send-btn', title: 'Send it to someone by email (with an invite), or onto a Notion page', onclick: () => { done(); openSend(src); } }, icon('send'), 'Send'),
        // The backburner: the block comes off the calendar and waits as a task with no date, its name, notes,
        // tags and length kept. Undo puts the block back.
        src && !readOnly && !src.seriesId && !src.done && h('button', {
          class: 'btn burner-btn', title: 'Send it to the backburner: off the calendar, kept as a task for later (its notes, tags and length go with it)',
          onclick: () => blockToBackburner(),
        }, icon('stove'), 'Backburner'),
        // A new block: Hyperfocus adds it, then sets up the session on it.
        !src && h('button', { class: 'btn focus-btn', title: 'Add this block and start Hyperfocus on it',
          onclick: () => save((made) => openFocusSetup(focusEntry(made))) }, icon('target'), 'Hyperfocus'),
        h('div', { class: 'grow' }),
        !into && h('button', { class: 'btn ghost', onclick: () => done() }, 'Cancel'), // the sheet has its own close
        h('button', { class: 'btn primary', onclick: () => save() }, src ? 'Save' : 'Add block')),
    ];
    if (into) {
      // In the sheet: When and Calendar first, each under its name (the day on a line of its own, then the hours,
      // so nothing wraps on a phone with big text); everything else goes in More options (into.more).
      const actions = nodes.find((n) => n?.classList?.contains('pop-actions'));
      const field = (name, ...kids) => h('div', { class: 'mg-field' }, h('span', { class: 'mg-label' }, name), ...kids);
      const first = [
        field('When', h('div', { class: 'row mg-when-date' }, date, h('label', { class: 'check' }, allDay, 'All day')),
          h('div', { class: 'row mg-when-time' }, startTime, dash, endTime), untilRow),
        field('Calendar', h('div', { class: 'row' }, calendarPick)),
      ];
      const rest = nodes.filter((n) => n && n.nodeType && ![title, actions, timeRow, untilRow, calRow].includes(n));
      into.body.replaceChildren(...first, ...(into.more ? [] : rest));
      into.more?.replaceChildren(...rest);
      for (const box of [into.body, into.more]) {
        if (!box) continue;
        addLinkButtons(box);
        for (const input of box.querySelectorAll('input[type=time], input[type=date]')) scrubbable(input);
      }
      into.foot.replaceChildren(...(actions ? [actions] : []));
    } else showPopover(anchor, nodes);
    sync();
    title.addEventListener('keydown', (e) => { if (e.key === 'Enter') save(); });
    for (const box of [notes, memo]) if (box) box.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) save(); });
    if (!readOnly && !MOBILE && !into) title.focus();
    return { setTitle: (v) => { title.value = v; }, save: () => save() };
  }

  // ------------------------------------------------------------ tasks

  const REPEAT = {
    daily: 'Every day', weekdays: 'Every weekday', weekly: 'Every week', biweekly: 'Every 2 weeks', monthly: 'Every month', yearly: 'Every year',
  };
  const ordinal = (n) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th')}`;
  const REPEAT_SHORT = { daily: 'daily', weekdays: 'weekdays', weekly: 'weekly', biweekly: '2 weeks', monthly: 'monthly', yearly: 'yearly' };

  /** "Every day at 6:00 PM" for a repeating series (series.js). */
  const seriesText = (s) => `${s.rule ? REPEAT[s.rule] : s.everyDays ? `Every ${s.everyDays} days` : 'Repeats'}${s.time ? ` at ${fmtTime(at('2000-01-01', s.time))}` : ''}`;
  const repeatBadge = (t) => (t.series ? (REPEAT_SHORT[t.series.rule] || 'repeated') : t.repeat ? REPEAT_SHORT[t.repeat] : null);

  async function loadTasks(force) {
    try {
      const res = await onyx.tasks(force);
      tasks = res.tasks;
      showProblems(res.errors);
      noteInbox(res.inbox || []);
    } catch (err) {
      if (!err.offline) fail(err); // offline: the last list stays
    }
    renderTasks();
    loadGoals();
  }

  // ---- Magic add's inbox: tasks that arrived from other apps wait to be planned into a day
  let inboxIds = [];
  let inboxKnown = null; // the ones seen so far, to say when a new one arrives
  const inboxTasks = () => inboxIds.map((id) => tasks.find((t) => t.id === id)).filter(Boolean);
  const FROM_NAME = { mcp: 'another app', tamkeen: 'Tamkeen', lock: 'your lock screen', voice: 'Hey Claude' };
  const appName = (from) => FROM_NAME[from] || String(from || 'another app').replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());
  const sourceName = (t) => (t?.from ? appName(t.from)
    : t?.provider === 'microsoft' ? 'Microsoft To Do' : t?.provider === 'google' ? 'Google Tasks' : t?.listName || 'another app');

  function noteInbox(ids) {
    inboxIds = ids;
    const fresh = inboxKnown ? ids.filter((id) => !inboxKnown.has(id)) : [];
    inboxKnown = new Set([...(inboxKnown || []), ...ids]);
    paintInboxBadge();
    if (!fresh.length || !$('#modal').hidden) return; // the open Magic add window shows them itself
    const first = tasks.find((t) => t.id === fresh[0]);
    // Notes from the lock screen go to the inbox by the date: the toast points there.
    if (fresh.every((id) => tasks.find((t) => t.id === id)?.from === 'lock')) {
      toast(fresh.length === 1 ? `In your inbox: "${first?.label || first?.title}"` : `${fresh.length} new notes in your inbox`, '', { label: 'Open', run: openInbox });
      return;
    }
    // Plan opens the day they were sent for (a day still to come), when they share one.
    const when = first?.date && first.date >= ymd(new Date()) && fresh.every((id) => tasks.find((t) => t.id === id)?.date === first.date) ? first.date : null;
    toast(fresh.length === 1 ? `New from ${sourceName(first)}: "${first?.label || first?.title}"` : `${fresh.length} new tasks from other apps`, '',
      { label: 'Plan', run: () => openMagic({ pick: fresh, tab: 'apps', ...(when ? { date: when } : {}) }) });
  }

  function paintInboxBadge() {
    const n = inboxIds.length;
    // On the phone the count is on the + button, which opens Magic add as well (openMagic's add).
    for (const el of [$('#magic-add'), MOBILE ? $('#fab') : null, $('#task-magic')]) {
      if (!el) continue;
      el.querySelector('.magic-count')?.remove();
      el.classList.toggle('has-inbox', n > 0);
      if (n) el.append(h('span', { class: 'magic-count', title: `${n} task${n > 1 ? 's' : ''} from other apps waiting to be planned` }, n));
    }
    paintLockInbox();
  }

  // ---- the Inbox, at the top of the task list: what is waiting to be planned, the notes typed on the phone's
  // lock screen (WidgetData.quickTask) and the tasks other apps sent. Each is a task like the rest (tick it off,
  // give it a day, open it, drag it onto the calendar), with Plan (Magic add) and Clear (out of the inbox, kept
  // as a task with no date). How many wait is on the Tasks button, which opens the list with the Inbox first.
  const lockNotes = () => inboxTasks().filter((t) => t.from === 'lock' && !t.done);
  const inboxOpen = () => inboxTasks().filter((t) => !t.done && !t.mirror);
  function paintLockInbox() {
    const b = $('#toggle-tasks');
    if (!b) return;
    const n = inboxOpen().length;
    b.querySelector('.inbox-count')?.remove();
    b.classList.toggle('has-inbox', n > 0);
    b.title = n ? `Tasks: ${n} waiting in your inbox` : 'Tasks';
    b.setAttribute('aria-label', b.title);
    if (n) b.append(h('span', { class: 'inbox-count' }, n > 9 ? '9+' : String(n)));
  }
  /** The task list, open at its Inbox. */
  function openInbox() {
    closePopover();
    if (taskTab !== 'open') setTaskTab('open');
    if (MOBILE) document.body.classList.add('drawer-right');
    else if (S.settings.tasksPanel === false) saveSettings({ tasksPanel: true });
    else if (collapsed('tasks')) setCollapsed('tasks', false);
    setTimeout(() => {
      const s = $('#task-items .inbox-group');
      if (!s) return;
      s.scrollIntoView({ block: 'start', behavior: 'smooth' });
      s.classList.add('flash');
      setTimeout(() => s.classList.remove('flash'), 1400);
    }, 60);
  }
  /** The Inbox's section: folds away like the others, with Plan all (Magic add with every one of them). */
  function inboxGroup(items) {
    if (!items.length) return null;
    const shut = shutTaskGroups(), closed = shut.has('inbox');
    const toggle = () => {
      if (closed) shut.delete('inbox'); else shut.add('inbox');
      try { localStorage.setItem('onyx.task-groups-shut', JSON.stringify([...shut])); } catch { /* this visit only */ }
      renderTasks();
    };
    const head = h('div', {
      class: `task-section inbox-head${closed ? ' shut' : ''}`, role: 'button', tabindex: '0', 'aria-expanded': String(!closed),
      title: 'Waiting to be planned: notes from your lock screen and tasks from your other apps',
      onclick: (e) => { if (!e.target.closest('.carry')) toggle(); },
      onkeydown: (e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('.carry')) { e.preventDefault(); toggle(); } },
    },
      icon('inbox'), h('span', null, 'Inbox'), h('span', { class: 'sec-count' }, items.length), h('span', { class: 'grow' }),
      items.length > 1 && h('button', { class: 'carry', title: 'Fit them all into a day with Adaptive Add', onclick: (e) => { e.stopPropagation(); openMagic({ pick: items.map((t) => t.id), tab: 'apps' }); } }, 'Plan all'));
    return h('section', { class: 'task-group inbox-group' }, head,
      !closed && h('div', { class: 'task-cards' }, items.map(inboxRow)));
  }
  /** A task waiting in the Inbox: the task's own card, with where it came from, Plan and Clear. */
  function inboxRow(t) {
    const row = taskRow(t);
    row.classList.add('in-inbox');
    const clear = h('button', { type: 'button', class: 'inbox-act', title: 'Out of the inbox; it stays in your tasks with no date', onclick: async (e) => {
      e.stopPropagation();
      clear.disabled = true;
      try {
        await onyx.dismissInbox(t.id);
        inboxIds = inboxIds.filter((id) => id !== t.id);
        paintInboxBadge();
        renderTasks();
      } catch (err) { clear.disabled = false; fail(err); }
    } }, 'Clear');
    row.querySelector('.task-body')?.append(h('div', { class: 'inbox-acts' },
      h('span', { class: 'inbox-from' }, t.from === 'lock' ? 'From your lock screen' : `From ${sourceName(t)}`),
      h('button', { type: 'button', class: 'inbox-act primary', title: 'Fit it into a day with Adaptive Add', onclick: (e) => { e.stopPropagation(); openMagic({ pick: [t.id], tab: 'apps' }); } }, icon('fit'), 'Plan'),
      clear));
    return row;
  }

  async function loadGoals() {
    try {
      goals = await onyx.goals();
    } catch (err) {
      if (!err.offline && !outdated(err)) fail(err); // offline: the last ones stay
    }
    renderGoals();
  }

  function callBadge(t) {
    if (!t.call || t.call.past) return null;
    const when = new Date(t.call.at);
    return t.call.quiet
      ? h('span', { class: 'call off', title: `No call: ${fmtTime(when)} is inside quiet hours (${quietLabel()})` }, icon('phone'), 'quiet hours')
      : h('span', { class: 'call', title: 'The Raspberry Pi will phone you' }, icon('phone'), fmtTime(when));
  }

  function taskRow(t) {
    const when = t.start ? `${fmtDay(new Date(t.start))}, ${fmtTime(new Date(t.start))}` : t.date ? fmtDay(fromYmd(t.date)) : '';
    // Draggable onto a cluster on the globe (see dropOnGlobe).
    const row = h('div', {
      class: `task${t.offline ? ' offline' : ''}${t.unsaved ? ' unsaved' : ''}`, css: { '--c': t.color }, draggable: !MOBILE,
      ondragstart: (e) => taskDragStart(t, e), ondragend: taskDragEnd,
    },
      h('button', { class: 'tick', title: 'Mark done (moves it to Archived)', onclick: () => completeTask(t, row) }, icon('check')),
      h('div', { class: 'task-body', onclick: (e) => openTask(t, e.currentTarget.getBoundingClientRect()) },
        h('div', { class: 'task-name' }, t.label),
        h('div', { class: 'task-meta' }, t.unsaved && h('span', { class: 'not-saved', title: `Turned down: ${t.error || 'it could not be saved'}. Kept on this phone until it is.` }, 'Not saved'),
          when && h('span', null, when), callBadge(t),
          repeatBadge(t) && h('span', {
            class: 'rep',
            title: t.series && !t.series.managed ? `${seriesText(t.series)}, set in Google Tasks (${t.series.count} open copies)` : `${REPEAT[t.repeat]}: Onyx adds the next one when this is done`,
          }, icon('repeat'), repeatBadge(t)),
          t.goal && h('span', { class: 'goal-chip', css: { '--g': t.goal.color }, title: `A step toward: ${t.goal.title}` }, icon('flag'), t.goal.title),
          h('span', null, t.listName),
          (t.tags || []).map((tag) => h('span', { class: 'mini-tag', css: { '--t': tagColor(tag) } }, `#${tag}`)),
          dateBubble(t), carryChips(t)),
        bridgeLine(t),
        notePreview(notesOf(t))));
    return row;
  }

  // ---- Hemingway bridges (1.136.0): stop while you still know what comes next, and leave yourself that step

  /** The bridge under a task's name in the list, when it has one. */
  const bridgeLine = (t) => t.bridge?.text && h('div', { class: 'task-bridge', title: 'Your Hemingway bridge: where to pick up next time' },
    icon('bridge'), h('span', null, t.bridge.text));

  /**
   * The Bridge row in a task's window: where to pick up next time, typed in, or thought of by Claude
   * from the task, its notes and its checklist. `about()` gives { title, notes, steps } as they are now.
   */
  function bridgeField(t, about) {
    const had = t.bridge?.text || '';
    let by = t.bridge?.by || 'you';
    const input = h('textarea', { class: 'bridge-in', rows: 1, maxlength: 300, spellcheck: true, value: had,
      placeholder: 'Hemingway bridge: the next small step, so picking it up again is easy' });
    const grow = () => { input.style.height = 'auto'; input.style.height = `${Math.min(input.scrollHeight, 120)}px`; };
    input.addEventListener('input', () => { by = 'you'; grow(); });
    setTimeout(grow, 0);
    const think = S.ai?.ready && h('button', { type: 'button', class: 'btn bridge-ai', title: 'Claude thinks of a bridge from the task, its notes and its checklist',
      onclick: async () => {
        think.disabled = true;
        think.replaceChildren(icon('sparkles'), 'Thinking…');
        try {
          input.value = await onyx.suggestBridge(about().title, { notes: about().notes, steps: about().steps });
          by = 'claude';
          grow();
        } catch (err) {
          fail(err);
        } finally {
          think.disabled = false;
          think.replaceChildren(icon('sparkles'), 'Another');
        }
      } }, icon('sparkles'), had ? 'Another' : 'Think of one');
    const cover = h('button', { type: 'button', class: 'btn bridge-cover', title: 'Cover the whole screen with this bridge until you are back',
      onclick: async () => {
        const text = input.value.trim();
        if (!text) { input.focus(); toast('Write the bridge first: what is half done, and the next step.'); return; }
        try { if (text !== had) await onyx.setBridge(t.id, text, by); } catch (err) { fail(err); return; }
        closePopover();
        coverWithBridge({ text, taskId: t.id, title: about().title });
        loadTasks(true).catch(() => {});
      } }, icon('bridge'), 'Cover screen');
    const el = h('div', { class: 'row top bridge-row' }, icon('bridge'),
      h('div', { class: 'bridge-box' }, input, h('div', { class: 'bridge-foot' },
        h('small', { class: 'pop-meta' }, S.ai?.ready ? 'Type your own, or let Claude think of one.' : 'Type the step you will start with next time.'),
        think, cover)));
    return { el, value: () => input.value.trim(), by: () => by, changed: () => input.value.trim() !== had };
  }

  // ---- The bridge screen (1.137.0): the message you leave yourself, over the whole screen, until you are back.
  // Kept on this device (onyx.bridgeScreen), so it is still up after Onyx or the PC restarts.

  const BRIDGE_SCREEN = 'onyx.bridgeScreen';
  const bridgeScreen = { el: null, timer: null };
  const openTasks = () => tasks.filter((x) => !x.done && !x.mirror && x.provider);

  /** The full-screen page: write the message (and pick the task it is about), then cover the screen with it. */
  function openBridgeScreen() {
    const saved = readLocal(BRIDGE_SCREEN, null);
    if (saved?.on) { coverWithBridge(saved); return; }
    const list = openTasks();
    let taskId = saved?.taskId && list.some((x) => x.id === saved.taskId) ? saved.taskId : '';
    const text = h('textarea', { class: 'bs-text', rows: 4, maxlength: 600, spellcheck: true, value: saved?.text || '',
      placeholder: 'What is half done, and exactly what to do next. Like: "Halfway through the intro: finish the sentence about funding, then write paragraph 2."' });
    const pick = h('select', { class: 'bs-task', 'aria-label': 'The task it is about' },
      h('option', { value: '' }, 'No task: just the message'),
      list.map((x) => h('option', { value: x.id }, x.label || x.title)));
    pick.value = taskId;
    pick.addEventListener('change', () => {
      taskId = pick.value;
      const t = list.find((x) => x.id === taskId);
      if (t?.bridge?.text && !text.value.trim()) text.value = t.bridge.text;
      paintThink();
    });
    const think = h('button', { type: 'button', class: 'btn', title: 'Claude writes a bridge from the task, its notes and its checklist', onclick: async () => {
      const t = list.find((x) => x.id === taskId);
      think.disabled = true;
      think.replaceChildren(icon('sparkles'), 'Thinking…');
      try {
        text.value = await onyx.suggestBridge(t.label || t.title, { notes: t.notes || '', steps: t.taskList || [], where: text.value.trim() });
      } catch (err) { fail(err); } finally { think.disabled = false; think.replaceChildren(icon('sparkles'), 'Another'); }
    } }, icon('sparkles'), 'Think of one');
    const paintThink = () => { think.hidden = !(S.ai?.ready && taskId && onyx.suggestBridge); };
    paintThink();
    const go = async () => {
      const words = text.value.trim();
      if (!words) { text.focus(); toast('Write what is half done first.'); return; }
      const t = list.find((x) => x.id === taskId);
      if (t && onyx.setBridge && words !== (t.bridge?.text || '')) {
        try { await onyx.setBridge(t.id, words, 'you'); loadTasks(true).catch(() => {}); } catch (err) { console.warn('onyx: the bridge was not kept on the task:', err.message); }
      }
      coverWithBridge({ text: words, taskId: t?.id || '', title: t ? t.label || t.title : '' });
    };
    text.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) go(); });
    showBridgeLayer(h('div', { class: 'bs-card bs-edit' },
      h('div', { class: 'bs-kicker' }, icon('bridge'), 'Leave a bridge'),
      h('h2', null, 'Where are you leaving off?'),
      h('p', { class: 'bs-sub' }, 'Stop while you still know what comes next, and write it here. It covers the screen until you are back.'),
      h('label', { class: 'bs-field' }, h('span', null, 'Task'), pick),
      h('label', { class: 'bs-field' }, h('span', null, 'Message'), text),
      h('div', { class: 'bs-actions' },
        think,
        h('div', { class: 'grow' }),
        h('button', { type: 'button', class: 'btn', onclick: () => closeBridgeLayer() }, 'Cancel'),
        h('button', { type: 'button', class: 'btn primary', onclick: go }, icon('bridge'), 'Cover my screen'))));
    setTimeout(() => text.focus(), 60);
  }

  /** The cover itself: the message, large, until "I'm back". */
  function coverWithBridge({ text, taskId = '', title = '', at = null }) {
    const s = { on: true, text, taskId, title, at: at || new Date().toISOString() };
    writeLocal(BRIDGE_SCREEN, s);
    const since = h('div', { class: 'bs-since' });
    const tick = () => {
      const left = new Date(s.at), mins = Math.round((Date.now() - left) / 60000);
      const ago = mins < 1 ? 'just now' : mins < 60 ? `${mins} min ago` : mins < 60 * 24 ? `${Math.floor(mins / 60)} h ${mins % 60} min ago` : `${Math.floor(mins / 1440)} days ago`;
      since.textContent = `Left ${left.toDateString() === new Date().toDateString() ? 'at' : `on ${fmtDay(left)},`} ${fmtTime(left)} · ${ago}`;
    };
    tick();
    const task = () => (s.taskId ? tasks.find((x) => x.id === s.taskId) : null);
    const back = (then) => {
      writeLocal(BRIDGE_SCREEN, { ...s, on: false });
      closeBridgeLayer();
      then?.();
    };
    showBridgeLayer(h('div', { class: 'bs-card bs-cover' },
      h('div', { class: 'bs-kicker' }, icon('bridge'), 'Where you left off'),
      s.title && h('div', { class: 'bs-title' }, s.title),
      h('div', { class: 'bs-message' }, s.text),
      since,
      h('div', { class: 'bs-actions' },
        h('button', { type: 'button', class: 'btn', title: 'Change the message', onclick: () => { writeLocal(BRIDGE_SCREEN, { ...s, on: false }); openBridgeScreen(); } }, icon('pencil'), 'Edit'),
        h('div', { class: 'grow' }),
        s.taskId && h('button', { type: 'button', class: 'btn', title: 'Back, and straight into a Hyperfocus session on it',
          onclick: () => back(() => { const t = task(); if (t) openFocusSetup(focusEntry(t)); else toast('That task is not in your open tasks any more.'); }) }, icon('target'), 'Hyperfocus on it'),
        h('button', { type: 'button', class: 'btn primary bs-back', onclick: () => back() }, icon('check'), 'I\u2019m back'))), { text: s.text, title: s.title, since: since.textContent });
    bridgeScreen.back = () => back();
    bridgeScreen.timer = setInterval(tick, 30000);
  }

  /** Puts the layer over everything (the PC's window full screen for the cover). */
  function showBridgeLayer(card, cover = false) {
    closeBridgeLayer(!!cover);
    closePopover();
    bridgeScreen.el = h('div', { class: `bridge-screen${cover ? ' covering' : ''}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Hemingway bridge' }, card);
    document.body.append(bridgeScreen.el);
    if (cover) {
      // The message goes along, for the PC's other screens (main.js coverOthers).
      if (onyx.coverScreen) onyx.coverScreen(true, typeof cover === 'object' ? cover : null).catch(() => {});
      else { try { document.documentElement.requestFullscreen?.().catch(() => {}); } catch { /* the layer still covers the app */ } }
    }
  }

  function closeBridgeLayer(keepFull = false) {
    bridgeScreen.back = null;
    clearInterval(bridgeScreen.timer);
    bridgeScreen.timer = null;
    const was = bridgeScreen.el?.classList.contains('covering');
    bridgeScreen.el?.remove();
    bridgeScreen.el = null;
    if (was && !keepFull) {
      if (onyx.coverScreen) onyx.coverScreen(false).catch(() => {});
      else if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    }
  }

  /** Up when Onyx last closed: up again now. */
  function restoreBridgeScreen() {
    const s = readLocal(BRIDGE_SCREEN, null);
    if (s?.on && s.text) coverWithBridge(s);
  }

  /** Moves a task to another day, keeping its time of day. */
  function moveToDay(t, day) {
    return onyx.moveTask(t.id, t.time ? { start: at(day, t.time).toISOString() } : { date: day });
  }

  const dayWord = (days) => (days === 0 ? 'today' : days === 1 ? 'tomorrow' : fmtDay(addDays(new Date(), days)));

  /** One tap to carry a task from an earlier day to today or tomorrow (the date chip picks any other day). */
  function carryChips(t) {
    if (!t.date || t.date >= ymd(new Date()) || t.mirror || !t.provider) return null;
    const go = (days) => async (e) => {
      e.stopPropagation();
      try {
        await moveToDay(t, ymd(addDays(new Date(), days)));
        toast(`"${t.label}" moved to ${dayWord(days)}`);
        await loadTasks(true);
        refetch(true);
      } catch (err) {
        fail(err);
      }
    };
    return [
      h('button', { class: 'carry-chip', title: 'Move it to today', onclick: go(0) }, 'Today'),
      h('button', { class: 'carry-chip', title: 'Move it to tomorrow', onclick: go(1) }, 'Tomorrow'),
    ];
  }

  /** Carries every task from earlier days to today or tomorrow in one go. */
  async function carryOver(list, days) {
    const day = ymd(addDays(new Date(), days));
    // Copies of a repeat set up in Google Tasks are left alone: the next copy is already coming.
    const movable = list.filter((t) => !t.mirror && t.provider && !(t.series && !t.series.managed));
    const skipped = list.length - movable.length;
    let moved = 0;
    const failed = [];
    for (const t of movable) {
      try { await moveToDay(t, day); moved++; } catch (err) { failed.push(err.message); }
    }
    const note = skipped ? ` (${skipped} repeating ${skipped === 1 ? 'copy' : 'copies'} left as they are)` : '';
    if (!movable.length) {
      toast('These are copies of a task that repeats in Google Tasks, so the next one comes by itself. Use "Let it go" on the old ones.');
      return;
    }
    if (failed.length) toast(`Moved ${moved}, but ${failed.length} could not be moved: ${failed[0]}`, 'warn');
    else toast(`${moved} ${moved === 1 ? 'task' : 'tasks'} moved to ${dayWord(days)}. A fresh start.${note}`);
    await loadTasks(true);
    refetch(true);
  }

  /**
   * The small date chip at the end of a task's line: tap it, pick a day, and the task
   * moves there (as dragging it in the calendar does; a time it has stays the same).
   */
  function dateBubble(t) {
    if (t.mirror || !t.provider) return null;
    const today = ymd(new Date());
    const label = !t.date ? 'Date' : t.date === today ? 'Today' : t.date === ymd(addDays(new Date(), 1)) ? 'Tomorrow'
      : fromYmd(t.date).toLocaleDateString([], { month: 'short', day: 'numeric' });
    const input = h('input', { type: 'date', value: t.date || '', tabindex: -1, 'aria-hidden': 'true' });
    input.addEventListener('click', (e) => e.stopPropagation());
    input.addEventListener('change', async () => {
      const day = input.value;
      if (day === (t.date || '')) return;
      try {
        if (day) await onyx.moveTask(t.id, t.time ? { start: at(day, t.time).toISOString() } : { date: day });
        else if (t.dateInName) throw new Error('This task has its date written in its name. Pick another day instead.');
        else await onyx.updateTask(t.id, { due: null });
        toast(day ? `"${t.label}" moved to ${fmtDay(fromYmd(day))}` : `"${t.label}" has no date now`);
        await loadTasks(true);
        refetch(true);
      } catch (err) {
        input.value = t.date || '';
        fail(err);
      }
    });
    const open = (e) => {
      e.stopPropagation();
      try { input.showPicker(); } catch { input.focus(); input.click(); }
    };
    return h('button', {
      class: `date-bubble${t.date && t.date < today ? ' earlier' : ''}${t.date ? '' : ' none'}`,
      title: t.date ? `Due ${fmtDay(fromYmd(t.date))}. Click to pick another day` : 'Pick a day for it',
      onclick: open,
    }, icon('calendar'), label, input);
  }

  // A task marked done is archived: it stays in Google Tasks / To Do as completed, the
  // Archived tab reads it back by the day it was done, and Undo marks it not done again.
  // ---- undo and redo: changes made on the calendar can be taken back and done again. After
  // each one a bar pops up along the bottom with what happened and ↶ / ↷ (Ctrl+Z, Ctrl+Y).
  const history = { past: [], future: [], busy: false, bar: null, timer: 0 };

  /** Records a change: `undo` and `redo` are what take it back and do it again. */
  function recordAction(label, undo, redo) {
    history.past.push({ label, undo, redo });
    if (history.past.length > 60) history.past.shift();
    history.future = [];
    syncUndo();
    showUndoBar(label);
  }

  async function stepHistory(back) {
    if (history.busy) return;
    const from = back ? history.past : history.future;
    const a = from.pop();
    if (!a) return;
    history.busy = true;
    syncUndo();
    try {
      await (back ? a.undo() : a.redo());
      (back ? history.future : history.past).push(a);
      showUndoBar(`${back ? 'Undone' : 'Redone'}: ${a.label}`);
    } catch (err) {
      fail(err);
    }
    history.busy = false;
    syncUndo();
    await loadTasks(true);
    if (taskTab === 'archived') loadArchive();
    refetch(true);
  }

  function syncUndo() {
    const last = history.past.at(-1);
    $('#undo-btn').disabled = !last || history.busy;
    $('#undo-btn').title = last ? `Undo: ${last.label} (Ctrl+Z)` : 'Nothing to undo';
    if (history.bar) {
      history.bar.querySelector('.ub-undo').disabled = !history.past.length || history.busy;
      history.bar.querySelector('.ub-redo').disabled = !history.future.length || history.busy;
    }
  }

  /** The bar along the bottom: what just happened, ↶ undo, ↷ redo. It goes after a few seconds. */
  function showUndoBar(label) {
    if (!history.bar) {
      history.bar = h('div', { class: 'undo-bar', role: 'status', 'aria-live': 'polite' },
        h('span', { class: 'ub-label' }),
        h('button', { class: 'ub-undo', title: 'Undo (Ctrl+Z)', 'aria-label': 'Undo', onclick: () => stepHistory(true) }, icon('undo')),
        h('button', { class: 'ub-redo', title: 'Redo (Ctrl+Y)', 'aria-label': 'Redo', onclick: () => stepHistory(false) }, icon('undo')),
        h('button', { class: 'ub-close', title: 'Close', 'aria-label': 'Close', onclick: () => hideUndoBar() }, icon('x')));
      history.bar.addEventListener('mouseenter', () => clearTimeout(history.timer));
      history.bar.addEventListener('mouseleave', () => { history.timer = setTimeout(hideUndoBar, 4000); });
      document.body.append(history.bar);
    }
    history.bar.querySelector('.ub-label').textContent = label;
    history.bar.classList.add('show');
    syncUndo();
    clearTimeout(history.timer);
    history.timer = setTimeout(hideUndoBar, 8000);
  }
  function hideUndoBar() { history.bar?.classList.remove('show'); }

  // ---- ticking off: a pop, a check, a small burst and a soft click

  const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  function checkMark() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 12 12');
    svg.setAttribute('class', 'check');
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    line.setAttribute('d', 'M2.6 6.3 5 8.6 9.5 3.6');
    svg.append(line);
    return svg;
  }

  /**
   * The sound of ticking something off (settings.doneSound): "soft", a short warm pop that lifts a little; "click",
   * a tiny tap, like a switch; or "off". Quiet and over in a fifth of a second. The phone also gives a tiny buzz.
   */
  const DONE_SOUNDS = [['soft', 'Soft'], ['click', 'Click'], ['off', 'Off']];
  function doneSound(kind = S.settings?.doneSound || 'soft') {
    try {
      if (kind !== 'off') {
        const ctx = chime.ctx || (chime.ctx = new AudioContext());
        ctx.resume?.();
        const t0 = ctx.currentTime + 0.005;
        // Everything through a gentle low-pass, so nothing in it is sharp or bright.
        const out = ctx.createBiquadFilter();
        out.type = 'lowpass';
        out.frequency.value = kind === 'click' ? 2200 : 2600;
        out.Q.value = 0.5;
        out.connect(ctx.destination);
        const tone = (f0, f1, at, len, vol) => {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(f0, t0 + at);
          o.frequency.exponentialRampToValueAtTime(f1, t0 + at + Math.min(0.05, len * 0.4));
          g.gain.setValueAtTime(0.0001, t0 + at);
          g.gain.exponentialRampToValueAtTime(vol, t0 + at + 0.006);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + len);
          o.connect(g).connect(out);
          o.start(t0 + at);
          o.stop(t0 + at + len + 0.02);
        };
        if (kind === 'click') {
          tone(1500, 900, 0, 0.035, 0.07);   // the tap
          tone(420, 380, 0, 0.05, 0.05);     // a little body under it
        } else {
          tone(660, 880, 0, 0.17, 0.085);    // the pop, lifting a fourth
          tone(330, 440, 0, 0.12, 0.05);     // warmth an octave down
          tone(1320, 1760, 0.004, 0.06, 0.012); // a breath of shine
        }
      }
    } catch { /* no sound: the circle still fills */ }
    try { navigator.vibrate?.(kind === 'off' ? 10 : 14); } catch { /* no buzz on this device */ }
  }

  /** A ring and sparks from a point on the screen, in the entry's colour. */
  function burstAt(el, color) {
    if (reducedMotion()) return;
    const r = el.getBoundingClientRect();
    const burst = h('div', { class: 'done-burst', css: { left: `${r.left + r.width / 2}px`, top: `${r.top + r.height / 2}px`, '--c': color || 'var(--accent)' } },
      h('span', { class: 'ring' }),
      ...Array.from({ length: 8 }, (_, i) => h('i', { css: { '--a': `${i * 45 + 22}deg`, '--d': `${16 + (i % 2) * 7}px` } })));
    document.body.append(burst);
    setTimeout(() => burst.remove(), 800);
  }

  function celebrate(entry, dot, color) {
    entry.classList.add('is-done', 'done-anim');
    dot.replaceChildren(checkMark());
    burstAt(dot, color);
    doneSound();
  }

  /** Marks a task done. `hold`: keep it in view this long first, so its animation can play. Returns true when done. */
  async function completeTask(t, row, hold = 0) {
    const t0 = Date.now();
    row?.classList.add('done');
    if (row) { doneSound(); burstAt(row.querySelector('.tick') || row, t.color); }
    try {
      const res = await onyx.updateTask(t.id, { done: true });
      const wait = hold - (Date.now() - t0);
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));
      const next = res?.next?.date ? ` · next one ${fmtDay(fromYmd(res.next.date))}` : '';
      recordAction(`Done: "${t.label}"${next}`, () => onyx.updateTask(t.id, { done: false }), () => onyx.updateTask(t.id, { done: true }));
      await loadTasks();
      refetch();
      return true;
    } catch (err) {
      row?.classList.remove('done');
      fail(err);
      return false;
    }
  }

  /** Ticks a calendar entry or time block off, as a task is (kept in Onyx: calendars have no "done"). */
  async function completeEvent(src, hold = 0) {
    const t0 = Date.now();
    try {
      await onyx.setEventDone(src.id, true);
      const wait = hold - (Date.now() - t0);
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));
      recordAction(`Done: "${src.title}"`, () => onyx.setEventDone(src.id, false), () => onyx.setEventDone(src.id, true));
      refetch();
      return true;
    } catch (err) {
      fail(err);
      return false;
    }
  }

  async function restoreEvent(src) {
    try {
      await onyx.setEventDone(src.id, false);
      recordAction(`Restored "${src.title}"`, () => onyx.setEventDone(src.id, true), () => onyx.setEventDone(src.id, false));
      refetch();
    } catch (err) {
      fail(err);
    }
  }

  async function restoreTask(id, label) {
    try {
      await onyx.updateTask(id, { done: false });
      recordAction(`Restored "${label}"`, () => onyx.updateTask(id, { done: true }), () => onyx.updateTask(id, { done: false }));
      await loadTasks();
      if (taskTab === 'archived') loadArchive();
      refetch();
    } catch (err) {
      fail(err);
    }
  }

  const undoLast = () => stepHistory(true);

  // ------------------------------------------------------------ archived tasks

  let taskTab = 'open';
  let archive = { day: '', tasks: [] };
  let archiveSeq = 0;

  function setTaskTab(tab) {
    taskTab = tab;
    for (const b of $('#task-tabs').children) b.classList.toggle('on', b.dataset.tab === tab);
    $('#task-add').hidden = tab !== 'open';
    $('#task-magic').hidden = tab !== 'open';
    $('#archive-bar').hidden = tab !== 'archived';
    if (tab === 'archived') {
      if (!$('#archive-date').value) $('#archive-date').value = ymd(new Date());
      loadArchive();
    } else {
      renderTasks();
    }
  }

  async function loadArchive() {
    const day = $('#archive-date').value || ymd(new Date());
    const mine = ++archiveSeq;
    if (archive.day !== day) {
      archive = { day, tasks: [] };
      $('#task-count').textContent = '';
      $('#task-items').replaceChildren(h('div', { class: 'empty' }, 'Loading…'));
    }
    try {
      const res = await onyx.archivedTasks(day, day);
      if (mine !== archiveSeq) return;
      archive = { day, tasks: res.tasks };
      showProblems(res.errors);
    } catch (err) {
      if (mine !== archiveSeq) return;
      fail(err);
    }
    if (taskTab === 'archived') renderArchive();
  }

  function shiftArchive(days) {
    const cur = $('#archive-date').value || ymd(new Date());
    $('#archive-date').value = ymd(addDays(fromYmd(cur), days));
    loadArchive();
  }

  function archivedRow(t) {
    const due = t.start ? `${fmtDay(new Date(t.start))}, ${fmtTime(new Date(t.start))}` : t.date ? fmtDay(fromYmd(t.date)) : '';
    const forget = async () => {
      if (!confirm(`Delete "${t.label}" for good? It is removed from ${PROVIDER[t.provider] || 'its'} tasks too, and cannot be brought back.`)) return;
      try {
        await onyx.deleteTask(t.id);
        toast(`Deleted "${t.label}"`);
        loadArchive();
      } catch (err) {
        fail(err);
      }
    };
    return h('div', { class: 'task archived', css: { '--c': t.color } },
      h('button', { class: 'tick', title: 'Restore: mark it not done', onclick: () => restoreTask(t.id, t.label) }, icon('check')),
      h('div', { class: 'task-body', title: 'Click the tick to restore it' },
        h('div', { class: 'task-name' }, t.label),
        h('div', { class: 'task-meta' },
          t.completed && h('span', null, `Done ${fmtTime(new Date(t.completed))}`),
          due && h('span', null, `was due ${due}`), h('span', null, t.listName),
          (t.tags || []).map((tag) => h('span', { class: 'mini-tag', css: { '--t': tagColor(tag) } }, `#${tag}`))),
        notePreview(notesOf(t))),
      h('button', { class: 'row-del', title: 'Delete forever', onclick: forget }, icon('trash')));
  }

  function renderArchive() {
    const box = $('#task-items');
    const shown = archive.tasks.filter((t) => !t.mirror && visible(t.listId) && matchesFilter(t.tags));
    $('#task-count').textContent = shown.length || '';
    const day = archive.day;
    const label = day === ymd(new Date()) ? 'today' : day === ymd(addDays(new Date(), -1)) ? 'yesterday' : `on ${fmtDay(fromYmd(day))}`;
    if (!shown.length) {
      box.replaceChildren(h('div', { class: 'empty' }, tagFilter.size
        ? `No tasks with the selected tags were completed ${label}.`
        : `Nothing was completed ${label}. Tasks you tick off land here, sorted by the day you did them.`));
      return;
    }
    box.replaceChildren(h('div', { class: 'task-section static' }, `Completed ${label}`), ...shown.map(archivedRow));
  }

  for (const b of $('#task-tabs').children) b.addEventListener('click', () => setTaskTab(b.dataset.tab));
  $('#archive-date').addEventListener('change', () => loadArchive());
  $('#archive-prev').addEventListener('click', () => shiftArchive(-1));
  $('#archive-next').addEventListener('click', () => shiftArchive(1));
  $('#archive-today').addEventListener('click', () => { $('#archive-date').value = ymd(new Date()); loadArchive(); });

  function renderTasks() {
    const lists = S.calendars.filter((c) => c.kind === 'tasklist');
    const pick = $('#task-list');
    const chosen = pick.value;
    pick.replaceChildren(...lists.map((c) => h('option', { value: c.id }, c.name)));
    if (lists.some((c) => c.id === chosen)) pick.value = chosen;
    pick.hidden = lists.length < 2;
    for (const el of $('#task-add').querySelectorAll('input, button, select')) el.disabled = !lists.length;
    $('#task-tabs').hidden = !lists.length;
    if (taskTab === 'archived' && lists.length) return renderArchive();

    const box = $('#task-items');
    // The Inbox comes first, whatever the filters (it is what is waiting); its tasks are not in the groups below too.
    const inbox = inboxOpen();
    const inInbox = new Set(inbox.map((t) => t.id));
    const shown = tasks.filter((t) => !t.mirror && !t.done && visible(t.listId) && matchesFilter(t.tags) && !inInbox.has(t.id));
    $('#task-count').textContent = (shown.length + inbox.length) || '';
    if (!lists.length) {
      box.replaceChildren(h('div', { class: 'empty' }, 'Connect Google or Outlook to see your tasks here.',
        h('div', { css: { 'margin-top': '12px' } }, h('button', { class: 'btn', onclick: () => openSettings('calendars') }, 'Connect an account'))));
      return;
    }
    if (!shown.length && !inbox.length) {
      box.replaceChildren(h('div', { class: 'empty' }, tagFilter.size
        ? 'No open tasks with the selected tags.'
        : 'Nothing to do. Add a task above; put a time in its name and the Pi will phone you about it.'));
      return;
    }
    const today = ymd(new Date());
    const sortKey = (t) => t.start || (t.date ? `${t.date}T99` : '9999');
    // Tasks from earlier days are not "overdue": they are carried over. The last two weeks wait
    // in the Rollover tray (folded up) with one-tap ways on; older ones rest in Someday, on
    // the globe's outer orbit, so the day's list stays clean.
    const earlier = shown.filter((t) => t.date && t.date < today && t.date >= somedayLine());
    const someday = shown.filter((t) => t.date && t.date < somedayLine());
    const groups = [
      ['Today', shown.filter((t) => t.date === today)],
      ['Upcoming', shown.filter((t) => t.date && t.date > today)],
      ['No date', shown.filter((t) => !t.date && !t.backburner)],
    ];
    // Each group folds away under its header (remembered on this device); its tasks are cards.
    const shut = shutTaskGroups();
    const group = ([name, items, cls]) => {
      const key = cls || name.toLowerCase().replace(/\s+/g, '-');
      const closed = shut.has(key);
      const toggle = () => {
        if (closed) shut.delete(key); else shut.add(key);
        try { localStorage.setItem('onyx.task-groups-shut', JSON.stringify([...shut])); } catch { /* this visit only */ }
        renderTasks();
      };
      const head = h('div', {
        class: `task-section${cls ? ` ${cls}` : ''}${closed ? ' shut' : ''}`, role: 'button', tabindex: '0', 'aria-expanded': String(!closed),
        title: cls === 'earlier' ? 'Plans change. Carry these to a new day whenever you are ready.' : closed ? `Show ${name.toLowerCase()}` : `Fold ${name.toLowerCase()} away`,
        onclick: (e) => { if (!e.target.closest('.carry')) toggle(); },
        onkeydown: (e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('.carry')) { e.preventDefault(); toggle(); } },
      },
        h('span', null, name), h('span', { class: 'sec-count' }, items.length), h('span', { class: 'grow' }),
        cls === 'earlier' && h('span', { class: 'carry-set' },
          h('button', { class: 'carry', title: 'Move all of these to today', onclick: () => carryOver(earlier, 0) }, '→ Today'),
          h('button', { class: 'carry', title: 'Move all of these to tomorrow', onclick: () => carryOver(earlier, 1) }, '→ Tomorrow')));
      const drop = name === 'Today' ? 'today' : name === 'No date' ? 'nodate' : null;
      return h('section', { class: 'task-group', ...(drop ? { 'data-drop': drop } : {}) }, head,
        !closed && h('div', { class: 'task-cards' }, items.sort((a, b) => sortKey(a).localeCompare(sortKey(b))).map(taskRow)));
    };
    box.replaceChildren(...[inboxGroup(inbox), rolloverTray(earlier, someday), ...groups.filter(([, items]) => items.length).map(group),
      burnerBar(shown.filter((t) => !t.date && t.backburner))].filter(Boolean));
  }

  // ---- the Backburner: tasks kept for later, with no date, folded up at the foot of the list
  const burnerOpen = () => { try { return localStorage.getItem('onyx.burner-open') === '1'; } catch { return false; } };

  function burnerBar(items) {
    if (!items.length && MOBILE) return null;
    const open = burnerOpen() && items.length > 0;
    const toggle = () => {
      try { localStorage.setItem('onyx.burner-open', open ? '0' : '1'); } catch { /* this visit only */ }
      renderTasks();
    };
    return h('section', { class: `burner${open ? ' open' : ''}${items.length ? '' : ' empty'}`, 'data-drop': 'burner' },
      h('div', {
        class: 'burner-head', role: 'button', tabindex: '0', 'aria-expanded': String(open),
        title: open ? 'Fold the backburner away' : 'Tasks kept for later: open to schedule one',
        onclick: toggle,
        onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } },
      }, icon('stove'), h('span', null, 'Backburner'), h('span', { class: 'sec-count' }, items.length), h('span', { class: 'grow' }),
        items.length ? h('span', { class: 'burner-chev' }, open ? '▾' : '▸') : h('small', { class: 'burner-drop' }, 'Drag a task here to keep it for later')),
      open && h('div', { class: 'task-cards' }, items.sort((a, b) => a.label.localeCompare(b.label)).map(taskRow)),
      open && h('div', { class: 'burner-hint' }, 'Pick a day on one to schedule it; it leaves the backburner.'));
  }

  // ---- the Rollover tray: tasks carried over from earlier days, folded up at the top
  const ROLLOVER_DAYS = 14;
  const somedayLine = () => ymd(addDays(new Date(), -ROLLOVER_DAYS));
  const rolloverOpen = () => { try { return localStorage.getItem('onyx.rollover-open') === '1'; } catch { return false; } };

  function rolloverTray(items, someday) {
    if (!items.length && !someday.length) return null;
    const open = rolloverOpen();
    const toggle = () => {
      try { localStorage.setItem('onyx.rollover-open', open ? '0' : '1'); } catch { /* this visit only */ }
      renderTasks();
    };
    const head = h('div', {
      class: `rollover-head${open ? '' : ' shut'}`, role: 'button', tabindex: '0', 'aria-expanded': String(open),
      title: 'Plans change. These are carried over from earlier days: schedule them, move them later, or let them go.',
      onclick: (e) => { if (!e.target.closest('.carry')) toggle(); },
      onkeydown: (e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('.carry')) { e.preventDefault(); toggle(); } },
    },
      icon('archive'), h('span', null, 'Carried over'), h('span', { class: 'sec-count' }, items.length), h('span', { class: 'grow' }),
      items.length > 1 && h('button', { class: 'carry', title: 'Schedule all of these for today', onclick: () => carryOver(items, 0) }, 'All to today'));
    return h('section', { class: 'rollover' }, head,
      open && h('div', { class: 'rollover-items' }, items.sort((a, b) => b.date.localeCompare(a.date)).map(rolloverRow)),
      open && someday.length > 0 && h('button', {
        class: 'rollover-someday', title: 'Untouched for two weeks: they rest in Someday, on the outer orbit of the globe',
        onclick: () => { if (!graph.on) $('#globe-toggle').click(); },
      }, `${someday.length} older ${someday.length === 1 ? 'one rests' : 'ones rest'} in Someday, on the globe`));
  }

  function rolloverRow(t) {
    const go = (fn, done, undo = () => moveToDay(t, t.date)) => async (e) => {
      e.stopPropagation();
      try {
        await fn();
        toast(done, '', { label: 'Undo', run: async () => { await undo().catch((err) => fail(err)); await loadTasks(true); refetch(true); } });
        await loadTasks(true);
        refetch(true);
      } catch (err) {
        fail(err);
      }
    };
    // Move to later: the date picker, as on the date chip.
    const later = h('input', { type: 'date', class: 'rollover-date', min: ymd(addDays(new Date(), 1)), tabindex: -1, 'aria-hidden': 'true' });
    later.addEventListener('click', (e) => e.stopPropagation());
    later.addEventListener('change', () => later.value && go(() => moveToDay(t, later.value), `"${t.label}" moved to ${fmtDay(fromYmd(later.value))}`)(new Event('x')));
    const series = t.series && !t.series.managed;
    return h('div', { class: 'rollover-item', css: { '--c': t.color } },
      h('div', { class: 'ri-body', onclick: (e) => openTask(t, e.currentTarget.getBoundingClientRect()) },
        h('div', { class: 'ri-name' }, t.label),
        h('div', { class: 'ri-from' }, `from ${fmtDay(fromYmd(t.date))}`, ...(t.tags || []).map((tag) => h('span', { class: 'mini-tag', css: { '--t': tagColor(tag) } }, ` #${tag}`)))),
      h('div', { class: 'ri-actions' },
        h('button', { class: 'ri-btn', title: 'Put it on today', onclick: go(() => moveToDay(t, ymd(new Date())), `"${t.label}" is on today`) }, 'Schedule today'),
        h('button', { class: 'ri-btn', title: 'Pick a later day', onclick: (e) => { e.stopPropagation(); try { later.showPicker(); } catch { later.focus(); later.click(); } } }, 'Move to later', later),
        h('button', {
          class: 'ri-btn soft', title: series ? 'A copy of a repeat: the next one comes by itself, so this one is ticked off' : 'Take the date off: it rests in Someday until you want it',
          onclick: series
            ? go(() => onyx.updateTask(t.id, { done: true }), `Let go of "${t.label}"`, () => onyx.updateTask(t.id, { done: false }))
            : go(() => onyx.updateTask(t.id, t.dateInName ? { title: t.label, due: null } : { due: null }), `Let go: "${t.label}" rests in Someday`),
        }, 'Let it go')));
  }

  /** Which task groups are folded away (From earlier, Today, Upcoming, No date). */
  function shutTaskGroups() {
    try { return new Set(JSON.parse(localStorage.getItem('onyx.task-groups-shut') || '[]')); } catch { return new Set(); }
  }

  /** A task to the backburner: its date (and a time written in its name) comes off, and it waits at the foot of the list. */
  async function taskToBackburner(t) {
    const dated = !!(t.date || t.time);
    const before = { title: t.title, due: t.date || null };
    const patch = t.dateInName || t.time ? { title: t.label, due: null } : { due: null };
    if (dated) await onyx.updateTask(t.id, patch);
    await onyx.setBackburner(t.id, true);
    recordAction(`"${t.label || t.title}" on the backburner`,
      async () => { await onyx.setBackburner(t.id, false); if (dated) await onyx.updateTask(t.id, before); },
      async () => { if (dated) await onyx.updateTask(t.id, patch); await onyx.setBackburner(t.id, true); });
  }
  async function offBackburner(t) {
    await onyx.setBackburner(t.id, false);
    recordAction(`"${t.label || t.title}" off the backburner`, () => onyx.setBackburner(t.id, true), () => onyx.setBackburner(t.id, false));
  }

  function openTask(t, anchor) {
    const name = limitName(h('input', { type: 'text', class: 'pop-title', value: t.title, spellcheck: false }));
    const tags = tagField(t.tags);
    const st = t.call && !t.call.past
      ? (t.call.quiet ? { text: `No call: ${fmtTime(new Date(t.call.at))} is inside quiet hours.`, tone: 'warn' } : { text: `The Pi phones you at ${fmtTime(new Date(t.call.at))}.`, tone: 'ok' })
      : { text: t.time ? 'No call for this one.' : 'Put a time in the name (like 3pm or 1500) and the Pi will phone you.', tone: '' };
    const run = async (fn) => {
      try {
        await fn();
        closePopover();
        await loadTasks();
        refetch();
      } catch (err) {
        fail(err);
      }
    };
    // The due date: changing it here does what dragging the task in the calendar does.
    const date = !t.mirror && h('input', { type: 'date', value: t.date || '', title: 'Due date' });
    // Its time (kept in the name, which the Pi reads): empty for an all-day task.
    const when = !t.mirror && h('input', { type: 'time', value: t.time || '', step: 300, title: 'Time (leave empty for all day)' });
    // Notes are the task's own notes in Google Tasks / To Do, so they show there too.
    const notes = notesField(t.notes);
    // Repeating: Onyx adds the next one (with the next date) when this one is done.
    const weekday = t.date ? fromYmd(t.date).toLocaleDateString([], { weekday: 'long' }) : '';
    const dayNum = t.date ? fromYmd(t.date).getDate() : '';
    const repeatLabel = (rule) => ({
      weekly: weekday ? `Every week on ${weekday}` : REPEAT.weekly,
      biweekly: weekday ? `Every 2 weeks on ${weekday}` : REPEAT.biweekly,
      monthly: dayNum ? `Every month on the ${ordinal(dayNum)}` : REPEAT.monthly,
    }[rule] || REPEAT[rule]);
    // A task that repeats in Google Tasks is edited as a series (openSeries), not given a second repeat here.
    const repeatPick = !t.mirror && t.provider && !(t.series && !t.series.managed) && h('select', { title: 'Repeat' },
      h('option', { value: '' }, 'Does not repeat'),
      Object.keys(REPEAT).map((rule) => h('option', { value: rule }, repeatLabel(rule))));
    if (repeatPick) repeatPick.value = t.repeat || '';
    // Pomodoro: a start time and a length (Google Tasks have neither), split into chunks.
    const pomoTime = h('input', { type: 'time', value: t.time || '', step: 300, title: 'When it starts (written into the name, which the Pi reads)' });
    const pomo = !t.mirror && t.provider && pomodoroField(t.pomodoro, { length: true, extra: [h('span', null, 'At'), pomoTime] });
    // Its block's checklist and links, as a calendar block has them (kept in Onyx, by the task). Magic add goal fills them in too.
    const blockish = !t.mirror && t.provider;
    const tasksField = blockish && blockTaskField(t.taskList || [], {
      onTick: (taskId, done) => onyx.tickBlockTask(t.id, taskId, done).then(() => refetch()).catch((err) => fail(err)),
    });
    const linksField = blockish && blockLinkField(t.links || []);
    const bridge = !t.mirror && t.provider && bridgeField(t, () => ({
      title: name.value.trim() || t.label || t.title, notes: cleanNote(notes.value), steps: tasksField ? tasksField.get().items : t.taskList || [],
    }));
    const save = () => run(async () => {
      if (bridge && bridge.changed()) await onyx.setBridge(t.id, bridge.value(), bridge.by());
      if (tasksField) {
        const list = tasksField.get(), had = t.taskList || [];
        const shape = (items) => items.map((x) => `${x.id}\t${x.text}`).join('\n');
        if (shape(list.items) !== shape(had)) await onyx.setBlockTasks(t.id, list.items);
        for (const x of list.items) if (x.done && !had.some((y) => y.id === x.id)) await onyx.tickBlockTask(t.id, x.id, true);
      }
      if (linksField) {
        const links = linksField.get(), hadLinks = t.links || [];
        if (links.map((l) => `${l.url}\t${l.title}`).join('\n') !== hadLinks.map((l) => `${l.url}\t${l.title}`).join('\n')) await onyx.setBlockLinks(t.id, links);
      }
      const patch = {};
      if (name.value.trim() && name.value.trim() !== t.title) patch.title = name.value.trim();
      if (cleanNote(notes.value) !== cleanNote(t.notes)) patch.notes = cleanNote(notes.value);
      const picked = tags.get();
      if (!sameTags(picked, t.tags)) patch.tags = picked;
      if (Object.keys(patch).length) await onyx.updateTask(t.id, patch);
      if (patch.tags) reloadTags();
      const newTime = when ? when.value : t.time;
      if (date && date.value && (date.value !== (t.date || '') || (newTime || '') !== (t.time || ''))) {
        await onyx.moveTask(t.id, newTime ? { start: at(date.value, newTime).toISOString() } : { date: date.value });
      } else if (date && !date.value && t.date && !t.dateInName) {
        await onyx.updateTask(t.id, { due: null });
      }
      if (repeatPick && repeatPick.value !== (t.repeat || '')) {
        await onyx.repeatTask(t.id, repeatPick.value || null);
        toast(repeatPick.value ? `${repeatLabel(repeatPick.value)}. When it is done, the next one is added.` : 'No longer repeats');
      }
      if (pomo) {
        const split = pomo.get();
        if (split) {
          const time = pomoTime.value || t.time;
          if (!time) throw new Error('Give it a start time, so the timer knows when to begin.');
          if (time !== t.time) {
            const day = (date && date.value) || t.date || ymd(new Date());
            await onyx.moveTask(t.id, { start: at(day, time).toISOString() });
          }
        }
        if (!samePomodoro(split, t.pomodoro)) await savePomodoro(t.id, split);
        refreshPomodoros();
      }
    });
    // Breakdown's steps, each a task of its own in the same list at its time and length; then this one goes. Undo puts it back.
    const taskToSteps = async (rows) => {
      const label = name.value.trim() || t.label || t.title;
      const original = cleanNote(notes.value), tagList = tags.get();
      const make = async () => {
        const made = [];
        for (const [i, r] of rows.entries()) {
          const task = await onyx.createTask({ title: r.title, notes: stepNotes(r, i, rows.length, label, original), listId: t.listId, due: ymd(r.start), tags: tagList });
          await onyx.resizeTask(task.id, { start: r.start.toISOString(), minutes: r.minutes });
          made.push(task);
        }
        return made;
      };
      let made = await make();
      await onyx.deleteTask(t.id);
      const copy = { title: t.title, notes: t.notes || '', listId: t.listId, ...(t.date ? { due: t.date } : {}), tags: t.tags || [] };
      let back = null;
      recordAction(`Broke "${label}" into ${rows.length} steps`, async () => {
        for (const m of made) await onyx.deleteTask(m.id).catch(() => {});
        back = await onyx.createTask(copy);
        if (t.minutes) await onyx.resizeTask(back.id, { minutes: t.minutes }).catch(() => {});
      }, async () => {
        made = await make();
        if (back) await onyx.deleteTask(back.id);
      });
      closePopover();
      await loadTasks(true);
      refetch();
      toast(`${rows.length} steps on the calendar in place of "${label}".`);
    };
    showPopover(anchor, [
      name,
      originRow(t),
      h('div', { class: 'pop-meta' }, [t.listName, t.start ? `${fmtDay(new Date(t.start))}, ${fmtTime(new Date(t.start))}` : t.date ? fmtDay(fromYmd(t.date)) : 'No date'].filter(Boolean).join('  ·  ')),
      t.goal && h('button', { class: 'row goal-link', css: { '--g': t.goal.color }, title: 'Open the goal', onclick: (e) => openGoalById(t.goal.id, e.currentTarget.getBoundingClientRect()) },
        icon('flag'), h('span', null, 'A step toward ', h('b', null, t.goal.title))),
      date && h('div', { class: 'row' }, icon('clock'), date, when, !t.time && h('small', { class: 'pop-meta' }, 'all day')),
      repeatPick && h('div', { class: 'row' }, icon('repeat'), repeatPick),
      t.series && !t.series.managed && h('button', { class: 'row goal-link series-link', css: { '--g': '#a9b4ff' }, title: 'Edit every copy of this repeating task', onclick: (e) => openSeries(t.series, e.currentTarget.getBoundingClientRect()) },
        icon('repeat'), h('span', null, h('b', null, seriesText(t.series)), ` · set in Google Tasks · ${t.series.count} open copies. Edit all`)),
      t.series && !t.series.managed && h('div', { class: 'row series-stop-row' },
        h('button', { class: 'btn danger', title: 'End this repeat: every open copy deleted, and the ones Google Tasks still adds', onclick: () => stopSeries(t.series) }, icon('x'), 'Stop all')),
      h('div', { class: 'row top' }, icon('note'), notes),
      bridge && bridge.el,
      tasksField && h('div', { class: 'row top btask-row' }, icon('tasks'), tasksField.el),
      linksField && h('div', { class: 'row top blink-row' }, icon('link'), linksField.el),
      h('div', { class: 'row' }, icon('tag'), tags.el),
      !t.mirror && breakdownField(t, notes, {
        name: () => name.value.trim() || t.label || t.title,
        // Its time: a time and a length make a block to fit into; otherwise the free time of its day (today with none).
        frame: () => {
          const d = (date && date.value) || t.date || '', tm = (when ? when.value : t.time) || '';
          const len = t.pomodoro?.minutes || t.minutes;
          if (d && tm && len) { const s = at(d, tm); return { start: s.toISOString(), end: new Date(s.getTime() + len * 60000).toISOString() }; }
          return { day: d || ymd(new Date()), ...(d && tm ? { from: tm } : {}) };
        },
        exclude: [t.id],
        extra: () => breakdownExtras({ checklist: tasksField ? tasksField.get().items : [], links: linksField ? linksField.get() : [] }),
        keeps: () => `Each step becomes a task at its time, in place of "${name.value.trim() || t.label || t.title}". Undo brings it back.`,
        replace: (rows) => taskToSteps(rows),
      }),
      pomo && h('div', { class: 'row top' }, icon('clock'), pomo.el),
      S.settings.pi.enabled && t.provider === 'google' && h('div', { class: 'row pi-row' }, icon('phone'),
        h('div', { class: 'txt' }, h('b', null, 'Phone reminder'), h('small', { class: st.tone }, st.text))),
      h('div', { class: 'pop-actions' },
        h('button', { class: 'btn complete', title: 'Mark it done: it moves to the Archived tab (Undo brings it back)', onclick: () => { closePopover(); completeTask(t); } }, icon('check'), 'Complete'),
        !t.mirror && h('button', { class: 'btn danger', title: 'Delete it from your tasks', onclick: () => run(async () => {
          await onyx.deleteTask(t.id);
          const copy = { title: t.title, notes: t.notes || '', listId: t.listId, ...(t.date ? { due: t.date } : {}), tags: t.tags || [] };
          let back = null;
          recordAction(`Deleted "${t.label || t.title}"`, async () => { back = await onyx.createTask(copy); }, () => onyx.deleteTask(back.id));
        }) }, icon('trash'), 'Delete'),
        !t.mirror && focusButton(t),
        // The backburner: no date, kept at the foot of the task list for later. Undo puts it back as it was.
        !t.mirror && !t.done && t.provider && h('button', {
          class: `btn burner-btn${t.backburner ? ' on' : ''}`,
          title: t.backburner ? 'Take it off the backburner: it goes back to the tasks with no date' : 'Send it to the backburner: its date comes off, and it waits at the foot of your tasks for later',
          onclick: () => run(() => (t.backburner ? offBackburner(t) : taskToBackburner(t))),
        }, icon('stove'), t.backburner ? 'Off the backburner' : 'Backburner'),
        h('div', { class: 'grow' }),
        h('button', { class: 'btn primary', onclick: save }, 'Save')),
    ]);
    name.addEventListener('keydown', (e) => { if (e.key === 'Enter') save(); });
    notes.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) save(); });
  }

  // ---- Breakdown (the hammer): a task split into steps, as finely as the hammers say

  const breakdownLevel = () => { try { return Math.min(5, Math.max(1, Number(localStorage.getItem('onyx.breakdown-level')) || 3)); } catch { return 3; } };

  /**
   * The Breakdown row in a task's or a block's window: 1-5 hammers, Break it down, then keep the steps as a checklist
   * or as tasks. With `ctx` (it has a time: see timedBreakdown), the steps come with lengths, laid out in the time it
   * has, and on a longer, realistic timeline too when that is clearly too little. One is picked, changed as wanted,
   * and put on the calendar in its place.
   */
  function breakdownField(t, notes, ctx = null) {
    if (ctx) return timedBreakdown(notes, ctx);
    let level = breakdownLevel();
    let steps = [];
    const hammers = h('div', { class: 'hammers', role: 'radiogroup', 'aria-label': 'How finely to break it down' });
    const drawHammers = () => hammers.replaceChildren(...[1, 2, 3, 4, 5].map((n) => h('button', {
      type: 'button', class: `hammer${n <= level ? ' on' : ''}`, role: 'radio', 'aria-checked': String(n === level),
      title: ['A few broad steps', 'Simple steps', 'Clear steps', 'Detailed steps', 'Tiny micro-steps'][n - 1],
      onclick: () => { level = n; try { localStorage.setItem('onyx.breakdown-level', String(n)); } catch { /* this visit */ } drawHammers(); },
    }, icon('hammer'))));
    drawHammers();
    const out = h('div', { class: 'breakdown-out', hidden: true });
    const go = h('button', { class: 'btn', onclick: async () => {
      go.disabled = true;
      go.replaceChildren(icon('hammer'), 'Breaking it down…');
      try {
        steps = await onyx.breakdown(t.label || t.title, { level, notes: cleanNote(notes.value) });
        drawSteps();
      } catch (err) {
        fail(err);
      } finally {
        go.disabled = false;
        go.replaceChildren(icon('hammer'), steps.length ? 'Again' : 'Break it down');
      }
    } }, icon('hammer'), 'Break it down');
    const drawSteps = () => {
      out.hidden = !steps.length;
      out.replaceChildren(
        h('ol', null, steps.map((s) => h('li', null, s))),
        h('div', { class: 'row' },
          h('button', { class: 'btn', title: 'Add them to the notes as a checklist (the 2-minute breakdown uses it too)', onclick: () => {
            const list = steps.map((s) => `- [ ] ${s}`).join('\n');
            notes.value = cleanNote(notes.value) ? `${cleanNote(notes.value)}\n\n${list}` : list;
            notes.dispatchEvent(new Event('input'));
            toast('Added to the notes. Save to keep them.');
          } }, 'Add to notes'),
          h('button', { class: 'btn', title: 'Make each step a task of its own, in the same list and on the same day', onclick: async () => {
            try {
              for (const s of steps) await onyx.createTask({ title: s, listId: t.listId, ...(t.date ? { due: t.date } : {}), tags: t.tags || [] });
              toast(`${steps.length} steps added as tasks`);
              await loadTasks(true);
              refetch(true);
            } catch (err) { fail(err); }
          } }, 'Make them tasks')));
    };
    return h('div', { class: 'row top breakdown-row' }, icon('hammer'),
      h('div', { class: 'txt' }, h('div', { class: 'breakdown-head' }, h('b', null, 'Breakdown'), hammers, go), out));
  }

  /** What else is written in a task or block, for Breakdown to take into account along with its notes. */
  function breakdownExtras({ calendarNotes = '', checklist = [], links = [], place = '' } = {}) {
    return [
      cleanNote(calendarNotes) && `Notes on the calendar:\n${cleanNote(calendarNotes)}`,
      checklist.length > 0 && `Checklist:\n${checklist.map((x) => `- [${x.done ? 'x' : ' '}] ${x.text}`).join('\n')}`,
      links.length > 0 && `Links:\n${links.map((l) => `- ${l.title ? `${l.title}: ` : ''}${l.url}`).join('\n')}`,
      place && `Where: ${place}`,
    ].filter(Boolean).join('\n\n');
  }

  /** A step's notes: what it needs, which step of what it is, and (on the first) everything the original said. */
  const stepNotes = (r, i, n, name, original) => [r.notes, `Step ${i + 1} of ${n} of "${name}"`,
    i === 0 && original ? `Notes from "${name}":\n${original}` : ''].filter(Boolean).join('\n\n');

  /**
   * Breakdown with times, for a task or block (breakdownField with ctx). ctx: { name(), frame() ({ start, end } or
   * { day, from? }), exclude (its own ids), extra() (what else is written in it), keeps() (what Put on calendar
   * does to it, in words), replace(steps) (puts [{ title, notes, start: Date, minutes }] in its place) }.
   */
  function timedBreakdown(notes, ctx) {
    let level = breakdownLevel();
    let plan = null, pick = 'fit', working = false;
    const hammers = h('div', { class: 'hammers', role: 'radiogroup', 'aria-label': 'How finely to break it down' });
    const drawHammers = () => hammers.replaceChildren(...[1, 2, 3, 4, 5].map((n) => h('button', {
      type: 'button', class: `hammer${n <= level ? ' on' : ''}`, role: 'radio', 'aria-checked': String(n === level),
      title: ['A few broad steps', 'Simple steps', 'Clear steps', 'Detailed steps', 'Tiny micro-steps'][n - 1],
      onclick: () => { level = n; try { localStorage.setItem('onyx.breakdown-level', String(n)); } catch { /* this visit */ } drawHammers(); },
    }, icon('hammer'))));
    drawHammers();
    const out = h('div', { class: 'breakdown-out bd-plan', hidden: true });
    const go = h('button', { class: 'btn', onclick: () => run() }, icon('hammer'), 'Break it down');

    const startOf = (r) => at(r.day, r.time).getTime();
    const endOf = (r) => startOf(r) + r.minutes * 60000;
    const current = () => plan.options.find((o) => o.key === pick) || plan.options[0];
    const total = (o) => o.rows.reduce((n, r) => n + r.minutes, 0);
    const lastEnd = (o) => (o.rows.length ? new Date(Math.max(...o.rows.map(endOf))) : null);
    const whenText = (d) => (sameDay(d, new Date(plan.frame.start)) ? fmtTime(d) : `${fmtDay(d)}, ${fmtTime(d)}`);

    const run = async () => {
      if (working) return;
      working = true;
      go.disabled = true;
      go.replaceChildren(icon('hammer'), 'Breaking it down…');
      const had = plan;
      out.hidden = false;
      out.replaceChildren(h('p', { class: 'pop-meta bd-wait' }, h('span', { class: 'spinner' }), 'Claude is reading everything in it and timing the steps…'));
      try {
        const all = [cleanNote(notes.value), ctx.extra()].filter(Boolean).join('\n\n');
        plan = await onyx.breakdownPlan({ title: ctx.name(), notes: all, level, frame: ctx.frame(), exclude: ctx.exclude });
        for (const o of plan.options) {
          o.rows = o.blocks.map((b) => { const s = new Date(b.start); return { title: b.title, notes: b.notes || '', day: ymd(s), time: hm(s), minutes: b.minutes }; });
        }
        pick = plan.options[0].key;
        paint();
      } catch (err) {
        plan = had;
        if (plan) paint(); else out.hidden = true;
        fail(err);
      } finally {
        working = false;
        go.disabled = false;
        go.replaceChildren(icon('hammer'), plan ? 'Again' : 'Break it down');
      }
    };

    // A step's new time or length moves the steps right after it on that day along with it.
    const change = (o, i, fn) => {
      const r = o.rows[i];
      const wasEnd = endOf(r);
      fn(r);
      const delta = endOf(r) - wasEnd;
      let edge = wasEnd;
      for (const x of o.rows.slice(i + 1)) {
        if (!delta || x.day !== r.day) break;
        const s = startOf(x);
        if (s < edge - 60000 || s > edge + 10 * 60000) break; // not right after it
        edge = endOf(x);
        const moved = new Date(s + delta);
        x.day = ymd(moved);
        x.time = hm(moved);
      }
      paint();
    };

    function optionCard(o) {
      const f = plan.frame, end = lastEnd(o);
      let head, sub;
      if (o.key === 'fit') {
        head = f.kind === 'block' ? `Fit in ${fmtTime(new Date(f.start))}–${fmtTime(new Date(f.end))}`
          : `Fit in ${sameDay(new Date(f.start), new Date()) ? 'today' : fmtDay(new Date(f.start))}'s free time`;
        const over = f.kind === 'block' && end ? Math.round((end - new Date(f.end)) / 60000) : 0;
        sub = [minutesText(total(o)), over > 0 && `${minutesText(over)} over`, o.unplaced.length > 0 && `${o.unplaced.length} left out`].filter(Boolean).join(' · ');
      } else {
        head = 'More realistic';
        sub = [minutesText(total(o)), end && `until ${whenText(end)}`].filter(Boolean).join(' · ');
      }
      return h('button', {
        type: 'button', class: `bd-opt${o.key === pick ? ' on' : ''}`, role: 'radio', 'aria-checked': String(o.key === pick),
        onclick: () => { pick = o.key; paint(); },
      }, h('b', null, head), h('small', null, sub));
    }

    function stepRow(o, r, i, withDay) {
      const title = h('input', { type: 'text', class: 'bd-title', value: r.title, spellcheck: false, 'aria-label': `Step ${i + 1}`, oninput: (e) => { r.title = e.target.value; } });
      const day = withDay && h('input', { type: 'date', class: 'bd-day', value: r.day, onchange: (e) => { if (e.target.value) { r.day = e.target.value; paint(); } } });
      const time = h('input', { type: 'time', class: 'bd-time', step: 300, value: r.time,
        onchange: (e) => { if (e.target.value) change(o, i, (x) => { x.time = e.target.value; }); else e.target.value = r.time; } });
      const mins = h('input', { type: 'number', class: 'bd-min', min: 5, max: 480, step: 5, value: r.minutes, 'aria-label': 'Minutes',
        onchange: (e) => {
          const v = Math.round(Number(e.target.value) / 5) * 5;
          if (v >= 5) change(o, i, (x) => { x.minutes = Math.min(480, v); }); else e.target.value = r.minutes;
        } });
      const note = h('textarea', { class: 'bd-note', rows: 1, value: r.notes, placeholder: 'Notes for this step', oninput: (e) => { r.notes = e.target.value; } });
      return h('div', { class: 'bd-row' },
        h('div', { class: 'bd-line' }, h('span', { class: 'bd-n' }, String(i + 1)), title,
          h('button', { type: 'button', class: 'icon-btn', title: 'Leave this step out', 'aria-label': `Leave out step ${i + 1}`, onclick: () => { o.rows.splice(i, 1); paint(); } }, icon('x'))),
        h('div', { class: 'bd-line bd-when' }, day, time, mins, h('span', { class: 'bd-unit' }, 'min'),
          h('span', { class: 'bd-end' }, `to ${fmtTime(new Date(endOf(r)))}`)),
        note);
    }

    function paint() {
      const o = current();
      const withDay = plan.frame.kind === 'day' || new Set(o.rows.map((r) => r.day)).size > 1 || !sameDay(at(o.rows[0]?.day || ymd(new Date(plan.frame.start)), '12:00'), new Date(plan.frame.start));
      out.hidden = false;
      out.replaceChildren(
        plan.advice && h('p', { class: 'bd-advice' }, icon('sparkles'), plan.advice),
        h('div', { class: 'bd-opts', role: 'radiogroup', 'aria-label': 'Which timeline' }, plan.options.map(optionCard)),
        h('div', { class: 'bd-rows' }, o.rows.map((r, i) => stepRow(o, r, i, withDay))),
        o.unplaced.length > 0 && h('p', { class: 'bd-left' }, o.key === 'fit'
          ? `No room that day for: ${o.unplaced.map((u) => u.title).join(', ')}.`
          : `No room in the next two weeks for: ${o.unplaced.map((u) => u.title).join(', ')}.`),
        h('div', { class: 'bd-actions' },
          h('button', { type: 'button', class: 'btn primary', onclick: put }, icon('calendar'), 'Put on calendar'),
          h('small', { class: 'pop-meta' }, ctx.keeps())),
        h('button', { type: 'button', class: 'link-btn bd-to-notes', title: 'Add the steps to the notes as a checklist instead (the 2-minute breakdown uses it too)', onclick: toNotes }, 'Add them to the notes instead'));
    }

    const toNotes = () => {
      const list = current().rows.filter((r) => r.title.trim()).map((r) => `- [ ] ${r.title.trim()}`).join('\n');
      notes.value = cleanNote(notes.value) ? `${cleanNote(notes.value)}\n\n${list}` : list;
      notes.dispatchEvent(new Event('input'));
      toast('Added to the notes. Save to keep them.');
    };

    const put = async () => {
      const rows = current().rows.filter((r) => r.title.trim());
      if (!rows.length) return toast('There are no steps left to add.', 'warn');
      if (rows.some((r) => !r.day || !r.time)) return toast('Give every step a day and a time.', 'warn');
      if (working) return;
      working = true;
      try {
        await ctx.replace(rows.map((r) => ({ title: r.title.trim(), notes: cleanNote(r.notes), start: at(r.day, r.time), minutes: r.minutes })));
      } catch (err) {
        fail(err);
      } finally {
        working = false;
      }
    };

    return h('div', { class: 'row top breakdown-row' }, icon('hammer'),
      h('div', { class: 'txt' }, h('div', { class: 'breakdown-head' }, h('b', null, 'Breakdown'), hammers, go), out));
  }

  // ------------------------------------------------------------ hyperfocus
  // A session on one thing, set up in advance: one goal, a tiny first step, an if-then plan,
  // a hard stop picked before starting, a sound, and a clear way out. While it runs, Onyx's own
  // popups and chimes are held; only the exits sound (the soft check-in, the hard stop). At the
  // end, "where I am / next step" goes into the entry's notes, then a short wind-down.
  // The planning half (stop times, quick tasks, the note) is focus-plan.js.

  const FOCUS_WIND_MIN = 5;
  const FOCUS_RACE_MIN = 10;   // "race the clock": minutes to beat for each step
  const FOCUS_CEILINGS = [30, 45, 60, 90, 0];
  const PREFLIGHT = [['water', '💧', 'Water'], ['snack', '🍎', 'Snack'], ['bathroom', '🚻', 'Bathroom'], ['phone', '📵', 'Phone away']];
  const FOCUS_BODY = [20, 30, 45, 60, 0];
  const SOUNDS = [['brown', 'Brown noise'], ['pink', 'Pink noise'], ['white', 'White noise'], ['rain', 'Rainforest rain'], ['lightrain', 'Light rain'], ['waves', 'Beach waves'], ['spotify', 'Spotify playlist'], ['none', 'Silence']];
  const RATINGS = ['Couldn\'t settle', 'On and off', 'Steady', 'Deep', 'Lost in it'];
  const focus = { s: null, el: null, parts: null, timer: 0, held: [] };
  const focusHold = () => !!focus.s;
  const readFocusPrefs = () => {
    const base = { sound: 'pink', volume: 35, hook: 'none', ceiling: 45, length: 90, body: 30, escalate: true, spotify: '', breaks: '', warmup: 0, pomoSilent: false };
    try { return { ...base, ...JSON.parse(localStorage.getItem('onyx.hyperfocus') || '{}') }; } catch { return base; }
  };
  const saveFocusPrefs = (p) => { try { localStorage.setItem('onyx.hyperfocus', JSON.stringify(p)); } catch { /* this visit only */ } };

  /** A popup, chime or toast that came while focusing: not shown, but listed in the wind-down. */
  function holdFor(title) {
    if (title && !focus.held.includes(title)) focus.held.push(title);
  }

  // ---- the sound: real recordings of noise, rain and waves (assets/sounds; focus-plan.js lists
  // them), each made into a seamless loop the first time it plays, faded in and out. Switching
  // sounds blends one into the other. A Spotify playlist plays in Spotify instead.

  const noise = { src: null, gain: null, kind: 'none', buffers: {}, want: null };
  /** A recording's loop (a promise of an AudioBuffer), loaded and decoded once. */
  function noiseLoop(ctx, kind) {
    const spec = OnyxFocus.SOUND_FILES[kind];
    if (!spec) return Promise.reject(new Error(`No sound "${kind}"`));
    if (!noise.buffers[kind]) {
      noise.buffers[kind] = fetch(`assets/sounds/${spec.file}`)
        .then((r) => { if (!r.ok) throw new Error(`${spec.file}: ${r.status}`); return r.arrayBuffer(); })
        .then((bytes) => ctx.decodeAudioData(bytes))
        .then((rec) => {
          const loop = OnyxFocus.loopBuffer(Array.from({ length: rec.numberOfChannels }, (_, c) => rec.getChannelData(c)), rec.sampleRate, spec);
          const buf = ctx.createBuffer(loop.length, loop[0].length, rec.sampleRate);
          loop.forEach((data, c) => buf.getChannelData(c).set(data));
          return buf;
        });
      noise.buffers[kind].catch(() => { delete noise.buffers[kind]; }); // tried again next time
    }
    return noise.buffers[kind];
  }
  function playNoise(kind, volume) {
    if (kind === 'none' || kind === 'spotify' || !volume) { stopNoise(); return; }
    playOn(noise, kind, volume);
  }
  /** Plays a sound on a player (Hyperfocus's, or the noise machine's): blended in over the one before. */
  function playOn(p, kind, volume) {
    p.want = { kind, volume };
    try {
      const ctx = chime.ctx || (chime.ctx = new AudioContext());
      ctx.resume?.();
      if (p.kind === kind && p.src) {
        p.gain.gain.setTargetAtTime(OnyxFocus.soundLevel(kind, volume), ctx.currentTime, 0.25);
        return;
      }
      noiseLoop(ctx, kind).then((buf) => {
        const want = p.want;
        if (want?.kind !== kind) return; // switched or stopped while it loaded
        if (p.kind === kind && p.src) return;
        fadeOn(p, false); // the last sound fades out under this one
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const gain = ctx.createGain();
        gain.gain.value = 0.0001;
        let head = src;
        const cut = OnyxFocus.SOUND_FILES[kind].lowCut;
        if (cut) {
          const hp = ctx.createBiquadFilter();
          hp.type = 'highpass';
          hp.frequency.value = cut;
          head = src.connect(hp);
        }
        head.connect(gain).connect(ctx.destination);
        src.start();
        Object.assign(p, { src, gain, kind });
        gain.gain.setTargetAtTime(OnyxFocus.soundLevel(kind, want.volume), ctx.currentTime, 0.25);
      }).catch(() => { /* no sound: the session still runs */ });
    } catch { /* no sound: the session still runs */ }
  }
  function stopNoise(now) {
    noise.want = null;
    fadeOn(noise, now);
  }
  function fadeOn(p, now) {
    if (!p.src) return;
    const { src, gain } = p;
    Object.assign(p, { src: null, gain: null, kind: 'none' });
    try {
      const t = chime.ctx.currentTime;
      gain.gain.setTargetAtTime(0.0001, t, now ? 0.01 : 0.6);
      src.stop(t + (now ? 0.05 : 3));
    } catch { /* already stopped */ }
  }

  // ---- the noise machine (the waves button in the top bar): the same recordings on their own, for as long as
  // wanted or with a timer, apart from Hyperfocus. On the phone they play in the Onyx app itself (NoiseService),
  // on with the screen off, and from the lock screen and Onyx Home too; nothing is streamed. Here (the PC, the
  // web) they play in this window, on a player of their own, so a session ending leaves it on.
  const NOISE_KINDS = [['brown', '🟤', 'Brown noise'], ['pink', '🌸', 'Pink noise'], ['white', '⚪', 'White noise'], ['rain', '🌧️', 'Rainforest rain'], ['lightrain', '🌦️', 'Light rain'], ['waves', '🌊', 'Beach waves']];
  const NOISE_TIMERS = [[0, 'No timer'], [15, '15 min'], [30, '30 min'], [60, '1 h'], [120, '2 h'], [480, '8 h']];
  const machine = { src: null, gain: null, kind: 'none', want: null, endsAt: 0, timer: 0 };
  const readMachine = () => {
    const base = { kind: 'brown', volume: 35, minutes: 0 };
    try { return { ...base, ...JSON.parse(localStorage.getItem('onyx.noiseMachine') || '{}') }; } catch { return base; }
  };
  const saveMachine = (p) => { try { localStorage.setItem('onyx.noiseMachine', JSON.stringify(p)); } catch { /* this visit only */ } };
  /** This window's own: { state, play, stop, volume }, each answering with { playing, kind, volume, minutes, endsAt }. */
  const webMachine = {
    state: async () => {
      const p = readMachine();
      return { playing: !!machine.want, kind: machine.want?.kind || p.kind, volume: p.volume, minutes: p.minutes, endsAt: machine.want ? machine.endsAt : 0 };
    },
    play: async (kind, volume, minutes) => {
      saveMachine({ kind, volume, minutes });
      clearTimeout(machine.timer);
      machine.endsAt = minutes ? Date.now() + minutes * 60000 : 0;
      if (minutes) machine.timer = setTimeout(() => { webMachine.stop(); paintNoiseButton(); }, minutes * 60000);
      playOn(machine, kind, volume);
      return webMachine.state();
    },
    stop: async () => {
      clearTimeout(machine.timer);
      machine.want = null;
      machine.endsAt = 0;
      fadeOn(machine, false);
      return webMachine.state();
    },
    volume: async (volume) => {
      saveMachine({ ...readMachine(), volume });
      if (machine.want) playOn(machine, machine.want.kind, volume);
      return webMachine.state();
    },
  };
  /** The phone's (in the app, NoiseService) when there is one, else this window's. */
  const noiseMachine = () => onyx.noise || webMachine;
  let noiseNow = { playing: false };
  function paintNoiseButton(state = noiseNow) {
    noiseNow = state || { playing: false };
    const b = $('#noise-btn');
    if (!b) return;
    b.classList.toggle('on', !!noiseNow.playing);
    const name = NOISE_KINDS.find(([k]) => k === noiseNow.kind)?.[2];
    b.title = noiseNow.playing ? `Noise machine: ${name || 'playing'}` : 'Noise machine';
  }
  const refreshNoise = () => noiseMachine().state().then(paintNoiseButton).catch(() => {});

  /** The noise machine's panel, under its button: the sounds, how loud, a timer, and Play or Stop. */
  async function openNoise() {
    let st = await noiseMachine().state().catch(() => null);
    if (!st) { toast('Update the Onyx app to use the noise machine.', 'error'); return; }
    let minutes = st.minutes || 0;
    const set = (next) => { st = next; paintNoiseButton(st); draw(); };
    const go = (kind) => noiseMachine().play(kind, st.volume || 35, minutes).then(set).catch(fail);
    const box = h('div', { class: 'nm' });
    const draw = () => {
      const until = st.playing && st.endsAt ? `until ${fmtTime(new Date(st.endsAt))}` : '';
      const vol = h('input', { type: 'range', min: 1, max: 100, value: st.volume || 35, class: 'nm-vol', 'aria-label': 'Volume',
        onchange: (e) => noiseMachine().volume(+e.target.value).then(set).catch(fail) });
      vol.addEventListener('input', (e) => { st.volume = +e.target.value; if (!onyx.noise) webMachine.volume(st.volume); });
      box.replaceChildren(
        h('div', { class: 'nm-head' }, h('h3', null, icon('waves'), 'Noise machine'),
          h('span', { class: `nm-status${st.playing ? ' on' : ''}` }, st.playing ? ['Playing', until].filter(Boolean).join(' · ') : 'Off')),
        h('div', { class: 'nm-sounds', role: 'radiogroup', 'aria-label': 'Sound' }, NOISE_KINDS.map(([k, ico, name]) => h('button', {
          type: 'button', role: 'radio', 'aria-checked': String(st.kind === k), class: `nm-sound${st.kind === k ? ' on' : ''}${st.kind === k && st.playing ? ' playing' : ''}`,
          onclick: () => go(k),
        }, h('span', { class: 'nm-ico', 'aria-hidden': 'true' }, ico), h('span', null, name)))),
        h('label', { class: 'nm-row' }, h('span', null, 'Volume'), vol),
        h('div', { class: 'nm-row' }, h('span', null, 'Stop after'),
          h('div', { class: 'nm-timers', role: 'radiogroup', 'aria-label': 'Stop after' }, NOISE_TIMERS.map(([m, label]) => h('button', {
            type: 'button', role: 'radio', 'aria-checked': String(minutes === m), class: `nm-timer${minutes === m ? ' on' : ''}`,
            onclick: () => { minutes = m; if (st.playing) go(st.kind); else draw(); },
          }, label)))),
        h('button', { type: 'button', class: `btn ${st.playing ? '' : 'primary '}nm-go`,
          onclick: () => (st.playing ? noiseMachine().stop().then(set).catch(fail) : go(st.kind || 'brown')) },
          st.playing ? 'Stop' : `Play ${NOISE_KINDS.find(([k]) => k === st.kind)?.[2] || 'Brown noise'}`),
        h('small', { class: 'nm-note' }, onyx.noise
          ? 'Plays from the app on this phone, with the screen off too. Put it on your lock screen in Settings → Home & lock screen.'
          : 'Plays in this window, from the sounds that come with Onyx.'));
    };
    draw();
    showPopover($('#noise-btn').getBoundingClientRect(), [box]);
  }

  /** The exit bell: three soft, falling notes, clearly not one of the usual chimes. */
  function focusBell() {
    try {
      const ctx = chime.ctx || (chime.ctx = new AudioContext());
      ctx.resume?.();
      [784, 659.25, 523.25].forEach((f, i) => {
        for (const [mult, vol] of [[1, 0.24], [2, 0.05]]) {
          const o = ctx.createOscillator(), g = ctx.createGain(), t0 = ctx.currentTime + i * 0.42;
          o.type = 'sine';
          o.frequency.value = f * mult;
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.6);
          o.connect(g).connect(ctx.destination);
          o.start(t0);
          o.stop(t0 + 1.65);
        }
      });
    } catch { /* the card still shows */ }
  }

  /** A body check: one very soft low note, quieter than any other sound Onyx makes. */
  function bodyTone() {
    try {
      const ctx = chime.ctx || (chime.ctx = new AudioContext());
      ctx.resume?.();
      const o = ctx.createOscillator(), g = ctx.createGain(), t0 = ctx.currentTime;
      o.type = 'sine';
      o.frequency.value = 440;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.07, t0 + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.4);
      o.connect(g).connect(ctx.destination);
      o.start(t0);
      o.stop(t0 + 1.45);
    } catch { /* the card still shows */ }
  }

  /** How a stop reaches the phone, the way Settings → Calls & alerts is set: { ok, text }. */
  function focusReach() {
    const c = S.calls || {};
    const m = c.method || 'alarm';
    if (m === 'alarm') return { ok: true, text: 'Your phone rings a full-screen alarm at the hard stop (the Onyx app on your phone). Stop early and it is taken back within a few minutes.' };
    if (m === 'ntfy') return c.ntfyTopic ? { ok: true, text: 'If the stop is not answered here within 2 minutes, an urgent push goes to your phone (ntfy).' } : { ok: false, text: 'Pick an ntfy topic first, in Settings → Calls & alerts.' };
    if (m === 'twilio') return c.twilioSid && c.twilioToken && c.twilioFrom && c.callTo ? { ok: true, text: 'If the stop is not answered here within 2 minutes, your phone rings (a call from your Twilio number).' } : { ok: false, text: 'Finish the Twilio set-up first, in Settings → Calls & alerts.' };
    const every = S.settings.pi?.checkEvery || 30;
    return { ok: true, text: `If the stop is not answered here within 2 minutes, the Raspberry Pi phones you. It looks every ${every} minutes, so the call can come up to ${every} minutes later.` };
  }

  // ---- the setup sheet

  /** What a session is about, from a task or a calendar entry. */
  function focusEntry(x) {
    if (x.kind === 'task' || 'listId' in x) {
      const t = tasks.find((y) => y.id === x.id) || x;
      const start = t.start ? new Date(t.start) : null;
      return { id: t.id, kind: 'task', title: t.label || t.title, notes: t.notes || '', start: t.start || null,
        end: start && t.minutes ? new Date(start.getTime() + t.minutes * 60000).toISOString() : null, color: t.color, task: t };
    }
    return { id: x.id, kind: 'event', title: x.title, notes: notesOf(x), start: x.start, end: x.end, allDay: !!x.allDay, color: x.color, src: x };
  }

  const focusButton = (x) => h('button', { class: 'btn focus-btn', title: 'Hyperfocus: one goal, a hard stop, and Onyx goes quiet until then',
    onclick: () => { closePopover(); openFocusSetup(focusEntry(x)); } }, icon('target'), 'Hyperfocus');

  function openFocusSetup(entry, ask = {}) {
    if (focus.s) { toast('A Hyperfocus session is already running.'); return; }
    if (graph.on) closeGraph();
    closeDrawers();
    const prefs = readFocusPrefs();
    const F = OnyxFocus;
    const lastTime = F.lastLeftOff(entry.notes);
    const blockSteps = (entry.src?.taskList || []).map((t) => ({ text: t.text, done: !!t.done, blockTask: t.id }));
    let steps = [...blockSteps, ...F.notesSteps(entry.notes).filter((x) => !blockSteps.some((o) => o.text === x.text))]; // the block's tasks first, then a checklist in its notes

    const goal = h('input', { type: 'text', class: 'fs-in big', value: entry.title, spellcheck: true, placeholder: 'What this session is for' });
    const first = h('input', { type: 'text', class: 'fs-in', spellcheck: true, placeholder: 'The smallest thing that starts it (open the file, write one line…)',
      value: entry.task?.bridge?.text || lastTime?.next || F.currentStep(steps)?.text || '' });
    const ifThen = h('input', { type: 'text', class: 'fs-in', value: F.IF_THEN, spellcheck: true });
    // Typing straight into the blank: the ___ is picked when the box is clicked.
    ifThen.addEventListener('focus', () => { const i = ifThen.value.indexOf('___'); if (i >= 0) setTimeout(() => ifThen.setSelectionRange(i, i + 3), 0); });
    const stepList = h('ol', { class: 'fs-steplist' });
    const drawSteps = () => {
      stepList.hidden = steps.length < 2;
      stepList.replaceChildren(...steps.slice(0, 12).map((s) => h('li', { class: s.done ? 'done' : '' }, s.text)));
    };
    drawSteps();
    const hammer = S.ai?.ready && h('button', { type: 'button', class: 'btn', title: 'Breakdown: Claude splits it into tiny micro-steps; the first one is the first step', onclick: () => breakItDown() }, icon('hammer'), 'Break it down');
    const breakItDown = async () => {
      hammer.disabled = true;
      hammer.replaceChildren(icon('hammer'), 'Breaking it down…');
      try {
        const out = await onyx.breakdown(goal.value.trim() || entry.title, { level: 5, notes: entry.notes });
        if (out.length) {
          steps = out.map((text) => ({ text, done: false }));
          if (!first.value.trim() || first.dataset.auto) { first.value = steps[0].text; first.dataset.auto = '1'; }
          drawSteps();
        }
      } catch (err) {
        fail(err);
      } finally {
        hammer.disabled = false;
        hammer.replaceChildren(icon('hammer'), 'Again');
      }
    };
    first.addEventListener('input', () => delete first.dataset.auto);

    // The hard stop: picked now, so the way out is decided before going in.
    const own = entry.kind === 'event' ? { id: entry.id, start: entry.start, end: entry.end, kind: 'event', allDay: entry.allDay } : null;
    const plan = F.stopOptions({ now: Date.now(), items: nextRun.items, own, length: ask.minutes || prefs.length });
    let stopKey = ask.minutes && plan.options.some((o) => o.key === `len${ask.minutes}`) ? `len${ask.minutes}` : plan.pick;
    // What the log shows: the hours you focus best (or how many more rated sessions until it can say).
    const bestLine = h('div', { class: 'fs-best', hidden: true });
    onyx.focusInsights?.().then((ins) => {
      flamesBefore = ins.flames || flamesBefore;
      drawStreak();
      const hr = (n) => fmtTime(new Date(2000, 0, 1, n)).replace(':00', '');
      if (ins.best) {
        const nowH = new Date().getHours();
        const inside = nowH >= ins.best.from && nowH < ins.best.to;
        bestLine.replaceChildren(icon('sparkles'), h('span', null,
          h('b', null, `Your deepest focus: ${hr(ins.best.from)} to ${hr(ins.best.to)}`),
          ` (${ins.best.avg.toFixed(1)} out of 5, ${ins.best.count} sessions).`,
          inside ? ' That is now.' : ins.now ? ` Sessions around now average ${ins.now.avg.toFixed(1)}.` : '',
          ' Adaptive Add plans focus work into those hours.'));
      } else {
        const left = Math.max(1, ins.needed - ins.rated);
        bestLine.replaceChildren(icon('sparkles'), h('span', null, `Rate how deep each session went at the end: after ${left} more, Onyx shows the hours you focus best and plans focus work into them.`));
      }
      bestLine.hidden = false;
    }).catch(() => {});
    const stopHint = h('small', { class: 'fs-hint' });
    const stopChips = h('div', { class: 'fs-chips' }, plan.options.map((o) => h('button', {
      type: 'button', class: `fs-chip${o.pastNext ? ' warn' : ''}`, 'data-key': o.key,
      onclick: () => { stopKey = o.key; drawStop(); },
    }, o.kind === 'block' ? 'When this block ends' : o.kind === 'next' ? `Before "${o.next.title}"` : untilText(o.minutes * 60000),
    h('small', null, fmtTime(new Date(o.at))))));
    const drawStop = () => {
      for (const b of stopChips.children) b.classList.toggle('on', b.dataset.key === stopKey);
      const o = plan.options.find((x) => x.key === stopKey);
      stopHint.textContent = !o ? 'Nothing fits before what comes next.'
        : o.pastNext ? `${o.at > Date.parse(plan.next.start) ? 'Runs past the start of' : 'Leaves no transition before'} "${plan.next.title}" at ${fmtTime(new Date(plan.next.start))}. Its reminders are held until you stop.`
        : o.kind === 'next' && o.at < Date.parse(o.next.start) ? `Stops at ${fmtTime(new Date(o.at))}, leaving the ${band} min transition before "${o.next.title}" free.`
        : `A hard stop at ${fmtTime(new Date(o.at))}: ${untilText(o.at - Date.now())} from now.`;
      stopHint.classList.toggle('warn', !!o?.pastNext);
      canStart();
      drawRounds();
    };
    const canStart = () => {
      const o = plan.options.find((x) => x.key === stopKey);
      start.disabled = !o || (sound === 'spotify' && !F.spotifyLink(spotify.value));
    };

    // Sound: a recording, heard straight away so the volume can be set, or a Spotify playlist.
    let sound = SOUNDS.some(([k]) => k === prefs.sound) ? prefs.sound : 'pink';
    const volume = h('input', { type: 'range', min: 5, max: 100, step: 1, value: prefs.volume, class: 'fs-volume', title: 'Volume' });
    const soundChips = h('div', { class: 'fs-chips' }, SOUNDS.map(([k, label]) =>
      h('button', { type: 'button', class: 'fs-chip', 'data-k': k, onclick: () => { sound = k; drawSound(true); } }, label)));
    const spotify = h('input', { type: 'text', class: 'fs-in', value: prefs.spotify || '', spellcheck: false, placeholder: 'Paste a playlist link: in Spotify, Share → Copy link to playlist' });
    const soundHint = h('small', { class: 'fs-hint' });
    const SOUND_HINT = {
      brown: 'A deep, low rumble, like a distant waterfall.', pink: 'Soft and even, gentler than white noise.', white: 'A bright, even hiss.',
      rain: 'Heavy, steady rain in a forest. No birds, animal calls or thunder.',
      lightrain: 'Soft, light rain, with now and then a drop close by. No thunder.',
      waves: 'Calm surf lapping on a shore. No gulls and no crashing break.',
    };
    const drawSound = (play) => {
      for (const b of soundChips.children) b.classList.toggle('on', b.dataset.k === sound);
      volume.hidden = sound === 'none' || sound === 'spotify';
      spotify.hidden = sound !== 'spotify';
      const bad = sound === 'spotify' && spotify.value.trim() && !F.spotifyLink(spotify.value);
      soundHint.textContent = sound === 'spotify' ? (bad ? 'That is not a Spotify link. Use Share → Copy link in Spotify.' : 'Opens in Spotify as the session starts. Pause it there when you stop.')
        : SOUND_HINT[sound] || 'Silence: no sound at all, just the timer.';
      soundHint.classList.toggle('warn', !!bad);
      if (play) playNoise(sound, +volume.value);
      canStart();
    };
    volume.addEventListener('input', () => playNoise(sound, +volume.value));
    spotify.addEventListener('input', () => drawSound(false));

    // Pomodoro: work and break rounds through the session, from its start to the hard stop (or the block's own).
    const ownPomo = entry.src?.pomodoro || entry.task?.pomodoro || null;
    const POMOS = [['off', 'Off'], ...(ownPomo ? [['own', `This block's ${ownPomo.work} / ${ownPomo.rest}`]] : []), ['25/5', '25 / 5'], ['50/10', '50 / 10']];
    let pomoPick = ownPomo ? 'own' : POMOS.some(([k]) => k === prefs.pomodoro) ? prefs.pomodoro : 'off';
    const pomoHint = h('small', { class: 'fs-hint' });
    const pomoChips = h('div', { class: 'fs-chips' }, POMOS.map(([k, label]) =>
      h('button', { type: 'button', class: 'fs-chip', 'data-k': k, onclick: () => { pomoPick = k; drawPomo(); } }, label)));
    // A warm-up: the first round shorter, an easy way in before the usual rounds.
    const WARMUPS = [[0, 'Off'], [10, '10 min'], [15, '15 min']];
    let warmup = WARMUPS.some(([m]) => m === prefs.warmup) ? prefs.warmup : 0;
    const warmChips = h('div', { class: 'fs-chips' }, WARMUPS.map(([m, label]) =>
      h('button', { type: 'button', class: 'fs-chip', 'data-m': m, onclick: () => { warmup = m; drawPomo(); } }, label)));
    // The switch between work and break: a soft chime, or no sound at all (the bar still shows it).
    let silent = !!prefs.pomoSilent;
    const switchSeg = h('div', { class: 'segmented' }, [[false, 'Soft chime'], [true, 'Silent']].map(([v, label]) =>
      h('button', { type: 'button', 'data-v': String(v), onclick: () => { silent = v; drawPomo(); } }, label)));
    // A goal for each work round, shown on the focus screen while that round runs.
    const roundGoals = []; // by round, kept as the rounds change with the stop or the warm-up
    const roundList = h('div', { class: 'fs-rounds' });
    const warmRow = h('div', { class: 'fs-sub' }, h('span', { class: 'fs-sublabel' }, 'Warm-up first'), warmChips);
    const pomoMore = h('div', { class: 'fs-pomo-more' },
      warmRow,
      h('div', { class: 'fs-sub' }, h('span', { class: 'fs-sublabel' }, 'At each switch'), switchSeg),
      h('div', { class: 'fs-sub col' }, h('span', { class: 'fs-sublabel' }, 'A goal for each round'), roundList));
    /** The work rounds as the session would run them, from now: [{ round, at (ms), minutes, warm }]. */
    const plannedRounds = () => {
      const now = Date.now();
      if (pomoPick === 'own') {
        if (!entry.start || !entry.end) return [];
        const s0 = Date.parse(entry.start), total = (Date.parse(entry.end) - s0) / 60000;
        return F.workRounds(F.pomodoroChunks(total, ownPomo), ownPomo)
          .map((r) => ({ ...r, at: s0 + r.from * 60000 })).filter((r) => s0 + r.to * 60000 > now);
      }
      const o = plan.options.find((x) => x.key === stopKey);
      if (!o || pomoPick === 'off') return [];
      const p = { work: +pomoPick.split('/')[0], rest: +pomoPick.split('/')[1], warmup };
      const total = o.kind === 'length' ? o.minutes : (o.at - now) / 60000;
      return F.workRounds(F.pomodoroChunks(total, p), p).map((r) => ({ ...r, at: now + r.from * 60000 }));
    };
    const keepRoundGoals = () => { for (const inp of roundList.querySelectorAll('input')) roundGoals[+inp.dataset.r - 1] = inp.value; };
    const drawRounds = () => {
      keepRoundGoals();
      const rounds = pomoPick === 'off' ? [] : plannedRounds();
      const shown = rounds.slice(0, 12);
      roundList.replaceChildren(...[
        ...shown.map((r) => h('label', { class: 'fs-round' },
          h('span', { class: 'n' }, String(r.round)),
          h('span', { class: 'when' }, fmtTime(new Date(r.at)), h('small', null, r.warm ? `${r.minutes} min warm-up` : `${r.minutes} min`)),
          h('input', { type: 'text', class: 'fs-in', 'data-r': r.round, value: roundGoals[r.round - 1] || '', spellcheck: true,
            placeholder: r.warm ? 'Something easy to get going' : 'What to get done in this round' }))),
        rounds.length > shown.length && h('small', { class: 'fs-hint' }, `And ${rounds.length - shown.length} more after these, with no goal of their own.`),
        !rounds.length && h('small', { class: 'fs-hint' }, 'No rounds left in this block.')].filter(Boolean));
    };
    const drawPomo = () => {
      for (const b of pomoChips.children) b.classList.toggle('on', b.dataset.k === pomoPick);
      for (const b of warmChips.children) b.classList.toggle('on', +b.dataset.m === warmup);
      for (const b of switchSeg.children) b.classList.toggle('on', b.dataset.v === String(silent));
      pomoMore.hidden = pomoPick === 'off';
      warmRow.hidden = pomoPick === 'own'; // a block's own rounds stay as the calendar shows them
      const [work, rest] = pomoPick.split('/');
      pomoHint.textContent = pomoPick === 'off' ? 'One stretch of focus to the hard stop.'
        : (pomoPick === 'own' ? 'The rounds already set on this block, as the calendar shows them.'
          : `${warmup ? `A ${warmup}-minute warm-up, then ${work}` : work} minutes of work and ${rest} of break, from the start to the hard stop.`)
          + (silent ? ' The switches make no sound: the bar glows instead.' : ' A soft chime at each switch.') + ' Your break ideas on the breaks.';
      drawRounds();
    };

    // Presence: the camera (on the PC) or the phone's place (on a phone) sees you stay with it. Each
    // working period stayed with all the way through adds a flame to your streak; only leaving counts.
    const presMode = onyx.isPhone ? 'location' : 'camera';
    let presence = prefs.presence === true;
    let winSound = prefs.winSound !== false;
    let flamesBefore = { streak: 0, best: 0, flames: 0, epic: 0, jackpot: 0 };
    const presStreak = h('span', { class: 'fs-streak', hidden: true });
    const drawStreak = () => {
      const f = flamesBefore;
      presStreak.hidden = !f.flames;
      presStreak.replaceChildren(flameMark(), h('b', null, String(f.streak)), h('small', null, `in a row · best ${f.best}${f.jackpot ? ` · ${f.jackpot} ${f.jackpot === 1 ? 'jackpot' : 'jackpots'}` : ''}`));
    };
    const presHint = h('small', { class: 'fs-hint' }, presMode === 'camera'
      ? 'Each working period (a pomodoro round, or the whole session) you stay at your desk all the way through adds a flame to your streak. Fidget, stretch, look away: all fine. Only leaving counts (out of view for 90 seconds), and breaks are yours to walk away in.'
      : 'Each working period (a pomodoro round, or the whole session) your phone stays where it is all the way through adds a flame to your streak. Moving around the room is fine: only leaving the place counts, and breaks are yours to walk away in.');
    const presSeg = h('div', { class: 'segmented' }, [[false, 'Off'], [true, 'On']].map(([v, label]) =>
      h('button', { type: 'button', 'data-v': String(v), onclick: () => { presence = v; drawPresence(); } }, label)));
    const winSeg = h('div', { class: 'segmented' }, [[true, 'Sound'], [false, 'Silent']].map(([v, label]) =>
      h('button', { type: 'button', 'data-v': String(v), onclick: () => { winSound = v; drawPresence(); if (v) playWin('common'); } }, label)));
    const winRow = h('div', { class: 'fs-sub' }, h('span', { class: 'fs-sublabel' }, 'Win sounds'), winSeg,
      h('small', { class: 'fs-hint' }, 'A rising chord for a flame; a fanfare for an epic; bells and coins for a jackpot.'));
    const presCard = privacyCard(presMode, { preview: true });
    let presFrame = null; // the camera's live view, while this sheet is open with presence on
    const drawPresence = () => {
      for (const b of presSeg.children) b.classList.toggle('on', b.dataset.v === String(presence));
      for (const b of winSeg.children) b.classList.toggle('on', b.dataset.v === String(winSound));
      presCard.el.hidden = !presence;
      winRow.hidden = !presence;
      if (presMode === 'camera') {
        if (presence && !presFrame) presFrame = openPresenceFrame(presCard.box, true, (m) => presCard.show(m));
        else if (!presence && presFrame) { presFrame.stop(); presFrame = null; presCard.show(null); }
      } else if (presence) {
        navigator.geolocation?.getCurrentPosition((pos) => presCard.show({ type: 'place', accuracy: pos.coords.accuracy }),
          (err) => presCard.show({ type: 'error', what: err.code === 1 ? 'denied' : 'place' }), { enableHighAccuracy: true, timeout: 30000 });
      }
    };

    // One hook to make it more interesting.
    let hook = prefs.hook;
    const HOOKS = [['race', 'Race the clock', `Beat ${FOCUS_RACE_MIN} minutes for each step`], ['next', 'Next event', 'A countdown to what comes next on the calendar'], ['none', 'None', 'Just the timer']];
    const hookHint = h('small', { class: 'fs-hint' });
    const hookSeg = h('div', { class: 'segmented' }, HOOKS.map(([k, label]) => h('button', { type: 'button', 'data-k': k, onclick: () => { hook = k; drawHook(); } }, label)));
    const drawHook = () => {
      for (const b of hookSeg.children) b.classList.toggle('on', b.dataset.k === hook);
      hookHint.textContent = HOOKS.find((x) => x[0] === hook)[2];
    };

    const ceiling = h('select', { title: 'A soft chime asks "keep going?" after this long. It never stops the session.' },
      FOCUS_CEILINGS.map((m) => h('option', { value: m, selected: m === prefs.ceiling }, m ? `After ${m} min` : 'Off')));
    // Body checks: deep focus forgets the body (water, shoulders, eyes).
    const body = h('select', { title: 'A quiet nudge every so often: water, shoulders, eyes. It goes by itself.' },
      FOCUS_BODY.map((m) => h('option', { value: m, selected: m === prefs.body }, m ? `Every ${m} min` : 'Off')));
    // Your own break ideas: the body check shows them in turn, instead of the usual ones.
    const breakIn = h('input', { type: 'text', class: 'fs-in', spellcheck: true, value: prefs.breaks || '', placeholder: 'Stretch, walk to the window, make tea…' });
    // Reach my phone: the stop also goes out the way reminders do (Settings → Calls & alerts).
    const reach = focusReach();
    let escalate = reach.ok && prefs.escalate !== false;
    const reachHint = h('small', { class: 'fs-hint' });
    const reachSeg = h('div', { class: 'segmented' }, [[true, 'On'], [false, 'Off']].map(([v, label]) =>
      h('button', { type: 'button', 'data-v': String(v), disabled: v && !reach.ok, onclick: () => { escalate = v; drawReach(); } }, label)));
    const drawReach = () => {
      for (const b of reachSeg.children) b.classList.toggle('on', b.dataset.v === String(escalate));
      reachHint.textContent = !reach.ok ? reach.text : escalate ? reach.text : 'Only the PC rings at the stop.';
      reachHint.classList.toggle('warn', !reach.ok);
    };

    // Pre-flight: what usually pulls you out, sorted before starting.
    const ready = new Set();
    const preflight = h('div', { class: 'fs-chips' }, PREFLIGHT.map(([k, e, label]) => h('button', {
      type: 'button', class: 'fs-chip pre', onclick: (ev) => { if (ready.has(k)) ready.delete(k); else ready.add(k); ev.currentTarget.classList.toggle('on', ready.has(k)); },
    }, h('span', { class: 'e' }, e), label)));
    // Today's quick ones (10 minutes or less), to clear first so they don't nag.
    const quick = F.quickTasks(tasks, ymd(new Date()), { skipId: entry.kind === 'task' ? entry.id : null });
    const quickBox = quick.length > 0 && h('div', { class: 'fs-quick' },
      h('div', { class: 'fs-label' }, `Do these first · ${quick.length === 1 ? 'one quick task' : `${quick.length} quick tasks`} (10 min or less)`),
      quick.slice(0, 6).map((t) => {
        const row = h('div', { class: 'fs-quick-row' },
          h('button', { type: 'button', class: 'fs-tick', title: 'Done', onclick: () => completeTask(t, row) }),
          h('span', null, t.label || t.title), h('small', null, `${t.minutes} min`));
        return row;
      }));

    const start = h('button', { class: 'btn primary fs-start', onclick: () => {
      const o = plan.options.find((x) => x.key === stopKey);
      if (!o) return;
      const at = o.kind === 'length' ? Date.now() + o.minutes * 60000 : o.at;
      const link = F.spotifyLink(spotify.value);
      saveFocusPrefs({ sound, volume: +volume.value, hook, ceiling: +ceiling.value, length: o.kind === 'length' ? o.minutes : prefs.length,
        body: +body.value, escalate: reach.ok ? escalate : prefs.escalate, spotify: link || prefs.spotify || '', breaks: breakIn.value,
        pomodoro: pomoPick === 'own' ? prefs.pomodoro : pomoPick, warmup, pomoSilent: silent, presence, winSound });
      keepRoundGoals();
      presFrame?.stop();
      const firstStep = first.value.trim();
      const list = steps.map((s) => ({ ...s }));
      if (firstStep && !list.some((s) => !s.done && s.text === firstStep)) list.unshift({ text: firstStep, done: false });
      closeSettings(true);
      startFocus({
        entry, goal: goal.value.trim() || entry.title, firstStep, ifThen: ifThen.value.trim() === F.IF_THEN ? '' : ifThen.value.trim(),
        steps: list, plannedEnd: at, stopKind: o.kind, sound: { kind: sound, volume: +volume.value, link: sound === 'spotify' ? link : null }, hook,
        ceiling: { minutes: +ceiling.value, asks: [] }, preflight: [...ready], escalate: !onyx.isPhone && reach.ok && escalate,
        body: { every: +body.value, shown: 0 }, breakIdeas: OnyxFocus.parseActivities(breakIn.value),
        pomodoro: pomoPick === 'off' || pomoPick === 'own' ? null
          : { work: +pomoPick.split('/')[0], rest: +pomoPick.split('/')[1], ...(warmup ? { warmup } : {}) },
        rounds: pomoPick === 'off' ? null : { silent, goals: roundGoals.map((g) => String(g || '').trim()) },
        presence: presence ? { mode: presMode, streak: flamesBefore.streak, best: flamesBefore.best, winSound } : null,
      });
    } }, icon('target'), 'Start hyperfocus');

    const field = (label, ...kids) => h('div', { class: 'fs-field' }, h('span', { class: 'fs-label' }, label), ...kids);
    const sheet = h('div', { class: 'sheet magic focus-setup', css: { '--c': entry.color || 'var(--accent)' } }, h('div', { class: 'pane' },
      h('button', { class: 'icon-btn close', onclick: () => closeSettings() }, icon('x')),
      h('h3', { class: 'magic-h' }, icon('target'), 'Hyperfocus'),
      h('p', { class: 'hint' }, 'Decide it all now, so there is nothing to decide once you are in. Onyx goes quiet until the stop you pick; only the check-in and the stop make a sound.'),
      lastTime && h('div', { class: 'fs-last' }, h('b', null, 'Last time you left off: '), [lastTime.where, lastTime.next && `next, ${lastTime.next}`].filter(Boolean).join(' · ')),
      field('Session goal', goal),
      field('Tiny first step', h('div', { class: 'fs-row' }, first, hammer), stepList),
      field('If-then plan', ifThen),
      field('Hard stop', stopChips, stopHint),
      field('Pomodoro', pomoChips, pomoHint, pomoMore),
      field('Presence', h('div', { class: 'fs-row fs-pres-row' }, presSeg, presStreak), presHint, presCard.el, winRow),
      bestLine,
      field('Sound', soundChips, volume, spotify, soundHint),
      h('div', { class: 'magic-grid' },
        field('Hook', hookSeg, hookHint),
        onyx.isPhone ? field('At the stop', h('small', { class: 'fs-hint' }, 'This phone rings its alarm at the hard stop, even with the screen off, until you answer it.'))
          : field('Reach my phone at the stop', reachSeg, reachHint)),
      h('div', { class: 'magic-grid' },
        field('Soft check-in', ceiling, h('small', { class: 'fs-hint' }, 'A chime asks: keep going, or stop here?')),
        field('Body check', body, h('small', { class: 'fs-hint' }, 'A quiet nudge: water, shoulders, eyes.'))),
      field('Break ideas', breakIn, h('small', { class: 'fs-hint' }, 'Your own, separated by commas: the body check shows them in turn, instead of the usual ones.')),
      field('Pre-flight', preflight),
      quickBox,
      h('div', { class: 'magic-foot' }, h('button', { class: 'btn ghost', onclick: () => closeSettings() }, 'Cancel'), start)));
    $('#modal').replaceChildren(sheet);
    $('#modal').hidden = false;
    drawStop();
    drawPomo();
    drawPresence();
    drawSound(false);
    drawHook();
    drawReach();
    if (!MOBILE) setTimeout(() => (first.value ? start : first).focus({ preventScroll: true }), 50); // no keyboard over the setup on a phone
    if (hammer && !first.value.trim() && steps.length < 2) breakItDown();
  }

  // ---- the focus screen

  function startFocus(cfg) {
    const now = Date.now();
    focus.s = { ...cfg, startedAt: now, nextAsk: OnyxFocus.nextCeiling(now, cfg.ceiling.minutes), captured: 0, stepSince: now, phase: 'focus' };
    focus.held = [];
    document.body.classList.add('focus-on');
    closePopover();
    playNoise(cfg.sound.kind, cfg.sound.volume);
    if (cfg.sound.link) onyx.open(cfg.sound.link).catch(() => {});
    onyx.launcher?.focus?.({ goal: cfg.goal, startedAt: now, plannedEnd: cfg.plannedEnd }); // on the phone's home and lock screen too
    onyx.focusStart?.({ startedAt: now, plannedEnd: cfg.plannedEnd, goal: cfg.goal, escalate: cfg.escalate })
      .then((r) => { if (r?.warning) toast(r.warning, 'error'); })
      .catch((err) => { if (cfg.escalate) toast(`Your phone will not be reached: ${err.message}`, 'error'); });
    buildFocusScreen();
    if (cfg.presence) startPresence();
    clearInterval(focus.timer);
    focus.timer = setInterval(tickFocus, 1000);
    tickFocus();
    // On the phone: the screen stays on, and the hard stop is handed to Android's alarm clock.
    if (onyx.isPhone) keepAwake(true);
    handAlarms(nextRun.items);
  }

  /** Keeps the screen on while a session runs (asked again when the app comes back to the front). */
  const wake = { lock: null, want: false };
  async function keepAwake(on) {
    wake.want = on;
    try {
      if (on && !wake.lock && navigator.wakeLock) {
        wake.lock = await navigator.wakeLock.request('screen');
        wake.lock.addEventListener?.('release', () => { wake.lock = null; });
      } else if (!on && wake.lock) { await wake.lock.release(); wake.lock = null; }
    } catch { wake.lock = null; /* not offered here: the session runs anyway */ }
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && wake.want) keepAwake(true); });

  // ---- presence: the camera (on the PC) or the phone's place (on a phone) sees you stay with it.
  // Each working period stayed with all the way through adds a flame to the streak; only leaving
  // counts, never fidgeting (the rules are focus-plan.js's). The camera runs in its own sealed page,
  // presence/presence.html, which cannot reach the internet: this window hears only "in view" or not.

  /** The streak's flame: a filled two-tone mark (the line icons are strokes only). */
  function flameMark(cls = '') {
    const el = h('span', { class: `flame-mark${cls ? ` ${cls}` : ''}`, 'aria-hidden': 'true' });
    el.innerHTML = '<svg viewBox="0 0 24 24"><path class="o" d="M12 2.3c.7 3-.6 4.9-2.1 6.5C8.4 10.4 6.8 12.3 6.8 15c0 3.2 2.3 5.8 5.2 5.8s5.2-2.6 5.2-5.8c0-2.6-1.3-4.5-2.5-5.8.1 1.8-.6 3-1.8 3.4.5-3.4-.1-7-.9-10.3z"/><path class="i" d="M12 12.4c.4 1.5-.4 2.4-1 3.1-.5.6-.9 1.2-.9 2 0 1.2.9 2.2 1.9 2.2s1.9-1 1.9-2.2c0-1.5-.9-2.7-1.9-5.1z"/></svg>'; // constant markup
    return el;
  }

  /** What presence looks at, where, and what Onyx keeps: shown wherever it can be turned on. */
  const PRIVACY_POINTS = {
    camera: [
      ['Checked right here, on this PC', 'Each frame is looked at for an instant, in memory, then thrown away.'],
      ['Never recorded, saved or uploaded', 'The camera runs in a sealed part of Onyx that is blocked from the internet.'],
      ['All Onyx keeps: here or away', 'No picture of you, ever. Only how each round went.'],
    ],
    location: [
      ['Checked right here, on this phone', 'Onyx only compares where the phone is with where it was when you started.'],
      ['Never saved or sent', 'No map, address or coordinates are kept, and none leave the phone.'],
      ['All Onyx keeps: here or moved away', 'Only how each round went.'],
    ],
  };

  function presenceErrorText(mode, what) {
    if (mode === 'camera') {
      return what === 'no-camera' ? 'No camera found on this PC.'
        : what === 'model' ? 'The presence check could not start on this PC.'
        : 'Onyx can\'t use the camera. In Windows: Settings → Privacy & security → Camera → let desktop apps use your camera.';
    }
    return what === 'denied' ? 'Location is off for Onyx: Settings → Apps → Onyx Calendar → Permissions → Location.'
      : 'This phone can\'t tell where it is right now. Try near a window.';
  }

  /**
   * The privacy card: a badge, three plain promises, and the path the picture takes (camera → this
   * PC → "here or away", the internet sealed off). With `preview`, the camera's own live view sits
   * beside it, so you see exactly what it sees. `show(message)` sets the status line.
   */
  function privacyCard(mode, { preview = false } = {}) {
    const cam = mode === 'camera';
    const status = h('div', { class: 'pc-status', 'data-state': 'start' });
    const box = preview ? h('div', { class: `pc-preview${cam ? '' : ' place'}` }, cam ? null : h('div', { class: 'pc-place' }, icon('pin')), status) : null;
    const el = h('div', { class: 'privacy-card' },
      h('div', { class: 'pc-main' },
        box,
        h('div', { class: 'pc-text' },
          h('div', { class: 'pc-badge' }, icon('shield'), 'Private by design'),
          h('b', { class: 'pc-title' }, cam ? 'Your camera stays on this PC' : 'Your location stays on this phone'),
          h('ul', { class: 'pc-points' }, PRIVACY_POINTS[mode].map(([t, d]) =>
            h('li', null, icon('check'), h('span', null, h('b', null, t), h('small', null, d))))))),
      h('div', { class: 'pc-flow', role: 'img', 'aria-label': cam ? 'Camera, to this PC, to here or away. The internet is sealed off.' : 'Location, to this phone, to here or moved away. Nothing is sent.' },
        h('span', { class: 'pc-node' }, icon(cam ? 'camera' : 'pin'), cam ? 'Camera' : 'Location'),
        h('i', { class: 'pc-arrow' }),
        h('span', { class: 'pc-node strong' }, icon(cam ? 'monitor' : 'device'), cam ? 'This PC' : 'This phone'),
        h('i', { class: 'pc-arrow' }),
        h('span', { class: 'pc-node' }, cam ? '"here" or "away"' : '"here" or "moved"'),
        h('span', { class: 'pc-node off' }, icon('cloudoff'), cam ? 'Internet: sealed off' : 'Nothing sent')));
    const show = (m) => {
      const state = !m ? 'start' : m.type === 'error' ? 'error' : m.type === 'look' ? (m.seen ? 'seen' : 'unseen') : m.type === 'place' ? 'seen' : 'start';
      status.dataset.state = state;
      status.textContent = state === 'error' ? presenceErrorText(mode, m.what)
        : state === 'seen' ? (cam ? 'In view' : `This is your spot (to within ${Math.max(5, Math.round(m.accuracy || 0))} m)`)
        : state === 'unseen' ? 'Not in view: sit where you work'
        : cam ? 'Starting the camera…' : 'Finding this spot…';
    };
    show(null);
    return { el, box, show };
  }

  /** The camera's sealed page in `container`, its messages to `onMsg`. `.stop()` turns the camera off. */
  function openPresenceFrame(container, preview, onMsg) {
    const frame = h('iframe', { class: `pres-frame${preview ? '' : ' hidden'}`, allow: 'camera *', tabindex: '-1', // '*': the page is Onyx's own, but a file:// origin never matches 'self'
      title: 'Camera presence, checked on this PC only', src: `presence/presence.html${preview ? '?preview' : ''}` });
    const listen = (e) => { if (e.source && e.source === frame.contentWindow && e.data?.source === 'onyx-presence') onMsg(e.data); };
    addEventListener('message', listen);
    container.append(frame);
    return {
      stop() {
        removeEventListener('message', listen);
        try { frame.contentWindow?.postMessage({ cmd: 'stop' }, '*'); } catch { /* gone already */ }
        frame.remove(); // the page goes, and the camera with it
      },
    };
  }

  /** Where the phone is, as it changes: `onFix({ lat, lng, accuracy })`. Held in memory only. `.stop()` ends it. */
  function watchPlace(onFix, onError) {
    if (!navigator.geolocation) { onError?.({ code: 2 }); return { stop() {} }; }
    const id = navigator.geolocation.watchPosition(
      (pos) => onFix({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy }),
      (err) => onError?.(err), { enableHighAccuracy: true, maximumAge: 10000, timeout: 60000 });
    return { stop: () => navigator.geolocation.clearWatch(id) };
  }

  function startPresence() {
    const s = focus.s, cfg = s.presence;
    s.pres = OnyxFocus.presenceStart(cfg.mode, Date.now(), { streak: cfg.streak, best: cfg.best });
    s.presLive = { seen: null, error: null, anchor: null, backAt: 0, off: false };
    for (const tier of Object.keys(WIN_SOUNDS)) loadWin(tier); // ready the moment one is won
    const look = (seen) => {
      const ev = OnyxFocus.presenceSee(s.pres, Date.now(), seen);
      if (ev === 'back') s.presLive.backAt = Date.now();
      drawFlame();
    };
    if (cfg.mode === 'camera') {
      focus.presFrame = openPresenceFrame(focus.el, false, (m) => {
        if (focus.s !== s || s.presLive.off) return;
        if (m.type === 'look') { s.presLive.seen = m.seen; s.presLive.error = null; look(m.seen); }
        else if (m.type === 'error') { s.presLive.error = m.what; drawFlame(); }
      });
    } else {
      focus.placeWatch = watchPlace((fix) => {
        if (focus.s !== s || s.presLive.off) return;
        const L = s.presLive;
        // Where the session began: the surest fix of its first two minutes (one nearby, not a move).
        if (fix.accuracy <= 150 && (!L.anchor || (Date.now() - s.startedAt < 2 * 60000 && fix.accuracy < L.anchor.accuracy && OnyxFocus.inPlace(L.anchor, fix)))) L.anchor = fix;
        const here = OnyxFocus.inPlace(L.anchor, fix);
        if (here == null) return;
        L.seen = here;
        L.error = null;
        look(here);
      }, (err) => {
        if (focus.s !== s) return;
        s.presLive.error = err.code === 1 ? 'denied' : 'place';
        drawFlame();
      });
    }
  }

  function stopPresence() {
    focus.presFrame?.stop();
    focus.placeWatch?.stop();
    focus.presFrame = focus.placeWatch = null;
  }

  /** The session's presence is over (once): the camera or the place check stops; the last round is judged if it ran to the stop. */
  function finishPresence(complete) {
    const s = focus.s;
    if (!s?.pres || s.presDone) return null;
    s.presDone = true;
    stopPresence();
    markPresenceOff();
    return s.presLive.off ? null : OnyxFocus.presenceEnd(s.pres, Date.now(), complete);
  }

  function turnPresenceOff() {
    const s = focus.s;
    if (!s?.pres || s.presLive.off) return;
    stopPresence();
    s.presLive.off = true;
    s.pres.period = null; // the round running is not judged, either way
    markPresenceOff();
    drawFlame();
  }

  /** The top bar's chip says so as soon as the camera (or the place check) is off. */
  function markPresenceOff() {
    const chip = focus.parts?.privacy;
    if (!chip || !focus.s?.presence) return;
    chip.classList.add('off');
    chip.querySelector('.lbl').textContent = focus.s.presence.mode === 'camera' ? 'Camera off' : 'Place check off';
  }

  /** The top bar's reminder that the camera is on, and only here: it opens the privacy card. */
  function presenceChip(mode) {
    const cam = mode === 'camera';
    return h('button', { class: 'fs-privacy', title: 'What presence looks at, and what Onyx keeps', onclick: (e) => togglePrivacyPop(e.currentTarget) },
      h('i', { class: 'dot' }), icon(cam ? 'camera' : 'pin'), h('span', { class: 'lbl' }, cam ? 'Camera on · this PC only' : 'Place check · this phone only'), icon('lock'));
  }

  function togglePrivacyPop(chip) {
    const s = focus.s;
    const old = focus.el.querySelector('.fs-privacy-pop');
    if (old) { old.remove(); return; }
    const mode = s.presence.mode;
    const pop = h('div', { class: 'fs-privacy-pop', role: 'dialog', 'aria-label': 'Presence and your privacy' },
      privacyCard(mode).el,
      h('div', { class: 'pop-actions' },
        !s.presLive?.off && h('button', { class: 'btn', onclick: () => { turnPresenceOff(); pop.remove(); } }, mode === 'camera' ? 'Turn the camera off' : 'Stop checking my place'),
        h('button', { class: 'btn primary', onclick: () => pop.remove() }, 'OK')));
    const r = chip.getBoundingClientRect();
    pop.style.top = `${Math.round(r.bottom + 8)}px`;
    pop.style.right = `${Math.max(12, Math.round(innerWidth - r.right))}px`;
    focus.el.append(pop);
  }

  /** The flame under the timer: the streak, and what this round needs (or that a break is free). */
  function flameWidget() {
    const q = { n: h('b', { class: 'n' }), small: h('small'), text: h('span') };
    const el = h('div', { class: 'fs-flame', 'data-state': 'start' },
      h('div', { class: 'fl-mark', title: 'Your streak: working periods in a row you stayed with all the way through' }, flameMark(), q.n),
      h('div', { class: 'fl-t', role: 'status' }, q.small, q.text));
    el.q = q;
    return el;
  }

  function drawFlame(now = Date.now()) {
    const s = focus.s, p = focus.parts;
    if (!s?.pres || !p?.flame || s.phase !== 'focus') return;
    const P = s.pres, L = s.presLive, q = p.flame.q, cam = s.presence.mode === 'camera';
    const per = P.period, cur = p.period;
    let state, small, text;
    if (L.off) [state, small, text] = ['off', cam ? 'Camera off' : 'Place check off', 'No flames from here on this session. Your streak is kept.'];
    else if (L.error) [state, small, text] = ['paused', 'Paused', presenceErrorText(s.presence.mode, L.error)];
    else if (L.seen == null) [state, small, text] = ['start', 'Starting', cam ? 'Starting the camera…' : 'Finding this spot…'];
    else if (!per) [state, small, text] = ['rest', 'Break', 'Walk away freely: breaks never count.'];
    else if (per.ok === false) [state, small, text] = ['out', 'This round\'s flame is out', P.away ? 'You stepped away. The next round starts a new streak.' : 'Welcome back. The next round starts a new streak.'];
    else if (P.away) [state, small, text] = ['away', 'Away', 'Come back now and this round still counts.'];
    else if (P.outSince && now - P.outSince > 45000) [state, small, text] = ['unsure', cam ? 'Out of view' : 'On the move?', cam ? 'Still there? Stay in view to keep this round\'s flame.' : 'Stay put to keep this round\'s flame.'];
    else [state, small, text] = ['work', L.backAt && now - L.backAt < 6000 ? 'Welcome back' : cam ? 'In view' : 'In place',
      cur?.end ? `Stay with it to ${fmtTime(new Date(cur.end))} for a flame` : 'Stay with it for a flame'];
    p.flame.dataset.state = state;
    q.n.textContent = String(P.streak);
    if (q.small.textContent !== small) q.small.textContent = small;
    if (q.text.textContent !== text) q.text.textContent = text;
  }

  // The win sounds: real recordings, layered (assets/sounds; credits in the README). A common drop is
  // a short rising chord; an epic, the cash register's cha-ching into a brass fanfare; a jackpot, the
  // cha-ching into a slot machine's jackpot bells with coins pouring out. Levels: dB at playback.
  const WIN_SOUNDS = { common: ['win-common.flac', -11], epic: ['win-epic.flac', -7.5], jackpot: ['win-jackpot.flac', -5.5] };
  const winBufs = {};
  function loadWin(tier) {
    const [file] = WIN_SOUNDS[tier];
    try {
      const ctx = chime.ctx || (chime.ctx = new AudioContext());
      winBufs[file] ||= fetch(`assets/sounds/${file}`).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b));
      winBufs[file].catch(() => { delete winBufs[file]; });
      return winBufs[file];
    } catch { return Promise.reject(new Error('No sound')); }
  }
  function playWin(tier) {
    const [, db] = WIN_SOUNDS[tier] || WIN_SOUNDS.common;
    loadWin(tier).then((buf) => {
      const ctx = chime.ctx;
      ctx.resume?.();
      const src = ctx.createBufferSource(), g = ctx.createGain();
      src.buffer = buf;
      g.gain.value = Math.pow(10, db / 20);
      src.connect(g).connect(ctx.destination);
      src.start();
      // The noise steps back while a big win plays, then returns.
      if (tier !== 'common' && noise.gain) {
        const t = ctx.currentTime, gain = noise.gain.gain, level = gain.value;
        gain.setTargetAtTime(level * 0.3, t, 0.08);
        gain.setTargetAtTime(level, t + Math.max(0.5, buf.duration - 0.6), 0.5);
      }
    }).catch(() => { /* the flame still shows */ });
  }

  /**
   * A flame won: the streak's count bumps, the win sounds, and the drop shows. A common drop rises
   * small from the flame; an epic fills the middle of the screen in violet; a jackpot takes the
   * whole screen in gold, with sparks. None of it stops you working (it lets clicks through).
   */
  function celebrate(ev) {
    const s = focus.s, p = focus.parts;
    const tier = ev.tier || 'common';
    if (s?.presence?.winSound !== false) playWin(tier);
    if (!p || !focus.el) return;
    if (p.flame) {
      p.flame.q.n.textContent = String(ev.streak);
      p.flame.classList.remove('bump');
      void p.flame.offsetWidth; // the bump plays again
      p.flame.classList.add('bump');
    }
    const label = { common: 'Flame', epic: 'Epic flame', jackpot: 'Jackpot' }[tier];
    const sub = `${ev.streak} in a row${ev.record ? ' · a new best' : ''}`;
    const sparks = tier === 'jackpot' ? Array.from({ length: 30 }, (_, i) => h('i', { class: 'spark', css: {
      '--x': `${Math.round(Math.random() * 100)}vw`, '--d': `${(Math.random() * 1.6).toFixed(2)}s`, '--t': `${(2.4 + Math.random() * 2.2).toFixed(2)}s`, '--s': (0.5 + Math.random() * 0.9).toFixed(2), '--h': String(38 + (i % 3) * 8) } })) : [];
    const drop = h('div', { class: `fs-drop ${tier}`, role: 'status', 'aria-label': `${label}! ${sub}` },
      tier !== 'common' && h('div', { class: 'fs-drop-rays' }), ...sparks,
      h('div', { class: 'fs-drop-card' }, flameMark('big'), h('b', null, tier === 'common' ? '+1' : label), h('small', null, tier === 'common' ? 'Flame' : sub)));
    (tier === 'common' && p.flame ? p.flame : focus.el).append(drop);
    setTimeout(() => drop.remove(), { common: 2400, epic: 4400, jackpot: 7800 }[tier]);
  }

  /** In the wind-down: the flames this session, the streak, and that the camera (or place check) is off. */
  function flameSummary(s) {
    const P = s.pres, got = P.periods.filter((x) => x.ok === true);
    const epic = got.filter((x) => x.tier === 'epic').length, jack = got.filter((x) => x.tier === 'jackpot').length;
    const cam = s.presence.mode === 'camera';
    const extras = [jack && `${jack} ${jack === 1 ? 'jackpot' : 'jackpots'}`, epic && `${epic} epic`].filter(Boolean).join(', ');
    return h('div', { class: 'fs-flames-sum' }, flameMark(),
      h('div', null,
        h('b', null, got.length ? `+${got.length} ${got.length === 1 ? 'flame' : 'flames'}` : 'No flames this time'),
        h('span', null, ` · streak ${P.streak}${P.best ? `, best ${P.best}` : ''}${extras ? ` · ${extras}` : ''}`),
        h('small', null, icon('lock'), cam ? 'The camera is off. Nothing was recorded, saved or sent.' : 'The place check is off. No location was kept or sent.')));
  }

  function buildFocusScreen() {
    const s = focus.s;
    const p = {
      disc: h('div', { class: 'fs-disc', 'aria-hidden': 'true' }),
      left: h('div', { class: 'fs-left' }),
      until: h('div', { class: 'fs-until' }),
      step: h('div', { class: 'fs-step' }),
      now: h('div', { class: 'fs-label' }, 'Now'),
      goal: h('div', { class: 'fs-goal' }, s.goal),
      hook: h('div', { class: 'fs-hook' }),
      list: h('ol', { class: 'fs-ticks' }),
      parked: h('small', { class: 'fs-parked' }),
      ceiling: h('div', { class: 'fs-ceiling', hidden: true }),
      body: h('div', { class: 'fs-body', hidden: true, role: 'status' }),
      buddy: bodyDouble(),
      sound: h('button', { class: 'icon-btn', onclick: () => (MOBILE ? openSoundMenu() : toggleSound()) }),
      sounds: h('div', { class: 'fs-sounds', role: 'menu', 'aria-label': 'Sound' }),
      pomo: h('div', { class: 'fs-pomo', hidden: true }),
      flame: s.presence ? flameWidget() : null,
      privacy: s.presence ? presenceChip(s.presence.mode) : null,
    };
    const capture = h('input', { type: 'text', class: 'fs-capture-in', spellcheck: true, placeholder: 'Not now: park a stray thought for later, and press Enter' });
    capture.addEventListener('keydown', async (e) => {
      if (e.key !== 'Enter' || !capture.value.trim()) return;
      const title = capture.value.trim();
      capture.value = '';
      try {
        await onyx.createTask({ title, inbox: 'hyperfocus' });
        s.captured++;
        p.parked.textContent = `${s.captured} parked in Adaptive Add for later`;
        loadTasks(true);
      } catch (err) {
        capture.value = title;
        p.parked.textContent = err.message;
      }
    });
    const addStep = h('input', { type: 'text', class: 'fs-addstep', spellcheck: true, placeholder: '+ a step' });
    addStep.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || !addStep.value.trim()) return;
      s.steps.push({ text: addStep.value.trim(), done: false });
      addStep.value = '';
      drawFocusSteps();
    });
    p.disc.append(h('div', { class: 'fs-disc-in' }, p.left, p.until));
    focus.el = h('div', { class: 'focus-screen', role: 'dialog', 'aria-label': 'Hyperfocus', css: { '--c': s.entry.color || 'var(--accent)' } },
      h('div', { class: 'fs-top' }, icon('target'), h('b', null, 'Hyperfocus'),
        h('span', { class: 'fs-top-stop' }, `Hard stop ${fmtTime(new Date(s.plannedEnd))}${s.escalate ? ' · your phone too' : ''}`),
        h('span', { class: 'grow' }), p.privacy, p.sound,
        h('button', { class: 'btn', title: 'End the session now (you still leave a note of where you are)', onclick: () => exitFocus('early') }, 'Stop now')),
      h('div', { class: 'fs-main' },
        h('div', { class: 'fs-side' }, p.disc, p.buddy, p.flame), // the timer, with the study companion working under it (and the streak)
        h('div', { class: 'fs-text' },
          h('div', { class: 'fs-label' }, 'Goal'), p.goal,
          p.now, p.step,
          s.ifThen && h('div', { class: 'fs-ifthen' }, s.ifThen),
          p.pomo,
          p.hook,
          p.list, addStep)),
      h('div', { class: 'fs-capture' }, capture, p.parked),
      p.ceiling, p.body,
      // A way straight out: a small grey X in the top right corner, shown as the pointer comes near (always on a phone).
      h('div', { class: 'fs-corner' },
        h('button', { class: 'fs-close', title: 'Leave Hyperfocus now', 'aria-label': 'Leave Hyperfocus', onclick: () => leaveFocus() }, icon('x'))),
      // The sound, changed without leaving: a small grey menu in the bottom left corner, shown as the
      // pointer comes near (on a phone, the bell at the top opens it).
      p.sounds);
    focus.parts = p;
    const corner = focus.el.querySelector('.fs-corner');
    focus.el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      corner.classList.toggle('near', e.clientX > innerWidth - 180 && e.clientY < 120);
      // The sound menu: near the bottom left corner, or still over the menu once it is open.
      const m = p.sounds, r = m.getBoundingClientRect();
      const over = m.classList.contains('near') && e.clientX < r.right + 40 && e.clientY > r.top - 40;
      m.classList.toggle('near', focus.s?.phase === 'focus' && ((e.clientX < 240 && e.clientY > innerHeight - 170) || over));
    });
    focus.el.addEventListener('pointerleave', () => { corner.classList.remove('near'); p.sounds.classList.remove('near'); });
    drawFocusSteps();
    drawSoundButton();
    drawSoundMenu();
    document.body.append(focus.el);
    syncBuddy();
    // Ready to type on the PC; on a phone that would bring the keyboard up over the session, so it waits for a tap.
    if (!MOBILE) setTimeout(() => capture.focus({ preventScroll: true }), 60);
  }

  /**
   * Body doubling: a study companion (a cat in headphones at a laptop) working in the corner the whole session.
   * It builds as the session goes: calm for the first third, caffeine for the second, a total physics breakdown
   * for the last (OnyxFocus.catPhase), each a loop, with a short clip into the next once the loop playing ends.
   * Its videos carry their own see-through parts (colour on the left half, premultiplied; how solid each pixel is
   * on the right), put together here with WebGL, so it sits on the screen's own background. Always muted, never
   * in the way of a click. The videos are not on the page: catStop lets them go when the session ends.
   */
  function bodyDouble() {
    const canvas = h('canvas', { class: 'bodydouble', width: 800, height: 800, 'aria-hidden': 'true' });
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
    canvas.cat = { canvas, gl, at: null, due: 1, key: null, cur: null, run: false, videos: {}, shown: -1 };
    if (!gl) return canvas; // no WebGL: no cat, rather than one in a black box (syncBuddy keeps it hidden)
    const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER,
      'attribute vec2 p; varying vec2 u; void main() { u = vec2((p.x + 1.0) * 0.5, (1.0 - p.y) * 0.5); gl_Position = vec4(p, 0.0, 1.0); }'));
    // The matte (right half) says how solid each pixel is; the colour (left half) is kept within it, which takes
    // away the faint fringe the video's coarser colour leaves at hard edges.
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER,
      'precision mediump float; uniform sampler2D t; varying vec2 u; void main() { float a = texture2D(t, vec2(0.5 + u.x * 0.5, u.y)).r;'
      + ' gl_FragColor = vec4(min(texture2D(t, vec2(u.x * 0.5, u.y)).rgb, vec3(a)), a); }'));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return canvas;
  }

  /** One of the cat's clips, ready to play (made when first wanted). */
  function catVideo(cat, name) {
    if (cat.videos[name]) return cat.videos[name];
    const v = document.createElement('video');
    Object.assign(v, { muted: true, playsInline: true, preload: 'auto', disablePictureInPicture: true });
    v.setAttribute('muted', '');
    v.addEventListener('ended', () => { if (cat.cur === v) catOpen(cat, OnyxFocus.catNext(cat.at, cat.due)); });
    for (const type of ['loadeddata', 'seeked']) v.addEventListener(type, () => { if (cat.cur === v) catDraw(cat, true); });
    v.src = `assets/${name}.mp4`;
    cat.videos[name] = v;
    return v;
  }

  /** Draws the clip's frame now showing (only a new one, unless `force`). */
  function catDraw(cat, force) {
    const v = cat.cur, gl = cat.gl;
    if (!v || !gl || v.readyState < 2 || (!force && v.currentTime === cat.shown)) return;
    cat.shown = v.currentTime;
    gl.viewport(0, 0, cat.canvas.width, cat.canvas.height);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  /** Plays a clip ({ phase, intro }) from its start. The clip that would come after it is made ready; the rest are let go. */
  function catOpen(cat, at) {
    cat.at = at;
    const name = OnyxFocus.catClip(at), next = OnyxFocus.catClip(OnyxFocus.catNext(at, 3));
    for (const [n, v] of Object.entries(cat.videos)) {
      if (n === name || n === next) continue;
      v.pause();
      v.removeAttribute('src');
      v.load();
      delete cat.videos[n];
    }
    const v = catVideo(cat, name);
    catVideo(cat, next);
    if (cat.cur && cat.cur !== v) cat.cur.pause();
    cat.cur = v;
    v.loop = !at.intro && cat.due <= at.phase; // a loop goes round by itself until the next phase is due
    if (v.currentTime) v.currentTime = 0;
    cat.shown = -1;
    catPlay(cat);
  }

  function catPlay(cat) {
    const v = cat.cur;
    if (!v) return;
    if (!cat.run) { v.pause(); catDraw(cat, true); return; }
    v.play().catch(() => {}); // a refused play leaves it still
    if (cat.frames) return;
    // Each new frame, drawn as the screen refreshes (it waits while the clip is paused or the session is gone).
    const tick = () => {
      if (!cat.run || !cat.cur) { cat.frames = 0; return; }
      catDraw(cat);
      cat.frames = requestAnimationFrame(tick);
    };
    cat.frames = requestAnimationFrame(tick);
  }

  /** The session is over: its clips are let go. */
  function catStop(cat) {
    if (!cat) return;
    cat.run = false;
    cancelAnimationFrame(cat.frames || 0);
    cat.frames = 0;
    for (const v of Object.values(cat.videos)) { v.pause(); v.removeAttribute('src'); v.load(); }
    cat.videos = {};
    cat.cur = null;
  }

  const stillMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  /**
   * The cat's phase and playing, each second and as the window shows or hides: it plays only while the session is
   * on screen and the window can be seen; with reduced motion it shows its phase's first frame. A later phase waits
   * for the loop playing to end (then its intro plays); a session made longer never takes it back a phase.
   */
  function syncBuddy() {
    const cat = focus.parts?.buddy?.cat, s = focus.s;
    if (!cat) return;
    const show = s?.phase === 'focus' || s?.phase === 'exit';
    cat.canvas.hidden = !show || !cat.gl;
    if (!cat.gl || !s) return;
    const due = OnyxFocus.catPhase(s.startedAt, s.plannedEnd, Date.now());
    cat.run = show && !stillMotion() && document.visibilityState === 'visible' && !window.onyxHidden;
    if (cat.key !== s.startedAt) {
      cat.key = s.startedAt;
      cat.due = due;
      catOpen(cat, { phase: due, intro: false }); // a session opened part way through starts in its phase
      return;
    }
    if (due > cat.due) {
      cat.due = due;
      if (!cat.run) return catOpen(cat, { phase: due, intro: false }); // still: straight to the new phase's first frame
      if (!cat.at.intro && cat.cur) cat.cur.loop = false; // this loop plays to its end, then on to the next phase
    }
    if (!cat.run && stillMotion() && cat.cur && cat.cur.currentTime) cat.cur.currentTime = 0;
    catPlay(cat);
  }
  document.addEventListener('visibilitychange', syncBuddy);
  window.addEventListener('onyx-visibility', syncBuddy);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change', syncBuddy);

  function drawFocusSteps() {
    const s = focus.s, p = focus.parts;
    const cur = OnyxFocus.currentStep(s.steps);
    // No steps at all: the goal is the one thing on screen, large.
    p.now.hidden = p.step.hidden = !s.steps.length;
    p.goal.classList.toggle('alone', !s.steps.length);
    p.step.textContent = cur ? cur.text : 'Every step done. Keep going, or stop here.';
    p.list.hidden = s.steps.length < 2;
    p.list.replaceChildren(...s.steps.map((st) => h('li', { class: `${st.done ? 'done' : ''}${st === cur ? ' cur' : ''}`, onclick: () => {
      st.done = !st.done;
      if (st.done) doneSound();
      if (st.blockTask && s.entry.src) onyx.tickBlockTask?.(s.entry.src.id, st.blockTask, st.done).catch(() => {}); // ticked in the block too
      s.stepSince = Date.now(); // a new step: the race starts again
      drawFocusSteps();
      tickFocus();
    } }, h('span', { class: 'box' }), h('span', { class: 't' }, st.text))));
  }

  function drawSoundButton() {
    const s = focus.s, on = !!noise.src;
    const name = SOUNDS.find(([k]) => k === s.sound.kind)?.[1] || 'Sound';
    focus.parts.sound.replaceChildren(icon(on ? 'bell' : 'bell-off'));
    focus.parts.sound.title = s.sound.kind === 'none' ? 'Silence: no sound for this session' : s.sound.kind === 'spotify' ? 'Playing in Spotify: pause it there'
      : on ? `${name} on. Click to pause it` : `${name} paused. Click to play it`;
    focus.parts.sound.disabled = !MOBILE && (s.sound.kind === 'none' || s.sound.kind === 'spotify');
    if (MOBILE) focus.parts.sound.title = 'Sound';
  }
  function toggleSound() {
    const s = focus.s;
    if (noise.src) stopNoise(); else playNoise(s.sound.kind, s.sound.volume);
    drawSoundButton();
    drawSoundMenu();
  }

  /** The sound menu: each sound (Spotify when a playlist is known), the one playing ticked, and the volume. */
  function drawSoundMenu() {
    const s = focus.s, m = focus.parts?.sounds;
    if (!s || !m) return;
    const link = s.sound.link || readFocusPrefs().spotify;
    const opts = SOUNDS.filter(([k]) => k !== 'spotify' || link).map(([k, name]) => {
      const on = s.sound.kind === k;
      const paused = on && k !== 'none' && k !== 'spotify' && !noise.src;
      return h('button', { class: `fs-sound${on ? ' on' : ''}`, role: 'menuitemradio', 'aria-checked': String(on), onclick: () => pickSound(k) },
        h('span', { class: 'dot' }), name, paused && h('small', null, 'paused'));
    });
    const vol = h('input', { type: 'range', min: 0, max: 100, value: s.sound.volume ?? 35, 'aria-label': 'Volume', title: 'Volume' });
    vol.addEventListener('input', () => {
      s.sound.volume = +vol.value;
      if (s.sound.kind !== 'none' && s.sound.kind !== 'spotify') playNoise(s.sound.kind, s.sound.volume);
      drawSoundButton();
    });
    vol.addEventListener('change', () => { saveFocusPrefs({ ...readFocusPrefs(), volume: s.sound.volume }); drawSoundMenu(); });
    m.replaceChildren(h('div', { class: 'fs-sounds-head' }, icon('bell'), 'Sound'), ...opts,
      !['none', 'spotify'].includes(s.sound.kind) && h('label', { class: 'fs-sounds-vol' }, icon('bell-off'), vol, icon('bell')));
  }

  /** Changes the sound now (and for the next session): a noise plays, Silence stops it, Spotify opens the playlist. */
  function pickSound(kind) {
    const s = focus.s;
    if (!s) return;
    s.sound.kind = kind;
    if (kind === 'spotify') {
      stopNoise();
      const link = s.sound.link || readFocusPrefs().spotify;
      if (link) { s.sound.link = link; onyx.open(link).catch(() => {}); }
    } else {
      if (kind !== 'none' && !s.sound.volume) s.sound.volume = 35; // picked at zero: give it a volume to be heard
      playNoise(kind, s.sound.volume);
    }
    saveFocusPrefs({ ...readFocusPrefs(), sound: kind, volume: s.sound.volume });
    drawSoundButton();
    drawSoundMenu();
    if (MOBILE) focus.parts.sounds.classList.remove('open');
  }

  /** On a phone (no pointer to come near): the bell opens and closes the menu. */
  function openSoundMenu() {
    const m = focus.parts?.sounds;
    if (!m || focus.s?.phase !== 'focus') return;
    drawSoundMenu();
    // Just under the top row, whatever its height (it wraps on a narrow phone), so Stop now stays in reach.
    m.style.top = `${Math.round(focus.el.querySelector('.fs-top').getBoundingClientRect().bottom + 8)}px`;
    m.classList.toggle('open');
  }

  function tickFocus() {
    const s = focus.s;
    if (!s || !focus.parts) return;
    syncBuddy(); // the cat's phase
    const now = Date.now(), p = focus.parts;
    if (s.phase === 'wind') return tickWindDown();
    if (s.phase !== 'focus') return;
    if (now >= s.plannedEnd) { exitFocus('hard'); return; }
    const left = s.plannedEnd - now;
    p.disc.style.setProperty('--timer-p', Math.max(0, Math.min(1, left / (s.plannedEnd - s.startedAt))).toFixed(4));
    p.left.textContent = left >= 3600000 ? shortCount(left) : countdown(left).replace(/^00m /, '');
    p.until.textContent = `until ${fmtTime(new Date(s.plannedEnd))}`;
    drawFocusPomodoro(now);
    // Presence: the period running is followed; a flame when one is stayed with to its end.
    if (s.pres && !s.presLive.off) {
      const ev = OnyxFocus.presencePeriod(s.pres, now, p.period);
      if (ev?.type === 'flame') celebrate(ev);
      drawFlame(now);
    }
    if (s.hook === 'race') {
      const raceLeft = s.stepSince + FOCUS_RACE_MIN * 60000 - now;
      p.hook.textContent = raceLeft > 0 ? `Race the clock: ${countdown(raceLeft)} to beat for this step` : `Past the ${FOCUS_RACE_MIN} minutes by ${countdown(-raceLeft)}. Tick it off and race the next one`;
      p.hook.dataset.tone = raceLeft > 0 ? (raceLeft < 60000 ? 'near' : 'calm') : 'over';
    } else if (s.hook === 'next') {
      const n = OnyxFocus.nextEntry(nextRun.items, now, s.entry.kind === 'event' ? { id: s.entry.id, start: s.entry.start } : null);
      p.hook.textContent = n ? `Next: ${n.title} at ${fmtTime(new Date(n.start))}, in ${untilText(Date.parse(n.start) - now)}` : 'Nothing else on the calendar today';
    }
    p.hook.hidden = s.hook === 'none';
    // The soft ceiling: a chime and a question, never a forced stop.
    if (s.nextAsk && now >= s.nextAsk && p.ceiling.hidden && s.plannedEnd - now > 2 * 60000) askToContinue();
    // A body check, when one is due (not with the check-in up, nor in the last three minutes).
    const bodyAt = OnyxFocus.nextBodyCheck(s.startedAt, s.body.every, s.body.shown);
    if (bodyAt && !s.body.over && now >= bodyAt) {
      if (s.plannedEnd - now < 3 * 60000) s.body.over = true; // no more this session
      else if (p.ceiling.hidden && p.body.hidden) showBodyCheck();
    }
  }

  /**
   * A pomodoro during Hyperfocus: the session's own block when it has one, else whichever pomodoro
   * is running now: a bar under the step (work or break, the round, the time to the next switch,
   * and every round as a segment). The ring stays one solid colour, draining to the hard stop.
   */
  function drawFocusPomodoro(now) {
    const s = focus.s, p = focus.parts;
    const at = new Date(now);
    const running = pomoRun.blocks.filter((e) => !pomoRun.dismissed.has(`${e.id}|${e.start}`) && pomodoroPhase(e, at));
    const ids = [s.entry.id, s.entry.src?.seriesId].filter(Boolean);
    // Rounds picked for the session itself (from its start to the hard stop) come first, then the block's own.
    const own = s.pomodoro && { id: 'hyperfocus', title: s.goal, pomodoro: s.pomodoro,
      start: new Date(s.startedAt).toISOString(), end: new Date(s.plannedEnd).toISOString() };
    const e = own || running.find((x) => ids.includes(x.id) || ids.includes(x.seriesId)) || running[0];
    const ph = e && pomodoroPhase(e, at);
    // A switch (work to break, or back): a soft chime (the only sound besides the check-in and the
    // stop), or none when the switches are set to be silent; the bar glows for a moment either way.
    if (ph && p.pomoIndex != null && p.pomoIndex !== ph.index && p.pomoKey) {
      if (!s.rounds?.silent) bodyTone();
      p.pomo.classList.remove('switched');
      void p.pomo.offsetWidth; // the glow plays again
      p.pomo.classList.add('switched');
      clearTimeout(p.pomoGlow);
      p.pomoGlow = setTimeout(() => p.pomo.classList.remove('switched'), 3200);
    }
    p.pomoIndex = ph ? ph.index : null;
    p.pomo.hidden = !ph;
    // The working period, for presence: this pomodoro chunk, or (with none) the whole session.
    p.period = ph ? { key: `${e.id}|${e.start}|${ph.index}`, work: ph.kind === 'work', end: now + ph.left } : { key: 'session', work: true, end: s.plannedEnd };
    if (!ph) { p.pomoKey = ''; return; }
    const start = Date.parse(e.start), total = (Date.parse(e.end) - start) / 60000;
    const chunks = pomodoroChunks(total, e.pomodoro);

    // The bar: built once for each block, then only its numbers change.
    const key = `${e.id}|${e.start}|${e.pomodoro.work}|${e.pomodoro.rest}|${e.pomodoro.warmup || 0}`;
    if (p.pomoKey !== key) {
      p.pomoKey = key;
      p.pomoParts = {
        kind: h('span', { class: 'fs-pomo-kind' }), round: h('span', { class: 'fs-pomo-round' }), left: h('span', { class: 'fs-pomo-left' }),
        segs: chunks.map((c) => h('i', { class: c.kind, css: { 'flex-grow': String(c.to - c.from) } }, h('b'))),
        goal: h('div', { class: 'fs-pomo-goal' }, h('small'), h('span')),
        idea: h('div', { class: 'fs-pomo-idea' }),
      };
      const q = p.pomoParts;
      p.pomo.replaceChildren(
        h('div', { class: 'fs-pomo-head' }, q.kind, q.round, q.left),
        h('div', { class: 'fs-pomo-track', 'aria-hidden': 'true' }, ...q.segs),
        q.goal, q.idea);
    }
    const q = p.pomoParts, t = (now - start) / 60000;
    const next = chunks[ph.index + 1];
    p.pomo.className = `fs-pomo ${ph.kind}${p.pomo.classList.contains('switched') ? ' switched' : ''}`;
    const warm = ph.kind === 'work' && ph.round === 1 && e.pomodoro.warmup > 0 && e.pomodoro.warmup < e.pomodoro.work;
    q.kind.textContent = ph.kind === 'work' ? (warm ? 'Warm-up' : 'Work') : 'Break';
    q.round.textContent = `Round ${ph.round} of ${ph.rounds}`;
    const secs = Math.max(0, Math.ceil(ph.left / 1000));
    const clock = `${Math.floor(secs / 60)}:${pad(secs % 60)}`;
    q.left.textContent = !next ? `${clock} to ${e.id === 'hyperfocus' ? 'the hard stop' : 'the end of the block'}` : next.kind === 'rest' ? `break in ${clock}` : `back to work in ${clock}`;
    chunks.forEach((c, i) => {
      const done = Math.max(0, Math.min(1, (t - c.from) / (c.to - c.from)));
      q.segs[i].style.setProperty('--fill', `${(done * 100).toFixed(2)}%`);
      q.segs[i].classList.toggle('cur', i === ph.index);
    });
    const idea = ph.kind === 'rest' ? (OnyxFocus.breakIdea(e.pomodoro.activities, ph.round) || OnyxFocus.breakIdea(s.breakIdeas, ph.round)) : '';
    q.idea.hidden = !idea;
    q.idea.textContent = idea ? `Try: ${idea}` : '';
    // The goal set for this round (on a break, the next one's), when the rounds are this session's own.
    const mine = e === own || ids.includes(e.id) || ids.includes(e.seriesId);
    const goal = mine ? OnyxFocus.roundGoal(s.rounds?.goals, ph.kind === 'work' ? ph.round : ph.round + 1) : '';
    q.goal.hidden = !goal;
    q.goal.classList.toggle('next', ph.kind !== 'work');
    q.goal.firstChild.textContent = ph.kind === 'work' ? 'This round' : 'Next round';
    q.goal.lastChild.textContent = goal;
  }

  /** A quiet nudge for the body: a soft note and a small card that goes by itself. */
  function showBodyCheck() {
    const s = focus.s, p = focus.parts;
    // Your own break ideas when you wrote some, otherwise the usual nudges.
    const [e, text] = s.breakIdeas?.length ? ['✨', OnyxFocus.breakIdea(s.breakIdeas, s.body.shown + 1)] : OnyxFocus.bodyCheck(s.body.shown);
    s.body.shown++;
    bodyTone();
    clearTimeout(p.bodyTimer);
    const hide = () => { clearTimeout(p.bodyTimer); p.body.classList.add('leaving'); setTimeout(() => { p.body.hidden = true; p.body.classList.remove('leaving'); }, 400); };
    p.body.replaceChildren(h('span', { class: 'e' }, e), h('span', { class: 't' }, h('small', null, 'Body check'), text),
      h('button', { class: 'icon-btn', title: 'Done', onclick: hide }, icon('check')));
    p.body.hidden = false;
    p.bodyTimer = setTimeout(hide, 30000);
  }

  function askToContinue() {
    const s = focus.s, p = focus.parts;
    const mins = Math.round((Date.now() - s.startedAt) / 60000);
    const answer = (choice) => {
      s.ceiling.asks.push({ at: new Date().toISOString(), choice });
      p.ceiling.hidden = true;
      if (choice === 'stop') exitFocus('ceiling');
      else s.nextAsk = OnyxFocus.nextCeiling(s.startedAt, s.ceiling.minutes, Date.now());
    };
    s.nextAsk = null;
    warnTone();
    p.ceiling.replaceChildren(
      h('div', { class: 'fs-ceiling-q' }, `${untilText(mins * 60000)} in. How is it going?`),
      h('small', null, `The hard stop is still ${fmtTime(new Date(s.plannedEnd))}.`),
      h('div', { class: 'fs-ceiling-row' },
        h('button', { class: 'btn primary', onclick: () => answer('keep') }, 'Keep going'),
        h('button', { class: 'btn', onclick: () => answer('stop') }, 'Stop here')));
    p.ceiling.hidden = false;
  }

  // ---- the way out: the action card with "where I am", then the wind-down

  function exitFocus(stop) {
    const s = focus.s;
    if (!s || s.phase !== 'focus') return;
    s.phase = 'exit';
    s.stop = stop;
    s.endedAt = Date.now();
    focus.parts.ceiling.hidden = true;
    focus.parts.body.hidden = true;
    focus.parts.sounds.classList.remove('near', 'open'); // the sound stops here: no menu for it
    if (stop !== 'hard') onyx.focusEnd?.().catch(() => {}); // you are here: nothing goes to the phone
    onyx.launcher?.focus?.(null);
    handAlarms(nextRun.items); // the phone's own stop alarm is taken back (or, at the stop, has rung)
    if (stop === 'hard') { focus.parts.disc.style.setProperty('--timer-p', '0'); focus.parts.left.textContent = countdown(0); }
    stopNoise();
    // Presence ends with the session: the camera goes off; a round that ran to the hard stop still wins its flame.
    const last = finishPresence(stop === 'hard');
    if (last?.type === 'flame') celebrate(last);
    focus.el.querySelector('.fs-privacy-pop')?.remove();
    const cur = OnyxFocus.currentStep(s.steps);
    showActionCard({
      kind: 'focus', key: `focus|${s.startedAt}`, title: s.goal, color: s.entry.color, start: new Date(s.endedAt).toISOString(),
      early: stop !== 'hard', nextStep: cur?.text || '',
      whenText: `${untilText(s.endedAt - s.startedAt)} of focus, since ${fmtTime(new Date(s.startedAt))}${stop === 'hard' ? '' : ` · planned to ${fmtTime(new Date(s.plannedEnd))}`}`,
      onPresent: () => onyx.focusEnd?.().catch(() => {}), // answered here: the phone is not reached
      onAction: (action, note) => finishFocus(note || {}),
    });
  }

  /** Writes "where I left off" into the entry's notes (its own notes where Onyx can, else your notes in Onyx). */
  async function saveLeftOff(entry, note) {
    const when = `${fmtDay(new Date())}, ${fmtTime(new Date())}`;
    const write = (old) => OnyxFocus.leftOffNote(old, { ...note, when });
    if (entry.kind === 'task') {
      const t = tasks.find((x) => x.id === entry.id) || entry.task;
      const before = t?.notes || '';
      await onyx.updateTask(entry.id, { notes: write(before) });
      recordAction(`Saved where you left off on "${entry.title}"`, () => onyx.updateTask(entry.id, { notes: before }), () => onyx.updateTask(entry.id, { notes: write(before) }));
      await loadTasks(true);
    } else {
      const src = entry.src;
      if (src.writable && !src.seriesId) {
        const before = src.notes || '';
        await onyx.updateEvent(src.id, { notes: write(before) });
        recordAction(`Saved where you left off on "${entry.title}"`, () => onyx.updateEvent(src.id, { notes: before }), () => onyx.updateEvent(src.id, { notes: write(before) }));
      } else {
        // A read-only calendar, or a repeat (whose notes are every day's): kept in Onyx, on this one.
        const key = src.seriesId || src.id, before = src.memo || '';
        await onyx.setMemo(key, write(before));
        recordAction(`Saved where you left off on "${entry.title}"`, () => onyx.setMemo(key, before), () => onyx.setMemo(key, write(before)));
      }
      refetch(true);
    }
  }

  async function finishFocus(note) {
    const s = focus.s;
    if (!s) return;
    onyx.focusEnd?.().catch(() => {});
    const where = String(note.where || '').trim(), next = String(note.next || '').trim();
    if (where || next) {
      try { await saveLeftOff(s.entry, { where, next }); } catch (err) { toast(`The note could not be saved: ${err.message}`, 'error'); }
    }
    // The next step is a Hemingway bridge: kept on the task, shown in the list and where the next session starts.
    if (next && s.entry.kind === 'task' && onyx.setBridge) {
      try { await onyx.setBridge(s.entry.id, next, 'you'); await loadTasks(true); } catch (err) { console.warn('onyx: the bridge was not kept:', err.message); }
    }
    logFocusSession(s, { where, next, rating: note.rating || null });
    windDown(where || next, { rating: note.rating || null, minutes: (s.endedAt - s.startedAt) / 60000 });
  }

  /** A session into the log (focus.js): what it was on, how it went, and how it ended. */
  function logFocusSession(s, { where = '', next = '', rating = null } = {}) {
    if (focus.s === s) finishPresence(false); // left by the X: the round running is let go
    const done = s.steps.filter((x) => x.done).length;
    onyx.logFocus?.({
      entry: { id: s.entry.id, kind: s.entry.kind, title: s.entry.title }, goal: s.goal, firstStep: s.firstStep, ifThen: s.ifThen,
      startedAt: s.startedAt, plannedEnd: s.plannedEnd, endedAt: s.endedAt || Date.now(), stop: s.stop || 'early', ceiling: s.ceiling, sound: s.sound, hook: s.hook,
      preflight: s.preflight, steps: { total: s.steps.length, done }, captured: s.captured, where, next, windDown: FOCUS_WIND_MIN,
      escalate: s.escalate, bodyChecks: s.body, rating, presence: s.pres ? OnyxFocus.presenceSummary(s.pres) : null,
    }).catch(() => {});
  }

  /**
   * The X: out at once, with no action card or wind-down. The session still goes in the log (with
   * no rating), unless it is there already, and what was held back while you focused is listed.
   */
  function leaveFocus() {
    const s = focus.s;
    if (!s) return;
    if (s.phase !== 'wind') logFocusSession(s); // in the wind-down it is logged already
    const held = focus.held.slice();
    endFocus();
    // The "Stopping here" card, if it is up: closed too (with its bell). Nothing is saved from it now.
    document.querySelector(`.action-card[data-key="focus|${s.startedAt}"]`)?.closest('.action-shade')?.dismiss?.();
    if (held.length) toast(`Held while you focused: ${held.slice(0, 4).join(' · ')}${held.length > 4 ? ` and ${held.length - 4} more` : ''}`);
  }

  function windDown(saved, how = {}) {
    const s = focus.s, p = focus.parts;
    s.phase = 'wind';
    s.windEnd = Date.now() + FOCUS_WIND_MIN * 60000;
    focus.el.classList.add('winding');
    focus.el.style.setProperty('--c', '#5fd38d'); // calm green, whatever the entry's colour
    const held = focus.held.length
      ? h('div', { class: 'fs-held' }, h('b', null, `Held while you focused (${focus.held.length}): `), focus.held.slice(0, 6).join(' · '), focus.held.length > 6 ? ' …' : '')
      : null;
    p.windLeft = h('div', { class: 'fs-left' });
    p.disc.replaceChildren(h('div', { class: 'fs-disc-in' }, p.windLeft, h('div', { class: 'fs-until' }, 'wind-down')));
    focus.el.querySelector('.fs-text').replaceChildren(
      h('div', { class: 'fs-label' }, saved ? 'Saved where you left off' : 'Session over'),
      h('div', { class: 'fs-goal' }, 'Wind down for a few minutes'),
      h('ul', { class: 'fs-wind' }, h('li', null, 'Stand up and stretch'), h('li', null, 'Drink some water'), h('li', null, 'Look at something far away')),
      ...(held ? [held] : []),
      ...(s.pres ? [flameSummary(s)] : []),
      nextBox(how),
      h('button', { class: 'btn', onclick: () => endFocus() }, 'Back to the calendar now'));
    focus.el.querySelector('.fs-capture').hidden = true;
    focus.el.querySelector('.fs-top .btn').hidden = true;
    syncBuddy();
    p.sound.hidden = true;
    focus.el.querySelector('.fs-top-stop').textContent = `Now / Next comes back at ${fmtTime(new Date(s.windEnd))}`;
    tickWindDown();
  }

  /** "Up next, for a change": a few open tasks of a different kind, to start once the wind-down is over (focus.js suggestions). */
  function nextBox({ rating, minutes }) {
    const s = focus.s;
    const box = h('div', { class: 'fs-next', hidden: true });
    onyx.focusNext?.({ current: { id: s.entry.id, title: s.goal }, rating, minutes }).then((list) => {
      if (!list?.length || !focus.s) return;
      box.replaceChildren(h('div', { class: 'fs-label' }, rating && rating <= 2 ? 'Up next: something different' : 'Up next, for a change'),
        ...list.map((x) => {
          const t = tasks.find((y) => y.id === x.task.id) || { id: x.task.id, title: x.task.title, label: x.task.title, kind: 'task', listId: '' };
          return h('div', { class: 'fs-next-row' },
            h('span', { class: 'fs-next-t' }, h('b', null, x.task.title), h('small', null, x.why)),
            h('button', { class: 'btn', title: 'Back to the calendar, with this task open', onclick: () => { endFocus(); openTask(t, new DOMRect(innerWidth / 2 - 1, 130, 2, 2)); } }, 'Open'),
            h('button', { class: 'btn', title: 'End the wind-down and set up a Hyperfocus session on this', onclick: () => { endFocus(); openFocusSetup(focusEntry(t)); } }, icon('target'), 'Hyperfocus'));
        }));
      box.hidden = false;
    }).catch(() => {});
    return box;
  }

  /** Another app (Hermes) asked for a session: the setup opens, filled in, for you to start. */
  async function openFocusRequest(req) {
    if (!req || focus.s || MOBILE) return;
    try {
      let t = req.taskId && tasks.find((x) => x.id === req.taskId);
      const same = (x) => (x.label || x.title || '').trim().toLowerCase() === String(req.title || '').trim().toLowerCase();
      if (!t && req.title) t = tasks.find((x) => !x.done && same(x));
      if (!t && req.title) {
        await onyx.createTask({ title: req.title, due: ymd(new Date()) });
        await loadTasks(true);
        t = tasks.find((x) => !x.done && same(x));
      }
      if (!t) { toast('Another app asked for a Hyperfocus session on a task that is not here.', 'warn'); return; }
      closePopover();
      openFocusSetup(focusEntry(t), { minutes: req.minutes });
    } catch (err) {
      fail(err);
    }
  }

  function tickWindDown() {
    const s = focus.s, p = focus.parts;
    const left = s.windEnd - Date.now();
    if (left <= 0) { chime('work'); endFocus(); return; }
    p.disc.style.setProperty('--timer-p', (left / (FOCUS_WIND_MIN * 60000)).toFixed(4));
    p.windLeft.textContent = countdown(left).replace(/^00m /, '');
  }

  function endFocus() {
    if (focus.s) onyx.focusEnd?.().catch(() => {});
    onyx.launcher?.focus?.(null);
    catStop(focus.parts?.buddy?.cat); // let the cat's videos go
    finishPresence(false);
    clearInterval(focus.timer);
    stopNoise();
    focus.el?.remove();
    Object.assign(focus, { s: null, el: null, parts: null });
    document.body.classList.remove('focus-on');
    keepAwake(false);
    handAlarms(nextRun.items);
    refreshPomodoros(); // Now / Next carries on from here
  }

  /**
   * A repeating task as one thing: its name, time and notes go to every open copy in
   * Google Tasks. How often it repeats can be changed here only for repeats Onyx keeps;
   * Google's API has no way to change the repeat of a task set up in Google Tasks.
   */
  /**
   * Stop all: a repeat ended for good. Google Tasks lets no other app end its repeats, so its
   * open copies are deleted and the ones it still adds (for two months) are deleted as they come.
   */
  async function stopSeries(s) {
    const what = s.managed ? 'ends the repeat and deletes its open copies' : `deletes every open copy (${s.count}), and the copies Google Tasks adds over the next two months`;
    if (!confirm(`Stop "${s.label}"?\n\nThis ${what}.`)) return;
    try {
      const res = await onyx.stopSeries(s.key);
      if (res.warnings?.length) toast(`Stopped, but: ${res.warnings.join('  ·  ')}`, 'warn');
      else toast(`Stopped "${s.label}": ${res.deleted} ${res.deleted === 1 ? 'copy' : 'copies'} deleted`);
      closePopover();
      await loadTasks(true);
      refetch(true);
    } catch (err) {
      fail(err);
    }
  }

  function openSeries(s, anchor) {
    const copies = tasks.filter((t) => t.series?.key === s.key);
    const first = copies[0] || {};
    const name = limitName(h('input', { type: 'text', class: 'pop-title', value: s.label, spellcheck: false }));
    const time = h('input', { type: 'time', value: s.time || '', step: 300, title: 'Time (the Pi phones about it)' });
    const notes = notesField(first.notes);
    const rule = h('select', { disabled: !s.managed, title: s.managed ? 'How often' : 'Set in Google Tasks' },
      s.managed && h('option', { value: '' }, 'Does not repeat'),
      !s.rule && !s.managed && h('option', { value: '' }, s.everyDays ? `Every ${s.everyDays} days` : 'Repeats (how often is unclear)'),
      Object.keys(REPEAT).map((r) => h('option', { value: r }, REPEAT[r])));
    rule.value = s.rule || '';
    const today = ymd(new Date());
    const save = async () => {
      const data = { label: name.value.trim(), time: time.value || '' };
      if (cleanNote(notes.value) !== cleanNote(first.notes)) data.notes = cleanNote(notes.value);
      if (s.managed && (rule.value || null) !== s.rule) data.rule = rule.value || null;
      try {
        const res = await onyx.updateSeries(s.key, data);
        if (res.warnings?.length) toast(`Saved, but: ${res.warnings.join('  ·  ')}`, 'warn');
        else toast(res.changed ? `Updated ${res.changed} ${res.changed === 1 ? 'copy' : 'copies'} in Google Tasks` : 'Saved');
        closePopover();
        await loadTasks();
        refetch();
      } catch (err) {
        fail(err);
      }
    };
    const clear = async () => {
      try {
        const res = await onyx.clearSeries(s.key);
        toast(`Let go of ${res.done} carried-over ${res.done === 1 ? 'copy' : 'copies'}`);
        closePopover();
        await loadTasks();
        refetch();
      } catch (err) {
        fail(err);
      }
    };
    showPopover(anchor, [
      name,
      originRow(first),
      h('div', { class: 'pop-meta' }, `${seriesText(s)}  ·  ${first.listName || ''}  ·  ${s.count} open ${s.count === 1 ? 'copy' : 'copies'}`),
      h('div', { class: 'row series-stop-row' }, h('button', { class: 'btn danger', onclick: () => stopSeries(s) }, icon('x'), 'Stop all'),
        h('small', { class: 'pop-meta' }, s.managed ? 'Ends this repeat and deletes its open copies.' : 'Deletes every open copy, and the ones Google Tasks adds over the next two months.')),
      h('div', { class: 'row' }, icon('repeat'), rule, h('span', { class: 'dash' }, 'at'), time),
      h('p', { class: 'pop-meta' }, s.managed
        ? 'Onyx keeps this repeat: when it is done, the next one is added to Google Tasks.'
        : 'This repeats in Google Tasks, which does not let other apps change how often, so change that in the Google Tasks app. The name, time and notes here go to every open copy.'),
      h('div', { class: 'row top' }, icon('note'), notes),
      copies.length > 1 && h('div', { class: 'series-copies' }, copies.map((t) => h('span', { class: t.date && t.date < today ? 'late' : '' },
        t.date ? fmtDay(fromYmd(t.date)) : 'No date'))),
      h('div', { class: 'pop-actions' },
        s.overdue > 0 && !s.managed && h('button', { class: 'btn', title: 'Carried-over copies pile up in Google Tasks; this lets them go (the newest stays)', onclick: clear },
          icon('check'), `Let go of ${s.overdue} carried over`),
        h('div', { class: 'grow' }),
        h('button', { class: 'btn ghost', onclick: () => closePopover() }, 'Cancel'),
        h('button', { class: 'btn primary', onclick: save }, 'Save')),
    ]);
    name.addEventListener('keydown', (e) => { if (e.key === 'Enter') save(); });
  }

  // The add bar: a name, and optionally a due date (picked, or Today / Tomorrow).
  const syncQuickDates = () => {
    for (const b of document.querySelectorAll('.quick-date')) {
      b.classList.toggle('on', $('#task-date').value === ymd(addDays(new Date(), Number(b.dataset.days))));
    }
  };
  for (const b of document.querySelectorAll('.quick-date')) {
    b.addEventListener('click', () => {
      const day = ymd(addDays(new Date(), Number(b.dataset.days)));
      $('#task-date').value = $('#task-date').value === day ? '' : day; // a second click clears it
      syncQuickDates();
    });
  }
  $('#task-date').addEventListener('input', syncQuickDates);

  // Backburner: the little purple switch with the stove. On, the new task gets no date and
  // goes to the Backburner bar at the foot of the list, to be scheduled by hand later.
  const burner = h('input', { type: 'checkbox', 'aria-label': 'Put it on the backburner' });
  const syncBurner = () => {
    $('#task-add').classList.toggle('burner-on', burner.checked);
    for (const el of [$('#task-date'), ...document.querySelectorAll('.quick-date')]) el.disabled = burner.checked;
  };
  burner.addEventListener('change', syncBurner);
  $('#task-date').parentElement.append(h('label', { class: 'burner-toggle', title: 'Backburner: no date, kept in the Backburner bar until you schedule it' },
    icon('stove'), h('span', { class: 'burner-word' }, 'Backburner'), h('span', { class: 'switch purple' }, burner, h('span'))));

  $('#task-add').addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = $('#task-title');
    const title = input.value.trim();
    if (!title) { input.focus(); return; }
    const later = burner.checked;
    const due = later ? '' : $('#task-date').value;
    input.value = '';
    try {
      const fields = { title, listId: $('#task-list').value || undefined, ...(later ? { backburner: true } : due ? { due } : {}) };
      const t = await onyx.createTask(fields);
      let made = t;
      recordAction(`Added "${t.label || title}"`, () => onyx.deleteTask(made.id), async () => { made = await onyx.createTask(fields); });
      $('#task-date').value = '';
      burner.checked = false;
      syncBurner();
      syncQuickDates();
      const when = t.start ? `${fmtDay(new Date(t.start))}, ${fmtTime(new Date(t.start))}` : t.date ? fmtDay(fromYmd(t.date)) : '';
      toast(later && !t.date ? 'On the backburner' : when ? `Added for ${when}` : 'Added');
      await loadTasks();
      refetch();
    } catch (err) {
      input.value = title;
      fail(err);
    }
  });

  // ------------------------------------------------------------ news
  // A collapsible tab on the right: the latest videos from YouTube news channels (read
  // by the PC from each channel's feed), a player, and the channels' 24/7 live streams.

  const YT = 'https://www.youtube-nocookie.com';
  const NEWS_REFRESH_MS = 10 * 60 * 1000;
  const news = { stories: [], channels: [], at: 0, filter: 'all', current: null, playing: false, loading: false, problems: '', shown: '' };

  const newsOpen = () => (MOBILE ? document.body.classList.contains('drawer-news') : $('#layout').classList.contains('news-open'));

  function setNewsOpen(open) {
    if (MOBILE) {
      document.body.classList.remove('drawer-left', 'drawer-right');
      document.body.classList.toggle('drawer-news', open);
    } else {
      $('#layout').classList.toggle('news-open', open);
      if (S.settings.newsPanel !== open) saveSettings({ newsPanel: open }, true);
      applyPanelWidths(); // the panels give way so the calendar keeps its room
      requestAnimationFrame(() => calendar.updateSize());
    }
    if (!open) return stopNews();
    if (news.view === 'mine') { if (!news.mine.status || !news.mine.lists) loadMine(); else renderNews(); return; }
    if (Date.now() - news.at > 5 * 60 * 1000) loadNews(); else renderNews();
  }

  /** Collapsing the tab stops whatever is playing. */
  function stopNews() {
    news.playing = false;
    renderPlayer();
  }

  async function loadNews(force) {
    if (news.loading) return;
    news.loading = true;
    $('#news-refresh').classList.add('spin');
    if (!news.stories.length) renderNews();
    try {
      // With the Tamkeen switch on: news in the language Tamkeen is teaching (read on the PC).
      const mode = tamkeen.on && tamkeen.installed ? 'tamkeen' : '';
      const res = await onyx.news(force, mode);
      if (mode !== news.mode) { news.filter = 'all'; news.current = null; news.playing = false; }
      news.mode = mode;
      news.stories = res.stories;
      news.channels = res.channels;
      news.language = res.language || null;
      if (mode && res.noLanguage && !news.warnedLanguage) {
        news.warnedLanguage = true;
        toast('Tamkeen\'s language could not be read on your PC, so this is the usual news. Open Tamkeen on the PC once and pick what you are learning.', 'warn');
      }
      news.at = Date.now();
      const problems = res.errors.join('  ·  ');
      if (problems && problems !== news.problems) toast(`News: ${problems}`, 'warn');
      news.problems = problems;
    } catch (err) {
      fail(err);
    } finally {
      news.loading = false;
      $('#news-refresh').classList.remove('spin');
    }
    // The panel opens on the newest story that has been watched at all: a stream that is
    // only scheduled (no views yet) would just say "Live in 2 hours".
    const first = news.stories.find((s) => s.views !== 0) || news.stories[0];
    if (news.view === 'news' && !news.current && first) news.current = { kind: 'video', ...first };
    renderNews();
  }

  const ago = (iso) => {
    const min = Math.max(0, Math.round((Date.now() - new Date(iso)) / 60000));
    if (min < 1) return 'just now';
    if (min < 60) return `${min}m ago`;
    if (min < 48 * 60) return `${Math.round(min / 60)}h ago`;
    return `${Math.round(min / 1440)}d ago`;
  };
  const okVideo = (id) => /^[\w-]{11}$/.test(id || '');
  const okChannel = (id) => /^UC[\w-]{22}$/.test(id || '');
  const okList = (id) => /^[\w-]{2,64}$/.test(id || '');
  // What the list shows: the news, or (My YouTube) the videos of the playlist picked.
  const shownStories = () => (news.view === 'mine'
    ? news.mine.items.map((v) => ({ ...v, list: news.mine.list }))
    : news.stories.filter((s) => news.filter === 'all' || s.channelId === news.filter));
  const watchUrl = (c) => (c.kind === 'live' ? `https://www.youtube.com/channel/${c.channelId}/live`
    : `https://www.youtube.com/watch?v=${c.id}${c.list && okList(c.list) ? `&list=${c.list}` : ''}`);

  function embedUrl(c) {
    const q = 'autoplay=1&rel=0&playsinline=1&enablejsapi=1';
    if (c.kind === 'live') return `${YT}/embed/live_stream?channel=${c.channelId}&${q}`;
    return `${YT}/embed/${c.id}?${c.list && okList(c.list) ? `list=${c.list}&` : ''}${q}`;
  }

  // ---- My YouTube: your playlists (read by the PC with YouTube's read-only permission, youtube.js), played here,
  // and YouTube itself to browse (a window of its own on the PC; the YouTube app on the phone).
  news.view = (() => { try { return localStorage.getItem('onyx.news-view') === 'mine' ? 'mine' : 'news'; } catch { return 'news'; } })();
  news.mine = { status: null, lists: null, list: (() => { try { return localStorage.getItem('onyx.news-list') || null; } catch { return null; } })(), items: [], loading: false, error: '' };

  function browseYouTube(url) {
    if (onyx.browseYouTube) onyx.browseYouTube(url).catch(fail);
    else onyx.open(url || 'https://www.youtube.com/'); // the phone: the YouTube app, or the browser
  }

  function setNewsView(view) {
    if (news.view === view) return;
    news.view = view;
    try { localStorage.setItem('onyx.news-view', view); } catch { /* this visit only */ }
    news.playing = false;
    news.current = null;
    if (view === 'mine') loadMine(); else if (news.stories.length) { const first = news.stories.find((s) => s.views !== 0) || news.stories[0]; news.current = { kind: 'video', ...first }; }
    renderNews();
    if (view === 'news' && Date.now() - news.at > 5 * 60 * 1000) loadNews();
  }

  async function loadMine(force) {
    const m = news.mine;
    if (m.loading || !onyx.youtubeStatus) return;
    m.loading = true;
    m.error = '';
    renderNews();
    try {
      m.status = await onyx.youtubeStatus();
      if (m.status.connected) {
        if (force || !m.lists) m.lists = await onyx.youtubePlaylists();
        if (!m.list || !m.lists.some((p) => p.id === m.list)) m.list = (m.lists.find((p) => !p.liked) || m.lists[0])?.id || null;
        await loadItems(m.list, false);
      }
    } catch (err) {
      m.error = err.message;
    } finally {
      m.loading = false;
      renderNews();
    }
  }

  async function loadItems(id, draw = true) {
    const m = news.mine;
    m.list = id;
    try { localStorage.setItem('onyx.news-list', id || ''); } catch { /* this visit only */ }
    m.items = [];
    if (!id) return;
    if (draw) { m.loading = true; renderNews(); }
    try {
      m.items = await onyx.youtubeItems(id);
      if (news.view === 'mine' && m.list === id) {
        const first = m.items[0];
        if (first && (!news.current || news.current.list !== id)) { news.current = { kind: 'video', ...first, list: id }; news.playing = false; }
        if (!first) { news.current = null; news.playing = false; }
      }
    } catch (err) {
      m.error = err.message;
    } finally {
      if (draw) { m.loading = false; renderNews(); }
    }
  }

  async function connectYouTube(label) {
    if (!onyx.connectYouTube) { toast('Connect your YouTube on your PC: News panel → My YouTube. Then it shows here too.'); return; }
    toast('Sign in in your browser and allow YouTube (read only). Your calendar sign-in stays as it is.');
    try {
      news.mine.status = await onyx.connectYouTube(label);
      news.mine.lists = null;
      await loadMine(true);
      toast('Your YouTube is connected.');
    } catch (err) { fail(err); }
  }

  function renderViews() {
    const box = $('#news-views');
    const tab = (id, label) => h('button', { type: 'button', role: 'tab', class: `news-view${news.view === id ? ' on' : ''}`, 'aria-selected': String(news.view === id), onclick: () => setNewsView(id) }, label);
    box.replaceChildren(tab('news', 'News'), tab('mine', 'My YouTube'),
      h('span', { class: 'grow' }),
      h('button', { type: 'button', class: 'btn news-browse', title: onyx.browseYouTube ? 'YouTube itself, in a window of its own: search, your subscriptions, everything' : 'Open YouTube', onclick: () => browseYouTube() }, icon('globe'), 'Browse YouTube'));
    const mine = news.view === 'mine';
    $('#news-channels').hidden = mine;
    $('#news-tamkeen').hidden = mine || !tamkeen.installed;
    $('#news-refresh').title = mine ? 'Load your playlists again' : 'Check for new stories';
    $('#news-body').classList.toggle('mine', mine);
  }

  /** My YouTube's row of playlists (or how to connect), where the news has its channel chips. */
  function renderMineFilter() {
    const m = news.mine;
    const box = $('#news-filter');
    if (!m.status) { box.replaceChildren(h('div', { class: 'news-mine-note' }, m.error || 'Looking for your YouTube…')); return; }
    if (!m.status.connected) {
      const pc = !!onyx.connectYouTube;
      box.replaceChildren(h('div', { class: 'news-mine-connect' },
        h('b', null, 'Your playlists, here'),
        h('p', null, pc
          ? (m.status.google.length ? `Onyx asks Google to let it read your YouTube (read only) through ${m.status.google[0]}. Your calendar stays connected as it is.` : 'Connect a Google account in Settings first; YouTube is added to it.')
          : 'Connect your YouTube on your PC (News panel → My YouTube), and your playlists show here too.'),
        pc && m.status.google.length > 0 && h('div', { class: 'row' },
          m.status.google.map((g, i) => h('button', { type: 'button', class: `btn${i ? '' : ' primary'}`, onclick: () => connectYouTube(g) }, m.status.google.length > 1 ? `Connect ${g}` : 'Connect YouTube'))),
        h('small', null, 'Or browse YouTube itself with the button above, signed in there like in a browser.')));
      return;
    }
    const chip = (p) => h('button', { type: 'button', class: `news-chip${m.list === p.id ? ' on' : ''}`, title: p.count != null ? `${p.title} · ${p.count} video${p.count === 1 ? '' : 's'}` : p.title,
      onclick: () => { news.playing = false; news.current = null; loadItems(p.id); } }, p.liked ? '♥ ' : '', p.title);
    box.replaceChildren(
      h('div', { class: 'news-mine-who' }, h('span', null, `Your playlists · ${m.status.account}`),
        onyx.disconnectYouTube && h('button', { type: 'button', class: 'link-btn', title: 'Stop showing your YouTube here', onclick: async () => { try { m.status = await onyx.disconnectYouTube(); m.lists = null; m.items = []; news.current = null; news.playing = false; renderNews(); } catch (err) { fail(err); } } }, 'Disconnect')),
      h('div', { class: 'news-chips news-lists' }, (m.lists || []).map(chip)),
      m.error ? h('div', { class: 'news-mine-note warn' }, m.error) : '');
  }

  // Tamkeen, the Arabic study app: when it is installed on this device, a toggle in the
  // News panel sends news videos to its player (clickable captions, word lookups) instead
  // of playing them here. Live streams still play here: Tamkeen needs a video's captions.
  const tamkeen = { installed: false, on: (() => { try { return localStorage.getItem('onyx.news-tamkeen') === '1'; } catch { return false; } })() };

  function renderTamkeen() {
    const b = $('#news-tamkeen');
    b.hidden = !tamkeen.installed || news.view === 'mine';
    b.classList.toggle('on', tamkeen.on);
    b.setAttribute('aria-pressed', String(tamkeen.on));
    b.title = tamkeen.on
      ? 'On: news videos open in Tamkeen\'s player. Click to play them here again'
      : 'Open news videos in Tamkeen\'s player, with clickable captions';
  }

  $('#news-tamkeen').addEventListener('click', async () => {
    tamkeen.on = !tamkeen.on;
    try { localStorage.setItem('onyx.news-tamkeen', tamkeen.on ? '1' : '0'); } catch { /* remembered for this visit only */ }
    renderTamkeen();
    await loadNews(); // the news in the language Tamkeen teaches, or the usual channels again
    toast(tamkeen.on
      ? `${news.language ? `${news.language.name} news, ` : ''}opening in Tamkeen`
      : 'The usual news, playing here again');
  });

  onyx.tamkeen?.info().then((info) => {
    tamkeen.installed = !!info?.installed;
    renderTamkeen();
    if (tamkeen.installed && tamkeen.on && newsOpen()) loadNews(); // the language's news, not the usual
    else if (news.current) renderPlayer();
  }).catch(() => {});

  async function openInTamkeen(c) {
    if (news.playing) { news.playing = false; renderNews(); } // one player at a time
    try {
      await onyx.tamkeen.watch(c.id);
      toast(`Opening "${c.title || 'the video'}" in Tamkeen`);
    } catch (err) {
      fail(err);
    }
  }

  function play(c) {
    if (c.kind === 'live' ? !okChannel(c.channelId) : !okVideo(c.id)) return;
    if (tamkeen.on && tamkeen.installed && c.kind === 'video' && !c.list) {
      news.current = c;
      if (!onyx.tamkeen?.embed) { renderNews(); openInTamkeen(c); return; } // the phone: Tamkeen's own app
      // Tamkeen's player and clickable captions, here in the panel (Tamkeen starts hidden if it isn't running).
      news.playing = false;
      news.tamkeen = { id: c.id, url: '', note: 'Starting Tamkeen…' };
      renderNews();
      onyx.tamkeen.embed(c.id).then((r) => {
        if (news.current !== c) return;
        if (r?.url) { news.tamkeen = { id: c.id, url: r.url, note: '' }; renderNews(); return; }
        news.tamkeen = null; // an older Tamkeen: open the video there, as before
        renderNews();
        openInTamkeen(c);
      }).catch((err) => {
        if (news.current !== c) return;
        news.tamkeen = null;
        renderNews();
        fail(err);
      });
      return;
    }
    news.tamkeen = null;
    news.current = c;
    news.playing = true;
    renderNews();
  }

  /** The story after the one playing, in the list as filtered; used by Next and when a video ends. */
  function playNext() {
    const list = shownStories();
    const i = list.findIndex((s) => s.id === news.current?.id);
    const next = list[i + 1] || list[0];
    if (next && next.id !== news.current?.id) play({ kind: 'video', ...next });
  }

  // With enablejsapi, the player reports its state to the page once it is asked to.
  window.addEventListener('message', (e) => {
    if (e.origin !== YT || e.source !== $('#news-player iframe')?.contentWindow) return;
    let data;
    try { data = JSON.parse(e.data); } catch { return; }
    const state = data.event === 'onStateChange' ? data.info : data.info?.playerState;
    if (state === 0 && news.current?.kind === 'video') playNext(); // 0: ended
  });

  function renderPlayer() {
    const c = news.current;
    const tk = c && news.tamkeen?.id === c.id ? news.tamkeen : null;
    const key = c ? `${c.kind}:${c.id || c.channelId}:${c.list || ''}:${news.playing}:${tk ? tk.url || tk.note : ''}` : `none:${news.view}:${news.loading}:${news.mine.loading}:${!!news.mine.status?.connected}`;
    const box = $('#news-player');
    // Re-rendering must not reload a video that is already playing.
    if (key !== news.shown || !box.firstChild) {
      news.shown = key;
      const screen = h('div', { class: 'news-screen' });
      if (!c) {
        screen.append(h('div', { class: 'news-empty-screen' }, news.view === 'mine'
          ? (news.mine.loading ? 'Loading your YouTube…' : news.mine.status?.connected ? 'Pick a playlist below.' : 'Your playlists play here once your YouTube is connected.')
          : news.loading ? 'Loading the news…' : 'No stories yet. Pick some channels with the button above.'));
      } else if (tk) {
        // Tamkeen's player: the video with its clickable captions under it, and room for a word's popup.
        screen.classList.add('tamkeen');
        screen.append(tk.url
          ? h('iframe', { src: tk.url, title: `${c.title || 'Video'} in Tamkeen`, allow: 'autoplay; encrypted-media; fullscreen', allowFullscreen: true })
          : h('div', { class: 'news-empty-screen' }, tk.note));
      } else if (news.playing) {
        const frame = h('iframe', {
          src: embedUrl(c), title: c.title || `${c.channel} live`, allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen',
          allowFullscreen: true, referrerPolicy: 'strict-origin-when-cross-origin',
        });
        frame.addEventListener('load', () => frame.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), YT));
        screen.append(frame);
      } else {
        const poster = h('button', { class: 'news-poster', title: 'Play', onclick: () => play(c) }, h('span', { class: 'play' }, icon('play')));
        if (c.kind === 'video' && okVideo(c.id)) poster.style.backgroundImage = `url("https://i.ytimg.com/vi/${c.id}/hqdefault.jpg")`;
        screen.append(poster);
      }
      box.replaceChildren(screen, h('div', { class: 'news-now' }));
    }
    const now = box.querySelector('.news-now');
    if (!c) { now.replaceChildren(); return; }
    now.replaceChildren(
      h('div', { class: 'title', dir: 'auto' }, c.kind === 'live' ? h('span', { class: 'badge-live' }, 'LIVE') : null, c.kind === 'live' ? ` ${c.channel}` : c.title),
      h('div', { class: 'meta' },
        h('span', null, c.kind === 'live' ? '24/7 stream' : c.list ? [c.channel, news.mine.lists?.find((p) => p.id === c.list)?.title].filter(Boolean).join(' · ') : `${c.channel} · ${ago(c.published)}`),
        h('span', { class: 'grow' }),
        c.kind === 'video' && shownStories().length > 1 && h('button', { class: 'btn', title: c.list ? 'Play the next video' : 'Play the next story', onclick: playNext }, icon('next'), 'Next'),
        c.kind === 'video' && !c.list && tamkeen.installed && h('button', { class: 'btn', title: 'Open it in Tamkeen\'s player', onclick: () => openInTamkeen(c) }, 'Tamkeen'),
        h('button', { class: 'btn', title: 'Open it on YouTube', onclick: () => (c.list ? browseYouTube(watchUrl(c)) : onyx.open(watchUrl(c))) }, icon('link'), 'YouTube')));
  }

  function renderFilter() {
    if (news.view === 'mine') { renderMineFilter(); return; }
    const on = news.channels.filter((c) => c.on);
    if (news.filter !== 'all' && !on.some((c) => c.id === news.filter)) news.filter = 'all';
    const chip = (label, active, onclick, cls = '') => h('button', { class: `news-chip ${cls}${active ? ' on' : ''}`, onclick }, cls === 'live' && h('i'), label);
    const pick = (id) => { news.filter = id; renderNews(); };
    const live = news.channels.filter((c) => c.live && okChannel(c.id));
    $('#news-filter').replaceChildren(...[
      news.language && h('div', { class: 'news-lang', title: 'The language Tamkeen is set to teach. Turn the Tamkeen switch off for the usual channels.' },
        `${news.language.name} news · from what you are learning in Tamkeen`),
      h('div', { class: 'news-chips' },
        chip('All', news.filter === 'all', () => pick('all')),
        on.map((c) => chip(c.name, news.filter === c.id, () => pick(c.id)))),
      live.length > 0 && h('div', { class: 'news-chips', title: 'Channels with a 24/7 live stream' },
        h('span', { class: 'news-chips-label' }, 'Live'),
        live.map((c) => chip(c.name, news.current?.kind === 'live' && news.current.channelId === c.id && news.playing,
          () => play({ kind: 'live', channelId: c.id, channel: c.name }), 'live'))),
    ].filter(Boolean));
  }

  function renderList() {
    const box = $('#news-list');
    const list = shownStories();
    $('#news-updated').textContent = list.length || '';
    if (news.view === 'mine') {
      const m = news.mine;
      if (!m.status?.connected) { box.replaceChildren(); return; }
      if (!list.length) { box.replaceChildren(h('div', { class: 'empty' }, m.loading ? 'Loading…' : m.list ? 'Nothing to play in this playlist.' : 'Pick a playlist above.')); return; }
      box.replaceChildren(...list.map((v, i) => {
        const thumb = h('div', { class: 'news-thumb' });
        if (okVideo(v.id)) thumb.style.backgroundImage = `url("https://i.ytimg.com/vi/${v.id}/mqdefault.jpg")`;
        return h('button', { class: `news-row${news.current?.id === v.id && news.current?.list === v.list && news.playing ? ' playing' : ''}`, title: v.title, onclick: () => play({ kind: 'video', ...v }) },
          thumb, h('div', null, h('div', { class: 't', dir: 'auto' }, v.title), h('div', { class: 'm' }, h('b', null, v.channel || `Video ${i + 1}`))));
      }));
      return;
    }
    if (!list.length) {
      box.replaceChildren(h('div', { class: 'empty' }, news.loading ? 'Loading…'
        : news.channels.some((c) => c.on) ? 'No new stories right now.' : 'No channels are switched on. Pick some with the button above.'));
      return;
    }
    box.replaceChildren(...list.map((s) => {
      const thumb = h('div', { class: 'news-thumb' });
      if (okVideo(s.id)) thumb.style.backgroundImage = `url("https://i.ytimg.com/vi/${s.id}/mqdefault.jpg")`;
      return h('button', { class: `news-row${news.current?.id === s.id && news.playing ? ' playing' : ''}`, title: s.title, onclick: () => play({ kind: 'video', ...s }) },
        thumb, h('div', null, h('div', { class: 't', dir: 'auto' }, s.title), h('div', { class: 'm' }, h('b', null, s.channel), ` · ${ago(s.published)}`)));
    }));
  }

  function renderNews() {
    renderViews();
    renderPlayer();
    renderFilter();
    renderList();
  }

  /** Which channels feed the panel: switch them on and off, add any YouTube channel. */
  function openNewsChannels(anchor) {
    const list = h('div', { class: 'news-channels' });
    const input = h('input', { type: 'text', placeholder: '@handle or channel link', spellcheck: false, autocomplete: 'off' });
    const change = async (fn) => {
      try {
        news.channels = await fn();
        draw();
        loadNews();
      } catch (err) {
        fail(err);
      }
    };
    const draw = () => list.replaceChildren(...news.channels.map((c) => h('label', null,
      h('input', { type: 'checkbox', checked: c.on, onchange: (e) => change(() => onyx.setNewsChannel(c.id, e.target.checked)) }),
      h('span', null, c.name), c.live && h('small', null, 'LIVE'),
      h('button', { class: 'x', title: `Remove ${c.name}`, onclick: (e) => { e.preventDefault(); change(() => onyx.removeNewsChannel(c.id)); } }, icon('x')))));
    const add = async () => {
      const text = input.value.trim();
      if (!text) return input.focus();
      addBtn.disabled = true;
      try {
        news.channels = await onyx.addNewsChannel(text);
        input.value = '';
        toast(`Added ${news.channels.at(-1)?.name || 'the channel'}`);
        draw();
        loadNews();
      } catch (err) {
        fail(err);
      }
      addBtn.disabled = false;
    };
    const addBtn = h('button', { class: 'btn primary', onclick: add }, 'Add');
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') add(); });
    draw();
    showPopover(anchor, [
      h('b', null, 'News channels'),
      h('p', { class: 'pop-meta' }, 'Stories from the channels switched on, newest first. LIVE channels also have a 24/7 stream.'),
      list,
      h('div', { class: 'row' }, input, addBtn),
      h('div', { class: 'pop-actions' },
        h('button', { class: 'btn ghost', onclick: () => change(() => onyx.resetNewsChannels()) }, 'Reset to the default list'),
        h('div', { class: 'grow' }),
        h('button', { class: 'btn', onclick: () => closePopover() }, 'Done')),
    ]);
  }

  function buildNews() {
    const tab = $('#news-tab');
    tab.prepend(icon('news'));
    if (MOBILE) document.body.append(tab); // a fixed handle can't live inside the sliding drawer
    tab.onclick = () => setNewsOpen(!newsOpen());
    $('#news-close').append(icon(MOBILE ? 'x' : 'right'));
    $('#news-close').onclick = () => setNewsOpen(false);
    $('#news-refresh').append(icon('refresh'));
    $('#news-refresh').onclick = () => (news.view === 'mine' ? loadMine(true) : loadNews(true));
    $('#news-channels').append(icon('sliders'));
    $('#news-channels').onclick = (e) => openNewsChannels(e.currentTarget.getBoundingClientRect());
    setInterval(() => { if (newsOpen()) loadNews(); }, NEWS_REFRESH_MS);
    if (!MOBILE && S.settings.newsPanel) setNewsOpen(true);
  }

  // ------------------------------------------------------------ goals
  // A long-term goal: a name, a time frame and the steps toward it. Each step is a real
  // task (Tasks panel, calendar, Google), the time frame is one bar on the calendar, and
  // the globe shows the whole goal as one node.

  function renderGoals() {
    const box = $('#goal-list');
    const add = (e) => openGoal(null, e.currentTarget.getBoundingClientRect());
    box.replaceChildren(
      h('div', { class: 'group-head' }, h('span', null, 'Goals'), h('button', { class: 'link-btn', onclick: add }, '+ New goal')),
      h('button', { class: 'magic-goal', title: 'Paste an outline or a list of steps: they become measurable steps, timed into your calendar', onclick: (e) => openGoalMagic(null, e.currentTarget.getBoundingClientRect()) }, icon('fit'), 'Adaptive Add goal'),
      ...goals.length
        ? goals.map((g) => {
          const p = g.progress;
          const left = Math.round((fromYmd(g.end) - fromYmd(ymd(new Date()))) / 86400000);
          const due = left < 0 ? 'past its target date' : left === 0 ? 'target today' : left < 60 ? `${left} days left` : `until ${fromYmd(g.end).toLocaleDateString([], { month: 'short', year: 'numeric' })}`;
          return h('div', { class: `goal-row ${visible(g.id) ? 'on' : ''}`, css: { '--c': g.color } },
            h('button', { class: 'box', title: visible(g.id) ? 'Shown on the calendar. Click to hide.' : 'Hidden from the calendar. Click to show.', onclick: () => toggleCalendar(g.id) }, icon('check')),
            h('button', { class: 'goal-main', title: 'Open the goal', onclick: (e) => openGoal(g, e.currentTarget.getBoundingClientRect()) },
              h('span', { class: 'goal-top' }, h('span', { class: 'name' }, g.title), h('span', { class: 'pct' }, p.total ? `${p.percent}%` : '')),
              h('span', { class: 'goal-track' }, h('i', { css: { width: `${p.percent}%` } })),
              h('span', { class: 'goal-when' }, due)));
        })
        : [h('p', { class: 'side-hint' }, 'Set a long-term goal with a target date and the steps to get there.')]);
  }

  async function openGoalById(id, anchor) {
    let g = goals.find((x) => x.id === id);
    if (!g) { await loadGoals(); g = goals.find((x) => x.id === id); }
    if (g) openGoal(g, anchor); else toast('That goal no longer exists.', 'error');
  }

  function openGoal(g, anchor) {
    const lists = S.calendars.filter((c) => c.kind === 'tasklist');
    const title = h('input', { type: 'text', class: 'pop-title', placeholder: 'What do you want to achieve?', value: g ? g.title : '', spellcheck: false });
    const start = h('input', { type: 'date', value: g ? g.start : ymd(new Date()), title: 'Starts' });
    const end = h('input', { type: 'date', value: g ? g.end : ymd(addDays(new Date(), 90)), title: 'Target date' });
    let color = g ? g.color : COLORS[goals.length % COLORS.length];
    const swatches = h('div', { class: 'swatches' });
    const palette = COLORS.includes(color) ? COLORS : [color, ...COLORS];
    const drawSwatches = () => swatches.replaceChildren(...palette.map((c) => h('button', {
      class: `swatch${c === color ? ' on' : ''}`, css: { '--c': c }, title: 'Colour', onclick: () => { color = c; drawSwatches(); },
    })));
    drawSwatches();
    const notes = notesField(g?.notes, 'Why it matters, and how you will know you got there');
    const tags = tagField(g ? g.tags : startingTags());
    const listPick = !g && lists.length > 1 && h('select', { class: 'goal-list-pick', title: 'The task list the steps go into' },
      lists.map((c) => h('option', { value: c.id }, `${c.name}  ·  ${c.accountLabel}`)));
    if (listPick) listPick.value = (lists.find((c) => c.id === S.settings.pi.taskList) || lists.find((c) => c.provider === 'google') || lists[0]).id;

    const steps = (g?.steps || []).map((s) => ({ ...s }));
    const stepBox = h('div', { class: 'goal-steps' });
    // The progress bar follows every tick at once (a tick is saved straight away).
    const progressBox = h('div', { class: 'goal-progress', css: { '--c': color } });
    const drawProgress = (p) => {
      progressBox.hidden = !p || !p.total;
      if (p) progressBox.replaceChildren(h('span', { class: 'goal-track' }, h('i', { css: { width: `${p.percent}%` } })), h('span', null, `${p.percent}%  ·  ${p.done} of ${p.total} steps complete`));
    };
    drawProgress(g?.progress);

    // Ticking a step of a saved goal saves it at once and moves the progress bar.
    const tick = async (s, done, box) => {
      if (!g || !s.id) { if (s.repeat) s.doneToday = done; else s.done = done; return drawSteps(); }
      box.disabled = true;
      try {
        const saved = await onyx.setGoalStep(g.id, s.id, done);
        for (const fresh of saved.steps) {
          const mine = steps.find((x) => x.id === fresh.id);
          if (mine) Object.assign(mine, { done: fresh.done, count: fresh.count, target: fresh.target, doneToday: fresh.doneToday, taskId: fresh.taskId, due: fresh.repeat ? mine.due : fresh.due });
        }
        Object.assign(g, saved);
        goals = goals.map((x) => (x.id === saved.id ? saved : x));
        drawProgress(saved.progress);
        drawSteps();
        renderGoals();
        loadTasks();
        refetch();
        if (done) toast(s.repeat ? `${s.title}: done today (${saved.steps.find((x) => x.id === s.id)?.count || 1} so far)` : `${s.title}: done`);
      } catch (err) {
        box.disabled = false;
        box.checked = !done;
        fail(err);
      }
    };

    const HOW_OFTEN = [['', 'Once'], ['daily', 'Daily'], ['weekdays', 'Weekdays'], ['weekly', 'Weekly'], ['biweekly', 'Every 2 weeks'], ['monthly', 'Monthly']];
    const drawSteps = (focus) => {
      const rowOf = (s, i) => {
        const name = limitName(h('input', { type: 'text', value: s.title, placeholder: `Step ${i + 1}`, spellcheck: false, oninput: (e) => { s.title = e.target.value; } }), { count: false });
        name.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') { e.preventDefault(); steps.splice(i + 1, 0, { title: '', due: null, done: false }); drawSteps(i + 1); }
          if (e.key === 'Backspace' && !name.value && steps.length > 1) { e.preventDefault(); steps.splice(i, 1); drawSteps(Math.max(0, i - 1)); }
        });
        const often = h('select', { class: 'step-often', title: 'How often: once, or a habit that repeats until the target date' },
          HOW_OFTEN.map(([v, l]) => h('option', { value: v }, l)));
        often.value = s.repeat || '';
        often.onchange = () => { s.repeat = often.value || null; if (s.repeat) s.done = false; drawSteps(); };
        const checked = s.repeat ? !!s.doneToday : !!s.done;
        const box = h('input', { type: 'checkbox', checked, title: s.repeat ? 'Done today' : 'Done' });
        box.onchange = () => tick(s, box.checked, box);
        const days = { daily: 'days', weekdays: 'days', weekly: 'weeks' }[s.repeat];
        // The step's task carries its time and pomodoro split: the button opens it.
        const task = s.taskId && tasks.find((x) => x.id === s.taskId);
        const timer = task && h('button', {
          class: `x pomo-btn${task.pomodoro ? ' on' : ''}`,
          title: task.pomodoro ? `Pomodoro: ${task.pomodoro.work} min work, ${task.pomodoro.rest} min rest${task.time ? ` at ${fmtTime(at('2000-01-01', task.time))}` : ''}` : 'Pomodoro: give this step a time and split it into work and rest chunks',
          onclick: (e) => { const rect = e.currentTarget.getBoundingClientRect(); closePopover(); openTask(task, rect); },
        }, icon('clock'));
        return h('div', { class: `goal-step${!s.repeat && s.done ? ' done' : ''}${s.repeat ? ' habit' : ''}` },
          box,
          name,
          often,
          s.repeat
            ? h('span', { class: 'step-count', title: `Done ${s.count || 0} of the ${s.target || '…'} ${days} until the target date` },
              s.target ? `${s.count || 0}/${s.target} ${days}` : 'new')
            : h('input', { type: 'date', value: s.due || '', title: 'Due', onchange: (e) => { s.due = e.target.value || null; } }),
          h('input', { type: 'time', class: 'step-time', value: s.time || '', step: 300, title: 'Time of day (optional): the step goes on your calendar at that time', onchange: (e) => { s.time = e.target.value || null; } }),
          timer,
          h('button', { class: 'x', title: 'Remove this step (its task is deleted)', onclick: () => { steps.splice(i, 1); drawSteps(); } }, icon('x')));
      };
      // A goal planned by Magic add has phases: each starts with its name.
      stepBox.replaceChildren(...steps.flatMap((s, i) => [
        s.phase && (i === 0 || s.phase !== steps[i - 1].phase) ? h('div', { class: 'goal-phase' }, s.phase) : null,
        rowOf(s, i),
      ].filter(Boolean)));
      if (focus != null) stepBox.querySelectorAll('input[type=text]')[focus]?.focus();
    };
    if (!steps.length) steps.push({ title: '', due: null, done: false });
    drawSteps();

    // Spreads the steps without a date evenly from today (or the start) to the target date.
    const spread = () => {
      const undated = steps.filter((s) => s.title.trim() && !s.due && !s.done && !s.repeat);
      if (!undated.length) return toast('Every step already has a date.');
      const from = fromYmd(start.value > ymd(new Date()) ? start.value : ymd(new Date()));
      const span = Math.max(0, Math.round((fromYmd(end.value) - from) / 86400000));
      undated.forEach((s, k) => { s.due = ymd(addDays(from, Math.round((span * (k + 1)) / undated.length))); });
      drawSteps();
    };

    let busy = false;
    const save = async () => {
      if (busy) return;
      busy = true;
      const picked = tags.get();
      const data = {
        title: title.value.trim(), start: start.value, end: end.value, color, notes: cleanNote(notes.value), tags: picked,
        steps: steps.filter((s) => s.title.trim()).map((s) => ({
          id: s.id, title: s.title.trim(), due: s.repeat ? null : s.due || null, time: s.time || null, done: !!s.done, repeat: s.repeat || null,
          ...(s.id ? {} : { phase: s.phase || '', measure: s.measure || '', minutes: s.minutes || null, until: s.until || null }),
        })),
        ...(listPick ? { listId: listPick.value } : {}),
      };
      try {
        const res = g ? await onyx.updateGoal(g.id, data) : await onyx.createGoal(data);
        if (res.warnings?.length) toast(`Saved, but: ${res.warnings.join('  ·  ')}`, 'warn');
        else if (!g) toast(`Goal set: ${res.steps.length} ${res.steps.length === 1 ? 'step' : 'steps'}${lists.length ? ' added to your tasks' : ''}`);
        closePopover();
        await loadTasks();
        refetch();
        if (!sameTags(picked, g?.tags)) reloadTags();
      } catch (err) {
        busy = false;
        fail(err);
      }
    };
    const remove = async () => {
      const open = g.steps.filter((s) => s.taskId && !s.done).length;
      if (!confirm(`Delete the goal "${g.title}"?${open ? ` Its ${open} open ${open === 1 ? 'step is' : 'steps are'} deleted from your tasks too.` : ''}`)) return;
      try {
        await onyx.deleteGoal(g.id);
        closePopover();
        await loadTasks();
        refetch();
        reloadTags();
      } catch (err) {
        fail(err);
      }
    };

    // Breakdown, as in a task's window: as finely as the hammers say, into Magic add for goals.
    let gLevel = goalLevel();
    const gHammers = h('div', { class: 'hammers', role: 'radiogroup', 'aria-label': 'How finely to break it down' });
    const drawGHammers = () => gHammers.replaceChildren(...[1, 2, 3, 4, 5].map((n) => h('button', {
      type: 'button', class: `hammer${n <= gLevel ? ' on' : ''}`, role: 'radio', 'aria-checked': String(n === gLevel), title: GOAL_LEVELS[n - 1].join(': '),
      onclick: () => { gLevel = n; try { localStorage.setItem('onyx.goal-level', String(n)); } catch { /* this visit */ } drawGHammers(); },
    }, icon('hammer'))));
    drawGHammers();
    const breakRow = g && h('div', { class: 'row top breakdown-row' }, icon('hammer'),
      h('div', { class: 'txt' },
        h('div', { class: 'breakdown-head' }, h('b', null, 'Breakdown'), gHammers,
          h('button', { class: 'btn', onclick: (e) => { const r = e.currentTarget.getBoundingClientRect(); closePopover(); openGoalMagic(g, r, gLevel); } }, icon('hammer'), 'Break it down')),
        h('p', { class: 'pop-meta' }, 'Paste an outline and the steps you have: Claude adds measurable steps, timed into your calendar.')));

    showPopover(anchor, [
      title,
      g && originRow({ kind: 'goal', listId: g.listId }),
      progressBox,
      h('div', { class: 'row' }, icon('calendar'), start, h('span', { class: 'dash' }, 'to'), end),
      h('div', { class: 'row' }, icon('tag'), tags.el),
      h('div', { class: 'row top' }, icon('note'), notes),
      h('div', { class: 'row goal-look' }, h('span', { class: 'ico' }), swatches, listPick || null),
      breakRow,
      h('div', { class: 'goal-steps-head' }, h('b', null, 'Steps'),
        h('div', { class: 'grow' }),
        h('button', { class: 'link-btn', title: 'Give the steps without a date evenly spaced dates up to the target', onclick: spread }, 'Spread dates'),
        h('button', { class: 'link-btn', onclick: () => { steps.push({ title: '', due: null, done: false }); drawSteps(steps.length - 1); } }, '+ Add step')),
      stepBox,
      h('p', { class: 'pop-meta' }, lists.length
        ? 'Each step becomes a task in your Tasks panel, calendar and Google. On the globe the goal is one node.'
        : 'Connect Google or Outlook so the steps also become tasks.'),
      h('div', { class: 'pop-actions' },
        g && h('button', { class: 'btn danger', onclick: remove }, icon('trash'), 'Delete'),
        h('div', { class: 'grow' }),
        h('button', { class: 'btn ghost', onclick: () => closePopover() }, 'Cancel'),
        h('button', { class: 'btn primary', onclick: save }, g ? 'Save' : 'Set goal')),
    ], null, { wide: true });
    if (!MOBILE && !g) title.focus();
  }

  // ---- Reading for Magic add and Magic goal: a picture (a screenshot or photo of instructions), a webpage or a Notion
  // page. Each is read as soon as it is added (main: sources.js) and shows as a chip with what was found; what was
  // read goes along when planning. A picture is made small enough to send first (Claude reads about a megapixel).
  const SOURCES_MAX = 4;

  async function shrinkImage(file) {
    const bmp = await createImageBitmap(file);
    const draw = (max, q) => {
      const k = Math.min(1, max / Math.max(bmp.width, bmp.height), Math.sqrt(1150000 / (bmp.width * bmp.height)));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(bmp.width * k));
      c.height = Math.max(1, Math.round(bmp.height * k));
      const g = c.getContext('2d');
      g.fillStyle = '#fff'; // a see-through picture reads as on paper
      g.fillRect(0, 0, c.width, c.height);
      g.drawImage(bmp, 0, 0, c.width, c.height);
      return c.toDataURL('image/jpeg', q);
    };
    let url = draw(1568, 0.86);
    for (const q of [0.74, 0.62, 0.5]) { if (url.length <= 950000) break; url = draw(1568, q); } // the phone's link takes 1 MB
    const thumb = draw(96, 0.7);
    bmp.close?.();
    return { data: url.slice(url.indexOf(',') + 1), type: 'image/jpeg', thumb };
  }

  /** The "Read from" row and its chips. onChange: something was added, read or removed. */
  function sourceBox(onChange = () => {}) {
    const items = [];
    const list = h('div', { class: 'src-list' });
    const file = h('input', { type: 'file', accept: 'image/*', multiple: true, hidden: true, onchange: () => { addFiles(file.files); file.value = ''; } });
    const url = h('input', { type: 'url', class: 'src-url', placeholder: 'Paste a webpage or Notion link', spellcheck: false, autocomplete: 'off', enterkeyhint: 'go' });
    const linkRow = h('div', { class: 'src-link' }, url,
      h('button', { type: 'button', class: 'btn', onclick: () => takeLink() }, 'Read'),
      h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Cancel', onclick: () => { linkRow.hidden = true; } }, icon('x')));
    linkRow.hidden = true;
    url.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); takeLink(); }
      if (e.key === 'Escape') { e.stopPropagation(); linkRow.hidden = true; }
    });
    const takeLink = () => { if (addLink(url.value)) { url.value = ''; linkRow.hidden = true; } };
    // Pages need no AI (their own list of steps is used); reading a picture does: without a key, it says so
    // when one is picked, pasted or dropped, and what to do instead.
    const pictures = !!S.ai?.ready;
    const needKey = h('p', { class: 'src-need', hidden: true }, 'Reading a picture takes a Claude key (Settings → AI). Without one, type or paste what it says into the box.');
    const el = h('div', { class: 'src-box' },
      h('div', { class: 'src-bar' },
        h('span', { class: 'src-lead' }, 'Read from'),
        h('button', { type: 'button', class: 'src-add', title: pictures ? 'A screenshot or photo of instructions, a list or notes' : 'Reading a picture takes a Claude key (Settings → AI)',
          onclick: () => { if (pictures) file.click(); else needKey.hidden = false; } }, icon('camera'), 'Picture'),
        h('button', { type: 'button', class: 'src-add', title: 'A webpage or a Notion page', onclick: () => { linkRow.hidden = !linkRow.hidden; if (!linkRow.hidden) url.focus(); } }, icon('link'), 'Link'),
        !MOBILE && pictures && h('span', { class: 'src-tip' }, 'or Ctrl+V a screenshot'),
        file),
      needKey, linkRow, list);

    const status = (s) => (s.state === 'reading' ? (s.kind === 'image' ? 'Reading the picture…' : 'Reading…')
      : s.state === 'error' ? s.error
        : `${s.words.toLocaleString()} words${s.cut ? ', the first part' : ''}`);
    function paint() {
      list.replaceChildren(...items.map((s) => h('div', { class: `src-chip ${s.state}` },
        s.thumb ? h('img', { class: 'src-thumb', src: s.thumb, alt: '' }) : h('span', { class: 'src-ico' }, icon(s.kind === 'notion' ? 'note' : s.kind === 'image' ? 'camera' : 'globe')),
        h('span', { class: 'src-main' }, h('span', { class: 'src-t' }, s.title), h('small', null, status(s))),
        s.state === 'reading' ? h('span', { class: 'spinner' }) : null,
        s.state === 'error' ? h('button', { type: 'button', class: 'mg-link', onclick: () => start(s) }, 'Try again') : null,
        h('button', { type: 'button', class: 'icon-btn', title: 'Remove', 'aria-label': `Remove ${s.title}`, onclick: () => { items.splice(items.indexOf(s), 1); paint(); } }, icon('x')))));
      list.hidden = !items.length;
      onChange();
    }
    function start(s) {
      s.state = 'reading';
      s.error = '';
      s.promise = onyx.readSource(s.req).then(
        (r) => Object.assign(s, { state: 'ready', kind: r.kind, title: r.title || s.title, url: r.url || s.url || '', text: r.text, words: r.words, cut: r.cut }),
        (err) => Object.assign(s, { state: 'error', error: err?.message || 'Could not read it.' })).finally(paint);
      paint();
    }
    function add(req, shown) {
      if (items.length >= SOURCES_MAX) { toast(`Up to ${SOURCES_MAX} pages or pictures at a time.`, 'warn'); return false; }
      const s = { ...shown, req, words: 0 };
      items.push(s);
      start(s);
      return true;
    }
    function addLink(raw) {
      let v = String(raw || '').trim();
      if (!v) { url.focus(); return false; }
      if (!/^https?:\/\//i.test(v)) v = `https://${v}`;
      let u;
      try { u = new URL(v); } catch { toast('That is not a link.', 'warn'); return false; }
      if (!u.hostname.includes('.')) { toast('That is not a link.', 'warn'); return false; }
      const notion = /(^|\.)notion\.(so|site)$/i.test(u.hostname);
      return add({ kind: 'link', url: u.href }, { kind: notion ? 'notion' : 'web', title: u.hostname.replace(/^www\./, ''), url: u.href });
    }
    async function addFiles(files) {
      if (!pictures) { needKey.hidden = false; return; }
      for (const f of [...(files || [])]) {
        if (!/^image\//.test(f.type)) { toast(`${f.name || 'That file'} is not a picture.`, 'warn'); continue; }
        try {
          const img = await shrinkImage(f);
          const name = f.name && !/^(image|screenshot|img)[\w-]*\.\w+$/i.test(f.name) ? f.name.replace(/\.\w+$/, '') : 'Picture';
          add({ kind: 'image', data: img.data, type: img.type }, { kind: 'image', title: name, thumb: img.thumb });
        } catch {
          toast('That picture could not be opened.', 'warn');
        }
      }
    }
    /** Ctrl+V while this window is open: a picture (a screenshot) is read wherever the cursor is, and a lone
     *  link pasted into the typing box is read rather than typed in. */
    function paste(e) {
      const dt = e.clipboardData;
      let pics = [...(dt?.files || [])].filter((f) => /^image\//.test(f.type));
      if (!pics.length) pics = [...(dt?.items || [])].filter((i) => i.kind === 'file' && /^image\//.test(i.type)).map((i) => i.getAsFile()).filter(Boolean);
      if (pics.length) { e.preventDefault(); addFiles(pics); return; }
      if (!api.box || e.target !== api.box) return;
      const text = (dt?.getData('text/plain') || '').trim();
      if (/^https?:\/\/\S+$/i.test(text)) { e.preventDefault(); addLink(text); }
    }
    /** Pictures dropped anywhere on `target` are read. */
    function dropOn(target) {
      target.addEventListener('dragover', (e) => { if ([...(e.dataTransfer?.types || [])].includes('Files')) e.preventDefault(); });
      target.addEventListener('drop', (e) => {
        const pics = [...(e.dataTransfer?.files || [])];
        if (!pics.length) return;
        e.preventDefault();
        addFiles(pics);
      });
    }
    list.hidden = true;
    const api = {
      el, paste, dropOn,
      box: null, // the typing box: a link pasted there is read
      count: () => items.filter((s) => s.state !== 'error').length,
      reading: () => items.some((s) => s.state === 'reading'),
      settle: () => Promise.allSettled(items.map((s) => s.promise)),
      ready: () => items.filter((s) => s.state === 'ready').map((s) => ({ title: s.title, kind: s.kind, url: s.url || '', text: s.text })),
    };
    pasteInto = api;
    return api;
  }
  // The Magic window open now (the newest one made); a paste anywhere goes to it while its "Read from" row is showing.
  let pasteInto = null;
  document.addEventListener('paste', (e) => { if (pasteInto?.el.isConnected) pasteInto.paste(e); });

  // ---- Magic add for goals: a goal (new, or one that is already set), its dates and whatever is pasted about it
  // (an outline, notes, the steps already there and the ones already done) become phases of measurable steps,
  // one-off or repeating, as finely as the hammers say, each session at a free time in the calendar. The plan is
  // shown first: every step can be renamed or left out, and nothing is made until "Set goal" (or "Add steps").
  const GOAL_LEVELS = [
    ['Milestones', 'A few big milestones and a habit or two'],
    ['Weekly plan', 'About 10 to 25 steps, a few weekly habits'],
    ['Clear steps', '25 to 60 steps, habits for the regular work'],
    ['Detailed', '60 to 120 sessions of 20 to 60 minutes'],
    ['Every day', '120 to 250 small steps: something every day'],
  ];
  const REPEAT_NAMES = { daily: 'Daily', weekdays: 'Weekdays', weekly: 'Weekly', biweekly: 'Every 2 weeks', monthly: 'Monthly' };
  const goalLevel = () => { try { return Math.min(5, Math.max(1, Number(localStorage.getItem('onyx.goal-level')) || 3)); } catch { return 3; } };
  const shortDay = (s) => fromYmd(s).toLocaleDateString([], { month: 'short', day: 'numeric' });
  const minutesText = (m) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60}` : ''}`);

  function openGoalMagic(g, anchor, startLevel) {
    const title = h('input', { type: 'text', class: 'pop-title', placeholder: 'What do you want to achieve?', value: g ? g.title : '', spellcheck: false, disabled: !!g });
    const start = h('input', { type: 'date', value: g ? g.start : ymd(new Date()), title: 'Starts', disabled: !!g });
    const end = h('input', { type: 'date', value: g ? g.end : ymd(addDays(new Date(), 90)), title: 'Target date', disabled: !!g });
    const outline = h('textarea', {
      class: 'gm-outline', rows: MOBILE ? 6 : 8, spellcheck: true,
      // Without a Claude key the steps are the lines written here (goal-magic.js outlineGoal): it asks for them.
      placeholder: S.ai?.ready
        ? `Paste everything about it: an outline of what it involves, notes, links${MOBILE ? '' : ', screenshots'}, how much time you have, and the steps you already have. Mark the ones you have finished with [x] or "done".`
        : 'List the steps, one per line (an outline or a pasted list works). Onyx spreads them out until the target date, each at a free time. Mark the ones you have finished with [x] or "done".',
    });
    let level = startLevel || goalLevel();
    const hammers = h('div', { class: 'hammers', role: 'radiogroup', 'aria-label': 'How finely to break it down' });
    const levelName = h('span', { class: 'gm-level' });
    const drawHammers = () => {
      hammers.replaceChildren(...[1, 2, 3, 4, 5].map((n) => h('button', {
        type: 'button', class: `hammer${n <= level ? ' on' : ''}`, role: 'radio', 'aria-checked': String(n === level), title: GOAL_LEVELS[n - 1].join(': '),
        onclick: () => { level = n; try { localStorage.setItem('onyx.goal-level', String(n)); } catch { /* this visit */ } drawHammers(); },
      }, icon('hammer'))));
      levelName.replaceChildren(h('b', null, GOAL_LEVELS[level - 1][0]), h('span', null, GOAL_LEVELS[level - 1][1]));
    };
    drawHammers();
    const fit = h('input', { type: 'checkbox', checked: true });
    const go = h('button', { class: 'btn primary gm-go', onclick: () => run() }, icon('fit'), g ? 'Break it down' : 'Plan it');
    const out = h('div', { class: 'gm-out' });
    const make = h('button', { class: 'btn primary', hidden: true, onclick: () => create() }, g ? 'Add steps' : 'Set goal');
    let plan = null, busy = false;
    // A course page, a Notion plan or a picture of one, read into the plan along with the outline.
    const src = sourceBox();
    src.box = outline;
    src.dropOn(outline);

    const run = async () => {
      if (busy) return;
      if (!title.value.trim()) { title.focus(); return toast('Give the goal a name first.', 'warn'); }
      busy = true;
      go.disabled = true;
      go.replaceChildren(icon('fit'), 'Planning…');
      make.hidden = true;
      const waiting = (t) => out.replaceChildren(h('div', { class: 'gm-wait' }, h('span', { class: 'spinner' }), h('span', null, t)));
      if (src.reading()) waiting('Reading…');
      await src.settle();
      waiting(!S.ai?.ready ? 'Spreading the steps out…' : level >= 4 ? 'Claude is writing a day-by-day plan. A big one takes a minute or two.' : 'Claude is breaking it down…');
      try {
        plan = await onyx.planGoal({ title: title.value.trim(), start: start.value, end: end.value, outline: outline.value, sources: src.ready(), level, fit: fit.checked, goalId: g?.id || null });
        for (const s of plan.steps) s.on = true;
        draw();
      } catch (err) {
        out.replaceChildren();
        fail(err);
      } finally {
        busy = false;
        go.disabled = false;
        go.replaceChildren(icon('fit'), plan ? 'Plan again' : g ? 'Break it down' : 'Plan it');
      }
    };

    // The plan: a line of numbers, then each phase with its steps (tick to keep, rename in place).
    const draw = () => {
      const picked = plan.steps.filter((s) => s.on);
      const sum = summarize(picked);
      const chip = (n, label) => h('span', { class: 'gm-chip' }, h('b', null, String(n)), label);
      const phases = [...plan.phases, ...(plan.steps.some((s) => !plan.phases.some((p) => p.name === s.phase)) ? [{ name: '', start: '', end: '', milestone: '' }] : [])];
      out.replaceChildren(
        h('div', { class: 'gm-sum' },
          chip(sum.tasks, sum.tasks === 1 ? ' task' : ' tasks'), chip(sum.habits, ' repeating'), chip(sum.once, ' one-off'),
          sum.done ? chip(sum.done, ' already done') : null,
          h('span', { class: 'gm-chip soft' }, `about ${sum.hoursPerWeek} h a week`)),
        ...phases.map((p) => {
          const mine = plan.steps.filter((s) => (p.name ? s.phase === p.name : !plan.phases.some((x) => x.name === s.phase)));
          if (!mine.length) return null;
          const allOn = mine.every((s) => s.on);
          return h('section', { class: 'gm-phase' },
            h('header', null,
              h('div', { class: 'gm-ph-t' }, h('b', null, p.name || 'Other steps'), p.start ? h('span', null, `${shortDay(p.start)} – ${shortDay(p.end)}`) : null),
              h('button', { class: 'link-btn', onclick: () => { for (const s of mine) s.on = !allOn; draw(); } }, allOn ? 'Leave all out' : 'Keep all')),
            p.milestone && h('p', { class: 'gm-milestone' }, icon('flag'), p.milestone),
            ...mine.map(stepRow));
        }),
        h('p', { class: 'pop-meta' }, fit.checked
          ? 'Each session has a time that is free in your calendar (for a repeating step, on most of its days). Steps further out than six weeks keep their date and find their time later.'
          : 'The steps keep their dates; give them times later from the goal.'));
      make.hidden = !picked.length;
      make.textContent = g ? `Add ${picked.length} ${picked.length === 1 ? 'step' : 'steps'}` : `Set goal: ${picked.length} ${picked.length === 1 ? 'task' : 'tasks'}`;
    };
    // The numbers for what is kept: each step knows how many sessions it has (goal-plan.js timesIn).
    const summarize = (steps) => {
      const live = steps.filter((s) => !s.done);
      const from = start.value > ymd(new Date()) ? start.value : ymd(new Date());
      const weeks = Math.max(1, (fromYmd(end.value) - fromYmd(from)) / (7 * 86400000));
      const minutes = live.reduce((n, s) => n + (s.minutes || 0) * (s.sessions || 1), 0);
      return { tasks: steps.length, habits: live.filter((s) => s.repeat).length, once: live.filter((s) => !s.repeat).length, done: steps.length - live.length, hoursPerWeek: Math.round((minutes / 60 / weeks) * 10) / 10 };
    };
    const stepRow = (s) => {
      const box = h('input', { type: 'checkbox', checked: s.on, title: s.on ? 'Kept: untick to leave it out' : 'Left out: tick to keep it' });
      box.onchange = () => { s.on = box.checked; draw(); };
      const name = limitName(h('input', { type: 'text', class: 'gm-name', value: s.title, spellcheck: false, oninput: (e) => { s.title = e.target.value; } }), { count: false });
      const when = s.repeat
        ? `${REPEAT_NAMES[s.repeat]} · ${shortDay(s.due)} – ${shortDay(s.until || end.value)}`
        : shortDay(s.due);
      const at = s.time ? fmtTime(at2(s.due, s.time)) : '';
      return h('div', { class: `gm-step${s.on ? '' : ' off'}${s.done ? ' done' : ''}${s.repeat ? ' habit' : ''}` },
        box,
        h('div', { class: 'gm-body' },
          name,
          h('div', { class: 'gm-meta' },
            s.done ? h('span', { class: 'gm-tag done' }, icon('check'), 'Already done') : h('span', { class: `gm-tag${s.repeat ? ' rep' : ''}` }, s.repeat ? icon('repeat') : icon('calendar'), when),
            !s.done && (at || s.minutes) && h('span', { class: 'gm-tag' }, icon('clock'), [at, s.minutes ? minutesText(s.minutes) : ''].filter(Boolean).join(' · ')),
            s.clash ? h('span', { class: 'gm-tag warn', title: 'No time was free on every one of its days: it overlaps something on those' }, `busy on ${s.clash} ${s.clash === 1 ? 'day' : 'days'}`) : null,
            s.measure && h('span', { class: 'gm-measure' }, s.measure)),
          !s.done && stepDetails(s)));
    };
    // What Claude added for the step's block (a checklist, links, a tip): shown folded, each piece can be taken off.
    const stepDetails = (s) => {
      const n = (s.checklist?.length || 0) + (s.links?.length || 0) + (s.tip ? 1 : 0);
      if (!n) return null;
      const off = (key, i) => (ev) => {
        ev.preventDefault();
        if (i == null) delete s[key]; else { s[key].splice(i, 1); if (!s[key].length) delete s[key]; }
        open.add(s.key);
        draw();
      };
      const x = (fn, what) => h('button', { type: 'button', class: 'x', title: `Take ${what} off`, 'aria-label': `Take ${what} off`, onclick: fn }, icon('x'));
      const parts = [
        s.checklist?.length && `${s.checklist.length} to tick`,
        s.links?.length && `${s.links.length} ${s.links.length === 1 ? 'link' : 'links'}`,
        s.tip && 'a tip',
      ].filter(Boolean);
      const box = h('details', { class: 'gm-details', open: open.has(s.key) },
        h('summary', null, icon('tasks'), `On its block: ${parts.join(' · ')}`),
        s.tip && h('div', { class: 'gm-d-row gm-tip' }, h('span', null, s.tip), x(off('tip'), 'the tip')),
        s.checklist?.length && h('ul', { class: 'gm-d-list' }, s.checklist.map((c, i) => h('li', { class: 'gm-d-row' }, h('span', { class: 'gm-d-box' }), h('span', null, c), x(off('checklist', i), `"${c}"`)))),
        s.links?.length && h('div', { class: 'gm-d-links' }, s.links.map((l, i) => h('div', { class: 'gm-d-row' },
          icon('link'), h('button', { type: 'button', class: 'link-btn inline', title: l.url, onclick: () => onyx.open(l.url) }, l.title),
          h('small', null, (() => { try { return new URL(l.url).hostname.replace(/^www\./, ''); } catch { return ''; } })()), x(off('links', i), 'this link')))));
      box.addEventListener('toggle', () => { if (box.open) open.add(s.key); else open.delete(s.key); });
      return box;
    };
    const open = new Set(); // steps whose details are unfolded, kept across redraws
    const at2 = (day, time) => { const [hh, mm] = time.split(':').map(Number); const d = fromYmd(day); d.setHours(hh, mm, 0, 0); return d; };

    const create = async () => {
      const picked = plan.steps.filter((s) => s.on && s.title.trim());
      if (!picked.length) return;
      const steps = picked.map((s) => ({
        title: s.title.trim(), due: s.due, time: s.done ? null : s.time || null, repeat: s.repeat || null, until: s.until || null,
        done: !!s.done, phase: s.phase || '', measure: s.measure || '', minutes: s.minutes || null,
        // For its block: what Claude added and was not taken off.
        ...(s.done ? {} : { checklist: s.checklist || [], links: s.links || [], tip: s.tip || '' }),
      }));
      make.disabled = go.disabled = true;
      const live = steps.filter((s) => !s.done).length;
      make.textContent = `Making ${live} ${live === 1 ? 'task' : 'tasks'}…`;
      try {
        let res;
        if (g) {
          const kept = g.steps.map((s) => ({ id: s.id, title: s.title, due: s.repeat ? null : s.due || null, time: s.time || null, done: !!s.done, repeat: s.repeat || null }));
          res = await onyx.updateGoal(g.id, { steps: [...kept, ...steps] });
        } else {
          res = await onyx.createGoal({
            title: title.value.trim(), start: start.value, end: end.value, color: COLORS[goals.length % COLORS.length],
            // The outline, and where the plan was read from.
            notes: [cleanNote(outline.value), ...src.ready().map((s) => `${s.title}${s.url ? `: ${s.url}` : ''}`)].filter(Boolean).join('\n').slice(0, 8000),
            tags: [...tagFilter].map((t) => tagInfo(t)?.name || t), steps,
          });
        }
        if (res.warnings?.length) toast(`Saved, but: ${res.warnings.slice(0, 3).join('  ·  ')}${res.warnings.length > 3 ? ` and ${res.warnings.length - 3} more` : ''}`, 'warn');
        else toast(g ? `${steps.length} steps added to "${g.title}"` : `Goal set: ${steps.length} steps, ${live} of them in your tasks`);
        closePopover();
        await loadGoals();
        await loadTasks();
        refetch();
      } catch (err) {
        make.disabled = go.disabled = false;
        draw();
        fail(err);
      }
    };

    showPopover(anchor, [
      h('div', { class: 'gm-head' }, icon('fit'), h('b', null, g ? 'Break down this goal' : 'Adaptive Add goal')),
      title,
      h('div', { class: 'row' }, icon('calendar'), start, h('span', { class: 'dash' }, 'to'), end),
      h('div', { class: 'row top' }, icon('note'), outline),
      h('div', { class: 'row gm-src' }, src.el),
      // How finely Claude writes the steps: without a key the steps are the ones listed, so there is nothing to set.
      S.ai?.ready && h('div', { class: 'row gm-meter' }, icon('hammer'), h('div', { class: 'txt' }, h('div', { class: 'breakdown-head' }, h('b', null, 'Breakdown'), hammers), levelName)),
      h('label', { class: 'row gm-fit' }, fit, h('span', null, 'Give every session a free time in my calendar')),
      h('div', { class: 'row gm-go-row' }, go),
      out,
      h('div', { class: 'pop-actions' },
        h('div', { class: 'grow' }),
        h('button', { class: 'btn ghost', onclick: () => closePopover() }, 'Cancel'),
        make),
    ], null, { wide: true });
    if (!MOBILE) (g ? outline : title).focus();
  }

  // ------------------------------------------------------------ sidebar

  function renderMini() {
    const first = new Date(miniMonth.getFullYear(), miniMonth.getMonth(), 1);
    const offset = (first.getDay() - S.settings.weekStart + 7) % 7;
    const view = calendar.view;
    const today = new Date();
    const cells = [];
    for (let i = 0; i < 7; i++) {
      cells.push(h('span', { class: 'dow' }, new Date(2023, 0, 1 + ((i + S.settings.weekStart) % 7)).toLocaleDateString([], { weekday: 'narrow' })));
    }
    for (let i = 0; i < 42; i++) {
      const d = new Date(first.getFullYear(), first.getMonth(), 1 - offset + i);
      const inView = view.type !== 'dayGridMonth' && d >= view.currentStart && d < view.currentEnd;
      cells.push(h('button', {
        class: [d.getMonth() !== first.getMonth() && 'out', sameDay(d, today) && 'today', inView && 'in-view',
          inView && (sameDay(d, view.currentStart) || i % 7 === 0) && 'first',
          inView && (sameDay(addDays(d, 1), view.currentEnd) || i % 7 === 6) && 'last'].filter(Boolean).join(' '),
        onclick: () => {
          calendar.gotoDate(d);
          if (graph.on) { graph.anchor = d; if (graph.kind === 'range') graph.kind = 'week'; renderGraphBar(); loadGraph(); }
          closeDrawers();
        },
      }, h('i', null, d.getDate())));
    }
    const step = (n) => { miniMonth = new Date(first.getFullYear(), first.getMonth() + n, 1); renderMini(); };
    $('#mini').replaceChildren(
      h('div', { class: 'mini-head' },
        h('b', null, first.toLocaleDateString([], { month: 'long', year: 'numeric' })),
        h('span', null,
          h('button', { class: 'icon-btn', onclick: () => step(-1) }, icon('left')),
          h('button', { class: 'icon-btn', onclick: () => step(1) }, icon('right')))),
      h('div', { class: 'mini-grid' }, cells));
  }

  function toggleCalendar(id) {
    const hidden = { ...S.settings.hidden };
    if (hidden[id]) delete hidden[id]; else hidden[id] = true;
    S.settings.hidden = hidden;
    renderSidebar();
    renderTasks();
    saveSettings({ hidden }, true).then(() => refetch());
  }

  function renderSidebar() {
    const groups = new Map();
    for (const c of S.calendars) {
      if (!groups.has(c.account)) groups.set(c.account, { label: c.accountLabel, provider: c.provider, items: [] });
      groups.get(c.account).items.push(c);
    }
    $('#calendars').replaceChildren(...[...groups.values()].map((g) => h('div', null,
      h('div', { class: 'group-head' }, h('span', null, g.label)),
      g.items.map((c) => h('button', { class: `cal ${visible(c.id) ? 'on' : ''}`, css: { '--c': c.color }, title: visible(c.id) ? 'Shown on the master calendar. Click to hide.' : 'Hidden. Click to show.', onclick: () => toggleCalendar(c.id) },
        h('span', { class: 'box' }, icon('check')),
        h('span', { class: 'name' }, c.name),
        h('span', { class: 'tag' }, c.kind === 'tasklist' ? 'tasks' : ''))))));
    renderGoals();
    renderTagList();
  }

  function toggleTagFilter(name) {
    const key = name.toLowerCase();
    if (tagFilter.has(key)) tagFilter.delete(key); else tagFilter.add(key);
    renderTagList();
    renderTasks();
    refetch();
  }

  function cycleTagColor(tag) {
    const next = COLORS[(COLORS.indexOf(tag.color) + 1) % COLORS.length];
    act(() => onyx.setTagColor(tag.name, next));
  }

  // Double-click a tag's name to rename it; renaming onto an existing tag merges the two.
  function renameTagInline(tag, label) {
    const input = h('input', { type: 'text', class: 'tag-rename', value: tag.name, spellcheck: false });
    const done = (keep) => {
      const name = input.value.trim().replace(/^#+/, '');
      if (keep && name && name !== tag.name) act(() => onyx.renameTag(tag.name, name));
      else renderTagList();
    };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') done(true); if (e.key === 'Escape') { e.stopPropagation(); done(false); } });
    input.addEventListener('blur', () => done(true));
    label.replaceWith(input);
    input.focus();
    input.select();
  }

  function renderTagList() {
    const box = $('#tag-list');
    if (!S.tags.length) {
      box.replaceChildren(h('div', { class: 'group-head' }, h('span', null, 'Tags')),
        h('p', { class: 'side-hint' }, 'Tag any block, event or task to group it. Tags stay in Onyx.'));
      return;
    }
    box.replaceChildren(
      h('div', { class: 'group-head' }, h('span', null, 'Tags'),
        tagFilter.size > 0 && h('button', { class: 'link-btn', onclick: () => { tagFilter.clear(); renderTagList(); renderTasks(); refetch(); } }, 'Show all')),
      ...S.tags.map((t) => {
        const label = h('span', { class: 'name', ondblclick: (e) => { e.stopPropagation(); renameTagInline(t, label); } }, `#${t.name}`);
        const on = tagFilter.has(t.name.toLowerCase());
        return h('div', { class: `cal tagrow ${on ? 'on' : ''} ${tagFilter.size && !on ? 'faded' : ''}`, css: { '--c': t.color }, title: 'Click to show only this tag. Double-click to rename.', onclick: () => toggleTagFilter(t.name) },
          h('button', { class: 'swatch', title: 'Change colour', onclick: (e) => { e.stopPropagation(); cycleTagColor(t); } }),
          label,
          h('span', { class: 'tag' }, t.count),
          h('button', { class: 'del', title: 'Delete this tag everywhere', onclick: (e) => {
            e.stopPropagation();
            if (confirm(`Remove #${t.name} from ${t.count} ${t.count === 1 ? 'entry' : 'entries'}?`)) { tagFilter.delete(t.name.toLowerCase()); act(() => onyx.deleteTag(t.name)); }
          } }, icon('x')));
      }));
  }

  // ------------------------------------------------------------ settings

  // Eye breaks (1.139.0, src/main/eyes.js): the 20-20-20 card, and a longer screen break each hour.
  // Only time at the screen counts; being away from the mouse and keyboard counts as the break.
  function eyeBreaksField(s) {
    const e = { on: true, every: 20, long: 60, ...s.eyeBreaks };
    const save = (patch) => saveSettings({ eyeBreaks: { ...e, ...patch } }, true).then(() => Object.assign(e, patch));
    const pick = (value, options, key) => h('select', { disabled: !e.on || undefined, onchange: (ev) => save({ [key]: Number(ev.target.value) }) },
      options.map(([label, v]) => h('option', { value: v, selected: v === value }, label)));
    const every = pick(e.every, [['Every 15 min', 15], ['Every 20 min', 20], ['Every 30 min', 30], ['Every 45 min', 45]], 'every');
    const long = pick(e.long, [['No longer breaks', 0], ['5-min break each 45 min', 45], ['5-min break each hour', 60], ['5-min break each 90 min', 90], ['5-min break each 2 hours', 120]], 'long');
    return field('Eye breaks',
      'The 20-20-20 rule eye doctors give: every 20 minutes at the screen, look at something 20 feet (6 m) away for 20 seconds, and blink. A small card in the corner counts it down. Time away from the mouse and keyboard counts as a break.',
      h('div', { class: 'eye-breaks' },
        toggle(e.on, (v) => save({ on: v }).then(() => { every.disabled = long.disabled = !v; })),
        every, long,
        h('button', { class: 'btn', onclick: () => onyx.eyesTest('look').catch(fail) }, 'Try it')));
  }

  // Wake-up and bedtime alarms (1.148.0, src/main/dayalarms.js). The phone rings them over the lock screen
  // every day; turning one off opens the review. The PC opens the same review at the same times.
  function dayAlarmsField(s) {
    const d = dayAlarmsOf(s);
    const save = (k, patch) => {
      d[k] = { ...d[k], ...patch };
      return saveSettings({ dayAlarms: { wake: d.wake, sleep: d.sleep } }, true).then(() => { handAlarms(nextRun.items || []); queueDayLines(); });
    };
    const row = (k, label, hint) => {
      // The time can be set with the alarm off too: it is also where its line is on the calendar.
      const time = h('input', { type: 'time', value: d[k].at, onchange: (e) => { if (/^\d{2}:\d{2}$/.test(e.target.value)) save(k, { at: e.target.value }); } });
      return h('div', { class: 'day-alarm' },
        toggle(d[k].on, (v) => save(k, { on: v })),
        h('span', { class: 'day-alarm-label' }, h('b', null, label), h('small', null, hint)),
        time);
    };
    // On the phone: Android 14 asks separately before an alarm may fill the locked screen.
    const lockCheck = h('div', { class: 'day-alarm-lock', hidden: true });
    if (onyx.isPhone && onyx.launcher?.info) {
      onyx.launcher.info().then((i) => {
        if (i?.fullScreen !== false) return;
        lockCheck.hidden = false;
        lockCheck.replaceChildren(h('small', null, 'Android hasn\'t let Onyx fill the lock screen yet, so these would ring as a notification.'),
          h('button', { class: 'btn primary', onclick: () => onyx.launcher.open('fullscreen') }, 'Allow'));
      }).catch(() => {});
    }
    // The morning note (1.149.0): on the wake-up screen, above today's plan, every morning until changed.
    const note = h('textarea', { class: 'day-alarm-note', rows: 3, maxlength: 600, spellcheck: true, value: d.wake.note || '',
      placeholder: 'A note for the morning, e.g. "Phone on the desk. Water, then the first block."',
      onchange: (e) => save('wake', { note: e.target.value.trim() }).then(() => toast(e.target.value.trim() ? 'The note will show when the alarm rings' : 'Note taken off')) });
    const noteRow = h('label', { class: 'day-alarm-note-row' }, h('small', null, 'Note on the wake-up screen'), note);
    return field('Wake-up and bedtime alarms',
      `Every day, ${onyx.isPhone ? 'this phone rings' : 'your phone rings (the Onyx app on it)'} full screen, over the lock screen, until you press a button. Turn it off and the review opens. ${onyx.isPhone ? '' : 'Onyx here opens it at the same times. '}Set the times to suit you: they are also the red and purple lines across the calendar, which you can drag.`,
      h('div', { class: 'day-alarms' },
        row('wake', 'Wake up', 'Opens last night\'s review, with today\'s plan'),
        noteRow,
        row('sleep', 'Bedtime', 'Opens tonight\'s review: what you did, what could go better, tomorrow\'s plan'),
        h('div', { class: 'day-alarm day-lines-row' },
          toggle(s.dayLines !== false, (v) => saveSettings({ dayLines: v }, true).then(queueDayLines)),
          h('span', { class: 'day-alarm-label' }, h('b', null, 'Show them on the calendar'),
            h('small', null, 'A red line at wake-up and a purple one at bedtime, across every day. Drag one to change its time; click it for its alarm and review.'))),
        lockCheck));
  }

  async function saveSettings(patch, quiet) {
    try {
      const next = await onyx.settings(patch);
      if (!quiet) applyState(next);
      else { S.settings = next.settings; S.mcp = next.mcp; S.tags = next.tags; }
    } catch (err) {
      fail(err);
    }
  }

  // ------------------------------------------------------------ panel widths
  // The sidebar, Tasks and News panels are widened or narrowed by dragging their inner
  // edge; the widths are kept per PC (settings.panels). Double-click an edge for the usual width.
  const PANELS = {
    side: { prop: '--side-w', def: 248, min: 200, max: 480, edge: 'right', grip: () => $('#layout'), el: () => $('#sidebar') },
    tasks: { prop: '--tasks-w', def: 300, min: 230, max: 700, edge: 'left', grip: () => $('#tasks'), el: () => $('#tasks') },
    news: { prop: '--news-open-w', def: 380, min: 300, max: 960, edge: 'left', grip: () => $('#news'), el: () => $('#news') },
  };
  const CALENDAR_MIN = 380; // the calendar always keeps at least this much width

  function clampPanel(key, px) {
    const p = PANELS[key];
    const shown = (k) => {
      const r = PANELS[k].el().getBoundingClientRect();
      return r.width && getComputedStyle(PANELS[k].el()).display !== 'none' ? r.width : 0;
    };
    const others = Object.keys(PANELS).filter((k) => k !== key).reduce((sum, k) => sum + shown(k), 0);
    const room = ($('#layout').clientWidth || window.innerWidth) - others - CALENDAR_MIN;
    return Math.round(Math.max(p.min, Math.min(px, p.max, Math.max(p.min, room))));
  }

  // A panel dragged 30% narrower than it can go snaps shut to a slim tab at its edge; a click
  // on the tab opens it again at its width. (News already folds to its own tab.)
  const SNAP = 0.7;
  const TAB_W = 30;
  const collapsed = (k) => !!S?.settings?.collapsed?.[k];
  // A panel that is not showing leaves its slim tab (like News does), so it is always one click away:
  // Tasks is shut when it was snapped shut, or switched off with the button in the top bar.
  const shut = (k) => collapsed(k) || (k === 'tasks' && S?.settings?.tasksPanel === false);

  function setCollapsed(key, on) {
    if (key === 'news') { setNewsOpen(!on); return; }
    S.settings.collapsed = { ...(S.settings.collapsed || {}), [key]: on };
    const reopenTasks = key === 'tasks' && !on && S.settings.tasksPanel === false; // its tab also undoes the top-bar switch
    if (reopenTasks) S.settings.tasksPanel = true;
    saveSettings({ collapsed: { [key]: on }, ...(reopenTasks ? { tasksPanel: true } : {}) }, true);
    $('#toggle-tasks').classList.toggle('on', !MOBILE && !shut('tasks'));
    applyPanelWidths();
    calendar?.updateSize();
  }

  function applyPanelWidths() {
    if (MOBILE) return;
    const saved = S?.settings?.panels || {};
    for (const k of ['side', 'tasks']) $('#layout').classList.toggle(`${k}-collapsed`, shut(k));
    $('#toggle-tasks').classList.toggle('on', !shut('tasks'));
    // When room is short, Tasks gives way first, then the sidebar, then News.
    for (const k of ['tasks', 'side', 'news']) {
      $('#layout').style.setProperty(PANELS[k].prop, `${shut(k) ? TAB_W : clampPanel(k, saved[k] || PANELS[k].def)}px`);
    }
  }

  function savePanelWidth(key, px) {
    S.settings.panels = { ...(S.settings.panels || {}), [key]: px };
    saveSettings({ panels: { [key]: px } }, true);
  }

  if (!MOBILE) {
    for (const [key, p] of Object.entries(PANELS)) {
      const grip = h('div', { class: `panel-grip ${key}`, title: 'Drag to resize (far past its narrowest, it snaps shut to a tab) · double-click for the usual width' });
      p.grip().prepend(grip);
      // The tab a shut panel becomes (News has its own).
      if (key !== 'news') {
        const label = key === 'side' ? 'Calendars' : 'Tasks';
        p.el().prepend(h('button', { class: `panel-tab ${key}`, title: `Open ${label.toLowerCase()}`, onclick: () => setCollapsed(key, false) },
          icon(key === 'side' ? 'calendar' : 'tasks'), h('span', { class: 'panel-tab-label' }, label)));
      }
      grip.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        grip.setPointerCapture(e.pointerId);
        const startX = e.clientX;
        const startW = p.el().getBoundingClientRect().width;
        let width = startW;
        let frame = 0;
        grip.classList.add('on');
        document.body.classList.add('resizing');
        let snap = false;
        const move = (ev) => {
          const dx = ev.clientX - startX;
          const wanted = startW + (p.edge === 'left' ? -dx : dx);
          // Far past its narrowest: it will snap shut when let go (it fades to say so).
          snap = wanted < p.min * SNAP;
          p.el().classList.toggle('snap-ready', snap);
          width = clampPanel(key, wanted);
          $('#layout').style.setProperty(p.prop, `${width}px`);
          if (!frame) frame = requestAnimationFrame(() => { frame = 0; calendar?.updateSize(); });
        };
        const up = () => {
          grip.removeEventListener('pointermove', move);
          grip.removeEventListener('pointerup', up);
          grip.removeEventListener('pointercancel', up);
          grip.classList.remove('on');
          document.body.classList.remove('resizing');
          p.el().classList.remove('snap-ready');
          if (snap) {
            $('#layout').style.setProperty(p.prop, `${clampPanel(key, startW)}px`); // its width, for when it opens again
            setCollapsed(key, true);
            return;
          }
          calendar?.updateSize();
          if (Math.round(width) !== Math.round(startW)) savePanelWidth(key, width);
        };
        grip.addEventListener('pointermove', move);
        grip.addEventListener('pointerup', up);
        grip.addEventListener('pointercancel', up);
      });
      grip.addEventListener('dblclick', () => {
        $('#layout').style.setProperty(p.prop, `${clampPanel(key, p.def)}px`);
        calendar?.updateSize();
        savePanelWidth(key, null);
      });
    }
    window.addEventListener('resize', applyPanelWidths);
  }

  function applyState(next) {
    S = next;
    applyPanelWidths();
    calendar.setOption('firstDay', S.settings.weekStart);
    for (const [k, v] of Object.entries(timeFormats())) calendar.setOption(k, v);
    $('#layout').classList.toggle('no-tasks', !S.settings.tasksPanel && MOBILE); // on the PC a hidden Tasks panel leaves its tab
    $('#toggle-tasks').classList.toggle('on', !MOBILE && !shut('tasks'));
    calendar.updateSize();
    renderSidebar();
    renderMini();
    renderTasks();
    queueDayLines();
    if (!$('#modal').hidden && $('.sheet.settings', $('#modal'))) openSettings(settingsTab); // not over a Magic or Hyperfocus sheet
  }

  /** Runs something that changes accounts or calendars, then redraws everything. */
  async function act(fn, done) {
    try {
      const next = await fn();
      if (next?.errors?.length) toast(next.errors.join('  ·  '), 'error');
      if (next?.settings) applyState(next);
      refetch(true);
      loadTasks(true);
      if (done) toast(done);
    } catch (err) {
      fail(err);
    }
  }

  const field = (title, hint, control) => h('div', { class: 'field' }, h('div', { class: 'txt' }, h('b', null, title), hint && h('small', null, hint)), control);

  /** How a live sheet was read last: its file or link, its tab, how many blocks, and what went wrong. */
  function sheetStatus(a) {
    const s = a.sheet;
    const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
    const bits = [a.file || 'Link', a.tab && `tab "${a.tab}"`, a.rules && 'your rules', s && plural(s.blocks, 'block'),
      s?.skipped && `${plural(s.skipped, 'row')} without a date`, s?.left && `${s.left} left out by the rules`].filter(Boolean);
    return bits.join(' · ') + (s?.error ? `. Last read failed: ${s.error}` : '');
  }

  /**
   * Things in a box put in order by hand: press and hold one (a mouse needs no wait), then move it; the others
   * slide out of its way as it passes their middle, and letting go gives done() the new order of their keys
   * (null when the browser took the touch back). A swipe that moves before the hold is up still scrolls.
   * axis 'y' is a column; 'x' is a row, which may wrap; 'grid' is tiles of any size, each taking the place
   * of the one it is dropped over. skip(target) leaves a press to something inside. moved() runs after each
   * step (to lay the tiles out again by their new order), and scale() is how much the box is shrunk on screen.
   */
  function dragToOrder(box, { axis = 'y', items, key, done, skip, moved, scale, hold = 230 }) {
    let d = null; // { el, x, y, sx, sy, gx, gy, on, timer }
    const k = () => scale?.() || 1;
    const place = () => {
      d.el.style.transform = '';
      const r = d.el.getBoundingClientRect();
      // Where it was taken hold of, kept inside it when it changes size (a tile becoming small).
      const gx = Math.min(d.gx, r.width), gy = Math.min(d.gy, r.height);
      d.el.style.transform = `translate(${axis === 'y' ? 0 : (d.x - gx - r.left) / k()}px, ${(d.y - gy - r.top) / k()}px)`;
    };
    // The others slide to their new places rather than jump.
    const slide = (change) => {
      const others = items().filter((e) => e !== d.el);
      const was = new Map(others.map((e) => [e, e.getBoundingClientRect()]));
      change();
      for (const e of others) {
        const a = was.get(e), b = e.getBoundingClientRect();
        if (a.left === b.left && a.top === b.top) continue;
        e.style.transition = 'none';
        e.style.transform = `translate(${(a.left - b.left) / k()}px, ${(a.top - b.top) / k()}px)`;
        requestAnimationFrame(() => { e.style.transition = ''; e.style.transform = ''; });
      }
    };
    const reorder = () => {
      const list = items(), i = list.indexOf(d.el);
      const mid = (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r }; };
      let to = i;
      if (axis === 'y') {
        for (let j = i + 1; j < list.length; j++) if (d.y > mid(list[j]).y) to = j;
        for (let j = i - 1; j >= 0; j--) if (d.y < mid(list[j]).y) to = j;
      } else if (axis === 'grid') {
        // Over another tile, well inside it (so tiles that change size as they move don't swap back and forth).
        list.forEach((e, j) => {
          if (e === d.el) return;
          const r = e.getBoundingClientRect(), ix = r.width * 0.2, iy = r.height * 0.2;
          if (d.x > r.left + ix && d.x < r.right - ix && d.y > r.top + iy && d.y < r.bottom - iy) to = j;
        });
      } else {
        list.forEach((e, j) => {
          if (e === d.el) return;
          const { x, r } = mid(e);
          if (d.y < r.top || d.y > r.bottom) return;
          if ((j > i && d.x > x) || (j < i && d.x < x)) to = j;
        });
      }
      if (to !== i) slide(() => { if (to > i) list[to].after(d.el); else list[to].before(d.el); moved?.(); });
    };
    const end = (keep) => {
      if (!d) return;
      const { el, on, timer } = d;
      d = null;
      clearTimeout(timer);
      removeEventListener('pointermove', move, true);
      removeEventListener('pointerup', up, true);
      removeEventListener('pointercancel', cancel, true);
      if (!on) return;
      el.classList.remove('lp-lift');
      el.style.transform = '';
      box.closest('.lp-phone')?.classList.remove('lp-dragging');
      done(keep ? items().map(key) : null);
    };
    const lift = () => {
      if (!d || d.on) return;
      d.on = true;
      d.el.classList.add('lp-lift');
      box.closest('.lp-phone')?.classList.add('lp-dragging');
      try { navigator.vibrate?.(10); } catch { /* no buzz */ }
      place();
    };
    const move = (e) => {
      if (!d) return;
      d.x = e.clientX;
      d.y = e.clientY;
      if (!d.on) {
        if (Math.hypot(d.x - d.sx, d.y - d.sy) > 8) end(false); // moved before the hold: a scroll, left alone
        return;
      }
      e.preventDefault();
      place();
      reorder();
      place();
    };
    const up = () => end(true);
    const cancel = () => end(false);
    box.addEventListener('pointerdown', (e) => {
      if (d || (e.pointerType === 'mouse' && e.button !== 0) || skip?.(e.target)) return;
      const el = items().find((x) => x.contains(e.target));
      if (!el) return;
      const r = el.getBoundingClientRect();
      d = { el, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, gx: e.clientX - r.left, gy: e.clientY - r.top, on: false, timer: 0 };
      addEventListener('pointermove', move, true);
      addEventListener('pointerup', up, true);
      addEventListener('pointercancel', cancel, true);
      if (e.pointerType === 'mouse') lift();
      else d.timer = setTimeout(lift, hold);
    });
    // Held and moving: the page doesn't scroll under the finger (only a touch's own events can stop that).
    box.addEventListener('touchmove', (e) => { if (d?.on) e.preventDefault(); }, { passive: false });
    box.addEventListener('contextmenu', (e) => { if (d) e.preventDefault(); });
  }

  /**
   * Where each of n shortcut tiles goes in the bento box, four cells across: [column, row, width, height].
   * One fills the row and two share it; from three on, the first is big (two by two) and the rest fill in
   * beside it, then rows of four small ones, and a last row that never ends in a gap. The phone lays them
   * out the same way (LockShortcuts.bento).
   */
  function bentoTiles(n) {
    const S = [1, 1], W = [2, 1], B = [2, 2], F = [4, 1];
    const sizes = n === 1 ? [F] : n === 2 ? [W, W] : n === 3 ? [B, W, W] : n === 4 ? [B, W, S, S] : [];
    if (n >= 5) {
      sizes.push(B);
      let rest = n - 1;
      for (; rest >= 4; rest -= 4) sizes.push(S, S, S, S);
      sizes.push(...[[], [F], [W, W], [W, S, S]][rest]);
    }
    const taken = [];
    const free = (c, r, w, tall) => {
      for (let y = r; y < r + tall; y++) for (let x = c; x < c + w; x++) if (taken[y]?.[x]) return false;
      return true;
    };
    return sizes.map(([w, tall]) => {
      for (let r = 0; ; r++) {
        for (let c = 0; c + w <= 4; c++) {
          if (!free(c, r, w, tall)) continue;
          for (let y = r; y < r + tall; y++) for (let x = c; x < c + w; x++) (taken[y] ||= [])[x] = true;
          return [c, r, w, tall];
        }
      }
    });
  }

  /** The big tile's line over the name: what it opens (APP, AUDIO, FILE, or the link's site or app), as LockShortcuts.kindOf. */
  function shortcutKind(s) {
    if (s.kind === 'app') return 'APP';
    if (s.kind === 'file') {
      const audio = s.type && s.type !== 'application/octet-stream' ? s.type.startsWith('audio/') : /\.(mp3|m4a|aac|wav|ogg|oga|opus|flac|amr|mid|midi)$/i.test(s.name || '');
      return audio ? 'AUDIO' : 'FILE';
    }
    const t = s.target || '';
    try {
      const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(t) ? t : `https://${t}`);
      return u.hostname ? u.hostname.replace(/^www\./, '').toUpperCase() : u.protocol.replace(/:$/, '').toUpperCase() || 'LINK';
    } catch {
      return 'LINK';
    }
  }

  /**
   * A shortcut's icon, as the phone draws it (LockShortcuts.mark): its own picture while the phone still has
   * it ({ src }, from urls: name → address, setup.images), else its emoji, else a mark for what it opens ({ text }).
   */
  function shortcutIcon(s, urls) {
    const src = s.image && urls?.[s.image];
    if (src) return { src };
    return { text: s.icon || (s.kind === 'file' ? '📄' : s.kind === 'app' ? '▦' : '🔗') };
  }

  /**
   * An SVG made ready to draw as a picture, its short side `side` pixels so its middle square comes out sharp:
   * { text, width, height }. One with no size of its own (an icon's usual way) takes its viewBox's; one with
   * no viewBox gets its size as one, so it scales rather than crops. Null for text that isn't an SVG.
   */
  function svgSized(text, side = 384) {
    const m = /<svg\b[^>]*>/i.exec(text || '');
    if (!m) return null;
    const tag = m[0];
    const attr = (name) => new RegExp(`\\s${name}\\s*=\\s*(["'])([^"']*)\\1`, 'i').exec(tag)?.[2];
    const num = (v) => (v && /^\s*\d*\.?\d+\s*(px)?\s*$/i.test(v) ? parseFloat(v) : 0);
    const box = (attr('viewBox') || '').trim().split(/[\s,]+/).map(Number);
    const hasBox = box.length === 4 && box[2] > 0 && box[3] > 0;
    let w = num(attr('width')), tall = num(attr('height'));
    if (!(w > 0 && tall > 0)) [w, tall] = hasBox ? [box[2], box[3]] : [side, side];
    const k = side / Math.min(w, tall);
    const width = Math.round(w * k), height = Math.round(tall * k);
    let open = tag.replace(/\s(width|height)\s*=\s*(["'])[^"']*\2/gi, '');
    if (!hasBox) open = open.replace(/^<svg\b/i, `<svg viewBox="0 0 ${w} ${tall}"`);
    open = open.replace(/^<svg\b/i, `<svg width="${width}" height="${height}"`);
    return { text: text.slice(0, m.index) + open + text.slice(m.index + tag.length), width, height };
  }

  /**
   * An SVG picked as a shortcut's icon, drawn here (Android can't read SVGs): its middle square, 192 pixels
   * across, as a PNG in base64, for the phone to keep as it keeps any picture (ShortcutImages).
   */
  function svgToPng(svg) {
    return new Promise((resolve, reject) => {
      const sized = svgSized(svg);
      if (!sized) { reject(new Error('That file isn\'t a picture Onyx can read.')); return; }
      const img = new Image();
      img.onload = () => {
        try {
          const c = document.createElement('canvas');
          c.width = c.height = 192;
          const side = Math.min(sized.width, sized.height);
          c.getContext('2d').drawImage(img, (sized.width - side) / 2, (sized.height - side) / 2, side, side, 0, 0, 192, 192);
          resolve(c.toDataURL('image/png').replace(/^data:image\/png;base64,/, ''));
        } catch {
          reject(new Error('That SVG couldn\'t be drawn.'));
        }
      };
      img.onerror = () => reject(new Error('That SVG couldn\'t be drawn.'));
      // A data: address: the page's rules let pictures come from there (not from blob:).
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sized.text)}`;
    });
  }

  /** "2h 05m", "48m 12s", "12s": a countdown as the phone's cards write it (OnyxPanel.span). */
  function panelSpan(ms) {
    const s = Math.max(0, Math.floor(ms / 1000));
    const hh = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    if (hh > 0) return `${hh}h ${String(m).padStart(2, '0')}m`;
    if (m > 0) return `${m}m ${String(sec).padStart(2, '0')}s`;
    return `${sec}s`;
  }

  const PREVIEW_W = 220; // the screen editor's picture, this wide
  const CLOCK_SP = { small: 44, medium: 60, large: 76, huge: 104 }; // LockLayout.clockSp

  /**
   * A screen's editor (the Android app), 'lock' or 'home', in Settings → Home & lock screen: how Onyx looks
   * on it, with a live picture. Its parts in any order, each shown or not; the clock's size and side, the
   * date, how dark the screen behind is; and its own shortcuts, each opening a link, an app or a file. Each
   * screen keeps its own (LockLayout and LockShortcuts on the phone). Every change is saved at once.
   */
  function screenEditor(screen) {
    const home = screen === 'home';
    const box = h('div', { class: 'le', 'data-screen': screen }, h('div', { class: 'card' }, h('p', null, 'Checking…')));
    const PARTS = home
      ? { clock: 'Clock and date', onyx: 'Now and next', shortcuts: 'Shortcuts', widgets: 'Widgets', apps: 'Your apps', noise: 'Noise machine' }
      // The lock screen's calendar cards, each a part of its own (OnyxPanel.PARTS); onyx is all four as one, from a phone app before 1.133.0.
      : { clock: 'Clock and date', now: 'Now and next', warrior: 'Warrior of the day', plan: "Today's plan (review)", goals: 'Goals', quick: 'Add a task', day: 'Today', unstick: 'Unstick', craving: 'Craving breaker', onyx: 'Calendar', shortcuts: 'Shortcuts', music: 'Now playing', notifications: 'Notifications', noise: 'Noise machine' };
    const KINDS = { link: 'Link', app: 'App', file: 'File' };
    let setup = null, apps = null;
    // D.editing: the shortcut in the form (a copy), its place (-1: new) and its screen. It is kept outside this
    // editor because Settings is drawn again on every sync, coming back from the file picker included, and a
    // draft kept in here was lost with it. D.redraw draws the editor showing now.
    const D = lockDraft;
    const editing = () => (D.editing?.screen === screen ? D.editing : null);
    const save = (patch) => onyx.launcher.setLockSetup(patch, screen).then((s) => { setup = s; draw(); }).catch((err) => fail(err));
    const L = () => setup.layout;
    const shows = (p) => !L().hidden.includes(p);
    const setLayout = (patch) => save({ layout: { ...L(), ...patch } });
    const move = (list, i, by) => { const out = [...list]; const j = i + by; if (j < 0 || j >= out.length) return out; [out[i], out[j]] = [out[j], out[i]]; return out; };
    const kindIcon = (s) => shortcutIcon({ kind: s.kind, icon: s.icon }).text;
    // Where each shortcut's own picture is: the phone's list (setup.images), and the ones just picked (D.images).
    const urls = () => ({ ...D.images, ...(setup?.images || {}) });
    const iconOf = (s) => { const i = shortcutIcon(s, urls()); return i.src ? h('img', { src: i.src, alt: '' }) : i.text; };
    const labelOf = (s) => s.label || s.name || (s.kind === 'app' ? apps?.find((a) => a.pkg === s.target)?.label : '') || s.target;
    const what = (s) => (s.kind === 'app' ? `App · ${apps?.find((a) => a.pkg === s.target)?.label || s.target}` : s.kind === 'file' ? `File · ${s.name || 'picked file'}` : s.target);

    /** What the phone's cards would show, from the calendar here: for a phone app too old to say (OnyxPanel.preview). */
    const panelGuess = () => {
      const t = Date.now();
      const day = (ms) => new Date(ms).toDateString();
      const tom = new Date(t);
      tom.setDate(tom.getDate() + 1);
      const list = nextRun.items.map((e) => ({ title: e.title, start: +new Date(e.start), end: +new Date(e.end), allDay: !!e.allDay, color: e.color, done: !!e.done }))
        .filter((e) => e.start).sort((a, b) => a.start - b.start);
      const now = list.find((e) => !e.allDay && e.start <= t && e.end > t) || null;
      const next = list.find((e) => !e.allDay && e.start > t && (day(e.start) === day(t) || day(e.start) === tom.toDateString())) || null;
      return {
        now, next: next && { ...next, today: day(next.start) === day(t) }, goals: [], waiting: 0, updated: 0, error: '', h24: S.settings.hour12 === false,
        today: list.filter((e) => day(e.start) === day(t) && (e.allDay || e.end > t)).slice(0, 7).map((e) => ({ ...e, now: e === now })),
        tomorrow: list.filter((e) => day(e.start) === tom.toDateString()).slice(0, 3),
      };
    };

    /**
     * The picture of the screen, drawn to scale: the phone's own size and bars (setup.phone) and the cards as
     * they show now (setup.panel, from OnyxPanel.preview), in the dp and sp LockPanelActivity and OnyxPanel use
     * (LauncherActivity's on the home screen), then shrunk to fit. What shows only at times (music playing,
     * notifications) is an outline. Parts, and shortcuts among themselves, are dragged into order.
     */
    const preview = () => {
      const l = L();
      const left = l.align === 'left';
      const big = !home; // the lock screen's panel: larger titles, and the box to add a task
      const ph = { w: 411, h: 891, top: 32, bottom: 24, ...(setup.phone || {}) };
      const k = PREVIEW_W / ph.w;
      const p = setup.panel || panelGuess();
      const t = Date.now();
      const clock = (ms) => new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: !p.h24 });
      const C = { text: '#f4f4f6', muted: '#a4a8b4', faint: '#6e7380', accent: '#8b7cf6', green: '#5fd38d', amber: '#f5b83d', dim: 'rgba(255,255,255,.6)' };
      const txt = (s, size, color = C.text, cls = '') => h('div', { class: `lx-t ${cls}`, css: { 'font-size': `${size}px`, color } }, s);
      const label = (s, color = C.muted, cls = '') => h('div', { class: `lx-label ${cls}`, css: { color } }, s);
      const title = (s) => h('div', { class: 'lx-title', css: { 'font-size': `${big ? 22 : 19}px` } }, s);
      const bar = (color, part, tall) => h('div', { class: 'lx-bar', css: { height: `${tall}px` } },
        h('span', { css: { width: `${Math.max(0, Math.min(1, part || 0)) * 100}%`, background: color || C.accent } }));
      const card = (...kids) => h('div', { class: 'lx-card' }, ...kids);
      const row = (it) => h('div', { class: 'lx-row' },
        h('span', { class: 'lx-dot', css: { background: it.color || C.accent } }),
        txt(it.allDay ? 'All day' : clock(it.start), 13, C.muted, 'lx-when'),
        txt(it.title, 14, it.done ? C.faint : C.text, `lx-name${it.done ? ' done' : ''}`),
        it.now ? txt('now', 12, C.green, 'lx-b') : it.call ? txt('📞', 12, C.amber) : null);

      // The Onyx panel: now and next, the goals, the box to add a task (lock screen), the rest of today.
      const nowNext = card(
        p.now
          ? [label('● Now', C.green), title(p.now.title), bar(p.now.color, (t - p.now.start) / Math.max(1, p.now.end - p.now.start), big ? 12 : 10),
            txt(`${panelSpan(p.now.end - t)} left  ·  until ${clock(p.now.end)}`, 13, C.muted)]
          : [label('Now'), title('Free'), txt(p.next ? `Free for ${panelSpan(p.next.start - t)}` : 'Nothing on', 13, C.muted)],
        h('div', { class: 'lx-divider' }),
        p.next
          ? [label(p.next.today ? 'Next' : 'Next · tomorrow', C.accent), title(p.next.title),
            txt(`in ${panelSpan(p.next.start - t)}  ·  ${clock(p.next.start)}`, big ? 17 : 15, C.text, 'lx-b'),
            p.next.leaveAt > 0 && txt(p.next.leaveAt > t ? `Leave by ${clock(p.next.leaveAt)}  ·  in ${panelSpan(p.next.leaveAt - t)}` : `Time to leave (by ${clock(p.next.leaveAt)})`, 13, C.amber)]
          : [label('Next'), txt('Nothing else today or tomorrow', 15, C.muted, 'lx-pt3')]);
      const goals = p.goals?.length && card(label('Goals'), p.goals.map((g) => [
        h('div', { class: 'lx-goal' }, txt(g.title, 14, C.text, 'lx-name'), txt(`${g.percent}%`, 14, C.muted, 'lx-b')),
        bar(g.color, g.percent / 100, 6)]));
      const quick = big && card(h('div', { class: 'lx-quick' }, txt('Add a task…', 16, C.faint, 'lx-name'), h('span', { class: 'lx-add' }, 'Add')),
        p.waiting > 0 && txt(`${p.waiting} ${p.waiting === 1 ? 'note waits' : 'notes wait'} for your PC, then go to Onyx's inbox`, 12, C.muted, 'lx-pt4'));
      const dayCard = card(label(`Today · ${new Date(t).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}`),
        p.today?.length ? p.today.map(row) : txt('Nothing else today', 14, C.muted, 'lx-pt6'),
        p.tomorrow?.length && [label('Tomorrow', C.faint, 'lx-pt12'), p.tomorrow.map(row)]);
      const foot = txt(p.error ? `${p.error}${p.updated ? `  ·  from ${clock(p.updated)}` : ''}` : p.updated ? `Updated ${clock(p.updated)}` : 'Loading from your PC…', 11, C.faint, 'lx-foot');

      // Your shortcuts: tiles of a bento box (bentoTiles), or the row of pills.
      const tiles = (l.shortcutLook || (home ? 'pills' : 'tiles')) === 'tiles';
      const cell = Math.min(96, Math.floor((ph.w - 32 - 30) / 4)); // LockShortcuts.Bento: four across, 10dp apart, 96dp at most
      const spot = (el, [c, r, w, tall]) => {
        el.style.setProperty('grid-column', `${c + 1} / span ${w}`);
        el.style.setProperty('grid-row', `${r + 1} / span ${tall}`);
        el.classList.remove('big', 'small', 'wide', 'full');
        el.classList.add('lx-tile', tall === 2 ? 'big' : w === 1 ? 'small' : w === 4 ? 'full' : 'wide');
      };
      const spots = bentoTiles(setup.shortcuts.length);
      const shortcuts = !setup.shortcuts.length ? h('div', { class: 'lx-chips' }, h('span', { class: 'lx-chip ghost' }, 'Your shortcuts'))
        : tiles ? h('div', { class: `lx-bento${left ? '' : ' mid'}`, css: { 'grid-template-columns': `repeat(4, ${cell}px)`, 'grid-auto-rows': `${cell}px` } },
          setup.shortcuts.map((s, i) => {
            const el = h('div', { 'data-i': i }, h('span', { class: 'lx-ic' }, iconOf(s)), h('small', null, shortcutKind(s)), h('b', null, labelOf(s)));
            spot(el, spots[i]);
            return el;
          }))
          : h('div', { class: 'lx-chips' }, setup.shortcuts.map((s, i) => h('span', { class: 'lx-chip', 'data-i': i }, h('em', null, iconOf(s)), h('span', null, labelOf(s)))));

      const parts = {
        clock: h('div', { class: 'lx-clock' },
          h('div', { class: 'lx-time', css: { 'font-size': `${CLOCK_SP[l.clockSize] || 76}px` } }, clock(t).replace(/\s?[AP]M$/i, '')),
          l.date && h('div', { class: 'lx-date' }, new Date(t).toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' }))),
        onyx: h('div', { class: 'lx-panel' }, nowNext, goals, quick, dayCard, foot),
        now: h('div', { class: 'lx-panel' }, nowNext.cloneNode(true)),
        goals: h('div', { class: 'lx-panel' }, goals ? goals.cloneNode(true) : h('div', { class: 'lx-ghost lx-note' }, txt('Your goals show here', 14, C.muted))),
        quick: h('div', { class: 'lx-panel' }, quick && quick.cloneNode(true)),
        day: h('div', { class: 'lx-panel' }, dayCard.cloneNode(true), foot.cloneNode(true)),
        shortcuts: h('div', { class: 'lx-shortcuts' }, shortcuts),
        music: h('div', { class: 'lx-music' }, h('div', { class: 'lx-ghost' }, h('span', { class: 'lx-art' }),
          h('div', null, txt('NOW PLAYING', 10.5, C.dim, 'lx-caps'), txt('Shows here while music plays', 15, C.text, 'lx-b')))),
        notifications: h('div', { class: 'lx-notes' }, txt('NOTIFICATIONS', 11, C.dim, 'lx-caps lx-head'),
          h('div', { class: 'lx-ghost lx-note' }, txt('Your notifications show here', 14, C.muted)), h('div', { class: 'lx-ghost lx-note' })),
        noise: h('div', { class: 'lx-noise' }, h('span', { class: 'lx-play' }, '▶'),
          h('div', null, txt('NOISE MACHINE', 11, 'rgba(255,255,255,.7)', 'lx-b lx-caps'), txt(NOISE_KINDS.find(([kind]) => kind === noiseNow.kind)?.[2] || 'Brown noise', 15, '#fff', 'lx-b')),
          h('span', { class: 'lx-next' }, 'Next ›')),
        // 1.145.0: last night's plan (ReviewParts.plan) and the Unstick buttons (ReviewParts.unstick).
        plan: h('div', { class: 'lx-panel' }, card(label("Today's plan", C.green),
          txt(firstLine(aarRun.yesterday?.plan) || 'Your plan from last night\'s review shows here', 15, aarRun.yesterday?.plan ? C.text : C.muted, 'lx-b'))),
        unstick: h('div', { class: 'lx-unstick' }, h('span', { class: 'lx-us' }, '⚡ Unstick'), h('span', { class: 'lx-us soft' }, "Don't make me choose")),
        // 1.154.0: warrior of the day (WarriorPart): a picture, a quote, the picture's name.
        warrior: h('div', { class: 'lx-warrior' }, h('div', { class: 'lx-warrior-pic' }), h('div', { class: 'lx-warrior-words' },
          txt('“Today is victory over yourself of yesterday.”', 14, C.text, 'lx-warrior-q'), txt('Miyamoto Musashi', 11, C.amber || '#f5b83d', 'lx-b'))),
        // 1.153.0: the craving breaker's button (ReviewParts.craving).
        craving: h('div', { class: 'lx-unstick' }, h('span', { class: 'lx-us lx-crave' }, '〰 Craving? Ride it out')),
        widgets: h('div', { class: 'lx-ghost lx-widget' }, txt('WIDGETS', 11, C.muted, 'lx-caps'), txt('The ones you add', 15, C.text, 'lx-b')),
        apps: h('div', { class: 'lx-apps' }, Array.from({ length: 8 }, () => h('span'))),
      };
      const shown = l.order.filter((part) => shows(part) && parts[part]);
      for (const part of shown) parts[part].dataset.part = part;
      // Where the list starts and ends: below the status bar, and above the Unlock pill (or Onyx Home's dock).
      const inner = h('div', { class: 'lp-inner', css: home
        ? { padding: `${ph.top + 24}px 16px 16px`, bottom: `${ph.bottom + 98}px` }
        : { padding: `${ph.top + 36}px 16px 12px`, bottom: `${ph.bottom + 18 + 44 + 10}px` } }, shown.map((part) => parts[part]));
      const phone = h('div', { class: `lp-phone${left ? ' left' : ''}${home ? ' home' : ''}`, 'aria-label': `How your ${home ? 'home' : 'lock'} screen will look`,
        css: { '--dim': String(l.dim / 100), width: `${PREVIEW_W}px`, height: `${Math.round(ph.h * k)}px` } },
      h('div', { class: 'lp-screen', css: { width: `${ph.w}px`, height: `${ph.h}px`, transform: `scale(${k})` } },
        inner,
        home ? h('div', { class: 'lp-dock', css: { bottom: `${ph.bottom + 8}px` } }, h('span'), h('span'), h('span'), h('span'))
          : h('div', { class: 'lp-unlock', css: { bottom: `${ph.bottom + 18}px` } }, '︿  Unlock')));

      // Moved by hand: a part up or down, a shortcut to another's place. Saved as soon as it is let go.
      const scale = () => k;
      dragToOrder(inner, { axis: 'y', scale, items: () => [...inner.children], skip: (el) => el.closest('[data-i]'), key: (el) => el.dataset.part,
        done: (order) => {
          if (!order) { draw(); return; }
          const moved = [...order];
          const next = l.order.map((part) => (shown.includes(part) ? moved.shift() : part));
          if (next.join() === l.order.join()) return;
          setLayout({ order: next });
        } });
      if (setup.shortcuts.length > 1) {
        const items = () => [...shortcuts.querySelectorAll('[data-i]')];
        dragToOrder(shortcuts, { axis: tiles ? 'grid' : 'x', scale, items, key: (el) => +el.dataset.i,
          // A tile takes the size of the place it moves to, as it will on the phone.
          moved: tiles ? () => items().forEach((el, j) => spot(el, spots[j])) : null,
          done: (order) => {
            if (!order) { draw(); return; }
            if (order.every((i, j) => i === j)) return;
            save({ shortcuts: order.map((i) => setup.shortcuts[i]) });
          } });
      }
      return phone;
    };

    /** One shortcut being made or changed. */
    const form = () => {
      const s = editing().s;
      const err = h('small', { class: 'le-err' });
      const target = s.kind === 'link'
        ? h('input', { type: 'url', value: s.target || '', placeholder: 'https://… or spotify:, tel:, mailto:…', spellcheck: false, autocapitalize: 'off', oninput: (e) => { s.target = e.target.value.trim(); } })
        : s.kind === 'app'
          ? (apps ? h('select', { onchange: (e) => { s.target = e.target.value; } },
            h('option', { value: '' }, 'Choose an app…'), apps.map((a) => h('option', { value: a.pkg, selected: a.pkg === s.target }, a.label)))
            : h('small', null, 'Loading your apps…'))
          : h('div', { class: 'row' },
            h('button', { type: 'button', class: 'btn', onclick: async () => {
              const f = await onyx.launcher.pickShortcutFile().catch((e) => { fail(e); return null; });
              if (!f || f.cancelled || !f.uri) return;
              Object.assign(s, { target: f.uri, name: f.name || 'File', type: f.type || '' });
              D.redraw?.();
            } }, s.target ? 'Choose another file' : 'Choose a file'),
            s.target && h('small', null, s.name || 'File chosen'));
      if (s.kind === 'app' && !apps) onyx.launcher.shortcutApps().then((a) => { apps = a; draw(); }).catch(() => { apps = []; draw(); });
      // A picture of its own for the icon, in the emoji's place: picked on the phone and kept there, a square
      // (ShortcutImages). An SVG comes back as text for this page to draw (svgToPng), then is kept the same way.
      const pic = shortcutIcon(s, urls()).src;
      const upload = async () => {
        let f = await onyx.launcher.pickShortcutImage().catch((e) => { fail(e); return null; });
        if (f?.svg) f = await svgToPng(f.svg).then((png) => onyx.launcher.saveShortcutImage(png)).catch((e) => { fail(e); return null; });
        if (!f?.image) return;
        if (f.url) D.images[f.image] = f.url;
        s.image = f.image;
        D.redraw?.();
      };
      const iconHint = pic
        ? `Your picture, cut to a square. Use an emoji to go back to one, or Remove for ${s.kind === 'app' ? 'the app\'s own icon' : 'no icon of its own'}.`
        : s.image ? 'Its picture is gone from this phone, so the emoji shows instead. Upload it again to bring it back.'
          : s.kind === 'app' ? 'An emoji or a picture of your own; leave both out for the app\'s own icon.'
            : 'An emoji, or a picture of your own: JPEG, PNG, WebP, GIF, HEIC or SVG.';
      const done = () => {
        if (!s.target) { err.textContent = s.kind === 'link' ? 'Type the link it opens.' : s.kind === 'app' ? 'Choose the app it opens.' : 'Choose the file it opens.'; return; }
        const list = [...setup.shortcuts];
        if (editing().at < 0) list.push(s); else list[editing().at] = s;
        D.editing = null;
        save({ shortcuts: list });
      };
      return h('div', { class: 'card le-form' },
        h('h4', null, editing().at < 0 ? 'New shortcut' : 'Change shortcut'),
        h('div', { class: 'le-kinds', role: 'radiogroup', 'aria-label': 'What it opens' },
          Object.entries(KINDS).map(([k, name]) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(s.kind === k), class: `le-kind${s.kind === k ? ' on' : ''}`,
            onclick: () => { if (s.kind !== k) { Object.assign(s, { kind: k, target: '', name: '', type: '' }); draw(); } } }, name))),
        h('label', { class: 'le-lbl' }, s.kind === 'link' ? 'Link' : s.kind === 'app' ? 'App' : 'File', target),
        s.kind === 'file' && h('small', { class: 'le-hint' }, home ? 'Files from the phone or Google Drive: a tap opens it.'
          : 'Files from the phone or Google Drive. An audio file plays right on the lock screen, with a player there; anything else unlocks and opens.'),
        h('div', { class: 'le-two' },
          pic ? h('div', { class: 'le-lbl le-icon' }, 'Icon', h('span', { class: 'le-ic le-pic' }, h('img', { src: pic, alt: 'Your picture' })))
            : h('label', { class: 'le-lbl le-icon' }, 'Icon', h('input', { type: 'text', value: s.icon || '', maxLength: 4, placeholder: kindIcon({ kind: s.kind }), oninput: (e) => { s.icon = e.target.value.trim(); } })),
          h('label', { class: 'le-lbl' }, 'Name', h('input', { type: 'text', value: s.label || '', maxLength: 30, placeholder: s.kind === 'app' ? 'The app\'s name' : s.kind === 'file' ? 'The file\'s name' : 'e.g. Workout playlist', oninput: (e) => { s.label = e.target.value; } }))),
        h('div', { class: 'row le-pics' },
          h('button', { type: 'button', class: 'btn', onclick: upload }, pic ? 'Change picture' : 'Upload image'),
          pic && h('button', { type: 'button', class: 'btn', onclick: () => { delete s.image; draw(); } }, 'Use an emoji'),
          pic && h('button', { type: 'button', class: 'btn', onclick: () => { delete s.image; s.icon = ''; draw(); } }, 'Remove')),
        h('small', { class: 'le-hint' }, iconHint),
        err,
        h('div', { class: 'row' },
          h('button', { type: 'button', class: 'btn primary', onclick: done }, 'Save'),
          s.target && h('button', { type: 'button', class: 'btn', onclick: () => onyx.launcher.tryShortcut(s).catch((e) => fail(e)) }, 'Try it'),
          h('button', { type: 'button', class: 'btn', onclick: () => { D.editing = null; draw(); } }, 'Cancel')));
    };

    const draw = () => {
      if (!setup) return;
      const l = L();
      const size = (v, name) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(l.clockSize === v), class: `le-kind${l.clockSize === v ? ' on' : ''}`, onclick: () => setLayout({ clockSize: v }) }, name);
      const look = l.shortcutLook || (home ? 'pills' : 'tiles');
      box.replaceChildren(
        h('div', { class: 'le-top' }, preview(),
          h('small', { class: 'le-below', hidden: true }),
          h('small', { class: 'le-drag-hint' }, 'Press and hold a part or a shortcut on it, then drag it where you want it.'),
          h('small', { class: 'le-saved' }, home
            ? 'Changes save as you make them, and show the next time you go to your home screen.'
            : 'Changes save as you make them, and show the next time your screen turns on.')),
        h('div', { class: 'card' },
          h('h4', null, 'What shows, and in what order'),
          h('p', null, 'The Pi\'s calls always come first, and Hyperfocus takes the clock\'s place while it runs.'),
          h('div', { class: 'le-parts' }, l.order.map((p, i) => h('div', { class: `le-part${shows(p) ? '' : ' off'}` },
            h('div', { class: 'le-move' },
              h('button', { type: 'button', class: 'icon-btn', title: 'Move up', 'aria-label': `Move ${PARTS[p] || p} up`, disabled: i === 0, onclick: () => setLayout({ order: move(l.order, i, -1) }) }, '▲'),
              h('button', { type: 'button', class: 'icon-btn', title: 'Move down', 'aria-label': `Move ${PARTS[p] || p} down`, disabled: i === l.order.length - 1, onclick: () => setLayout({ order: move(l.order, i, 1) }) }, '▼')),
            h('b', null, PARTS[p] || p),
            // On the home screen, Now and next is the switch above (Onyx on your home screen).
            home && p === 'onyx' ? h('small', { class: 'le-note' }, 'With the switch above')
              : toggle(shows(p), (v) => setLayout({ hidden: v ? l.hidden.filter((x) => x !== p) : [...l.hidden, p] })))))),
        h('div', { class: 'card' },
          h('h4', null, 'Look'),
          field('Clock size', null, h('div', { class: 'le-kinds', role: 'radiogroup', 'aria-label': 'Clock size' }, size('small', 'S'), size('medium', 'M'), size('large', 'L'), size('huge', 'XL'))),
          field('Clock and shortcuts on', null, h('div', { class: 'le-kinds', role: 'radiogroup', 'aria-label': 'Side' },
            ['center', 'left'].map((v) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(l.align === v), class: `le-kind${l.align === v ? ' on' : ''}`, onclick: () => setLayout({ align: v }) }, v === 'center' ? 'Center' : 'Left')))),
          field('Shortcuts as', look === 'tiles' ? 'Tiles that fit together like a bento box: the first is big, and the rest fill in around it.' : 'A row of pills that scrolls sideways.',
            h('div', { class: 'le-kinds', role: 'radiogroup', 'aria-label': 'Shortcuts as' },
              [['tiles', 'Tiles'], ['pills', 'Pills']].map(([v, name]) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(look === v), class: `le-kind${look === v ? ' on' : ''}`, onclick: () => setLayout({ shortcutLook: v }) }, name)))),
          field('Date under the clock', null, toggle(l.date, (v) => setLayout({ date: v }))),
          field('Background', home ? `${l.dim}% dark over your wallpaper: 0 shows it as it is.` : `${l.dim}% dark: lower lets your wallpaper show through.`,
            h('input', { type: 'range', min: 0, max: 100, step: 5, value: l.dim, class: 'le-range',
              oninput: (e) => { box.querySelector('.lp-phone')?.style.setProperty('--dim', String(e.target.value / 100)); },
              onchange: (e) => setLayout({ dim: +e.target.value }) }))),
        h('div', { class: 'card' },
          h('h4', null, 'Shortcuts'),
          h('p', null, home
            ? 'Your own buttons on the home screen, apart from the lock screen\'s: a web page, an app\'s link (spotify:, tel:, mailto:, a maps link), an app, or a file.'
            : 'Tap one on the lock screen to unlock and open it: a web page, an app\'s link (spotify:, tel:, mailto:, a maps link), an app, or a file. Audio files play right there, without unlocking.'),
          setup.shortcuts.length ? h('div', { class: 'le-list' }, setup.shortcuts.map((s, i) => h('div', { class: 'le-sc' },
            h('div', { class: 'le-move' },
              h('button', { type: 'button', class: 'icon-btn', 'aria-label': `Move ${labelOf(s)} left`, disabled: i === 0, onclick: () => save({ shortcuts: move(setup.shortcuts, i, -1) }) }, '▲'),
              h('button', { type: 'button', class: 'icon-btn', 'aria-label': `Move ${labelOf(s)} right`, disabled: i === setup.shortcuts.length - 1, onclick: () => save({ shortcuts: move(setup.shortcuts, i, 1) }) }, '▼')),
            h('span', { class: 'le-ic' }, iconOf(s)),
            h('div', { class: 'le-txt' }, h('b', null, labelOf(s)), h('small', null, what(s))),
            h('button', { type: 'button', class: 'btn', onclick: () => onyx.launcher.tryShortcut(s).catch((e) => fail(e)) }, 'Try'),
            h('button', { type: 'button', class: 'btn', onclick: () => { D.editing = { screen, at: i, s: { ...s } }; draw(); } }, 'Edit'),
            h('button', { type: 'button', class: 'icon-btn', title: 'Remove', 'aria-label': `Remove ${labelOf(s)}`, onclick: () => save({ shortcuts: setup.shortcuts.filter((_, j) => j !== i) }) }, '×'))))
            : h('p', { class: 'le-none' }, 'None yet.'),
          !editing() && (setup.shortcuts.length < setup.max
            ? h('button', { type: 'button', class: 'btn primary', onclick: () => { D.editing = { screen, at: -1, s: { id: `s${Date.now().toString(36)}`, kind: 'link', target: '', label: '', icon: '' } }; draw(); } }, 'Add a shortcut')
            : h('small', null, `That's the most (${setup.max}). Remove one to add another.`))),
        ...(editing() ? [form()] : [])); // replaceChildren writes a null out as the text "null"
      // What starts below the first screen, as on the phone, where it is scrolled to.
      requestAnimationFrame(() => {
        const inner = box.querySelector('.lp-inner'), below = box.querySelector('.le-below');
        if (!inner || !below) return;
        const names = [...inner.children].filter((el) => el.offsetTop + el.offsetHeight / 2 > inner.clientHeight).map((el) => PARTS[el.dataset.part] || el.dataset.part);
        below.hidden = !names.length;
        below.textContent = `Below the first screen: ${names.join(', ')}. Scroll the picture to see ${names.length > 1 ? 'them' : 'it'}, or drag ${names.length > 1 ? 'one' : 'it'} higher to see it ${home ? 'as soon as you go to your home screen' : 'as soon as your screen turns on'}.`;
      });
      if (!apps && setup.shortcuts.some((s) => s.kind === 'app')) onyx.launcher.shortcutApps().then((a) => { apps = a; draw(); }).catch(() => { apps = []; });
    };
    D.redraw = () => {
      const shown = $(`.le[data-screen="${D.editing?.screen || lsScreen.now}"]`);
      if (shown?._draw) shown._draw();
      else if (settingsTab === 'launcher' && !$('#modal').hidden) openSettings('launcher');
    };
    box._draw = draw;
    onyx.launcher.lockSetup(screen).then((s) => { setup = s; draw(); })
      .catch(() => box.replaceChildren(h('div', { class: 'card' }, h('p', null, 'Update the Onyx app to edit how this screen looks.'))));
    return box;
  }

  /**
   * Working on its own (the phone, and Onyx on the web): the PC's own engine runs here, syncing through
   * Google Drive, so the calendar stays live and writable with the PC off. Set up once with the sync code.
   */
  function standaloneCard() {
    if (!onyx.standalone) return null;
    const title = (badge, cls) => h('h4', null, onyx.isWeb ? 'Onyx on the web' : 'Work without the PC', h('span', { class: `badge ${cls || ''}` }, badge));
    const box = h('div', { class: 'card standalone-card' }, title('…'), h('p', null, 'Loading…'));
    const ago = (t) => {
      const s = Math.max(0, Math.round((Date.now() - t) / 1000));
      return s < 60 ? 'just now' : s < 3600 ? `${Math.round(s / 60)} min ago` : s < 86400 ? `${Math.round(s / 3600)} h ago` : new Date(t).toLocaleDateString();
    };
    onyx.standalone.info().then((i) => {
      if (!i.on && i.needsCode) { box.replaceChildren(title('Almost'), noPcSetup(fail)); return; }
      if (!i.on) {
        const code = h('input', { type: 'text', class: 'code-input cloud-code-input', placeholder: 'ABCD-EFGH-JKLM-NPQR', spellcheck: false, autocomplete: 'off', maxlength: 19 });
        const go = h('button', { class: 'btn primary', onclick: async () => {
          go.disabled = true;
          go.textContent = 'Setting up…';
          try {
            await onyx.standalone.setUp(code.value);
            toast('Done. This phone now keeps working when your PC is off.');
            openSettings('connection');
          } catch (err) {
            fail(err);
            go.disabled = false;
            go.textContent = 'Turn on';
          }
        } }, 'Turn on');
        code.addEventListener('keydown', (e) => { if (e.key === 'Enter') go.click(); });
        // Setting itself up through the PC (remote.js autoSetUp): how far it got.
        const auto = onyx.standalone.auto?.()?.state || '';
        const autoLine = {
          waiting: h('p', { class: 'standalone-auto' }, h('b', null, 'Waiting for your OK on the PC. '), 'Onyx on your PC asks whether this phone may sync through Google Drive: choose Allow there.'),
          'pc-off': h('p', { class: 'standalone-auto' }, 'This turns on by itself once your PC syncs through Google Drive (Settings → Desktops on the PC).'),
          'old-pc': h('p', { class: 'standalone-auto' }, 'Update Onyx on your PC: newer versions set this phone up by themselves.'),
          declined: h('p', { class: 'standalone-auto' }, 'Your PC said no to this phone. ',
            h('button', { class: 'btn ghost', onclick: () => { onyx.standalone.askAgain(); toast('Asked again: choose Allow in Onyx on your PC.'); openSettings('connection'); } }, 'Ask the PC again')),
        }[auto];
        box.replaceChildren(title(auto === 'waiting' ? 'Waiting for the PC' : 'Off'),
          h('p', null, 'With this on, the calendar stays live on this phone while your PC is off or out of reach. Add, move and tick off blocks as usual: they reach your PC through Google Drive.'),
          autoLine || (!onyx.isWeb && onyx.connection?.()?.addresses?.length > 0 && h('p', { class: 'hint' }, 'This sets itself up while the phone can reach your PC: Onyx on the PC asks you once to allow it. Or set it up by hand:')),
          h('ol', { class: 'standalone-steps' },
            h('li', null, 'On the PC: Settings → Desktops. Turn on Sync through Google Drive, then tap Show sync code.'),
            h('li', null, 'Type that code here. The PC needs to be in reach for this one step.')),
          h('div', { class: 'row' }, code, go),
          h('p', { class: 'hint' }, 'The phone gets the Google sign-in your PCs sync with, locked with the code. What needs a PC stays on the PC: News, files from its disk, and new sign-ins.'),
          h('details', { class: 'nopc-alt' }, h('summary', null, 'Or without any PC: sign in with Google on this phone'), noPcSetup(fail)));
        return;
      }
      const showCode = h('button', { class: 'btn', onclick: () => {
        showCode.replaceWith(h('div', { class: 'row' }, h('code', { class: 'sync-code' }, i.code || '?'),
          h('button', { class: 'btn ghost', onclick: () => onyx.copy(i.code).then(() => toast('Copied')).catch(fail) }, 'Copy')));
      } }, 'Show sync code');
      const pcs = i.pcs || [];
      const state = i.state === 'ok' ? ['ok', 'On'] : i.state === 'working' ? ['', 'Syncing…'] : ['bad', 'Not syncing'];
      box.replaceChildren(...[title(state[1], state[0]),
        h('p', null, `Synced through ${i.account}${i.last ? `, ${ago(i.last)}` : ''}. `,
          onyx.isWeb ? 'Everything here is the same as on your other devices.' : 'When your PC is out of reach, or with no PC at all, this phone carries on by itself.'),
        i.error && h('p', { class: 'problem' }, i.error),
        pcs.length > 0 && h('p', { class: 'hint' }, `Your PCs: ${pcs.map((p) => `${p.name} (${p.online ? 'on' : p.seen ? `last seen ${ago(p.seen)}` : 'off'})`).join(', ')}.`),
        (i.others || []).length > 0 && h('p', { class: 'hint' }, `Also syncing: ${i.others.length === 1 ? 'one more phone or browser' : `${i.others.length} more phones or browsers`}.`),
        i.code && h('p', { class: 'hint' }, 'Adding another device? Sign in there with the same Google account, then type this device\'s sync code.'),
        i.code && showCode,
        h('div', { class: 'row' },
          h('button', { class: 'btn', onclick: () => onyx.standalone.syncNow().then(() => { toast('Synced'); openSettings('connection'); }).catch(fail) }, icon('update'), 'Sync now'),
          h('button', { class: 'btn danger', onclick: async () => {
            if (!confirm(onyx.isWeb ? 'Sign Onyx out of this browser? What it keeps here is deleted; your other devices keep everything.' : 'Turn off working without the PC? This phone then needs the PC again; your PCs keep everything.')) return;
            try { await onyx.standalone.turnOff(); } catch (err) { fail(err); }
            location.reload();
          } }, onyx.isWeb ? 'Sign out of this browser' : 'Turn off'))].filter(Boolean));
    }).catch((err) => box.replaceChildren(title('?'), h('p', { class: 'problem' }, err.message)));
    return box;
  }

  /** A live Excel sheet: its rows are blocks, and rows added later show up on their own. On the phone, by link only. */
  function sheetCard(phone) {
    const name = h('input', { type: 'text', placeholder: 'Name, e.g. Study plan' });
    const link = h('input', { type: 'url', placeholder: 'Google Sheets or OneDrive link', spellcheck: false });
    const tab = h('input', { type: 'text', placeholder: 'Tab (optional)', class: 'sheet-tab' });
    // Once added, its rules open: what Onyx made of it, to put right where it guessed wrong.
    const added = (r) => {
      if (r) toast(r.blocks ? `Sheet added: ${r.blocks} block${r.blocks === 1 ? '' : 's'} so far` : 'Sheet added: rows you add show up as blocks');
      if (r?.id) setTimeout(() => openSheetRules(r.id, { fresh: true }), 0);
      return r;
    };
    const mine = S.accounts.filter((a) => a.provider === 'sheet');
    return h('div', { class: 'card' },
      h('h4', null, 'Excel sheet (live)'),
      h('p', null, 'Rows become blocks, and rows you add or change later show up on their own: from a file a few seconds after you save it, from a link within a minute. Onyx goes by headings like Title, Date, Start and Duration, or by rules of your own: which rows to take (like Status contains “Insert”), which column holds the date, time and length, and what to use when a cell is empty.'),
      mine.map((a) => h('div', { class: 'acct desk' }, h('span', { class: 'badge' }, 'Sheet'), h('span', { class: 'who' }, a.label, h('small', null, sheetStatus(a))),
        h('button', { class: 'btn', onclick: () => openSheetRules(a.id) }, icon('sliders'), a.rules ? 'Rules' : 'Set rules'))),
      !phone && onyx.pickSheet && h('div', { class: 'row' },
        h('button', { class: 'btn primary', onclick: () => act(async () => added(await onyx.pickSheet({ name: name.value, tab: tab.value }))) }, 'Choose a file on this PC')),
      h('div', { class: 'row' }, name, link, tab,
        h('button', { class: 'btn', onclick: () => act(async () => added(await onyx.addSheet({ name: name.value, url: link.value, tab: tab.value }))) }, 'Add link')),
      h('p', { class: 'hint' }, phone
        ? 'A Google Sheet: Share → Anyone with the link → Viewer, then copy the link. An Excel file on your PC is chosen on the PC, in Settings → Calendars.'
        : 'An .xlsx or .csv in your OneDrive or Google Drive folder stays live as it syncs. A Google Sheet: Share → Anyone with the link → Viewer, then copy the link. OneDrive works the same way.'));
  }

  // ---- a live sheet's rules
  // Which rows of a live Excel sheet become blocks, which column holds what, and what to use when a cell is empty
  // (providers/sheet-rows.js, on the PC). Beside the rules, a preview shows each row and what it becomes, read by
  // the same code as the calendar, drawn again as the rules change. On a phone the two are tabs.
  const SR_OPS = [
    ['has', 'contains'], ['lacks', 'doesn’t contain'], ['is', 'is exactly'], ['isnt', 'isn’t'], ['starts', 'starts with'], ['ends', 'ends with'],
    ['filled', 'has anything in it'], ['empty', 'is empty'], ['more', 'is a number over'], ['less', 'is a number under'],
    ['upcoming', 'is a date from today on'], ['past', 'is a date before today'], ['ticked', 'is ticked (TRUE, yes, x)'], ['unticked', 'isn’t ticked'],
  ];
  const SR_BARE = new Set(['filled', 'empty', 'upcoming', 'past', 'ticked', 'unticked']); // conditions with no words to type
  let sheetRulesClose = null; // closes the rules editor, back to where it was opened

  async function openSheetRules(id, { fresh = false } = {}) {
    const from = !$('#modal').hidden && $('.sheet.settings', $('#modal')) ? settingsTab : null;
    let info;
    try { info = await onyx.sheetPeek(id); } catch (err) { return fail(err); }
    let rules = structuredClone(info.rules);
    let suggested = info.suggested;
    let tab = info.tab;
    let view = info; // the latest preview: { columns, shown, totals }
    let show = 'all';
    let timer = null, seq = 0;
    const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
    const opt = (value, label) => h('option', { value: String(value) }, label);

    const sheet = h('div', { class: 'sheet sr', 'data-show': 'rules' });
    const form = h('div', { class: 'sr-form' });
    const left = h('div', { class: 'sr-left' }, form);
    const counts = h('p', { class: 'sr-counts' });
    const chips = h('div', { class: 'sr-chips', role: 'tablist' });
    const problem = h('p', { class: 'sr-problem', hidden: true });
    const list = h('div', { class: 'sr-list' });
    const tabRules = h('button', { type: 'button', class: 'sr-tab on', onclick: () => flip('rules') }, 'Rules');
    const tabPreview = h('button', { type: 'button', class: 'sr-tab', onclick: () => flip('preview') }, 'Preview');
    const flip = (to) => {
      sheet.dataset.show = to;
      tabRules.classList.toggle('on', to === 'rules');
      tabPreview.classList.toggle('on', to === 'preview');
    };

    const close = () => {
      sheetRulesClose = null;
      clearTimeout(timer);
      if (from) openSettings(from); else closeSettings();
    };
    sheetRulesClose = close;

    // ---- trying the rules: the preview is asked for again a moment after each change
    const changed = () => { clearTimeout(timer); timer = setTimeout(refresh, 160); };
    async function refresh() {
      const n = ++seq;
      try {
        const next = await onyx.sheetPreview(id, { tab, rules });
        if (n !== seq) return;
        const columnsMoved = JSON.stringify(next.columns) !== JSON.stringify(view.columns);
        view = next;
        problem.hidden = true;
        paintPreview();
        if (columnsMoved) paintForm(); // another headings row: the columns have other names
      } catch (err) {
        if (n !== seq) return;
        problem.textContent = err.message;
        problem.hidden = false;
      }
    }

    // ---- the rules
    const colLabel = (c) => `${c.letter}${c.name ? `  ·  ${c.name}` : ''}`;
    const colOptions = (none) => [...(none ? [opt(-1, none)] : []), ...view.columns.map((c) => opt(c.i, colLabel(c)))];
    /** A select showing `value`: a column that is not in the sheet any more shows as its letter, not as another one. */
    const pick = (value, options, onchange, cls) => {
      const s = h('select', { class: cls || null }, options);
      s.value = String(value);
      if (s.value !== String(value)) { s.prepend(opt(value, +value >= 0 ? `Column ${+value + 1}` : 'Choose…')); s.value = String(value); }
      s.addEventListener('change', () => onchange(s.value));
      return s;
    };
    const tokenOf = (c) => (c.name && !/[{}]/.test(c.name) ? c.name : c.letter);
    const insertAt = (input, words) => {
      const at = input.selectionStart ?? input.value.length, end = input.selectionEnd ?? at;
      input.value = input.value.slice(0, at) + words + input.value.slice(end);
      input.focus();
      input.setSelectionRange(at + words.length, at + words.length);
      input.dispatchEvent(new Event('input'));
    };
    /** The title, notes or place: a column, or words of your own with {Heading} in them. */
    const wordsField = (key, none) => {
      const v = rules[key];
      const own = typeof v === 'string';
      const sel = pick(own ? 'own' : v, [...colOptions(none), opt('own', 'Write my own…')], (val) => {
        if (val === 'own') {
          const c = view.columns[typeof rules[key] === 'number' && rules[key] >= 0 ? rules[key] : 0];
          rules[key] = c && key !== 'notes' ? `{${tokenOf(c)}}` : '';
        } else rules[key] = +val;
        paintForm();
        changed();
        if (val === 'own') setTimeout(() => $(`.sr-own[data-key="${key}"]`, form)?.focus(), 0);
      });
      if (!own) return [sel];
      const input = h(key === 'notes' ? 'textarea' : 'input', { ...(key === 'notes' ? { rows: 2 } : { type: 'text' }), class: 'sr-own', 'data-key': key, spellcheck: false,
        placeholder: key === 'title' ? 'Like {Job} for {Client}' : key === 'notes' ? 'Like Client: {Client}' : 'Like {Site}' });
      input.value = v;
      input.addEventListener('input', () => { rules[key] = input.value; changed(); });
      const tokens = h('div', { class: 'sr-tokens' }, h('small', null, 'Add a column:'),
        view.columns.slice(0, 40).map((c) => h('button', { type: 'button', class: 'sr-token', onclick: () => insertAt(input, `{${tokenOf(c)}}`) }, c.name || c.letter)));
      return [sel, input, tokens];
    };
    const section = (title, ...kids) => h('section', { class: 'sr-sec' }, h('h4', null, title), ...kids);
    const field = (label, controls, hint) => h('div', { class: 'sr-field' }, h('span', { class: 'sr-label' }, label),
      h('div', { class: 'sr-ctl' }, ...controls.filter(Boolean), hint && h('small', { class: 'sr-hint' }, hint)));
    /** A column a new condition is likely about: one called Status, Type or the like, else one not used yet. */
    const likelyColumn = () => {
      const named = view.columns.find((c) => /status|type|kind|category|state|import|onyx|calendar|tag|add/i.test(c.name));
      if (named) return named.i;
      const used = new Set([rules.title, rules.date, rules.start, rules.end, rules.length, rules.notes, rules.location].filter((v) => typeof v === 'number'));
      return (view.columns.find((c) => !used.has(c.i)) || view.columns[0] || { i: 0 }).i;
    };

    function paintForm() {
      const scroller = left;
      const top = scroller.scrollTop;
      const head = h('input', { type: 'number', min: 0, max: 100, value: rules.head, class: 'sr-num', 'aria-label': 'The row with the headings' });
      head.addEventListener('change', () => { rules.head = Math.max(0, Math.min(100, parseInt(head.value, 10) || 0)); changed(); });
      const condition = (c, i) => {
        const words = h('input', { type: 'text', class: 'sr-cond-v', placeholder: 'Words', hidden: SR_BARE.has(c.op), spellcheck: false });
        words.value = c.value;
        words.addEventListener('input', () => { c.value = words.value; changed(); });
        return h('div', { class: 'sr-cond' },
          pick(c.col, colOptions(), (v) => { c.col = +v; changed(); }, 'sr-cond-col'),
          pick(c.op, SR_OPS.map(([k, label]) => opt(k, label)), (v) => { c.op = v; words.hidden = SR_BARE.has(v); changed(); if (!words.hidden) words.focus(); }, 'sr-cond-op'),
          words,
          h('button', { type: 'button', class: 'icon-btn sr-cond-x', title: 'Remove this condition', 'aria-label': 'Remove this condition',
            onclick: () => { rules.when.splice(i, 1); paintForm(); changed(); } }, icon('x')));
      };
      const time = h('input', { type: 'time', value: rules.time || '09:00', 'aria-label': 'Start time when a row has none' });
      time.addEventListener('change', () => { rules.time = time.value || '09:00'; changed(); });
      const minutes = h('input', { type: 'number', min: 5, max: 1440, step: 5, value: rules.minutes, class: 'sr-num', 'aria-label': 'Minutes when a row has no end or length' });
      minutes.addEventListener('input', () => { const n = parseInt(minutes.value, 10); if (n >= 5) { rules.minutes = Math.min(n, 1440); changed(); } });

      form.replaceChildren(
        section('The sheet',
          info.tabs.length > 1 && field('Tab', [pick(tab, info.tabs.map((t) => opt(t, t)), async (v) => {
            try {
              const next = await onyx.sheetPeek(id, v);
              tab = next.tab; rules = structuredClone(next.rules); suggested = next.suggested; view = next;
              paintForm(); paintPreview();
            } catch (err) { fail(err); }
          })]),
          field('Headings', [h('div', { class: 'sr-inline' }, 'In row', head)], 'The row with the names of the columns; the rows below it are read. 0 when there are no headings.')),
        section('Which rows become blocks',
          !rules.when.length && h('p', { class: 'sr-note' }, 'Every row with a date. Add a condition to take only some rows, like Status contains “Insert”.'),
          rules.when.length > 1 && h('div', { class: 'sr-inline sr-match' }, 'Take a row when it meets',
            pick(rules.match, [opt('all', 'all of these'), opt('any', 'any of these')], (v) => { rules.match = v; changed(); })),
          rules.when.map(condition),
          h('button', { type: 'button', class: 'btn sr-add', onclick: () => {
            rules.when.push({ col: likelyColumn(), op: 'has', value: '' });
            paintForm();
            changed();
            setTimeout(() => [...form.querySelectorAll('.sr-cond-v')].pop()?.focus(), 0);
          } }, icon('plus'), rules.when.length ? 'Add another condition' : 'Add a condition')),
        section('Where things are',
          field('Title', wordsField('title', null), 'Words of your own can be fixed (“Shift”) or mix in columns.'),
          field('Date', [pick(rules.date, colOptions('None'), (v) => { rules.date = +v; changed(); })]),
          field('Start time', [pick(rules.start, colOptions('None (or a time in the date)'), (v) => { rules.start = +v; changed(); })], 'A cell may hold both times, like 9–10:30am.'),
          field('End time', [pick(rules.end, colOptions('None'), (v) => { rules.end = +v; changed(); })]),
          field('Length', [pick(rules.length, colOptions('None'), (v) => { rules.length = +v; paintForm(); changed(); }),
            rules.length >= 0 && pick(rules.lengthIn, [opt('minutes', 'Plain numbers are minutes'), opt('hours', 'Plain numbers are hours')], (v) => { rules.lengthIn = v; changed(); })],
          'When there’s no end time. 1:30, 90 min and 1h 30m all read.'),
          field('Notes', wordsField('notes', 'None')),
          field('Place', wordsField('location', 'None'))),
        section('When a cell is empty',
          field('No time', [pick(rules.time ? 'at' : 'day', [opt('day', 'Make it an all-day block'), opt('at', 'Start it at a set time')],
            (v) => { rules.time = v === 'at' ? (rules.time || '09:00') : ''; paintForm(); changed(); }), rules.time && time]),
          field('No end or length', [h('div', { class: 'sr-inline' }, minutes, 'minutes long')]),
          field('No date', [pick(rules.noDate, [opt('skip', 'Leave the row out'), opt('above', 'Use the date of the row above'), opt('today', 'Use today')],
            (v) => { rules.noDate = v; changed(); })], 'The row above: for sheets that write each day once, over all of its rows.'),
          field('Dates like 11/6', [pick(rules.order, [opt('mdy', 'Month first: Nov 6'), opt('dmy', 'Day first: 11 June')], (v) => { rules.order = v; changed(); })])),
        section('Keeping track',
          field('Row ID', [pick(rules.id, colOptions('None: by title and time'), (v) => { rules.id = +v; changed(); })],
            'A column that names each row for good (an ID or a number) keeps its block the same when the title or time change, with its tags and notes in Onyx.')));
      scroller.scrollTop = top;
    }

    // ---- the preview
    const dayOf = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
    const whenOf = (b) => {
      if (b.allDay) {
        const s = dayOf(b.start), e = dayOf(b.end);
        const last = new Date(e.getFullYear(), e.getMonth(), e.getDate() - 1);
        return `${fmtDay(s)}${last > s ? ` – ${fmtDay(last)}` : ''}  ·  all day`;
      }
      const s = new Date(b.start), e = new Date(b.end);
      return `${fmtDay(s)}  ·  ${fmtTime(s)} – ${fmtTime(e)}${e.toDateString() !== s.toDateString() ? ' (next day)' : ''}`;
    };
    const cellsOf = (cells) => cells.map((v, i) => v && `${view.columns[i]?.name || view.columns[i]?.letter || i + 1}: ${v}`).filter(Boolean).join('   ·   ');
    function rowOf(r) {
      const n = h('span', { class: 'sr-n', title: `Row ${r.row} of the sheet` }, r.row);
      const raw = cellsOf(r.cells);
      const cells = h('div', { class: 'sr-cells', title: raw }, raw || 'Empty');
      if (r.head || r.above) {
        return h('div', { class: `sr-row ${r.head ? 'head' : 'above'}` }, n, h('div', { class: 'sr-what' },
          h('small', null, r.head ? 'Headings' : 'Above the headings: not read'), h('div', { class: 'sr-cells' }, r.cells.filter(Boolean).join('   ·   ') || 'Empty')));
      }
      if (r.block) {
        const b = r.block;
        const made = [b.dayFrom === 'above' && 'date from the row above', b.dayFrom === 'today' && 'date: today',
          b.timeFrom === 'default' && 'your start time', b.lengthFrom === 'default' && `${rules.minutes} minutes, your length`].filter(Boolean);
        return h('div', { class: 'sr-row ok' }, n, h('div', { class: 'sr-what' },
          h('b', null, b.title),
          h('small', null, whenOf(b), b.location && `  ·  ${b.location}`),
          made.length > 0 && h('small', { class: 'sr-made' }, made.join('  ·  ')),
          cells));
      }
      return h('div', { class: `sr-row ${r.out ? 'out' : 'skip'}` }, n, h('div', { class: 'sr-what' },
        h('small', { class: 'sr-why' }, r.out ? `Left out: ${r.out}` : r.skip), cells));
    }
    function paintPreview() {
      const t = view.totals;
      counts.replaceChildren(h('b', null, plural(t.blocks, 'block')), ` from ${plural(t.rows, 'row')} with something in them`);
      tabPreview.textContent = `Preview · ${t.blocks}`;
      const kinds = [['all', 'All rows', null], ['block', 'Blocks', t.blocks], ['out', 'Left out', t.left], ['skip', 'Can’t place', t.skipped]];
      if (!kinds.some(([k, , count]) => k === show && (k === 'all' || count))) show = 'all';
      chips.replaceChildren(...kinds.filter(([k, , count]) => k === 'all' || count).map(([k, label, count]) => h('button', {
        type: 'button', role: 'tab', class: `sr-chip ${k}${show === k ? ' on' : ''}`, 'aria-selected': String(show === k),
        onclick: () => { show = k; paintPreview(); },
      }, label, count != null && h('span', null, count))));
      const rows = view.shown.filter((r) => show === 'all' || (show === 'block' ? r.block : show === 'out' ? r.out : r.skip));
      list.replaceChildren(...rows.map(rowOf),
        !rows.length && h('p', { class: 'sr-note' }, t.rows ? 'No rows here.' : 'The sheet has no rows below the headings yet. Rows you add show up as blocks.'),
        view.shown.length >= 300 && h('p', { class: 'sr-note' }, 'The preview shows the first 300 rows. Every row is read.'));
    }

    // ---- saving
    const save = h('button', { class: 'btn primary', onclick: () => {
      if (typeof rules.title === 'string' && !rules.title.trim()) return toast('Give the blocks a title: a column, or words of your own.', 'error');
      if (rules.title === -1 || rules.title == null) return toast('Choose the column with the title.', 'error');
      save.disabled = true;
      return act(async () => {
        const next = await onyx.sheetRules(id, { tab, rules });
        close();
        toast(`Rules saved: ${plural(next.blocks ?? view.totals.blocks, 'block')} from ${info.label}`);
        return next;
      }).finally(() => { save.disabled = false; });
    } }, 'Save rules');
    const lead = fresh && !info.totals.blocks && info.totals.rows
      ? 'Onyx couldn’t find the dates on its own. Choose the Date column below and the preview fills in.'
      : fresh ? 'Onyx guessed these from your headings. Put right anything it got wrong; the preview shows what each row becomes.'
        : 'Which rows become blocks, and where their details are. The preview shows what each row becomes.';

    sheet.append(h('div', { class: 'pane sr-pane' },
      h('button', { class: 'icon-btn close', 'aria-label': 'Close', onclick: close }, icon('x')),
      h('div', { class: 'sr-top' },
        h('h3', { class: 'magic-h' }, icon('sliders'), `Rules for ${info.label}`),
        h('p', { class: 'sr-lead' }, lead)),
      h('div', { class: 'sr-tabs', role: 'tablist' }, tabRules, tabPreview),
      h('div', { class: 'sr-body' }, left,
        h('div', { class: 'sr-right' }, h('div', { class: 'sr-prev-head' }, h('h4', null, 'Preview'), counts), chips, problem, list)),
      h('div', { class: 'sr-foot' },
        h('button', { type: 'button', class: 'btn ghost', onclick: () => { rules = structuredClone(suggested); paintForm(); changed(); } }, 'Start again from Onyx’s guess'),
        h('span', { class: 'grow' }),
        h('button', { type: 'button', class: 'btn', onclick: close }, 'Cancel'),
        save)));
    paintForm();
    paintPreview();
    $('#modal').replaceChildren(sheet);
    $('#modal').hidden = false;
  }
  const toggle = (checked, onchange, disabled) => h('label', { class: 'switch' }, h('input', { type: 'checkbox', checked, disabled, onchange: (e) => onchange(e.target.checked) }), h('span'));
  // Tailscale's addresses (100.64.0.0/10) reach the PC from any network, not just its wifi.
  const isTailscale = (address) => /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(address);
  /** How to set up Tailscale, so the phone reaches the PC away from home. */
  const tailscaleSteps = (on) => h('div', { class: 'card' },
    h('h4', null, 'Use your phone away from home'),
    h('p', null, 'Tailscale is a free app that links your devices privately over the internet, so the phone reaches this calendar from mobile data or any wifi.'),
    h('ol', null,
      h('li', null, 'Install Tailscale on the PC and sign in.'),
      h('li', null, 'Install Tailscale on the phone and sign in with the same account.'),
      h('li', null, on === 'phone'
        ? 'Open Onyx once while the phone can reach the PC (at home, or with Tailscale on). It picks up the PC\'s Tailscale address by itself; this box goes away when it has.'
        : 'Open Onyx on the phone once while it can reach this PC. It picks up the Tailscale address by itself, no new scan needed.')),
    h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => onyx.open(on === 'phone' ? 'https://play.google.com/store/apps/details?id=com.tailscale.ipn' : 'https://tailscale.com/download') },
      icon('link'), on === 'phone' ? 'Get Tailscale for Android' : 'Download Tailscale')));
  const copyBtn = (text, label = 'Copy') => h('button', { class: 'btn', onclick: () => onyx.copy(text).then(() => toast('Copied')) }, label);

  /** Settings: the Claude API key Breakdown uses (kept on the PC, shared with linked desktops). */
  function aiCard() {
    const ready = S.ai?.ready;
    const key = h('input', { type: 'password', placeholder: 'Claude API key (sk-ant-…)', spellcheck: false, autocomplete: 'off' });
    return h('div', { class: 'card' },
      h('h4', null, 'AI for Breakdown', ready && h('span', { class: 'badge ok' }, 'Key saved')),
      h('p', null, 'Breakdown (the hammer in a task\'s window) splits a task into steps with Claude, using your own API key. Get one at console.anthropic.com → API keys. Only the task\'s name and notes are sent.'),
      h('p', null, 'Adaptive Add works without a key. With one, Claude also estimates how long things take, reads pictures, and writes a goal\'s steps for you.'),
      h('div', { class: 'row' }, key,
        h('button', { class: 'btn', onclick: () => onyx.open('https://console.anthropic.com/settings/keys') }, 'Get a key'),
        h('button', { class: 'btn primary', onclick: () => act(() => onyx.setAiKey(key.value), 'Key saved') }, 'Save'),
        ready && h('button', { class: 'btn danger', onclick: () => act(() => onyx.setAiKey(''), 'Key removed') }, 'Remove')));
  }

  const PANES = {
    // Every version of Onyx and what came with it, newest first (changelog.js, made by scripts/changelog.js).
    changelog() {
      const list = window.OnyxChangelog || [];
      const here = onyx.isPhone ? null : S.version; // the phone app's own version is not known here
      const FIRST = 12;
      let all = false;
      const search = h('input', { type: 'search', class: 'cl-search', placeholder: 'Search the changes…', spellcheck: false, 'aria-label': 'Search the changelog' });
      const body = h('div', { class: 'cl-list' });
      const day = (d) => { try { return fromYmd(d).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }); } catch { return d; } };
      const draw = () => {
        const q = search.value.trim().toLowerCase();
        const has = (v) => !q || v.version.includes(q) || (v.title || '').toLowerCase().includes(q) || v.items.some((it) => it.toLowerCase().includes(q));
        const found = list.filter(has);
        const shown = q || all ? found : found.slice(0, FIRST);
        body.replaceChildren(
          ...shown.map((v) => h('section', { class: `cl-ver${v.version === here ? ' here' : ''}` },
            h('header', { class: 'cl-head' },
              h('span', { class: 'cl-num' }, v.version),
              v.version === here && h('span', { class: 'cl-here' }, 'You have this'),
              h('span', { class: 'cl-date' }, day(v.date))),
            v.title && h('div', { class: 'cl-title' }, v.title),
            h('ul', { class: 'cl-items' }, (q ? v.items.filter((it) => it.toLowerCase().includes(q) || v.version.includes(q) || (v.title || '').toLowerCase().includes(q)) : v.items)
              .map((it) => h('li', null, it))))),
          ...(!q && !all && found.length > shown.length ? [h('button', { class: 'btn cl-more', onclick: () => { all = true; draw(); } }, `Show all ${found.length} versions`)] : []),
          ...(q && !found.length ? [h('p', { class: 'hint' }, 'No change mentions that.')] : [])); // a null here would show as "null"
      };
      search.addEventListener('input', draw);
      draw();
      return h('div', { class: 'cl-pane' },
        h('h3', null, 'Changelog'),
        h('p', { class: 'lead' }, `Every version of Onyx, newest first: ${list.length} so far. It grows with every update.`),
        search, body);
    },
    calendars() {
      const msId = h('input', { type: 'text', placeholder: 'Application (client) ID', value: S.microsoft.clientId, spellcheck: false });
      const feedName = h('input', { type: 'text', placeholder: 'Name, e.g. Work Outlook' });
      const feedUrl = h('input', { type: 'url', placeholder: 'https://… or webcal://… link ending in .ics', spellcheck: false });
      const localName = h('input', { type: 'text', placeholder: 'Name, e.g. Deep work' });
      let color = COLORS[1];
      const swatches = h('span', { class: 'swatches' }, COLORS.slice(0, 8).map((c) => h('button', {
        css: { '--c': c }, class: c === color ? 'on' : '',
        onclick: (e) => { color = c; for (const b of swatches.children) b.classList.toggle('on', b === e.currentTarget); },
      })));
      return [
        h('h3', null, 'Calendars'),
        h('p', { class: 'lead' }, 'Everything you connect here is merged into one master calendar. Use the sidebar to switch individual calendars on and off.'),
        S.accounts.length > 0 && h('div', { class: 'card' }, h('h4', null, 'Connected'),
          S.accounts.map((a) => h('div', { class: 'acct' }, h('span', { class: 'badge' }, PROVIDER[a.provider]), h('span', { class: 'who' }, a.label),
            h('button', { class: 'btn danger', onclick: () => act(() => onyx.removeAccount(a.id), 'Removed') }, 'Remove')))),
        h('div', { class: 'card' },
          h('h4', null, 'Google Calendar and Tasks', S.google.ready && h('span', { class: 'badge ok' }, 'Credentials loaded')),
          h('p', null, 'Google needs a credentials file that identifies this app as yours. If Hermes already reads your Google Tasks, you can reuse the same file it uses.'),
          h('div', { class: 'row' },
            h('button', { class: 'btn', onclick: () => act(() => onyx.loadGoogleCredentials()) }, S.google.ready ? 'Replace credentials file' : '1.  Choose credentials file'),
            h('button', { class: 'btn primary', disabled: !S.google.ready, onclick: () => act(() => onyx.connectGoogle(), 'Google connected') }, S.google.ready ? 'Sign in with Google' : '2.  Sign in with Google'))),
        h('div', { class: 'card' },
          h('h4', null, 'Outlook (Microsoft account)'),
          h('p', null, 'Microsoft needs a free app registration. The README has the two-minute steps. Paste its ID here, then sign in. Work accounts that block this can use a calendar link instead.'),
          h('div', { class: 'row' }, msId, h('button', { class: 'btn primary', onclick: () => act(() => onyx.connectMicrosoft(msId.value), 'Outlook connected') }, 'Sign in with Microsoft'))),
        h('div', { class: 'card' },
          h('h4', null, 'Calendar link (read-only)'),
          h('p', null, 'Works with any calendar that can be published as an .ics link: Outlook ("Publish a calendar"), iCloud, sports schedules, and so on. No sign-in needed.'),
          h('div', { class: 'row' }, feedName, feedUrl,
            h('button', { class: 'btn', onclick: () => act(() => onyx.addFeed({ name: feedName.value, url: feedUrl.value }), 'Calendar added') }, 'Add'))),
        sheetCard(false),
        h('div', { class: 'card' },
          h('h4', null, 'On this PC'),
          h('p', null, S.desktops?.desktops?.length > 1 ? 'Local calendars for time blocks. They are kept in Onyx, on your linked desktops, not in Google or Outlook.' : 'Local calendars for time blocks. They stay on this computer.'),
          S.calendars.filter((c) => c.account === 'local').map((c) => h('div', { class: 'acct' },
            h('span', { class: 'swatches' }, h('button', { css: { '--c': c.color }, disabled: true })), h('span', { class: 'who' }, c.name),
            h('button', { class: 'btn danger', onclick: () => act(() => onyx.removeLocalCalendar(c.id)) }, 'Remove'))),
          h('div', { class: 'row' }, localName, swatches,
            h('button', { class: 'btn', onclick: () => act(() => onyx.addLocalCalendar(localName.value, color)) }, 'Add'))),
      ];
    },

    pi() {
      const pi = S.settings.pi;
      const lists = S.calendars.filter((c) => c.kind === 'tasklist' && c.provider === 'google');
      const set = (patch) => saveSettings({ pi: patch }).then(() => { refetch(true); loadTasks(true); });
      // The saved choice first; the PC's summary for what it worked out (the Pi for an older setup) and the token.
      const c = { ...(S.calls || {}), ...(S.settings.calls || {}), twilioToken: !!S.calls?.twilioToken };
      c.method = S.settings.calls?.method || S.calls?.method || 'alarm';
      const setCalls = (patch) => saveSettings({ calls: patch });
      const METHOD = [
        ['alarm', 'Alarm on my phone', 'The Onyx app on your Android phone rings a full-screen alarm and vibrates until you press a button. Nothing to set up, no account.'],
        ['ntfy', 'Push notification (free)', 'This PC sends a loud push to the free ntfy app on your phone. Install ntfy, subscribe to a topic of your own, and type the same topic here.'],
        ['twilio', 'Phone call (Twilio)', 'This PC phones you through a Twilio account (pay as you go, about 1–2 cents a call). Needs a Twilio number.'],
        ['pi', 'Raspberry Pi (advanced)', 'A Raspberry Pi of your own reads a Google Tasks list and phones you, even with this PC off.'],
      ];
      const testBtn = (kind, label) => h('button', { class: 'btn', onclick: () => act(() => onyx.testCall(kind), kind === 'push' ? 'Test sent' : 'Calling you now') }, label);
      const token = h('input', { type: 'password', placeholder: c.twilioToken ? 'Saved (type to replace)' : 'Auth token', autocomplete: 'off' });
      return [
        h('h3', null, 'Calls & alerts'),
        h('p', { class: 'lead' }, 'How Onyx reaches you about what is coming up, so nothing slips by. Pick the way that suits you; each entry\'s Escalation (Push only, Voice call, Critical, Alarm) then goes out this way.'),
        h('div', { class: 'card method-pick' }, METHOD.map(([v, name, hint]) => h('label', { class: `method${c.method === v ? ' on' : ''}` },
          h('input', { type: 'radio', name: 'call-method', checked: c.method === v, onchange: () => setCalls({ method: v }) }),
          h('div', { class: 'txt' }, h('b', null, name), h('small', null, hint))))),
        c.method === 'ntfy' && h('div', { class: 'card' },
          h('h4', null, 'Push notifications with ntfy'),
          h('ol', { class: 'steps' },
            h('li', null, 'Install the free ntfy app on your phone (Play Store / App Store).'),
            h('li', null, 'In ntfy, tap + and subscribe to a topic only you would guess, like onyx-yourname-4821.'),
            h('li', null, 'Type the same topic below and press Send a test.')),
          field('Topic', 'Anyone who knows the topic can read it, so make it hard to guess.',
            h('input', { type: 'text', value: c.ntfyTopic, placeholder: 'onyx-yourname-4821', spellcheck: false, onchange: (e) => setCalls({ ntfyTopic: e.target.value.trim() }) })),
          field('Server', 'ntfy.sh unless you run your own.', h('input', { type: 'text', value: c.ntfyServer, spellcheck: false, onchange: (e) => setCalls({ ntfyServer: e.target.value.trim() || 'https://ntfy.sh' }) })),
          h('div', { class: 'row' }, testBtn('push', 'Send a test'), h('small', { class: 'pop-meta' }, 'This PC sends them, so it needs to be on (in the tray is fine).'))),
        c.method === 'twilio' && h('div', { class: 'card' },
          h('h4', null, 'Phone calls with Twilio'),
          h('ol', { class: 'steps' },
            h('li', null, 'Sign up at twilio.com and buy a phone number (about $1 a month).'),
            h('li', null, 'From the Twilio console, copy the Account SID and Auth token.'),
            h('li', null, 'Fill them in below with your Twilio number and your own number (with country code, like +15551234567), then Call me now.')),
          field('Account SID', null, h('input', { type: 'text', value: c.twilioSid, spellcheck: false, placeholder: 'AC…', onchange: (e) => setCalls({ twilioSid: e.target.value.trim() }) })),
          field('Auth token', 'Kept with Onyx\'s other keys, on this PC.', h('span', { class: 'row' }, token, h('button', { class: 'btn', onclick: () => act(() => onyx.setTwilioToken(token.value), 'Token saved') }, 'Save'))),
          field('Your Twilio number', null, h('input', { type: 'tel', value: c.twilioFrom, placeholder: '+15550001111', onchange: (e) => setCalls({ twilioFrom: e.target.value.trim() }) })),
          field('Call this number', 'Your phone.', h('input', { type: 'tel', value: c.callTo, placeholder: '+15551234567', onchange: (e) => setCalls({ callTo: e.target.value.trim() }) })),
          field('Push too (optional)', 'Push only reminders go to ntfy if you add a topic; otherwise they ring too.', h('input', { type: 'text', value: c.ntfyTopic, placeholder: 'ntfy topic', onchange: (e) => setCalls({ ntfyTopic: e.target.value.trim() }) })),
          h('div', { class: 'row' }, testBtn('call', 'Call me now'), h('small', { class: 'pop-meta' }, 'This PC places the calls, so it needs to be on (in the tray is fine).'))),
        c.method === 'alarm' && h('div', { class: 'card' },
          h('h4', null, 'Alarms on your phone'),
          h('ol', { class: 'steps' },
            h('li', null, 'Install Onyx on your Android phone and pair it (Settings → Phone).'),
            h('li', null, 'Open Onyx on the phone once; it sets the alarms with Android\'s alarm clock.'),
            h('li', null, 'Give an entry the Alarm escalation, or keep "Alarm as things start" on in the phone\'s Settings → Home & lock screen.'))),
        c.method === 'pi' && h('div', { class: 'card' },
          field('Show Pi phone reminders', 'Adds the phone switch to blocks and events, and shows which tasks the Pi will call about.', toggle(pi.enabled, (v) => set({ enabled: v }))),
          field('Task list for reminders', lists.length ? 'Where the matching tasks are kept. The Pi reads every list.' : 'Connect a Google account first.',
            h('select', { disabled: !lists.length, value: pi.taskList, onchange: (e) => set({ taskList: e.target.value }) },
              lists.map((c) => h('option', { value: c.id, selected: c.id === pi.taskList }, c.name)))),
          field('Call this long before', 'Minutes. Must match lead_minutes in the Pi\'s config.json.',
            h('input', { type: 'number', min: 5, max: 720, value: pi.leadMinutes, onchange: (e) => set({ leadMinutes: Number(e.target.value) }) })),
          field('The Pi looks every', 'Minutes between its checks (its cron job). A call comes at the last check before the time asked, so every 5 minutes lands leave-by calls right on time.',
            h('select', { onchange: (e) => set({ checkEvery: Number(e.target.value) }) },
              [5, 10, 15, 30].map((m) => h('option', { value: m, selected: (pi.checkEvery || 30) === m }, `${m} minutes`)))),
          field('Quiet hours', 'The Pi skips calls in this window. Must match the Pi\'s config.json.',
            h('span', { class: 'row' },
              h('input', { type: 'time', value: pi.quietStart, onchange: (e) => set({ quietStart: e.target.value }) }), 'to',
              h('input', { type: 'time', value: pi.quietEnd, onchange: (e) => set({ quietEnd: e.target.value }) })))),
      ];
    },

    mcp() {
      const m = S.mcp;
      const set = (patch) => saveSettings({ mcp: patch });
      const host = m.addresses[0] || '127.0.0.1';
      const url = `http://${host}:${m.port}/mcp`;
      const hermes = `mcp_servers:\n  onyx:\n    url: ${url}\n    headers:\n      Authorization: "Bearer ${m.token}"`;
      const curl = `curl -H "Authorization: Bearer ${m.token}" "http://${host}:${m.port}/api/agenda?days=1"`;
      return [
        h('h3', null, 'MCP server'),
        h('p', { class: 'lead' }, 'Lets Hermes, the Pi or any other agent read the master calendar and add to it while this app is running. Every request needs the token below.'),
        h('div', { class: 'card' },
          field('Server', m.error || (m.running ? `Running on port ${m.port}` : 'Off'),
            h('span', { class: 'row' }, h('span', { class: `badge ${m.running ? 'ok' : m.error ? 'bad' : ''}` }, m.running ? 'Running' : m.error ? 'Error' : 'Off'), toggle(m.enabled, (v) => set({ enabled: v })))),
          field('Reachable from your network', 'On: the Pi and other devices on your wifi can connect. Off: only this PC. Windows may ask you to allow it through the firewall.', toggle(m.lan, (v) => set({ lan: v }))),
          field('Port', null, h('input', { type: 'number', min: 1024, max: 65535, value: m.port, onchange: (e) => set({ port: Number(e.target.value) }) }))),
        m.running && h('div', { class: 'card' },
          h('h4', null, 'Address'),
          h('pre', { class: 'code' }, [...m.addresses.map((a) => `http://${a}:${m.port}/mcp`), `http://127.0.0.1:${m.port}/mcp   (this PC)`, `http://host.docker.internal:${m.port}/mcp   (from Docker on this PC)`].join('\n')),
          h('div', { class: 'row' }, copyBtn(url, 'Copy address'), copyBtn(m.token, 'Copy token'))),
        m.running && h('div', { class: 'card' },
          h('h4', null, 'Hermes config'),
          h('p', null, 'Add this under mcp_servers in Hermes\' config.yaml.'),
          h('pre', { class: 'code' }, hermes),
          h('div', { class: 'row' }, copyBtn(hermes))),
        m.running && h('div', { class: 'card' },
          h('h4', null, 'Plain JSON, for scripts on the Pi'),
          h('pre', { class: 'code' }, curl),
          h('div', { class: 'row' }, copyBtn(curl))),
      ];
    },

    // The doomscroll saver: after a while on social media, a card in the corner with the time spent,
    // what is next, and a way back to Onyx; daily limits on apps and sites (yours too); and the blocker's
    // lists. The card and the limits are the Android app's (DoomscrollService); the blocker is on every device,
    // so on the PC and the web this page is the blocker, with a word on where the rest is set.
    doomscroll() {
      const head = [h('h3', null, 'Doomscroll saver'), h('p', { class: 'lead' }, onyx.launcher
        ? 'A nudge back to your plan when a quick look at social media turns into a long one, daily limits, and lists of apps and sites to keep closed.'
        : 'Lists of apps and websites to keep closed, here and on your phone.')];
      if (!onyx.launcher) {
        return [...head,
          h('div', { class: 'card doom-elsewhere' }, icon('device'),
            h('p', null, 'The card that nudges you off social media, and the daily limits on apps and sites, work in the Onyx app on your phone. Set them there, on this same page.')),
          ...PANES.blockerPart()];
      }
      const box = h('div', { class: 'card' }, h('p', null, 'Checking…'));
      const MINUTES = [1, 2, 3, 5, 10, 15, 20, 30, 45, 60];
      const APPS = ['Instagram', 'TikTok', 'YouTube', 'Facebook', 'X', 'Snapchat', 'Reddit', 'Threads', 'Pinterest', 'Bluesky', 'Tumblr', 'Twitch', 'LinkedIn'];
      const privacy = h('div', { class: 'privacy-card' },
        h('div', { class: 'pc-main' }, h('div', { class: 'pc-text' },
          h('div', { class: 'pc-badge' }, icon('shield'), 'Private by design'),
          h('b', { class: 'pc-title' }, 'What it looks at stays on this phone'),
          h('ul', { class: 'pc-points' }, [
            ['Checked right here, on this phone', 'Onyx only looks at which app is open and, in a browser, the name of the site in the address bar.'],
            ['Nothing else is read', 'Not what is on the screen, not what you type, not your messages.'],
            ['Only today, and never sent', 'For the today total, it keeps how long you have been on each of those apps today, on this phone only, and starts again each day. Nothing leaves the phone.'],
          ].map(([t, d]) => h('li', null, icon('check'), h('span', null, h('b', null, t), h('small', null, d))))))),
        h('div', { class: 'pc-flow', role: 'img', 'aria-label': 'The app or site in front, checked on this phone, becomes only how long. Nothing is sent.' },
          h('span', { class: 'pc-node' }, icon('device'), 'App or site'),
          h('i', { class: 'pc-arrow' }),
          h('span', { class: 'pc-node strong' }, icon('device'), 'This phone'),
          h('i', { class: 'pc-arrow' }),
          h('span', { class: 'pc-node' }, '"how long"'),
          h('span', { class: 'pc-node off' }, icon('cloudoff'), 'Nothing sent')));
      const draw = (info) => {
        if (!('doomscroll' in info)) { box.replaceChildren(h('p', null, 'Update the Onyx app to use this.')); return; }
        const set = (o) => onyx.launcher.setDoomscroll(o).then(draw).catch((err) => fail(err));
        const minutes = [...new Set([...MINUTES, info.doomMinutes])].sort((a, b) => a - b);
        box.replaceChildren(...[
          field('Doomscroll saver', 'After a while on social media, a small card comes up in the bottom right corner: how long it has been, and what is next on your calendar with a bar filling as it nears. Tap it to come back to Onyx; the × hides it for another stretch.',
            toggle(info.doomscroll === true, (v) => set({ on: v }))),
          field('Show it after', 'Minutes in a row on social media, in an app or a browser. Moving between them keeps counting; a minute or more away starts the count again.',
            h('select', { onchange: (e) => set({ minutes: +e.target.value }) },
              minutes.map((m) => h('option', { value: m, selected: m === info.doomMinutes }, m === 1 ? '1 minute' : `${m} minutes`)))),
          field('Accessibility access', 'Android lets Onyx see which app is open (and, in a browser, the site\'s name) through Accessibility. In the list there, open "Onyx doomscroll saver" and turn it on.',
            info.doomAllowed ? h('span', { class: 'badge ok' }, 'On') : h('button', { class: 'btn primary', onclick: () => onyx.launcher.open('accessibility') }, 'Allow')),
          !info.doomAllowed && h('div', { class: 'restricted-guide' },
            h('b', null, 'Switch greyed out?'),
            h('p', null, 'Android locks Accessibility for apps installed from a download. To unlock it:'),
            h('ol', null,
              h('li', null, 'Tap App info below (Settings → Apps → Onyx Calendar).'),
              h('li', null, 'Tap ⋮ at the top right, then Allow restricted settings, and confirm with your PIN or fingerprint.'),
              h('li', null, 'If that option is missing, try the greyed-out switch once first, then look again.'),
              h('li', null, 'Come back here and tap Allow: the switch turns on now.')),
            h('button', { class: 'btn', onclick: () => onyx.launcher.open('appinfo') }, 'App info')),
          info.doomAllowed && field('See the card', 'It shows for ten seconds, over whatever is on the screen.',
            h('button', { class: 'btn', onclick: async () => {
              const r = await onyx.launcher.previewDoomscroll().catch(() => null);
              if (!r?.shown) toast('Turn on Accessibility access first.');
            } }, 'Show me')),
          watched(info, set),
          limitsPart(info, set),
          privacy,
        ].filter(Boolean));
      };
      // Daily limits: the most each counted app may be open in a day (in its app and in a browser). Two minutes before,
      // the card says so; once the time is used up, the phone covers the app until midnight (DoomscrollService).
      const LIMITS = [5, 10, 15, 20, 30, 45, 60, 90, 120, 180, 240];
      const mins = (m) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`);
      // Your own websites and apps are added right here, each with a limit of its own (30 minutes to start). They
      // count for the card too, as an app added under Apps it watches does. A site goes with every part of it.
      const limPick = { open: false, q: '' };
      const NEW_LIMIT = 30;
      const limitsPart = (info, set) => {
        if (!info.doomLimits || !Array.isArray(info.doomNames)) return null; // an Onyx app from before limits
        const off = new Set(info.doomOff || []);
        const extra = info.doomExtra || [];
        const sites = Array.isArray(info.doomSites) ? info.doomSites : null; // null: an Onyx app from before added sites
        const names = [...new Set([...info.doomNames.filter((n) => !off.has(n)), ...extra.map((a) => a.label), ...(sites || []).map((s) => s.label)])];
        const limits = info.doomLimits;
        const used = info.doomUsed || {};
        const mine = (n) => extra.some((a) => a.label === n) || (sites || []).some((s) => s.label === n);
        const drop = (n) => {
          const next = { ...limits };
          delete next[n];
          set({ extra: extra.filter((a) => a.label !== n), ...(sites ? { sites: sites.filter((s) => s.label !== n) } : {}), limits: next });
        };
        const B = window.OnyxBlockRules;
        const siteIn = h('input', { type: 'text', inputmode: 'url', placeholder: 'netflix.com', autocapitalize: 'off', spellcheck: false, 'aria-label': 'Add a website with a daily limit' });
        const addSite = () => {
          const host = B?.cleanSite(siteIn.value);
          if (!host) { toast('Type a website like netflix.com.'); return; }
          // One of the built-in ones: it counts again if it was left out, and its limit is below.
          const known = Object.entries(info.doomBuiltInSites || {}).find(([s]) => host === s || host.endsWith(`.${s}`));
          if (known) {
            const n = known[1];
            set({ off: [...off].filter((x) => x !== n), limits: { ...limits, [n]: limits[n] || NEW_LIMIT } });
            toast(`${host} is ${n}'s, which Onyx knows already. Its limit is in the list.`);
            return;
          }
          if (sites.some((s) => s.host === host)) { toast(`${host} is in the list already.`); return; }
          set({ sites: [...sites, { host, label: host }], limits: { ...limits, [host]: limits[host] || NEW_LIMIT } });
        };
        siteIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addSite(); } });
        const appList = h('div', { class: 'doom-pick-list' });
        const fillApps = () => {
          if (!phoneApps) { appList.replaceChildren(h('small', null, 'Loading your apps…')); return; }
          const q = limPick.q.trim().toLowerCase();
          const rows = phoneApps.filter((a) => !(limits[a.label] > 0 && extra.some((x) => x.pkg === a.pkg)) && (!q || a.label.toLowerCase().includes(q)));
          appList.replaceChildren(...(rows.length ? rows.slice(0, 200).map((a) => h('button', { type: 'button', class: 'doom-pick-row',
            onclick: () => set({ extra: extra.some((x) => x.pkg === a.pkg) ? extra : [...extra, { pkg: a.pkg, label: a.label }], limits: { ...limits, [a.label]: limits[a.label] || NEW_LIMIT } }) },
          h('span', null, a.label), h('b', null, 'Add')))
            : [h('small', null, limPick.q ? 'No app by that name.' : 'Every app has a limit already.')]));
        };
        if (limPick.open) {
          if (!phoneApps) onyx.launcher.shortcutApps().then((a) => { phoneApps = a; fillApps(); }).catch(() => { phoneApps = []; fillApps(); });
          fillApps();
        }
        const adder = h('div', { class: 'doom-limit-add' },
          h('h4', null, 'Add your own'),
          h('small', null, sites ? 'A website (every part of it counts, in any browser) or any app on this phone, with its own daily limit.' : 'Any app on this phone, with its own daily limit. Update the Onyx app to add websites too.'),
          sites && h('div', { class: 'row bk-add' }, siteIn, h('button', { type: 'button', class: 'btn', onclick: addSite }, 'Add website')),
          h('div', { class: 'row' }, h('button', { type: 'button', class: `btn${limPick.open ? '' : ' primary'}`, onclick: () => { limPick.open = !limPick.open; limPick.q = ''; load(); } }, limPick.open ? 'Done adding' : 'Add an app')),
          limPick.open && h('div', { class: 'doom-pick' },
            h('input', { type: 'search', class: 'doom-pick-find', placeholder: 'Search your apps', value: limPick.q, autocapitalize: 'off', spellcheck: false,
              oninput: (e) => { limPick.q = e.target.value; fillApps(); } }),
            appList));
        const setOne = (n, m) => {
          const next = { ...limits };
          if (m > 0) next[n] = m; else delete next[n];
          set({ limits: next });
        };
        const count = names.filter((n) => limits[n] > 0).length;
        const rows = names.map((n) => {
          const lim = limits[n] || 0;
          const usedMin = Math.floor((used[n] || 0) / 60000);
          const done = lim > 0 && (used[n] || 0) >= lim * 60000;
          const note = done ? `Done for today: all ${mins(lim)} used`
            : lim ? `${mins(usedMin)} of ${mins(lim)} today`
              : usedMin ? `${mins(usedMin)} today` : used[n] > 0 ? 'Under a minute today' : 'No time today yet';
          return h('div', { class: `doom-limit${done ? ' done' : ''}${lim ? ' set' : ''}` },
            h('div', { class: 'dl-name' }, h('b', null, n), h('small', null, note)),
            h('select', { 'aria-label': `Daily limit for ${n}`, onchange: (e) => setOne(n, +e.target.value) },
              [...new Set([0, ...LIMITS, lim])].sort((a, b) => a - b).map((m) => h('option', { value: m, selected: m === lim }, m ? `${mins(m)} a day` : 'No limit'))),
            mine(n) && h('button', { type: 'button', class: 'doom-x', 'aria-label': `Remove ${n}`, title: `Take ${n} off`, onclick: () => drop(n) }, '×'));
        });
        return h('div', { class: 'doom-apps doom-limits' },
          h('div', { class: 'doom-head' }, h('h4', null, 'Daily limits'), h('small', null, count ? `${count} set` : 'None set')),
          h('small', null, 'The most each app or site may be open in a day, in its app and in your browser. Two minutes before, the card says how much is left. Once it is used up, Onyx covers it until midnight. Limits work even with the card above off.'),
          rows.length ? h('div', { class: 'doom-limit-list' }, rows) : h('small', null, 'Nothing is counted yet. Count some above, or add your own below.'),
          adder);
      };
      // Which apps count. The built-in ones (each in its app and in a browser) tap on and off; any other app on
      // the phone can be added. The add list keeps its search and scroll across a save.
      const pick = { open: false, q: '' };
      let phoneApps = null;
      const watched = (info, set) => {
        if (!Array.isArray(info.doomNames)) {
          return h('div', { class: 'doom-apps' }, h('small', null, 'Counts as social media, in their apps and in your browser (Chrome, Samsung Internet, Firefox, Edge, Brave, Opera, DuckDuckGo):'),
            h('div', { class: 'fs-chips' }, APPS.map((a) => h('span', { class: 'doom-app' }, a))),
            h('small', null, 'Update the Onyx app to choose these yourself.'));
        }
        const off = new Set(info.doomOff || []);
        const extra = info.doomExtra || [];
        const mySites = info.doomSites || [];
        const counted = info.doomNames.filter((n) => !off.has(n)).length + extra.length + mySites.length;
        const flip = (n) => { const next = new Set(off); if (next.has(n)) next.delete(n); else next.add(n); set({ off: [...next] }); };
        const builtIn = h('div', { class: 'fs-chips doom-chips', role: 'group', 'aria-label': 'Built-in apps' },
          info.doomNames.map((n) => h('button', { type: 'button', class: `doom-app doom-tap${off.has(n) ? ' off' : ''}`, 'aria-pressed': String(!off.has(n)),
            title: off.has(n) ? `${n} doesn't count. Tap to count it.` : `${n} counts. Tap to leave it out.`, onclick: () => flip(n) },
            off.has(n) ? null : icon('check'), n)));
        const added = extra.length || mySites.length ? h('div', { class: 'fs-chips doom-chips', role: 'group', 'aria-label': 'Apps and websites you added' },
          extra.map((a) => h('span', { class: 'doom-app doom-mine' }, a.label,
            h('button', { type: 'button', class: 'doom-x', 'aria-label': `Remove ${a.label}`, onclick: () => set({ extra: extra.filter((x) => x.pkg !== a.pkg) }) }, '×'))),
          mySites.map((s) => h('span', { class: 'doom-app doom-mine' }, icon('globe'), s.label,
            h('button', { type: 'button', class: 'doom-x', 'aria-label': `Remove ${s.label}`, onclick: () => set({ sites: mySites.filter((x) => x.host !== s.host) }) }, '×'))))
          : null;
        const list = h('div', { class: 'doom-pick-list' });
        const fill = () => {
          if (!phoneApps) { list.replaceChildren(h('small', null, 'Loading your apps…')); return; }
          const q = pick.q.trim().toLowerCase();
          const have = new Set(extra.map((a) => a.pkg));
          const rows = phoneApps.filter((a) => !have.has(a.pkg) && (!q || a.label.toLowerCase().includes(q)));
          list.replaceChildren(...(rows.length ? rows.slice(0, 200).map((a) => h('button', { type: 'button', class: 'doom-pick-row',
            onclick: () => set({ extra: [...extra, { pkg: a.pkg, label: a.label }] }) }, h('span', null, a.label), h('b', null, 'Add')))
            : [h('small', null, q ? 'No app by that name.' : 'Every app is added already.')]));
        };
        const picker = pick.open && h('div', { class: 'doom-pick' },
          h('input', { type: 'search', class: 'doom-pick-find', placeholder: 'Search your apps', value: pick.q, autocapitalize: 'off', spellcheck: false,
            oninput: (e) => { pick.q = e.target.value; fill(); } }),
          list);
        if (pick.open) {
          if (!phoneApps) onyx.launcher.shortcutApps().then((a) => { phoneApps = a; fill(); }).catch(() => { phoneApps = []; fill(); });
          fill();
        }
        return h('div', { class: 'doom-apps' },
          h('div', { class: 'doom-head' }, h('h4', null, 'Apps it watches'), h('small', null, `${counted} counted`)),
          h('small', null, 'Tap one to leave it out or count it again. Each counts in its app and in your browser (Chrome, Samsung Internet, Firefox, Edge, Brave, Opera, DuckDuckGo).'),
          builtIn,
          h('small', null, 'Any other app, a game, a shopping app, a video app, counts too once you add it here. Your own websites are added under Daily limits.'),
          added,
          h('div', { class: 'row' },
            h('button', { type: 'button', class: `btn${pick.open ? '' : ' primary'}`, onclick: () => { pick.open = !pick.open; pick.q = ''; load(); } }, pick.open ? 'Done adding' : 'Add an app'),
            off.size > 0 && h('button', { type: 'button', class: 'btn', onclick: () => set({ off: [] }) }, 'Count all again')),
          picker);
      };
      const load = () => onyx.launcher.info().then(draw).catch(() => box.replaceChildren(h('p', null, 'Update the Onyx app to use this.')));
      load();
      // Back from Android's Accessibility settings: show what changed.
      const back = () => { if (!box.isConnected) document.removeEventListener('visibilitychange', back); else if (!document.hidden) load(); };
      document.addEventListener('visibilitychange', back);
      return [...head, box, ...PANES.blockerPart()];
    },

    // The blocker: lists of websites, PC apps and phone apps, each on by its schedule, switched on by hand (for a
    // while, or until switched off) or during Hyperfocus. The same lists on every device (blocklists.js, synced);
    // the PC closes its apps and turns its sites away (blocker.js), the phone covers them (Blocker.java, through the
    // doomscroll saver's Accessibility service). The rules are block-rules.js. Not a page of its own: the last part
    // of the doomscroll saver's page (openSettings('blocker') lands there, on its heading).
    blockerPart() {
      const B = window.OnyxBlockRules;
      const head = [h('h4', { class: 'bk-heading', id: 'set-blocker' }, icon('ban'), 'Blocker'),
        h('p', { class: 'bk-lead' }, 'Lists of apps and websites to keep closed: on a schedule, for a while, or until you switch them off.')];
      if (!onyx.blocker || !B) return [...head, h('div', { class: 'card' }, h('p', null, 'Update Onyx to use this.'))];
      const page = h('div', { class: 'bk' }, h('div', { class: 'card' }, h('p', null, 'Loading your block lists…')));
      const here = onyx.isWeb ? 'web' : onyx.isPhone ? 'phone' : 'pc';
      const ui = blockerUi;
      let lists = [];
      let pc = null, phone = null;
      const DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
      const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const H12 = S.settings.hour12 !== false;
      const when = (t) => B.when(t, Date.now(), H12);
      const clock = (hhmm) => { const m = B.minutesOf(hhmm); return new Date(2000, 0, 1, Math.floor(m / 60), m % 60).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: H12 }); };
      const newId = () => (window.crypto?.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`);
      const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
      const HOW = [[0, 'Until I switch it off'], [30, '30 min'], [60, '1 hour'], [120, '2 hours'], [240, '4 hours']];
      // What each new list can start from: a name, a schedule and the presets on it.
      const TEMPLATES = [
        { name: 'Work hours', hint: 'Weekdays, 9 to 5', schedule: [{ days: [1, 2, 3, 4, 5], start: '09:00', end: '17:00' }], presets: ['YouTube', 'Reddit', 'X', 'Instagram', 'TikTok', 'Facebook'] },
        { name: 'Wind down', hint: 'Every night, 10 PM to 7 AM', schedule: [{ days: [0, 1, 2, 3, 4, 5, 6], start: '22:00', end: '07:00' }], presets: ['YouTube', 'Instagram', 'TikTok', 'Netflix', 'Reddit', 'X'] },
        { name: 'Focus', hint: 'Empty, on when you switch it on', schedule: [], presets: [] },
      ];
      const withPreset = (l, p) => ({
        ...l,
        sites: [...new Set([...l.sites, ...p.sites])],
        phoneApps: [...l.phoneApps, ...(p.phone || []).filter(([pkg]) => !l.phoneApps.some((a) => a.pkg === pkg)).map(([pkg, label]) => ({ pkg, label }))],
        pcApps: [...l.pcApps, ...(p.pc || []).filter(([exe]) => !l.pcApps.some((a) => a.exe === exe)).map(([exe, label]) => ({ exe, label }))],
      });

      const load = async () => {
        try {
          const [l, p, ph] = await Promise.all([
            onyx.blocker.lists(),
            here === 'pc' ? onyx.blocker.pc.status().catch(() => null) : null,
            onyx.blocker.phone ? onyx.blocker.phone.status().catch(() => null) : null,
          ]);
          lists = B.cleanLists(l?.lists || []);
          pc = p;
          phone = ph;
          draw();
        } catch (err) {
          page.replaceChildren(h('div', { class: 'card' }, h('p', null, err.message || 'The block lists could not be read.')));
        }
      };
      const refreshPc = () => { if (here === 'pc') setTimeout(() => onyx.blocker.pc.status().then((s) => { pc = s; if (page.isConnected) draw(); }).catch(() => {}), 3000); };
      const save = async (list) => {
        const next = { ...list, updated: Date.now() };
        const i = lists.findIndex((l) => l.id === next.id);
        if (i >= 0) lists[i] = next; else lists.push(next);
        draw();
        try {
          await onyx.blocker.save(next);
          refreshPc();
        } catch (err) { fail(err); }
      };
      const remove = async (list) => {
        if (!confirm(`Delete "${list.name}"? What it blocks opens again.`)) return;
        lists = lists.filter((l) => l.id !== list.id);
        if (ui.open === list.id) ui.open = null;
        draw();
        try {
          await onyx.blocker.remove(list.id);
          refreshPc();
        } catch (err) { fail(err); }
      };
      const add = (t) => {
        const id = newId();
        let l = { id, name: t.name, sites: [], phoneApps: [], pcApps: [], schedule: t.schedule, manual: { on: false, until: 0 }, skipUntil: 0, duringFocus: false };
        for (const name of t.presets) l = withPreset(l, B.PRESETS.find((p) => p.name === name));
        ui.open = id;
        ui.pick = null;
        save(l);
      };

      /** "On until 5:00 PM · Scheduled", "Off · starts Mon 9:00 AM". */
      const stateLine = (l) => {
        const s = B.stateOf(l, Date.now());
        if (s.on) return { on: true, text: s.until ? `On until ${when(s.until)}` : 'On until you switch it off', why: { schedule: 'Scheduled', focus: 'Hyperfocus' }[s.why] || '' };
        return { on: false, text: s.next ? `Off · starts ${when(s.next)}` : 'Off', why: '' };
      };
      const holds = (l) => [l.sites.length && plural(l.sites.length, 'site'), l.phoneApps.length && plural(l.phoneApps.length, 'phone app'), l.pcApps.length && plural(l.pcApps.length, 'PC app')]
        .filter(Boolean).join(' · ') || 'Nothing on it yet';
      const switchOff = (l) => {
        const scheduled = !!B.windowAt(l.schedule, Date.now());
        save(B.switched(l, false, Date.now()));
        if (scheduled) toast('Off until its scheduled time is over. It comes on again at the next one.');
      };

      /** Switched on: for how long. */
      const howLong = (l) => h('div', { class: 'bk-how', role: 'group', 'aria-label': `Switch ${l.name} on for how long` },
        h('small', null, 'Block for how long?'),
        h('div', { class: 'fs-chips' },
          HOW.map(([m, label]) => h('button', { type: 'button', class: `bk-chip${m ? '' : ' main'}`, onclick: () => { ui.asking = null; save(B.switched(l, true, Date.now(), { minutes: m })); } }, label)),
          h('button', { type: 'button', class: 'bk-chip ghost', onclick: () => { ui.asking = null; draw(); } }, 'Cancel')));

      const chipX = (label, onx, sub) => h('span', { class: 'doom-app doom-mine bk-item', title: sub ? `${label} (${sub})` : label },
        h('span', { class: 'bk-item-name' }, label),
        h('button', { type: 'button', class: 'doom-x', 'aria-label': `Remove ${label}`, onclick: onx }, '×'));

      /** Adding apps: the PC's programs (blocker.js apps) or the phone's apps, searched. */
      const picker = (kind, l, set) => {
        const list = h('div', { class: 'doom-pick-list' });
        const fill = () => {
          const all = kind === 'pc' ? ui.pcApps : ui.phoneApps;
          if (!all) { list.replaceChildren(h('small', null, kind === 'pc' ? 'Looking at the apps on this PC…' : 'Loading your apps…')); return; }
          const q = ui.q.trim().toLowerCase();
          const have = new Set(kind === 'pc' ? l.pcApps.map((a) => a.exe) : l.phoneApps.map((a) => a.pkg));
          const rows = all.filter((a) => !have.has(kind === 'pc' ? a.exe : a.pkg) && (!q || a.label.toLowerCase().includes(q) || String(a.exe || a.pkg).includes(q)));
          list.replaceChildren(...(rows.length ? rows.slice(0, 200).map((a) => h('button', { type: 'button', class: 'doom-pick-row',
            onclick: () => set(kind === 'pc' ? { pcApps: [...l.pcApps, { exe: a.exe, label: a.label }] } : { phoneApps: [...l.phoneApps, { pkg: a.pkg, label: a.label }] }) },
            h('span', null, a.label, kind === 'pc' && h('small', { class: 'bk-exe' }, a.running ? `open now · ${a.exe}` : a.exe)), h('b', null, 'Add')))
            : [h('small', null, q ? 'Nothing by that name.' : 'Every app is on the list already.')]));
        };
        if (kind === 'pc' && !ui.pcApps) onyx.blocker.pc.apps().then((a) => { ui.pcApps = a || []; fill(); }).catch(() => { ui.pcApps = []; fill(); });
        if (kind === 'phone' && !ui.phoneApps) {
          onyx.launcher.shortcutApps().then((a) => { ui.phoneApps = (a || []).filter((x) => !B.NEVER_PKG.has(x.pkg)); fill(); }).catch(() => { ui.phoneApps = []; fill(); });
        }
        fill();
        return h('div', { class: 'doom-pick' },
          h('input', { type: 'search', class: 'doom-pick-find', placeholder: kind === 'pc' ? 'Search the apps on this PC' : 'Search your apps', value: ui.q, autocapitalize: 'off', spellcheck: false,
            oninput: (e) => { ui.q = e.target.value; fill(); } }),
          list);
      };
      const pickButton = (kind, label) => h('button', { type: 'button', class: `btn${ui.pick === kind ? '' : ' primary'}`, onclick: () => { ui.pick = ui.pick === kind ? null : kind; ui.q = ''; draw(); } },
        ui.pick === kind ? 'Done adding' : label);

      /** One list opened: its name, what it blocks, and when. */
      const editor = (l) => {
        const set = (patch) => save({ ...l, ...patch });
        const name = h('input', { type: 'text', class: 'bk-name', value: l.name, maxlength: 60, 'aria-label': 'List name', onchange: (e) => set({ name: e.target.value.trim() || l.name }) });

        const siteIn = h('input', { type: 'text', inputmode: 'url', placeholder: 'youtube.com', autocapitalize: 'off', spellcheck: false, 'aria-label': 'Add a website' });
        const addSite = () => {
          const typed = siteIn.value.split(/[\s,]+/).filter(Boolean);
          const ok = typed.map(B.cleanSite).filter(Boolean);
          if (!ok.length) { toast(typed.length ? 'That isn\'t a website address. Try one like youtube.com.' : 'Type a site like youtube.com.'); return; }
          set({ sites: [...new Set([...l.sites, ...ok])] });
        };
        siteIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addSite(); } });
        const sites = h('div', { class: 'bk-sec' },
          h('div', { class: 'doom-head' }, h('h4', null, 'Websites'), h('small', null, plural(l.sites.length, 'site'))),
          l.sites.length ? h('div', { class: 'fs-chips doom-chips' }, l.sites.map((s) => chipX(s, () => set({ sites: l.sites.filter((x) => x !== s) })))) : null,
          h('div', { class: 'row bk-add' }, siteIn, h('button', { type: 'button', class: 'btn', onclick: addSite }, 'Add')),
          h('small', null, 'Every part of a site goes with it: youtube.com covers m.youtube.com and music.youtube.com. Web apps you installed from your browser are blocked by their site.'));

        const presets = B.PRESETS.filter((p) => !p.sites.every((s) => l.sites.includes(s)));
        const quick = presets.length ? h('div', { class: 'bk-sec' },
          h('div', { class: 'doom-head' }, h('h4', null, 'Quick add'), h('small', null, 'Its sites and its apps')),
          h('div', { class: 'fs-chips doom-chips' }, presets.map((p) => h('button', { type: 'button', class: 'doom-app doom-tap bk-preset', onclick: () => save(withPreset(l, p)) }, icon('plus'), p.name)))) : null;

        const exeIn = h('input', { type: 'text', placeholder: 'discord.exe', autocapitalize: 'off', spellcheck: false, 'aria-label': 'Add a PC app by its program name' });
        const addExe = () => {
          const exe = B.exeName(exeIn.value);
          if (!exe) { toast('That isn\'t a program Onyx can close. Try its file name, like discord.exe.'); return; }
          if (!l.pcApps.some((a) => a.exe === exe)) set({ pcApps: [...l.pcApps, { exe, label: exe.replace(/\.exe$/, '') }] });
        };
        exeIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addExe(); } });
        const pcSec = h('div', { class: 'bk-sec' },
          h('div', { class: 'doom-head' }, h('h4', null, 'Apps on the PC'), h('small', null, plural(l.pcApps.length, 'app'))),
          l.pcApps.length ? h('div', { class: 'fs-chips doom-chips' }, l.pcApps.map((a) => chipX(a.label, () => set({ pcApps: l.pcApps.filter((x) => x.exe !== a.exe) }), a.exe))) : null,
          here === 'pc' && h('div', { class: 'row' }, pickButton('pc', 'Add a PC app')),
          here === 'pc' && ui.pick === 'pc' && picker('pc', l, set),
          h('details', { class: 'bk-more' }, h('summary', null, 'Type its program name'), h('div', { class: 'row bk-add' }, exeIn, h('button', { type: 'button', class: 'btn', onclick: addExe }, 'Add'))),
          h('small', null, here === 'pc' ? 'Closed as they open while the list is on. One already open as the list comes on gets 30 seconds to save first.'
            : 'Closed on your PC while the list is on. Pick them from Onyx on the PC, or type the program\'s name.'));

        const phoneSec = h('div', { class: 'bk-sec' },
          h('div', { class: 'doom-head' }, h('h4', null, 'Apps on the phone'), h('small', null, plural(l.phoneApps.length, 'app'))),
          l.phoneApps.length ? h('div', { class: 'fs-chips doom-chips' }, l.phoneApps.map((a) => chipX(a.label, () => set({ phoneApps: l.phoneApps.filter((x) => x.pkg !== a.pkg) }), a.pkg))) : null,
          here === 'phone' && onyx.launcher && h('div', { class: 'row' }, pickButton('phone', 'Add a phone app')),
          here === 'phone' && onyx.launcher && ui.pick === 'phone' && picker('phone', l, set),
          h('small', null, here === 'phone' ? 'Covered as they open while the list is on, with the way back to Onyx. Web apps added to your home screen are here too.'
            : 'Covered on your phone while the list is on. Pick them from the Onyx app on your phone.'));

        const setWin = (i, patch) => set({ schedule: l.schedule.map((w, j) => (j === i ? { ...w, ...patch } : w)) });
        const flipDay = (i, d) => {
          const w = l.schedule[i];
          const days = w.days.includes(d) ? w.days.filter((x) => x !== d) : [...w.days, d].sort();
          if (!days.length) { toast('Keep at least one day, or take the time away with ×.'); return; }
          setWin(i, { days });
        };
        const times = l.schedule.map((w, i) => {
          const s = B.minutesOf(w.start), e = B.minutesOf(w.end);
          return h('div', { class: 'bk-win' },
            h('div', { class: 'bk-days', role: 'group', 'aria-label': 'Days' },
              DAYS.map((d, k) => h('button', { type: 'button', class: `bk-day${w.days.includes(k) ? ' on' : ''}`, 'aria-pressed': String(w.days.includes(k)), 'aria-label': DAY_NAMES[k], onclick: () => flipDay(i, k) }, d))),
            h('div', { class: 'bk-times' },
              h('input', { type: 'time', value: w.start, 'aria-label': 'From', onchange: (ev) => ev.target.value && setWin(i, { start: ev.target.value }) }),
              h('span', null, 'to'),
              h('input', { type: 'time', value: w.end, 'aria-label': 'Until', onchange: (ev) => ev.target.value && setWin(i, { end: ev.target.value }) }),
              h('button', { type: 'button', class: 'doom-x', 'aria-label': 'Take this time away', onclick: () => set({ schedule: l.schedule.filter((_, j) => j !== i) }) }, '×')),
            e <= s && h('small', null, e === s ? 'The whole day.' : `Runs past midnight, until ${clock(w.end)} the next morning.`));
        });
        const sched = h('div', { class: 'bk-sec' },
          h('div', { class: 'doom-head' }, h('h4', null, 'When it\'s on'), h('small', null, l.schedule.length ? plural(l.schedule.length, 'time') : 'When you switch it on')),
          ...times,
          h('div', { class: 'row' }, h('button', { type: 'button', class: 'btn', onclick: () => set({ schedule: [...l.schedule, { days: [1, 2, 3, 4, 5], start: '09:00', end: '17:00' }] }) }, icon('plus'), l.schedule.length ? 'Add another time' : 'Add a time')),
          h('small', null, l.schedule.length ? 'It comes on and goes off by itself at these times. Switched off in the middle of one, it stays off until that time is over.'
            : 'No times yet: it is on only when you switch it on above.'),
          field('Also during Hyperfocus', 'On while a Hyperfocus session runs, on the PC or the phone.', toggle(l.duringFocus, (v) => set({ duringFocus: v }))));

        return h('div', { class: 'bk-edit' },
          h('label', { class: 'bk-name-row' }, h('small', null, 'Name'), name),
          sites, quick, phoneSec, pcSec, sched,
          h('div', { class: 'row bk-foot' },
            h('button', { type: 'button', class: 'btn danger', onclick: () => remove(l) }, icon('trash'), 'Delete list'),
            h('button', { type: 'button', class: 'btn primary', onclick: () => { ui.open = null; ui.pick = null; draw(); } }, 'Done')));
      };

      const card = (l) => {
        const st = stateLine(l);
        const editing = ui.open === l.id;
        return h('div', { class: `bk-list${st.on ? ' on' : ''}${editing ? ' editing' : ''}` },
          h('div', { class: 'bk-head' },
            h('button', { type: 'button', class: 'bk-title', 'aria-expanded': String(editing), onclick: () => { ui.open = editing ? null : l.id; ui.pick = null; ui.asking = null; draw(); } },
              h('span', { class: 'bk-icon' }, icon('ban')),
              h('span', { class: 'bk-words' },
                h('b', null, l.name),
                h('small', { class: 'bk-state' }, st.text, st.why && h('em', null, ` · ${st.why}`)),
                h('small', null, holds(l))),
              h('span', { class: 'bk-chev' }, icon(editing ? 'down' : 'right'))),
            toggle(st.on, (v) => { if (v) { ui.asking = l.id; draw(); } else switchOff(l); })),
          ui.asking === l.id && !st.on && howLong(l),
          editing && editor(l));
      };

      /** What this device does about the lists. */
      const deviceCard = () => {
        if (here === 'pc') {
          const p = pc || {};
          const blocking = p.blocking?.length ? `Turning away ${plural(p.blocking.length, 'site')} now.` : '';
          const closed = (p.closed || []).slice(0, 3).map((c) => `${c.label} (${when(c.at)})`).join(', ');
          return h('div', { class: 'card bk-device' },
            h('h4', null, 'On this PC', p.windows === false ? h('span', { class: 'badge' }, 'Windows only') : null),
            field('Websites on this PC', 'Blocked sites are turned away in Chrome, Edge and Firefox while a list is on. Onyx uses Windows\' own proxy setting for your account to do it, only while a list with sites is on, and takes it away after.',
              toggle(p.sites !== false, (v) => onyx.blocker.pc.set({ sites: v }).then((s) => { pc = s; draw(); }).catch((err) => fail(err)))),
            p.conflict && h('p', { class: 'bk-warn' }, p.conflict),
            (blocking || closed) && h('small', { class: 'bk-note' }, [blocking, closed && `Closed lately: ${closed}.`].filter(Boolean).join(' ')),
            h('small', { class: 'bk-note' }, 'Apps on a list are closed here as they open. The phone blocks its own apps and sites, with this PC on or off.'));
        }
        if (here === 'phone' && phone) {
          // The same Accessibility switch as the saver's above, so its Allow and its help are up there.
          return h('div', { class: 'card bk-device' },
            h('h4', null, 'On this phone', phone.allowed ? h('span', { class: 'badge ok' }, 'Ready') : h('span', { class: 'badge bad' }, 'Needs Accessibility')),
            phone.allowed
              ? h('p', null, 'Blocked apps and sites are covered as they open, with your PC on or off. Sites are blocked in Chrome, Samsung Internet, Firefox, Edge, Brave, Opera, Vivaldi and DuckDuckGo.')
              : h('p', null, 'The blocker uses the same Accessibility switch as the saver: turn on Accessibility access above, and it can block on this phone too.'));
        }
        if (here === 'phone') return h('div', { class: 'card bk-device' }, h('p', null, 'Update the Onyx app on this phone to block here too. Your lists still reach your PC.'));
        return h('div', { class: 'card bk-device' }, h('h4', null, 'Onyx on the web'), h('p', null, 'Your lists are the same everywhere. The blocking itself happens on your PC and in the Onyx app on your phone.'));
      };

      const draw = () => {
        page.replaceChildren(...[
          deviceCard(),
          ...lists.map(card),
          lists.length
            ? h('div', { class: 'row bk-new' }, h('button', { type: 'button', class: 'btn', onclick: () => add(TEMPLATES[2]) }, icon('plus'), 'New list'))
            : h('div', { class: 'card bk-start' },
              h('h4', null, 'Make your first list'),
              h('p', null, 'Start from one of these. You can change everything on it after.'),
              h('div', { class: 'bk-templates' }, TEMPLATES.map((t) => h('button', { type: 'button', class: 'bk-template', onclick: () => add(t) }, h('b', null, t.name), h('small', null, t.hint))))),
        ].filter(Boolean));
      };

      load();
      // Its "On until 5:00 PM" kept true as time goes, and what changed while Android's settings were open.
      const tick = setInterval(() => {
        if (!page.isConnected) { clearInterval(tick); return; }
        if (!page.contains(document.activeElement)) draw();
      }, 30000);
      const back = () => { if (!page.isConnected) document.removeEventListener('visibilitychange', back); else if (!document.hidden) load(); };
      document.addEventListener('visibilitychange', back);
      return [...head, page];
    },

    // "Hey Claude" (the Android app only: VoiceService, VoiceModel): the phone listens for the phrase, offline, and
    // what is said after it goes to Claude on the PC, who answers out loud and adds a task only when asked
    // (voice-chat.js, 1.134.0).
    voice() {
      const box = h('div', { class: 'vc' }, h('div', { class: 'card' }, h('p', null, 'Checking…')));
      let timer = 0;
      const mb = (b) => `${Math.max(1, Math.round((b || 0) / 1e6))} MB`;
      const words = (p) => String(p || 'hey claude').replace(/\b\w/g, (c) => c.toUpperCase());
      const set = (o) => onyx.voice.set(o).then(draw).catch((err) => fail(err));
      const look = () => { if (box.isConnected) onyx.voice.state().then(draw).catch(() => {}); };
      const STATUS = { listening: 'Listening now', heard: 'Listening: go ahead', sending: 'Asking Claude…', starting: 'Starting…' };
      const draw = (v) => {
        clearTimeout(timer);
        if (!v?.available) { box.replaceChildren(h('div', { class: 'card' }, h('p', null, 'Update the Onyx app to use this.'))); return; }
        // Kept up to date while the page is open: quickly while the model comes down, now and then otherwise.
        timer = setTimeout(look, v.model === 'downloading' || v.status === 'starting' ? 600 : 4000);
        const phrase = words(v.phrase);
        const ready = v.model === 'ready';
        const model = !ready && h('div', { class: 'card vc-model' },
          h('div', { class: 'vc-step' }, h('span', { class: 'vc-n' }, '1'), h('div', null,
            h('b', null, 'Get the speech model'),
            h('small', null, `Onyx hears you with a speech model kept on this phone (${mb(v.size)}, once; Wi-Fi is best). It turns what you say into words right here: nothing is sent to hear you.`))),
          v.model === 'downloading'
            ? h('div', { class: 'vc-progress' },
              h('div', { class: 'vc-bar' }, h('i', { css: { width: `${Math.min(100, Math.round((v.done / (v.total || v.size || 1)) * 100))}%` } })),
              h('small', null, `${mb(v.done)} of ${mb(v.total || v.size)}`),
              h('button', { type: 'button', class: 'btn ghost', onclick: () => set({ cancel: true }) }, 'Cancel'))
            : h('div', { class: 'row' },
              v.model === 'error' && h('small', { class: 'vc-err' }, v.error || 'The download stopped.'),
              h('button', { type: 'button', class: 'btn primary', onclick: () => set({ download: true }) }, icon('down'), v.model === 'error' ? 'Try again' : `Download (${mb(v.size)})`)));
        const status = !v.on ? (ready ? 'Off' : 'Get the speech model first')
          : v.status === 'error' ? (v.problem || 'Listening stopped. Turn it off and on again.')
          : v.listening || STATUS[v.status] ? STATUS[v.status] || 'Listening now'
          : !v.mic ? 'Allow the microphone to start'
          : v.problem || 'Starts again when you open Onyx';
        const micBlocked = v.on && !v.mic;
        const main = h('div', { class: 'card' },
          field(`Listen for “${phrase}”`, h('span', { class: `vc-status${v.on && (v.listening || v.status === 'heard') ? ' on' : ''}` }, h('i'), status),
            toggle(!!v.on && v.mic !== false, (on) => set({ on }), !ready)),
          micBlocked && h('div', { class: 'restricted-guide' },
            h('b', null, 'The microphone is off for Onyx'),
            h('p', null, v.micAsk === 'denied'
              ? 'Android was told no before, so it won\'t ask again. In App info, open Permissions → Microphone and pick "Allow only while using the app".'
              : 'Turn the switch on again and allow the microphone when Android asks.'),
            h('button', { class: 'btn', onclick: () => onyx.launcher?.open('appinfo') }, 'App info')),
          field('Wake phrase', 'What you say first. Two or three words that don\'t come up in talk work best.',
            h('input', { type: 'text', value: phrase, maxLength: 40, spellcheck: false, 'aria-label': 'Wake phrase', class: 'vc-phrase',
              onchange: (e) => set({ phrase: e.target.value.trim() || 'hey claude' }) })),
          field('Talk with Claude', S.ai?.ready
            ? 'Claude, with your key, answers what you say: questions, your day, the news. It adds a task only when you ask. Off: only tasks, read by Onyx. Only your words are sent, never sound.'
            : 'With a Claude key (Keys & accounts on your PC), Claude answers what you say and adds a task only when you ask. Without one, Hey Claude only adds tasks.',
          toggle(v.claude !== false, (claude) => set({ claude }))),
          field('Speak answers', 'Claude\'s answer is read out loud, then Onyx listens a few seconds for your reply, no wake phrase needed. Off: the answer shows in the notification only.',
            toggle(v.talk !== false, (talk) => set({ talk }))),
          field('Chimes', 'One when it hears the phrase, one when the task is added (a low one if it couldn\'t be).', toggle(v.chime !== false, (chime) => set({ chime }))));
        const last = v.last && h('div', { class: 'card vc-last' },
          h('h4', null, 'Last heard'),
          h('p', { class: 'vc-said' }, `“${v.last.said || ''}”`),
          h('p', { class: `vc-made ${v.last.state || ''}` },
            v.last.state === 'answered' ? `Claude: ${v.last.reply || ''}`
              : v.last.state === 'offline' ? 'Your PC was out of reach'
              : v.last.state === 'added' ? `Added: ${v.last.title}${v.last.date ? ` · ${v.last.date === ymd(new Date()) ? 'today' : v.last.date === ymd(addDays(new Date(), 1)) ? 'tomorrow' : fmtDay(fromYmd(v.last.date))}` : ''}${v.last.time ? ` ${fmtTime(at(v.last.date || ymd(new Date()), v.last.time))}` : ''}`
              : v.last.state === 'waiting' ? 'Saved on the phone: it goes to your PC when it\'s in reach'
              : `Not added: ${v.last.error || 'something went wrong'}`),
          v.waiting > 0 && h('small', null, `${v.waiting} said aloud ${v.waiting === 1 ? 'waits' : 'wait'} for your PC.`));
        const tips = h('div', { class: 'card vc-tips' },
          h('h4', null, 'How to say it'),
          h('ul', null,
            h('li', null, h('b', null, `“${phrase}, what's on tomorrow?”`), h('small', null, 'Claude looks at your calendar and tells you.')),
            h('li', null, h('b', null, `“${phrase}, how long do I boil an egg?”`), h('small', null, 'Ask anything, like any voice assistant. It searches the web for the news, weather and scores.')),
            h('li', null, h('b', null, `“${phrase}, remind me to call the dentist tomorrow at three.”`), h('small', null, 'Ask for a task and it goes into your inbox, with the day and time.')),
            h('li', null, h('b', null, `“${phrase}” … chime … talk.`), h('small', null, 'After it answers, just reply: it listens a few seconds more. Say "cancel" to stop.'))),
          h('small', null, 'Tasks land in your inbox, from Hey Claude. Undo is on the notification.'));
        const privacy = h('div', { class: 'privacy-card' },
          h('div', { class: 'pc-main' }, h('div', { class: 'pc-text' },
            h('div', { class: 'pc-badge' }, icon('shield'), 'Heard on this phone'),
            h('b', { class: 'pc-title' }, 'Only the task leaves the phone'),
            h('ul', { class: 'pc-points' }, [
              ['Listening is offline', 'The phone listens for the phrase with its own speech model. No sound is sent, kept or recorded.'],
              ['Only the words after it are sent', `To your PC${v.claude !== false ? ', and to Claude with your key, to answer them' : ', which makes the task'}. Claude forgets the conversation after a few quiet minutes.`],
              ['You can always see it', 'While it listens, Android shows the microphone dot and Onyx\'s notification, with Turn off. It uses some battery.'],
            ].map(([t, d]) => h('li', null, icon('check'), h('span', null, h('b', null, t), h('small', null, d))))))));
        box.replaceChildren(...[model, main, last, tips, privacy,
          ready && h('button', { type: 'button', class: 'btn ghost danger vc-remove', onclick: () => set({ remove: true }) }, `Take the speech model off this phone (${mb(v.size)})`)].filter(Boolean));
      };
      onyx.voice.state().then(draw).catch(() => draw(null)); // the page isn't on screen yet: no look() check here
      // Back from Android's App info (the microphone allowed there): show what changed.
      const back = () => { if (!box.isConnected) document.removeEventListener('visibilitychange', back); else if (!document.hidden) look(); };
      document.addEventListener('visibilitychange', back);
      return [
        h('h3', null, 'Hey Claude'),
        h('p', { class: 'lead' }, 'Say “Hey Claude” and a task, and it goes into your Onyx inbox, hands-free: “Hey Claude, call the dentist tomorrow at three.”'),
        box,
      ];
    },

    // Onyx on the phone's own screens (the Android app only): the lock screen and the home screen (Onyx Home),
    // picked at the top. Each has its own switch, its own numbered steps (each showing whether it is done), and
    // its own editor (screenEditor): what shows and in what order, the clock, the date, the background, and its
    // own shortcuts. The alarms, which ring wherever Onyx is, come last, on their own.
    launcher() {
      const box = h('div', { class: 'ls' }, h('div', { class: 'card' }, h('p', null, 'Checking…')));
      const button = (what, label, primary = true) => h('button', { class: primary ? 'btn primary' : 'btn', onclick: () => onyx.launcher.open(what) }, label);
      /** One step: its number (a tick once done), what it does, and its button, or Done. */
      const step = (n, done, title, hint, action, { optional = false, extra = null } = {}) => h('div', { class: `ls-step${done ? ' done' : ''}` },
        h('span', { class: 'ls-num', 'aria-hidden': 'true' }, done ? '✓' : String(n)),
        h('div', { class: 'ls-txt' },
          h('b', null, title, optional && h('span', { class: 'badge' }, 'Optional')),
          h('small', null, hint), extra),
        done ? h('span', { class: 'badge ok' }, 'Done') : action);
      const greyedOut = () => h('details', { class: 'restricted-guide' },
        h('summary', null, 'The switch is greyed out?'),
        h('p', null, 'Android locks it for apps installed from a download. To unlock it:'),
        h('ol', null,
          h('li', null, 'Tap App info below (Settings → Apps → Onyx Calendar).'),
          h('li', null, 'Tap ⋮ at the top right, then Allow restricted settings, and confirm with your PIN or fingerprint.'),
          h('li', null, 'If that option is missing, tap the greyed-out switch once first, then look again.'),
          h('li', null, 'Come back here and tap Allow: the switch turns on now.')),
        button('appinfo', 'App info', false));
      /** A screen's card: its switch, then (on) how far along it is and its steps. */
      const screenCard = (title, hint, on, set, ready, left, steps) => h('div', { class: 'card ls-card' },
        field(title, hint, toggle(on, set)),
        on && h('p', { class: `ls-status${left ? '' : ' ok'}` }, left ? `${left} ${left === 1 ? 'step' : 'steps'} left` : ready),
        ...(on ? steps : []));
      // Each screen on or off by itself; together they are where Onyx shows (LauncherData's show).
      const showOf = (lock, home) => (lock && home ? 'both' : lock ? 'lock' : home ? 'home' : 'off');
      const editors = {}; // drawn once per visit, kept through each redraw of the steps

      const draw = (info) => {
        const lock = info.show === 'lock' || info.show === 'both';
        const home = info.show === 'home' || info.show === 'both';
        lsScreen.now ||= home && !lock ? 'home' : 'lock';
        const screen = lsScreen.now;
        const set = (show) => onyx.launcher.set(show).then(draw).catch((err) => fail(err));
        const cards = [
          h('div', { class: 'ls-tabs', role: 'tablist', 'aria-label': 'Which screen' },
            [['lock', 'Lock screen', lock], ['home', 'Home screen', home]].map(([v, name, on]) => h('button', {
              type: 'button', role: 'tab', class: `ls-opt ls-tab${v === screen ? ' on' : ''}`, 'aria-selected': String(v === screen),
              onclick: () => { if (v !== screen) { lsScreen.now = v; lockDraft.editing = null; draw(info); } },
            }, h('b', null, name), h('small', null, on ? 'Onyx is on it' : 'Off')))),
        ];
        if (screen === 'lock') {
          const left = [info.notifications, info.overlay].filter((x) => !x).length;
          const steps = [
            step(1, info.notifications, 'Allow notifications',
              'What is on now, its progress bar and a countdown to the next thing, on the lock screen.',
              button('notifications', 'Allow')),
            step(2, info.overlay, 'Allow Onyx over the lock screen',
              'Brings the full Onyx panel up each time the screen turns on. Android calls this "Display over other apps": switch Onyx Calendar on, then come back.',
              button('overlay', 'Allow'), { extra: !info.overlay && greyedOut() }),
          ];
          if ('notiflist' in info) {
            steps.push(step(3, info.notiflist, 'Show my music and notifications under it',
              'Android hides its own lock screen behind the panel, so Onyx shows what is playing (Spotify and the like, with its controls) and your other apps\' notifications under it: tap one to unlock and open it, hold a notification to clear it. They show in full, unless your phone is set to hide sensitive content on the lock screen. Needs Notification access.',
              button('notiflist', 'Allow', false), { optional: true, extra: info.overlay && info.notiflist === false && greyedOut() }));
          }
          cards.push(screenCard('Onyx on your lock screen', 'Comes up each time you turn the screen on: your progress bars, the time until your next task, and the Pi\'s calls as they ring.',
            lock, (v) => set(showOf(v, home)), 'Onyx is on your lock screen. Turn the screen off and on to see it.', left, steps));
        } else {
          cards.push(screenCard('Onyx on your home screen', 'Onyx Home takes the place of your home screen: a plain one with Onyx on it, your apps (swipe up), a dock, widgets and search.',
            home, (v) => set(showOf(lock, v)), 'Onyx Home is your home screen. Hold an empty spot on it for its options.', info.isHome ? 0 : 1, [
              step(1, info.isHome, 'Make Onyx Home your home app',
                'Android asks which home app to use: pick Onyx Calendar.',
                h('div', { class: 'row' }, button('launcher', 'Preview', false), button('home', 'Make it my home app'))),
            ]));
          // Onyx Home is still the phone's home app though Onyx is off there: say so, and how to go back.
          if (!home && info.isHome) {
            cards.push(h('div', { class: 'card ls-card' },
              h('h4', null, 'Onyx Home is still your home app'),
              h('p', null, 'It shows the look below, without Onyx on it. To stop that, pick your phone\'s own home app.'),
              button('home', 'Change home app')));
          }
        }
        cards.push(editors[screen] ??= screenEditor(screen));
        cards.push(h('div', { class: 'card' },
          h('h4', null, 'Alarms'),
          h('p', null, 'These ring wherever Onyx shows.'),
          field('Full-screen pop-ups', 'Off: nothing covers your screen as things start. The bars at the top show it. Alarms (entries set to Alarm, Hyperfocus\'s stop, wake-up and bedtime) always fill the screen, over the lock screen.',
            toggle(info.cover === true, (v) => onyx.launcher.setCover(v).then((i) => { cover.on = !!i?.cover; draw(i); }).catch((err) => fail(err)))),
          field('Alarm for everything as it starts', 'On top of each entry\'s own Escalation: every timed entry and task rings the full-screen alarm as it starts. Off, only entries set to Alarm ring your phone.',
            toggle(info.alarm === true, (v) => onyx.launcher.setAlarm(v).then(draw).catch((err) => fail(err)))),
          field('Full-screen alarms', 'An alarm (and a call from the Pi) wakes the phone and fills the screen. Without it, it still rings and shakes, as a notification.',
            info.fullScreen ? h('span', { class: 'badge ok' }, 'On') : button('fullscreen', 'Allow', false))));
        box.replaceChildren(...cards);
      };
      const load = () => onyx.launcher.info().then(draw).catch(() => box.replaceChildren(h('div', { class: 'card' }, h('p', null, 'Update the Onyx app to use this.'))));
      load();
      // Back from Android's settings: show what changed.
      const back = () => { if (!box.isConnected) document.removeEventListener('visibilitychange', back); else if (!document.hidden) load(); };
      document.addEventListener('visibilitychange', back);
      return [
        h('h3', null, 'Home & lock screen'),
        h('p', { class: 'lead' }, 'Onyx on the screens you see most. Each has its own switch, its own steps, and its own look.'),
        box,
      ];
    },
    general() {
      const s = S.settings;
      const writable = S.calendars.filter((c) => c.kind === 'calendar' && c.writable);
      return [
        h('h3', null, 'General'),
        h('p', { class: 'lead' }, 'How the calendar looks and behaves.'),
        h('div', { class: 'card' },
          field('New blocks go to', 'The calendar picked first when you drag out a block.',
            h('select', { onchange: (e) => saveSettings({ defaultCalendar: e.target.value }) },
              writable.map((c) => h('option', { value: c.id, selected: c.id === s.defaultCalendar }, c.account === 'local' ? c.name : `${c.name}  ·  ${c.accountLabel}`)))),
          onyx.checkUpdate && field('Updates', `You have Onyx ${onyx.isPhone ? 'for Android' : S.version}. New versions are checked for automatically, and a popup offers them.`,
            h('button', { class: 'btn', onclick: () => checkForUpdate(true) }, icon('update'), 'Check now')),
          field('Now / Next bar', 'A strip under the top bar: what you are doing now, what is next, and how much time is left before it. It chimes 5 minutes before and as it starts (the bell on the bar mutes it).',
            toggle(s.nextBar !== false, (v) => saveSettings({ nextBar: v }).then(tickNext))),
          field('Popups', 'A popup over everything, ringing, when the Pi phones you about something, and another as it starts. Snooze brings it back in 5 minutes.',
            toggle(s.popups !== false, (v) => saveSettings({ popups: v }))),
          dayAlarmsField(s),
          onyx.eyesTest && eyeBreaksField(s),
          field('Quotes in the top bar', 'A line from a leader, builder, athlete or philosopher on action and effort, new each time you look. Click it for another.',
            toggle(s.quotes !== false, (v) => saveSettings({ quotes: v }, true).then(() => showQuote(true)))),
          field('Tick-off sound', 'What you hear when you tick off a task or a block. Tap one to hear it.', (() => {
            const seg = h('div', { class: 'segmented' }, DONE_SOUNDS.map(([v, label]) => h('button', { type: 'button', 'data-v': v, onclick: () => {
              for (const b of seg.children) b.classList.toggle('on', b.dataset.v === v);
              doneSound(v);
              saveSettings({ doneSound: v }, true);
            } }, label)));
            for (const b of seg.children) b.classList.toggle('on', b.dataset.v === (s.doneSound || 'soft'));
            return seg;
          })()),
          field('24-hour time', null, toggle(!s.hour12, (v) => saveSettings({ hour12: !v }))),
          field('Week starts on', null,
            h('select', { onchange: (e) => saveSettings({ weekStart: Number(e.target.value) }) },
              [['Sunday', 0], ['Monday', 1], ['Saturday', 6]].map(([n, v]) => h('option', { value: v, selected: v === s.weekStart }, n)))),
          !onyx.isPhone && field('Keep running when closed', 'Closing the window hides it in the system tray, so the MCP server and your phone stay connected. Quit from the tray icon.', toggle(s.closeToTray, (v) => saveSettings({ closeToTray: v }))),
          !onyx.isPhone && field('Start with Windows', 'Starts hidden in the tray when you sign in.', toggle(s.launchAtLogin, (v) => saveSettings({ launchAtLogin: v })))),
      ];
    },

    // Desktop: the QR code the Android app scans to connect.
    phone() {
      const box = h('div', { class: 'card pair' }, h('p', null, 'Loading…'));
      onyx.pairing().then((p) => {
        const tailscale = p.addresses.map((a) => a.replace(/:\d+$/, '')).find(isTailscale);
        if (!p.running || !p.lan) {
          box.replaceChildren(h('h4', null, 'Turn on the server first'),
            h('p', null, 'The phone connects through the MCP server. In the MCP server tab, switch the server on and turn on "Reachable from your network".'),
            h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => openSettings('mcp') }, 'Open MCP server settings')));
          return;
        }
        box.replaceChildren(
          h('div', { class: 'pair-grid' },
            h('img', { class: 'qr', src: p.qr, alt: 'Pairing QR code' }),
            h('div', null,
              h('h4', null, 'Connect your phone'),
              h('ol', null,
                h('li', null, 'Install Onyx Calendar for Android: the .apk on the GitHub release page.'),
                h('li', null, 'Point the phone\'s camera at this code and open the link, then tap Open in Onyx. (Or tap Scan QR code in the Onyx app.)'),
                h('li', null, 'It connects by itself.')),
              h('p', null, 'To type it in instead, use an address below and the token.'))),
          h('pre', { class: 'code' }, `Addresses: ${p.addresses.join('   ')}\nToken:     ${p.token}`),
          h('div', { class: 'row' }, copyBtn(p.link, 'Copy pairing link'), copyBtn(p.token, 'Copy token')),
          field('Away from home', tailscale
            ? `On: phones reach this PC from any network through Tailscale (${tailscale}).`
            : 'Off: phones reach this PC only on the same wifi. Set up Tailscale below to use them anywhere.',
          h('span', { class: `badge ${tailscale ? 'ok' : ''}` }, tailscale ? 'On' : 'Off')));
        if (!tailscale) box.after(tailscaleSteps('pc'));
      }).catch((err) => box.replaceChildren(h('p', null, err.message)));
      return [
        h('h3', null, 'Phone'),
        h('p', { class: 'lead' }, 'The Android app shows this calendar, your tasks and tags, and can add and change entries. It talks to Onyx on this PC, so this PC needs to be on: on the same wifi, or from anywhere with Tailscale.'),
        box,
      ];
    },

    // Desktop: other PCs running Onyx, kept in step with this one.
    desktops() {
      const box = h('div', null, h('div', { class: 'card' }, h('p', null, 'Loading…')));
      const run = async (fn, done) => {
        try {
          const next = await fn();
          if (next?.settings) applyState(next); else openSettings('desktops');
          if (done) toast(done);
        } catch (err) {
          fail(err);
        }
      };
      const ago = (t) => {
        const s = Math.max(0, Math.round((Date.now() - t) / 1000));
        return s < 60 ? 'just now' : s < 3600 ? `${Math.round(s / 60)} min ago` : s < 86400 ? `${Math.round(s / 3600)} h ago` : new Date(t).toLocaleDateString();
      };
      const short = (a) => a.replace(/:4747$/, '');
      onyx.desktops().then((d) => {
        const m = S.mcp;
        const off = !m.running || !m.lan;
        const c = d.cloud || { on: false, state: 'off', accounts: [] };
        const others = d.desktops.filter((x) => !x.self);
        const address = h('input', { type: 'text', placeholder: 'Its address, e.g. 192.168.1.20', spellcheck: false });
        const code = h('input', { type: 'text', class: 'code-input', placeholder: 'ABCD-2345', spellcheck: false, autocomplete: 'off', maxlength: 9 });
        const join = () => run(() => onyx.joinDesktop(address.value, code.value), 'Linked. Everything is now shared with the other desktop.');
        code.addEventListener('keydown', (e) => { if (e.key === 'Enter') join(); });

        // Sync through Google Drive: the way that works from anywhere.
        const pick = c.accounts.length > 1 && h('select', { class: 'cloud-account' }, c.accounts.map((a) => h('option', { value: a, selected: a === c.account }, a)));
        const chosen = () => (pick ? pick.value : c.accounts[0]);
        const syncCode = h('input', { type: 'text', class: 'code-input cloud-code-input', placeholder: 'ABCD-EFGH-JKLM-NPQR', spellcheck: false, autocomplete: 'off', maxlength: 19 });
        const sendCode = () => run(() => onyx.cloudCode(syncCode.value), 'Joined. This PC now has everything from your other PCs.');
        syncCode.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendCode(); });
        const shown = h('div', { class: 'cloud-code', hidden: true });
        const showCode = async (btn) => {
          const text = await onyx.cloudShowCode();
          shown.replaceChildren(h('div', { class: 'link-code' }, text), h('div', { class: 'row' }, copyBtn(text, 'Copy code')),
            h('p', { class: 'hint' }, 'On each other PC: open Settings → Desktops, turn on "Sync through Google Drive" with the same Google account, and enter this code. Keep it private: it unlocks your synced sign-ins.'));
          shown.hidden = false;
          btn.remove();
        };
        const badge = { ok: ['ok', 'On'], working: ['', 'Syncing…'], 'needs-permission': ['bad', 'Needs your OK'], 'needs-code': ['bad', 'Needs the code'], 'no-account': ['bad', 'No account'], error: ['bad', 'Not syncing'], off: ['', 'Off'] }[c.state] || ['', ''];
        const cloudCard = h('div', { class: 'card cloud-card' },
          h('h4', null, 'Sync through Google Drive', h('span', { class: `badge ${badge[0]}` }, badge[1])),
          !c.on && [
            h('p', null, 'Keeps every PC the same from any network: no Tailscale, and your PCs don\'t need to be on at the same time. Onyx keeps one locked file in a hidden folder of your Google Drive that only Onyx can open.'),
            c.accounts.length
              ? h('div', { class: 'row' }, pick, h('button', { class: 'btn primary', onclick: () => run(() => onyx.cloudOn(chosen()), 'Drive sync is on') }, 'Turn on'))
              : [h('p', { class: 'hint' }, 'Sign in to a Google account first.'), h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => openSettings('calendars') }, 'Open Calendars'))],
            h('p', { class: 'hint' }, 'Use the same Google account, and the same Google credentials file, on every PC.')],
          c.on && c.state === 'needs-permission' && [
            h('p', null, 'Google needs your OK for Onyx to keep its sync file in your Drive. Your browser opens; sign in as ', h('b', null, c.account), ' and allow it.'),
            h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: () => run(() => onyx.cloudAllow(), 'Drive sync is on') }, 'Allow in Google'),
              h('button', { class: 'btn', onclick: () => run(() => onyx.cloudOff()) }, 'Cancel'))],
          c.on && c.state === 'needs-code' && [
            h('p', null, c.error),
            h('div', { class: 'row' }, syncCode, h('button', { class: 'btn primary', onclick: sendCode }, 'Join')),
            h('p', { class: 'hint' }, 'This PC then takes what your other PCs have. Where both have the same setting, theirs wins.'),
            h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => run(() => onyx.cloudOff()) }, 'Cancel'))],
          c.on && (c.state === 'error' || c.state === 'no-account') && [
            h('p', null, c.error),
            h('div', { class: 'row' },
              c.state === 'no-account' && h('button', { class: 'btn', onclick: () => openSettings('calendars') }, 'Open Calendars'),
              h('button', { class: 'btn', onclick: () => run(() => onyx.syncDesktops(), 'Synced') }, icon('update'), 'Try again'),
              h('button', { class: 'btn danger', onclick: () => run(() => onyx.cloudOff()) }, 'Turn off'))],
          c.on && (c.state === 'ok' || c.state === 'working') && [
            h('p', null, `Through ${c.account}. `, c.last ? `Last synced ${ago(c.last)}.` : 'Syncing for the first time…'),
            shown,
            h('div', { class: 'row' },
              h('button', { class: 'btn', onclick: () => run(() => onyx.syncDesktops(), 'Synced') }, icon('update'), 'Sync now'),
              c.hasCode && h('button', { class: 'btn', onclick: (e) => showCode(e.currentTarget).catch(fail) }, 'Show sync code'),
              h('button', { class: 'btn danger', onclick: () => {
                if (confirm('Turn off Drive sync on this PC? It keeps what it has now, but stops sharing changes through Drive.')) run(() => onyx.cloudOff(), 'Drive sync is off');
              } }, 'Turn off'))]);

        // With Drive sync on, the phone can carry on while the PCs are off, and Onyx works in a browser too.
        const away = c.on && c.state === 'ok' && h('div', { class: 'card away-card' },
          h('h4', null, 'Your phone, with your PCs off'),
          h('p', null, 'A paired phone sets this up by itself, so it keeps working while every PC is off: the next time it reaches this PC, Onyx asks you here to allow it. Or, on the phone, open Settings → Connection → Work without the PC, and type the sync code (Show sync code, above).'),
          WEB_APP && [
            h('h4', null, 'Onyx on the web'),
            h('p', null, 'Your calendar in any browser, with no PC on. Copy the setup link, open it in that browser, and type the sync code there.'),
            h('div', { class: 'row' },
              h('button', { class: 'btn', onclick: async (e) => {
                const btn = e.currentTarget;
                try {
                  const blob = await onyx.cloudHandoff();
                  await onyx.copy(`${WEB_APP}#setup=${blob}`);
                  btn.textContent = 'Setup link copied';
                  toast('Setup link copied. Open it in the browser you want, then type the sync code.');
                } catch (err) { fail(err); }
              } }, 'Copy setup link'),
              h('button', { class: 'btn ghost', onclick: () => onyx.open(WEB_APP) }, 'Open Onyx on the web')),
            h('p', { class: 'hint' }, 'The link is locked: it does nothing without the code. Use it only in a browser that is yours.')]);

        const listCard = others.length > 0 && h('div', { class: 'card' },
          h('h4', null, 'Your desktops', h('span', { class: 'badge ok' }, `${others.length + 1} PCs`)),
          d.desktops.map((x) => h('div', { class: 'acct desk' },
            h('span', { class: `badge ${x.self ? '' : x.online ? 'ok' : 'bad'}` }, x.self ? 'This PC' : x.online ? 'Online' : 'Offline'),
            h('span', { class: 'who' }, x.name,
              h('small', null, x.self
                ? (c.on && c.state === 'ok' ? 'Syncing through Google Drive' : x.addresses.length ? x.addresses.map(short).join('  ·  ') : 'Not reachable: the server is off')
                : [x.seen ? `${x.online ? 'Synced' : 'Last synced'} ${ago(x.seen)}` : 'Not synced yet', x.drive ? 'through Drive' : '', x.error].filter(Boolean).join(' · '))),
            !x.self && !x.online && h('button', { class: 'btn', title: 'Take it off the list (a desktop that still syncs comes back when it next does)', onclick: () => run(() => onyx.forgetDesktop(x.id)) }, 'Remove'))),
          h('p', { class: 'hint' }, 'Changes reach the others within seconds while they are on, and as soon as they come back otherwise. Your phone uses whichever desktop is on.'),
          d.linked && h('div', { class: 'row' },
            !c.on && h('button', { class: 'btn', onclick: () => run(() => onyx.syncDesktops(), 'Synced') }, icon('update'), 'Sync now'),
            h('button', { class: 'btn danger', onclick: () => {
              if (confirm('Unlink this desktop from the network link? It keeps what it has now. Drive sync, if on, carries on.')) run(() => onyx.leaveDesktops(), 'Unlinked');
            } }, 'Unlink over the network')));

        // The older way: straight from PC to PC, on the same wifi or over Tailscale.
        const lanCards = [
          off && h('div', { class: 'card' },
            h('h4', null, 'Turn on the server first'),
            h('p', null, 'Over the network, desktops reach each other through the MCP server, like the phone does. In the MCP server tab, switch the server on and turn on "Reachable from your network".'),
            h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => openSettings('mcp') }, 'Open MCP server settings'))),
          h('div', { class: 'card' },
            h('h4', null, 'Link another desktop'),
            d.invite
              ? [h('p', null, 'On the other PC, install Onyx and open Settings → Desktops. Under "Join a linked desktop", enter this PC\'s address and the code. The code works once, for 10 minutes.'),
                h('div', { class: 'link-code' }, d.invite.code),
                h('pre', { class: 'code' }, `This PC's address:  ${d.invite.addresses.map(short).join('   or   ') || '(turn on the server first)'}`),
                h('div', { class: 'row' }, copyBtn(d.invite.code, 'Copy code'), h('button', { class: 'btn', onclick: () => run(() => onyx.cancelInvite()) }, 'Cancel'))]
              : [h('p', null, 'Shows a one-time code to type into Onyx on the other PC. Both PCs must be on the same wifi, or both on Tailscale.'),
                h('div', { class: 'row' }, h('button', { class: 'btn primary', disabled: off, onclick: () => run(() => onyx.inviteDesktop()) }, 'Show a link code'))]),
          !d.linked && h('div', { class: 'card' },
            h('h4', null, 'Join a linked desktop'),
            h('p', null, 'Use this on the new PC, with the address and code shown on the PC that is already set up. This PC gets everything from that one. Where both have the same setting, the other PC\'s wins.'),
            h('div', { class: 'row' }, address, code, h('button', { class: 'btn primary', disabled: off, onclick: join }, 'Join')),
            h('p', { class: 'hint' }, 'A phone paired with only this PC needs pairing again afterwards (from either PC).')),
        ].filter(Boolean);
        box.replaceChildren(...[
          cloudCard,
          away,
          listCard,
          d.linked || d.invite
            ? lanCards
            : h('details', { class: 'lan-more' }, h('summary', null, 'Or link over your network (same wifi or Tailscale)'), ...lanCards),
        ].flat().filter(Boolean));
        if (d.invite) setTimeout(() => { if (settingsTab === 'desktops' && !$('#modal').hidden) openSettings('desktops'); }, Math.max(1000, d.invite.expires - Date.now() + 500));
      }).catch((err) => box.replaceChildren(h('div', { class: 'card' }, h('p', null, err.message))));
      return [
        h('h3', null, 'Desktops'),
        h('p', { class: 'lead' }, 'Run Onyx on more than one PC and keep them the same: tags, notes, goals, repeats, memos, pins, settings and sign-ins. Google and Outlook events come from Google and Microsoft, so they always match.'),
        box,
      ];
    },

    // Desktop: Notion and Google Drive, for pinning documents to the globe.
    connections() {
      const n = S.notion || {};
      const key = h('input', { type: 'text', placeholder: 'Internal integration secret (starts with ntn_ or secret_)', spellcheck: false, autocomplete: 'off' });
      const google = S.accounts.filter((a) => a.provider === 'google');
      return [
        h('h3', null, 'Notion, Drive & AI'),
        aiCard(),
        h('p', { class: 'lead' }, 'Pin Notion pages and Google Drive files to the globe, then tag them into clusters next to your calendar and notes. Onyx only reads their titles and links.'),
        h('div', { class: 'card' },
          h('h4', null, 'Notion', n.connected && h('span', { class: 'badge ok' }, n.workspace ? `Connected · ${n.workspace}` : 'Connected')),
          n.connected
            ? [h('p', null, `Using the integration "${n.name || 'Notion'}". Only pages shared with it can be found: in Notion, open a page, then ••• → Connections → add it. Sharing a top-level page shares everything inside it.`),
              h('div', { class: 'row' }, h('button', { class: 'btn danger', onclick: () => act(() => onyx.disconnectNotion(), 'Notion disconnected') }, 'Disconnect'))]
            : [h('ol', null,
              h('li', null, 'Open notion.so/my-integrations and choose New integration. Type: Internal. Pick your workspace.'),
              h('li', null, 'Under Capabilities, "Read content" is enough. Save, then copy the Internal Integration Secret.'),
              h('li', null, 'Paste it below and press Connect.'),
              h('li', null, 'In Notion, open the pages you want, then ••• → Connections → add your integration.')),
            h('div', { class: 'row' }, key,
              h('button', { class: 'btn', onclick: () => onyx.open('https://www.notion.so/my-integrations') }, 'Open Notion'),
              h('button', { class: 'btn primary', onclick: () => act(() => onyx.connectNotion(key.value), 'Notion connected') }, 'Connect'))]),
        h('div', { class: 'card' },
          h('h4', null, 'Google Drive', google.length > 0 && h('span', { class: 'badge' }, google.map((a) => a.label).join(', '))),
          h('p', null, google.length
            ? 'Drive uses your Google sign-in. If you connected Google before Drive was added, sign in once more so Onyx may read file names, and make sure the Google Drive API is enabled in your Google Cloud project (APIs & Services → Library).'
            : 'Connect a Google account first (Calendars tab). Drive uses the same sign-in.'),
          google.length > 0 && h('div', { class: 'row' },
            h('button', { class: 'btn', onclick: () => act(() => onyx.connectGoogle(), 'Google signed in again') }, 'Sign in with Google again'),
            h('button', { class: 'btn', onclick: () => onyx.open('https://console.cloud.google.com/apis/library/drive.googleapis.com') }, 'Enable the Drive API'))),
      ];
    },

    // Phone: keys and links typed or picked here are saved in Onyx on the PC, so both use them.
    keys() {
      const n = S.notion || {};
      const notionKey = h('input', { type: 'text', placeholder: 'Notion integration secret (ntn_…)', spellcheck: false, autocomplete: 'off' });
      const msId = h('input', { type: 'text', placeholder: 'Application (client) ID', value: S.microsoft.clientId, spellcheck: false });
      const feedName = h('input', { type: 'text', placeholder: 'Name, e.g. Work Outlook' });
      const feedUrl = h('input', { type: 'url', placeholder: 'https://… or webcal://… (.ics link)', spellcheck: false });
      const file = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async (e) => {
        const f = e.target.files?.[0];
        if (f) act(async () => onyx.setGoogleCredentials(await f.text()), 'Google credentials saved on your PC');
      } });
      return [
        h('h3', null, 'Keys & accounts'),
        aiCard(),
        h('p', { class: 'lead' }, 'Anything you enter here is saved in Onyx on your PC, so the PC and this phone both use it, and keys entered on the PC show up here. Signing in to Google or Microsoft happens on the PC, in its browser.'),
        h('div', { class: 'card' },
          h('h4', null, 'Notion', n.connected && h('span', { class: 'badge ok' }, n.workspace ? `Connected · ${n.workspace}` : 'Connected')),
          n.connected
            ? h('div', { class: 'row' }, h('button', { class: 'btn danger', onclick: () => act(() => onyx.disconnectNotion(), 'Notion disconnected') }, 'Disconnect'))
            : [h('p', null, 'Paste the secret of your Notion integration (notion.so/my-integrations), then share pages with it in Notion: ••• → Connections.'),
              h('div', { class: 'row' }, notionKey, h('button', { class: 'btn primary', onclick: () => act(() => onyx.connectNotion(notionKey.value), 'Notion connected') }, 'Connect'))]),
        h('div', { class: 'card' },
          h('h4', null, 'Google', S.google.ready && h('span', { class: 'badge ok' }, 'Credentials saved')),
          h('p', null, 'Pick the Google credentials file (client_secret_….json) from this phone. Then finish on the PC: Settings → Calendars → Sign in with Google.'),
          h('div', { class: 'row' }, file, h('button', { class: 'btn', onclick: () => file.click() }, S.google.ready ? 'Replace credentials file' : 'Choose credentials file')),
          S.accounts.filter((a) => a.provider === 'google').map((a) => h('div', { class: 'acct' }, h('span', { class: 'badge' }, 'Google'), h('span', { class: 'who' }, a.label)))),
        h('div', { class: 'card' },
          h('h4', null, 'Outlook'),
          h('p', null, 'The app registration ID. Then on the PC: Settings → Calendars → Sign in with Microsoft.'),
          h('div', { class: 'row' }, msId, h('button', { class: 'btn', onclick: () => act(() => onyx.setMicrosoftClient(msId.value), 'Saved on your PC') }, 'Save'))),
        h('div', { class: 'card' },
          h('h4', null, 'Calendar link (read-only)'),
          h('p', null, 'Any calendar published as an .ics link. No sign-in needed.'),
          h('div', { class: 'row' }, feedName, feedUrl,
            h('button', { class: 'btn', onclick: () => act(() => onyx.addFeed({ name: feedName.value, url: feedUrl.value }), 'Calendar added') }, 'Add'))),
        sheetCard(true),
      ];
    },

    // Phone: which PC it is connected to.
    connection() {
      const c = onyx.connection();
      if (onyx.isWeb) {
        return [
          h('h3', null, 'Connection'),
          h('p', { class: 'lead' }, 'Onyx on the web keeps its copy in your own Google Drive, the same as your other devices (PCs, phones, other browsers): what you change here reaches them, and theirs reaches here.'),
          standaloneCard(),
        ];
      }
      const pcOff = c?.online === false;
      return [
        h('h3', null, 'Connection'),
        h('p', { class: 'lead' }, 'This phone shows the calendar from Onyx on your PC. Accounts are added and removed on the PC.'),
        h('div', { class: 'card' },
          field('Status', pcOff ? (c?.standalone ? 'Not reachable right now: this phone is working on its own.' : 'Not reachable right now: showing the last sync.') : `Connected through ${c?.last || c?.addresses?.[0] || '…'}`,
            h('span', { class: `badge ${pcOff ? (c?.standalone ? '' : 'bad') : 'ok'}` }, pcOff ? (c?.standalone ? 'On its own' : 'Offline') : 'Online')),
          field('PC addresses', (c?.addresses || []).join('  ·  '), null),
          field('Away from home', c?.anywhere?.length
            ? `Works from any network through Tailscale (${c.anywhere[0].replace(/:\d+$/, '')}). Keep Tailscale on, on both this phone and the PC.`
            : 'Off: this phone reaches the PC only on the same wifi. Set up Tailscale below to use Onyx anywhere.',
          h('span', { class: `badge ${c?.anywhere?.length ? 'ok' : ''}` }, c?.anywhere?.length ? 'On' : 'Off')),
          h('div', { class: 'row' },
            onyx.canScan && h('button', { class: 'btn', onclick: (e) => scanToPair(e.currentTarget) }, icon('qr'), 'Scan a new code'),
            h('button', { class: 'btn danger', onclick: () => {
              if (confirm('Disconnect this phone from your PC?')) { onyx.unpair(); location.reload(); }
            } }, 'Disconnect'))),
        standaloneCard(),
        !c?.anywhere?.length && !c?.standalone && tailscaleSteps('phone'),
        // Linked desktops share one calendar and one token: whichever is on answers this phone.
        S.desktops?.desktops?.length > 1 && h('div', { class: 'card' },
          h('h4', null, 'Your desktops'),
          h('p', null, 'These PCs keep the same calendar. The phone uses whichever one is on.'),
          S.desktops.desktops.map((x) => {
            const here = (c?.last && x.addresses.includes(c.last));
            return h('div', { class: 'acct desk' },
              h('span', { class: `badge ${here ? 'ok' : x.online ? 'ok' : ''}` }, here ? 'In use' : x.online ? 'Online' : 'Off'),
              h('span', { class: 'who' }, x.name, h('small', null, x.addresses.map((a) => a.replace(/:4747$/, '')).join('  ·  '))));
          }),
          h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => act(() => onyx.syncDesktops(), 'Synced') }, icon('update'), 'Sync them now'))),
        S.accounts.length > 0 && h('div', { class: 'card' }, h('h4', null, 'Accounts on the PC'),
          S.accounts.map((a) => h('div', { class: 'acct' }, h('span', { class: 'badge' }, PROVIDER[a.provider]), h('span', { class: 'who' }, a.label)))),
      ];
    },
  };

  // ------------------------------------------------------------ settings: the way around them
  // On the phone, Settings opens on a home page: a search box, then every section in a few groups, each a
  // row with its icon and how it is set now (Connected, On your lock screen, 3 shortcuts…). A row opens its
  // page, with a back button to the list. On the PC the same groups and search sit in the sidebar. A search
  // finds single settings too, by name and by the words people use for them; picking one opens its page
  // there and points it out.

  /** Each section: its name, icon and colour, the settings on it (found by search) and other words for them. */
  const SECTIONS = {
    connection: { name: 'Connection', icon: 'globe', c: '#4aa8ff', items: ['Status', 'Work without the PC', 'PC addresses', 'Away from home', 'Scan a new code', 'Your desktops', 'Accounts on the PC'], words: 'pc wifi tailscale pair qr sync online offline standalone on its own drive pc off web' },
    keys: { name: 'Keys & accounts', icon: 'shield', c: '#8b7cff', items: ['AI for Breakdown', 'Notion', 'Google', 'Outlook', 'Calendar link (read-only)', 'Excel sheet (live)'], words: 'claude api key credentials microsoft ics feed sign in excel spreadsheet google sheets onedrive xlsx csv rows' },
    pi: { name: 'Calls & alerts', icon: 'bell', c: '#ff6b6b', items: ['Alarm on my phone', 'Push notification (free)', 'Phone call (Twilio)', 'Raspberry Pi (advanced)', 'Show Pi phone reminders', 'Quiet hours'], words: 'ntfy twilio escalation reminders call ring' },
    // The lock screen editor was its own page before: its name (and "Where should Onyx show?") still finds this one.
    launcher: { name: 'Home & lock screen', icon: 'lock', c: '#3fd0c9', items: ['Onyx on your lock screen', 'Onyx on your home screen', 'Make Onyx Home your home app', 'What shows, and in what order', 'Clock size', 'Clock and shortcuts on', 'Shortcuts as', 'Date under the clock', 'Background', 'Shortcuts', 'Full-screen pop-ups', 'Alarm for everything as it starts', 'Full-screen alarms'],
      words: 'onyx home launcher overlay notifications music spotify alarms lock screen editor home screen editor where should onyx show set up layout look wallpaper dark link app file audio macro widgets tiles bento pills grid icon emoji picture image photo upload' },
    // The blocker was its own page before 1.126: it is part of this one now, and still found by its name and words.
    doomscroll: { name: 'Doomscroll saver', icon: 'target', c: '#ff9f4a',
      items: ['Doomscroll saver', 'Show it after', 'Accessibility access', 'See the card', 'Apps it watches', 'Daily limits', 'Add your own', 'Blocker', 'On this PC', 'On this phone', 'Websites on this PC', 'Make your first list', 'Websites', 'Quick add', 'Apps on the phone', 'Apps on the PC', "When it's on", 'Also during Hyperfocus'],
      words: 'social media instagram tiktok youtube minutes apps choose pick add games which apps daily limit limits time limit maximum max screen time your own website websites site sites app '
        + 'block blocker blocked block list web apps focus distraction distractions schedule scheduled lock out keep closed timer until switch off proxy work hours wind down' },
    voice: { name: 'Hey Claude', icon: 'mic', c: '#e08a5f', items: ['Listen for “Hey Claude”', 'Speech model', 'Wake phrase', 'Talk with Claude', 'Speak answers', 'Chimes', 'How to say it'], words: 'voice speak talk say dictate microphone mic wake word phrase assistant hands free add a task by voice claude listening siri chat conversation ask questions answer out loud' },
    general: { name: 'General', icon: 'sliders', c: '#b9b9c2', items: ['New blocks go to', 'Updates', 'Now / Next bar', 'Popups', 'Tick-off sound', '24-hour time', 'Week starts on', 'Keep running when closed', 'Start with Windows'], words: 'default calendar chime clock tray' },
    changelog: { name: 'Changelog', icon: 'note', c: '#5fd38d', items: [], words: 'versions changes new what\'s new' },
    calendars: { name: 'Calendars', icon: 'calendar', c: '#4aa8ff', items: ['Connected', 'Google Calendar and Tasks', 'Outlook (Microsoft account)', 'Calendar link (read-only)', 'Excel sheet (live)', 'On this PC'], words: 'sign in accounts ics feed local excel spreadsheet google sheets onedrive xlsx csv rows' },
    connections: { name: 'Notion, Drive & AI', icon: 'link', c: '#8b7cff', items: ['Notion', 'Google Drive', 'AI for Breakdown'], words: 'claude api key' },
    phone: { name: 'Phone', icon: 'device', c: '#3fd0c9', items: ['Connect your phone', 'Away from home'], words: 'android pair qr tailscale' },
    desktops: { name: 'Desktops', icon: 'monitor', c: '#f5b83d', items: ['Sync through Google Drive', 'Your desktops', 'Link another desktop', 'Join a linked desktop'], words: 'pc sync' },
    mcp: { name: 'MCP server', icon: 'graph', c: '#ff7eb6', items: ['Server', 'Reachable from your network', 'Port', 'Address', 'Hermes config'], words: 'claude pi json' },
  };
  const SET_HOME = 'home'; // the phone's list of sections
  /** The groups of sections, in order, for this device. */
  const settingsGroups = () => (onyx.isPhone
    ? [['Sync & accounts', ['connection', 'keys']], ['This phone', [...(onyx.launcher ? ['launcher'] : []), ...(onyx.voice ? ['voice'] : [])]], ['Focus', ['doomscroll']], ['Alerts', ['pi']], ['App', ['general', 'changelog']]]
    : [['Calendar', ['calendars', 'general']], ['Focus', ['doomscroll']], ['Connected', ['connections', 'phone', 'desktops']], ['Alerts', ['pi']], ['Advanced', ['mcp']], ['About', ['changelog']]])
    .filter(([, ids]) => ids.length);

  let settingsTab = MOBILE ? SET_HOME : 'calendars';
  let settingsQuery = '';
  const settingsSums = {}; // how each section is set, for the phone's list; filled in as the phone answers
  const lockDraft = { editing: null, redraw: null, images: {} }; // a screen editor's shortcut being made, and pictures picked for it (see screenEditor)
  const lsScreen = { now: '' }; // Home & lock screen: the screen picked at the top ('lock' or 'home'), kept through redraws
  // Blocker: the list opened, the one being switched on (asked for how long), the app picker open and its search, the apps found.
  const blockerUi = { open: null, asking: null, pick: null, q: '', pcApps: null, phoneApps: null };

  /** The line under a section's name on the phone's list: how it is set now, or what it is for. */
  function sectionSummary(id) {
    const c = onyx.connection?.();
    const method = S.settings.calls?.method || S.calls?.method || 'alarm';
    switch (id) {
      case 'connection': return onyx.isWeb ? 'Synced through Google Drive'
        : c?.online === false ? (c?.standalone ? 'PC off · working on its own' : 'Offline · showing the last sync')
        : `Connected${c?.last ? ` · ${c.last.replace(/:\d+$/, '')}` : ''}`;
      case 'keys': return [S.ai?.ready && 'AI key saved', S.accounts.length ? `${S.accounts.length} ${S.accounts.length === 1 ? 'account' : 'accounts'}` : 'No accounts yet'].filter(Boolean).join(' · ');
      case 'pi': return { alarm: 'Alarm on this phone', ntfy: 'Push notifications', twilio: 'Phone calls', pi: 'Raspberry Pi calls' }[method] || 'How Onyx reaches you';
      case 'general': return `${S.settings.hour12 ? '12' : '24'}-hour time · week starts ${['Sunday', 'Monday', '', '', '', '', 'Saturday'][S.settings.weekStart] || 'Sunday'}`;
      case 'changelog': return window.OnyxChangelog?.[0] ? `Newest: ${window.OnyxChangelog[0].version}` : 'What came with each version';
      default: return settingsSums[id] || { launcher: 'Onyx on your lock and home screens', doomscroll: onyx.launcher ? 'Nudges, daily limits and the blocker' : 'Block apps and sites', voice: 'Talk with Claude, hands free' }[id] || '';
    }
  }
  /** Asks the phone how its own sections are set, and writes it into the list. */
  function fillPhoneSummaries(list) {
    const put = (id, text) => {
      settingsSums[id] = text;
      const el = list.querySelector(`[data-sum="${id}"]`);
      if (el) el.textContent = text;
    };
    // The doomscroll saver's line: the card and its limits (the phone's), then the blocker's list on now.
    const doom = { saver: '', blocker: '' };
    const putDoom = () => { const t = [doom.saver, doom.blocker].filter(Boolean).join(' · '); if (t) put('doomscroll', t); };
    onyx.launcher?.info?.().then((i) => {
      put('launcher', { lock: 'Lock screen on · home screen off', home: 'Home screen on · lock screen off', both: 'Lock and home screens on', off: 'Off: just the app' }[i?.show] || 'Onyx on your lock and home screens');
      if (i && 'doomscroll' in i) {
        // Limits work with the card off, so they show either way.
        const lims = Object.keys(i.doomLimits || {}).length;
        const limText = lims ? `${lims} daily ${lims === 1 ? 'limit' : 'limits'}` : '';
        doom.saver = i.doomscroll ? [`On · after ${i.doomMinutes} ${i.doomMinutes === 1 ? 'minute' : 'minutes'}`, limText].filter(Boolean).join(' · ')
          : limText ? `Card off · ${limText}` : 'Card off';
        putDoom();
      }
    }).catch(() => {});
    // The blocker: the list on now (and until when); with none on, said only when there is no card to speak of.
    onyx.blocker?.lists().then((r) => {
      const B = window.OnyxBlockRules;
      if (!B) return;
      const all = B.cleanLists(r?.lists || []);
      const on = all.map((l) => [l, B.stateOf(l, Date.now())]).filter(([, st]) => st.on);
      const until = (st) => (st.until ? ` until ${B.when(st.until, Date.now(), S.settings.hour12 !== false)}` : '');
      doom.blocker = on.length ? `${on[0][0].name} on${until(on[0][1])}${on.length > 1 ? ` · ${on.length - 1} more` : ''}`
        : onyx.launcher ? '' : all.length ? `${all.length} block ${all.length === 1 ? 'list' : 'lists'} · none on now` : 'Block apps and sites';
      putDoom();
    }).catch(() => {});
    onyx.voice?.state().then((v) => {
      if (!v?.available) return;
      const phrase = String(v.phrase || 'hey claude').replace(/\b\w/g, (c) => c.toUpperCase());
      put('voice', !v.on ? (v.model === 'ready' ? 'Off' : 'Talk with Claude, hands free') : v.listening ? `Listening for “${phrase}”` : 'On · starts when you open Onyx');
    }).catch(() => {});
  }

  /** Sections and single settings matching what is typed: [{ id, item? }], best first. */
  function searchSettings(q, ids) {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const all = (text) => words.every((w) => text.toLowerCase().includes(w));
    const found = [];
    for (const id of ids) {
      const s = SECTIONS[id];
      if (all(`${s.name} ${s.words}`)) found.push({ id, score: s.name.toLowerCase().startsWith(words[0]) ? 0 : 2 });
      for (const item of s.items) {
        if (item === s.name) continue;
        if (all(item)) found.push({ id, item, score: item.toLowerCase().startsWith(words[0]) ? 1 : 3 });
        else if (all(`${item} ${s.name} ${s.words}`) && words.some((w) => item.toLowerCase().includes(w))) found.push({ id, item, score: 4 });
      }
    }
    return found.sort((a, b) => a.score - b.score).slice(0, 24);
  }

  /** Points out a setting on the page just opened: scrolled to and lit up for a moment. */
  function pointOut(pane, item, tries = 8) {
    const want = item.toLowerCase();
    const el = [...pane.querySelectorAll('.field .txt b, h4, .method b, .ls-step b')].find((x) => x.textContent.trim().toLowerCase().startsWith(want));
    if (!el) { if (tries > 0) setTimeout(() => pointOut(pane, item, tries - 1), 200); return; } // some pages fill in a moment later
    const box = el.closest('.field, .card, .method, .ls-step') || el;
    box.scrollIntoView({ block: 'center', behavior: 'smooth' });
    box.classList.remove('set-flash');
    void box.offsetWidth; // starts the light-up afresh
    box.classList.add('set-flash');
    setTimeout(() => box.classList.remove('set-flash'), 1800);
  }

  function openSettings(tab = settingsTab, { find } = {}) {
    if (tab === 'lockeditor') tab = 'launcher'; // the lock screen editor is part of Home & lock screen now
    if (tab === 'blocker') { tab = 'doomscroll'; find = find || 'Blocker'; } // and the blocker part of the doomscroll saver
    const groups = settingsGroups();
    const ids = groups.flatMap(([, list]) => list);
    if (tab !== SET_HOME && !ids.includes(tab)) tab = MOBILE ? SET_HOME : ids[0];
    if (tab === SET_HOME && !MOBILE) tab = ids[0];
    const modal = $('#modal');
    const before = $('.sheet.settings', modal);
    const same = before?.dataset.tab === tab; // drawn again (a sync), not moved to another page
    const back = before && !same && tab === SET_HOME;
    const typing = same && document.activeElement?.classList.contains('set-search') ? document.activeElement.selectionStart : null;
    const scroll = same ? ($('.pane, .set-home', modal)?.scrollTop || 0) : 0;
    settingsTab = tab;
    closePopover();
    closeDrawers();

    const go = (id, item) => {
      if (MOBILE) settingsQuery = '';
      openSettings(id, { find: item });
    };
    // The search box and what it finds. Typing redraws only the list under it, so the box keeps its place.
    const search = h('input', { type: 'search', class: 'set-search', placeholder: 'Search settings', value: settingsQuery, spellcheck: false, autocomplete: 'off', 'aria-label': 'Search settings',
      oninput: (e) => { settingsQuery = e.target.value; drawList(); },
      onkeydown: (e) => { if (e.key === 'Enter') { const first = searchSettings(settingsQuery, ids)[0]; if (first) go(first.id, first.item); } } });
    const list = h('div', { class: 'set-groups' });
    const row = (id, on) => h('button', { type: 'button', class: `set-row${on ? ' on' : ''}`, css: { '--c': SECTIONS[id].c }, onclick: () => go(id) },
      h('span', { class: 'set-ic' }, icon(SECTIONS[id].icon)),
      h('span', { class: 'set-txt' }, h('b', null, SECTIONS[id].name), MOBILE && h('small', { 'data-sum': id }, sectionSummary(id))),
      MOBILE && h('span', { class: 'set-chev' }, icon('right')));
    function drawList() {
      const q = settingsQuery.trim();
      if (q) {
        const found = searchSettings(q, ids);
        list.replaceChildren(found.length
          ? h('section', { class: 'set-group' }, h('h5', null, 'Results'), h('div', { class: 'set-list' }, found.map((f) => h('button', { type: 'button', class: 'set-row', css: { '--c': SECTIONS[f.id].c }, onclick: () => go(f.id, f.item) },
            h('span', { class: 'set-ic' }, icon(SECTIONS[f.id].icon)),
            h('span', { class: 'set-txt' }, h('b', null, f.item || SECTIONS[f.id].name), f.item && h('small', null, SECTIONS[f.id].name)),
            MOBILE && h('span', { class: 'set-chev' }, icon('right'))))))
          : h('p', { class: 'set-none' }, `Nothing called "${q}". Try another word.`));
        return;
      }
      list.replaceChildren(...groups.map(([name, members]) => h('section', { class: 'set-group' },
        h('h5', null, name),
        h('div', { class: 'set-list' }, members.map((id) => row(id, !MOBILE && id === tab))))));
    }
    drawList();

    let sheet, pane;
    if (MOBILE && tab === SET_HOME) {
      sheet = h('div', { class: `sheet settings set-at-home${back ? ' set-back' : ''}`, 'data-tab': tab },
        h('div', { class: 'set-home' },
          h('header', { class: 'set-head' }, h('h2', null, 'Settings'), h('button', { class: 'icon-btn', 'aria-label': 'Close settings', onclick: closeSettings }, icon('x'))),
          signInCard(),
          h('label', { class: 'set-find' }, icon('search'), search),
          list,
          h('p', { class: 'set-ver' }, `Onyx Calendar${onyx.isPhone ? ' for Android' : ` ${S.version}`}`)));
      fillPhoneSummaries(list);
    } else if (MOBILE) {
      pane = h('div', { class: 'pane' }, PANES[tab]());
      sheet = h('div', { class: `sheet settings set-page${same ? '' : ' set-in'}`, 'data-tab': tab },
        h('header', { class: 'set-bar' },
          h('button', { type: 'button', class: 'set-backbtn', onclick: () => openSettings(SET_HOME) }, icon('left'), 'Settings'),
          h('b', null, SECTIONS[tab].name),
          h('button', { class: 'icon-btn', 'aria-label': 'Close settings', onclick: closeSettings }, icon('x'))),
        pane);
    } else {
      pane = h('div', { class: 'pane' }, h('button', { class: 'icon-btn close', onclick: closeSettings }, icon('x')), signInCard(), PANES[tab]());
      sheet = h('div', { class: 'sheet settings', 'data-tab': tab },
        h('nav', null, h('h2', null, 'Settings'), h('label', { class: 'set-find' }, icon('search'), search), list,
          h('div', { class: 'ver' }, `Onyx Calendar ${S.version}`)),
        pane);
    }
    modal.replaceChildren(sheet);
    modal.hidden = false;
    const scroller = pane || $('.set-home', sheet);
    scroller.scrollTop = scroll;
    if (typing != null) { search.focus(); search.setSelectionRange(typing, typing); }
    if (find && pane) requestAnimationFrame(() => pointOut(pane, find));
  }
  function closeSettings(keepSound) {
    $('#modal').hidden = true;
    $('#modal').replaceChildren();
    // Next time it opens on the list again, with nothing half-typed or half-made left over.
    if (MOBILE) settingsTab = SET_HOME;
    settingsQuery = '';
    lockDraft.editing = null;
    if (keepSound !== true && !focus.s) stopNoise(); // the Hyperfocus sheet's sound preview
  }
  $('#modal').addEventListener('mousedown', (e) => { if (e.target === $('#modal')) closeSettings(); });

  // ------------------------------------------------------------ magic add
  // Describe what needs doing; the length, the place and the best time of day of each task are
  // estimated (by Claude when there is a key, else from the words), and the tasks are laid into
  // the day's free time with the travel between places counted. Planned in main (magic.js).

  function openMagic(preset = {}) {
    if (graph.on) closeGraph();
    closePopover();
    closeDrawers();
    // From the phone's + button: one sheet for adding anything. What is typed goes in either way, and the two
    // buttons at the foot say how: Choose a time (the block's own editor, the time yours to set) or Find time
    // (Magic add, which fits it into the free time). Tasks waiting from other apps can be ticked here too.
    const adding = !!preset.add;
    const m = { start: '08:00', end: '21:00', ...(S.settings.magic || {}) };
    const dayName = (d) => (d === ymd(new Date()) ? 'today' : d === ymd(addDays(new Date(), 1)) ? 'tomorrow' : fmtDay(fromYmd(d)));
    const mins = (n) => (n >= 60 ? `${Math.floor(n / 60)} h${n % 60 ? ` ${n % 60} min` : ''}` : `${n} min`);
    const writable = S.calendars.filter((c) => c.kind === 'calendar' && c.writable);
    let view = null; // { date, tasks, travel, result }
    let working = false;
    let timer = 0;

    // Tasks to plan in along with what is typed, picked from three lists in tabs: the backburner, what other
    // apps sent, and tasks with no date. A tick stays ticked whatever tab is showing, and everything ticked, in
    // any of the three, is planned together. Nothing is ticked to start with, except a task opened here on purpose (preset.pick).
    const picked = new Set(preset.pick || []);
    const open = (t) => !t.done && !t.mirror;
    const PICK_TABS = [
      { key: 'burner', label: 'Backburner', empty: 'Nothing on the backburner.', list: () => tasks.filter((t) => open(t) && t.backburner && !t.date) },
      { key: 'apps', label: 'From apps', short: 'Apps', empty: 'Nothing sent from your other apps.', list: () => inboxTasks().filter(open) },
      { key: 'nodate', label: 'No date', empty: 'Every task has a day.', list: () => {
        const sent = new Set(inboxIds);
        return tasks.filter((t) => open(t) && !t.date && !t.backburner && !sent.has(t.id));
      } },
    ];
    let pickTab = preset.tab || (inboxTasks().length ? 'apps' : PICK_TABS[0].list().length ? 'burner' : 'nodate');
    const pickBox = h('section', { class: 'magic-pick' });
    const ROWS_SHOWN = 5; // a tab's first few; the rest one tap away (no scrolling box inside the page)
    const pickOpen = new Set(); // tabs showing all their tasks
    const pickMeta = (t, key) => [
      key === 'apps' ? sourceName(t) : null,
      t.listName && (key !== 'apps' || t.listName !== sourceName(t)) ? t.listName : null,
      t.minutes ? mins(t.minutes) : null,
    ].filter(Boolean).join(' · ');
    function pickRow(t, key) {
      const late = t.date && t.date < ymd(new Date());
      return h('label', { class: `mg-row${picked.has(t.id) ? ' on' : ''}` },
        h('input', { type: 'checkbox', class: 'mg-check', checked: picked.has(t.id), onchange: (e) => { if (e.target.checked) picked.add(t.id); else picked.delete(t.id); paintPick(); } }),
        h('span', { class: 'mg-main' },
          h('span', { class: 'mg-title' }, t.label || t.title),
          h('span', { class: 'mg-meta' }, pickMeta(t, key) || null,
            t.date ? h('span', { class: `mg-due${late ? ' late' : ''}` }, `${late ? 'Was due' : 'Due'} ${dayName(t.date)}`) : null)),
        key === 'apps' && h('button', { type: 'button', class: 'mg-dismiss', title: 'Not now: leave it out of Adaptive Add', 'aria-label': `Leave "${t.label || t.title}" out`, onclick: async (e) => {
          e.preventDefault();
          picked.delete(t.id);
          try { await onyx.dismissInbox(t.id); } catch (err) { fail(err); return; }
          inboxIds = inboxIds.filter((id) => id !== t.id);
          paintInboxBadge();
          paintPick();
        } }, icon('x')));
    }
    function paintPick() {
      const lists = Object.fromEntries(PICK_TABS.map((s) => [s.key, s.list()]));
      const total = PICK_TABS.reduce((n, s) => n + lists[s.key].length, 0);
      pickBox.hidden = !total;
      if (!total) { pickBox.replaceChildren(); return; }
      const known = new Set(Object.values(lists).flat().map((t) => t.id));
      for (const id of [...picked]) if (!known.has(id)) picked.delete(id); // done or gone meanwhile
      const tab = PICK_TABS.find((s) => s.key === pickTab) || PICK_TABS[0];
      const n = picked.size;
      const rows = lists[tab.key];
      const all = pickOpen.has(tab.key) || rows.length <= ROWS_SHOWN + 1;
      pickBox.replaceChildren(
        h('div', { class: 'mg-seg', role: 'tablist', 'aria-label': 'Tasks to plan in' }, PICK_TABS.map((s) => {
          const ticked = lists[s.key].filter((t) => picked.has(t.id)).length;
          return h('button', {
            type: 'button', role: 'tab', class: s.key === tab.key ? 'on' : '', 'aria-selected': String(s.key === tab.key),
            onclick: () => { pickTab = s.key; paintPick(); },
          }, h('span', { class: 'mg-seg-t' }, MOBILE && s.short ? s.short : s.label), h('span', { class: `mg-num${ticked ? ' ticked' : ''}` }, ticked ? `${ticked}/${lists[s.key].length}` : String(lists[s.key].length)));
        })),
        rows.length
          ? h('div', { class: 'mg-list', role: 'tabpanel' }, (all ? rows : rows.slice(0, ROWS_SHOWN)).map((t) => pickRow(t, tab.key)),
            rows.length > ROWS_SHOWN + 1 && h('button', { type: 'button', class: 'mg-more', onclick: () => { if (all) pickOpen.delete(tab.key); else pickOpen.add(tab.key); paintPick(); } },
              all ? 'Show fewer' : `Show ${rows.length - ROWS_SHOWN} more`))
          : h('p', { class: 'mg-empty' }, tab.empty),
        n ? h('div', { class: 'mg-foot' },
          h('span', null, h('b', null, `${n} ticked`)),
          h('button', { type: 'button', class: 'mg-link', onclick: () => { picked.clear(); paintPick(); } }, 'Untick all')) : '');
      paintGo();
    }
    const text = h('textarea', { class: 'magic-text', rows: 2, spellcheck: true, value: preset.text || '', 'aria-label': adding ? 'What do you need to do?' : 'Tasks to plan',
      placeholder: adding ? 'What do you need to do?\nOne per line to add a few at once'
        : PICK_TABS.some((s) => s.list().length) ? `Type tasks, one per line${MOBILE ? '' : ', paste a screenshot'}, or tick some below`
        : `Pick up the prescription\nGroceries\nStudy Arabic for an hour and a half\nCall the bank by 4pm${MOBILE ? '' : '\n…or paste a screenshot of instructions (Ctrl+V)'}` });
    const grow = () => { text.style.height = 'auto'; text.style.height = `${Math.min(260, Math.max(52, text.scrollHeight))}px`; };
    text.addEventListener('input', () => { grow(); paintGo(); });
    // Pictures and links to read, under the typing box: a picture or a lone link pasted into it is read too.
    const src = sourceBox(() => paintGo());
    src.box = text;
    setTimeout(grow, 0);
    const date = h('input', { type: 'date', value: preset.date || ymd(new Date()) });
    const start = h('input', { type: 'time', value: m.start, step: 900 });
    const end = h('input', { type: 'time', value: m.end, step: 900 });
    // What happens to tasks other apps send through the MCP tool magic_add. Kept as soon as it is changed.
    const incoming = h('select', { onchange: () => onyx.magicRemember?.(opts()).then((s) => { if (s?.settings) S.settings = s.settings; }).catch((err) => toast(err.message, 'error')) },
      [['review', 'Wait here for me to review'], ['auto', 'Place them right away (with undo)']]
        .map(([v, n]) => h('option', { value: v, selected: v === (m.incoming === 'auto' ? 'auto' : 'review') }, n)));
    const calendarPick = h('select', null, writable.map((c) => h('option', { value: c.id }, c.account === 'local' || !c.accountLabel ? c.name : `${c.name}  ·  ${c.accountLabel}`)));
    calendarPick.value = writable.some((c) => c.id === S.settings.defaultCalendar) ? S.settings.defaultCalendar : writable[0]?.id;
    const todayBtn = h('button', { type: 'button', onclick: () => { date.value = ymd(new Date()); paintDay(); } }, 'Today');
    const tomorrowBtn = h('button', { type: 'button', onclick: () => { date.value = ymd(addDays(new Date(), 1)); paintDay(); } }, 'Tomorrow');
    date.classList.add('mg-date');
    date.addEventListener('change', () => paintDay());
    const dayChips = h('div', { class: 'mg-seg mg-days', role: 'group', 'aria-label': 'Day' }, todayBtn, tomorrowBtn, date);
    function paintDay() {
      const t = ymd(new Date()), tm = ymd(addDays(new Date(), 1));
      todayBtn.classList.toggle('on', date.value === t);
      tomorrowBtn.classList.toggle('on', date.value === tm);
      date.classList.toggle('on', date.value !== t && date.value !== tm);
    }
    paintDay();
    const goCount = h('span', { class: 'mg-num' });
    const go = h('button', { class: 'btn primary mg-go', onclick: () => run() }, icon('fit'),
      h('span', { class: 'mg-go-t' }, adding ? 'Find time' : 'Plan my day'), goCount);
    // Adding (the + button): first, what is being added, as three big choices; then only what that needs, each part
    // under its name, in one column that scrolls; and one button at the foot to add it.
    // - Block: the block's own editor, in the sheet (openEditor's into): When and Calendar, and the rest of what it
    //   has (colour, repeat, tasks, links, notes, tags, breakdown, pomodoro, travel, reminders) under More options.
    // - Find time: Magic add: what is typed, pictures and links to read, the day and hours, the tasks waiting.
    // - Time chunk: the chunk window (openChunkEditor's into): its category, name, day and hours, and Repeat.
    const WAYS = [
      { key: 'time', ico: 'clock', name: 'Block', sub: 'You pick the time', hint: 'A block on your calendar, on the day and at the time you choose.' },
      { key: 'find', ico: 'fit', name: 'Find time', sub: 'Onyx fits it in', hint: 'Type one or more things to do. Onyx finds free time for them in your day.' },
      { key: 'chunk', ico: 'tag', name: 'Time chunk', sub: 'Time for a category', hint: 'Time set aside for one category, like #work. Blocks and tasks with its tag go inside it.' },
    ];
    const isWay = (k) => WAYS.some((w) => w.key === k);
    let wayNow = preset.way || (picked.size ? 'find' : (() => { try { const k = localStorage.getItem('onyx.addWay'); return isWay(k) ? k : 'time'; } catch { return 'time'; } })());
    const firstLine = () => text.value.split('\n').map((l) => l.trim()).find(Boolean) || '';
    const lines = () => text.value.split('\n').filter((l) => l.trim()).length;
    const editorBody = h('div', { class: 'mg-editor' }), editorFoot = h('div', { class: 'mg-editor-foot' });
    const moreBody = h('div', { class: 'mg-editor mg-more-body' });
    const moreBox = h('details', { class: 'mg-more-opts' },
      h('summary', null, h('span', { class: 'mg-more-t' }, h('b', null, 'More options'), h('small', null, 'Colour, repeat, tasks, notes, tags, travel, reminders'))),
      moreBody);
    let editor = null;
    /** The block's editor, made once (what is set in it is kept while the ways change), on the day picked. */
    function ensureEditor() {
      if (editor || !adding) return;
      const now = new Date(), d = fromYmd(date.value || ymd(now));
      const begin = new Date(d.getFullYear(), d.getMonth(), d.getDate(), date.value === ymd(now) ? Math.min(23, now.getHours() + 1) : 9, 0);
      editor = openEditor({ start: begin, end: new Date(begin.getTime() + 3600000), allDay: false, into: { body: editorBody, more: moreBody, foot: editorFoot, close: () => closeSettings() } }, null);
      editor.setTitle(firstLine());
    }
    const chunkBody = h('div', { class: 'mg-editor mg-chunk' }), chunkFoot = h('div', { class: 'mg-editor-foot' });
    let chunker = null;
    /** The time chunk's window, made once, on the day picked: the next two hours (from 9 on another day). */
    function ensureChunk() {
      if (chunker || !adding) return;
      const now = new Date(), d = fromYmd(date.value || ymd(now));
      const begin = new Date(d.getFullYear(), d.getMonth(), d.getDate(), date.value === ymd(now) ? Math.min(22, now.getHours() + 1) : 9, 0);
      const cat = tagFilter.size === 1 ? [...tagFilter][0] : '';
      chunker = openChunkEditor({ ...OnyxChunks.fromDrag(begin, new Date(begin.getTime() + 2 * 3600000)), tag: cat ? (tagInfo(cat)?.name || cat) : '', title: firstLine() },
        null, null, { body: chunkBody, foot: chunkFoot, close: () => closeSettings() });
    }
    const wayTab = (w) => h('button', { type: 'button', role: 'tab', class: `mg-kind${wayNow === w.key ? ' on' : ''}`, 'aria-selected': String(wayNow === w.key),
      onclick: () => setWay(w.key) }, icon(w.ico), h('b', null, w.name), h('small', null, w.sub));
    const wayTabs = h('div', { class: 'mg-kinds', role: 'tablist', 'aria-label': 'What are you adding?' });
    const wayHint = h('p', { class: 'mg-kind-hint' });
    const paintTabs = () => {
      wayTabs.replaceChildren(...WAYS.map(wayTab));
      wayHint.textContent = WAYS.find((w) => w.key === wayNow).hint;
    };
    // What is typed, under its name: a block's name, or the things to fit in.
    const whatLabel = h('span', { class: 'mg-label' }, 'What');
    const whatField = adding ? h('div', { class: 'mg-field' }, whatLabel, text) : null;
    // The day and the hours to look in, for Find time: in the column, under When.
    const whenField = adding ? h('div', { class: 'mg-field mg-find-when' }, h('span', { class: 'mg-label' }, 'When'), dayChips) : null;
    // Several lines on a block: the first is this block; Find time plans them all.
    const timeNote = h('p', { class: 'mg-time-note' });
    const paintTimeNote = () => {
      const n = lines();
      timeNote.hidden = n < 2;
      timeNote.replaceChildren(`Only the first line becomes this block. `,
        h('button', { type: 'button', class: 'mg-link', onclick: () => setWay('find') }, `Find time for all ${n}`));
    };
    function setWay(key) {
      if (wayNow === key) return;
      // The day carries over from one way to the next.
      const from = { time: editorBody, chunk: chunkBody }[wayNow];
      const d = from ? from.querySelector('input[type=date]')?.value : date.value;
      wayNow = key;
      try { localStorage.setItem('onyx.addWay', key); } catch { /* this visit only */ }
      if (d) { date.value = d; paintDay(); }
      const to = { time: editorBody, chunk: chunkBody }[key]?.querySelector('input[type=date]');
      if (to && d && to.value !== d) { to.value = d; to.dispatchEvent(new Event('input')); to.dispatchEvent(new Event('change')); }
      if (key === 'chunk') chunker?.suggestName(firstLine());
      paintTabs();
      show('compose');
    }
    /** The button says how much it plans: the ticked tasks and the lines typed. */
    function paintGo() {
      const typed = text ? text.value.split('\n').filter((l) => l.trim()).length : 0;
      const count = picked.size + typed + (src ? src.count() : 0);
      goCount.textContent = String(count);
      goCount.hidden = !count;
      if (!adding) return;
      go.disabled = !count;
      editor?.setTitle(firstLine());
      paintTimeNote();
    }
    const out = h('div', { class: 'magic-out' });
    const claude = S.ai?.ready;

    // Only the hours: travel and lunch are left to the person to put in the calendar themselves.
    const opts = () => ({ start: start.value || '08:00', end: end.value || '21:00', incoming: incoming.value });

    // The plan as a day: what is already in it, dimmed, and the new blocks over it. A block is dragged to
    // move it and by its foot to change its length (5-minute steps); a tap picks it, and its details and
    // controls show under the day. What is moved stays where it is put: nothing is laid out again behind it.
    let chosen = null; // the block picked in the day: its index in view.result.blocks
    const toMin = (hm) => { const [hh, mm] = String(hm || '0:0').split(':').map(Number); return (hh || 0) * 60 + (mm || 0); };
    const span = (b) => `${fmtTime(new Date(b.start))} – ${fmtTime(new Date(b.end))}`;

    /** What is already in the day (timed, from calendars that are shown); kept with the plan. */
    async function dayEntries(d) {
      try {
        const s = fromYmd(d);
        const { events } = await onyx.events(s.toISOString(), addDays(s, 1).toISOString());
        return events.filter((e) => e.kind !== 'goal' && visible(e.calendarId));
      } catch { return []; }
    }

    function paint() {
      if (!view) { out.replaceChildren(); paintFoot(); return; }
      const { result } = view;
      const kids = [];
      if (result.warning) kids.push(h('p', { class: 'magic-warn' }, result.warning));
      kids.push(h('p', { class: 'magic-source' }, icon('clock'),
        result.source === 'claude' ? `Estimated by Claude for ${dayName(view.date)}`
          : result.source === 'edited' ? `Laid out again for ${dayName(view.date)}`
            : view.result.blocks.some((b) => b.from) ? `Steps from the page, lengths from their words, for ${dayName(view.date)}`
              : `Lengths from your words and what you did before, for ${dayName(view.date)}`));
      if (result.blocks.length) kids.push(dayPreview());
      if (result.unplaced.length) {
        kids.push(h('div', { class: 'magic-left' },
          h('h4', null, `Did not fit ${dayName(view.date)}`),
          result.unplaced.map((u, k) => h('div', { class: 'magic-row slim' },
            h('div', { class: 'mr-main' }, h('div', { class: 'mr-title' }, u.title), h('div', { class: 'mr-why' }, `${mins(u.minutes)} · ${u.reason}`)),
            h('div', { class: 'mr-ctl' }, h('button', { class: 'icon-btn', title: 'Leave this one out', onclick: () => {
              view.result = { ...view.result, unplaced: view.result.unplaced.filter((_, j) => j !== k) };
              paint();
            } }, icon('x'))))),
          h('div', { class: 'magic-actions' },
            h('button', { class: 'btn', onclick: later }, 'Plan these for the next day'),
            h('button', { class: 'btn ghost', onclick: addAsTasks }, 'Add them as tasks'))));
      }
      out.replaceChildren(...kids);
      paintFoot();
    }

    function dayPreview() {
      const blocks = view.result.blocks;
      const day0 = fromYmd(view.date).getTime();
      const minOf = (iso) => (new Date(iso).getTime() - day0) / 60000;
      const at = (m) => new Date(day0 + m * 60000);
      const refs = new Set(blocks.map((b) => b.ref).filter(Boolean)); // a task being planned shows once: as its new block
      const entries = (view.busy || []).filter((e) => !refs.has(e.id));
      const timed = entries.filter((e) => !e.allDay && e.end && minOf(e.end) > 0 && minOf(e.start) < 24 * 60);
      const allDay = entries.filter((e) => e.allDay);
      // The day from the planning hours, widened to whatever is in it, in whole hours.
      const spans = [...blocks, ...timed].map((x) => [Math.max(0, minOf(x.start)), Math.min(24 * 60, minOf(x.end))]);
      const from = Math.floor(Math.min(toMin(start.value || '08:00'), ...spans.map((s) => s[0])) / 60) * 60;
      const to = Math.min(24 * 60, Math.ceil(Math.max(toMin(end.value || '21:00'), ...spans.map((s) => s[1])) / 60) * 60);
      const PX = MOBILE ? 1.1 : 1.25;
      const y = (m) => (m - from) * PX;
      const grid = h('div', { class: 'md-grid', css: { height: `${(to - from) * PX}px` } });
      for (let m = from; m <= to; m += 60) {
        grid.append(h('div', { class: 'md-hour', css: { top: `${y(m)}px` } }, h('span', null, m < 24 * 60 ? fmtTime(at(m)).replace(':00', '') : '')));
      }
      if (view.date === ymd(new Date())) {
        const now = minOf(new Date().toISOString());
        if (now > from && now < to) grid.append(h('div', { class: 'md-now', css: { top: `${y(now)}px` } }));
      }
      for (const e of timed) {
        const s = Math.max(from, minOf(e.start)), f = Math.min(to, minOf(e.end));
        grid.append(h('div', { class: `md-busy${e.done ? ' done' : ''}`, css: { top: `${y(s)}px`, height: `${Math.max(14, (f - s) * PX - 2)}px`, '--c': e.color || '#8b7cff' }, title: `${e.title} · ${span(e)}` },
          h('span', null, e.title)));
      }
      blocks.forEach((b, i) => grid.append(magicBlock(b, i, { y, PX, minOf, at, from, to })));
      return h('div', { class: 'magic-day' },
        allDay.length ? h('div', { class: 'md-allday' }, h('b', null, 'All day'), allDay.map((e) => h('span', { css: { '--c': e.color || '#8b7cff' } }, e.title))) : null,
        grid,
        chosenDetails());
    }

    /** One planned block in the day: dragged to move it (its length kept), or by its foot to change its length. */
    function magicBlock(b, i, g) {
      const s = g.minOf(b.start), e = g.minOf(b.end);
      const label = h('small', null, span(b));
      const el = h('div', { class: `md-magic${chosen === i ? ' on' : ''}${(e - s) * g.PX < 40 ? ' short' : ''}`, css: { top: `${g.y(s)}px`, height: `${Math.max(20, (e - s) * g.PX - 2)}px` } },
        b.travel > 0 && h('div', { class: 'md-travel', css: { height: `${Math.min(100, (b.travel / Math.max(1, e - s)) * 100)}%` } }),
        h('div', { class: 'md-t' }, h('b', null, b.title), label),
        h('div', { class: 'md-grip', title: 'Drag to make it longer or shorter' }));
      el.addEventListener('pointerdown', (ev) => {
        if (ev.button || working) return;
        const grip = !!ev.target.closest('.md-grip');
        const y0 = ev.clientY, len = e - s;
        let moved = false, next = [s, e];
        try { el.setPointerCapture(ev.pointerId); } catch { /* a synthetic pointer */ }
        const move = (mv) => {
          if (!moved && Math.abs(mv.clientY - y0) < 5) return;
          moved = true;
          el.classList.add('dragging');
          const d = Math.round((mv.clientY - y0) / g.PX / 5) * 5;
          next = grip
            ? [s, Math.max(s + Math.max(5, b.travel + 5), Math.min(24 * 60, e + d))]
            : [Math.max(0, Math.min(24 * 60 - len, s + d)), 0];
          if (!grip) next[1] = next[0] + len;
          el.style.top = `${g.y(next[0])}px`;
          el.style.height = `${Math.max(20, (next[1] - next[0]) * g.PX - 2)}px`;
          label.textContent = `${fmtTime(g.at(next[0]))} – ${fmtTime(g.at(next[1]))}`;
        };
        const up = () => {
          el.removeEventListener('pointermove', move);
          el.removeEventListener('pointerup', up);
          el.removeEventListener('pointercancel', up);
          if (!moved) { chosen = chosen === i ? null : i; paint(); return; }
          b.start = g.at(next[0]).toISOString();
          b.end = g.at(next[1]).toISOString();
          b.minutes = Math.max(5, next[1] - next[0] - (b.travel || 0));
          b.why = '';
          chosen = i;
          paint();
        };
        el.addEventListener('pointermove', move);
        el.addEventListener('pointerup', up);
        el.addEventListener('pointercancel', up);
        ev.preventDefault();
      });
      return el;
    }

    /** The picked block's details and controls, under the day: a little longer or shorter, or left out. */
    function chosenDetails() {
      const b = chosen != null ? view.result.blocks[chosen] : null;
      if (!b) return h('p', { class: 'md-hint' }, MOBILE ? 'Drag a block to move it, or its bottom edge to change its length. Tap one for its details.'
        : 'Drag a block to move it, or its bottom edge to change its length. Click one for its details.');
      const s = new Date(b.start), at = new Date(s.getTime() + b.travel * 60000);
      const resize = (dir) => {
        const step = b.minutes >= 60 ? 15 : 5;
        b.minutes = Math.max(5, Math.min(240, b.minutes + dir * step));
        b.end = new Date(s.getTime() + (b.minutes + (b.travel || 0)) * 60000).toISOString();
        paint();
      };
      return h('div', { class: 'magic-row md-chosen' },
        h('div', { class: 'mr-time' }, h('b', null, fmtTime(b.travel ? at : s)), h('small', null, `to ${fmtTime(new Date(b.end))}`)),
        h('div', { class: 'mr-main' },
          h('div', { class: 'mr-title' }, b.title),
          h('div', { class: 'mr-meta' },
            b.travel > 0 && h('span', { class: 'mr-chip travel', title: 'Inside the block: it starts when you set off' }, icon('car'), `${b.travel} min travel · leave ${fmtTime(s)}`),
            b.ref && h('span', { class: 'mr-chip from', title: 'This is the task itself: it gets this time, not a copy' }, icon('tasks'), sourceName(tasks.find((t) => t.id === b.ref))),
            b.place && h('span', { class: 'mr-chip' }, icon('pin'), b.place),
            b.from && h('span', { class: 'mr-chip', title: b.from.url || 'Read from a picture' }, icon(b.from.url ? 'link' : 'camera'), b.from.title),
            h('span', { class: 'mr-chip' }, mins(b.minutes))),
          b.notes && h('div', { class: 'mr-notes' }, b.notes),
          b.why && h('div', { class: 'mr-why' }, b.why)),
        h('div', { class: 'mr-ctl' },
          h('button', { class: 'icon-btn', title: 'Shorter', onclick: () => resize(-1) }, '−'),
          h('button', { class: 'icon-btn', title: 'Longer', onclick: () => resize(1) }, '+'),
          h('button', { class: 'icon-btn', title: 'Leave this one out', onclick: () => {
            view.result = { ...view.result, blocks: view.result.blocks.filter((_, k) => k !== chosen) };
            chosen = null;
            paint();
          } }, icon('x'))));
    }

    async function run() {
      if (working) return;
      if (!text.value.trim() && !picked.size && !src.count()) { text.focus(); return; }
      working = true;
      go.disabled = true;
      go.replaceChildren(icon('fit'), claude ? 'Estimating…' : 'Planning…');
      msg.replaceChildren();
      view = null;
      show('plan');
      const progress = (t) => out.replaceChildren(h('p', { class: 'magic-source' }, icon('fit'), t));
      const fromRead = 'Turning what was read into tasks and fitting them in…';
      progress(src.reading() ? 'Reading…' : src.count() ? fromRead : claude ? 'Estimating how long each takes…' : 'Fitting them in…');
      try {
        onyx.magicRemember?.(opts()).then((s) => { if (s?.settings) S.settings = s.settings; }).catch(() => {});
        await src.settle(); // pages and pictures still being read
        const material = src.ready();
        if (material.length) progress(fromRead);
        if (!text.value.trim() && !picked.size && !material.length) throw new Error('Nothing could be read from that. Its note says why.');
        const r = await onyx.magicPlan(text.value, date.value, opts(), [...picked], material);
        view = { date: date.value, tasks: r.tasks, travel: r.travel, result: r, busy: await dayEntries(date.value) };
        chosen = null;
        working = false;
        paint();
        // The first new block in view, a little of what comes before it above.
        const first = body.querySelector('.md-magic');
        if (first) body.scrollTop = Math.max(0, first.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop - 90);
      } catch (err) {
        working = false;
        msg.replaceChildren(h('p', { class: 'magic-warn' }, err.message));
        show('compose');
      }
      working = false;
      go.disabled = false;
      go.replaceChildren(icon('fit'), h('span', { class: 'mg-go-t' }, view ? 'Plan again' : 'Plan my day'), goCount);
      paintGo();
    }

    async function later() {
      const left = view.result.unplaced.map((u) => view.tasks[u.idx]).filter(Boolean);
      const next = ymd(addDays(fromYmd(view.date), 1));
      try {
        const r = await onyx.magicReplan(left, view.travel, next, { ...opts(), start: start.value || '08:00' });
        date.value = next;
        view = { date: next, tasks: r.tasks, travel: view.travel, result: r, busy: await dayEntries(next) };
        chosen = null;
        paint();
      } catch (err) { fail(err); }
    }
    async function addAsTasks() {
      const todo = view.result.unplaced;
      await act(async () => { for (const u of todo) await onyx.createTask({ title: u.title, due: view.date }); });
      toast(`Added ${todo.length} task${todo.length > 1 ? 's' : ''} for ${dayName(view.date)}`);
      view.tasks = view.tasks.filter((_, k) => !todo.some((u) => u.idx === k));
      view.result = { ...view.result, unplaced: [] };
      paint();
    }

    async function commit() {
      const calendarId = calendarPick.value;
      const planned = view.result.blocks;
      if (!planned.length || working) return;
      working = true;
      paint();
      // A task that arrived from another app is planned itself (its own time, length and travel); the rest are new blocks.
      const seen = new Set();
      const steps = planned.map((b) => {
        if (b.ref && !seen.has(b.ref)) {
          seen.add(b.ref);
          return { task: b.ref, spec: { start: b.start, minutes: Math.round((new Date(b.end) - new Date(b.start)) / 60000), leaveBy: b.travel || 0 } };
        }
        return { fields: {
          calendarId, title: b.title, start: b.start, end: b.end, allDay: false, location: b.place || '',
          // A step from a page or a picture keeps its instructions, and where they came from.
          notes: [b.notes, b.from ? `From ${b.from.title}${b.from.url ? `: ${b.from.url}` : ''}` : '', b.notes ? '' : b.why].filter(Boolean).join('\n\n'),
          ...(b.travel > 0 ? { leaveBy: b.travel } : {}),
        } };
      });
      const made = [];
      try {
        for (const s of steps) {
          if (s.task) { const r = await onyx.planTask(s.task, s.spec); made.push({ ...s, prev: r.prev }); }
          else made.push({ ...s, event: await onyx.createEvent(s.fields) });
        }
      } catch (err) {
        fail(err);
      }
      working = false;
      if (!made.length) { paint(); return; }
      closeSettings();
      calendar.gotoDate(fromYmd(view.date));
      refetch(true);
      loadTasks(true);
      const label = `Adaptive Add: ${made.length} block${made.length > 1 ? 's' : ''} for ${dayName(view.date)}`;
      recordAction(label,
        async () => { for (const m of made) { if (m.task) await onyx.unplanTask(m.task, m.prev); else await onyx.deleteEvent(m.event.id); } },
        async () => { for (const m of made) { if (m.task) m.prev = (await onyx.planTask(m.task, m.spec)).prev; else m.event = await onyx.createEvent(m.fields); } });
    }

    const row = (label, ...kids) => h('label', { class: 'magic-field' }, h('span', null, label), ...kids);
    paintPick();
    // One screen: what to plan in the middle (it scrolls), and a footer that stays put with the day and
    // Plan. The hours and the calendar are one line there, which opens a small panel to change them.
    const msg = h('div', { class: 'mg-msg' });
    const body = h('div', { class: 'mg-body' });
    const foot = h('footer', { class: 'mg-footer' });
    let stage = 'compose'; // or 'plan': the planned day, with Add
    const timeOf = (v) => fmtTime(at(ymd(new Date()), v || '00:00'));
    const calName = () => writable.find((c) => c.id === calendarPick.value)?.name || '';
    const optsNote = h('span', { class: 'mg-opts-note' });
    const paintOpts = () => {
      optsNote.textContent = [`${adding ? 'Find time between ' : ''}${timeOf(start.value || '08:00')} – ${timeOf(end.value || '21:00')}`, writable.length > 1 ? calName() : null].filter(Boolean).join(' · ');
    };
    for (const el of [start, end, calendarPick]) el.addEventListener('change', paintOpts);
    paintOpts();
    const optsPop = h('div', { class: 'mg-pop', role: 'dialog', 'aria-label': 'Hours and calendar' });
    optsPop.hidden = true;
    const optsBtn = h('button', { type: 'button', class: 'mg-opts-btn', 'aria-expanded': 'false', title: 'The hours to plan in, and the calendar',
      onclick: () => toggleOpts() }, icon('clock'), optsNote, h('span', { class: 'mg-opts-edit' }, 'Change'));
    function toggleOpts(on = optsPop.hidden) {
      optsPop.hidden = !on;
      optsBtn.setAttribute('aria-expanded', String(on));
      if (on) start.focus({ preventScroll: true });
    }
    optsPop.append(
      h('div', { class: 'magic-grid' },
        row('Hours', h('span', { class: 'magic-hours' }, start, h('i', null, 'to'), end)),
        writable.length > 1 ? row('Add to', calendarPick) : null,
        row('Tasks from other apps', incoming)),
      h('div', { class: 'mg-pop-foot' },
        h('small', null, claude ? 'Claude estimates how long each takes. It is sent these tasks and the day\'s entries.' : 'Lengths come from what you write ("45 min"), how long the same kind of thing took before, or the words. Change any of them before adding.'),
        h('button', { type: 'button', class: 'btn', onclick: () => toggleOpts(false) }, 'Done')));
    const optsWrap = h('div', { class: 'mg-opts-wrap' }, optsPop, optsBtn);
    whenField?.append(optsWrap); // adding: the hours open in the column, under the day
    // Adding: the tasks waiting to be planned get a heading of their own, under what is typed.
    const waitHead = h('h4', { class: 'mg-wait-h' }, 'Or tick tasks that are waiting');
    function show(next) {
      stage = next;
      toggleOpts(false);
      if (next === 'compose' && adding && wayNow === 'time') ensureEditor();
      if (next === 'compose' && adding && wayNow === 'chunk') ensureChunk();
      if (adding) {
        whatLabel.textContent = wayNow === 'find' ? 'What to fit in' : 'What';
        text.placeholder = wayNow === 'find' ? 'What do you need to do?\nOne per line to add a few at once' : 'What is this time for?';
      }
      body.replaceChildren(...(next !== 'compose' ? [out]
        : !adding ? [text, src.el, pickBox, msg]
          : [wayTabs, wayHint, ...(wayNow === 'chunk' ? [chunkBody]
            : wayNow === 'time' ? [whatField, timeNote, editorBody, moreBox]
              : [whatField, src.el, whenField, waitHead, pickBox, msg])]));
      body.scrollTop = 0;
      paintFoot();
    }
    function paintFoot() {
      if (stage === 'compose' && adding) {
        // One button to add it: the editor's own (Add block, or Add chunk), or Find time.
        foot.classList.add('mg-foot-editor');
        foot.replaceChildren(wayNow === 'time' ? editorFoot : wayNow === 'chunk' ? chunkFoot : h('div', { class: 'mg-foot-row' }, go));
        return;
      }
      foot.classList.remove('mg-foot-editor');
      if (stage === 'compose') { foot.replaceChildren(optsWrap, h('div', { class: 'mg-foot-row' }, dayChips, go)); return; }
      const n = view?.result.blocks.length || 0;
      foot.replaceChildren(h('div', { class: 'mg-foot-row' },
        h('button', { type: 'button', class: 'btn ghost mg-back', disabled: working, onclick: () => show('compose') }, '‹ Edit'),
        h('span', { class: 'magic-total' }, !view ? '' : n ? `${n} block${n > 1 ? 's' : ''} · ${mins(view.result.blocks.reduce((t, b) => t + b.minutes + b.travel, 0))}` : 'Nothing fits in that window'),
        h('button', { class: 'btn primary mg-add', disabled: !n || working, onclick: commit }, icon('plus'), n ? `Add ${n} to my calendar` : 'Add')));
    }
    if (adding) paintTabs();
    paintGo();
    const sheet = h('div', { class: `sheet magic${adding ? ' adding' : ''}` }, h('div', { class: 'pane mg-pane' },
      h('button', { class: 'icon-btn close', onclick: closeSettings, 'aria-label': 'Close' }, icon('x')),
      h('header', { class: 'mg-head' },
        h('span', { class: `mg-badge${adding ? ' plain' : ''}` }, icon(adding ? 'plus' : 'fit')),
        h('div', null, h('h3', { class: 'mg-h' }, adding ? 'Add to your day' : 'Adaptive Add'),
          !adding && h('p', { class: 'mg-sub' }, 'Onyx fits them into the free time in your day.'))),
      body,
      foot));
    // A click anywhere else closes the settings panel.
    sheet.addEventListener('pointerdown', (e) => { if (!optsPop.hidden && !optsWrap.contains(e.target)) toggleOpts(false); });
    src.dropOn(sheet); // pictures dropped on the window are read
    show('compose');
    $('#modal').replaceChildren(sheet);
    $('#modal').hidden = false;
    // On a phone the + sheet waits for a tap: the keyboard coming up at once would cover half of it.
    if (!(adding && MOBILE)) setTimeout(() => (picked.size ? go : text).focus({ preventScroll: true }), 50);
    if (preset.text || (preset.auto && picked.size)) run();
  }

  // ------------------------------------------------------------ globe view
  // Entries in a date range, plus notes and pinned Notion pages / Drive files,
  // orbiting around clusters on a 3D globe (graph.js).

  const graph = {
    on: false, kind: 'week', anchor: new Date(), from: '', to: '', groupBy: 'tags', view: null, seq: 0,
    show: { tasks: true, goals: true, notes: true, notion: true, drive: true, web: true, local: true, email: true }, // what joins the calendar entries
    lib: { notes: [], pins: [] },
    events: [],          // the last range's entries, so the clusters can be redrawn without fetching
    hidden: readHidden(), // tag clusters switched off in the Clusters tab ('' stands for untagged)
    clustersOpen: false,
    inbox: [],           // what has no tag and no date to place it: kept off the globe, in the Inbox drawer
    inboxOpen: false,
  };

  // Which tag clusters are switched off is a per-screen preference, kept in this browser.
  function readHidden() {
    try { return new Set(JSON.parse(localStorage.getItem('onyx.globe.hidden') || '[]')); } catch { return new Set(); }
  }
  function saveHidden() {
    try { localStorage.setItem('onyx.globe.hidden', JSON.stringify([...graph.hidden])); } catch { /* not kept: still works for now */ }
  }
  // Whether the globe's toolbar shows everything or just the period picker. Per screen too;
  // on the phone it starts folded, since it would cover a third of the globe.
  function readBarOpen() {
    try { return JSON.parse(localStorage.getItem('onyx.globe.bar')) ?? !MOBILE; } catch { return !MOBILE; }
  }
  function saveBarOpen() {
    try { localStorage.setItem('onyx.globe.bar', JSON.stringify(graph.barOpen)); } catch { /* not kept: still works for now */ }
  }
  window.onyxDebug = { globe: () => graph.view }; // lets tests find nodes on the canvas

  // Where notes and outside documents gather when they have no tags.
  const SOURCES = {
    goals: { label: 'Goals', color: '#ffb547' },
    notes: { label: 'Notes', color: '#e4e0ff' },
    notion: { label: 'Notion', color: '#c4c4cc' },
    drive: { label: 'Drive', color: '#3ddc97' },
    web: { label: 'Links', color: '#9fd0ff' },
    local: { label: 'Files', color: '#ffd28a' },
    email: { label: 'Emails', color: '#ff8fa3' },
  };

  function graphRange() {
    const a = graph.anchor;
    const day = new Date(a.getFullYear(), a.getMonth(), a.getDate());
    if (graph.kind === 'day') return [day, addDays(day, 1)];
    if (graph.kind === 'week') {
      const s = addDays(day, -((day.getDay() - S.settings.weekStart + 7) % 7));
      return [s, addDays(s, 7)];
    }
    if (graph.kind === 'month') return [new Date(a.getFullYear(), a.getMonth(), 1), new Date(a.getFullYear(), a.getMonth() + 1, 1)];
    const s = fromYmd(graph.from);
    const e = addDays(fromYmd(graph.to >= graph.from ? graph.to : graph.from), 1);
    return [s, e];
  }

  /** The phone's top bar has room for "Oct 15–17", not "Oct 15 – 17, 2026": the year only
   *  when it isn't this year. `end` is the day after the last one shown. */
  function shortTitle(start, end, type) {
    const last = addDays(end, -1);
    const year = (d) => (d.getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {});
    if (type === 'timeGridDay' || type === 'day') return start.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', ...year(start) });
    if (type === 'dayGridMonth' || type === 'month') return start.toLocaleDateString([], { month: 'long', ...year(start) });
    const md = { month: 'short', day: 'numeric' };
    if (ymd(start) === ymd(last)) return start.toLocaleDateString([], { ...md, ...year(start) });
    if (start.getMonth() === last.getMonth() && start.getFullYear() === last.getFullYear()) {
      return `${start.toLocaleDateString([], md)}–${last.getDate()}${year(last).year ? `, ${last.getFullYear()}` : ''}`;
    }
    const lastYear = start.getFullYear() !== last.getFullYear() ? { year: 'numeric' } : year(last);
    return `${start.toLocaleDateString([], md)} – ${last.toLocaleDateString([], { ...md, ...lastYear })}`;
  }

  function graphTitle([s, e]) {
    if (MOBILE) return shortTitle(s, e, graph.kind);
    const last = addDays(e, -1);
    if (graph.kind === 'day') return s.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    if (graph.kind === 'month') return s.toLocaleDateString([], { month: 'long', year: 'numeric' });
    const opts = { month: 'short', day: 'numeric' };
    return `${s.toLocaleDateString([], opts)} – ${last.toLocaleDateString([], { ...opts, year: 'numeric' })}`;
  }

  function shiftGraph(n) {
    if (n === 0) graph.anchor = new Date();
    else if (graph.kind === 'day') graph.anchor = addDays(graph.anchor, n);
    else if (graph.kind === 'week') graph.anchor = addDays(graph.anchor, 7 * n);
    else if (graph.kind === 'month') graph.anchor = new Date(graph.anchor.getFullYear(), graph.anchor.getMonth() + n, 1);
    else {
      const [s, e] = graphRange();
      const span = Math.round((e - s) / 86400000);
      const from = n === 0 ? new Date() : addDays(s, span * n);
      graph.from = ymd(from);
      graph.to = ymd(addDays(from, span - 1));
    }
    renderGraphBar();
    loadGraph();
  }

  const sourceItem = (key, fields) => {
    const group = [key, SOURCES[key].label, SOURCES[key].color];
    return { color: SOURCES[key].color, calendarId: `src:${key}`, calendarName: SOURCES[key].label, home: group, source: group, start: null, ...fields };
  };

  /**
   * Where an untagged task starts out on the globe: Carried over, Someday (two weeks and older,
   * on the outer orbit), Today, Tomorrow, its day, or No date.
   * Only a starting place: dragging it onto a tag or another day moves it.
   */
  function dueGroup(date) {
    const today = ymd(new Date());
    if (!date) return ['due:none', 'No date', '#8a8a94'];
    if (date < somedayLine()) return ['due:someday', 'Someday', '#6B7280'];
    if (date < today) return ['due:overdue', 'Carried over', '#8b93c9'];
    if (date === today) return [`due:${date}`, 'Today', '#f1f1f4'];
    if (date === ymd(addDays(new Date(), 1))) return [`due:${date}`, 'Tomorrow', '#c9c9d2'];
    return [`due:${date}`, fromYmd(date).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }), '#a8b0c8'];
  }

  const taskItem = (t) => ({
    id: t.id, title: t.label, color: t.color, calendarId: t.listId, calendarName: t.listName, tags: t.tags || [],
    start: t.start || t.date || null, allDay: !t.start, kind: 'task', task: t, home: dueGroup(t.date), notes: notesOf(t),
  });

  function graphItems(events) {
    // A goal is one node: its time-frame bar and its steps' tasks are not drawn on their own.
    // A repeating task is one node too, not one per copy.
    const inSeries = new Set(tasks.filter((t) => t.series).map((t) => t.id));
    const items = events.filter((e) => visible(e.calendarId) && matchesFilter(e.tags) && e.kind !== 'goal' && !e.goal && !inSeries.has(e.id)).map((e) => {
      const t = e.kind === 'task' ? tasks.find((x) => x.id === e.id) : null;
      return t ? taskItem(t) : {
        id: e.id, title: e.title, color: e.color, calendarId: e.calendarId, calendarName: e.calendarName,
        tags: e.tags || [], start: e.start, allDay: e.allDay, kind: e.kind, src: e, notes: notesOf(e),
      };
    });
    if (graph.show.tasks) {
      // Tasks with no date, and overdue ones (whatever range is picked), join the dated tasks in range.
      const shown = new Set(items.map((i) => i.id));
      const today = ymd(new Date());
      for (const t of tasks) {
        if (shown.has(t.id) || t.mirror || t.done || t.goal || t.series || !visible(t.listId) || !matchesFilter(t.tags)) continue;
        if (!t.date || t.date < today) items.push(taskItem(t));
      }
      const seen = new Set();
      for (const t of tasks) {
        const s = t.series;
        if (!s || seen.has(s.key) || t.goal || !visible(t.listId)) continue;
        seen.add(s.key);
        const copies = tasks.filter((x) => x.series?.key === s.key);
        const tags = [...new Set(copies.flatMap((x) => x.tags || []))];
        if (!matchesFilter(tags)) continue;
        const next = copies.find((x) => x.date && x.date >= today) || copies.at(-1);
        items.push({
          id: `series:${s.key}`, title: `${s.label} (repeated)`, color: t.color, calendarId: t.listId, calendarName: t.listName, tags,
          start: next.start || next.date || null, allDay: !next.start, kind: 'series', series: s,
          home: ['repeat', 'Repeating', '#a9b4ff'],
          notes: `${seriesText(s)}${s.managed ? '' : ' (set in Google Tasks)'}\n${s.count} open ${s.count === 1 ? 'copy' : 'copies'}${s.overdue ? `, ${s.overdue} carried over` : ''}`,
        });
      }
    }
    // Goals span months, so they show whatever range is picked.
    if (graph.show.goals) {
      for (const g of goals) {
        if (!visible(g.id) || !matchesFilter(g.tags)) continue;
        const p = g.progress;
        items.push(sourceItem('goals', {
          id: g.id, title: p.total ? `${g.title} · ${p.percent}%` : g.title, tags: g.tags, kind: 'goal', shape: 'goal',
          color: g.color, goal: g, progress: p.percent / 100,
          notes: [g.notes, ...g.steps.map((s) => (s.repeat
            ? `↻ ${s.title}  (${s.count || 0} of ${s.target} ${s.repeat === 'weekly' ? 'weeks' : 'days'}${s.doneToday ? ', done today' : ''})`
            : `${s.done ? '✓' : '○'} ${s.title}${s.due ? `  (${fmtDay(fromYmd(s.due))})` : ''}`))].filter(Boolean).join('\n'),
        }));
      }
    }
    // Notes, Notion pages and Drive files have no date: they show whatever the range.
    if (graph.show.notes) {
      for (const n of graph.lib.notes) {
        if (matchesFilter(n.tags)) items.push(sourceItem('notes', { id: n.id, title: n.title, tags: n.tags, kind: 'note', shape: 'diamond', note: n, notes: (n.body || '').trim() }));
      }
    }
    // Starred Gmail and flagged Outlook emails from these days: their own cluster, or their tags.
    if (graph.show.email) {
      for (const m of graph.emails || []) {
        if (!matchesFilter(m.tags)) continue;
        items.push(sourceItem('email', {
          id: m.id, title: m.subject, tags: m.tags, kind: 'email', shape: 'square', email: m,
          notes: `From ${m.from} · ${fmtDay(new Date(m.date))}${m.preview ? `\n\n${m.preview}` : ''}`,
        }));
      }
    }
    for (const p of graph.lib.pins) {
      if (graph.show[p.source] && matchesFilter(p.tags)) {
        items.push(sourceItem(p.source, { id: p.id, title: p.title, tags: p.tags, kind: 'pin', shape: 'square', pin: p, notes: notesOf(p) }));
      }
    }
    // Tag clusters switched off in the Clusters tab: their clusters go, and so does anything
    // that only belonged to them ('' stands for everything without a tag).
    if (!graph.hidden.size) return items;
    return items.flatMap((it) => {
      const tags = it.tags || [];
      if (!tags.length) return graph.hidden.has('') ? [] : [it];
      const kept = tags.filter((t) => !graph.hidden.has(t.toLowerCase()));
      return kept.length ? [{ ...it, tags: kept }] : [];
    });
  }

  async function loadGraph() {
    const seq = ++graph.seq;
    const range = graphRange();
    $('#range').textContent = graphTitle(range);
    let events = [];
    try {
      const [ev, lib, mail] = await Promise.all([
        onyx.events(range[0].toISOString(), range[1].toISOString()), onyx.globe(),
        onyx.emails ? onyx.emails(range[0].toISOString(), range[1].toISOString()).catch((err) => ({ emails: [], problems: [err.message] })) : null,
      ]);
      events = ev.events;
      graph.lib = lib;
      if (mail) {
        graph.emails = mail.emails || [];
        // Each account's problem once (an account to connect again for its emails).
        for (const p of mail.problems || []) if (!graph.mailWarned?.has(p)) { (graph.mailWarned ||= new Set()).add(p); toast(p, 'warn'); }
      }
    } catch (err) {
      fail(err);
    }
    if (seq !== graph.seq || !graph.on) return;
    graph.events = events;
    drawGraph();
  }

  /** Builds the globe from what was last loaded: quick, so the Clusters tab can call it on every tick. */
  function drawGraph() {
    if (!graph.on || !graph.view) return;
    renderClusters();
    const all = graphItems(graph.events);
    // Clustered by tag, the unorganised (no tag, and no date or source to stand in for one)
    // wait in the Inbox drawer instead of piling up as an Untagged / No date cluster.
    const unsorted = (it) => graph.groupBy === 'tags' && !(it.tags || []).length && (!it.home || it.home[0] === 'due:none');
    // Something already done needs no sorting: done and untagged, it is left out altogether.
    const finished = (it) => unsorted(it) && (it.src?.done || it.task?.done);
    graph.inbox = all.filter((it) => unsorted(it) && !finished(it));
    const items = all.filter((it) => !unsorted(it));
    renderInbox();
    const data = OnyxGraph.build(items, {
      groupBy: graph.groupBy, tagColor,
      dayLabel: (key) => fromYmd(key).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }),
    });
    graph.view.setData(data);
    const clusters = data.nodes.filter((n) => n.hub).length;
    graph.clusterCount = clusters;
    const shown = $('#graph-clusters .count.n');
    if (shown) shown.textContent = clusters ? String(clusters) : '';
    $('#graph-stats').textContent = items.length ? `${items.length} ${items.length === 1 ? 'item' : 'items'}  ·  ${clusters} ${clusters === 1 ? 'cluster' : 'clusters'}` : '';
    $('#graph-empty').hidden = items.length > 0 || graph.inbox.length > 0;
  }

  // ---- the Inbox drawer: what is not organised yet, off the globe

  let draggedInbox = null; // an Inbox item being dragged onto a cluster

  function renderInbox() {
    const box = $('#graph-inbox');
    const items = graph.inbox;
    box.hidden = graph.groupBy !== 'tags';
    if (box.hidden) return;
    const n = items.length;
    const head = h('button', {
      class: `inbox-tab${n ? ' has' : ' clear'}`, 'aria-expanded': String(graph.inboxOpen),
      title: n ? 'Things with no tag and no date. Drag one onto a cluster to tag it, or click it to open it' : 'Nothing waiting: everything has a place',
      onclick: () => { graph.inboxOpen = !graph.inboxOpen; renderInbox(); },
    }, icon(n ? 'note' : 'check'), 'Inbox', h('span', { class: 'count' }, n ? String(n) : 'clear'));
    box.classList.toggle('open', graph.inboxOpen && n > 0);
    if (!graph.inboxOpen || !n) { box.replaceChildren(head); return; }
    const kindIcon = (it) => icon(it.kind === 'task' ? 'check' : it.kind === 'note' ? 'note' : 'calendar');
    const when = (it) => (it.start ? (it.allDay || it.start.length === 10 ? fmtDay(fromYmd(it.start.slice(0, 10))) : `${fmtDay(new Date(it.start))}, ${fmtTime(new Date(it.start))}`) : 'No date');
    const row = (it) => h('div', {
      class: 'inbox-row', css: { '--c': it.color || '#8a8a94' }, draggable: !MOBILE, title: 'Drag onto a cluster to tag it, or click to open',
      onclick: (e) => pickFromGraph(it, e.currentTarget.getBoundingClientRect()),
      ondragstart: (e) => { draggedInbox = it; e.dataTransfer.setData('text/plain', it.title); e.dataTransfer.effectAllowed = 'move'; },
      ondragend: () => { draggedInbox = null; graph.view?.dragOver(); },
    }, kindIcon(it), h('span', { class: 'name' }, it.title), h('span', { class: 'when' }, when(it)));
    box.replaceChildren(head, h('div', { class: 'inbox-body' },
      h('p', { class: 'inbox-tip' }, 'No tag and no date yet. Drag each onto a cluster to give it that tag.'),
      items.map(row)));
  }

  // ---- the Clusters tab: which tag clusters the globe shows

  function renderClusters() {
    const box = $('#graph-clusters');
    const toggle = (key, on) => {
      if (on) graph.hidden.delete(key); else graph.hidden.add(key);
      saveHidden();
      drawGraph(); // straight away: no Save
    };
    const head = h('button', { class: 'clusters-tab', title: 'Pick which tag clusters the globe shows', onclick: () => { graph.clustersOpen = !graph.clustersOpen; renderClusters(); } },
      icon('tag'), 'Clusters', graph.hidden.size > 0
        ? h('span', { class: 'count' }, `${graph.hidden.size} off`)
        : h('span', { class: 'count n', title: 'Clusters on the globe' }, graph.clusterCount ? String(graph.clusterCount) : ''));
    if (!graph.clustersOpen) { box.replaceChildren(head); box.classList.remove('open'); return; }
    box.classList.add('open');
    const row = (key, label, color, count) => h('label', { class: 'cluster-row', css: { '--t': color } },
      h('input', { type: 'checkbox', checked: !graph.hidden.has(key), onchange: (e) => toggle(key, e.target.checked) }),
      h('span', { class: 'dot' }), h('span', { class: 'name' }, label), count != null && h('span', { class: 'n' }, count));
    box.replaceChildren(head,
      h('div', { class: 'clusters-body' },
        h('div', { class: 'clusters-all' },
          h('button', { class: 'link-btn inline', onclick: () => { graph.hidden.clear(); saveHidden(); drawGraph(); } }, 'Show all'),
          h('button', { class: 'link-btn inline', onclick: () => { for (const t of S.tags) graph.hidden.add(t.name.toLowerCase()); graph.hidden.add(''); saveHidden(); drawGraph(); } }, 'Hide all')),
        S.tags.length
          ? S.tags.map((t) => row(t.name.toLowerCase(), `#${t.name}`, t.color, t.count))
          : h('p', { class: 'pop-meta' }, 'No tags yet: tag anything to give it a cluster.'),
        row('', 'Without a tag', '#8a8a94', null)));
  }

  // ---- dragging a task from the Tasks panel onto a cluster

  let draggedTask = null;
  let dragHinted = false;

  function taskDragStart(t, e) {
    draggedTask = t;
    e.dataTransfer.setData('text/plain', t.label);
    e.dataTransfer.effectAllowed = 'move';
    document.body.classList.add('dragging-task');
  }

  function taskDragEnd() {
    draggedTask = null;
    taskDropDone();
    graph.view?.dragOver();
    document.body.classList.remove('dragging-task');
  }

  /** What a dragged task stands for on the globe: its goal, its repeating series, or itself. */
  function globeItemFor(t) {
    if (t.goal) {
      const g = goals.find((x) => x.id === t.goal.id);
      if (g) return { id: g.id, kind: 'goal', tags: g.tags || [], goal: g, home: ['goals'] };
    }
    if (t.series) {
      const copies = tasks.filter((x) => x.series?.key === t.series.key);
      return { id: `series:${t.series.key}`, kind: 'series', series: t.series, tags: [...new Set(copies.flatMap((x) => x.tags || []))], home: ['repeat'] };
    }
    return taskItem(t);
  }

  function watchGlobeDrops() {
    const box = $('#graph');
    // Files and folders dragged in from File Explorer or the desktop (only on the PC).
    const filesDragged = (e) => !draggedTask && !draggedInbox && !!onyx.addFiles && [...(e.dataTransfer?.types || [])].includes('Files');
    const draggedLabel = () => (draggedTask ? draggedTask.label : draggedInbox?.title);
    box.addEventListener('dragover', (e) => {
      if (filesDragged(e) && graph.view) {
        e.preventDefault();
        const hit = graph.view.dragOver(e.clientX, e.clientY, 'Add to the globe');
        e.dataTransfer.dropEffect = 'copy';
        return hit;
      }
      if ((!draggedTask && !draggedInbox) || !graph.view) return;
      e.preventDefault();
      const hit = graph.view.dragOver(e.clientX, e.clientY, draggedLabel());
      e.dataTransfer.dropEffect = hit ? 'move' : 'none';
    });
    box.addEventListener('dragleave', (e) => { if (!box.contains(e.relatedTarget)) graph.view?.dragOver(); });
    box.addEventListener('drop', async (e) => {
      if (filesDragged(e) && graph.view) {
        e.preventDefault();
        const hit = graph.view.dragOver(e.clientX, e.clientY, '');
        graph.view.dragOver();
        const paths = [...e.dataTransfer.files].map((f) => onyx.pathOf(f)).filter(Boolean);
        if (!paths.length) return;
        // Dropped on a tag's cluster: the files take that tag.
        const tag = hit?.key.startsWith('tag:') ? (tagInfo(hit.key.slice(4))?.name || hit.key.slice(4)) : null;
        try {
          afterFilesAdded(await onyx.addFiles(paths, tag ? [tag] : []), tag ? [tag] : []);
        } catch (err) {
          fail(err);
        }
        return;
      }
      if ((!draggedTask && !draggedInbox) || !graph.view) return;
      e.preventDefault();
      const t = draggedTask;
      const item = t ? globeItemFor(t) : draggedInbox;
      const hit = graph.view.dragOver(e.clientX, e.clientY, draggedLabel());
      taskDragEnd();
      draggedInbox = null;
      if (!hit) return toast('Drop it on a cluster.');
      await moveOnGlobe(item, hit.key, null, hit.label);
    });
  }

  function pickFromGraph(item, rect) {
    if (item.kind === 'task') {
      openTask(item.task || tasks.find((t) => t.id === item.id) || { id: item.id, title: item.title, label: item.title, listName: item.calendarName, tags: item.tags }, rect);
    } else if (item.kind === 'goal') {
      openGoal(item.goal, rect);
    } else if (item.kind === 'series') {
      openSeries(item.series, rect);
    } else if (item.kind === 'note') {
      openNote(item.note, rect);
    } else if (item.kind === 'email') {
      onyx.open(item.email.link); // opens it in Gmail or Outlook
    } else if (item.kind === 'pin') {
      openPin(item.pin, rect);
    } else {
      const src = item.src;
      openEditor({ src, start: toDate(src.start), end: toDate(src.end), allDay: src.allDay }, rect);
    }
  }

  // Dragging something onto another cluster on the globe.
  //   onto a tag            -> it takes that tag (instead of the tag it came from)
  //   onto Today / a day    -> a task gets that due date (and leaves the tag it came from)
  //   onto No date          -> a task loses its due date
  //   onto its own Notes / Notion / Drive / Untagged cluster -> it loses the tag it came from
  async function moveOnGlobe(item, toKey, fromKey, toLabel) {
    const tagOf = (key) => (key?.startsWith('tag:') ? (tagInfo(key.slice(4))?.name || key.slice(4)) : null);
    const fromTag = tagOf(fromKey);
    const without = (item.tags || []).filter((t) => t !== fromTag);
    const saveTags = (next) => {
      if (item.kind === 'note') return onyx.updateNote(item.id, { tags: next });
      if (item.kind === 'pin') return onyx.updatePin(item.id, { tags: next });
      if (item.kind === 'email') { item.email.tags = next; return onyx.setTags(item.id, next); }
      if (item.kind === 'series') return Promise.all(item.series.ids.map((id) => onyx.setTags(id, next)));
      return onyx.setTags(item.id, next);
    };
    try {
      let done;
      if (toKey.startsWith('tag:')) {
        const to = tagOf(toKey);
        await saveTags([...without.filter((t) => t.toLowerCase() !== to.toLowerCase()), to]);
        done = `Moved to #${to}`;
      } else if (toKey.startsWith('home:due:') || toKey.startsWith('day:')) {
        const t = item.task;
        if (!t) throw new Error('Only tasks can be moved to a day here. Drag events in the calendar view.');
        const raw = toKey.replace(/^home:due:|^day:/, '');
        if (raw === 'overdue' || raw === 'someday') throw new Error('Drop it on Today, Tomorrow, another day or No date.');
        if (t.dateInName) throw new Error('This task has its date written in its name. Change the name to move it.');
        const due = raw === 'none' ? null : raw;
        await onyx.updateTask(t.id, { due, ...(fromTag ? { tags: without } : {}) });
        done = due ? `Moved to ${toLabel}` : 'Date removed';
      } else if (toKey === 'untagged' || toKey === `home:${item.home?.[0]}`) {
        if (!fromTag) throw new Error('It is already there.');
        await saveTags(without);
        done = `Removed #${fromTag}`;
      } else {
        throw new Error(`It can't go into ${toLabel}. Drop it on a tag, or a task on a day.`);
      }
      toast(done);
      await loadTasks();
      reloadTags();
      refetch();
    } catch (err) {
      toast(err.message, 'warn');
      loadGraph(); // puts it back
    }
  }

  /** Tags a new note or pin starts with: the ones picked in the sidebar, if any. */
  /** Tags a new item starts with: those picked in the sidebar, and the tag of the cluster opened on the globe. */
  const startingTags = () => {
    const tags = [...tagFilter].map((t) => tagInfo(t)?.name || t);
    const key = graph.on ? graph.view?.focused()?.key : null;
    if (key?.startsWith('tag:')) {
      const name = tagInfo(key.slice(4))?.name || key.slice(4);
      if (!tags.some((t) => t.toLowerCase() === name.toLowerCase())) tags.push(name);
    }
    return tags;
  };

  /** The day of the cluster opened on the globe (Today, Tomorrow, a day), for a new task's due date. */
  const startingDay = () => {
    const key = graph.on ? graph.view?.focused()?.key : null;
    return key?.match(/^(?:home:due:|day:)(\d{4}-\d{2}-\d{2})$/)?.[1] || '';
  };

  /** A new task from the globe: a name, an optional due date and its tags (the opened cluster's, if any). */
  function openNewTask(anchor) {
    const name = limitName(h('input', { type: 'text', class: 'pop-title', placeholder: 'Task name', spellcheck: false }));
    const date = h('input', { type: 'date', value: startingDay(), title: 'Due date (optional)' });
    const tags = tagField(startingTags());
    let busy = false;
    const save = async () => {
      const title = name.value.trim();
      if (!title) { name.focus(); return; }
      if (busy) return;
      busy = true;
      const fields = { title, tags: tags.get(), ...(date.value ? { due: date.value } : {}) };
      try {
        let made = await onyx.createTask(fields);
        recordAction(`Added "${made.label || title}"`, () => onyx.deleteTask(made.id), async () => { made = await onyx.createTask(fields); });
        closePopover();
        toast(fields.tags.length || fields.due ? 'Added to the globe' : 'Added to the Inbox: give it a tag or a date to place it');
        await loadTasks();
        refetch();
        if (fields.tags.length) reloadTags();
      } catch (err) {
        busy = false;
        fail(err);
      }
    };
    showPopover(anchor, [
      name,
      h('div', { class: 'row' }, icon('calendar'), date),
      h('div', { class: 'row' }, icon('tag'), tags.el),
      h('p', { class: 'pop-meta' }, 'Tags place it in clusters on the globe; with neither a tag nor a date it waits in the Inbox.'),
      h('div', { class: 'pop-actions' },
        h('div', { class: 'grow' }),
        h('button', { class: 'btn ghost', onclick: () => closePopover() }, 'Cancel'),
        h('button', { class: 'btn primary', onclick: save }, 'Add task')),
    ]);
    name.addEventListener('keydown', (e) => { if (e.key === 'Enter') save(); });
    if (!MOBILE) name.focus();
  }

  /** Everything that adds a node to the globe: the toolbar's New button and, on the globe, the + button. */
  function openNewNode(anchor) {
    const item = (ico, label, sub, fn) => h('button', { class: 'menu-item', onclick: () => { closePopover(); fn(anchor); } },
      icon(ico), h('span', null, h('b', null, label), h('small', null, sub)));
    showPopover(anchor, [h('div', { class: 'new-menu' },
      item('check', 'Task', 'A to-do, with tags and a date', (r) => openNewTask(r)),
      item('note', 'Note', 'Written here in Onyx', (r) => openNote(null, r)),
      item('target', 'Goal', 'Long-term, with steps', (r) => openGoal(null, r)),
      item('link', 'Notion page', 'Pin a page from Notion', (r) => openPicker('notion', r)),
      item('link', 'Drive file', 'Pin a file from Google Drive', (r) => openPicker('drive', r)),
      item('link', 'Link', 'Any web address', (r) => openAddLink(r)),
      onyx.pickFiles && item('pin', 'File or folder', 'From this PC', (r) => openAddFile(r)))]);
  }

  const afterGlobeChange = async (changedTags) => {
    closePopover();
    await loadGraph();
    if (changedTags) reloadTags();
  };

  // ------------------------------------------------------------ notes

  function openNote(note, anchor) {
    const title = h('input', { type: 'text', class: 'pop-title', placeholder: 'Note title', value: note ? note.title : '', spellcheck: false });
    const body = h('textarea', { class: 'note-body', rows: 9, placeholder: 'Write anything…', value: note ? note.body : '', spellcheck: true });
    const tags = tagField(note ? note.tags : startingTags());
    let busy = false;
    const save = async () => {
      if (busy) return;
      busy = true;
      const data = { title: title.value, body: body.value, tags: tags.get() };
      try {
        if (note) await onyx.updateNote(note.id, data); else await onyx.createNote(data);
        await afterGlobeChange(!sameTags(data.tags, note?.tags));
      } catch (err) {
        busy = false;
        fail(err);
      }
    };
    showPopover(anchor, [
      title,
      body,
      h('div', { class: 'row' }, icon('tag'), tags.el),
      h('p', { class: 'pop-meta' }, 'Tags place the note in clusters on the globe. Notes stay in Onyx.'),
      h('div', { class: 'pop-actions' },
        note && h('button', { class: 'btn danger', onclick: async () => {
          try { await onyx.deleteNote(note.id); await afterGlobeChange(true); } catch (err) { fail(err); }
        } }, icon('trash'), 'Delete'),
        h('div', { class: 'grow' }),
        h('button', { class: 'btn ghost', onclick: () => closePopover() }, 'Cancel'),
        h('button', { class: 'btn primary', onclick: save }, note ? 'Save' : 'Add note')),
    ], null, { wide: true });
    title.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); body.focus(); } });
    body.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) save(); });
    if (!MOBILE) (note ? body : title).focus();
  }

  // ------------------------------------------------------------ Notion pages and Drive files

  const KIND_LABEL = { link: 'Web link', dir: 'Folder', word: 'Document', audio: 'Audio', text: 'Text file', page: 'Notion page', database: 'Notion database', doc: 'Google Doc', sheet: 'Google Sheet', slides: 'Google Slides', folder: 'Drive folder', form: 'Google Form', pdf: 'PDF', image: 'Image', video: 'Video', file: 'File' };

  function openPin(pin, anchor) {
    const web = pin.source === 'web';
    const local = pin.source === 'local';
    const named = web || local; // their names on the globe are Onyx's own, so they can be renamed
    const tags = tagField(pin.tags);
    const notes = notesField(pin.notes, web ? 'Your notes on this link' : local ? 'Your notes on this file' : `Your notes on this ${SOURCES[pin.source].label} item (kept in Onyx)`);
    const name = named && h('input', { type: 'text', class: 'pop-title', value: pin.title, spellcheck: false });
    const save = async () => {
      const picked = tags.get();
      const patch = { tags: picked };
      if (cleanNote(notes.value) !== (pin.notes || '')) patch.notes = notes.value;
      if (named && name.value.trim() && name.value.trim() !== pin.title) patch.title = name.value.trim();
      try { await onyx.updatePin(pin.id, patch); await afterGlobeChange(!sameTags(picked, pin.tags)); } catch (err) { fail(err); }
    };
    // A file or folder opens with its own app on the PC; the phone can only list it.
    const openLocal = (reveal) => onyx.openFile(pin.id, reveal).catch((err) => fail(err));
    const openButtons = local
      ? (onyx.openFile
        ? [h('button', { class: 'btn', title: 'Show it in File Explorer', onclick: () => openLocal(true) }, 'Show in folder'),
          h('button', { class: 'btn', disabled: !!pin.missing, onclick: () => openLocal(false) }, icon('link'), 'Open')]
        : [])
      : [h('button', { class: 'btn', onclick: () => onyx.open(pin.url) }, icon('link'), 'Open')];
    notes.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) save(); });
    showPopover(anchor, [
      named ? name : h('div', { class: 'pin-head' }, h('span', { class: `src-badge ${pin.source}` }, SOURCES[pin.source].label), h('b', null, pin.title)),
      local && h('div', { class: 'origin', css: { '--o': SOURCES.local.color } }, h('span', { class: 'origin-badge' }, pin.kind === 'dir' ? 'Folder on this PC' : 'File on this PC'),
        h('span', { class: 'origin-text' }, onyx.openFile ? '' : 'Open it from Onyx on the PC')),
      h('p', { class: `pop-meta${pin.missing ? ' problem' : ''}` }, web ? pin.url : local ? (pin.missing ? `Not found any more: ${pin.path}` : pin.path) : KIND_LABEL[pin.kind] || 'Document'),
      h('div', { class: 'row top' }, icon('note'), notes),
      h('div', { class: 'row' }, icon('tag'), tags.el),
      h('div', { class: 'pop-actions' },
        h('button', { class: 'btn danger', title: local ? 'Take it off the globe (the file itself is not touched)' : `Take it off the globe (it stays in ${SOURCES[pin.source].label})`, onclick: async () => {
          try { await onyx.removePin(pin.id); await afterGlobeChange(true); } catch (err) { fail(err); }
        } }, icon('x'), 'Remove'),
        h('div', { class: 'grow' }),
        ...openButtons,
        h('button', { class: 'btn primary', onclick: save }, 'Save')),
    ]);
  }

  /** Pins files or a folder from this PC to the globe (the PC's own file picker), with tags. */
  function openAddFile(anchor) {
    const suggest = h('div', { class: 'picker-suggest' });
    const tags = tagField(startingTags(), (picked) => suggest.replaceChildren(...S.tags.slice(0, 14).map((t) => h('button', {
      class: `tag-pick${picked.some((x) => x.toLowerCase() === t.name.toLowerCase()) ? ' on' : ''}`, css: { '--t': t.color }, onclick: () => tags.toggle(t.name),
    }, `#${t.name}`))));
    const pick = async (folders) => {
      const picked = tags.get();
      try {
        const pins = await onyx.pickFiles(folders, picked);
        if (!pins.length) return; // the picker was closed
        afterFilesAdded(pins, picked);
        closePopover();
      } catch (err) {
        fail(err);
      }
    };
    showPopover(anchor, [
      h('b', null, 'Add from this PC'),
      h('div', { class: 'row' }, icon('tag'), tags.el),
      S.tags.length > 0 && suggest,
      h('p', { class: 'pop-meta' }, 'Or drag files and folders from File Explorer or the desktop straight onto the globe: drop them on a tag\'s cluster to tag them.'),
      h('div', { class: 'pop-actions' },
        h('button', { class: 'btn ghost', onclick: () => closePopover() }, 'Cancel'),
        h('div', { class: 'grow' }),
        h('button', { class: 'btn', onclick: () => pick(true) }, 'Choose a folder…'),
        h('button', { class: 'btn primary', onclick: () => pick(false) }, 'Choose files…')),
    ]);
  }

  function afterFilesAdded(pins, picked) {
    const ids = new Set(pins.map((p) => p.id));
    graph.lib.pins = [...graph.lib.pins.filter((p) => !ids.has(p.id)), ...pins];
    if (!graph.show.local) { graph.show.local = true; renderGraphBar(); }
    const what = pins.length === 1 ? `"${pins[0].title}"` : `${pins.length} items`;
    toast(`Added ${what} to the globe${picked.length ? ` with ${picked.map((t) => `#${t}`).join(' ')}` : ''}`);
    loadGraph();
    if (picked.length) reloadTags();
  }

  /** Pins any web link to the globe, with a name, tags and notes. */
  function openAddLink(anchor) {
    const url = h('input', { type: 'url', class: 'pop-title', placeholder: 'Paste a link…  https://', spellcheck: false, autocomplete: 'off' });
    const name = h('input', { type: 'text', placeholder: 'Name (optional: the site\'s name is used)', spellcheck: false });
    const suggest = h('div', { class: 'picker-suggest' });
    const tags = tagField(startingTags(), (picked) => suggest.replaceChildren(...S.tags.slice(0, 14).map((t) => h('button', {
      class: `tag-pick${picked.some((x) => x.toLowerCase() === t.name.toLowerCase()) ? ' on' : ''}`, css: { '--t': t.color }, onclick: () => tags.toggle(t.name),
    }, `#${t.name}`))));
    const notes = notesField('', 'Notes (optional)');
    let busy = false;
    const add = async () => {
      if (busy) return;
      if (!url.value.trim()) { url.focus(); return; }
      busy = true;
      const picked = tags.get();
      try {
        const pin = await onyx.addPin({ source: 'web', url: url.value.trim(), title: name.value.trim(), tags: picked, notes: cleanNote(notes.value) });
        graph.lib.pins = [...graph.lib.pins.filter((p) => p.id !== pin.id), pin];
        if (!graph.show.web) { graph.show.web = true; renderGraphBar(); }
        toast(`Added "${pin.title}"${picked.length ? ` with ${picked.map((t) => `#${t}`).join(' ')}` : ''}`);
        closePopover();
        loadGraph();
        if (picked.length) reloadTags();
      } catch (err) {
        busy = false;
        fail(err);
      }
    };
    url.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); name.focus(); } });
    name.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } });
    showPopover(anchor, [
      url,
      h('div', { class: 'row' }, icon('link'), name),
      h('div', { class: 'row' }, icon('tag'), tags.el),
      S.tags.length > 0 && suggest,
      h('div', { class: 'row top' }, icon('note'), notes),
      h('div', { class: 'pop-actions' }, h('div', { class: 'grow' }),
        h('button', { class: 'btn ghost', onclick: () => closePopover() }, 'Cancel'),
        h('button', { class: 'btn primary', onclick: add }, 'Add to globe')),
    ]);
    if (!MOBILE) url.focus();
  }

  /** Search Notion or Drive and pin results to the globe. */
  function openPicker(source, anchor) {
    const label = SOURCES[source].label;
    const input = h('input', { type: 'text', class: 'pop-title', placeholder: `Search ${label}…`, spellcheck: false, autocomplete: 'off' });
    const list = h('div', { class: 'picker-list' }, h('p', { class: 'pop-meta' }, 'Loading…'));
    const pinned = () => new Set(graph.lib.pins.map((p) => p.id));
    let seq = 0;
    let timer = null;

    const render = (results) => {
      const on = pinned();
      if (!results.length) {
        list.replaceChildren(h('p', { class: 'pop-meta' }, source === 'notion'
          ? 'Nothing found. Notion only shows Onyx the pages you share with it: in Notion, open a page, then ••• → Connections → add your integration.'
          : 'Nothing found.'));
        return;
      }
      list.replaceChildren(...results.map((r) => {
        const id = `${r.source}/${r.ref}`;
        const add = h('button', { class: `btn ${on.has(id) ? '' : 'primary'}`, disabled: on.has(id) }, on.has(id) ? 'On globe' : 'Add');
        const row = h('div', { class: 'picker-row' },
          h('span', { class: 'picker-icon' }, r.icon || (r.source === 'drive' ? '▤' : '◧')),
          h('div', { class: 'picker-text' }, h('b', null, r.title),
            h('small', null, [KIND_LABEL[r.kind], r.account, r.edited && new Date(r.edited).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })].filter(Boolean).join('  ·  '))),
          add);
        const pin = async (tags, btn) => {
          btn.disabled = true;
          try {
            const saved = await onyx.addPin({ ...r, tags });
            graph.lib.pins = [...graph.lib.pins.filter((p) => p.id !== saved.id), saved];
            closeAsk();
            add.textContent = 'On globe';
            add.classList.remove('primary');
            add.disabled = true;
            toast(tags.length ? `Added with ${tags.map((t) => `#${t}`).join(' ')}` : `Added to ${label}`);
            loadGraph();
            if (tags.length) reloadTags();
          } catch (err) {
            btn.disabled = false;
            fail(err);
          }
        };
        // Add first asks which tags (if any) it should carry: tags place it in clusters on the globe.
        add.onclick = () => {
          if (row.nextElementSibling?.classList.contains('picker-ask')) return closeAsk();
          closeAsk();
          const suggest = h('div', { class: 'picker-suggest' });
          const refresh = (picked) => suggest.replaceChildren(...S.tags.slice(0, 14).map((t) => {
            const isOn = picked.some((x) => x.toLowerCase() === t.name.toLowerCase());
            return h('button', { class: `tag-pick${isOn ? ' on' : ''}`, css: { '--t': t.color }, onclick: () => field.toggle(t.name) }, `#${t.name}`);
          }));
          const field = tagField(startingTags(), refresh);
          const addTagged = h('button', { class: 'btn primary', onclick: (e) => pin(field.get(), e.currentTarget) }, 'Add');
          const ask = h('div', { class: 'picker-ask' },
            h('div', { class: 'picker-ask-q' }, icon('tag'), h('span', null, 'Add a tag?'), h('small', null, 'optional: tags group it on the globe')),
            field.el,
            S.tags.length > 0 && suggest,
            h('div', { class: 'picker-ask-actions' },
              h('button', { class: 'btn ghost', onclick: (e) => pin([], e.currentTarget) }, 'No tag'),
              h('div', { class: 'grow' }),
              h('button', { class: 'btn ghost', onclick: closeAsk }, 'Cancel'),
              addTagged));
          // Enter in an empty tag box adds the item (Enter after typing a tag just adds the tag).
          field.input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.defaultPrevented && !field.input.value.trim()) { e.preventDefault(); addTagged.click(); } });
          row.classList.add('asking');
          row.after(ask);
          ask.scrollIntoView({ block: 'nearest' });
          if (!MOBILE) field.input.focus();
        };
        return row;
      }));
    };
    function closeAsk() {
      list.querySelector('.picker-ask')?.remove();
      list.querySelector('.picker-row.asking')?.classList.remove('asking');
    }

    const run = async () => {
      const mine = ++seq;
      try {
        const results = source === 'notion' ? await onyx.searchNotion(input.value) : await onyx.searchDrive(input.value);
        if (mine === seq) render(results);
      } catch (err) {
        if (mine !== seq) return;
        list.replaceChildren(h('p', { class: 'pop-meta problem' }, err.message),
          !onyx.isPhone && h('button', { class: 'btn', onclick: () => openSettings(source === 'notion' ? 'connections' : 'calendars') }, 'Open settings'));
      }
    };
    input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 300); });
    showPopover(anchor, [
      input,
      list,
      h('p', { class: 'pop-meta' }, 'Click Add on an item to choose its tags, or add it without one.'),
      h('div', { class: 'pop-actions' }, h('div', { class: 'grow' }), h('button', { class: 'btn ghost', onclick: () => closePopover() }, 'Done')),
    ], null, { wide: true });
    if (!MOBILE) input.focus();
    run();
  }

  /** Tells the globe how much of the canvas the toolbar (top) and the footer (bottom) cover. */
  function fitGlobe() {
    if (!graph.view || !graph.on) return;
    const canvas = $('#graph-canvas').getBoundingClientRect();
    const bar = $('#graph-bar').getBoundingClientRect();
    const foot = (MOBILE ? $('#fab') : $('#graph-foot'))?.getBoundingClientRect();
    const top = bar.height ? bar.bottom - canvas.top + 8 : 0;
    const bottom = foot?.height ? canvas.bottom - foot.top + 8 : 0;
    graph.view.setInsets(top, bottom);
  }

  function renderGraphBar() {
    const seg = (options, current, onPick) => h('div', { class: 'segmented' },
      options.map(([value, label]) => h('button', { class: value === current ? 'on' : '', onclick: () => onPick(value) }, label)));
    const from = h('input', { type: 'date', value: graph.from, onchange: () => { graph.from = from.value; loadGraph(); } });
    const to = h('input', { type: 'date', value: graph.to, onchange: () => { graph.to = to.value; loadGraph(); } });
    const chip = (key, label, title) => h('button', {
      class: `chip-toggle ${graph.show[key] ? 'on' : ''}`, title,
      onclick: () => { graph.show[key] = !graph.show[key]; renderGraphBar(); loadGraph(); },
    }, label);
    const newMenu = (e) => openNewNode(e.currentTarget.getBoundingClientRect());
    graph.barOpen ??= readBarOpen();
    const open = graph.barOpen;
    const toggle = h('button', {
      class: `icon-btn bar-toggle ${open ? 'open' : ''}`, title: open ? 'Fewer options' : 'More options: clusters, what to show, and adding items',
      'aria-expanded': String(open), onclick: () => { graph.barOpen = !open; saveBarOpen(); renderGraphBar(); },
    }, icon('down'));
    $('#graph-bar').classList.toggle('folded', !open);
    $('#graph-bar').replaceChildren(h('div', { class: 'bar-row' },
      // Left: the period (the lens on time).
      h('div', { class: 'bar-zone lens' },
        seg([['day', 'Day'], ['week', 'Week'], ['month', 'Month'], ['range', 'Range']], graph.kind, (k) => {
          if (k === 'range' && graph.kind !== 'range') {
            const [s, e] = graphRange();
            graph.from = ymd(s);
            graph.to = ymd(addDays(e, -1));
          } else if (k !== 'range' && graph.kind === 'range') {
            graph.anchor = fromYmd(graph.from);
          }
          graph.kind = k;
          renderGraphBar();
          loadGraph();
        }),
        graph.kind === 'range' && h('span', { class: 'range-pick' }, from, h('span', { class: 'dash' }, 'to'), to),
        // The arrow sits by the period picker; on the phone, at the end of that line.
        MOBILE && h('div', { class: 'bar-spacer' }), toggle),
      // Middle: how it is sliced (cluster by) and what joins in (show).
      open && h('div', { class: 'bar-zone slice' },
        h('span', { class: 'bar-label' }, 'Cluster by'),
        seg([['tags', 'Tags'], ['calendars', 'Sources'], ['days', 'Days']], graph.groupBy, (g) => { graph.groupBy = g; renderGraphBar(); loadGraph(); })),
      open && h('div', { class: 'bar-zone slice' },
        h('span', { class: 'bar-label' }, 'Show'),
        h('div', { class: 'chip-group' },
          chip('tasks', 'Tasks', 'Tasks that have no date'),
          chip('goals', 'Goals', 'Long-term goals: one node each, standing for all of its steps'),
          chip('notes', 'Notes', 'Notes written in Onyx'),
          chip('notion', 'Notion', 'Notion pages pinned to the globe'),
          chip('drive', 'Drive', 'Google Drive files pinned to the globe'),
          chip('web', 'Links', 'Web links pinned to the globe'),
          chip('local', 'Files', 'Files and folders from this PC pinned to the globe'),
          chip('email', 'Emails', 'Starred Gmail and flagged Outlook emails from these days'))),
      // Right: one menu for everything that adds an item.
      open && h('div', { class: 'bar-zone create' },
        h('button', { class: 'btn primary add-btn', title: 'Add a task, a note, a goal, a Notion page, a Drive file, a link or a file', onclick: newMenu }, icon('plus'), 'New'))));
  }

  function openGraph() {
    closePopover();
    closeDrawers();
    if (board.on) closeBoards();
    if (!graph.on) {
      const v = calendar.view.type;
      graph.kind = v === 'timeGridDay' ? 'day' : v === 'dayGridMonth' ? 'month' : 'week';
      graph.anchor = calendar.getDate();
      const [s, e] = graphRange();
      graph.from = ymd(s);
      graph.to = ymd(addDays(e, -1));
    }
    graph.on = true;
    $('#graph').hidden = false;
    if (!graph.view) {
      graph.view = OnyxGraph.create($('#graph-canvas'), { onPick: pickFromGraph, onMove: moveOnGlobe });
      // The globe centres between the toolbar and the footer, and follows them as they change.
      new ResizeObserver(fitGlobe).observe($('#graph-bar'));
      new ResizeObserver(fitGlobe).observe($('#graph'));
    }
    for (const b of document.querySelectorAll('[data-view]')) b.classList.remove('on');
    $('#globe-toggle').classList.add('on');
    $('#globe-toggle').title = 'Back to the calendar (G)';
    paintCalHome();
    $('#fab').title = 'New: a task, a note, a goal or a pin';
    renderGraphBar();
    loadGraph();
  }

  function closeGraph() {
    graph.on = false;
    $('#graph').hidden = true;
    $('#globe-toggle').classList.remove('on');
    $('#globe-toggle').title = 'Globe view (G)';
    paintCalHome();
    $('#fab').title = 'Add to your day';
    $('#range').textContent = calendar.view.title;
    for (const b of document.querySelectorAll('[data-view]')) b.classList.toggle('on', b.dataset.view === calendar.view.type);
    calendar.updateSize();
  }

  /** The Calendar button: back to the calendar from the globe, a board or a drawer. */
  function showCalendar() {
    closePopover();
    closeDrawers();
    if (board.on) closeBoards();
    if (graph.on) closeGraph();
    paintCalHome();
  }
  /** Lit while the calendar is what shows. */
  function paintCalHome() {
    $('#cal-home')?.classList.toggle('on', !graph.on && !board.on);
  }

  /** The globe button: flips between the globe and the calendar. */
  function toggleGlobe() {
    if (graph.on) closeGraph(); else openGraph();
  }

  // ------------------------------------------------------------ boards
  // Whiteboards for long, hard workflows, drawn by boards.js: steps, decisions, goals and sticky notes joined by
  // arrows. Pick a way at each decision and the route through the board lights up; Plan it puts the route's steps
  // in the calendar, each a block of its own: one after another from a time, or fitted into free time by Magic add.
  // Kept and synced with the rest of Onyx (src/main/boards.js); where each board was looked at is kept here only.

  // panel: the card picked, shown whole beside the board ('view'), or being changed there ('edit').
  const board = { on: false, all: [], cur: null, view: null, saveT: 0, route: true, dirty: false, panel: { id: null, mode: 'view' },
    // tool: what a press on the board does ('move', 'pen', 'eraser'); pen: the pencil's colour and size (this device's).
    tool: 'move', pen: { color: '#f1f1f4', size: 3 } };
  const readLocal = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } };
  const writeLocal = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* this visit only */ } };
  let boardCamT = 0;
  const STEP_LENGTHS = [15, 30, 45, 60, 90, 120, 180];
  const rangeTitle = () => (MOBILE ? shortTitle(calendar.view.currentStart, calendar.view.currentEnd, calendar.view.type) : calendar.view.title);
  const placedText = (p) => { const d = new Date(p.start); return `${d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}, ${fmtTime(d)}`; };

  async function openBoards(id) {
    closePopover();
    closeDrawers();
    if (graph.on) closeGraph();
    board.on = true;
    board.tool = 'move';
    { const p = readLocal('onyx.boardPen', null); if (p && /^#[0-9a-f]{6}$/i.test(p.color || '')) board.pen = { color: p.color.toLowerCase(), size: Math.max(1, Math.min(24, +p.size || 3)) }; }
    document.body.classList.add('board-on');
    document.body.classList.toggle('wb-folded', boardFolded());
    $('#board').hidden = false;
    $('#board-toggle').classList.add('on');
    $('#board-toggle').title = 'Back to the calendar (B)';
    paintCalHome();
    $('#fab').title = 'Add a step';
    try { board.all = await onyx.boards(); } catch (err) { fail(err); }
    if (!board.on) return; // closed while they loaded
    const want = id || readLocal('onyx.board', null);
    showBoard(board.all.find((b) => b.id === want) || board.all[0] || null);
  }

  function closeBoards() {
    flushBoard();
    board.on = false;
    hideCardPanel();
    paintMultiBar([]);
    document.body.classList.remove('board-on', 'wb-folded');
    $('#board').hidden = true;
    $('#board-toggle').classList.remove('on');
    $('#board-toggle').title = 'Boards (B)';
    paintCalHome();
    $('#fab').title = 'Add to your day';
    $('#range').textContent = rangeTitle();
    calendar.updateSize();
  }
  const toggleBoards = () => (board.on ? closeBoards() : openBoards());

  /** Saves the board a moment after the last change (and at once on leaving it). */
  function boardChanged() {
    board.dirty = true;
    clearTimeout(board.saveT);
    board.saveT = setTimeout(flushBoard, 700);
    paintBoardBar();
  }
  function flushBoard() {
    clearTimeout(board.saveT);
    if (!board.dirty || !board.cur) return;
    board.dirty = false;
    const b = board.cur;
    onyx.saveBoard(b).then((kept) => {
      const i = board.all.findIndex((x) => x.id === kept.id);
      if (i >= 0) board.all[i] = { ...board.all[i], updated: kept.updated, title: kept.title }; else board.all.unshift(kept);
    }).catch((err) => { board.dirty = true; fail(err); });
  }

  function showBoard(b) {
    flushBoard();
    paintMultiBar([]); // cards picked together on the last board are let go
    board.cur = b;
    const space = $('#board-space'), empty = $('#board-empty');
    $('#range').textContent = 'Boards'; // the board's own name is on its bar
    if (!b) {
      hideCardPanel();
      board.view?.destroy();
      board.view = null;
      space.replaceChildren();
      $('#board-bar').replaceChildren();
      empty.hidden = false;
      empty.replaceChildren(h('div', { class: 'wb-intro' },
        h('span', { class: 'wb-intro-ico' }, icon('board')),
        h('h3', null, 'Lay out a big job'),
        h('p', null, 'A board is a whiteboard for something long and hard: the steps, the goals, and the decisions where it could go more than one way. Pick a way at each decision, and Onyx shows the route through it. Then Plan it puts each step on the route in your calendar as a block of its own.'),
        h('div', { class: 'row' },
          h('button', { type: 'button', class: 'btn primary', onclick: () => makeBoard(false) }, icon('plus'), 'New board'),
          h('button', { type: 'button', class: 'btn', onclick: (e) => openListImport(e.currentTarget) }, 'From a list'),
          h('button', { type: 'button', class: 'btn', onclick: () => makeBoard(true) }, 'See an example'))));
      return;
    }
    empty.hidden = true;
    writeLocal('onyx.board', b.id);
    const cam = readLocal(`onyx.boardCam.${b.id}`, null);
    const opts = {
      board: b, cam, route: board.route,
      onChange: boardChanged,
      onOpen: (n) => openBoardCard(n),
      onOpenLink: (l, rect) => openBoardLink(l, rect),
      onDelete: (n) => deleteBoardCard(n),
      when: placedText,
      onCam: (c) => { clearTimeout(boardCamT); boardCamT = setTimeout(() => writeLocal(`onyx.boardCam.${board.cur?.id}`, c), 400); },
      onDraw: (r) => { board.lastRoute = r; paintBoardBar(); },
      // Several picked together (Shift): a bar over the board for all of them; moved, deleted, one Undo.
      onMulti: (list) => paintMultiBar(list),
      onDeleteMany: (list) => deleteBoardCards(list),
      onMovedMany: (spots) => {
        const b = board.cur;
        toast(`Moved ${spots.length} cards`, '', { label: 'Undo', run: () => { if (board.cur === b) board.view?.placeAt(spots); } });
      },
      // The card picked shows whole in the panel beside the board, with its options under it (boardQuick).
      onPick: (n) => boardPicked(n),
      onAddHere: (at, pt) => openBoardAdd({ getBoundingClientRect: () => ({ left: pt.x, right: pt.x, top: pt.y, bottom: pt.y, width: 0, height: 0 }) }, at),
    };
    if (board.view) board.view.setBoard(b, cam || { x: 40, y: 40, z: 1 });
    else board.view = OnyxBoards.mount(space, opts);
    Object.assign(board.view, { opts });
    board.view.setPen?.(board.pen);
    board.view.setTool?.(board.tool);
    paintBoardBar(true);
    boardHint();
    if (!cam && b.nodes.length) requestAnimationFrame(() => board.view?.fit());
  }

  /** How to use it, along the foot of the board, until it is closed. */
  function boardHint() {
    $('#board .wb-hint')?.remove();
    if (readLocal('onyx.boardHint', '') === 'done') return;
    const hint = h('div', { class: 'wb-hint' },
      h('span', null, MOBILE
        ? 'Tap a card to see all of it, tap again to change it. Press and hold a card to move it, or hold empty space to add one there. Drag a card’s + to join it to another.'
        : 'Click a card to see all of it beside the board, double-click to change it. Drag to move it (hold Ctrl to snap it to the grid); Shift and a drag picks several. Right-click empty space to add one there. Drag a card’s + to join it to another.'),
      h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Got it', title: 'Got it', onclick: () => { writeLocal('onyx.boardHint', 'done'); hint.remove(); } }, icon('x')));
    $('#board').append(hint);
  }

  async function makeBoard(example) {
    const b = OnyxBoards.newBoard('New board', example);
    if (!example) b.title = `Board ${board.all.length + 1}`;
    board.all.unshift(b);
    board.cur = b;
    board.dirty = true;
    flushBoard();
    showBoard(b);
    if (!example) { const n = board.view.add('goal'); openBoardCard(n); }
  }

  /**
   * Cards from a list (OnyxBoards.fromList): rows pasted from a spreadsheet, or one step a line. They go on this
   * board, below what it has, or on a new board with that name. One Undo takes them all back off
   * (a board made for them goes too). Returns how many cards were made.
   */
  function addFromList(text, { newTitle = null } = {}) {
    flushBoard(); // what is waiting on the board shown is kept before another is made
    let b = board.cur;
    const fresh = !!newTitle || !b;
    const left = !fresh && b.nodes.length ? Math.min(...b.nodes.map((n) => n.x)) : 40;
    const below = !fresh && b.nodes.length ? Math.max(...b.nodes.map((n) => n.y)) + 240 : 40;
    const made = OnyxBoards.fromList(text, { x0: left, y0: below });
    if (!made.nodes.length) { toast('Nothing to add there: paste rows from a spreadsheet, or one step a line.', 'warn'); return 0; }
    if (!fresh && b.nodes.length + made.nodes.length > 500) { toast('That is more cards than a board holds (500). Try a new board for it.', 'warn'); return 0; }
    if (fresh) {
      b = OnyxBoards.newBoard(newTitle || `Board ${board.all.length + 1}`);
      board.all.unshift(b);
    }
    b.nodes.push(...made.nodes);
    b.links.push(...made.links);
    board.cur = b;
    board.dirty = true;
    flushBoard();
    if (fresh) showBoard(b); else { board.view.draw(); }
    requestAnimationFrame(() => board.view?.fit());
    const ids = new Set(made.nodes.map((n) => n.id));
    const steps = made.nodes.filter(doableCard).length;
    const opts = made.nodes.filter((n) => n.kind === 'optional').length;
    // A row with more details than a card keeps is said, not cut without a word.
    const long = made.cut ? ` ${made.cut} row${made.cut === 1 ? ' had' : 's had'} more than ${OnyxBoards.MAX_NOTES.toLocaleString()} characters of details: only that much is on ${made.cut === 1 ? 'its card' : 'their cards'}.` : '';
    toast(`Added ${steps} step${steps === 1 ? '' : 's'}${opts ? ` (${opts} optional)` : ''}${made.nodes.length > steps ? ` under ${made.nodes.length - steps} heading${made.nodes.length - steps === 1 ? '' : 's'}` : ''} to "${b.title}".${long}`, long ? 'warn' : '', { label: 'Undo', run: async () => {
      if (fresh) {
        try { await onyx.deleteBoard(b.id); } catch (err) { fail(err); return; }
        board.all = board.all.filter((x) => x.id !== b.id);
        if (board.cur === b) { board.dirty = false; showBoard(board.all[0] || null); }
        return;
      }
      b.nodes = b.nodes.filter((n) => !ids.has(n.id));
      b.links = b.links.filter((l) => !ids.has(l.from) && !ids.has(l.to));
      if (board.cur === b) { boardChanged(); board.view.draw(); } else { board.dirty = false; onyx.saveBoard(b).catch(fail); }
    } });
    return made.nodes.length;
  }

  /** Paste a list: the box for it (from the boards menu, or an empty board), onto this board or as a new one. */
  function openListImport(anchor) {
    const area = h('textarea', { class: 'wb-list-in', rows: 9, spellcheck: false,
      placeholder: 'Paste rows from a spreadsheet, or one step a line.\n\nA line on its own in capitals, or ending with ":", starts a new column.' });
    const name = h('input', { type: 'text', maxLength: 120, placeholder: 'New board name', 'aria-label': 'New board name' });
    const go = (asNew) => {
      if (!area.value.trim()) { area.focus(); return; }
      if (addFromList(area.value, { newTitle: asNew ? (name.value.trim() || 'From a list') : null })) closePopover();
    };
    showPopover(anchor.getBoundingClientRect(), [h('div', { class: 'wb-menu wb-import' },
      h('h4', null, 'Add steps from a list'),
      h('p', { class: 'hint' }, 'Each row or line becomes a step, joined in order. In spreadsheet rows, a step number goes before the name, and the other cells become its details.'),
      area,
      board.cur && h('button', { type: 'button', class: 'btn primary', onclick: () => go(false) }, icon('plus'), `Add to "${board.cur.title}"`),
      h('div', { class: 'row' }, name, h('button', { type: 'button', class: board.cur ? 'btn' : 'btn primary', onclick: () => go(true) }, 'As a new board')))]);
    setTimeout(() => area.focus(), 30);
  }

  /** A board handed over in a link (onyx://board?title=…&text=…, the PC): made, shown, and one Undo away. */
  async function openBoardFromLink(d) {
    if (!d) return;
    if (d.error) { toast(d.error, 'error'); return; }
    if (!board.on) await openBoards();
    addFromList(d.text, { newTitle: d.title || 'From a link' });
  }

  // ---- drawing on a board: Move (pick and drag cards, move about), the pencil, the eraser, the pencil's colour from
  // a wheel (with its size), and undo for the drawing. The drawing is kept with the board (boards.js: strokes).

  const INK_SWATCHES = ['#f1f1f4', '#9d9da8', '#26262b', '#ff6b6b', '#ff9f4a', '#f5b83d', '#5fd38d', '#3fd0c9', '#4aa8ff', '#8b7cff', '#ff7eb6'];
  const INK_SIZES = [[2, 'Fine'], [3, 'Pen'], [6, 'Thick'], [12, 'Marker']];

  /** What a press on the board does now: 'move', 'pen' or 'eraser'. The bar's buttons show which. */
  function setBoardTool(t) {
    board.tool = ['pen', 'eraser'].includes(t) ? t : 'move';
    board.view?.setTool?.(board.tool);
    for (const b of document.querySelectorAll('#board-bar [data-tool]')) {
      b.classList.toggle('on', b.dataset.tool === board.tool);
      b.setAttribute('aria-pressed', String(b.dataset.tool === board.tool));
    }
    const undo = $('#board-bar .wb-ink-undo');
    if (undo) undo.hidden = board.tool === 'move';
    document.body.classList.toggle('wb-drawing', board.tool !== 'move');
  }

  function saveBoardPen(p) {
    board.pen = { ...board.pen, ...p };
    board.view?.setPen?.(board.pen);
    writeLocal('onyx.boardPen', board.pen);
    const sw = $('#board-bar .wb-ink-color');
    if (sw) sw.style.setProperty('--c', board.pen.color);
  }

  /** The bar's drawing tools: Move, Pencil, Eraser, the pencil's colour (opens the wheel) and undo. */
  function boardTools() {
    const tool = (t, ico, label, tip) => h('button', { type: 'button', class: `wb-tool${board.tool === t ? ' on' : ''}`, 'data-tool': t, title: tip, 'aria-label': label, 'aria-pressed': String(board.tool === t),
      onclick: () => setBoardTool(board.tool === t && t !== 'move' ? 'move' : t) }, icon(ico), h('span', { class: 'wb-tool-l' }, label));
    return h('div', { class: 'wb-tools', role: 'group', 'aria-label': 'Drawing' },
      tool('move', 'hand', 'Move', 'Pick, drag and open cards, and move about the board'),
      tool('pen', 'pencil', 'Pencil', 'Draw on the board (Escape to stop)'),
      tool('eraser', 'eraser', 'Eraser', 'Rub out what you drew (Escape to stop)'),
      h('button', { type: 'button', class: 'wb-ink-color', css: { '--c': board.pen.color }, title: 'The pencil’s colour and size', 'aria-label': 'Pencil colour',
        onclick: (e) => openInkColor(e.currentTarget) }),
      h('button', { type: 'button', class: 'icon-btn wb-ink-undo', hidden: board.tool === 'move', title: 'Undo the last line or rub-out', 'aria-label': 'Undo drawing',
        onclick: () => { if (!board.view?.undoInk?.()) toast('Nothing drawn to undo.'); } }, icon('undo')));
  }

  /**
   * The pencil's colour: a wheel (round it for the colour, in to the middle for paler), a slider for how dark,
   * ready-made colours, its size, and clearing the drawing. Picking a colour or a size takes up the pencil.
   */
  function openInkColor(anchor) {
    let { h: hue, s: sat, v: val } = OnyxBoards.hexToHsv(board.pen.color);
    const wheel = h('div', { class: 'wb-wheel', role: 'slider', 'aria-label': 'Colour wheel', tabindex: '0' });
    const shade = h('div', { class: 'wb-wheel-shade' });
    const dot = h('div', { class: 'wb-wheel-dot' });
    wheel.append(shade, dot);
    const dark = h('input', { type: 'range', min: 5, max: 100, value: Math.round(val * 100), class: 'wb-dark', 'aria-label': 'How dark' });
    const preview = h('span', { class: 'wb-ink-preview' });
    const hex = h('input', { type: 'text', class: 'wb-ink-hex', maxLength: 7, spellcheck: false, 'aria-label': 'Colour code' });
    const sizes = h('div', { class: 'wb-ink-sizes', role: 'radiogroup', 'aria-label': 'Size' });
    const swatches = h('div', { class: 'wb-ink-swatches' });
    const paint = (from) => {
      const c = OnyxBoards.hsvToHex(hue, sat, val);
      const R = 84, rad = (hue * Math.PI) / 180;
      dot.style.left = `${R + Math.cos(rad) * sat * R}px`;
      dot.style.top = `${R + Math.sin(rad) * sat * R}px`;
      dot.style.background = c;
      shade.style.opacity = String(1 - val);
      dark.style.setProperty('--full', OnyxBoards.hsvToHex(hue, sat, 1));
      preview.style.background = c;
      if (from !== 'hex') hex.value = c;
      swatches.replaceChildren(...INK_SWATCHES.map((x) => h('button', { type: 'button', class: `wb-swatch${x === c ? ' on' : ''}`, css: { '--c': x }, 'aria-label': x, title: x,
        onclick: () => { ({ h: hue, s: sat, v: val } = OnyxBoards.hexToHsv(x)); dark.value = Math.round(val * 100); pick(); } })));
      sizes.replaceChildren(...INK_SIZES.map(([n, label]) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(board.pen.size === n), class: `wb-size${board.pen.size === n ? ' on' : ''}`,
        onclick: () => { saveBoardPen({ size: n }); if (board.tool !== 'pen') setBoardTool('pen'); paint(); } },
      h('i', { css: { width: `${Math.max(3, n + 2)}px`, height: `${Math.max(3, n + 2)}px`, background: c } }), label)));
    };
    const pick = (from) => {
      saveBoardPen({ color: OnyxBoards.hsvToHex(hue, sat, val) });
      if (board.tool !== 'pen') setBoardTool('pen');
      paint(from);
    };
    const at = (e) => {
      const r = wheel.getBoundingClientRect(), R = r.width / 2;
      const dx = e.clientX - r.left - R, dy = e.clientY - r.top - R;
      hue = Math.round(((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360);
      sat = Math.min(1, Math.hypot(dx, dy) / R);
      if (val < 0.2) { val = 1; dark.value = 100; } // a colour picked off the wheel shows, not black
      pick();
    };
    wheel.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try { wheel.setPointerCapture(e.pointerId); } catch { /* not a live pointer */ }
      at(e);
      const move = (ev) => at(ev);
      wheel.addEventListener('pointermove', move);
      wheel.addEventListener('pointerup', () => wheel.removeEventListener('pointermove', move), { once: true });
    });
    wheel.addEventListener('keydown', (e) => {
      const step = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, 0.05], ArrowDown: [0, -0.05] }[e.key];
      if (!step) return;
      e.preventDefault();
      hue = (hue + step[0] + 360) % 360;
      sat = Math.max(0, Math.min(1, sat + step[1]));
      pick();
    });
    dark.addEventListener('input', () => { val = +dark.value / 100; pick(); });
    hex.addEventListener('input', () => {
      const v = hex.value.trim();
      if (!/^#?[0-9a-f]{6}$/i.test(v)) return;
      ({ h: hue, s: sat, v: val } = OnyxBoards.hexToHsv(v.startsWith('#') ? v : `#${v}`));
      dark.value = Math.round(val * 100);
      pick('hex');
    });
    let sure = false;
    const clear = h('button', { type: 'button', class: 'btn ghost danger wb-ink-clear', onclick: () => {
      if (!board.view?.inkCount?.()) { toast('Nothing drawn on this board.'); return; }
      if (!sure) { sure = true; clear.textContent = 'Sure? Clear the drawing'; return; }
      board.view.clearInk();
      closePopover();
      toast('Drawing cleared', '', { label: 'Undo', run: () => board.view?.undoInk?.() });
    } }, icon('trash'), 'Clear the drawing');
    showPopover(anchor.getBoundingClientRect(), [h('div', { class: 'wb-menu wb-ink-pop' },
      h('h4', null, 'Pencil'),
      h('div', { class: 'wb-ink-row' }, wheel,
        h('div', { class: 'wb-ink-side' }, h('div', { class: 'wb-ink-now' }, preview, hex), h('label', { class: 'wb-ink-lbl' }, 'Darker', dark), sizes)),
      swatches,
      clear)]);
    paint();
  }

  // The kinds of card, in the order they are offered (the bar's buttons, the Add menu).
  const BOARD_KINDS = ['step', 'optional', 'decision', 'goal', 'note'];
  // A card that has a length and can go to the calendar: a step, or an optional step (once it is to be run).
  const doableCard = (n) => n?.kind === 'step' || n?.kind === 'optional';

  /**
   * The phone's board bar folded away (1.135.0): only the board's name, the tools and a button to unfold it,
   * one slim row, with the Now / Next strip hidden too, so the board has the screen. Folded unless unfolded
   * before (kept on this phone).
   */
  const boardFolded = () => readLocal('onyx.boardFolded', true) !== false;
  function foldBoardBar(v) {
    writeLocal('onyx.boardFolded', !!v);
    document.body.classList.toggle('wb-folded', !!v);
    paintBoardBar(true);
  }

  /** The bar over the board: which board, adding cards, the route, and Plan it. */
  function paintBoardBar(full) {
    const bar = $('#board-bar'), b = board.cur;
    if (!b || !board.view) return;
    const steps = OnyxBoards.planSteps(b).filter((n) => !n.done);
    const mins = steps.reduce((t, n) => t + (Number(n.minutes) || 30), 0);
    const asks = board.lastRoute?.pending?.length || 0; // optional steps not yet run, skipped or dropped
    const open = (board.lastRoute?.open.length || 0) + asks;
    const decide = board.lastRoute?.open.length || 0;
    const sum = [steps.length ? `${steps.length} step${steps.length > 1 ? 's' : ''} on the route · ${OnyxBoards.lengthText(mins)}` : 'No steps on the route yet',
      decide ? `${decide} decision${decide > 1 ? 's' : ''} to make` : '', asks ? `${asks} optional step${asks > 1 ? 's' : ''} to decide on` : ''].filter(Boolean).join(' · ');
    if (!full && bar.querySelector('.wb-sum')) {
      bar.querySelector('.wb-sum').textContent = sum;
      bar.querySelector('.wb-sum').classList.toggle('warn', !!open);
      bar.querySelector('.wb-name-t').textContent = b.title;
      return;
    }
    const addBtn = (kind) => h('button', { type: 'button', class: `btn wb-add k-${kind}`, title: `Add a ${OnyxBoards.KINDS[kind].label.toLowerCase()}`,
      onclick: () => { const n = board.view.add(kind); openBoardCard(n); } }, h('span', { class: 'wb-add-ico', 'aria-hidden': 'true' }, OnyxBoards.KINDS[kind].icon), OnyxBoards.KINDS[kind].label);
    bar.replaceChildren(
      h('button', { type: 'button', class: 'btn wb-name', title: 'Your boards', onclick: (e) => openBoardsMenu(e.currentTarget) }, icon('board'), h('span', { class: 'wb-name-t' }, b.title), icon('down')),
      h('div', { class: 'wb-adds' }, ...BOARD_KINDS.map(addBtn)),
      boardTools(),
      h('button', { type: 'button', class: 'btn wb-add-menu', onclick: (e) => openBoardAdd(e.currentTarget) }, icon('plus'), 'Add'),
      h('span', { class: `wb-sum${open ? ' warn' : ''}` }, sum),
      h('div', { class: 'grow' }),
      h('label', { class: 'wb-route', title: 'Dim what is off the route' }, toggle(board.route, (v) => { board.route = v; board.view.setRoute(v); }), h('span', null, 'Route')),
      h('div', { class: 'wb-zoom' },
        h('button', { type: 'button', class: 'icon-btn', title: 'Zoom out', 'aria-label': 'Zoom out', onclick: () => board.view.zoom(1 / 1.25) }, '−'),
        h('button', { type: 'button', class: 'icon-btn', title: 'See all of it', 'aria-label': 'See all of it', onclick: () => board.view.fit() }, icon('target')),
        h('button', { type: 'button', class: 'icon-btn', title: 'Zoom in', 'aria-label': 'Zoom in', onclick: () => board.view.zoom(1.25) }, '+')),
      h('button', { type: 'button', class: 'btn primary wb-plan', onclick: (e) => planBoard(e.currentTarget) }, icon('calendar'), 'Plan it'),
      h('button', { type: 'button', class: `icon-btn wb-fold mobile-only${boardFolded() ? ' folded' : ''}`,
        title: boardFolded() ? 'Show the bar' : 'Hide the bar', 'aria-label': boardFolded() ? 'Show the bar' : 'Hide the bar', 'aria-expanded': String(!boardFolded()),
        onclick: () => foldBoardBar(!boardFolded()) }, icon('down')));
  }

  /**
   * The quick options over the card picked: open it, the next step (a decision's next way), done, the calendar,
   * a copy, delete; a note's colour. Each does it at once.
   */
  function boardQuick(n) {
    const b = board.cur;
    const redraw = () => { boardChanged(); board.view.draw(); };
    const btn = (ico, label, run, cls = '') => h('button', { type: 'button', class: `wb-q${cls ? ` ${cls}` : ''}`, title: label, 'aria-label': label, onclick: (e) => { e.stopPropagation(); run(); } },
      typeof ico === 'string' ? icon(ico) : ico, h('span', null, label));
    const kids = [];
    // A step's first option: just this one block into the calendar (in it already: when, and again if wanted).
    if (doableCard(n)) {
      kids.push(btn('calendar', n.placed ? 'In calendar' : 'Add to calendar', () => planStep(n, cardOf(n)), n.placed ? 'cal booked' : 'cal'));
    }
    kids.push(btn('pencil', 'Edit', () => openBoardCard(n)));
    if (n.kind !== 'note') {
      kids.push(btn('plus', n.kind === 'decision' ? 'Add a way' : 'Next', () => { const next = board.view.after(n.id); openBoardCard(next); }));
    }
    kids.push(btn('check', n.done ? 'Not done' : n.kind === 'goal' ? 'Reached' : 'Done', () => { n.done = !n.done; redraw(); }, n.done ? 'on' : ''));
    if (n.kind === 'note') {
      const i = OnyxBoards.NOTE_COLORS.indexOf(n.color);
      kids.push(btn(h('span', { class: 'wb-q-dot', css: { '--c': n.color || OnyxBoards.NOTE_COLORS[0] } }), 'Colour', () => {
        n.color = OnyxBoards.NOTE_COLORS[(i + 1) % OnyxBoards.NOTE_COLORS.length];
        redraw();
      }));
    }
    kids.push(btn('copy', 'Copy', () => {
      const copy = { ...structuredClone(n), id: OnyxBoards.newId('n'), x: n.x + 30, y: n.y + 30 };
      delete copy.placed;
      delete copy.chosen; // its ways are the original's
      delete copy.choice; // an optional step's copy waits for its own call
      b.nodes.push(copy);
      boardChanged();
      board.view.select(copy.id);
    }));
    kids.push(btn('trash', 'Delete', () => deleteBoardCard(n), 'danger'));
    return h('div', { class: 'wb-q-row' }, kids);
  }

  /** What to add: from the bar's Add (the phone), or pressed and held (right-clicked) on the board, put there. */
  function openBoardAdd(anchor, at = null) {
    showPopover(anchor.getBoundingClientRect(), [h('div', { class: 'wb-menu' },
      h('h4', null, at ? 'Add here' : 'Add to the board'),
      ...BOARD_KINDS.map((k) => h('button', { type: 'button', class: `wb-menu-row k-${k}`, onclick: () => {
        closePopover();
        const n = board.view.add(k, at && { x: at.x - OnyxBoards.KINDS[k].w / 2, y: at.y - 30 });
        openBoardCard(n);
      } },
        h('span', { class: 'wb-add-ico', 'aria-hidden': 'true' }, OnyxBoards.KINDS[k].icon),
        h('span', null, h('b', null, OnyxBoards.KINDS[k].label), h('small', null, {
          step: 'Something to do, with how long it takes',
          optional: 'A step you might do: run it, skip it this time, or drop it',
          decision: 'A question with more than one way to go',
          goal: 'Where it is all heading, or a milestone',
          note: 'A sticky note, never planned',
        }[k]))))) ]);
  }

  /** The boards: open another, rename this one, make a new one, or delete this one. */
  function openBoardsMenu(anchor) {
    const b = board.cur;
    let sure = false;
    const name = h('input', { type: 'text', value: b.title, maxLength: 120, 'aria-label': 'Board name',
      oninput: (e) => { b.title = e.target.value.trim() || 'Untitled board'; boardChanged(); } });
    const del = h('button', { type: 'button', class: 'btn ghost danger', onclick: async () => {
      if (!sure) { sure = true; del.textContent = 'Sure? Delete it'; return; }
      closePopover();
      try { await onyx.deleteBoard(b.id); } catch (err) { fail(err); return; }
      board.dirty = false;
      board.all = board.all.filter((x) => x.id !== b.id);
      showBoard(board.all[0] || null);
      toast(`Deleted "${b.title}"`);
    } }, 'Delete this board');
    showPopover(anchor.getBoundingClientRect(), [h('div', { class: 'wb-menu' },
      h('label', { class: 'le-lbl' }, 'Name', name),
      board.all.length > 1 && h('h4', null, 'Your boards'),
      board.all.length > 1 && h('div', { class: 'wb-list' }, board.all.filter((x) => x.id !== b.id).map((x) => h('button', { type: 'button', class: 'wb-list-row', onclick: () => { closePopover(); showBoard(x); } },
        h('b', null, x.title), h('small', null, `${x.nodes?.length || 0} cards`)))),
      h('div', { class: 'row' },
        h('button', { type: 'button', class: 'btn', onclick: () => { closePopover(); makeBoard(false); } }, icon('plus'), 'New board'),
        h('button', { type: 'button', class: 'btn', onclick: () => { closePopover(); openListImport(anchor); } }, 'From a list'),
        h('button', { type: 'button', class: 'btn ghost', onclick: () => { closePopover(); makeBoard(true); } }, 'Example')),
      del)]);
    setTimeout(() => name.select(), 30);
  }

  /** A card's editor: what it is, its name and details, and for a step how long it takes; for a decision its ways. */
  // ---- the card picked, in the panel beside the board (a sheet along the bottom on the phone). Picked, it shows
  // all of the card: its name in full, its length and where it stands, and every detail, a spreadsheet's columns
  // each under its own heading ("Who", "What to do"…), with the card's options at the foot (boardQuick). Opened
  // (a double-click, a second tap, Edit), the same panel is where it is changed, with room to write.

  /** A card's details as sections: a paragraph that starts "Label: " (a spreadsheet's column) under that label. */
  function cardSections(text) {
    return String(text || '').replace(/\r\n?/g, '\n').split(/\n{2,}/).map((p) => p.trim()).filter(Boolean).map((p) => {
      const m = /^([^\n:]{1,32}):[ \t]+([\s\S]+)$/.exec(p);
      return m ? { label: m[1].trim(), body: m[2].trim() } : { label: '', body: p };
    });
  }

  const panelEl = () => $('#board-panel');
  function hideCardPanel() {
    board.panel = { id: null, mode: 'view' };
    const p = panelEl();
    if (!p) return;
    p.hidden = true;
    p.replaceChildren();
    document.body.classList.remove('wb-panel-on');
  }

  /** The canvas picked a card (or none): it shows whole in the panel, unless that card is being changed there. */
  function boardPicked(n) {
    if (!board.on) return;
    if (!n) { hideCardPanel(); return; }
    if (board.panel.mode === 'edit' && board.panel.id === n.id) return; // being typed in: left as it is
    showCardPanel(n);
  }

  /** The panel's frame: a handle to make it wider (the PC), the card's kind, the contents, and its foot. */
  function panelFrame(n, head, body, foot, mode) {
    const p = panelEl();
    const k = OnyxBoards.KINDS[n.kind] || OnyxBoards.KINDS.step;
    const close = h('button', { type: 'button', class: 'icon-btn wb-p-close', title: mode === 'edit' ? 'Done changing it' : 'Close', 'aria-label': 'Close',
      onclick: () => { if (mode === 'edit') { board.panel = { id: n.id, mode: 'view' }; showCardPanel(n); } else board.view?.select(null); } }, icon('x'));
    const grip = !MOBILE && h('div', { class: 'wb-p-grip', title: 'Drag to make it wider or narrower', 'aria-hidden': 'true' });
    if (grip) {
      grip.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        grip.setPointerCapture(e.pointerId);
        const x0 = e.clientX, w0 = p.offsetWidth;
        const move = (ev) => { p.style.width = `${Math.max(300, Math.min(Math.round(innerWidth * 0.7), w0 + (x0 - ev.clientX)))}px`; };
        const up = () => { grip.removeEventListener('pointermove', move); writeLocal('onyx.boardPanelW', p.offsetWidth); board.view?.reveal?.(n.id); };
        grip.addEventListener('pointermove', move);
        grip.addEventListener('pointerup', up, { once: true });
      });
    }
    p.className = `wb-panel k-${n.kind} ${mode}`;
    p.style.setProperty('--k', { step: '#9fb6ff', optional: '#c3a6ff', decision: '#f5b83d', goal: '#6fdc8c', note: n.color || OnyxBoards.NOTE_COLORS[0] }[n.kind] || '#9fb6ff');
    if (!MOBILE) { const w = Number(readLocal('onyx.boardPanelW', 0)); if (w >= 300) p.style.width = `${Math.min(w, Math.round(innerWidth * 0.7))}px`; }
    p.replaceChildren(...[grip,
      h('div', { class: 'wb-p-head' }, h('span', { class: 'wb-p-kind' }, `${k.icon} ${k.label}`), ...head, h('div', { class: 'grow' }), close),
      h('div', { class: 'wb-p-body' }, ...body),
      foot && h('div', { class: 'wb-p-foot' }, foot)].filter(Boolean));
    // Escape: out of changing it, or (reading it) the card is put down.
    p.onkeydown = (e) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      if (mode === 'edit') { board.panel = { id: n.id, mode: 'view' }; showCardPanel(n); } else board.view?.select(null);
    };
    const opening = p.hidden;
    // Shown again for the same card (the board drawn again: a way picked, a box ticked): the view stays where it is.
    const fresh = opening || p.dataset.card !== n.id || p.dataset.mode !== mode;
    p.dataset.card = n.id;
    p.dataset.mode = mode;
    p.hidden = false;
    document.body.classList.add('wb-panel-on');
    // The card stays in sight beside it (or above the phone's sheet), when the panel opens on it.
    if (fresh) requestAnimationFrame(() => board.view?.reveal?.(n.id, { bottom: MOBILE ? p.offsetHeight : 0 }));
    if (opening) p.scrollTop = 0;
  }

  /**
   * An optional step's call, in its panel: run it (it goes to the calendar with Plan it), skip it this time, or
   * drop it. The one picked, again: no call yet. `after` keeps and draws it.
   */
  function optionalCall(n, after) {
    const hint = { run: 'It is on the route, and Plan it puts it in your calendar.', skip: 'Left out this time. The route goes on past it.', drop: 'Dropped: left out. The route goes on past it.' };
    return h('div', { class: 'wb-p-ways wb-p-opts' },
      h('div', { class: 'wb-p-label' }, n.choice ? 'This time' : 'Run it this time?'),
      h('div', { class: 'wb-p-opt-row' }, Object.entries(OnyxBoards.CHOICES).map(([key, label]) => h('button', {
        type: 'button', class: `wb-p-opt o-${key}${n.choice === key ? ' on' : ''}`, 'aria-pressed': String(n.choice === key),
        title: n.choice === key ? 'Tap again to undecide' : label,
        onclick: () => { if (n.choice === key) delete n.choice; else n.choice = key; after(); },
      }, label))),
      h('small', { class: 'wb-p-opt-hint' }, n.choice ? hint[n.choice] : 'Not decided yet: Plan it leaves it out until you pick Run it.'));
  }

  /** All of a card, to read: its name in full, its chips, a decision's ways, and its details under their headings. */
  function showCardPanel(n) {
    board.panel = { id: n.id, mode: 'view' };
    const b = board.cur;
    const k = OnyxBoards.KINDS[n.kind] || OnyxBoards.KINDS.step;
    const chips = [];
    if (doableCard(n) && n.minutes) chips.push(h('span', { class: 'wb-p-chip' }, icon('clock'), OnyxBoards.lengthText(n.minutes)));
    if (n.done) chips.push(h('span', { class: 'wb-p-chip ok' }, icon('check'), n.kind === 'goal' ? 'Reached' : 'Done'));
    const body = [h('h3', { class: `wb-p-title${n.title ? '' : ' empty'}` }, n.title || k.empty)];
    if (n.placed) body.push(h('p', { class: 'wb-placed' }, icon('calendar'), `In your calendar: ${placedText(n.placed)}`));
    if (n.kind === 'optional') body.push(optionalCall(n, () => { boardChanged(); board.view.draw(); }));
    if (n.kind === 'decision') {
      const outs = b.links.filter((l) => l.from === n.id);
      body.push(h('div', { class: 'wb-p-ways' }, h('div', { class: 'wb-p-label' }, outs.length ? (n.chosen ? 'Taking' : 'Which way?') : 'The ways it can go'),
        outs.length ? outs.map((l) => {
          const to = b.nodes.find((x) => x.id === l.to);
          return h('button', { type: 'button', class: `wb-p-way${n.chosen === l.id ? ' on' : ''}`, 'aria-pressed': String(n.chosen === l.id), title: n.chosen === l.id ? 'Undecide' : 'Take this way',
            onclick: () => { n.chosen = n.chosen === l.id ? null : l.id; boardChanged(); board.view.draw(); } },
          h('b', null, l.label || 'Branch'), h('small', null, `→ ${to?.title || 'Untitled'}`));
        }) : h('p', { class: 'wb-p-none' }, 'None yet. Edit it to add the ways, or drag its + to another card.')));
    }
    const parts = cardSections(n.notes);
    if (parts.length) {
      body.push(h('div', { class: 'wb-p-details' }, parts.map((x) => h('section', { class: 'wb-p-sec' },
        x.label && h('div', { class: 'wb-p-label' }, x.label), h('div', { class: 'wb-p-text' }, x.body)))));
      const urls = linksIn(n.notes || '');
      if (urls.length) body.push(h('div', { class: 'wb-p-links' }, urls.slice(0, 6).map((u) => h('button', { type: 'button', class: 'btn link-open', title: u, onclick: () => onyx.open(u) }, icon('link'), `Open ${hostOf(u)}`))));
    } else {
      body.push(h('p', { class: 'wb-p-none' }, n.kind === 'note' ? 'Nothing written on it yet.' : 'No details yet.',
        ' ', h('button', { type: 'button', class: 'link-btn inline', onclick: () => openBoardCard(n) }, 'Add them')));
    }
    panelFrame(n, chips, body, boardQuick(n), 'view');
  }

  /** A card opened: changed in the panel (its kind, name, length, ways, colour, details), each change kept at once. */
  function openBoardCard(n) {
    if (!n) return;
    const b = board.cur;
    const redraw = () => { boardChanged(); board.view.draw(); };
    const grow = (ta) => { ta.style.height = 'auto'; ta.style.height = `${ta.scrollHeight + 2}px`; };
    const draw = () => {
      const k = OnyxBoards.KINDS[n.kind];
      const title = h('textarea', { class: 'wb-p-name', rows: 1, maxLength: 300, placeholder: k.empty, spellcheck: true, value: n.title, 'aria-label': 'Name',
        oninput: (e) => { n.title = e.target.value.replace(/\n+/g, ' '); grow(e.target); redraw(); },
        onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); notes.focus(); } } });
      const kinds = h('div', { class: 'le-kinds', role: 'radiogroup', 'aria-label': 'What it is' }, Object.entries(OnyxBoards.KINDS).map(([key, v]) => h('button', {
        type: 'button', role: 'radio', 'aria-checked': String(n.kind === key), class: `le-kind${n.kind === key ? ' on' : ''}`,
        onclick: () => { if (n.kind === key) return; n.kind = key; if (doableCard(n) && !n.minutes) n.minutes = 30; if (key === 'note' && !n.color) n.color = OnyxBoards.NOTE_COLORS[0]; redraw(); draw(); },
      }, `${v.icon} ${v.label}`)));
      const parts = [kinds, title];
      if (n.kind === 'optional') parts.push(optionalCall(n, () => { redraw(); draw(); }));
      if (doableCard(n)) {
        const custom = h('input', { type: 'number', min: 5, max: 720, step: 5, value: n.minutes || 30, class: 'wb-mins', 'aria-label': 'Minutes',
          onchange: (e) => { n.minutes = Math.max(5, Math.min(720, Math.round(+e.target.value || 30))); redraw(); draw(); } });
        parts.push(h('div', { class: 'wb-field' }, h('span', null, 'How long'),
          h('div', { class: 'nm-timers' }, STEP_LENGTHS.map((m) => h('button', { type: 'button', class: `nm-timer${n.minutes === m ? ' on' : ''}`, onclick: () => { n.minutes = m; redraw(); draw(); } }, OnyxBoards.lengthText(m))),
            h('label', { class: 'wb-mins-l' }, custom, 'min'))));
      }
      if (n.kind === 'decision') {
        const outs = b.links.filter((l) => l.from === n.id);
        parts.push(h('div', { class: 'wb-field col' }, h('span', null, outs.length ? 'The ways it can go (pick the one you are taking)' : 'The ways it can go'),
          ...outs.map((l) => {
            const to = b.nodes.find((x) => x.id === l.to);
            return h('div', { class: `wb-branch-row${n.chosen === l.id ? ' on' : ''}` },
              h('button', { type: 'button', role: 'radio', 'aria-checked': String(n.chosen === l.id), class: 'wb-pick', title: 'Take this way',
                onclick: () => { n.chosen = n.chosen === l.id ? null : l.id; redraw(); draw(); } }),
              h('input', { type: 'text', value: l.label, maxLength: 80, placeholder: 'Name this way', 'aria-label': 'Name of this way', oninput: (e) => { l.label = e.target.value; redraw(); } }),
              h('small', null, `→ ${to?.title || 'Untitled'}`),
              h('button', { type: 'button', class: 'icon-btn', title: 'Remove this way', 'aria-label': 'Remove this way', onclick: () => {
                b.links = b.links.filter((x) => x.id !== l.id);
                if (n.chosen === l.id) n.chosen = null;
                redraw(); draw();
              } }, icon('x')));
          }),
          h('button', { type: 'button', class: 'btn', onclick: () => { const next = board.view.after(n.id); openBoardCard(next); } }, icon('plus'), 'Add a way')));
      }
      if (n.kind === 'note') {
        parts.push(h('div', { class: 'wb-colors', role: 'radiogroup', 'aria-label': 'Colour' }, OnyxBoards.NOTE_COLORS.map((c) => h('button', {
          type: 'button', role: 'radio', 'aria-checked': String(n.color === c), class: `wb-color${n.color === c ? ' on' : ''}`, css: { '--c': c }, 'aria-label': c,
          onclick: () => { n.color = c; redraw(); draw(); } }))));
      }
      // The details: room to write. A blank line between parts keeps each under its own heading when read.
      // How much is written, once it is long: past the most a card keeps, the board is not saved (nothing is cut).
      const count = h('small', { class: 'wb-notes-count', 'aria-live': 'polite' });
      const counted = () => {
        const len = (n.notes || '').length, max = OnyxBoards.MAX_NOTES;
        count.hidden = len < max * 0.8;
        count.classList.toggle('warn', len > max);
        count.textContent = len > max
          ? `${(len - max).toLocaleString()} characters too many: a card keeps up to ${max.toLocaleString()}. The board is not saved until it is shorter.`
          : `${len.toLocaleString()} of ${max.toLocaleString()} characters`;
      };
      const notes = h('textarea', { class: 'wb-notes', placeholder: n.kind === 'note' ? 'Write the note' : 'Details, links, what done looks like.\n\nWho: …\n\nWhat to do: …', value: n.notes || '', spellcheck: (n.notes || '').length < 20000, 'aria-label': 'Details',
        oninput: (e) => { n.notes = e.target.value; counted(); redraw(); } });
      counted();
      parts.push(h('label', { class: 'wb-field wb-notes-f' }, h('span', null, n.kind === 'note' ? 'The note' : 'Details'), notes, count));
      parts.push(h('label', { class: 'wb-done' }, toggle(!!n.done, (v) => { n.done = v; redraw(); }), h('span', null, n.kind === 'goal' ? 'Reached' : 'Done')));
      if (n.placed) parts.push(h('p', { class: 'wb-placed' }, `In your calendar: ${placedText(n.placed)}`));
      const foot = h('div', { class: 'pop-actions' },
        h('button', { type: 'button', class: 'btn ghost danger', onclick: () => { hideCardPanel(); deleteBoardCard(n); } }, icon('trash'), 'Delete'),
        h('div', { class: 'grow' }),
        doableCard(n) && h('button', { type: 'button', class: 'btn', title: 'Put just this step in your calendar', onclick: () => {
          planStep(n, cardOf(n));
        } }, icon('calendar'), 'Add to calendar'),
        h('button', { type: 'button', class: 'btn primary', onclick: () => { board.panel = { id: n.id, mode: 'view' }; showCardPanel(n); } }, 'Save'));
      panelFrame(n, [h('span', { class: 'wb-p-editing' }, 'Changing it')], [h('div', { class: `wb-edit k-${n.kind}` }, ...parts)], foot, 'edit');
      grow(title);
      setTimeout(() => (n.title ? null : title.focus()), 30);
    };
    // Changed in the panel: the canvas's redraws leave it as it is while it is typed in.
    board.panel = { id: n.id, mode: 'edit' };
    if (board.view.selected?.()?.id !== n.id) board.view.select(n.id);
    draw();
  }

  /**
   * The bar over the board while several cards are picked together (Shift and a drag, or Shift+click): how many, and
   * for all of them at once: tick them off (or untick), delete them, or let them go.
   */
  function paintMultiBar(list) {
    let bar = $('#board-main .wb-multi');
    if (!list?.length) { bar?.remove(); return; }
    if (!bar) { bar = h('div', { class: 'wb-multi', role: 'toolbar', 'aria-label': 'Cards picked' }); $('#board-main').append(bar); }
    const allDone = list.every((n) => n.done);
    bar.replaceChildren(
      h('b', null, `${list.length} card${list.length > 1 ? 's' : ''} picked`),
      h('small', null, 'Drag one to move them all'),
      h('button', { type: 'button', class: 'btn', onclick: () => {
        for (const n of list) n.done = !allDone;
        boardChanged();
        board.view.draw();
        paintMultiBar(board.view.picked());
      } }, icon('check'), allDone ? 'Untick them' : 'Tick them off'),
      h('button', { type: 'button', class: 'btn ghost danger', onclick: () => deleteBoardCards(list) }, icon('trash'), 'Delete'),
      h('button', { type: 'button', class: 'icon-btn', title: 'Let them go (Esc)', 'aria-label': 'Let them go', onclick: () => board.view.clearPicked() }, icon('x')));
  }

  /** Takes several cards off the board at once, with their arrows; one Undo puts them all back. */
  function deleteBoardCards(list) {
    const b = board.cur;
    if (!b || !list?.length) return;
    if (list.length === 1) { deleteBoardCard(list[0]); return; }
    const ids = new Set(list.map((n) => n.id));
    const before = { nodes: structuredClone(b.nodes), links: structuredClone(b.links) };
    b.links = b.links.filter((l) => !ids.has(l.from) && !ids.has(l.to));
    b.nodes = b.nodes.filter((x) => !ids.has(x.id));
    for (const x of b.nodes) if (x.chosen && !b.links.some((l) => l.id === x.chosen)) x.chosen = null;
    boardChanged();
    board.view.draw();
    paintMultiBar([]);
    toast(`Deleted ${list.length} cards`, '', { label: 'Undo', run: () => { if (board.cur !== b) return; Object.assign(b, before); boardChanged(); board.view.draw(); } });
  }

  /** Takes a card off the board, with the arrows to and from it; Undo puts them back. */
  function deleteBoardCard(n) {
    const b = board.cur;
    if (!b || !n) return;
    const before = { nodes: structuredClone(b.nodes), links: structuredClone(b.links) };
    b.links = b.links.filter((l) => l.from !== n.id && l.to !== n.id);
    b.nodes = b.nodes.filter((x) => x.id !== n.id);
    for (const x of b.nodes) if (x.chosen && !b.links.some((l) => l.id === x.chosen)) x.chosen = null;
    boardChanged();
    board.view.draw();
    toast(`Deleted "${n.title || OnyxBoards.KINDS[n.kind].empty}"`, '', { label: 'Undo', run: () => { if (board.cur !== b) return; Object.assign(b, before); boardChanged(); board.view.draw(); } });
  }

  /** An arrow: its name (a decision's way), taking it, or taking it away. */
  function openBoardLink(l, rect) {
    const b = board.cur;
    const from = b.nodes.find((x) => x.id === l.from);
    if (!l || !from) return;
    const redraw = () => { boardChanged(); board.view.draw(); };
    const label = h('input', { type: 'text', value: l.label, maxLength: 80, placeholder: from.kind === 'decision' ? 'Name this way (Yes, No, Rent…)' : 'A label (optional)',
      oninput: (e) => { l.label = e.target.value; redraw(); }, onkeydown: (e) => { if (e.key === 'Enter') closePopover(); } });
    showPopover(rect, [h('div', { class: 'wb-menu' },
      h('label', { class: 'le-lbl' }, from.kind === 'decision' ? `A way from "${from.title || 'the decision'}"` : 'Arrow', label),
      h('div', { class: 'row' },
        from.kind === 'decision' && h('button', { type: 'button', class: `btn${from.chosen === l.id ? '' : ' primary'}`, onclick: () => { from.chosen = from.chosen === l.id ? null : l.id; redraw(); closePopover(); } },
          from.chosen === l.id ? 'Undecide' : 'Take this way'),
        h('button', { type: 'button', class: 'btn ghost danger', onclick: () => {
          b.links = b.links.filter((x) => x.id !== l.id);
          if (from.chosen === l.id) from.chosen = null;
          redraw();
          closePopover();
        } }, icon('trash'), 'Remove arrow')))]);
    setTimeout(() => label.focus(), 30);
  }

  /**
   * Plan it: the steps on the route (not done), each to be a block of its own. One after another from a day and
   * time, made here at once (with undo), or handed to Magic add to fit into the free time.
   */
  /** Where a block from a board starts unless changed: the next whole hour, or 9 the next morning late at night. */
  function boardStartAt() {
    const now = new Date();
    const next = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours() + 1, 0);
    return next.getHours() >= 21 || next.getHours() < 8 ? new Date(now.getFullYear(), now.getMonth(), now.getDate() + (now.getHours() >= 8 ? 1 : 0), 9, 0) : next;
  }
  /** A card on the board, to put a sheet beside (the board itself if it is out of sight). */
  const cardOf = (n) => $(`#board .wb-card[data-id="${CSS.escape(n.id)}"]`) || $('#board-space');

  /**
   * Puts steps of board `b` in the calendar, one after another from `start` (with `gap` minutes between).
   * Each step keeps when it is booked (the 📅 on its card); Undo takes the blocks out again.
   * Returns how many were made, or null when there is no calendar to put them in (nothing tried).
   */
  async function bookSteps(b, list, start, gap = 0) {
    const cal = newBlockCalendar();
    if (!cal) { toast('Add a calendar Onyx can write to first (Settings → Calendars).', 'error'); return null; }
    const slots = OnyxBoards.backToBack(list, +start, gap);
    const made = [];
    try {
      for (const [i, n] of list.entries()) {
        const fields = { title: n.title || 'Untitled step', notes: [`From the board "${b.title}"`, n.notes].filter(Boolean).join('\n\n'), start: new Date(slots[i].start).toISOString(), end: new Date(slots[i].end).toISOString(), allDay: false, calendarId: cal.id };
        const ev = await onyx.createEvent(fields);
        made.push({ n, ev, fields });
        n.placed = { start: fields.start, id: ev.id };
      }
    } catch (err) { fail(err); }
    boardChanged();
    board.view?.draw();
    if (!made.length) return 0;
    refetch(true);
    const one = made.length === 1 ? `"${made[0].fields.title}"` : null;
    recordAction(one ? `Added ${one} to the calendar` : `Planned ${made.length} steps from "${b.title}"`,
      async () => { for (const m of made) { await onyx.deleteEvent(m.ev.id); delete m.n.placed; } boardChanged(); board.view?.draw(); },
      async () => { for (const m of made) { m.ev = await onyx.createEvent(m.fields); m.n.placed = { start: m.fields.start, id: m.ev.id }; } boardChanged(); board.view?.draw(); });
    toast(one ? `Added ${one} to your calendar, ${fmtDay(start)} ${fmtTime(start)}` : `Added ${made.length} blocks to your calendar, from ${fmtDay(start)} ${fmtTime(start)}`,
      '', { label: 'Show', run: () => { closeBoards(); calendar.gotoDate(start); } });
    return made.length;
  }

  /** Just one step into the calendar: at a day and time of your own, or fitted into free time by Magic add. */
  function planStep(n, anchor) {
    flushBoard();
    const b = board.cur;
    if (!b || !n) return;
    const mins = Number(n.minutes) || 30;
    const startAt = boardStartAt();
    const date = h('input', { type: 'date', value: ymd(startAt), 'aria-label': 'Day' });
    const time = h('input', { type: 'time', value: hm(startAt), step: 300, 'aria-label': 'Start time' });
    const until = h('span', { class: 'wb-until' });
    const startOf = () => new Date(`${date.value}T${time.value || '09:00'}`);
    const paint = () => { const s = startOf(); until.textContent = Number.isNaN(+s) ? '' : `to ${fmtTime(new Date(+s + mins * 60000))}`; };
    date.oninput = time.oninput = paint;
    const add = h('button', { type: 'button', class: 'btn primary mg-way' }, icon('clock'), h('span', { class: 'mg-way-t' }, h('b', null, 'Add it'), h('small', null, 'At the day and time above')));
    const find = h('button', { type: 'button', class: 'btn mg-way mg-choose' }, icon('fit'), h('span', { class: 'mg-way-t' }, h('b', null, 'Find time'), h('small', null, 'Adaptive Add fits it in')));
    add.onclick = async () => {
      const start = startOf();
      if (Number.isNaN(+start)) { toast('Pick a day and a time.', 'error'); return; }
      add.disabled = find.disabled = true;
      if (await bookSteps(b, [n], start) === null) { add.disabled = find.disabled = false; return; }
      closePopover();
    };
    find.onclick = () => {
      closePopover();
      closeBoards();
      openMagic({ text: `${(n.title || 'Untitled step').replace(/\n/g, ' ')} (${OnyxBoards.lengthText(mins)})`, date: date.value });
    };
    const shown = n.placed && h('p', { class: 'wb-placed wb-placed-row' },
      h('span', null, `Already in your calendar: ${placedText(n.placed)}. Adding it again makes a second block.`),
      h('button', { type: 'button', class: 'btn ghost', onclick: () => { closePopover(); closeBoards(); calendar.gotoDate(new Date(n.placed.start)); } }, 'Show'));
    const box = h('div', { class: 'wb-plan-sheet wb-step-sheet' },
      h('div', { class: 'linbox-head' }, h('h3', null, icon('calendar'), 'Add to calendar'), h('span', { class: 'linbox-n' }, b.title)),
      h('div', { class: 'wb-one' }, h('b', null, n.title || 'Untitled step'), h('span', { class: 'wb-chip' }, OnyxBoards.lengthText(mins))),
      shown || null,
      h('div', { class: 'wb-plan-when' }, h('span', null, 'Start'), date, time, until),
      h('div', { class: 'mg-ways wb-plan-ways' }, add, find));
    paint();
    showPopover(anchor.getBoundingClientRect(), [box], null, { wide: true });
  }

  function planBoard(anchor) {
    flushBoard();
    const b = board.cur;
    const r = OnyxBoards.route(b);
    const steps = OnyxBoards.planSteps(b);
    const pick = new Set(steps.filter((n) => !n.done && !n.placed).map((n) => n.id));
    const startAt = boardStartAt();
    const date = h('input', { type: 'date', value: ymd(startAt) });
    const time = h('input', { type: 'time', value: hm(startAt), step: 300 });
    const gap = h('select', { 'aria-label': 'Break between blocks' }, [[0, 'No break'], [5, '5 min break'], [10, '10 min break'], [15, '15 min break']].map(([v, t]) => h('option', { value: v }, t)));
    const box = h('div', { class: 'wb-plan-sheet' });
    const chosen = () => steps.filter((n) => pick.has(n.id));
    const total = h('span', { class: 'wb-total' });
    const goBack = h('button', { type: 'button', class: 'btn primary mg-way' }, icon('clock'), h('span', { class: 'mg-way-t' }, h('b', null, 'One after another'), h('small', null, 'From the day and time above')));
    const goMagic = h('button', { type: 'button', class: 'btn mg-way mg-choose' }, icon('fit'), h('span', { class: 'mg-way-t' }, h('b', null, 'Find time'), h('small', null, 'Adaptive Add fits them in')));
    const paint = () => {
      const list = chosen();
      const mins = list.reduce((t, n) => t + (Number(n.minutes) || 30), 0);
      total.textContent = list.length ? `${list.length} block${list.length > 1 ? 's' : ''} · ${OnyxBoards.lengthText(mins)}` : 'Nothing ticked';
      goBack.disabled = goMagic.disabled = !list.length;
    };
    const openNames = r.open.map((id) => b.nodes.find((n) => n.id === id)?.title || 'a decision');
    const askNames = (r.pending || []).map((id) => b.nodes.find((n) => n.id === id)?.title || 'an optional step');
    const quoted = (list) => list.map((t) => `"${t}"`).join(', ');
    box.append(
      h('div', { class: 'linbox-head' }, h('h3', null, icon('calendar'), 'Plan it'), h('span', { class: 'linbox-n' }, b.title)),
      openNames.length ? h('p', { class: 'wb-warn' }, `Pick a way at ${quoted(openNames)} first: the steps after ${openNames.length > 1 ? 'them' : 'it'} are not on the route yet.`) : null,
      askNames.length ? h('p', { class: 'wb-warn' }, `Not decided yet: ${quoted(askNames)}. ${askNames.length > 1 ? 'They are' : 'It is'} left out until you pick Run it on ${askNames.length > 1 ? 'them' : 'it'}.`) : null,
      steps.length
        ? h('div', { class: 'wb-plan-list' }, steps.map((n) => h('label', { class: `mg-row${pick.has(n.id) ? ' on' : ''}${n.done ? ' done' : ''}` },
          h('input', { type: 'checkbox', class: 'mg-check', checked: pick.has(n.id), onchange: (e) => { if (e.target.checked) pick.add(n.id); else pick.delete(n.id); e.target.closest('.mg-row').classList.toggle('on', e.target.checked); paint(); } }),
          h('span', { class: 'mg-main' }, h('span', { class: 'mg-title' }, n.title || 'Untitled step'),
            h('span', { class: 'mg-meta' }, [OnyxBoards.lengthText(n.minutes || 30), n.done ? 'done' : null, n.placed ? `already in your calendar (${placedText(n.placed)})` : null].filter(Boolean).join(' · '))))))
        : h('p', { class: 'linbox-empty' }, 'No steps on the route yet. Add steps, join them with arrows, and pick a way at each decision.'),
      steps.length ? h('div', { class: 'wb-plan-when' }, h('span', null, 'Start'), date, time, gap) : null,
      steps.length ? h('div', { class: 'wb-plan-foot' }, total) : null,
      steps.length ? h('div', { class: 'mg-ways wb-plan-ways' }, goBack, goMagic) : null);
    goBack.onclick = async () => {
      const start = new Date(`${date.value}T${time.value || '09:00'}`);
      if (Number.isNaN(+start)) { toast('Pick a day and a time to start.', 'error'); return; }
      goBack.disabled = goMagic.disabled = true;
      if (await bookSteps(b, chosen(), start, +gap.value) === null) { paint(); return; }
      closePopover();
    };
    goMagic.onclick = () => {
      const lines = chosen().map((n) => `${(n.title || 'Untitled step').replace(/\n/g, ' ')} (${OnyxBoards.lengthText(n.minutes || 30)})`);
      closePopover();
      closeBoards();
      openMagic({ text: lines.join('\n'), date: date.value });
    };
    paint();
    showPopover(anchor.getBoundingClientRect(), [box], null, { wide: true });
  }

  function pickView(view, date) {
    if (view === 'graph') return toggleGlobe();
    if (board.on) closeBoards();
    if (graph.on) closeGraph();
    calendar.changeView(view, date);
    for (const b of document.querySelectorAll('[data-view]')) b.classList.toggle('on', b.dataset.view === view);
    closeDrawers();
  }

  // ---- pinch to change the view: spread two fingers to zoom in (month, then the week, then the day),
  // pinch them together to zoom out. Zooming in goes to the day under the fingers. The calendar follows the
  // fingers a little while they move, and the new view settles in from the same direction. On the PC a
  // trackpad pinch does the same (Day, Week, Month); on the phone the middle step is its 3-day view.
  const pinch = { at: 0, s: null, wheel: 0, wheelAt: 0, busy: false };
  const pinchViews = () => (MOBILE ? ['timeGridDay', 'timeGrid3', 'dayGridMonth'] : ['timeGridDay', 'timeGridWeek', 'dayGridMonth']);
  /** The day under a point (a month cell, a day column or its header), if there is one. */
  function dayAt(x, y) {
    for (const el of document.elementsFromPoint(x, y)) {
      const d = el.closest?.('[data-date]')?.dataset.date;
      if (d) return fromYmd(d.slice(0, 10));
    }
    return null;
  }
  /** The view one step in (-1) or out (+1) from the one on screen, or null at the end (the day, the month). */
  function pinchTarget(dir) {
    if (graph.on || board.on || !calendar) return null;
    const list = pinchViews();
    let i = list.indexOf(calendar.view.type);
    if (i < 0) i = 1; // the agenda: in goes to the day, out to the month
    const to = list[Math.max(0, Math.min(list.length - 1, i + dir))];
    return to === calendar.view.type ? null : to;
  }
  /**
   * The calendar as it should be after a pinch that stayed on the same view: no stretch or slide left on it,
   * scrolled back to its left edge, and measured again. The phone could otherwise leave the grid blank, its
   * hours and entries undrawn, until Onyx was closed.
   */
  function freshenCalendar() {
    const el = $('#calendar');
    if (!el) return;
    el.classList.remove('pinch-in', 'pinch-out');
    Object.assign(el.style, { transform: '', transformOrigin: '', transition: '' });
    const v = el.querySelector('.fc-view-harness');
    if (v) Object.assign(v.style, { transform: '', opacity: '', transition: '' });
    for (const s of el.querySelectorAll('.fc-scroller')) if (s.scrollLeft) s.scrollLeft = 0;
    calendar?.updateSize();
    // Drawn afresh: the grid's scroller moves a pixel and back, which makes the phone paint it again.
    const grid = el.querySelector('.fc-timegrid-body')?.closest('.fc-scroller');
    if (grid) requestAnimationFrame(() => { const y = grid.scrollTop; grid.scrollTop = y + 1; requestAnimationFrame(() => { grid.scrollTop = y; }); });
  }
  /** One step in (-1) or out (+1) from the view on screen. Returns whether it moved. */
  function pinchStep(dir, x, y) {
    const to = pinchTarget(dir);
    if (!to) return false;
    const day = dir < 0 ? dayAt(x, y) : null;
    const el = $('#calendar');
    pickView(to, day || calendar.getDate());
    el.classList.remove('pinch-in', 'pinch-out');
    void el.offsetWidth; // start the settle animation again
    el.classList.add(dir < 0 ? 'pinch-in' : 'pinch-out');
    setTimeout(() => el.classList.remove('pinch-in', 'pinch-out'), 260);
    try { if (MOBILE) navigator.vibrate?.(8); } catch { /* no buzz */ }
    return true;
  }
  function setupPinch() {
    const stage = $('#stage'), el = $('#calendar');
    const gap = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    // Not far enough: the calendar eases back, then is drawn afresh (freshenCalendar).
    const settle = () => {
      if (!el.style.transform) { freshenCalendar(); return; }
      el.style.transition = 'transform .16s ease-out';
      el.style.transform = '';
      setTimeout(freshenCalendar, 170);
    };
    stage.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 2 || graph.on || board.on) { if (e.touches.length > 2) pinch.s = null; return; }
      const x = (e.touches[0].clientX + e.touches[1].clientX) / 2, y = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      const r = el.getBoundingClientRect();
      // Which ways there is a view to go: at the day there is none further in, at the month none further out.
      pinch.s = { d: gap(e.touches), x, y, ratio: 1, origin: `${x - r.left}px ${y - r.top}px`, canIn: !!pinchTarget(-1), canOut: !!pinchTarget(1) };
      el.style.transition = '';
    }, { passive: true });
    stage.addEventListener('touchmove', (e) => {
      if (!pinch.s || e.touches.length !== 2) return;
      e.preventDefault(); // no scrolling while two fingers pinch
      const s = pinch.s;
      s.ratio = gap(e.touches) / s.d;
      // The calendar follows the fingers only toward a view it can go to. Already at the end, it holds still:
      // stretched there and let go with nothing new to draw, the phone could leave the grid blank.
      if (!(s.ratio > 1 ? s.canIn : s.canOut)) { if (el.style.transform) el.style.transform = ''; return; }
      el.style.transformOrigin = s.origin;
      const k = Math.max(0.9, Math.min(1.1, 1 + (s.ratio - 1) * 0.3));
      el.style.transform = `scale(${k.toFixed(3)})`;
    }, { passive: false });
    const end = () => {
      const s = pinch.s;
      if (!s) return;
      pinch.s = null;
      pinch.at = Date.now();
      const dir = s.ratio > 1.25 ? -1 : s.ratio < 0.8 ? 1 : 0;
      // Far enough: the next view settles in. Not far enough (or already at the end): the calendar eases back.
      if (dir && (dir < 0 ? s.canIn : s.canOut)) { el.style.transform = ''; el.style.transformOrigin = ''; if (pinchStep(dir, s.x, s.y)) return; }
      settle();
    };
    stage.addEventListener('touchend', (e) => { if (e.touches.length < 2) end(); });
    stage.addEventListener('touchcancel', end);
    // Back in Onyx: the calendar is drawn afresh, so a grid left blank before comes back without a restart.
    if (MOBILE) document.addEventListener('visibilitychange', () => { if (!document.hidden && !pinch.s) freshenCalendar(); });
    // A trackpad pinch arrives as a wheel with Ctrl held: one step per pinch, however long it goes on.
    stage.addEventListener('wheel', (e) => {
      if (!e.ctrlKey || MOBILE) return;
      e.preventDefault();
      const now = Date.now();
      if (now - pinch.wheelAt > 350) { pinch.wheel = 0; pinch.busy = false; }
      pinch.wheelAt = now;
      if (pinch.busy) return;
      pinch.wheel += e.deltaY;
      if (Math.abs(pinch.wheel) > 40) { pinch.busy = true; pinchStep(pinch.wheel < 0 ? -1 : 1, e.clientX, e.clientY); }
    }, { passive: false });
  }

  // ------------------------------------------------------------ updates
  // The desktop app updates itself from GitHub releases (updater.js); the phone
  // checks for a newer APK and hands the download to the browser (remote.js).

  const dismissedUpdates = new Set(); // versions waved away with "Later" this session

  function closeUpdateDialog() { $('#update-dialog').hidden = true; $('#update-dialog').replaceChildren(); }

  function showUpdateDialog(u) {
    const box = $('#update-dialog');
    const later = () => { dismissedUpdates.add(u.version); closeUpdateDialog(); };
    let body;
    if (u.status === 'available') {
      body = [
        h('div', { class: 'upd-icon' }, icon('update')),
        h('h3', null, `Onyx ${u.version} is available`),
        h('p', { class: 'upd-sub' }, u.current ? `You have ${u.current}.` : 'A new version is ready to install.'),
        u.notes && h('div', { class: 'upd-notes' }, u.notes.replace(/^#+\s*/gm, '').replace(/\*\*/g, '').trim()),
        onyx.isPhone && h('p', { class: 'upd-sub' }, 'Onyx downloads the update itself; Android then asks you to tap Install. Your connection to the PC is kept.'),
        h('div', { class: 'pop-actions' },
          h('div', { class: 'grow' }),
          h('button', { class: 'btn ghost', onclick: later }, 'Later'),
          h('button', { class: 'btn primary', onclick: () => installUpdate() }, 'Update now')),
      ];
    } else if (u.status === 'downloading') {
      body = [
        h('div', { class: 'upd-icon spin' }, icon('update')),
        h('h3', null, `Downloading Onyx ${u.version || ''}`),
        h('div', { class: 'upd-bar' }, h('i', { css: { width: `${u.percent || 0}%` } })),
        h('p', { class: 'upd-sub' }, `${u.percent || 0}%  ·  `),
      ];
    } else if (u.status === 'ready') {
      body = [h('div', { class: 'upd-icon spin' }, icon('update')), h('h3', null, 'Installing…'), h('p', { class: 'upd-sub' }, 'Onyx closes, updates and opens again in a few seconds.')];
    } else if (u.status === 'installing') {
      body = [
        h('div', { class: 'upd-icon' }, icon('update')),
        h('h3', null, `Install Onyx ${u.version || ''}`),
        h('p', { class: 'upd-sub' }, 'Android is asking to install the update: tap Install (or Update). Onyx restarts on the new version; your connection to the PC is kept.'),
        h('div', { class: 'pop-actions' }, h('div', { class: 'grow' }), h('button', { class: 'btn primary', onclick: closeUpdateDialog }, 'OK')),
      ];
    } else if (u.status === 'permission') {
      body = [
        h('div', { class: 'upd-icon' }, icon('update')),
        h('h3', null, 'Allow Onyx to install updates'),
        h('p', { class: 'upd-sub' }, 'Android opened a settings page: switch on "Allow from this source", come back, and tap Update now again. This is only needed once.'),
        h('div', { class: 'pop-actions' }, h('div', { class: 'grow' }),
          h('button', { class: 'btn ghost', onclick: closeUpdateDialog }, 'Later'),
          h('button', { class: 'btn primary', onclick: () => installUpdate() }, 'Update now')),
      ];
    } else if (u.status === 'handoff') {
      body = [
        h('div', { class: 'upd-icon' }, icon('update')),
        h('h3', null, 'Downloading in your browser'),
        h('p', { class: 'upd-sub' }, 'When it finishes, tap the download to install. The first time, Android asks you to allow installs from your browser.'),
        h('div', { class: 'pop-actions' }, h('div', { class: 'grow' }), h('button', { class: 'btn primary', onclick: closeUpdateDialog }, 'OK')),
      ];
    } else {
      return closeUpdateDialog();
    }
    box.replaceChildren(h('div', { class: 'upd-card' }, body));
    box.hidden = false;
  }

  // ---- Sync through Google Drive, on by default (cloud.js auto, phone-setup.js): asked here, on the PC.
  /** The PC's own asks, one at a time, in a dialog of their own (the update dialog may be up too). */
  function askDialog(kind, body) {
    let box = $('#ask-dialog');
    if (!box) { box = h('div', { id: 'ask-dialog', hidden: true }); document.body.append(box); }
    if (!body) { if (!kind || box.dataset.kind === kind) { box.hidden = true; box.replaceChildren(); delete box.dataset.kind; } return box; }
    box.dataset.kind = kind;
    box.replaceChildren(h('div', { class: 'upd-card' }, body));
    box.hidden = false;
    return box;
  }

  /** A paired phone asking to sync through Drive too, so it keeps working with this PC off: allowed here only. */
  function showPhoneAsk(asks) {
    const a = (asks || [])[0];
    if (!a) return askDialog('phone');
    const answer = async (yes) => {
      try {
        const rest = await onyx.answerPhone(a.id, yes);
        askDialog('phone');
        toast(yes ? `Allowed. ${a.name} sets itself up the next time it reaches this PC, then syncs through Google Drive.` : `${a.name} keeps syncing only while it can reach this PC.`);
        if (rest?.length) showPhoneAsk(rest);
      } catch (err) { fail(err); }
    };
    askDialog('phone', [
      h('div', { class: 'upd-icon' }, icon('phone')),
      h('h3', null, `Let ${a.name} sync through Google Drive?`),
      h('p', { class: 'upd-sub' }, 'Then it keeps working when this PC is off or out of reach (a VPN on, another network): what you change on it reaches this PC through your Google Drive. No code to type.'),
      h('p', { class: 'upd-sub' }, 'It gets the Google sign-in this PC syncs with, so allow it only for your own phone.'),
      h('div', { class: 'pop-actions' },
        h('button', { class: 'btn ghost', onclick: () => answer(false) }, 'Don\'t allow'),
        h('div', { class: 'grow' }),
        h('button', { class: 'btn ghost', onclick: () => askDialog('phone') }, 'Not now'),
        h('button', { class: 'btn primary', onclick: () => answer(true) }, 'Allow')),
    ]);
  }

  /** Drive sync couldn't turn itself on: this Google sign-in is from before Onyx asked for Drive. Asked once. */
  function showDriveAsk(account) {
    if ($('#ask-dialog') && !$('#ask-dialog').hidden) return; // a phone's ask first
    askDialog('drive', [
      h('div', { class: 'upd-icon' }, icon('update')),
      h('h3', null, 'Sync through Google Drive'),
      h('p', { class: 'upd-sub' }, 'Onyx now syncs through your Google Drive, so your phone and your other PCs stay up to date from any network, even with this PC off. It keeps one locked file in a hidden folder of your Drive that only Onyx can open.'),
      h('p', { class: 'upd-sub' }, 'Google needs your OK first. Your browser opens: sign in as ', h('b', null, account), ' and allow it.'),
      h('div', { class: 'pop-actions' },
        h('button', { class: 'btn ghost', onclick: () => {
          askDialog('drive');
          onyx.cloudOff().then(() => toast('Drive sync stays off. Turn it on any time in Settings → Desktops.')).catch(fail);
        } }, 'Don\'t sync'),
        h('div', { class: 'grow' }),
        h('button', { class: 'btn primary', onclick: async () => {
          askDialog('drive');
          try { await onyx.cloudAllow(); toast('Drive sync is on.'); } catch (err) { fail(err); }
        } }, 'Allow in Google')),
    ]);
  }

  /** The Update button (manual) and the background checks (automatic) end up here. */
  function onUpdateState(u, manual) {
    $('#update-btn').classList.toggle('has-update', u.status === 'available' || u.status === 'downloading');
    $('#update-btn').title = u.status === 'available' ? `Onyx ${u.version} is available` : 'Check for updates';
    if (['downloading', 'ready', 'installing', 'permission', 'handoff'].includes(u.status) && !$('#update-dialog').hidden) return showUpdateDialog(u);
    if (u.status === 'available' && (manual || !dismissedUpdates.has(u.version))) return showUpdateDialog(u);
    if (!manual) return;
    if (u.status === 'current') toast(`You're on the latest version${u.version ? ` (${u.version})` : ''}.`);
    else if (u.status === 'error' || u.status === 'dev') toast(u.error, 'warn');
  }

  async function checkForUpdate(manual) {
    if (!onyx.checkUpdate) return;
    const btn = $('#update-btn');
    btn.classList.add('spin');
    try {
      onUpdateState(await onyx.checkUpdate(), manual);
    } catch (err) {
      if (manual) fail(err);
    }
    btn.classList.remove('spin');
  }

  async function installUpdate() {
    try {
      const u = await onyx.installUpdate();
      if (u.status === 'error') { toast(u.error, 'error'); closeUpdateDialog(); }
      else showUpdateDialog(u);
    } catch (err) {
      fail(err);
    }
  }

  // ------------------------------------------------------------ chrome and start-up

  function closeDrawers() {
    if (document.body.classList.contains('drawer-news')) setNewsOpen(false);
    document.body.classList.remove('drawer-left', 'drawer-right');
  }

  /** The day a new block goes on: today, unless the calendar shows other days (then the first of them). */
  const newBlockDay = () => {
    const now = new Date();
    return calendar.view.type === 'dayGridMonth' || (now >= calendar.view.currentStart && now < calendar.view.currentEnd) ? now : calendar.view.currentStart;
  };
  function newBlock() {
    const now = new Date();
    const base = newBlockDay();
    const start = new Date(base.getFullYear(), base.getMonth(), base.getDate(), base === now ? now.getHours() + 1 : 9, 0);
    const r = $('#new-block').getBoundingClientRect();
    closeDrawers();
    openEditor({ start, end: new Date(start.getTime() + 3600000), allDay: false }, { left: r.left, right: r.right, top: r.bottom + 8, bottom: r.bottom + 8 });
  }

  /**
   * The + button and the N key: a new block on the calendar, a new node on the globe. On the phone the + opens
   * one sheet for both ways of adding (openMagic's add): type it, then choose the time or let Onyx find one.
   */
  function addNew() {
    if (board.on) { const n = board.view?.add('step'); if (n) openBoardCard(n); return; } // on a board: a new step
    if (!graph.on) return MOBILE ? openMagic({ add: true, date: ymd(newBlockDay()) }) : newBlock();
    closeDrawers();
    openNewNode((MOBILE ? $('#fab') : $('#graph-bar .add-btn') || $('#graph-bar'))?.getBoundingClientRect());
  }

  async function refreshAll() {
    const btn = $('#refresh');
    btn.classList.add('spin');
    await act(() => onyx.refresh());
    if (taskTab === 'archived') await loadArchive();
    btn.classList.remove('spin');
  }

  const nav = (n) => {
    if (board.on) return; // a board has no days to go through
    if (graph.on) return shiftGraph(n);
    if (n === 0) calendar.today(); else if (n < 0) calendar.prev(); else calendar.next();
  };

  /**
   * The phone's top bar: the date always shows in full, and the buttons after it (the inbox, the globe, Tasks,
   * Settings and the rest) sit in a strip of their own that scrolls sideways when they don't all fit. Its edges
   * fade where there is more to see, and until the strip has been scrolled once, it shows that it scrolls: a
   * short slide over and back a moment after Onyx opens (at most three times).
   */
  const TOOLS_NUDGE = 'onyx.topToolsNudge';
  function topTools() {
    if (!MOBILE) return;
    const bar = $('#titlebar');
    const strip = h('div', { id: 'top-tools', class: 'top-tools', role: 'toolbar', 'aria-label': 'Onyx' });
    $('.nav', bar).after(strip);
    strip.append(...['pomo-timer', 'noise-btn', 'unstick-btn', 'craving-btn', 'aar-btn', 'cal-home', 'globe-toggle', 'board-toggle', 'bridge-btn', 'undo-btn', 'update-btn', 'refresh', 'toggle-tasks', 'open-settings']
      .map((id) => document.getElementById(id)).filter(Boolean));
    const edges = () => {
      const max = strip.scrollWidth - strip.clientWidth;
      strip.classList.toggle('more-left', strip.scrollLeft > 2);
      strip.classList.toggle('more-right', max - strip.scrollLeft > 2);
    };
    let nudging = false;
    strip.addEventListener('scroll', () => {
      edges();
      if (!nudging) { try { localStorage.setItem(TOOLS_NUDGE, 'done'); } catch { /* shown again next time */ } }
    }, { passive: true });
    new ResizeObserver(edges).observe(strip);
    new MutationObserver(edges).observe(strip, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'disabled', 'class'] });
    edges();
    let seen = '0';
    try { seen = localStorage.getItem(TOOLS_NUDGE) || '0'; } catch { /* no storage: shown */ }
    if (seen === 'done' || +seen >= 3) return;
    setTimeout(() => {
      const room = strip.scrollWidth - strip.clientWidth;
      if (room < 8 || strip.scrollLeft > 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      try { localStorage.setItem(TOOLS_NUDGE, String(+seen + 1)); } catch { /* shown again next time */ }
      nudging = true;
      strip.classList.add('nudge');
      strip.scrollTo({ left: Math.min(room, 72), behavior: 'smooth' });
      setTimeout(() => strip.scrollTo({ left: 0, behavior: 'smooth' }), 650);
      setTimeout(() => { nudging = false; strip.classList.remove('nudge'); }, 1400);
    }, 1200);
  }

  function buildChrome() {
    $('#prev').append(icon('left'));
    $('#next').append(icon('right'));
    $('#refresh').append(icon('refresh'));
    $('#toggle-tasks').append(icon('tasks'));
    $('#open-settings').append(icon('sliders'));
    $('#menu').append(icon('menu'));
    $('#fab').append(icon('plus'));
    $('#new-block').append(icon('plus'), 'New block');
    $('#add-calendar').append(icon('plus'), onyx.isPhone ? 'Settings' : 'Add calendar');
    $('#globe-toggle').append(icon('globe'));
    $('#globe-toggle').onclick = toggleGlobe;
    $('#cal-home').append(icon('calendar'));
    $('#cal-home').setAttribute('aria-label', 'Calendar');
    $('#cal-home').onclick = showCalendar;
    $('#board-toggle').append(icon('board'));
    $('#board-toggle').onclick = toggleBoards;
    // Sticky notes (1.140.0, stickies.js): on the PC, a note of its own on the desktop. Right-click shows them all.
    $('#quote').onclick = () => showQuote(true);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && onyx.isPhone) showQuote(); });
    showQuote(true);
    $('#unstick-btn').append(icon('unstick'));
    $('#unstick-btn').setAttribute('aria-label', 'Unstick');
    $('#unstick-btn').onclick = () => openUnstick();
    $('#craving-btn').append(icon('wave'));
    $('#craving-btn').setAttribute('aria-label', 'Craving? Ride it out');
    $('#craving-btn').onclick = () => openCraving();
    $('#aar-btn').append(icon('flag'));
    $('#aar-btn').onclick = openAarNow;
    if (onyx.newSticky) {
      const sticky = $('#sticky-btn');
      sticky.hidden = false;
      sticky.append(icon('sticky'));
      sticky.setAttribute('aria-label', 'New sticky note');
      sticky.onclick = () => onyx.newSticky().catch(fail);
      sticky.oncontextmenu = (e) => { e.preventDefault(); onyx.showStickies().catch(fail); };
    }
    $('#bridge-btn').append(icon('bridge'));
    $('#bridge-btn').setAttribute('aria-label', 'Hemingway bridge');
    $('#bridge-btn').onclick = () => openBridgeScreen();
    $('#noise-btn').append(icon('waves'));
    $('#noise-btn').onclick = (e) => { e.stopPropagation(); openNoise(); };
    refreshNoise();
    // Stopped from the lock screen or its notification meanwhile: the button shows it on coming back.
    document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshNoise(); });
    watchGlobeDrops();
    $('#undo-btn').append(icon('undo'));
    $('#undo-btn').onclick = undoLast;
    paintLockInbox(); // the Inbox's count, on the Tasks button
    $('#archive-prev').append(icon('left'));
    $('#archive-next').append(icon('right'));
    $('#update-btn').append(icon('update'));
    $('#update-btn').onclick = () => checkForUpdate(true);
    $('#update-btn').hidden = !onyx.checkUpdate;
    $('#graph-reset').append(icon('target'));
    if (MOBILE) {
      // The globe's tabs side by side along the bottom, beside the + button (styles.css: the globe on the phone).
      const dock = h('div', { id: 'graph-dock' });
      $('#graph-clusters').before(dock);
      dock.append($('#graph-clusters'), $('#graph-inbox'));
    }
    $('#graph-reset').onclick = () => graph.view?.resetCamera();
    $('#today').onclick = () => nav(0);
    $('#prev').onclick = () => nav(-1);
    $('#next').onclick = () => nav(1);
    $('#range').onclick = () => { if (MOBILE) nav(0); };
    $('#refresh').onclick = refreshAll;
    $('#new-block').onclick = () => { if (graph.on) closeGraph(); newBlock(); };
    $('#fab').onclick = addNew;
    $('#magic-add').append(icon('fit'), 'Adaptive Add');
    $('#magic-add').onclick = () => openMagic();
    $('#task-magic').append(icon('fit'), 'Adaptive Add tasks'); // the Tasks panel's own way in, styled as Magic add goal
    $('#task-magic').onclick = () => openMagic();
    $('#add-calendar').onclick = () => openSettings(onyx.isPhone ? 'connection' : 'calendars');
    $('#open-settings').onclick = () => openSettings();
    $('#menu').onclick = () => document.body.classList.toggle('drawer-left');
    $('#scrim').onclick = closeDrawers;
    $('#toggle-tasks').onclick = () => {
      if (MOBILE) document.body.classList.toggle('drawer-right');
      else if (S.settings.tasksPanel !== false && collapsed('tasks')) setCollapsed('tasks', false); // snapped shut: the button opens it
      else saveSettings({ tasksPanel: !S.settings.tasksPanel });
    };
    for (const b of document.querySelectorAll('[data-view]')) b.onclick = () => pickView(b.dataset.view);
    setupPinch();
    topTools();
    touchSelection();
    $('#calendar').addEventListener('click', (e) => {
      if (!e.target.closest?.('.fc-col-header .axis-month')) return;
      e.preventDefault();
      pickView('dayGridMonth', calendar.getDate());
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        window.onyxBack();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.target.closest?.('input, textarea, select, [contenteditable]')) {
        const k = e.key.toLowerCase();
        if (k === 'z' && !e.shiftKey && history.past.length) { e.preventDefault(); stepHistory(true); return; }
        if ((k === 'y' || (k === 'z' && e.shiftKey)) && history.future.length) { e.preventDefault(); stepHistory(false); return; }
      }
      if (e.target.closest('input, textarea, select') || e.ctrlKey || e.altKey || e.metaKey || !$('#modal').hidden || !$('#popover').hidden || focus.el) return;
      const views = { d: 'timeGridDay', w: 'timeGridWeek', m: 'dayGridMonth', a: 'listWeek', g: 'graph' };
      const key = e.key.toLowerCase();
      if (views[key]) pickView(views[key]);
      else if (key === 't') nav(0);
      else if (key === 'n') { e.preventDefault(); addNew(); }
      else if (key === 'b') { e.preventDefault(); toggleBoards(); }
      else if (key === 'p') { e.preventDefault(); openMagic(); }
      else if (key === 'r') refreshAll();
      else if (e.key === 'ArrowLeft') nav(-1);
      else if (e.key === 'ArrowRight') nav(1);
    });
  }

  // Escape on the desktop, the back button on Android: close the top-most thing.
  window.onyxBack = () => {
    if (focus.el && $('#modal').hidden) return true; // a Hyperfocus session ends with Stop now, not Escape
    if (!$('#update-dialog').hidden) { if (!$('.upd-bar') && !$('.upd-icon.spin')) closeUpdateDialog(); }
    else if (!$('#popover').hidden) closePopover();
    else if (!$('#modal').hidden) {
      // A sheet's rules go back to Settings, where they were opened.
      if ($('.sheet.sr', $('#modal')) && sheetRulesClose) sheetRulesClose();
      // In Settings on the phone, back goes back a step: out of a half-made shortcut, then to the list.
      else if (MOBILE && $('.sheet.settings', $('#modal')) && settingsTab !== SET_HOME) {
        if (settingsTab === 'launcher' && lockDraft.editing) { lockDraft.editing = null; lockDraft.redraw?.(); } else openSettings(SET_HOME);
      } else closeSettings();
    } else if (['drawer-left', 'drawer-right', 'drawer-news'].some((c) => document.body.classList.contains(c))) closeDrawers();
    else if (graph.on) closeGraph();
    // On a board, a card open in the panel goes first: out of changing it, then put down; then the board itself.
    else if (board.on && board.view?.picked?.().length) board.view.clearPicked();
    else if (board.on && board.tool !== 'move') setBoardTool('move');
    else if (board.on && board.panel.id && !$('#board-panel').hidden) {
      const n = board.cur?.nodes.find((x) => x.id === board.panel.id);
      if (board.panel.mode === 'edit' && n) { board.panel = { id: n.id, mode: 'view' }; showCardPanel(n); } else board.view?.select(null);
    } else if (board.on) closeBoards();
    else return false;
    return true;
  };

  /** Opens the phone's QR scanner; a scanned pairing code connects and restarts the app. */
  async function scanToPair(button, say = fail) {
    const label = [...button.childNodes];
    button.disabled = true;
    button.replaceChildren('Scanning…');
    try {
      if (await onyx.scan()) { location.reload(); return; }
    } catch (err) {
      say(err);
    }
    button.disabled = false;
    button.replaceChildren(...label);
  }

  // Android, before it is paired with a PC (or when the PC can't be reached at all).
  /**
   * Onyx on the web, the first time in this browser: a setup link from a PC (Settings → Desktops), and the
   * sync code typed in. The link carries the Drive account's sign-in locked with that code, after the "#",
   * so it never reaches the website itself; only the code opens it.
   */
  function showWebSetup(problem, renew = false) {
    pageUp();
    const fromLink = new URLSearchParams(location.hash.slice(1)).get('setup') || '';
    const said = h('p', { class: 'problem', hidden: !problem }, problem || '');
    const say = (err) => { said.textContent = err?.message || String(err); said.hidden = false; };
    const link = h('input', { type: 'text', placeholder: 'Paste the setup link from your PC', spellcheck: false, autocomplete: 'off', hidden: !!fromLink });
    const code = h('input', { type: 'text', class: 'code-input', placeholder: 'Sync code: ABCD-EFGH-JKLM-NPQR', spellcheck: false, autocomplete: 'off', maxlength: 19 });
    const go = h('button', { class: 'btn primary wide', type: 'submit' }, renew ? 'Renew and open my calendar' : 'Open my calendar');
    const blobOf = () => fromLink || new URLSearchParams(String(link.value).replace(/^[^#]*#/, '')).get('setup') || String(link.value).trim();
    const form = h('form', { class: 'connect-form', onsubmit: async (e) => {
      e.preventDefault();
      if (!blobOf()) return say('Paste the setup link from your PC first.');
      go.disabled = true;
      go.textContent = 'Opening… (the first sync can take a minute)';
      try {
        await onyx.standalone.setUp(code.value, blobOf());
        window.history.replaceState(null, '', location.pathname); // the link is used up: off the address bar
        location.reload();
      } catch (err) {
        say(err);
        go.disabled = false;
        go.textContent = 'Open my calendar';
      }
    } }, link, code, go);
    const fromPc = h('div', null,
      h('ol', null,
        h('li', null, 'On your PC, open Onyx Calendar, then Settings → Desktops.'),
        h('li', null, fromLink ? 'Under Onyx on the web, copy the setup link: done, you opened it.' : 'Under Onyx on the web, copy the setup link, and paste it below.'),
        h('li', null, 'Type the sync code that PC shows (Show sync code).')),
      form);
    $('#connect').replaceChildren(h('div', { class: 'connect-card' },
      h('div', { class: 'brand big' }, h('span', { class: 'mark' }), 'Onyx'),
      h('h2', null, renew ? 'Renew this browser\'s sign-in' : 'Onyx on the web'),
      renew && h('p', null, 'This browser is set up already. Type the sync code your PC shows to renew its Google sign-in: everything kept here stays.'),
      said,
      fromLink ? fromPc : [
        noPcSetup(say),
        h('details', { class: 'nopc-alt' }, h('summary', null, 'Or set it up from Onyx on a PC'), fromPc),
      ],
      h('p', { class: 'hint' }, 'Your calendar stays in your own Google Drive and in this browser. Use a browser that is yours: anyone who can open it can see your calendar.')));
    $('#connect').hidden = false;
  }

  /**
   * Onyx with no PC at all (the web app, or the phone on its own): sign in to Google on this device with
   * your own Google client (the "Web application" kind), and, if Onyx is already on another device with
   * that account, type the sync code it shows. The first device makes the code.
   */
  function noPcSetup(say) {
    if (!onyx.standalone?.signIn) return null;
    const box = h('div', { class: 'nopc' }, h('p', { class: 'hint' }, 'Loading…'));
    const err = onyx.standalone.signInError();
    if (err) setTimeout(() => say(err));
    onyx.standalone.info().then((i) => {
      if (i.on) { box.replaceChildren(); return; }
      if (i.needsCode) {
        const code = h('input', { type: 'text', class: 'code-input', placeholder: 'Sync code: ABCD-EFGH-JKLM-NPQR', spellcheck: false, autocomplete: 'off', maxlength: 19 });
        const go = h('button', { class: 'btn primary wide', type: 'submit' }, 'Open my calendar');
        const form = h('form', { class: 'connect-form', onsubmit: async (e) => {
          e.preventDefault();
          go.disabled = true;
          go.textContent = 'Opening… (the first sync can take a minute)';
          try {
            await onyx.standalone.enterCode(code.value);
            location.reload();
          } catch (x) {
            say(x);
            go.disabled = false;
            go.textContent = 'Open my calendar';
          }
        } }, code, go);
        box.replaceChildren(
          h('p', null, `Signed in as ${i.account}. Onyx is already on another device with this account: type the sync code it shows.`),
          h('p', { class: 'hint' }, 'On a PC: Settings → Desktops → Show sync code. On a phone or the web: Settings → Connection → Show sync code.'),
          form,
          h('button', { class: 'btn ghost wide', onclick: async () => { await onyx.standalone.turnOff().catch(() => {}); location.reload(); } }, 'Start over'));
        return;
      }
      const redirect = onyx.standalone.redirect();
      let file = null;
      const id = h('input', { type: 'text', placeholder: 'Client ID (…apps.googleusercontent.com)', spellcheck: false, autocomplete: 'off' });
      const secret = h('input', { type: 'password', placeholder: 'Client secret', spellcheck: false, autocomplete: 'off' });
      const picked = h('span', { class: 'hint' });
      const pick = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async () => {
        const f = pick.files[0];
        if (!f) return;
        file = await f.text();
        picked.textContent = `✓ ${f.name}`;
        id.hidden = true;
        secret.hidden = true;
      } });
      const go = h('button', { class: 'btn primary wide', type: 'submit' }, 'Sign in with Google');
      const form = h('form', { class: 'connect-form', onsubmit: async (e) => {
        e.preventDefault();
        go.disabled = true;
        go.textContent = 'Opening Google…';
        try {
          await onyx.standalone.signIn(file || (i.hasClient && !id.value.trim() ? null : { id: id.value, secret: secret.value }));
        } catch (x) {
          say(x);
          go.disabled = false;
          go.textContent = 'Sign in with Google';
        }
      } },
      h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => pick.click() }, 'Choose the client file (.json)'), picked),
      pick, id, secret,
      i.hasClient && h('p', { class: 'hint' }, 'Your Google client from last time is kept: leave these empty to use it.'),
      go);
      box.replaceChildren(
        h('p', null, 'Sign in with your Google account. Your calendars, tasks and everything Onyx keeps sync through your own Google Drive, between all your devices: PCs, phones and browsers.'),
        form,
        h('details', { class: 'nopc-how' }, h('summary', null, 'Making your Google client (once)'),
          h('ol', null,
            h('li', null, 'Open console.cloud.google.com, in the project you use for Onyx (or a new one), then APIs & Services → Credentials.'),
            h('li', null, 'Create credentials → OAuth client ID → Application type: Web application.'),
            h('li', null, 'Under Authorized redirect URIs, add this address exactly: ', h('code', null, redirect), ' ',
              h('button', { class: 'btn ghost', type: 'button', onclick: () => onyx.copy(redirect).then(() => toast('Copied')).catch(fail) }, 'Copy')),
            h('li', null, 'Create it, then download its file (or copy its client ID and secret) and add it above.')),
          h('p', { class: 'hint' }, 'A new project also needs the Google Calendar, Tasks, Drive and Gmail APIs turned on (APIs & Services → Library), and you added as a test user (OAuth consent screen).')));
    }).catch((x) => box.replaceChildren(h('p', { class: 'problem' }, x.message)));
    return box;
  }

  /** In the phone's browser, back from Google's sign-in: the answer goes on to the Onyx app. */
  function showRelay() {
    pageUp();
    const link = window.onyxRelay;
    $('#connect').replaceChildren(h('div', { class: 'connect-card' },
      h('div', { class: 'brand big' }, h('span', { class: 'mark' }), 'Onyx'),
      h('h2', null, 'Signed in'),
      h('p', null, 'Back to the Onyx app to finish.'),
      h('a', { class: 'btn primary wide', href: link }, 'Open the Onyx app'),
      h('p', { class: 'hint' }, 'Nothing happens? Make sure the Onyx app is up to date, then sign in again from it.')));
    $('#connect').hidden = false;
    setTimeout(() => { location.href = link; }, 300);
  }

  function showConnect(problem) {
    pageUp();
    // Why connecting failed goes on this screen: a toast would sit underneath it.
    const said = h('p', { class: 'problem' });
    said.hidden = true;
    const say = (err) => {
      said.textContent = err?.message || String(err || '') || 'Could not connect to the PC.';
      said.hidden = false;
    };
    if (window.onyxPairError) say(window.onyxPairError);
    window.onyxPairFailed = (e) => say(e.detail);
    const address = h('input', { type: 'text', placeholder: 'PC address, e.g. 192.168.1.20', spellcheck: false, autocomplete: 'off', inputMode: 'url' });
    const token = h('input', { type: 'text', placeholder: 'Token', spellcheck: false, autocomplete: 'off' });
    const go = h('button', { class: 'btn primary wide', type: 'submit' }, 'Connect');
    const form = h('form', { class: 'connect-form', onsubmit: async (e) => {
      e.preventDefault();
      go.disabled = true;
      go.textContent = 'Connecting…';
      try {
        const value = address.value.trim();
        if (value.startsWith('onyx://')) await onyx.pairLink(value);
        else await onyx.pair({ addresses: value.split(/[\s,]+/), token: token.value });
        location.reload();
      } catch (err) {
        say(err);
        go.disabled = false;
        go.textContent = 'Connect';
      }
    } }, address, token, go);
    const scan = h('button', { class: 'btn primary wide scan-btn', onclick: () => scanToPair(scan, say) }, icon('qr'), 'Scan QR code');
    $('#connect').replaceChildren(h('div', { class: 'connect-card' },
      h('div', { class: 'brand big' }, h('span', { class: 'mark' }), 'Onyx'),
      h('h2', null, onyx.paired() ? 'Can\'t reach your PC' : 'Connect to your PC'),
      problem && h('p', { class: 'problem' }, problem),
      said,
      h('ol', null,
        h('li', null, 'On your PC, open Onyx Calendar, then Settings → Phone.'),
        h('li', null, onyx.canScan ? 'Tap Scan QR code below and point this phone at the code.' : 'Enter the address and token shown there.')),
      onyx.canScan && scan,
      h('p', { class: 'or' }, onyx.canScan ? 'Or type it in instead:' : 'Address and token (or paste the pairing link into the address box):'),
      form,
      onyx.paired() && h('button', { class: 'btn ghost wide', onclick: () => location.reload() }, 'Try again'),
      onyx.standalone?.signIn && !onyx.paired() && h('details', { class: 'nopc-alt' },
        h('summary', null, 'No PC? Use Onyx on this phone by itself'), noPcSetup(say))));
    $('#connect').hidden = false;
    // Back from Google with the sync code still to type (or a sign-in that failed): that part, open.
    onyx.standalone?.info?.().then((i) => {
      const alt = $('#connect .nopc-alt');
      if (alt && (i.needsCode || $('#connect .problem:not([hidden])'))) alt.open = true;
    }).catch(() => {});
  }

  // ---- the start. Each step is marked for the start screen (boot.js), which says what Onyx waits for when
  // it takes more than a moment, and keeps how long each step took.
  const stage = (name) => window.onyxStage?.(name);
  /** The page is up: the start screen goes, and the phone app's watch over the start (MainActivity) is satisfied. */
  function pageUp() {
    window.onyxReady = true;
    stage('ready');
  }
  // "Open with what's saved" on the start screen, or the start running late: nothing more is waited for.
  let skipStart;
  const startSkipped = new Promise((resolve) => { skipStart = resolve; });
  window.onyxBootSkip = () => skipStart();
  const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  /**
   * What the calendar starts with. On the phone, a PC that is slow to answer (or a start that is told to go
   * on) doesn't hold the start up: what was saved from the PC opens, and the PC's own answer is put in when
   * it comes. With nothing saved yet there is nothing else to show, so then it waits for the PC.
   */
  async function firstState() {
    const asked = onyx.state();
    if (!onyx.isPhone || !onyx.savedState) return asked;
    if (!onyx.savedState()) { window.onyxBootSkip = null; return asked; } // nothing to open instead: the start screen offers Reload only
    const LATE = {};
    const first = await Promise.race([asked, Promise.race([pause(9000), startSkipped]).then(() => LATE)]);
    if (first !== LATE) return first;
    const saved = onyx.savedState();
    if (!saved) return asked;
    stage('saved');
    onyx.goOffline?.(); // the rest is read from what was kept too, while the PC is looked for in the background
    asked.then((s) => { if (window.onyxReady) { applyState(s); refetch(true); loadTasks(true); } }).catch(() => {});
    return saved;
  }

  async function init() {
    document.body.classList.toggle('mobile', MOBILE);
    document.body.classList.toggle('phone', !!onyx.isPhone);
    window.addEventListener('onyx:toast', (e) => toast(e.detail, 'error'));
    // A pairing link that failed: the Connect screen says why (or a toast, once connected).
    window.addEventListener('onyx:pair-failed', (e) => (window.onyxPairFailed && !$('#connect').hidden ? window.onyxPairFailed(e) : toast(e.detail, 'error')));
    if (window.onyxRelay) return showRelay();
    // The phone's own engine, when it has one, loads what it keeps. Never more than a few seconds: a start
    // that waits on it for longer opens without it, and it joins in once it is loaded.
    stage('engine');
    await Promise.race([onyx.whenReady?.(), pause(6000), startSkipped]);
    if (onyx.isPhone && !onyx.paired()) return onyx.isWeb ? showWebSetup() : showConnect();
    // Set up already, and opened from a new setup link (1.152.0): it renews this browser's sign-in, keeping everything.
    if (onyx.isWeb && new URLSearchParams(location.hash.slice(1)).get('setup')) return showWebSetup('', true);
    stage('pc');
    try {
      S = await firstState();
    } catch (err) {
      if (onyx.isPhone) return onyx.isWeb ? showWebSetup(err.message) : showConnect(err.message);
      throw err;
    }
    stage('calendar');
    buildChrome();
    restoreBridgeScreen(); // left up when Onyx closed: it is still there on coming back
    onyx.onBridgeBack?.(() => bridgeScreen.back?.()); // I'm back pressed on another screen
    $('#layout').classList.remove('no-tasks');
    applyPanelWidths();
    buildCalendar();
    buildNews();
    pageUp();
    refreshPomodoros();
    setInterval(() => { tickPomodoro(); tickNext(); tickPopups(); tickDue(); readRinging(); }, 1000);
    readRinging(true); // anything going off as the app opens: the Turn off bar, straight away
    setInterval(refreshPomodoros, 60000);

    // A tap on a home-screen widget (phone): open the globe, or the calendar on that day.
    const openFromWidget = (d) => {
      if (!d) return;
      window.onyxPendingOpen = null;
      closePopover();
      closeDrawers();
      // From the lock screen (1.145.0, ReviewParts): Unstick, or a day's after-action review.
      if (d.view === 'unstick') { openUnstick(d.state || ''); return; }
      if (d.view === 'craving') { openCraving(); return; } // 1.153.0: the lock screen's Craving? button
      if (d.view === 'aar') { openAar(/^\d{4}-\d{2}-\d{2}$/.test(d.date) ? d.date : ymd(new Date())); return; }
      if (d.view === 'globe') {
        if (!graph.on) toggleGlobe();
      } else {
        if (graph.on) closeGraph();
        if (d.date) calendar.gotoDate(d.date);
      }
    };
    window.addEventListener('onyx:open', (e) => openFromWidget(e.detail));
    openFromWidget(window.onyxPendingOpen);

    // Another app handed over a task (onyx://task…): it is already made; the window opens Magic add with it, planned for its day.
    const openMagicFromLink = async (d) => {
      if (!d) return;
      window.onyxPendingMagic = null;
      if (d.error) { toast(d.error, 'error'); return; }
      (inboxKnown ||= new Set()).add(d.taskId); // no "new task" toast on top of the window itself
      await loadTasks(true);
      openMagic({ date: d.date, auto: true, pick: [d.taskId] });
    };
    window.addEventListener('onyx:magic', (e) => openMagicFromLink(e.detail));
    openMagicFromLink(window.onyxPendingMagic);
    onyx.onMagicLink?.(() => onyx.takeMagicLink().then(openMagicFromLink));
    // A board handed over in a link (onyx://board…, the PC): made and shown.
    onyx.onBoardLink?.(() => onyx.takeBoardLink().then(openBoardFromLink).catch(fail));
    onyx.takeBoardLink?.().then(openBoardFromLink).catch(() => {});
    // Pasting on a board (not into a box): rows from a spreadsheet, or a list, become steps on it.
    document.addEventListener('paste', (e) => {
      if (!board.on || !board.cur || e.target.closest?.('input, textarea, [contenteditable="true"]') || !$('#popover').hidden) return;
      const text = e.clipboardData?.getData('text/plain') || '';
      if (!text.trim()) return;
      e.preventDefault();
      addFromList(text);
    });
    onyx.onFocusRequest?.(() => onyx.takeFocusRequest().then(openFocusRequest));
    onyx.onDayAlarm?.((a) => { if (a?.day) openAar(a.day); }); // wake-up and bedtime: the review, open
    onyx.takeFocusRequest?.().then(openFocusRequest).catch(() => {});
    onyx.takeMagicLink?.().then(openMagicFromLink).catch(() => {});
    renderSidebar();
    loadTasks();

    // Something changed outside the window: an agent wrote through MCP, the
    // calendar lists finished loading, or (on the phone) the regular check.
    // A newer version found by the background check pops up; download progress updates the popup.
    if (onyx.onUpdate) {
      onyx.onUpdate((u) => onUpdateState(u, false));
      onyx.updateState().then((u) => { if (u?.status === 'available') onUpdateState(u, false); }).catch(() => {});
    }
    onyx.onChanged(async () => {
      try {
        applyState(await onyx.state());
      } catch { /* offline: keep what is shown */ }
      refetch();
      loadTasks();
    });
    // Another app's tasks were placed right away (magic_add, "Place them right away"): one undo takes them all out.
    onyx.onMagicPlaced?.((d) => {
      const made = (d?.events || []).map((e) => ({ ...e }));
      if (!made.length) return;
      const day = d.date === ymd(new Date()) ? 'today' : d.date === ymd(addDays(new Date(), 1)) ? 'tomorrow' : fmtDay(fromYmd(d.date));
      recordAction(`${appName(d.source)}: ${made.length} block${made.length > 1 ? 's' : ''} fitted into ${day}`,
        async () => { for (const m of made) await onyx.deleteEvent(m.id); refetch(true); },
        async () => { for (const m of made) m.id = (await onyx.createEvent(m.fields)).id; refetch(true); });
      refetch(true);
    });
    if (onyx.onOnline) {
      onyx.onOnline((ok) => {
        const own = onyx.connection?.()?.standalone;
        toast(ok ? 'Connected to your PC again.'
          : own ? 'Your PC is out of reach. This phone carries on by itself: changes reach your PC through Google Drive.'
          : 'Your PC is out of reach. Keep going: what you change here syncs when it is back.', ok || own ? '' : 'warn');
        if (ok || own) { refetch(true); loadTasks(true); }
        if (ok) { sendBugs(); sendStarts(); }
      });
    }
    setTimeout(() => { sendBugs(); sendStarts(); }, 5000); // any kept from last time
    // The phone's outbox: changes made while the PC was out of reach, waiting, then sent.
    if (onyx.onOutbox) {
      const label = (n, online, syncing, own, held) => (!n ? (online ? '' : own ? 'PC off · working on its own' : 'Offline: showing last sync')
        : held ? `${n} ${n === 1 ? 'change waits' : 'changes wait'} for a PC update`
        : syncing || online ? `Syncing ${n} ${n === 1 ? 'change' : 'changes'}…`
        : `Offline · ${n} ${n === 1 ? 'change' : 'changes'} will sync`);
      // A PC too old for a change made here: said once (per PC version, even across restarts), then
      // only the title bar says it, not a pop-up every time the phone tries again.
      const TOLD = 'onyx.toldBlocked';
      let told = '';
      try { told = localStorage.getItem(TOLD) || ''; } catch { /* not kept */ }
      let held = false;
      onyx.onOutbox((o) => {
        const root = document.documentElement;
        if (o.blockedKey) held = true;
        if (o.sent || !o.pending) held = false;
        root.dataset.offlineLabel = label(o.pending, o.online, o.syncing, o.standalone, held) || 'Offline: showing last sync';
        root.classList.toggle('syncing', o.pending > 0 && (o.online || o.syncing));
        root.classList.toggle('sync-held', held && o.pending > 0);
        showNoPc(); // set up to work without the PC, or how far it got
        if (o.blocked) {
          const key = o.blockedKey || o.blocked;
          if (key !== told) toast(o.blocked, o.blockedKey ? 'warn' : 'error');
          told = key;
          try { localStorage.setItem(TOLD, key); } catch { /* not kept */ }
        }
        if (o.sent) {
          told = '';
          try { localStorage.removeItem(TOLD); } catch { /* not kept */ }
          toast(`Synced ${o.sent} ${o.sent === 1 ? 'change' : 'changes'} made while your PC was out of reach.`);
          refetch(true);
          loadTasks(true);
        }
        if (o.failed?.length) {
          // Something added here and turned down stays on the phone, marked "Not saved", until it goes (1.151.0).
          const kept = o.failed.some((f) => f.temp);
          toast(`${o.failed.length === 1 ? 'A change' : `${o.failed.length} changes`} made offline couldn't be saved: ${o.failed[0].error}${kept ? ' What you added stays on this phone, marked "Not saved".' : ''}`,
            'error', kept && onyx.retryFailed ? { label: 'Try again', run: () => onyx.retryFailed() } : undefined);
          if (kept) { refetch(true); loadTasks(true); }
        }
        if (o.waiting) toast(o.waiting);
        if (o.setUp) toast('This phone now syncs through Google Drive: it keeps working when your PC is off or out of reach.');
      });
      // Opened with something added here still not saved: said once, with the way to send it again.
      const unsaved = (onyx.outbox?.().failed || []).filter((f) => f?.temp);
      if (unsaved.length && onyx.retryFailed) {
        toast(`${unsaved.length === 1 ? 'Something you added on this phone isn\'t' : `${unsaved.length} things you added on this phone aren't`} saved yet: ${unsaved[0].error}`,
          'warn', { label: 'Try again', run: () => onyx.retryFailed() });
      }
    }
    // On the PC: Drive sync turned itself on (on by default), Google's OK for it, and a phone asking to sync that way too.
    onyx.onCloudAuto?.(() => toast('Drive sync is on: your phone and your other PCs now sync through Google, from any network. Settings → Desktops to change it.'));
    if (onyx.phoneAsks) {
      onyx.onPhoneAsks?.((asks) => showPhoneAsk(asks));
      onyx.phoneAsks().then(showPhoneAsk).catch(() => {});
    }
    if (!onyx.isPhone && onyx.desktops) setTimeout(() => onyx.desktops().then((d) => { if (d.cloud?.ask) showDriveAsk(d.cloud.ask); }).catch(() => {}), 4000);
    setInterval(() => { refetch(true); loadTasks(true); }, 5 * 60000);
    if (onyx.isPhone && !onyx.isWeb) { showNoPc(); setInterval(showNoPc, 20000); } // the "needs your PC" bar follows the setup as it goes
    window.addEventListener('resize', () => { if (!MOBILE) closePopover(); });
  }

  init().catch((err) => fail(err));
})();
