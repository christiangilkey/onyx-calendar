// What Onyx starts with, and how a saved copy is laid over it: shared by the PC's store (store.js)
// and the one the phone and the web app keep (src/engine/store.js).

const DEFAULTS = {
  settings: {
    hidden: {},          // calendar id -> true when switched off in the sidebar
    view: 'timeGridWeek',
    hour12: true,
    weekStart: 0,        // 0 = Sunday
    tasksPanel: true,
    newsPanel: false,    // the News tab on the right is open
    closeToTray: true,
    launchAtLogin: false,
    // Eye breaks (eyes.js): every `every` minutes at the screen, look 20 ft away for 20 s; every `long` minutes (0 = never), a 5-minute break.
    eyeBreaks: { on: true, every: 20, long: 60 },
    // Wake-up and bedtime alarms (dayalarms.js): the phone rings them over the lock screen; each opens the review.
    dayAlarms: { wake: { on: false, at: '06:00' }, sleep: { on: false, at: '23:00' } },
    // The coach (coach.js): off until turned on. tone: 'clean' | 'rough'; calls: may ring the phone for critical blocks; speak: credit aloud.
    coach: { on: false, name: 'Sarge', tone: 'clean', calls: true, speak: false },
    dayLines: true,      // and their lines across the calendar (1.150.0)
    defaultCalendar: '', // where new time blocks are saved
    // checkEvery: how often the Pi looks (its cron), so a call asked for at 2:15 comes at the last look before
    pi: { enabled: true, taskList: '', leadMinutes: 60, quietStart: '22:00', quietEnd: '07:00', checkEvery: 30 },
    // How reminders reach you (caller.js): alarm (the phone), ntfy (push), twilio (a call), pi. '' = pick for me.
    calls: { method: '', ntfyServer: 'https://ntfy.sh', ntfyTopic: '', twilioSid: '', twilioFrom: '', callTo: '' },
    // Magic add: the hours to plan in (travel and lunch are left to the person).
    magic: { start: '08:00', end: '21:00' },
    mcp: { enabled: true, port: 4747, lan: true },
  },
  accounts: [],          // { id, provider: 'google' | 'microsoft' | 'ics' | 'sheet', label, url?, path?, host?, tab? }
  calendars: {},         // account id -> last known calendar list
  google: { clientId: '' },
  microsoft: { clientId: '' },
  local: {
    calendars: [{ id: 'blocks', name: 'Time Blocks', color: '#8b7cff' }],
    events: [],          // { id, calendar, title, start, end, allDay, notes, location }
  },
  piLinks: {},           // event id -> id of the Google Task the Pi phones about
  leaveBy: {},           // event id -> minutes before its start to set off (hub.js)
  tags: {},              // event or task id -> ['tag', ...]. Kept only in Onyx, never sent to Google or Microsoft.
  backburner: {},
  doneEvents: {},        // event id -> 'YYYY-MM-DD' it was ticked off: calendars have no "done", so Onyx keeps it
  stoppedSeries: {},     // series key -> { at, until, label }: a Google Tasks repeat stopped with Stop all (series.js)        // task id -> true: an unscheduled task kept for later (hub.js), until it gets a date
  tagColors: {},         // tag -> colour
  memos: {},             // event id -> your own notes on an entry Onyx cannot write to (read-only calendars). Kept only in Onyx.
  notes: [],             // { id, title, body, created, updated } written in Onyx, shown on the globe
  pins: [],              // { id, source: 'notion' | 'drive', ref, title, url, kind, added, notes } pinned to the globe
  notion: null,          // { name, workspace } of the connected Notion integration
  timeChunks: [],        // time set aside for a category: { id, tag, title, date, start, end, recur, until, skip } (time-chunks.js)
  boards: [],            // whiteboards: { id, title, nodes: [{ id, kind, x, y, title, notes, minutes, chosen, placed }], links: [{ id, from, to, label }] } (boards.js)
  goals: [],             // long-term goals: { id, title, notes, start, end, color, listId, steps: [{ id, title, due, done, taskId }] } (goals.js)
  repeats: {},           // task id -> { rule, day } for tasks that repeat; Onyx adds the next one when it is done (repeat.js)
  repeatSpawned: {},
  pomodoro: {},          // event or task id -> { work, rest, minutes? }: split into work and rest chunks (hub.js)
  bridges: {},           // task id -> { text, by: 'you' | 'claude', at }: its Hemingway bridge, where to pick up next time (hub.js, 1.136.0)
  blockLinks: {},        // event id (a repeat's: the series') -> [{ url, title, source, kind, icon }]: a website, Drive file or Notion page it is about (hub.js)
  blockTasks: {},        // event id (a repeat's: the series') -> [{ id, text }]: what to get done within the block (hub.js)
  awareEvents: {},       // event id (a repeat's: the series') -> true: just to keep in mind (no tick, never "next")
  criticalBlocks: {},    // event id (a repeat's: the series') or task id -> true: the coach may ring the phone if it is missed
  coachLog: {},          // what the coach said, and how far it went (coach-rules.js)
  coachReplies: {},      // and what was answered, and when the work was picked up again
  coachState: {},        // { snoozeUntil, roughUntil, level, since, askedAt }
  coachLocal: {},        // { moves }: this PC's own look at what was put off; never synced
  eventColors: {},       // event id (a repeat's: the series') -> '#rrggbb': a colour of its own, in place of its calendar's
  opsDone: {},           // a change sent by a phone (its outbox id) -> { at, value }: made once, even if sent again (mcp.js)
  bugReports: [],        // bugs in Onyx itself, the PC's and the app's, with where they happened (bugs.js): kept to be fixed
  blockTicks: {},        // event id (each day of a repeat on its own) -> [task id, ...]: which of them are ticked off
  inboxItems: {},        // task id -> { at, state, from? }: tasks that arrived from outside, waiting for Magic add (inbox.js)
  inboxLists: {},        // task list id -> true once read, so its first read only learns what is there
  linkedTasks: {},       // "app:id" from an onyx://task link -> the task it made, so a second send updates it
  taskMinutes: {},       // task id -> how long its block is on the calendar (Google Tasks and To Do have no length)
  focusSessions: [],     // Hyperfocus sessions, oldest first: what each was for, when it ran, how it ended (focus.js)
  blockLists: [],        // the blocker's lists: apps on the PC and the phone, sites, when each is on (blocklists.js, block-rules.js)
  blockListsAt: 0,       // when a block list last changed (ms), so the phone knows whose copy is newer
  blockerPc: { sites: true }, // this PC's own: whether it turns blocked sites away (blocker.js); never synced
  madeHere: {},          // event or task id -> date it was added from Onyx (so a window can say where it came from)     // completed task id -> the task added after it, so Undo can take that back
  news: null,          // { channels: [{ id, name, on, live?, custom? }] } for the News panel (news.js)
  desktops: {},          // linked desktops: device id -> { name, addresses, version } (sync.js)
  sync: null,            // this PC's sync bookkeeping: its id, when each shared piece changed, what each desktop has seen (sync.js)
  // group: the id and key shared by linked desktops (sync.js)
  secrets: { googleClientSecret: '', tokens: {}, mcpToken: '', notionToken: '', anthropicKey: '', twilioToken: '', group: null },
  callsFired: {},        // reminder key -> when this PC sent it (caller.js), so each goes once
};

function merge(base, saved) {
  if (Array.isArray(base) || typeof base !== 'object' || base === null) return saved === undefined ? base : saved;
  const out = { ...base };
  for (const [k, v] of Object.entries(saved || {})) out[k] = k in base ? merge(base[k], v) : v;
  return out;
}

module.exports = { DEFAULTS, merge };
