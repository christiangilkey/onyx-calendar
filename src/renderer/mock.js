// Demo data for previewing the window in a plain browser (`npm run preview`).
// Inside the real app the preload script (desktop) or remote.js (Android) has
// already defined window.onyx, and this file does nothing.
(() => {
  if (window.onyx) return;

  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const day = (offset, h = 0, m = 0) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset, h, m);

  const calendars = [
    { id: 'local/blocks', account: 'local', accountLabel: 'On this PC', provider: 'local', kind: 'calendar', name: 'Time Blocks', color: '#8b7cff', writable: true },
    { id: 'g1/personal', account: 'g1', accountLabel: 'you@gmail.com', provider: 'google', kind: 'calendar', name: 'Personal', color: '#4aa8ff', writable: true },
    { id: 'g1/family', account: 'g1', accountLabel: 'you@gmail.com', provider: 'google', kind: 'calendar', name: 'Family', color: '#5fd38d', writable: true },
    { id: 'g1/tl~main', account: 'g1', accountLabel: 'you@gmail.com', provider: 'google', kind: 'tasklist', name: 'My Tasks', color: '#f5b83d', writable: true },
    { id: 'm1/work', account: 'm1', accountLabel: 'you@outlook.com', provider: 'microsoft', kind: 'calendar', name: 'Calendar', color: '#ff9f4a', writable: true },
    { id: 'i1/feed', account: 'i1', accountLabel: 'Team schedule', provider: 'ics', kind: 'calendar', name: 'Team schedule', color: '#3fd0c9', writable: false },
  ];
  const cal = (id) => calendars.find((c) => c.id === id);

  const TAG_COLORS = ['#8b7cff', '#4aa8ff', '#3fd0c9', '#5fd38d', '#f5b83d', '#ff9f4a', '#ff6b6b', '#ff7eb6'];
  const tagColors = { study: '#8b7cff', arabic: '#3fd0c9', health: '#5fd38d', work: '#ff9f4a', family: '#4aa8ff', admin: '#f5b83d', writing: '#ff7eb6' };
  const tags = {}; // id -> tags

  let seq = 1;
  const ev = (calendarId, title, offset, sh, sm, eh, em, extra = {}, tagList = []) => {
    const e = {
      id: `${calendarId}/${seq++}`, calendarId, calendarName: cal(calendarId).name, color: cal(calendarId).color, kind: 'event',
      title, start: day(offset, sh, sm).toISOString(), end: day(offset, eh, em).toISOString(), allDay: false,
      location: '', notes: '', link: '', writable: cal(calendarId).writable, piCall: false, ...extra,
    };
    if (tagList.length) tags[e.id] = tagList;
    return e;
  };
  const dow = today.getDay();
  let events = [
    ev('local/blocks', 'Deep work: Arabic', 0, 9, 0, 11, 0, { piCall: true }, ['study', 'arabic']),
    ev('local/blocks', 'Gym', 0, 17, 30, 18, 30, {}, ['health']),
    ev('m1/work', 'Team sync', 0, 11, 30, 12, 0, {}, ['work']),
    ev('m1/work', 'Project review', 1, 13, 0, 14, 30, { location: 'Room 4B' }, ['work']),
    ev('g1/personal', 'Dentist', 1, 15, 0, 16, 0, { piCall: true }, ['health']),
    ev('g1/family', 'Dinner with Sam', 2, 18, 30, 20, 0, {}, ['family']),
    ev('i1/feed', 'Board meeting', 2, 13, 0, 14, 0, {}, ['work']),
    ev('local/blocks', 'Writing block', 2, 8, 0, 10, 30, {}, ['writing']),
    ev('m1/work', 'Budget planning', -1, 10, 0, 11, 30, {}, ['work', 'admin']),
    ev('local/blocks', 'Study: Sec+', -1, 14, 0, 16, 0, {}, ['study']),
    ev('local/blocks', 'Arabic flashcards', 1, 19, 0, 19, 45, {}, ['study', 'arabic']),
    ev('local/blocks', 'Run', 2, 7, 0, 7, 45, {}, ['health']),
    ev('local/blocks', 'Sec+ practice exam', 3, 16, 0, 18, 0, {}, ['study']),
    ev('g1/personal', 'Car service', 3 - (dow > 3 ? 7 : 0), 8, 30, 9, 30, {}, ['admin']),
    ev('i1/feed', 'Formation', 1, 6, 0, 6, 45),
    { ...ev('g1/family', 'Leave', 3, 0, 0, 0, 0, {}, ['family']), allDay: true, start: ymd(day(3)), end: ymd(day(5)) },
  ];
  // Ringing in the web app (?webring): Onyx as if open in a browser tab, with a reminder call due now and an
  // alarm in 20 seconds (app.js, tickWebRing).
  if (new URLSearchParams(location.search).has('webring')) {
    const at = (ms) => new Date(Date.now() + ms).toISOString();
    events.push(
      { ...ev('g1/personal', 'Doctor call-back', 0, 0, 0, 0, 0, { piCall: true }, ['health']), start: at(15 * 60000), end: at(45 * 60000), piAlerts: [{ at: at(-5000), kind: 'call' }] },
      { ...ev('local/blocks', 'Take the bread out', 0, 0, 0, 0, 0, { piCall: true }), start: at(5 * 60000), end: at(10 * 60000), piAlerts: [{ at: at(20000), kind: 'alarm' }] },
    );
  }
  const ymdOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const mockCravings = Array.from({ length: 14 }, () => ({ outcome: 'passed', triggers: [] }));
  // The warrior's quest (quest.js): a week of wins already won, unless ?quest=new. ?quest=boss makes the first
  // task a boss task; ?quest=golden starts a golden hour.
  const questMode = new URLSearchParams(location.search).get('quest') || '';
  const mockQuest = { wins: {}, moves: {}, acts: {} };
  if (globalThis.OnyxQuest && questMode !== 'new') {
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const t0 = Date.now() - 7 * 86400000;
    for (let i = 0; i < 70; i++) {
      const w = OnyxQuest.decide(mockQuest.wins, {}, { kind: i % 5 ? 'task' : 'block', ref: `seed${i}`, title: `Earlier win ${i + 1}` }, t0 + i * 2.3 * 3600000, rand);
      mockQuest.wins[w.id] = w;
    }
    if (questMode === 'boss') mockQuest.moves['g1/tl~main/in1'] = 3;
    if (questMode === 'golden') { const g = Object.values(mockQuest.wins).at(-1); g.golden = Date.now() + 8 * 60000; g.at = Date.now() - 60000; }
  }
  const mockAars = { [ymdOf(new Date(Date.now() - 86400000))]: { did: '- Gym (7:00 AM)\n- Grant draft, intro done', better: 'Opened email before the first block and lost 40 minutes.', plan: 'Phone in the drawer, then grant section 2 at 9:00.\nEmail only after lunch.', at: Date.now() - 50000000, updated: Date.now() - 50000000 } };
  let tasks = [
    { id: 'g1/tl~main/in1', title: 'Renew car insurance', label: 'Renew car insurance', arrived: true, provider: 'google', listName: 'My Tasks', date: null, time: null, start: null, call: null, notes: 'Quote from the broker is in my email.' },
    { id: 'g1/tl~main/in2', title: 'Pick up dry cleaning', label: 'Pick up dry cleaning', arrived: true, provider: 'google', listName: 'My Tasks', date: null, time: null, start: null, call: null },
    { id: 'g1/tl~main/in3', title: 'Reply to Dana about the budget', label: 'Reply to Dana about the budget', arrived: true, provider: 'microsoft', listName: 'Outlook Tasks', date: null, time: null, start: null, call: null },
    { id: 'g1/tl~main/a', title: '0800 Site visit', label: 'Site visit', date: ymd(day(1)), time: '08:00', start: day(1, 8).toISOString(), call: { at: day(1, 7).toISOString(), quiet: false, past: false } },
    { id: 'g1/tl~main/b', title: 'Call Alex 2pm', label: 'Call Alex', date: ymd(day(0)), time: '14:00', start: day(0, 14).toISOString(), call: { at: day(0, 13).toISOString(), quiet: false, past: day(0, 14) < new Date() } },
    { id: 'g1/tl~main/c', title: '0700 Check flight time', label: 'Check flight time', date: ymd(day(2)), time: '07:00', start: day(2, 7).toISOString(), call: { at: day(2, 6).toISOString(), quiet: true, past: false } },
    { id: 'g1/tl~main/d', title: 'Renew passport', label: 'Renew passport', date: ymd(day(4)), time: null, start: null, call: null, notes: 'Bring 2 photos and the old passport.\nForm DS-82, fee $130.' },
    { id: 'g1/tl~main/e', title: 'Anki 20 new words', label: 'Anki 20 new words', date: null, time: null, start: null, call: null },
    { id: 'g1/tl~main/f', title: 'Submit travel claim', label: 'Submit travel claim', date: ymd(day(-2)), time: null, start: null, call: null },
    { id: 'g1/tl~main/g', title: 'Read grammar chapter 4', label: 'Read grammar chapter 4', date: null, time: null, start: null, call: null },
    { id: 'g1/tl~main/h', title: 'Book dentist', label: 'Book dentist', date: ymd(day(0)), time: null, start: null, call: null, done: true, completed: day(0, 9).toISOString() },
    { id: 'g1/tl~main/i', title: 'Pay phone bill', label: 'Pay phone bill', date: ymd(day(-1)), time: null, start: null, call: null, done: true, completed: day(-1, 18).toISOString() },
  ].map((t) => ({ listId: 'g1/tl~main', listName: 'My Tasks', color: '#f5b83d', provider: 'google', notes: '', due: t.date, done: false, mirror: false, ...t }));  Object.assign(tags, { 'g1/tl~main/a': ['work'], 'g1/tl~main/d': ['admin'], 'g1/tl~main/e': ['study', 'arabic'], 'g1/tl~main/f': ['admin', 'work'], 'g1/tl~main/g': ['arabic'] });

  // Time chunks (time-chunks.js): study on weekday mornings around the Arabic block, admin this afternoon, Arabic
  // each evening this week. ?chunks=none: none yet.
  const at0 = new Date().toISOString();
  let timeChunks = new URLSearchParams(location.search).get('chunks') === 'none' ? [] : [
    { id: 'chunk/study01', tag: 'study', title: 'Deep work', date: ymd(day(-7)), start: '08:30', end: '12:00', recur: { freq: 'weekly', days: [1, 2, 3, 4, 5] }, until: null, skip: [], created: at0, updated: at0 },
    { id: 'chunk/admin01', tag: 'admin', title: '', date: ymd(day(0)), start: '14:30', end: '16:30', recur: null, until: null, skip: [], created: at0, updated: at0 },
    { id: 'chunk/arabic1', tag: 'arabic', title: '', date: ymd(day(-1)), start: '19:00', end: '20:30', recur: { freq: 'daily' }, until: ymd(day(6)), skip: [], created: at0, updated: at0 },
  ];

  // Boards (whiteboards): none to start with, so the preview shows the first visit (?boards: the example).
  let mockBoards = null; // made when first asked for (boards.js loads after this file)
  const mockSeen = new Map(); // `${id}@${updated}` -> the copy handed out, as the PC remembers them
  const mockSeenAdd = (b) => { if (b?.updated && !mockSeen.has(`${b.id}@${b.updated}`)) mockSeen.set(`${b.id}@${b.updated}`, structuredClone(b)); };
  let mockStamp = 0;
  function mockSaveBoard(b, delay = 0) {
    const run = () => {
      const all = allBoards();
      const i = all.findIndex((x) => x.id === b.id);
      let mine = structuredClone(b);
      if (i >= 0 && b.updated !== all[i].updated) mine = OnyxBoardMerge.merge(mockSeen.get(`${b.id}@${b.updated}`) || null, mine, all[i]);
      mockStamp = Math.max(Date.now(), mockStamp + 1);
      const kept = { ...mine, created: i >= 0 ? all[i].created : mine.created, updated: new Date(mockStamp).toISOString() };
      if (i >= 0) mockBoards[i] = kept; else mockBoards.push(kept);
      mockSeenAdd(kept);
      return structuredClone(kept);
    };
    const ms = delay || +(new URLSearchParams(location.search).get('saveDelay') || 0) || globalThis.__mockSaveDelay || 0;
    return ms ? new Promise((r) => setTimeout(() => r(run()), ms)) : Promise.resolve(run());
  }
  const mockChanged = new Set();
  // The preview's stand-in for a chat changing a board (board_add, board_update…): `fn` changes a copy of it,
  // which is saved as board-api.js saves (from the copy kept now), and the app is told something changed.
  globalThis.__mockChatBoard = async (id, fn) => {
    const cur = allBoards().find((x) => x.id === id) || allBoards()[0];
    const copy = structuredClone(cur);
    fn(copy);
    const kept = await mockSaveBoard(copy, 1);
    for (const f of mockChanged) f();
    return kept;
  };
  const allBoards = () => mockBoards || (mockBoards = new URLSearchParams(location.search).has('boards') && globalThis.OnyxBoards ? [OnyxBoards.newBoard('New board', true)] : []);

  // Globe-only items: notes, and pinned Notion pages and Drive files.
  let notes = [
    { id: 'note/1', title: 'Arabic verb patterns', body: 'Form I-X cheat sheet…', kind: 'note' },
    { id: 'note/2', title: 'Sec+ weak areas', body: 'PKI, port numbers', kind: 'note' },
    { id: 'note/3', title: 'Gift ideas', body: '', kind: 'note' },
    { id: 'note/4', title: 'Random thought', body: '', kind: 'note' },
  ];
  let pins = [
    { id: 'notion/a1', source: 'notion', ref: 'a1', title: 'Study plan 2026', url: 'https://www.notion.so/', kind: 'page' },
    { id: 'notion/a2', source: 'notion', ref: 'a2', title: 'Reading list', url: 'https://www.notion.so/', kind: 'database' },
    { id: 'drive/d1', source: 'drive', ref: 'd1', title: 'Q4 budget', url: 'https://drive.google.com/', kind: 'sheet' },
    { id: 'drive/d2', source: 'drive', ref: 'd2', title: 'Arabic flashcards export', url: 'https://drive.google.com/', kind: 'doc' },
  ];
  Object.assign(tags, { 'note/1': ['arabic', 'study'], 'note/2': ['study'], 'note/3': ['family'], 'notion/a1': ['study'], 'drive/d1': ['work', 'admin'], 'drive/d2': ['arabic'] });
  // The News panel: a few channels and stories (video id, channel, title, minutes ago).
  let newsChannels = [
    { id: 'UC16niRr50-MSBwiO3YDb3RA', name: 'BBC News', on: true },
    { id: 'UChqUTb7kYRX8-EiaN3XFrSQ', name: 'Reuters', on: true },
    { id: 'UCeY0bbntWzzVIaj2z3QigXg', name: 'NBC News', on: true, live: true },
    { id: 'UCNye-wNBqNL5ZzHSJj3l8Bg', name: 'Al Jazeera English', on: true, live: true },
    { id: 'UCknLrEdhRCp1aegoMqRaCZg', name: 'DW News', on: false, live: true },
  ];
  const DEMO_NEWS = [
    ['uo819k4cjhs', 'UC16niRr50-MSBwiO3YDb3RA', 'Global news podcast: the day\'s top stories', 14],
    ['jl4aqRIrwD0', 'UChqUTb7kYRX8-EiaN3XFrSQ', 'LIVE: Students protest over education costs', 38],
    ['pE3naHw-avw', 'UCeY0bbntWzzVIaj2z3QigXg', 'Morning headlines: what you need to know today', 55],
    ['JA_iZjKVYUk', 'UC16niRr50-MSBwiO3YDb3RA', 'Behind the scenes of a new TV drama', 95],
    ['5tQNnrjqkFI', 'UChqUTb7kYRX8-EiaN3XFrSQ', 'King visits city on the north African coast', 140],
    ['nhK-Cw9pNXs', 'UCeY0bbntWzzVIaj2z3QigXg', 'Recovery after surgery "proceeding as expected"', 210],
  ];

  const DEMO_NOTION = [
    { source: 'notion', ref: 'a1', title: 'Study plan 2026', url: 'https://www.notion.so/', kind: 'page', icon: '📚' },
    { source: 'notion', ref: 'a2', title: 'Reading list', url: 'https://www.notion.so/', kind: 'database', icon: '📖' },
    { source: 'notion', ref: 'a3', title: 'Trip packing list', url: 'https://www.notion.so/', kind: 'page', icon: '🧳' },
  ];
  const DEMO_DRIVE = [
    { source: 'drive', ref: 'd1', title: 'Q4 budget', url: 'https://drive.google.com/', kind: 'sheet', account: 'you@gmail.com' },
    { source: 'drive', ref: 'd2', title: 'Arabic flashcards export', url: 'https://drive.google.com/', kind: 'doc', account: 'you@gmail.com' },
    { source: 'drive', ref: 'd3', title: 'Lease agreement.pdf', url: 'https://drive.google.com/', kind: 'pdf', account: 'you@gmail.com' },
  ];

  const allTags = () => {
    const counts = {};
    for (const list of Object.values(tags)) for (const t of list) counts[t] = (counts[t] || 0) + 1;
    for (const c of timeChunks) if (!(c.tag in counts)) counts[c.tag] = 0;
    return Object.keys(counts).sort().map((name) => ({ name, color: tagColors[name] || TAG_COLORS[0], count: counts[name] }));
  };
  const setTags = (id, list) => {
    const clean = [...new Set((list || []).map((t) => String(t).replace(/^#/, '').trim()).filter(Boolean))];
    for (const t of clean) if (!tagColors[t]) tagColors[t] = TAG_COLORS[Object.keys(tagColors).length % TAG_COLORS.length];
    if (clean.length) tags[id] = clean; else delete tags[id];
    return clean;
  };

  // Drive sync (cloud.js on the PC), in one of its states.
  // ?cloud=ask: a Google sign-in from before Drive sync (the window asks for Google's OK once).
  const mockCloud = (st, account = 'you@gmail.com') => ({
    on: st !== 'off' && st !== 'ask', state: st === 'ask' ? 'off' : st, account: st === 'off' || st === 'ask' ? '' : account, accounts: ['you@gmail.com', 'work@company.com'],
    last: st === 'ok' ? Date.now() - 40000 : null, hasCode: st === 'ok', ask: st === 'ask' ? account : '',
    error: { 'needs-code': 'Enter the sync code from one of your other PCs (Settings → Desktops on it).', error: 'Google Drive: HTTP 503', 'no-account': 'Sign in to a Google account in Settings → Calendars, then choose it here.' }[st] || '',
    peers: [],
  });

  const state = {
    version: 'preview',
    settings: {
      hidden: {}, view: 'timeGridWeek', hour12: true, weekStart: 0, tasksPanel: true, closeToTray: true, launchAtLogin: false,
      defaultCalendar: 'local/blocks',
      pi: { enabled: true, taskList: 'g1/tl~main', leadMinutes: 60, quietStart: '22:00', quietEnd: '07:00' },
      mcp: { enabled: true, port: 4747, lan: true },
      ...(new URLSearchParams(location.search).get('coach') === 'on' ? { coach: { on: true, name: 'Sarge', tone: 'clean', calls: true, speak: false } } : {}),
    },
    accounts: [
      { id: 'g1', provider: 'google', label: 'you@gmail.com' },
      { id: 'm1', provider: 'microsoft', label: 'you@outlook.com' },
      { id: 'i1', provider: 'ics', label: 'Team schedule', url: 'https://example.com/team.ics' },
    ],
    calendars,
    google: { ready: true },
    microsoft: { clientId: '' },
    notion: { connected: true, name: 'Onyx', workspace: 'My workspace' },
    mcp: { enabled: true, port: 4747, lan: true, running: true, error: '', token: 'preview-token', addresses: ['192.168.1.20'], peers: ['192.168.1.31:4747'] },
    // ?cloud=off|needs-permission|needs-code|error shows Drive sync in that state.
    desktops: { linked: true, device: 'a1', name: 'DESKTOP-MAIN', invite: null, cloud: mockCloud(new URLSearchParams(location.search).get('cloud') || 'ok'), desktops: [
      { id: 'a1', self: true, name: 'DESKTOP-MAIN', version: 'preview', addresses: ['192.168.1.20:4747', '100.101.12.7:4747'], online: true, seen: Date.now(), error: '' },
      { id: 'b2', self: false, name: 'LAPTOP', version: 'preview', addresses: ['192.168.1.31:4747'], online: true, seen: Date.now() - 12000, error: '' },
      { id: 'c3', self: false, name: 'OFFICE-PC', version: 'preview', addresses: ['10.0.0.8:4747'], online: false, seen: Date.now() - 3 * 86400000, error: 'Not reachable.' },
    ] },
  };
  const snapshot = () => structuredClone({ ...state, tags: allTags(), timeChunks });

  // A live Excel sheet's rules, run by the PC's own code (providers/sheet-rows.js needs no Node) on a demo sheet.
  // It is loaded as a script of the page (the page may not evaluate text), with a `module` for it to fill in.
  let sheetLib = null;
  const sheetRows = () => sheetLib || (sheetLib = new Promise((resolve, reject) => {
    const had = 'module' in window, kept = window.module;
    window.module = { exports: {} };
    const s = document.createElement('script');
    s.src = new URL('../main/providers/sheet-rows.js', location.href).href;
    s.onload = () => { const lib = window.module.exports; if (had) window.module = kept; else delete window.module; resolve(lib); };
    s.onerror = () => reject(new Error('The demo could not load the sheet rules.'));
    document.head.append(s);
  }));
  const demoSheet = () => {
    const day = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`; };
    return [
      ['Job board (the office keeps this up to date)'],
      [],
      ['Job', 'Client', 'Status', 'Day', 'Time', 'Hours', 'Site', 'Notes', 'Onyx?'],
      ['Kitchen remodel', 'Alvarez', 'Booked', day(0), '9:00 AM', 3, '14 Pine St', 'Bring tile samples', true],
      ['Deck repair', 'Chen', 'Insert', day(0), '1-3:30pm', null, 'Lakeview Dr', null, true],
      ['Bathroom tiles', 'Okafor', 'Insert', null, '10:30', 1.5, 'Elm Ave', 'Same day as the deck', true],
      ['Quote visit', 'Patel', 'Maybe', day(1), null, null, null, 'Call first', false],
      ['Fence', 'Nguyen', 'Insert', day(2), null, null, 'Ridge Rd', null, true],
      ['Gutters', 'Smith', 'Done', day(-2), '8:00', 2, null, null, false],
      ['Painting', 'Garcia', 'Insert', 'next week?', null, null, null, null, false],
      ['Inspection', 'City', 'Booked', day(3), '15:00', '45 min', 'Town hall', null, true],
      ['Roof patch', 'Ito', 'Insert', day(4), '7:30 AM', '2h 30m', 'Hill St', 'Ladder on the truck', true],
    ];
  };
  const sheetRules = {}; // account id -> its rules
  const merge = (target, patch) => {
    for (const [k, v] of Object.entries(patch)) {
      if (v && typeof v === 'object' && !Array.isArray(v) && k !== 'hidden') merge(target[k] ||= {}, v); else target[k] = v;
    }
  };
  // Magic add (preview): loads the real planner file once, then plans like the PC does without Claude.
  let magicLib = null;
  async function magicRun(text, date, o, given, travel, inboxIds = [], material = []) {
    magicLib ||= await new Promise((ok, no) => {
      if (window.OnyxMagicPlan) return ok(window.OnyxMagicPlan);
      const sc = document.createElement('script');
      sc.src = '../main/magic-plan.js';
      sc.onload = () => ok(window.OnyxMagicPlan); sc.onerror = () => no(new Error('planner not found'));
      document.head.append(sc);
    });
    const m = state.settings.magic || {};
    const [y, mo, d] = date.split('-').map(Number);
    const day = new Date(y, mo - 1, d);
    const at = (hm) => { const [h, mi] = hm.split(':').map(Number); return new Date(y, mo - 1, d, h, mi).getTime(); };
    let from = at(o.start || m.start || '08:00');
    const to = at(o.end || m.end || '21:00');
    if (Date.now() > from && Date.now() < +day + 86400000) from = Math.max(from, Date.now() + 300000);
    if (to <= from) throw new Error('The day is over: pick tomorrow.');
    // Like the PC: the entries and the timed tasks of that day.
    const all = (await window.onyx.events(day.toISOString(), new Date(+day + 86400000).toISOString())).events;
    const busy = all.filter((e) => (e.kind === 'event' || e.kind === 'task') && !e.allDay && e.start && e.end)
      .map((e) => ({ start: +new Date(e.start), end: +new Date(e.end), place: e.location || null, title: e.title }));
    // The tasks that arrived from other apps and were picked: each is one task, keeping its id.
    const arrived = inboxIds.map((id) => tasks.find((t) => t.id === id)).filter(Boolean)
      .flatMap((t) => [magicLib.readLine(t.label)].map((g) => ({ ...g, ref: t.id, ...(t.minutes ? { minutes: t.minutes, why: 'Length given by the app that sent it' } : {}) })));
    // What was read (preview): its list lines become the steps, in order, as Claude would make them.
    const step = /^\s*(?:[-*]|\d+[.)])\s+/;
    const fromRead = (material || []).flatMap((m, n) => m.text.split('\n').filter((l) => step.test(l)).slice(0, 12)
      .map((l, k) => ({ ...magicLib.estimateLocal(l.replace(step, ''))[0], chain: `m${n + 1}`, step: k + 1, notes: l.replace(step, ''), from: { title: m.title, url: m.url } })));
    const list = magicLib.normalizeTasks(given || [...arrived, ...fromRead, ...(text && text.trim() ? magicLib.estimateLocal(text) : [])]);
    if (!list.length) throw new Error('No tasks found in that. Put one on each line.');
    const r = magicLib.schedule(busy, list, { day, from, to, home: null, travel: false, lunch: false }); // like the PC: no travel, no lunch held
    const iso = (ms) => new Date(ms).toISOString();
    return {
      source: given ? 'edited' : 'local', warning: '', tasks: list, travel: [],
      blocks: r.blocks.map((b) => ({ idx: b.idx, part: b.part, ref: b.ref, title: b.title, start: iso(b.start), end: iso(b.end), minutes: b.minutes, travel: b.travel, place: b.place, why: b.why, kind: b.kind, notes: b.notes || '', from: b.from || null })),
      unplaced: r.unplaced.map((u) => ({ idx: u.idx, ref: u.task.ref, title: u.task.title, minutes: u.task.minutes, reason: u.reason })),
    };
  }

  const inboxDismissed = new Set();
  // Preview only: a task arrives from another app (window.__arrive('Call the landlord')).
  window.__arrive = (title, provider = 'google') => tasks.push({ id: `g1/tl~main/in${Date.now()}`, title, label: title, arrived: true, provider, listName: 'My Tasks', date: null, time: null, start: null, call: null });
  const withTags = (x) => ({ ...x, tags: tags[x.id] || [] });

  // Goals and repeating tasks (goals.js, repeat.js), kept simple.
  const repeats = {};      // task id -> rule
  // Pomodoro splits (hub.js setPomodoro), with a study block that is on right now for the timer.
  const pomodoros = {};
  const blockTasks = {}, blockTicks = {}; // a block's tasks (hub.js setBlockTasks), and each day's ticks
  const blockLinks = { 'local/blocks/1': [{ url: 'https://www.notion.so/', title: 'Study plan 2026', source: 'notion', kind: 'page', icon: '📚' }] }; // a block's links (hub.setBlockLinks)
  const eventColors = {};                  // a block's own colour (hub.js setEventColor)
  const criticalBlocks = {};               // the coach may ring about these (hub.js setCritical)
  const awareEvents = {};                  // just to keep in mind (hub.js setAware)
  {
    const now = Date.now();
    events.push({
      id: 'local/blocks/pomo', calendarId: 'local/blocks', calendarName: 'Time Blocks', color: '#8b7cff', kind: 'event', title: 'Arabic study',
      start: new Date(now - 24 * 60000 - 50000).toISOString(), end: new Date(now + 96 * 60000).toISOString(), allDay: false,
      writable: true, location: '', notes: '', link: '',
    });
    pomodoros['local/blocks/pomo'] = { work: 25, rest: 5 };
    blockTasks['local/blocks/pomo'] = [{ id: 'a1', text: 'Review last week\'s flashcards' }, { id: 'a2', text: 'Read chapter 4' }, { id: 'a3', text: 'Write 10 new sentences' }];
    blockTicks['local/blocks/pomo'] = ['a1'];
  }
  const spawned = {};      // done task id -> the one added after it
  let goals = [{
    id: 'goal/arabic', title: 'Reach B1 Arabic', notes: 'Pass the OPI at level 2.', start: ymd(day(-30)), end: ymd(day(150)), color: '#ffb547', listId: 'g1/tl~main',
    steps: [
      { id: 's1', title: 'Learn the alphabet and its sounds', due: ymd(day(-20)), done: true, taskId: null },
      { id: 's2', title: 'Anki 20 new words', due: null, done: false, taskId: 'g1/tl~main/e', repeat: 'daily', log: [ymd(day(-3)), ymd(day(-2)), ymd(day(-1))].map((date) => ({ date, taskId: null })) },
      { id: 's3', title: 'Read grammar chapter 4', due: null, done: false, taskId: 'g1/tl~main/g' },
    ],
  }];
  tags['goal/arabic'] = ['study'];
  repeats['g1/tl~main/e'] = 'daily';
  // A task that repeats in Google Tasks: missed days pile up as copies with the same name.
  for (const n of [-2, -1, 0]) {
    tasks.push({ id: `g1/tl~main/stretch${n}`, listId: 'g1/tl~main', listName: 'My Tasks', color: '#f5b83d', provider: 'google', title: 'Stretch 07:30', label: 'Stretch', notes: '', due: ymd(day(n)), date: ymd(day(n)), time: '07:30', start: day(n, 7, 30).toISOString(), done: false, mirror: false, call: null });
  }
  const goalOf = (id) => { const g = goals.find((x) => x.steps.some((s) => s.taskId === id)); return g ? { id: g.id, title: g.title, color: g.color } : null; };
  const taskOut = (t) => ({ ...withTags(t), goal: goalOf(t.id), repeat: repeats[t.id] || null, pomodoro: pomodoros[t.id] || null, ...blockBits(t.id) });
  /** A block's checklist (with this day's ticks) and links, for an entry or a timed task (hub.js taskListOf, linksOf). */
  function blockBits(id, series) {
    return {
      ...(blockLinks[series || id]?.length ? { links: blockLinks[series || id] } : {}),
      ...(blockTasks[id]?.length ? { taskList: blockTasks[id].map((t) => ({ ...t, done: (blockTicks[id] || []).includes(t.id) })) } : {}),
    };
  }
  /** Marks copies of the same task (or ones Onyx repeats) as one series, as series.js does. */
  const withSeries = (list) => {
    const groups = new Map();
    for (const t of list) { const k = `${t.listId}|${t.label.toLowerCase()}`; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(t); }
    for (const [key, copies] of groups) {
      const managed = copies.find((t) => repeats[t.id]);
      if (copies.length < 2 && !managed) continue;
      copies.sort((a, b) => String(a.date).localeCompare(String(b.date)));
      const s = {
        key, label: copies[0].label, count: copies.length, rule: managed ? repeats[managed.id] : 'daily', everyDays: null,
        time: copies.find((t) => t.time)?.time || null, managed: !!managed, ids: copies.map((t) => t.id),
        overdue: copies.filter((t) => t.date && t.date < ymd(new Date())).length,
      };
      for (const t of copies) t.series = s;
    }
    return list;
  };
  const timesDue = (rule, start, end) => {
    const span = Math.round((new Date(`${end}T00:00`) - new Date(`${start}T00:00`)) / 86400000) + 1;
    return rule === 'weekly' ? Math.ceil(span / 7) : rule === 'weekdays' ? Math.round((span * 5) / 7) : span;
  };
  const goalOut = (g) => {
    const steps = g.steps.map((s) => {
      const t = s.taskId && tasks.find((x) => x.id === s.taskId);
      const base = t ? { ...s, title: t.title, due: t.date, done: s.repeat ? false : !!t.done } : { ...s };
      if (!s.repeat) return base;
      const log = s.log || [];
      return { ...base, count: log.length, target: timesDue(s.repeat, g.start, g.end), doneToday: log.some((e) => e.date === ymd(new Date())) };
    });
    const share = steps.reduce((sum, s) => sum + (s.repeat ? Math.min(1, s.count / s.target) : s.done ? 1 : 0), 0);
    const done = steps.filter((s) => (s.repeat ? s.count >= s.target : s.done)).length;
    return { ...g, steps, tags: tags[g.id] || [], progress: { done, total: steps.length, percent: steps.length ? Math.round((share / steps.length) * 100) : 0 } };
  };
  const nextDay = (date, rule) => {
    const d = new Date(`${date}T00:00`);
    const step = { daily: 1, weekdays: 1, weekly: 7, biweekly: 14 }[rule];
    do {
      if (step) d.setDate(d.getDate() + step); else if (rule === 'monthly') d.setMonth(d.getMonth() + 1); else d.setFullYear(d.getFullYear() + 1);
    } while (ymd(d) <= ymd(new Date()) || (rule === 'weekdays' && (d.getDay() === 0 || d.getDay() === 6)));
    return ymd(d);
  };
  const addTask = (d) => {
    const t = { id: `g1/tl~main/${seq++}`, listId: 'g1/tl~main', listName: 'My Tasks', color: '#f5b83d', provider: 'google', title: d.title, label: d.title, notes: d.notes || '', due: d.due || null, date: d.due || null, time: null, start: null, done: false, mirror: false, call: null, backburner: !!d.backburner && !d.due };
    if (d.inbox) Object.assign(t, { arrived: true, from: String(d.inbox) }); // made for Magic add (a Hyperfocus "Not now", the MCP server)
    tasks.push(t);
    if (d.tags) setTags(t.id, d.tags);
    return t;
  };
  async function syncGoalSteps(g, incoming) {
    const old = new Map(g.steps.map((s) => [s.id, s]));
    g.steps = (incoming || []).filter((s) => s.title?.trim()).map((raw) => {
      const s = old.get(raw.id) || { id: `s${seq++}`, taskId: null };
      old.delete(s.id);
      const rule = raw.repeat || null;
      Object.assign(s, { title: raw.title.trim(), due: rule ? s.due || raw.due || ymd(new Date()) : raw.due || null, done: rule ? false : !!raw.done });
      for (const k of ['phase', 'measure', 'minutes', 'until', 'time']) if (k in raw) { if (raw[k]) s[k] = raw[k]; else delete s[k]; }
      if (rule) { s.repeat = rule; s.log ||= []; } else delete s.repeat;
      const t = s.taskId && tasks.find((x) => x.id === s.taskId);
      if (t) Object.assign(t, { title: s.title, label: s.title, due: s.due, date: s.due, done: s.done, completed: s.done ? new Date().toISOString() : null });
      else if (!s.done) {
        s.taskId = addTask({ title: s.title, due: s.due, notes: `A step toward: ${g.title}${raw.tip ? `\n\n${raw.tip}` : ''}` }).id;
        // What Magic add gave it for its block (goals.js addTask).
        if (raw.checklist?.length) blockTasks[s.taskId] = raw.checklist.map((text, i) => ({ id: `c${i + 1}`, text }));
        if (raw.links?.length) blockLinks[s.taskId] = raw.links.map((l) => ({ url: l.url, title: l.title, source: 'web' }));
      }
      if (rule) repeats[s.taskId] = rule; else delete repeats[s.taskId];
      return s;
    });
    for (const s of old.values()) if (s.taskId) tasks = tasks.filter((x) => x.id !== s.taskId || x.done);
  }

  const taskEvent = (t) => ({
    id: t.id, calendarId: t.listId, calendarName: t.listName, color: t.color, kind: 'task', title: t.label, location: '', notes: t.notes || '', link: '',
    goal: goalOf(t.id), repeat: repeats[t.id] || null, pomodoro: pomodoros[t.id] || null, leaveBy: t.leaveBy || null,
    writable: false, piCall: !!(t.call && !t.call.quiet && !t.call.past), movable: !t.mirror && !t.done,
    ...(t.start ? { allDay: false, start: t.start, end: new Date(new Date(t.start).getTime() + (pomodoros[t.id]?.minutes || t.minutes || 30) * 60000).toISOString() }
      : { allDay: true, start: t.date, end: ymd(new Date(new Date(`${t.date}T00:00`).getTime() + 86400000)) }),
  });

  window.onyx = {
    state: async () => snapshot(),
    refresh: async () => snapshot(),
    events: async (start, end) => ({
      events: [...events, ...tasks.filter((t) => t.date && !t.mirror).map((t) => ({ ...taskEvent(t), done: !!t.done })),
        ...goals.map(goalOut).map((g) => ({
          id: g.id, calendarId: g.id, calendarName: 'Goals', color: g.color, kind: 'goal', title: g.title, allDay: true,
          start: g.start, end: ymd(new Date(new Date(`${g.end}T00:00`).getTime() + 86400000)), notes: g.notes, writable: false, progress: g.progress,
        }))]
        .filter((e) => new Date(e.end) > new Date(start) && new Date(e.start) < new Date(end))
        .filter((e) => !state.settings.hidden[e.calendarId])
        .map((e) => ({ ...withTags(e), pomodoro: pomodoros[e.id] || null,
          ...(e.kind === 'event' && eventColors[e.id] ? { color: eventColors[e.id], calColor: e.color, ownColor: true } : {}),
          ...(e.kind === 'event' && awareEvents[e.seriesId || e.id] ? { aware: true } : {}),
          ...(criticalBlocks[e.seriesId || e.id] ? { critical: true } : {}),
          ...(e.kind === 'event' || e.kind === 'task' ? blockBits(e.id, e.seriesId) : {}) })),
      errors: [],
    }),
    setPomodoro: async (id, cfg) => { if (cfg) pomodoros[id] = cfg; else delete pomodoros[id]; return pomodoros[id] || null; },
    setBlockLinks: async (key, items) => { const list = (items || []).filter((l) => /^https?:\/\//.test(l.url || '')).map((l) => ({ url: l.url, title: l.title || l.url, source: l.source || 'web', ...(l.kind ? { kind: l.kind } : {}), ...(l.icon ? { icon: l.icon } : {}) })); if (list.length) blockLinks[key] = list; else delete blockLinks[key]; return list; },
    setBlockTasks: async (key, items) => { const list = (items || []).filter((t) => t.text?.trim()).map((t) => ({ id: t.id || Math.random().toString(36).slice(2, 10), text: t.text.trim() })); if (list.length) blockTasks[key] = list; else delete blockTasks[key]; return list; },
    setEventColor: async (key, color) => { if (color) eventColors[key] = color; else delete eventColors[key]; return eventColors[key] || null; },
    // The coach (coach.js on the PC): its settings with a week of made-up numbers. ?coach=on: switched on.
    setCritical: async (key, on) => { if (on) criticalBlocks[key] = true; else delete criticalBlocks[key]; return !!criticalBlocks[key]; },
    coach: (() => {
      const st = { snoozeUntil: 0, roughUntil: 0 };
      const status = async () => structuredClone({ on: false, name: 'Sarge', tone: 'clean', calls: true, speak: false, ...state.settings.coach, ...st,
        quiet: false, cap: { hour: 3, day: 10, half: false }, level: 0, push: true, ring: 'ntfy',
        working: state.settings.coach?.on ? { week: { nudges: 14, answered: 11, ignored: 3, back: 9, minutes: 7, rings: 1 }, before: { nudges: 17, answered: 11, ignored: 6, back: 8, minutes: 12, rings: 0 } }
          : { week: { nudges: 0 }, before: { nudges: 0 } } });
      return {
        status, test: async () => true, onSpeak: () => {}, onAction: (fn) => { window.onyxCoachAction = fn; },
        set: async (o) => {
          if ('snooze' in o) st.snoozeUntil = o.snooze ? Date.now() + 3600000 : 0;
          if ('rough' in o) st.roughUntil = o.rough ? Date.now() + 86400000 : 0;
          return status();
        },
      };
    })(),
    setAware: async (key, on) => { if (on) awareEvents[key] = true; else delete awareEvents[key]; return !!awareEvents[key]; },
    tickBlockTask: async (id, taskId, done) => { const s = new Set(blockTicks[id] || []); if (done) s.add(taskId); else s.delete(taskId); blockTicks[id] = [...s]; return blockTicks[id]; },
    goals: async () => goals.map(goalOut),
    createGoal: async (d) => {
      if (!d.title) throw new Error('A goal needs a name.');
      const g = { id: `goal/${seq++}`, title: d.title, notes: d.notes || '', start: d.start, end: d.end, color: d.color, listId: 'g1/tl~main', steps: [] };
      goals.push(g);
      setTags(g.id, d.tags);
      await syncGoalSteps(g, d.steps);
      return { ...goalOut(g), warnings: [] };
    },
    updateGoal: async (id, d) => {
      const g = goals.find((x) => x.id === id);
      for (const k of ['title', 'notes', 'start', 'end', 'color']) if (k in d) g[k] = d[k]; // what was sent, as the PC does
      if (d.tags) setTags(id, d.tags);
      if ('steps' in d) await syncGoalSteps(g, d.steps);
      return { ...goalOut(g), warnings: [] };
    },
    deleteGoal: async (id) => {
      const g = goals.find((x) => x.id === id);
      for (const s of g.steps) if (s.taskId) tasks = tasks.filter((x) => x.id !== s.taskId || x.done);
      goals = goals.filter((x) => x !== g);
      delete tags[id];
    },
    repeatTask: async (id, rule) => {
      const t = tasks.find((x) => x.id === id);
      if (rule) repeats[id] = rule; else delete repeats[id];
      if (rule && !t.date) Object.assign(t, { due: ymd(new Date()), date: ymd(new Date()) });
      return taskOut(t);
    },
    shareSenders: async () => ({ senders: [{ id: 'g1', label: 'you@gmail.com', provider: 'google' }, { id: 'm1', label: 'you@outlook.com', provider: 'microsoft' }], recents: ['sam@example.com'] }),
    shareEmail: async (d) => {
      const to = String(d.to || '').split(/[\s,;]+/).filter(Boolean);
      if (!to.length) throw new Error('Enter who to send it to.');
      if (d.accountId === 'm1') throw new Error('To send from you@outlook.com, connect it again once in Settings → Calendars: Onyx now asks to send email too.');
      window.onyxSent = [...(window.onyxSent || []), d];
      return { sent: to.length, to, from: 'you@gmail.com' };
    },
    sharePages: async (q) => ({ connected: true, pages: [{ ref: 'p1', title: 'Weekly plan', url: 'https://notion.so/p1', kind: 'page', icon: '🗓️' }, { ref: 'p2', title: 'Reading list', url: 'https://notion.so/p2', kind: 'page', icon: '' }]
      .filter((p) => !q || p.title.toLowerCase().includes(String(q).toLowerCase())) }),
    shareNotion: async (d) => { window.onyxSentNotion = [...(window.onyxSentNotion || []), d]; return { ok: true }; },
    createEvent: async (d) => {
      const c = cal(d.calendarId);
      const e = { id: `${c.id}/${seq++}`, calendarId: c.id, calendarName: c.name, color: c.color, kind: 'event', location: '', link: '', writable: true, ...d, title: d.blank ? '' : d.title || 'Time block' };
      delete e.tags;
      if (d.recur) e.seriesId = e.id; // shown as one block: enough to see the repeat in the window
      events.push(e);
      setTags(e.id, d.tags);
      return withTags(e);
    },
    updateEvent: async (id, patch) => {
      const e = events.find((x) => x.id === id);
      const { tags: newTags, seriesId, from, ...rest } = patch;
      Object.assign(e, rest);
      if (newTags) setTags(id, newTags);
      if (patch.calendarId) Object.assign(e, { calendarName: cal(patch.calendarId).name, color: cal(patch.calendarId).color });
      return withTags(e);
    },
    setLeaveBy: async (id, minutes) => { const e = events.find((x) => x.id === id); if (e) e.leaveBy = minutes || null; return e?.leaveBy ?? null; },
    ackCall: async (id) => { const e = events.find((x) => x.id === id); if (e) e.callAck = true; return true; },
    deleteEvent: async (id) => { events = events.filter((x) => x.id !== id); delete tags[id]; },
    setCall: async (event, on, before) => { const e = events.find((x) => x.id === event.id); e.piCall = on; e.callBefore = on ? before ?? null : null; return { piCall: on, callBefore: e.callBefore }; },
    tasks: async () => ({
      tasks: withSeries(tasks.filter((t) => !t.done).map(taskOut)), errors: [],
      inbox: tasks.filter((t) => t.arrived && !t.start && !t.done && !inboxDismissed.has(t.id)).map((t) => t.id),
    }),
    updateSeries: async (key, d) => {
      const copies = withSeries(tasks.filter((t) => !t.done).map(taskOut)).filter((t) => t.series?.key === key);
      if (d.rule !== undefined && !copies[0]?.series.managed) throw new Error('Google Tasks does not let other apps change how often its tasks repeat. Change that in the Google Tasks app; the name, time and notes can be changed here.');
      for (const c of copies) {
        const t = tasks.find((x) => x.id === c.id);
        Object.assign(t, { label: d.label, title: d.time ? `${d.label} ${d.time}` : d.label, time: d.time || null, ...('notes' in d ? { notes: d.notes } : {}) });
      }
      return { changed: copies.length, warnings: [] };
    },
    stopSeries: async (key) => {
      const copies = withSeries(tasks.filter((t) => !t.done).map(taskOut)).filter((t) => t.series?.key === key);
      tasks = tasks.filter((t) => !copies.some((c) => c.id === t.id));
      return { deleted: copies.length, warnings: [] };
    },
    clearSeries: async (key) => {
      const copies = withSeries(tasks.filter((t) => !t.done).map(taskOut)).filter((t) => t.series?.key === key);
      const late = copies.filter((t) => t.date < ymd(new Date()));
      const keep = late.length === copies.length ? late.at(-1) : null;
      for (const c of late) if (c !== keep) Object.assign(tasks.find((x) => x.id === c.id), { done: true, completed: new Date().toISOString() });
      return { done: late.length - (keep ? 1 : 0) };
    },
    setGoalStep: async (id, stepId, done) => {
      const g = goals.find((x) => x.id === id);
      const s = g.steps.find((x) => x.id === stepId);
      const today = ymd(new Date());
      if (s.repeat) {
        s.log ||= [];
        if (done && !s.log.some((e) => e.date === today)) s.log.push({ date: today, taskId: null });
        if (!done) s.log = s.log.filter((e) => e.date !== today);
      } else {
        s.done = done;
        const t = s.taskId && tasks.find((x) => x.id === s.taskId);
        if (t) Object.assign(t, { done, completed: done ? new Date().toISOString() : null });
      }
      return goalOut(g);
    },
    archivedTasks: async (from, to = from) => {
      const min = new Date(`${from}T00:00`), max = new Date(new Date(`${to}T00:00`).getTime() + 86400000);
      const done = tasks.filter((t) => t.done && t.completed && new Date(t.completed) >= min && new Date(t.completed) < max);
      return { tasks: done.sort((a, b) => b.completed.localeCompare(a.completed)).map(withTags), errors: [] };
    },
    createTask: async (d) => taskOut(addTask(d)),
    emails: async () => ({ emails: [
      { id: 'mail:g1:1', provider: 'gmail', account: 'you@gmail.com', subject: 'Flight confirmation: SFO → JFK', from: 'United Airlines', date: new Date().toISOString(), preview: 'Your trip on Oct 22 is confirmed.', link: 'https://mail.google.com', tags: [] },
      { id: 'mail:m1:2', provider: 'outlook', account: 'you@outlook.com', subject: 'Quarterly report draft', from: 'Dana', date: new Date(Date.now() - 86400000).toISOString(), preview: 'Can you look over section 3 by Friday?', link: 'https://outlook.office.com/mail/', tags: ['work'] },
    ], problems: [] }),
    setEventDone: async (id, done) => { const e = events.find((x) => x.id === id); if (e) e.done = !!done; return !!done; },
    setBackburner: async (id, on) => { const t = tasks.find((x) => x.id === id); if (t) t.backburner = !!on; return !!on; },
    updateTask: async (id, patch) => {
      const t = tasks.find((x) => x.id === id);
      const { tags: newTags, ...rest } = patch;
      Object.assign(t, rest);
      if ('done' in rest) t.completed = rest.done ? new Date().toISOString() : null;
      if (rest.title) t.label = rest.title;
      if ('due' in rest) {
        t.date = rest.due;
        t.start = rest.due && t.time ? new Date(`${rest.due}T${t.time}`).toISOString() : null;
        t.call = null;
      }
      if (newTags) setTags(id, newTags);
      if (rest.done === true && repeats[id]) {
        // A repeating task done: the next one, and the rule (and goal step) move to it.
        const next = addTask({ title: t.title, due: nextDay(t.date || ymd(new Date()), repeats[id]), notes: t.notes, tags: tags[id] });
        repeats[next.id] = repeats[id];
        delete repeats[id];
        spawned[id] = next.id;
        for (const g of goals) for (const s of g.steps) if (s.taskId === id) s.taskId = next.id;
        return { ...taskOut(t), next: taskOut(next) };
      }
      if (rest.done === false && spawned[id] && repeats[spawned[id]]) {
        const nextId = spawned[id];
        repeats[id] = repeats[nextId];
        delete repeats[nextId];
        for (const g of goals) for (const s of g.steps) if (s.taskId === nextId) s.taskId = id;
        tasks = tasks.filter((x) => x.id !== nextId);
        delete spawned[id];
      }
      return taskOut(t);
    },
    resizeTask: async (id, to) => {
      const t = tasks.find((x) => x.id === id);
      if (to.start && (!t.start || +new Date(to.start) !== +new Date(t.start))) await window.onyx.moveTask(id, { start: to.start });
      t.minutes = to.minutes;
      return taskOut(t);
    },
    dismissInbox: async (id) => { inboxDismissed.add(id); return true; },
    receiveTask: async (link) => {
      const q = new URL(link).searchParams;
      const id = `g1/tl~main/in${Date.now()}`;
      tasks.push({ id, title: q.get('title'), label: q.get('title'), arrived: true, from: q.get('from') || 'app', provider: 'google', listName: 'My Tasks', date: q.get('due') || ymd(day(0)), time: null, start: null, call: null, minutes: Number(q.get('minutes')) || null });
      return { taskId: id, title: q.get('title'), date: q.get('due') || ymd(day(0)), minutes: Number(q.get('minutes')) || null, from: q.get('from') || 'app', created: true };
    },
    takeMagicLink: async () => { const d = window.__magicLink || null; window.__magicLink = null; return d; },
    onMagicLink: (fn) => { window.__onMagicLink = fn; },
    // A board link (onyx://board), handed in by the preview: window.__boardLink = { title, text }, then window.__onBoardLink().
    takeBoardLink: async () => { const d = window.__boardLink || null; window.__boardLink = null; return d; },
    onBoardLink: (fn) => { window.__onBoardLink = fn; },
    planTask: async (id, to) => {
      const t = tasks.find((x) => x.id === id);
      const prev = { title: t.title, due: t.due || null, minutes: t.minutes || null, leaveBy: t.leaveBy || null, state: 'new' };
      await window.onyx.moveTask(id, { start: to.start });
      t.minutes = to.minutes; t.leaveBy = to.leaveBy || null; inboxDismissed.add(id);
      return { task: taskOut(t), prev };
    },
    unplanTask: async (id, prev) => {
      const t = tasks.find((x) => x.id === id);
      Object.assign(t, { date: prev.due, due: prev.due, time: null, start: null, minutes: prev.minutes, leaveBy: prev.leaveBy });
      inboxDismissed.delete(id);
      return true;
    },
    moveTask: async (id, to) => {
      const t = tasks.find((x) => x.id === id);
      if (to.start) {
        const d = new Date(to.start);
        t.date = ymd(d); t.due = t.date; t.time = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; t.start = d.toISOString();
      } else {
        t.date = to.date; t.due = to.date; t.time = null; t.start = null;
      }
      t.call = null;
      return taskOut(t);
    },
    deleteTask: async (id) => { tasks = tasks.filter((x) => x.id !== id); delete tags[id]; },
    setTags: async (id, list) => setTags(id, list),
    setTagColor: async (tag, color) => { tagColors[tag] = color; return snapshot(); },
    renameTag: async (from, to) => {
      for (const [id, list] of Object.entries(tags)) tags[id] = [...new Set(list.map((t) => (t === from ? to : t)))];
      tagColors[to] ||= tagColors[from];
      return snapshot();
    },
    deleteTag: async (tag) => {
      for (const [id, list] of Object.entries(tags)) { tags[id] = list.filter((t) => t !== tag); if (!tags[id].length) delete tags[id]; }
      return snapshot();
    },
    globe: async () => ({ notes: notes.map(withTags), pins: pins.map(withTags) }),
    createNote: async (d) => { const n = { id: `note/${seq++}`, title: d.title || 'Untitled note', body: d.body || '', created: new Date().toISOString(), updated: new Date().toISOString(), kind: 'note' }; notes.push(n); setTags(n.id, d.tags); return withTags(n); },
    updateNote: async (id, d) => { const n = notes.find((x) => x.id === id); Object.assign(n, { title: d.title ?? n.title, body: d.body ?? n.body }); if (d.tags) setTags(id, d.tags); return withTags(n); },
    deleteNote: async (id) => { notes = notes.filter((x) => x.id !== id); delete tags[id]; },
    // Boards (whiteboards), kept for this visit as the PC keeps them (src/main/boards.js).
    boards: async () => { allBoards().forEach(mockSeenAdd); return structuredClone(allBoards()).sort((a, b) => (a.updated < b.updated ? 1 : -1)); },
    // Merged as the PC merges a save with a change made since (src/main/boards.js, board-merge.js).
    saveBoard: async (b) => mockSaveBoard(b),
    deleteBoard: async (id) => { mockBoards = allBoards().filter((x) => x.id !== id); return { ok: true }; },
    // The blocker (blocklists.js, blocker.js), kept for this visit: one list to start with (?blocker=none: none yet).
    blocker: (() => {
      let lists = new URLSearchParams(location.search).get('blocker') === 'none' ? [] : [{
        id: 'bl-work', name: 'Work hours', sites: ['youtube.com', 'youtu.be', 'reddit.com', 'x.com', 'twitter.com'],
        phoneApps: [{ pkg: 'com.google.android.youtube', label: 'YouTube' }, { pkg: 'com.reddit.frontpage', label: 'Reddit' }, { pkg: 'com.twitter.android', label: 'X' }],
        pcApps: [{ exe: 'discord.exe', label: 'Discord' }], schedule: [{ days: [1, 2, 3, 4, 5], start: '09:00', end: '17:00' }],
        manual: { on: false, until: 0 }, skipUntil: 0, duringFocus: true, updated: Date.now() - 86400000,
      }];
      const out = () => ({ lists: structuredClone(lists), at: Math.max(0, ...lists.map((l) => l.updated || 0)) });
      const pc = { windows: true, sites: true, blocking: [], applied: false, conflict: null, on: [], closed: [{ label: 'Discord', at: Date.now() - 50 * 60000 }] };
      return {
        lists: async () => out(),
        save: async (l) => { const i = lists.findIndex((x) => x.id === l.id); if (i >= 0) lists[i] = structuredClone(l); else lists.push(structuredClone(l)); return out(); },
        remove: async (id) => { lists = lists.filter((x) => x.id !== id); return out(); },
        pc: {
          status: async () => ({ ...pc }),
          set: async (o) => { if (o.sites != null) pc.sites = !!o.sites; return { ...pc }; },
          apps: async () => [{ exe: 'discord.exe', label: 'Discord', running: true }, { exe: 'steam.exe', label: 'Steam', running: true }, { exe: 'chrome.exe', label: 'Google Chrome', running: true },
            { exe: 'spotify.exe', label: 'Spotify', running: false }, { exe: 'robloxplayerbeta.exe', label: 'Roblox Player', running: false }],
        },
        phone: { status: async () => ({ ...out(), allowed: !new URLSearchParams(location.search).has('noaccess'), running: true }) },
      };
    })(),
    // Time chunks, kept for this visit as the PC keeps them (src/main/time-chunks.js).
    timeChunks: async () => structuredClone(timeChunks),
    saveTimeChunk: async (c) => {
      const old = timeChunks.find((x) => x.id === c.id);
      const kept = window.OnyxChunks.clean({ ...(old ? { created: old.created } : {}), ...c });
      kept.tag = Object.keys(tagColors).find((t) => t.toLowerCase() === kept.tag.toLowerCase()) || kept.tag;
      if (!tagColors[kept.tag]) tagColors[kept.tag] = TAG_COLORS[Object.keys(tagColors).length % TAG_COLORS.length];
      timeChunks = old ? timeChunks.map((x) => (x.id === c.id ? kept : x)) : [...timeChunks, kept];
      return structuredClone(timeChunks);
    },
    deleteTimeChunk: async (id, d) => {
      const c = timeChunks.find((x) => x.id === id);
      if (c && d && c.recur) c.skip = [...(c.skip || []), d];
      else timeChunks = timeChunks.filter((x) => x.id !== id);
      return structuredClone(timeChunks);
    },
    addPin: async (r) => {
      if (r.source === 'web') {
        let u; try { u = new URL(/^www\./i.test(r.url) ? `https://${r.url}` : r.url); } catch { throw new Error('That is not a web address.'); }
        r = { ...r, url: u.href, ref: u.href, title: r.title || u.hostname.replace(/^www\./, ''), kind: 'link' };
      }
      const p = { id: `${r.source}/${r.ref}`, source: r.source, ref: r.ref, title: r.title, url: r.url, kind: r.kind, notes: r.notes || '' };
      pins = [...pins.filter((x) => x.id !== p.id), p]; setTags(p.id, r.tags); return withTags(p);
    },
    // The preview has no file system: picking "finds" a file, dropping uses the file's name.
    addFiles: async (paths, t) => paths.map((p) => {
      const name = p.split(/[\\/]/).pop();
      const pin = { id: `local/${p}`, source: 'local', ref: p, title: name, url: '', path: p, kind: /\.pdf$/i.test(p) ? 'pdf' : /\./.test(name) ? 'file' : 'dir', notes: '' };
      pins = [...pins.filter((x) => x.id !== pin.id), pin];
      if (t?.length) setTags(pin.id, t);
      return withTags(pin);
    }),
    pickFiles: async (folders, t) => window.onyx.addFiles([folders ? 'C:\\Users\\you\\Documents\\Arabic course' : 'C:\\Users\\you\\Desktop\\Lease agreement.pdf'], t),
    openFile: async () => {},
    pathOf: (file) => `C:\\Users\\you\\Desktop\\${file.name}`,
    updatePin: async (id, d) => { const p = pins.find((x) => x.id === id); if (d.tags) setTags(id, d.tags); if ('notes' in d) p.notes = d.notes; return withTags(p); },
    news: async (force, mode) => {
      const on = newsChannels.filter((c) => c.on);
      const stories = DEMO_NEWS.filter(([, ch]) => on.some((c) => c.id === ch)).map(([id, ch, title, min]) => ({
        id, title, channelId: ch, channel: newsChannels.find((c) => c.id === ch).name,
        published: new Date(Date.now() - min * 60000).toISOString(), thumb: `https://i.ytimg.com/vi/${id}/mqdefault.jpg`,
      }));
      return { stories, channels: structuredClone(newsChannels), errors: [], language: mode === 'tamkeen' ? { code: 'ar', name: 'Arabic' } : null };
    },
    setNewsChannel: async (id, on) => { newsChannels.find((c) => c.id === id).on = on; return structuredClone(newsChannels); },
    removeNewsChannel: async (id) => { newsChannels = newsChannels.filter((c) => c.id !== id); return structuredClone(newsChannels); },
    resetNewsChannels: async () => structuredClone(newsChannels),
    // Your YouTube (youtube.js on the PC): a pretend account and two playlists.
    youtubeStatus: async () => ({ connected: !!window.__ytOn, account: window.__ytOn ? 'you@gmail.com' : null, google: ['you@gmail.com'] }),
    connectYouTube: async () => { window.__ytOn = true; return { connected: true, account: 'you@gmail.com', google: ['you@gmail.com'] }; },
    disconnectYouTube: async () => { window.__ytOn = false; return { connected: false, account: null, google: ['you@gmail.com'] }; },
    youtubePlaylists: async () => {
      if (!window.__ytOn) { const err = new Error('Connect your YouTube first.'); throw err; }
      return [{ id: 'LL', title: 'Liked videos', count: null, thumb: '', liked: true },
        { id: 'PLdemo_focus', title: 'Focus music', count: 3, thumb: 'https://i.ytimg.com/vi/jfKfPfyJRdk/mqdefault.jpg' },
        { id: 'PLdemo_arabic', title: 'Arabic listening', count: 2, thumb: 'https://i.ytimg.com/vi/uo819k4cjhs/mqdefault.jpg' }];
    },
    youtubeItems: async (id) => (id === 'PLdemo_arabic'
      ? [{ id: 'uo819k4cjhs', title: 'Global news podcast', channel: 'BBC', thumb: 'https://i.ytimg.com/vi/uo819k4cjhs/mqdefault.jpg' }, { id: 'jfKfPfyJRdk', title: 'lofi hip hop radio', channel: 'Lofi Girl', thumb: 'https://i.ytimg.com/vi/jfKfPfyJRdk/mqdefault.jpg' }]
      : [{ id: 'jfKfPfyJRdk', title: 'lofi hip hop radio', channel: 'Lofi Girl', thumb: 'https://i.ytimg.com/vi/jfKfPfyJRdk/mqdefault.jpg' }, { id: 'uo819k4cjhs', title: 'Global news podcast', channel: 'BBC', thumb: 'https://i.ytimg.com/vi/uo819k4cjhs/mqdefault.jpg' }]),
    browseYouTube: async () => { window.__ytBrowsed = (window.__ytBrowsed || 0) + 1; return true; },
    addNewsChannel: async (input) => {
      const handle = String(input).replace(/^.*@/, '').trim();
      if (!/^[\w.-]{3,30}$/.test(handle)) throw new Error('Paste a YouTube channel link or its @handle.');
      newsChannels.push({ id: `UC${handle.padEnd(22, 'x').slice(0, 22)}`, name: handle, on: true, custom: true });
      return structuredClone(newsChannels);
    },
    setMemo: async (id, text) => { const e = events.find((x) => x.id === id); if (e) e.memo = String(text || '').trimEnd(); return e?.memo || ''; },
    removePin: async (id) => { pins = pins.filter((x) => x.id !== id); delete tags[id]; },
    searchNotion: async (q) => DEMO_NOTION.filter((r) => r.title.toLowerCase().includes(String(q).toLowerCase())),
    searchDrive: async (q) => DEMO_DRIVE.filter((r) => r.title.toLowerCase().includes(String(q).toLowerCase())),
    connectNotion: async () => snapshot(),
    disconnectNotion: async () => snapshot(),
    pairing: async () => ({ link: 'onyx://pair?a=192.168.1.20%3A4747&t=preview-token', page: 'http://192.168.1.20:4747/pair#a=192.168.1.20%3A4747&t=preview-token', qr: '', addresses: ['192.168.1.20:4747'], token: 'preview-token', running: true, lan: true }),
    settings: async (patch) => { merge(state.settings, patch); return snapshot(); },
    // Linked desktops (sync.js on the PC).
    desktops: async () => structuredClone(state.desktops),
    inviteDesktop: async () => { state.desktops.invite = { code: 'K7QM-4XPA', expires: Date.now() + 600000, addresses: ['192.168.1.20:4747', '100.101.12.7:4747'] }; return structuredClone(state.desktops); },
    cancelInvite: async () => { state.desktops.invite = null; return structuredClone(state.desktops); },
    joinDesktop: async (address, code) => {
      if (String(code).replace(/[^a-z0-9]/gi, '').length !== 8) throw new Error('The code is 8 letters and numbers, like ABCD-2345.');
      return snapshot();
    },
    cloudOn: async (account) => { state.desktops.cloud = mockCloud('ok', account); return structuredClone(state.desktops); },
    cloudAllow: async () => { state.desktops.cloud = mockCloud('ok'); return structuredClone(state.desktops); },
    cloudCode: async (code) => {
      if (String(code).replace(/[^a-z0-9]/gi, '').length !== 16) throw new Error('The sync code is 16 letters and numbers, like ABCD-EFGH-JKLM-NPQR.');
      state.desktops.cloud = mockCloud('ok');
      return structuredClone(state.desktops);
    },
    cloudShowCode: async () => 'K7QM-4XPA-RT9C-WD2H',
  cloudHandoff: async () => 'T05YMWV4YW1wbGUtc2V0dXA',
    cloudOff: async () => { state.desktops.cloud = mockCloud('off'); return structuredClone(state.desktops); },
    // The phone's own screens (?launcher): Home & lock screen, with a layout per screen as the app keeps them (LockLayout).
    launcher: new URLSearchParams(location.search).has('launcher') ? (() => {
      const info = { show: 'lock', isHome: false, notifications: true, overlay: false, notiflist: false, fullScreen: true, alarm: false, cover: true, doomscroll: false, doomMinutes: 10,
        // The doomscroll saver as the app keeps it: which apps count, the daily limits, and today's time on each (ms).
        doomAllowed: true, doomNames: ['Instagram', 'TikTok', 'YouTube', 'Facebook', 'X', 'Snapchat', 'Reddit', 'Threads', 'Pinterest', 'Bluesky', 'Tumblr', 'Twitch', 'LinkedIn', 'BeReal', 'CapCut', 'VK', '9GAG'],
        doomOff: ['LinkedIn', 'BeReal', 'CapCut', 'VK', '9GAG', 'Tumblr', 'Twitch', 'Bluesky', 'Pinterest'], doomExtra: [{ pkg: 'com.supercell.clashroyale', label: 'Clash Royale' }],
        doomSites: [{ host: 'netflix.com', label: 'netflix.com' }],
        doomBuiltInSites: { 'instagram.com': 'Instagram', 'tiktok.com': 'TikTok', 'youtube.com': 'YouTube', 'youtu.be': 'YouTube', 'facebook.com': 'Facebook', 'x.com': 'X', 'twitter.com': 'X', 'reddit.com': 'Reddit', 'linkedin.com': 'LinkedIn' },
        doomLimits: { Instagram: 30, YouTube: 60, 'netflix.com': 45 }, doomUsed: { Instagram: 31 * 60000, YouTube: 22 * 60000, TikTok: 9 * 60000, 'Clash Royale': 40000, 'netflix.com': 12 * 60000 } };
      const screens = {
        lock: { layout: { order: ['clock', 'now', 'goals', 'quick', 'day', 'shortcuts', 'music', 'notifications', 'noise'], hidden: ['noise'], clockSize: 'small', align: 'center', date: true, dim: 80, shortcutLook: 'tiles' },
          shortcuts: [{ id: 's1', kind: 'link', target: 'https://docs.google.com/forms/migraine', label: 'Log migraine', icon: '🤕' }, { id: 's2', kind: 'link', target: 'spotify:', label: 'Pick', icon: '🗣️' }, { id: 's3', kind: 'app', target: 'com.unstick', label: 'Unstick', icon: '😵' }, { id: 's4', kind: 'link', target: 'https://lichess.org', label: 'Game', icon: '❤️', image: 'mockpicture01.png' }] },
        home: { layout: { order: ['clock', 'onyx', 'shortcuts', 'widgets', 'apps', 'noise'], hidden: ['noise'], clockSize: 'medium', align: 'left', date: true, dim: 0, shortcutLook: 'pills' }, shortcuts: [] },
      };
      // Pictures kept as shortcuts' icons (ShortcutImages): name → address. "Game" starts with one; a picture picked
      // here is an SVG (a wide one, with no size of its own), drawn by the page and handed back as a PNG.
      const svg = (body, box) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${body}</svg>`;
      const images = { 'mockpicture01.png': `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg('<defs><linearGradient id="g" x2="0" y2="1"><stop offset="0" stop-color="#ff9a5a"/><stop offset="1" stop-color="#8b4fd8"/></linearGradient></defs><rect width="64" height="64" fill="url(#g)"/><circle cx="32" cy="30" r="13" fill="#ffe08a"/><path d="M0 50 L18 34 L30 44 L44 28 L64 46 V64 H0 Z" fill="#2b1d4a"/>', '0 0 64 64'))}` };
      const picked = svg('<rect width="48" height="32" fill="#3fd0c9"/><path d="M24 5 L27.5 13 L36 13.6 L29.5 19 L31.6 27.5 L24 23 L16.4 27.5 L18.5 19 L12 13.6 L20.5 13 Z" fill="#fff"/>', '0 0 48 32');
      // What the phone's cards show now (OnyxPanel.preview) and its screen in dp, as the app reports them.
      const panel = () => {
        const at = (days, hours, minutes = 0) => { const d = new Date(); d.setDate(d.getDate() + days); d.setHours(hours, minutes, 0, 0); return d.getTime(); };
        const day = (days) => at(days, 0);
        return {
          now: null, next: { title: 'Set blocks', start: at(1, 7), end: at(1, 8), allDay: false, done: false, color: '#FF6B6B', now: false, call: false, today: false, leaveAt: 0 },
          goals: [{ title: 'Tamkeen', percent: 2, color: '#5FD38D' }],
          today: [{ title: 'Anki 20 new words', start: day(0), end: day(1), allDay: true, done: false, color: '#F5B83D', now: false, call: false },
            { title: 'Morning, vegas nerve, make space', start: day(0), end: day(1), allDay: true, done: false, color: '#F5B83D', now: false, call: false }],
          tomorrow: [{ title: 'Set blocks', start: at(1, 7), end: at(1, 8), allDay: false, done: false, color: '#FF6B6B', now: false, call: false }],
          waiting: 3, updated: Date.now() - 4 * 60000, error: '', h24: false,
        };
      };
      const setup = (screen) => ({ screen, ...structuredClone(screens[screen]), max: 12, panel: panel(), phone: { w: 363.6, h: 800, top: 36, bottom: 20 },
        images: Object.fromEntries(Object.entries(images).filter(([name]) => screens[screen].shortcuts.some((s) => s.image === name))) });
      return {
        info: async () => ({ ...info }),
        set: async (show) => { info.show = show; return { ...info }; },
        setCover: async (v) => { info.cover = v; return { ...info }; },
        setAlarm: async (v) => { info.alarm = v; return { ...info }; },
        setDoomscroll: async ({ on, minutes, off, extra, sites, limits } = {}) => {
          if (on != null) info.doomscroll = !!on;
          if (minutes) info.doomMinutes = minutes;
          if (off) info.doomOff = off;
          if (extra) info.doomExtra = extra;
          if (sites) info.doomSites = sites;
          if (limits) info.doomLimits = Object.fromEntries(Object.entries(limits).filter(([, m]) => m > 0));
          return structuredClone(info);
        },
        previewDoomscroll: async () => ({ shown: true }),
        open: async () => {},
        lockSetup: async (screen = 'lock') => setup(screen),
        setLockSetup: async (o, screen = 'lock') => { if (o.layout) screens[screen].layout = structuredClone(o.layout); if (o.shortcuts) screens[screen].shortcuts = structuredClone(o.shortcuts); return setup(screen); },
        shortcutApps: async () => [{ pkg: 'com.spotify.music', label: 'Spotify' }],
        pickShortcutFile: async () => ({ cancelled: true }),
        pickShortcutImage: async () => ({ svg: picked }),
        saveShortcutImage: async (png) => {
          const name = `mock${Date.now().toString(36)}.png`;
          images[name] = `data:image/png;base64,${png}`;
          return { image: name, url: images[name] };
        },
        tryShortcut: async () => {},
      };
    })() : undefined,
    // The phone's alarm ringing (?ringing), as Alerts tells it: the Turn off bar, until it is turned off.
    alerts: new URLSearchParams(location.search).has('ringing') ? (() => {
      let on = true;
      const state = () => ({ ringing: on ? { id: 'alarm-demo', title: 'Dentist', start: Date.now() + 10 * 60000, kind: 'event' } : null, calling: [], later: 0 });
      return { state: async () => state(), off: async () => { on = false; window.turnedOff = (window.turnedOff || 0) + 1; return { ...state(), turnedOff: 1 }; }, take: async () => ({ ...state(), toSend: [] }) };
    })() : undefined,
    // The phone's noise machine (?launcher), as the app keeps it (NoiseService): no sound here, only its state.
    noise: new URLSearchParams(location.search).has('launcher') ? (() => {
      const n = { playing: false, kind: 'waves', volume: 35, minutes: 0, endsAt: 0 };
      const out = () => ({ ...n, endsAt: n.playing ? n.endsAt : 0 });
      return {
        state: async () => out(),
        play: async (kind, volume, minutes = 0) => { Object.assign(n, { playing: true, kind, volume, minutes, endsAt: minutes ? Date.now() + minutes * 60000 : 0 }); return out(); },
        stop: async () => { n.playing = false; return out(); },
        volume: async (volume) => { n.volume = volume; return out(); },
      };
    })() : undefined,
    // "Hey Claude" on the phone (?launcher), as the app keeps it (VoiceService, VoiceModel): the download runs
    // in a few seconds here, and listening is only a state.
    voice: new URLSearchParams(location.search).has('launcher') ? (() => {
      const SIZE = 41205931;
      const v = { available: true, model: 'none', done: 0, total: SIZE, size: SIZE, on: false, listening: false, status: 'off', phrase: 'hey claude', claude: true, chime: true, mic: true, waiting: 0, micAsk: 'ok' };
      let t = 0;
      const out = () => ({ ...v });
      return {
        state: async () => out(),
        set: async (o = {}) => {
          if ('phrase' in o) v.phrase = String(o.phrase).toLowerCase();
          if ('claude' in o) v.claude = !!o.claude;
          if ('chime' in o) v.chime = !!o.chime;
          if (o.download && v.model !== 'downloading') {
            Object.assign(v, { model: 'downloading', done: 0 });
            clearInterval(t);
            t = setInterval(() => { v.done = Math.min(SIZE, v.done + SIZE / 8); if (v.done >= SIZE) { clearInterval(t); v.model = 'ready'; } }, 400);
          }
          if (o.cancel) { clearInterval(t); Object.assign(v, { model: 'none', done: 0 }); }
          if (o.remove) Object.assign(v, { model: 'none', on: false, listening: false, status: 'off' });
          if ('on' in o) {
            Object.assign(v, { on: !!o.on, listening: !!o.on, status: o.on ? 'listening' : 'off' });
            if (o.on && !v.last) v.last = { state: 'added', said: 'call the dentist tomorrow at three', title: 'Call the dentist', date: new Date(Date.now() + 86400000).toISOString().slice(0, 10), time: '15:00', at: Date.now() };
          }
          return out();
        },
      };
    })() : undefined,
    // A paired phone asking to sync through Drive too (?phoneask): answered here.
    phoneAsks: async () => (new URLSearchParams(location.search).has('phoneask') && !window.phoneAnswered ? [{ id: 'ph-preview-01', name: 'Pixel 8', at: Date.now() - 5000 }] : []),
    answerPhone: async (id, yes) => { window.phoneAnswered = { id, yes }; return []; },
    onPhoneAsks: () => {},
    onCloudAuto: () => {},
    // A paired phone that doesn't work without the PC yet (?nopc=waiting|declined|pc-off|old-pc, or empty): its bar.
    ...(new URLSearchParams(location.search).has('nopc') ? {
      isPhone: true, paired: () => true,
      standalone: { info: async () => ({ on: false }), auto: () => ({ state: new URLSearchParams(location.search).get('nopc') || '' }), askAgain: () => { window.askedAgain = true; } },
    } : {}),
    leaveDesktops: async () => { state.desktops = { linked: false, device: 'a1', name: 'DESKTOP-MAIN', invite: null, cloud: state.desktops.cloud, desktops: [] }; return structuredClone(state.desktops); },
    forgetDesktop: async (id) => { state.desktops.desktops = state.desktops.desktops.filter((x) => x.id !== id); return structuredClone(state.desktops); },
    tamkeen: { info: async () => ({ installed: true }), watch: async (id) => { window.lastTamkeen = id; return true; } },
    // Magic add for goals (preview): a plan made up from the outline's lines, then the real fitting (src/main/goal-plan.js).
    planGoal: async (o = {}) => {
      const P = await new Promise((ok, no) => {
        if (window.OnyxGoalPlan) return ok(window.OnyxGoalPlan);
        const sc = document.createElement('script');
        sc.src = '../main/goal-plan.js';
        sc.onload = () => ok(window.OnyxGoalPlan); sc.onerror = () => no(new Error('planner not found'));
        document.head.append(sc);
      });
      await new Promise((r) => setTimeout(r, 900));
      if (!String(o.title || '').trim()) throw new Error('Give the goal a name first.');
      const today = ymd(new Date()), start = o.start || today, end = o.end;
      const level = o.level || 3;
      const t0 = new Date(start + 'T00:00').getTime();
      const span = Math.max(14, Math.round((new Date(end + 'T00:00') - t0) / 86400000));
      const at = (days) => ymd(new Date(t0 + Math.round(days) * 86400000));
      const phases = [
        { name: 'Foundations', start, end: at(span / 3), milestone: 'The basics in place' },
        { name: 'Build', start: at(span / 3), end: at((2 * span) / 3), milestone: 'Half of the work done' },
        { name: 'Finish', start: at((2 * span) / 3), end, milestone: o.title },
      ];
      const lines = String(o.outline || '').split(/\r?\n/).map((l) => l.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').trim()).filter(Boolean);
      const tasks = [];
      lines.forEach((l, i) => {
        const done = /\[x\]|✓|\bdone\b/i.test(l);
        const name = l.replace(/\[x\]|✓|\(?\bdone\b\)?/gi, '').trim();
        tasks.push({ title: done ? name : `Finish ${name} (1 part)`, measure: '1 part finished', phase: 1 + (i % 3), repeat: 'once', start: done ? today : at(((i % 3) + 0.5) * (span / 3)), minutes: 45, when: 'any', done,
          ...(i === 0 ? { checklist: ['Open your notes on it', 'Write the outline in 5 lines', 'Do the first part', 'Note where you stopped'], tip: 'Start with the easiest part to get going.' } : {}) });
      });
      const habits = [['Practise for 20 minutes', 'daily', 20, 'morning'], ['Review the week in 15 minutes', 'weekly', 15, 'evening'], ['Write 200 words', 'weekdays', 30, 'afternoon'], ['Read 10 pages', 'daily', 25, 'evening'], ['Do 1 timed drill', 'weekdays', 15, 'morning']];
      for (let p = 0; p < 3; p++) {
        for (const [t, r, m, w] of habits.slice(0, level)) tasks.push({ title: `${t} (${phases[p].name.toLowerCase()})`, measure: t, phase: p + 1, repeat: r, start: phases[p].start, until: phases[p].end, minutes: m, when: w,
          // Like Claude's details: only some steps have them (a made-up address is dropped by goal-plan.js).
          ...(t.startsWith('Practise') ? { checklist: ['Warm up for 2 minutes', 'Do 15 minutes of practice', 'Write down 1 thing to fix'], links: [{ title: 'Anki flashcards', url: 'https://apps.ankiweb.net/' }, { title: 'Broken', url: 'not a link' }] } : {}),
          ...(t.startsWith('Review') ? { tip: 'Look at what you ticked off first, then pick next week\'s 3 most important steps.' } : {}) });
      }
      const n = level * 6;
      for (let k = 0; k < n; k++) tasks.push({ title: `Complete practice set ${k + 1} of ${n}`, measure: `Set ${k + 1} checked`, phase: 1 + Math.floor((k * 3) / n), repeat: 'once', start: at(((k + 1) * span) / (n + 1)), minutes: 40, when: 'any' });
      const plan = P.normalize({ phases, tasks }, { start, end, today });
      const busy = events.filter((e) => !e.allDay).map((e) => ({ start: +new Date(e.start), end: +new Date(e.end) }));
      if (o.fit !== false) P.fitTimes(plan.steps, busy, { today, end });
      for (const s of plan.steps) s.sessions = P.timesIn(s.repeat, s.due, s.until || s.due);
      return { ...plan, summary: P.summary(plan.steps, { start: start > today ? start : today, end }), level };
    },
    suggestBridge: async (title) => { await new Promise((r) => setTimeout(r, 400)); return `Open "${title}" and finish the half-written first line.`; },
    // The after-action review (aar.js), kept for this visit; yesterday's has a plan to show.
    aarGet: async (day) => mockAars[day] || null,
    cravings: async () => ({ beaten: mockCravings.filter((c) => c.outcome === 'passed').length, week: 3, slips: mockCravings.filter((c) => c.outcome === 'slip').length, lastSlip: null, days: 6, plan: mockCravings.findLast((c) => c.plan)?.plan || '', triggers: [] }),
    cravingLog: async (e) => { mockCravings.push({ ...e, at: Date.now() }); return onyx.cravings(); },
    quest: async () => OnyxQuest.summary(mockQuest.wins, mockQuest.moves, Date.now(), mockQuest.acts),
    questWin: async (req) => {
      const res = OnyxQuest.decide(mockQuest.wins, mockQuest.moves, req);
      if (res.error) throw new Error(res.error);
      if (res.dup) return { win: res.win, dup: true, quest: await onyx.quest() };
      mockQuest.wins[res.id] = res;
      if (req.kind === 'task') delete mockQuest.moves[req.ref];
      return { win: res, quest: await onyx.quest() };
    },
    questMoved: async (id) => (mockQuest.moves[id] = (mockQuest.moves[id] || 0) + 1),
    questAct: async (req) => {
      const res = OnyxQuest.act(mockQuest.wins, mockQuest.acts, req);
      if (res.error) throw new Error(res.error);
      mockQuest.acts[res.id] = res;
      return { act: res, quest: await onyx.quest() };
    },
    aarSet: async (day, f) => { const r = { ...mockAars[day], ...f, updated: Date.now() }; if (!['did', 'better', 'plan'].some((k) => String(r[k] || '').trim())) { delete mockAars[day]; return null; } mockAars[day] = r; return r; },
    aarRecent: async () => Object.entries(mockAars).map(([day, r]) => ({ day, ...r })),
    proofGet: async () => {
      const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(Date.now() - (13 - i) * 86400000); const showed = ![2, 3, 9].includes(i); return { day: ymdOf(d), done: showed ? 1 + (i % 4) : 0, sessions: showed && i % 2 ? 1 : 0, minutes: showed && i % 2 ? 50 : 0, showed }; });
      return { days, showedUp: 6, weekDone: 17, weekSessions: 3, weekMinutes: 150, comebacks: 2, lastDay: days[13].day, line: 'Showed up 6 of the last 7 days · 17 done · 2 h 30 min in Hyperfocus' };
    },
    setBridge: async (id, text, by = 'you') => { const t = tasks.find((x) => x.id === id); const words = String(text || '').trim(); if (t) t.bridge = words ? { text: words, by, at: new Date().toISOString() } : null; return t?.bridge || null; },
    breakdown: async (title, opts = {}) => {
      const all = ['Clear a space to work', 'Gather what you need', `Open what "${title}" needs`, 'Do the first small part', 'Take a short look at it', 'Do the next part', 'Check it over', 'Tidy up', 'Tick it off', 'Take a breath', 'Tell someone it is done', 'Plan what comes next'];
      return all.slice(0, [3, 4, 6, 9, 12][(opts.level || 3) - 1]);
    },
    // Breakdown with times (breakdown-plan.js on the PC): stand-in steps, squeezed into the block, and back to back
    // from its start (8:00-21:00 days, 5-minute breaks) when that is clearly too little. Nothing else in the way.
    breakdownPlan: async (o = {}) => {
      await new Promise((r) => setTimeout(r, 500));
      const MIN = 60000, n = [3, 4, 6, 9, 12][(o.level || 3) - 1];
      const names = ['Read the notes through', 'Gather what it needs', 'Draft the first part', 'Do the main part', 'Check it over', 'Fix what is off', 'Send it off', 'Tidy up', 'Note what is next', 'Tell them it is done', 'File it away', 'Take a break'];
      const lens = [15, 20, 45, 60, 20, 30, 10, 10, 10, 5, 10, 10];
      const steps = names.slice(0, n).map((title, i) => ({ title, minutes: lens[i], fit: lens[i], notes: i === 0 && o.notes ? `From the notes: ${o.notes.replace(/\s+/g, ' ').slice(0, 120)}` : '' }));
      const day = o.frame?.day ? new Date(`${o.frame.day}T${o.frame.from || '09:00'}`) : null;
      const start = day ? +day : +new Date(o.frame.start), end = day ? start + 8 * 60 * MIN : +new Date(o.frame.end);
      const F = Math.round((end - start) / MIN), need = steps.reduce((a, s) => a + s.minutes, 0);
      const k = Math.min(1, F / need);
      const fit = steps.map((s) => Math.max(5, Math.floor((s.minutes * k) / 5) * 5));
      let t = start;
      const lay = (mins, gap) => steps.map((s, i) => {
        const dayEnd = new Date(t); dayEnd.setHours(21, 0, 0, 0);
        if (gap && t + mins[i] * MIN > +dayEnd) { const d = new Date(t); d.setDate(d.getDate() + 1); d.setHours(8, 0, 0, 0); t = +d; }
        const b = { title: s.title, notes: s.notes, start: new Date(t).toISOString(), end: new Date(t + mins[i] * MIN).toISOString(), minutes: mins[i] };
        t += (mins[i] + gap) * MIN;
        return b;
      });
      const options = [{ key: 'fit', minutes: fit.reduce((a, b) => a + b, 0), over: 0, blocks: lay(fit, 0), unplaced: [] }];
      const short = need > F * 1.1;
      if (short) { t = start; options.push({ key: 'real', minutes: need, over: 0, blocks: lay(steps.map((s) => s.minutes), 5), unplaced: [] }); }
      return {
        steps, need, fits: !short,
        advice: short ? `Realistically this takes about ${Math.round(need / 6) / 10} h; it has ${Math.round(F / 6) / 10} h.` : 'This fits in the time it has.',
        frame: { kind: day ? 'day' : 'block', start: new Date(start).toISOString(), end: new Date(end).toISOString(), minutes: F },
        options,
      };
    },
    setAiKey: async () => snapshot(),
    // Hyperfocus sessions (focus.js on the PC), kept for this visit.
    logFocus: async (s) => { (window.focusLog ||= []).push(s); return s; },
    focusSessions: async () => window.focusLog || [],
    focusStart: async (s) => { window.focusActive = s; return { id: 'f1', reach: s.escalate ? 'push' : null, warning: null }; },
    focusEnd: async () => { const had = !!window.focusActive; window.focusActive = null; return had; },
    // Hermes asking for a session (start_focus): in the preview, window.onyxAskFocus({ title, minutes }).
    onFocusRequest: (fn) => { window.onyxAskFocus = (req) => { window.focusAsk = { taskId: null, minutes: null, ...req }; fn(); }; },
    takeFocusRequest: async () => { const r = window.focusAsk || null; window.focusAsk = null; return r; },
    focusInsights: async () => {
      const F = window.OnyxFocus, list = window.focusLog || [];
      return { best: F.bestWindow(list), hours: F.focusHours(list).filter((h) => h.count), now: F.hourScore(list, new Date().getHours()), rated: list.filter((s) => s.rating).length, needed: F.BEST_MIN_RATED };
    },
    focusNext: async ({ current = {}, rating = null, minutes = 0 } = {}) => {
      if (!window.OnyxMagicPlan) await magicRun('x', ymd(new Date()), {}).catch(() => {}); // loads the real planner
      const kindOf = (t) => window.OnyxMagicPlan?.estimateLocal(t)[0]?.kind || 'other';
      return window.OnyxFocus.rotation(tasks.map(withTags), { current, today: ymd(new Date()), kindOf, rating, minutes })
        .map((x) => ({ ...x, task: { id: x.task.id, title: x.task.label || x.task.title, minutes: x.task.minutes || null } }));
    },
    // Magic add: the same planner the PC uses (src/main/magic-plan.js), with the offline estimate.
    magicPlan: async (text, date, o = {}, inboxIds = [], material = []) => magicRun(text, date, o, null, null, inboxIds, material),
    // Preview: a link or a picture "read" after a moment, as made-up instructions (a link with "fail" in it can't be read).
    readSource: async (src = {}) => {
      await new Promise((r) => setTimeout(r, 900));
      if (src.kind === 'link' && /fail/.test(src.url)) throw new Error('That page needs a sign-in, or doesn\'t let apps read it. Add a screenshot of it instead, or paste its text.');
      const notion = src.kind === 'link' && /notion\.(so|site)/.test(src.url);
      const text = ['# Set up the standing desk', '1. Unbox the frame and check the parts list', '2. Attach the legs to the crossbar (4 bolts each)',
        '3. Mount the motor box under the top', '4. Fix the top to the frame and plug in the controller', '5. Run the reset: hold down for 10 seconds'].join('\n');
      return { kind: src.kind === 'image' ? 'image' : notion ? 'notion' : 'web', title: src.kind === 'image' ? 'Desk assembly steps' : notion ? 'Desk setup (Notion)' : 'How to assemble your desk', url: src.kind === 'link' ? src.url : '', text, words: text.split(/\s+/).length, cut: false };
    },
    magicReplan: async (tasks, travel, date, o = {}) => magicRun(null, date, o, tasks, travel),
    magicRemember: async (o) => { Object.assign(state.settings.magic ||= {}, o); return snapshot(); },
    syncDesktops: async () => structuredClone({ ...state.desktops, invite: null }),
    loadGoogleCredentials: async () => snapshot(),
    connectGoogle: async () => snapshot(),
    connectMicrosoft: async () => snapshot(),
    addFeed: async () => snapshot(),
    addSheet: async (s) => {
      if (!/^https?:\/\//.test(s?.url || '')) throw new Error('Paste the sheet\'s link (it starts with https://).');
      const id = `s${state.accounts.length}`;
      state.accounts.push({ id, provider: 'sheet', label: s.name || 'Google Sheet', url: s.url, file: null, tab: s.tab || null, rules: false, sheet: { blocks: 3, skipped: 0, at: Date.now(), error: null } });
      return { ...snapshot(), blocks: 3, id };
    },
    pickSheet: async (o) => {
      const id = `s${state.accounts.length}`;
      state.accounts.push({ id, provider: 'sheet', label: o?.name || 'Job board', file: 'Job board.xlsx', tab: o?.tab || null, rules: false, sheet: { blocks: 7, skipped: 1, at: Date.now(), error: null } });
      return { ...snapshot(), blocks: 7, id };
    },
    sheetPeek: async (id, tab) => {
      const lib = await sheetRows();
      const rows = demoSheet();
      const suggested = lib.suggest(rows);
      const rules = (tab === undefined && sheetRules[id]) || suggested;
      return { label: state.accounts.find((a) => a.id === id)?.label || 'Sheet', tabs: ['Jobs', 'Archive'], tab: tab || 'Jobs', saved: !!sheetRules[id], suggested, ...lib.preview(rows, rules) };
    },
    sheetPreview: async (id, o) => (await sheetRows()).preview(demoSheet(), o?.rules),
    sheetRules: async (id, o) => {
      const lib = await sheetRows();
      if (o?.rules) sheetRules[id] = lib.clean(o.rules); else delete sheetRules[id];
      const { totals } = lib.preview(demoSheet(), sheetRules[id]);
      const acct = state.accounts.find((a) => a.id === id);
      if (acct) Object.assign(acct, { rules: !!sheetRules[id], tab: o?.tab || null, sheet: { blocks: totals.blocks, skipped: totals.skipped, left: totals.left, at: Date.now(), error: null } });
      return { ...snapshot(), blocks: totals.blocks };
    },
    removeAccount: async () => snapshot(),
    addLocalCalendar: async () => snapshot(),
    removeLocalCalendar: async () => snapshot(),
    open: async () => {},
    copy: async () => {},
    onChanged: (fn) => { mockChanged.add(fn); },
    // A pretend update, so the popup and its progress bar can be seen in the preview.
    checkUpdate: async () => ({ ...update }),
    installUpdate: async () => {
      update = { ...update, status: 'downloading', percent: 0 };
      const timer = setInterval(() => {
        update = { ...update, percent: Math.min(100, update.percent + 20) };
        if (update.percent >= 100) { clearInterval(timer); update = { ...update, status: 'ready' }; }
        for (const fn of updateListeners) fn({ ...update });
      }, 400);
      return { ...update };
    },
    updateState: async () => ({ ...update }),
    onUpdate: (fn) => updateListeners.add(fn),
    ...(new URLSearchParams(location.search).has('webring') ? { isWeb: true } : {}),
  };
  let update = { status: 'available', current: '1.3.0', version: '1.4.0', notes: 'What\'s new\n\n- An update button\n- Popups for new versions' };
  const updateListeners = new Set();
})();
