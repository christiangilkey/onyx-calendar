// The commands the calendar window can run. The desktop window reaches them
// through Electron IPC (main.js); the Android app reaches the `remote` subset
// over the network (mcp.js, /app/rpc).

const store = require('./store');
const hub = require('./hub');
const mcp = require('./mcp');
const pairing = require('./pairing');
const accounts = require('./accounts');
const library = require('./library');
const notion = require('./providers/notion');
const drive = require('./providers/drive');
const news = require('./news');
const goals = require('./goals');
const sync = require('./sync');
const ai = require('./ai');
const { version } = require('../../package.json');

let afterSettings = async () => {};

function state() {
  const d = store.data;
  return {
    version,
    settings: d.settings,
    accounts: d.accounts.map(({ id, provider, label, url, path, tab, rules }) => ({
      id, provider, label, url,
      // A live Excel sheet: its file's name (or link), its tab, and how it was read last.
      ...(provider === 'sheet' ? { file: path ? require('path').basename(path) : null, tab: tab || null, rules: !!rules, sheet: require('./providers/sheet').status(id) } : {}),
    })),
    calendars: hub.calendars(),
    tags: hub.allTags(),
    timeChunks: require('./time-chunks').chunks(),
    google: { ready: !!d.google.clientId },
    microsoft: { clientId: d.microsoft.clientId },
    // `peers`: the other linked desktops, which the phone can use when this one is off.
    mcp: { ...mcp.info(), peers: sync.peerAddresses() },
    desktops: { ...sync.info(), invite: null }, // a link code only ever comes from 'desktops', on the PC itself
    notion: notion.info(),
    ai: ai.info(),
    calls: require('./caller').info(),
  };
}

function mergeInto(target, patch) {
  for (const [k, v] of Object.entries(patch)) {
    if (v && typeof v === 'object' && !Array.isArray(v) && target[k] && typeof target[k] === 'object' && k !== 'hidden') mergeInto(target[k], v);
    else target[k] = v;
  }
}

async function changeSettings(patch) {
  const s = store.data.settings;
  const before = structuredClone({ mcp: s.mcp, pi: s.pi, launchAtLogin: s.launchAtLogin });
  mergeInto(s, patch);
  s.mcp.port = Math.min(Math.max(parseInt(s.mcp.port, 10) || 4747, 1024), 65535);
  s.pi.leadMinutes = Math.min(Math.max(parseInt(s.pi.leadMinutes, 10) || 60, 5), 720);
  store.save();
  if (JSON.stringify(s.mcp) !== JSON.stringify(before.mcp)) await mcp.start();
  if (JSON.stringify(s.pi) !== JSON.stringify(before.pi)) hub.invalidate();
  await afterSettings(before, s);
  return state();
}

const withState = (fn) => async (...args) => { await fn(...args); return state(); };

/**
 * Saves the Google client id and secret from the text of a credentials file: a
 * downloaded OAuth client ("installed"/"web"), or a saved sign-in that carries one.
 * Used by the PC's file picker and by the phone (which sends the file's text).
 */
function setGoogleClient(text) {
  let json;
  try {
    json = JSON.parse(String(text));
  } catch {
    throw new Error('That is not a Google credentials (.json) file.');
  }
  const client = json.installed || json.web || json;
  if (!client.client_id || !client.client_secret) throw new Error('No client_id and client_secret found in that file.');
  store.data.google.clientId = client.client_id;
  store.data.secrets.googleClientSecret = client.client_secret;
  store.save();
}

/** A live sheet's account by its id. */
function sheetAccount(id) {
  const acct = store.data.accounts.find((a) => a.id === id && a.provider === 'sheet');
  if (!acct) throw new Error('That sheet is no longer in Onyx.');
  return acct;
}

async function afterAccountChange() {
  hub.invalidate();
  const { errors } = await hub.refreshCalendars();
  return { ...state(), errors };
}

const handlers = {
  ping: () => true, // the phone's quick "are you there?"
  state,
  refresh: async () => { hub.invalidate(); const { errors } = await hub.refreshCalendars(); return { ...state(), errors }; },
  events: (start, end, force) => hub.getEvents(start, end, { force: !!force }),
  'event:create': (data) => hub.createEvent(data),
  'event:update': (id, patch) => hub.updateEvent(id, patch),
  'event:delete': (id, opts) => hub.deleteEvent(id, opts || {}),
  'event:call': async (event, on, before, mode) => ({ piCall: await hub.setPiCall(event, !!on, before, mode), callBefore: store.data.piLinks[event.id]?.before ?? null }),
  'event:leaveby': (id, minutes) => hub.setLeaveBy(id, minutes),
  'event:ack': (id) => (String(id).startsWith('coach/') ? require('./coach').answer(String(id).slice(6), 'onit') : hub.ackPiCall(id)),
  'event:done': (id, done) => hub.setEventDone(id, !!done),
  tasks: (force) => hub.getTasks({ force: !!force }),
  'task:create': (data) => hub.createTask(data),
  'task:update': (id, patch) => hub.updateTask(id, patch),
  'task:backburner': (id, on) => hub.setBackburner(id, !!on),
  'task:move': (id, to) => hub.moveTask(id, to),
  'task:resize': (id, to) => hub.resizeTask(id, to),
  // Magic add: plan a task that arrived from outside into a block of the day, take that back, or leave it for later.
  'task:plan': (id, to) => hub.planTask(id, to),
  'task:unplan': (id, prev) => hub.unplanTask(id, prev),
  'inbox:dismiss': (id) => hub.dismissInbox(id),
  // Another app hands over a task: onyx://task?title=…&minutes=…&due=…&id=…&from=… (deeplink.js)
  'link:task': (link) => hub.receiveTask(link),
  // "Hey Claude" on the phone (VoiceService): what was said after it, made into a task in the inbox (voice-task.js).
  'voice:task': (text, o) => require('./voice-task').add(text, o),
  // Talking with Hey Claude (1.134.0): Claude answers what was said, and adds a task only when asked (voice-chat.js).
  'voice:ask': (text, o) => require('./voice-chat').ask(text, o),
  'tasks:archived': (from, to) => hub.archivedTasks(from, to),
  'task:delete': (id) => hub.deleteTask(id),
  'task:repeat': (id, rule) => hub.setRepeat(id, rule),
  'series:update': (key, data) => require('./series').update(hub, key, data),
  'series:clear': (key) => require('./series').clearOverdue(hub, key),
  'series:stop': (key) => require('./series').stopAll(hub, key),
  goals: (force) => goals.list({ force: !!force }),
  'goal:create': (data) => goals.create(data),
  'goal:update': (id, data) => goals.update(id, data),
  'goal:delete': (id, keepTasks) => goals.remove(id, { keepTasks: !!keepTasks }),
  'goal:step': (id, stepId, done) => goals.setStep(id, stepId, !!done),
  'goal:plan': (opts) => require('./goal-magic').planGoal(opts),
  'tags:set': (id, tags) => hub.setTags(id, tags),
  'memo:set': (id, text) => hub.setMemo(id, text),
  'pomodoro:set': (id, cfg) => hub.setPomodoro(id, cfg),
  'blockTasks:set': (key, items) => hub.setBlockTasks(key, items),
  'blockLinks:set': (key, items) => hub.setBlockLinks(key, items),
  'bridge:set': (id, text, by) => hub.setBridge(id, text, by),
  'aar:get': (day) => require('./aar').get(day),
  'aar:set': (day, fields) => require('./aar').set(day, fields),
  'aar:recent': (limit) => require('./aar').recent(limit),
  // The craving breaker (1.153.0): the numbers, and one craving logged.
  cravings: () => require('./cravings').stats(),
  'craving:log': (entry) => require('./cravings').log(entry),
  // The warrior's quest (1.158.0): the warrior and the dungeon, a win rolled for a prize, and a task put off.
  quest: () => require('./quest').get(),
  'quest:win': (req) => require('./quest').win(req),
  'quest:moved': (id) => require('./quest').moved(id),
  'quest:act': (req) => require('./quest').act(req),
  'proof:get': (days) => { const p = require('./proof'); const s = p.summary(days || 14); return { ...s, line: p.line(s) }; },
  'blockTasks:tick': (id, taskId, done) => hub.tickBlockTask(id, taskId, done),
  'eventColor:set': (key, color) => hub.setEventColor(key, color),
  'aware:set': (key, on) => hub.setAware(key, !!on),
  'critical:set': (key, on) => hub.setCritical(key, !!on),
  'bugs:report': (list) => require('./bugs').fromApp(list),
  'phone:starts': (list, appVersion) => require('./bugs').startsFromPhone(list, appVersion),
  'tag:color': withState((tag, color) => hub.setTagColor(tag, color)),
  'tag:rename': withState((from, to) => hub.renameTag(from, to)),
  'tag:delete': withState((tag) => hub.deleteTag(tag)),
  settings: changeSettings,
  'local:add': withState((name, color) => hub.addLocalCalendar(name, color)),
  'local:remove': withState((id) => hub.removeLocalCalendar(id)),
  pairing: () => pairing.info(),
  // The globe's notes and pinned Notion pages / Drive files.
  globe: () => library.globeItems(),
  // Starred Gmail and flagged Outlook emails received in a range, for the globe.
  emails: (start, end) => require('./providers/mail').list(start, end),
  'note:create': (data) => library.createNote(data),
  'note:update': (id, patch) => library.updateNote(id, patch),
  'note:delete': (id) => library.deleteNote(id),
  'pin:add': (item) => library.addPin(item),
  'pin:update': (id, patch) => library.updatePin(id, patch),
  'pin:remove': (id) => library.removePin(id),
  // Boards: whiteboards for long workflows (boards.js); the app makes each board's id.
  boards: () => require('./boards').boards(),
  'board:save': (board) => require('./boards').save(board),
  // The same boards for agents, a card at a time and in short answers (board-api.js, docs/whiteboard-api.md).
  'board:list': () => require('./board-api').list(),
  'board:read': (id, full) => require('./board-api').read(id, full),
  'board:add': (id, card) => require('./board-api').add(id, card),
  'board:update': (id, cardId, patch) => require('./board-api').update(id, cardId, patch),
  'board:remove': (id, cardId) => require('./board-api').remove(id, cardId),
  'board:ledger': (id, items, opts) => require('./board-api').ledger(id, items, opts),
  // The blocker's lists (blocklists.js): every one, one added or changed (its newest copy wins), one deleted.
  blockLists: () => require('./blocklists').lists(),
  'blockList:save': (list) => require('./blocklists').save(list),
  'blockList:delete': (id) => require('./blocklists').remove(id),
  'board:delete': (id) => require('./boards').remove(id),
  // Time chunks: time set aside for a category, behind the blocks (time-chunks.js); the app makes each one's id.
  timeChunks: () => require('./time-chunks').chunks(),
  'timeChunk:save': (chunk) => require('./time-chunks').save(chunk),
  'timeChunk:delete': (id, day) => require('./time-chunks').remove(id, day),
  'notion:search': (query) => notion.search(query),
  // Sending a block: by email from a connected account, or onto a Notion page (share.js).
  'share:senders': () => ({ senders: require('./share').senders(), recents: require('./share').recents() }),
  'share:email': (data) => require('./share').email(data),
  'share:pages': (query) => require('./share').notionPages(query),
  'share:notion': (data) => require('./share').toNotion(data),
  'notion:connect': withState((key) => notion.connect(key)),
  'notion:disconnect': withState(() => notion.disconnect()),
  'drive:search': (query) => drive.search(query),
  // The News panel: YouTube news channels, shared by the PC and the phone.
  // mode 'tamkeen': news in the language Tamkeen on this PC teaches.
  news: (force, mode) => news.list(!!force, { tamkeen: mode === 'tamkeen' }),
  'news:add': (input) => news.addChannel(input),
  'news:set': (id, on) => news.setChannel(id, on),
  'news:remove': (id) => news.removeChannel(id),
  'news:reset': () => news.resetChannels(),
  // Your own YouTube in the panel: your playlists, read with YouTube's read-only permission (youtube.js).
  'youtube:status': () => require('./youtube').status(),
  'youtube:connect': (label) => require('./youtube').connect(label),
  'youtube:disconnect': () => require('./youtube').disconnect(),
  'youtube:playlists': () => require('./youtube').playlists(),
  'youtube:items': (id) => require('./youtube').items(id),
  // Keys and links, from either the PC or the phone; they are stored once, on the PC.
  'google:credentials': withState((text) => setGoogleClient(text)),
  'microsoft:client': withState((id) => { store.data.microsoft.clientId = String(id || '').trim(); store.save(); }),
  'feed:add': (feed) => { accounts.addFeed(feed.name, feed.url); return afterAccountChange(); },
  // A live Excel sheet by its link (Google Sheets, OneDrive, or an .xlsx / .csv link). A file on the PC is picked there (main.js).
  'sheet:add': async (s) => { const { blocks, acct } = await accounts.addSheet({ name: s?.name, url: s?.url, tab: s?.tab }); return { ...(await afterAccountChange()), blocks, id: acct.id }; },
  // A live sheet's own rules (providers/sheet-rows.js): which rows become blocks, which column holds what, and what
  // to use when a cell is empty. The editor looks at the sheet (peek), tries rules on it (preview), then keeps them.
  'sheet:peek': (id, tab) => require('./providers/sheet').peek(sheetAccount(id), tab),
  'sheet:preview': (id, o) => require('./providers/sheet').preview(sheetAccount(id), o || {}),
  'sheet:rules': async (id, o) => {
    const sheet = require('./providers/sheet');
    const acct = sheet.setRules(sheetAccount(id), o || {});
    store.save();
    try { await sheet.load(acct, true); } catch { /* said in its status */ }
    return { ...(await afterAccountChange()), blocks: sheet.status(acct.id)?.blocks ?? 0 };
  },
  // Other PCs running Onyx, sharing everything it keeps (sync.js).
  desktops: () => sync.info(),
  'desktops:invite': () => sync.newInvite(),
  'desktops:cancel': () => sync.cancelInvite(),
  'desktops:join': async (address, code) => { await sync.join(address, code); return afterAccountChange(); },
  'desktops:leave': () => sync.leave(),
  'desktops:forget': (id) => sync.forget(id),
  'desktops:sync': () => sync.syncNow(),
  // For the phone (or Onyx in a browser) to work while the PC is off: the Drive sync account's sign-in,
  // locked with the sync code, which is typed on the phone (cloud.js handoff, src/engine).
  'phone:handoff': () => require('./cloud').handoff(),
  // The same with no code to type: the phone asks with a key of its own, you allow it once on the PC,
  // and the hand-off and the code come back locked to that key (phone-setup.js; the answer is the PC's alone).
  'phone:setup': (req) => require('./phone-setup').request(req),
  // Breakdown (the hammer): a task split into steps, 1 (broad) to 5 (micro-steps).
  'ai:breakdown': (title, opts) => ai.breakdown(title, opts),
  'ai:bridge': (title, opts) => ai.bridge(title, opts),
  // The same with lengths, laid out in the time it has (and a realistic timeline when that is too little).
  'ai:breakdownPlan': (o) => require('./breakdown-plan').planBreakdown(o),
  'ai:key': withState((key) => ai.setKey(key)),
  // Hyperfocus: a finished session goes in the log (focus.js); the log is read back by date.
  'focus:log': (session) => require('./focus').logSession(session),
  'focus:sessions': (range) => require('./focus').sessions(range),
  // The session running now: its stop can reach the phone until it is answered.
  'focus:start': (session) => require('./focus').startActive(session),
  'focus:end': () => require('./focus').endActive(),
  // For the phone's launcher and lock screen: the session running now ({ goal, startedAt, plannedEnd }), or null.
  'focus:active': () => {
    const a = require('./focus').active();
    return a && a.plannedEnd > Date.now() ? { goal: a.goal, startedAt: a.startedAt, plannedEnd: a.plannedEnd } : null;
  },
  // The phone's own screens (lock screen, Onyx Home, widgets), made by the phone's engine with the PC out of reach (nativefeed.js).
  'native:feed': (start, days) => require('./nativefeed').feed(start, days),
  // What the log shows (the best hours), and what to do next for a change of pace.
  'focus:insights': () => require('./focus').insights(),
  'focus:next': (info) => require('./focus').suggestions(info),
  // Magic add: describe the day's tasks, get them placed in the free time (replan: the same tasks, changed).
  'magic:plan': (text, date, opts, inboxIds, material) => require('./magic').planDay(text, date, opts, inboxIds, material),
  // A webpage, a Notion page or a picture, read into text for Magic add and Magic goal to plan from.
  'source:read': (src) => require('./sources').read(src),
  'magic:replan': (tasks, travel, date, opts) => require('./magic').replan(tasks, travel, date, opts),
  'magic:remember': withState((opts) => require('./magic').remember(opts)),
  // Calls & alerts: the Twilio auth token (kept with the secrets), and a test call or push.
  'calls:token': withState((token) => require('./caller').setTwilioToken(token)),
  'calls:test': (kind) => require('./caller').test(kind),
};

// What the phone may run. Signing in to accounts, and the settings that could
// cut the phone off (the server itself, start-up behaviour), stay on the PC.
const PHONE_SETTINGS = ['hidden', 'hour12', 'weekStart', 'defaultCalendar', 'pi', 'magic', 'dayAlarms', 'dayLines'];
const PC_ONLY = new Set(['pairing', 'desktops', 'desktops:invite', 'desktops:cancel', 'desktops:join', 'desktops:leave', 'desktops:forget']);
const remote = Object.fromEntries(Object.entries(handlers).filter(([name]) => !PC_ONLY.has(name)));
remote.events = async (start, end, force) => {
  const res = await handlers.events(start, end, force);
  const extra = [...require('./focus').phoneItems(start, end), ...require('./coach').phoneItems(start, end)];
  return extra.length ? { ...res, events: [...res.events, ...extra] } : res;
};
remote.settings = (patch) => changeSettings(Object.fromEntries(Object.entries(patch || {}).filter(([k]) => PHONE_SETTINGS.includes(k))));

module.exports = { handlers, remote, state, setGoogleClient, afterAccountChange, onSettingsChanged: (fn) => { afterSettings = fn; } };
