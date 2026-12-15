// The calendar as a network service, so the Raspberry Pi, Hermes or any other
// agent can read and add to it:
//
//   POST /mcp          Model Context Protocol (Streamable HTTP, JSON responses)
//   GET  /api/agenda   plain JSON, for scripts and curl
//   GET  /api/tasks
//   GET  /api/calendars
//   POST /app/rpc      the Android app (same commands as the desktop window)
//   GET  /app/media    a whiteboard's picture or video, for the Android app (board-media.js)
//   POST /sync         other linked desktops (sync.js; encrypted with the desktops' own key)
//   GET  /health       no token needed
//
// Everything except /health and /sync needs "Authorization: Bearer <token>".

const crypto = require('crypto');
const http = require('http');
const os = require('os');
const fs = require('fs');
const path = require('path');
const store = require('./store');
const hub = require('./hub');
const library = require('./library');
const { version } = require('../../package.json');

const PROTOCOL_VERSIONS = ['2025-06-18', '2025-03-26', '2024-11-05'];
const MAX_BODY = 1024 * 1024;

// The agenda and task lists as plain JSON (brief.js: the phone's engine uses them too, for its lock screen and widgets).
const { localDate, localStamp, when, briefEvent, briefTask, hasTag, agenda, tasks } = require('./brief');

const TAGS_PARAM = { type: 'array', items: { type: 'string' }, description: 'Tags, e.g. ["study", "arabic"]. Tags are private to Onyx.' };

const listCalendars = () => hub.calendars().map((c) => ({
  id: c.id, name: c.name, account: c.accountLabel, type: c.kind === 'tasklist' ? 'task list' : 'calendar',
  shown: !store.data.settings.hidden[c.id], read_only: !c.writable,
}));

const BOARD_CARD = {
  type: 'object',
  description: 'A card: kind (step, optional, decision, goal, note, link, image, video; worked out from url/src when left out), title, notes, url, src, x, y, w, h.',
  properties: { kind: { type: 'string' }, title: { type: 'string' }, notes: { type: 'string' }, url: { type: 'string' }, src: { type: 'string' }, x: { type: 'number' }, y: { type: 'number' }, w: { type: 'number' }, h: { type: 'number' }, after: { type: 'string' } },
};

const TIME = 'Local time, e.g. "2026-10-14T15:00", or with an offset.';

const TOOLS = [
  {
    name: 'get_agenda',
    description: 'Calendar events, time blocks and dated tasks from the master calendar (every calendar that is switched on), in time order. Defaults to today.',
    inputSchema: {
      type: 'object',
      properties: {
        start: { type: 'string', description: `First moment to include. Default: start of today. ${TIME}` },
        end: { type: 'string', description: 'Moment to stop at. Default: `days` after start.' },
        days: { type: 'number', description: 'How many days to cover when `end` is not given (1-92). Default 1.' },
        include_hidden: { type: 'boolean', description: 'Also include calendars that are switched off in the sidebar.' },
        tag: { type: 'string', description: 'Only entries carrying this tag.' },
      },
    },
    run: agenda,
  },
  {
    name: 'list_tasks',
    description: 'Open tasks from Google Tasks and Microsoft To Do. `pi_call` says when the Raspberry Pi will phone about a task, if it will.',
    inputSchema: { type: 'object', properties: { tag: { type: 'string', description: 'Only tasks carrying this tag.' } } },
    run: tasks,
  },
  {
    name: 'list_tags',
    description: 'The user\'s tags, with how many events and tasks carry each. Tags are private to Onyx and group entries into clusters.',
    inputSchema: { type: 'object', properties: {} },
    run: async () => ({ tags: hub.allTags().map(({ name, count }) => ({ name, count })) }),
  },
  {
    name: 'set_tags',
    description: 'Replace the tags on an event, time block or task (an empty list removes them).',
    inputSchema: {
      type: 'object',
      properties: { id: { type: 'string', description: 'Event or task id from get_agenda or list_tasks.' }, tags: TAGS_PARAM },
      required: ['id', 'tags'],
    },
    write: true,
    run: async (a) => ({ id: a.id, tags: hub.setTags(a.id, a.tags) }),
  },
  {
    name: 'list_calendars',
    description: 'The calendars and task lists that feed the master calendar, with their ids.',
    inputSchema: { type: 'object', properties: {} },
    run: async () => ({ calendars: listCalendars() }),
  },
  {
    name: 'find_free_time',
    description: 'Free gaps on one day, after every shown calendar is taken into account.',
    inputSchema: {
      type: 'object',
      properties: {
        date: { type: 'string', description: 'The day, YYYY-MM-DD. Default: today.' },
        min_minutes: { type: 'number', description: 'Shortest gap worth returning. Default 30.' },
        day_start: { type: 'string', description: 'Earliest time to consider, HH:MM. Default 08:00.' },
        day_end: { type: 'string', description: 'Latest time to consider, HH:MM. Default 18:00.' },
      },
    },
    run: async (a) => ({
      free: (await hub.freeTime(a.date || localDate(new Date()), {
        minMinutes: a.min_minutes || 30, dayStart: a.day_start || '08:00', dayEnd: a.day_end || '18:00',
      })).map((g) => ({ start: localStamp(g.start), end: localStamp(g.end), minutes: g.minutes })),
    }),
  },
  {
    name: 'create_time_block',
    description: 'Block out time on the calendar for something. Set pi_call to have the Raspberry Pi phone the user about an hour before it starts.',
    inputSchema: {
      type: 'object',
      properties: {
        title: { type: 'string', description: 'What the time is for.' },
        start: { type: 'string', description: TIME },
        end: { type: 'string', description: TIME },
        calendar_id: { type: 'string', description: 'Calendar to save into (see list_calendars). Default: the user\'s default calendar for new blocks.' },
        notes: { type: 'string' },
        pi_call: { type: 'boolean', description: 'Phone reminder from the Raspberry Pi. Default false.' },
        tags: TAGS_PARAM,
      },
      required: ['title', 'start', 'end'],
    },
    write: true,
    run: async (a) => briefEvent(await hub.createEvent({
      title: a.title, start: when(a.start, 'start'), end: when(a.end, 'end'),
      calendarId: a.calendar_id, notes: a.notes || '', piCall: !!a.pi_call, ...(a.tags ? { tags: a.tags } : {}),
    })),
  },
  {
    name: 'update_event',
    description: 'Change an event or time block: rename it, move it (give both start and end), edit notes, or switch its Pi phone reminder on or off.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Event id from get_agenda.' },
        title: { type: 'string' },
        start: { type: 'string', description: TIME },
        end: { type: 'string', description: TIME },
        notes: { type: 'string' },
        pi_call: { type: 'boolean' },
      },
      required: ['id'],
    },
    write: true,
    run: async (a) => {
      const patch = {};
      for (const k of ['title', 'notes']) if (k in a) patch[k] = a[k];
      if (a.start || a.end) {
        if (!a.start || !a.end) throw new Error('Give both start and end to move an event.');
        Object.assign(patch, { start: when(a.start, 'start'), end: when(a.end, 'end'), allDay: false });
      }
      if ('pi_call' in a) patch.piCall = !!a.pi_call;
      return briefEvent(await hub.updateEvent(a.id, patch));
    },
  },
  {
    name: 'delete_event',
    description: 'Delete an event or time block (and its Pi phone reminder, if it has one).',
    inputSchema: { type: 'object', properties: { id: { type: 'string', description: 'Event id from get_agenda.' } }, required: ['id'] },
    write: true,
    run: async (a) => { await hub.deleteEvent(a.id); return { deleted: a.id }; },
  },
  {
    name: 'create_task',
    description: 'Add a task. The Raspberry Pi phones about any Google task whose NAME contains a time, e.g. "Dentist Oct 14 3pm" or "1500 Brief the team".',
    inputSchema: {
      type: 'object',
      properties: {
        title: { type: 'string' },
        due: { type: 'string', description: 'Due date, YYYY-MM-DD. Used when the name has a time but no date.' },
        list_id: { type: 'string', description: 'Task list id (see list_calendars). Default: the main Google list.' },
        notes: { type: 'string' },
        tags: TAGS_PARAM,
      },
      required: ['title'],
    },
    write: true,
    run: async (a) => briefTask(await hub.createTask({
      title: a.title, listId: a.list_id, ...(a.due ? { due: a.due } : {}), ...(a.notes ? { notes: a.notes } : {}),
      ...(a.tags ? { tags: a.tags } : {}), inbox: 'mcp', // another app made it: Magic add plans it into a day
    })),
  },
  {
    name: 'magic_add',
    description: 'Hand tasks for one day to Adaptive Add, which fits them into the free time around what is already in the calendar '
      + '(lengths, time of day, travel between places, deadlines; long ones may be split). The user chooses in Onyx what happens next: '
      + 'by default they wait in Adaptive Add for the user to review and add (mode "review"); with "place them right away" they are '
      + `added at once as time blocks the user can undo (mode "placed"). At most ${require('./magic').MAX_ITEMS} items per call; one call per day.`,
    inputSchema: {
      type: 'object',
      properties: {
        date: { type: 'string', description: 'The day to fit them into, YYYY-MM-DD.' },
        items: {
          type: 'array',
          description: 'The tasks, in any order.',
          items: {
            type: 'object',
            properties: {
              title: { type: 'string', description: 'What it is, e.g. "Dinner: lentil soup".' },
              minutes: { type: 'number', description: 'How long it takes (5-240). Left out: estimated from the title.' },
              notes: { type: 'string' },
              tags: TAGS_PARAM,
              preferred: { type: 'string', description: 'HH:MM the sender planned it for: placed as near to it as the day allows.' },
              not_before: { type: 'string', description: 'HH:MM: never starts earlier.' },
              not_after: { type: 'string', description: 'HH:MM: must be finished by then.' },
              id: { type: 'string', description: 'The sender\'s own id for it. Sending the same id again updates the waiting task, or keeps the placed block, instead of adding a second one.' },
            },
            required: ['title'],
          },
        },
        source: { type: 'string', description: 'Short name of the sending app, e.g. "food-planner" (a-z, 0-9, -). Shown to the user.' },
      },
      required: ['date', 'items'],
    },
    write: true,
    run: async (a) => {
      const r = await require('./magic').receive({ date: a.date, items: a.items, source: a.source });
      if (r.already_planned) r.already_planned = r.already_planned.map((p) => ({ ...p, start: localStamp(p.start) }));
      if (r.placed) r.placed = r.placed.map((p) => ({ ...p, start: localStamp(p.start), end: localStamp(p.end) }));
      return r;
    },
  },
  {
    name: 'complete_task',
    description: 'Mark a task as done.',
    inputSchema: { type: 'object', properties: { id: { type: 'string', description: 'Task id from list_tasks.' } }, required: ['id'] },
    write: true,
    run: async (a) => { await hub.updateTask(a.id, { done: true }); return { completed: a.id }; },
  },
  {
    name: 'focus_status',
    description: 'Whether the user is in a Hyperfocus session right now: what on, and its hard stop. While one runs, hold anything that is not urgent until the hard stop.',
    inputSchema: { type: 'object', properties: {} },
    run: async () => require('./focus').status(),
  },
  {
    name: 'focus_history',
    description: 'Past Hyperfocus sessions (newest first) with how each ended and how deep the user rated it (1 couldn\'t settle, 5 lost in it), and the hours of the day the user focuses best, once there are enough rated sessions.',
    inputSchema: { type: 'object', properties: { limit: { type: 'number', description: 'How many sessions (1-100). Default 20.' } } },
    run: async (a) => {
      const focus = require('./focus');
      const n = Math.max(1, Math.min(100, Math.round(Number(a.limit) || 20)));
      const list = focus.sessions().slice(-n).reverse().map((s) => ({
        goal: s.goal, started: s.startedAt, ended: s.endedAt, planned_stop: s.plannedEnd, stop: s.stop, rating: s.rating,
        minutes: Math.round((Date.parse(s.endedAt) - Date.parse(s.startedAt)) / 60000), steps_done: s.steps?.done ?? 0, steps: s.steps?.total ?? 0, left_off: s.where || null, next_step: s.next || null,
      }));
      const { best, rated, needed } = focus.insights();
      return { sessions: list, best_hours: best ? { from: `${best.from}:00`, to: `${best.to}:00`, average_rating: Math.round(best.avg * 10) / 10, sessions: best.count } : null, rated_sessions: rated, needed_for_best_hours: needed };
    },
  },
  {
    name: 'start_focus',
    description: 'Open the Hyperfocus setup on the PC for a task, filled in, for the user to start there (it never starts by itself). Name the task by id (from list_tasks) or title; a title with no matching open task becomes a new task.',
    inputSchema: {
      type: 'object',
      properties: {
        task_id: { type: 'string', description: 'Task id from list_tasks.' },
        title: { type: 'string', description: 'What the session is for, when there is no task id.' },
        minutes: { type: 'number', description: 'Suggested length in minutes (10-240). Default: up to the next entry.' },
      },
    },
    run: async (a) => require('./focus').request(a),
  },
  {
    name: 'list_goals',
    description: "The user's long-term goals: each with its time frame, progress, and steps (each step is a task, with its due date and whether it is done).",
    inputSchema: { type: 'object', properties: {} },
    run: async () => ({
      goals: (await require('./goals').list()).map((g) => ({
        id: g.id, title: g.title, start: g.start, target: g.end, tags: g.tags, ...(g.notes ? { notes: g.notes } : {}),
        progress: `${g.progress.done} of ${g.progress.total} steps (${g.progress.percent}%)`,
        steps: g.steps.map((s) => ({ title: s.title, due: s.due, done: s.done })),
      })),
    }),
  },
  {
    name: 'list_notes',
    description: 'Notes the user keeps in Onyx (shown on the globe view, grouped by tag), plus the Notion pages and Google Drive files pinned to the globe.',
    inputSchema: { type: 'object', properties: { tag: { type: 'string', description: 'Only items carrying this tag.' } } },
    run: async (a) => {
      const { notes, pins } = library.globeItems();
      return {
        notes: notes.filter(hasTag(a.tag)).map((n) => ({ id: n.id, title: n.title, body: n.body, tags: n.tags, updated: n.updated })),
        pinned: pins.filter(hasTag(a.tag)).map((p) => ({ id: p.id, source: p.source, title: p.title, url: p.url, tags: p.tags, ...(p.notes ? { notes: p.notes } : {}) })),
      };
    },
  },
  {
    name: 'create_note',
    description: 'Write a note into Onyx. Tags place it into clusters on the globe view.',
    inputSchema: {
      type: 'object',
      properties: { title: { type: 'string' }, body: { type: 'string' }, tags: TAGS_PARAM },
      required: ['title'],
    },
    write: true,
    run: async (a) => {
      const n = library.createNote({ title: a.title, body: a.body || '', tags: a.tags || [] });
      return { id: n.id, title: n.title, tags: n.tags };
    },
  },
  // Whiteboards (board-api.js; docs/whiteboard-api.md). Short answers, no pretty-printing: a chat pays for every token.
  {
    name: 'board_list', compact: true,
    description: 'The whiteboards: id, title, card count, last change.',
    inputSchema: { type: 'object', properties: {} },
    run: () => require('./board-api').list(),
  },
  {
    name: 'board_read', compact: true,
    description: 'One whiteboard, short: cards {id,kind,title,x,y,w?,h?,url?,src?,notes?} (notes cut at 160 chars unless full) and arrows [from,to,label?].',
    inputSchema: { type: 'object', properties: { board: { type: 'string', description: 'Board id or title.' }, full: { type: 'boolean', description: 'Whole notes.' } }, required: ['board'] },
    run: (a) => require('./board-api').read(a.board, !!a.full),
  },
  {
    name: 'board_add', compact: true, write: true,
    description: 'Put one card on a board, below what is there unless x,y are given. A url makes a clickable link card; src (full path to an image or video on this PC) shows it on the card. after: a card id to draw an arrow from.',
    inputSchema: { type: 'object', properties: { board: { type: 'string' }, card: BOARD_CARD }, required: ['board', 'card'] },
    run: (a) => require('./board-api').add(a.board, a.card),
  },
  {
    name: 'board_update', compact: true, write: true,
    description: 'Change one card: any of title, notes, x, y, w, h, url, src, kind, done, minutes, color.',
    inputSchema: { type: 'object', properties: { board: { type: 'string' }, id: { type: 'string' }, patch: { type: 'object' } }, required: ['board', 'id', 'patch'] },
    run: (a) => require('./board-api').update(a.board, a.id, a.patch),
  },
  {
    name: 'board_remove', compact: true, write: true,
    description: 'Take one card (and its arrows) off a board.',
    inputSchema: { type: 'object', properties: { board: { type: 'string' }, id: { type: 'string' } }, required: ['board', 'id'] },
    run: (a) => require('./board-api').remove(a.board, a.id),
  },
  {
    name: 'board_ledger', compact: true, write: true,
    description: 'Show a list of things on a board in one call, laid out in a grid below what is there (the board is made if no board has that title). Each item is a card: {title,notes}, {url}, or {src}. heading adds a goal card above; chain joins them with arrows in order.',
    inputSchema: {
      type: 'object',
      properties: {
        board: { type: 'string', description: 'Board id or title (a new title makes a board).' },
        items: { type: 'array', items: BOARD_CARD },
        heading: { type: 'string' },
        columns: { type: 'integer', minimum: 1, maximum: 8 },
        chain: { type: 'boolean' },
      },
      required: ['board', 'items'],
    },
    run: (a) => require('./board-api').ledger(a.board, a.items, { heading: a.heading, columns: a.columns, chain: a.chain }),
  },
];

let server = null;
let status = { running: false, error: '' };
let onChange = () => {};

async function rpc(msg) {
  const reply = (result) => ({ jsonrpc: '2.0', id: msg.id, result });
  const fail = (code, message) => ({ jsonrpc: '2.0', id: msg.id ?? null, error: { code, message } });
  if (!msg || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') return fail(-32600, 'Invalid request');
  if (msg.id === undefined) return null; // a notification: nothing to answer

  switch (msg.method) {
    case 'initialize': {
      const asked = msg.params?.protocolVersion;
      return reply({
        protocolVersion: PROTOCOL_VERSIONS.includes(asked) ? asked : PROTOCOL_VERSIONS[0],
        capabilities: { tools: {} },
        serverInfo: { name: 'onyx-calendar', title: 'Onyx Calendar', version },
        instructions: 'The user\'s master calendar: Google, Outlook and local time blocks merged, plus tasks. Times are in the user\'s local time zone. Whiteboards: board_* tools (board_ledger shows a list of notes, links, pictures and videos at once).',
      });
    }
    case 'ping':
      return reply({});
    case 'tools/list':
      return reply({ tools: TOOLS.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })) });
    case 'tools/call': {
      const tool = TOOLS.find((t) => t.name === msg.params?.name);
      if (!tool) return fail(-32602, `Unknown tool: ${msg.params?.name}`);
      try {
        const result = await tool.run(msg.params.arguments || {});
        if (tool.write) onChange();
        return reply({ content: [{ type: 'text', text: JSON.stringify(result, null, tool.compact ? 0 : 2) }] });
      } catch (err) {
        return reply({ content: [{ type: 'text', text: err.message }], isError: true });
      }
    }
    default:
      return fail(-32601, `Method not found: ${msg.method}`);
  }
}

function authorised(req) {
  const given = Buffer.from((req.headers.authorization || '').replace(/^Bearer\s+/i, ''));
  const want = Buffer.from(store.data.secrets.mcpToken);
  return given.length === want.length && crypto.timingSafeEqual(given, want);
}

// The Android app runs in a web view with its own origin, so cross-origin
// requests are allowed. The token is still required for everything but /health.
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Authorization, Content-Type, Accept, Mcp-Protocol-Version',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Max-Age': '600',
};

function send(res, code, body, headers = {}) {
  const text = body === undefined ? '' : JSON.stringify(body);
  res.writeHead(code, { ...CORS, ...(text ? { 'Content-Type': 'application/json; charset=utf-8' } : {}), ...headers });
  res.end(text);
}

// Commands the Android app may run (see api.js), set by main.js.
let appApi = {};
const READS = new Set(['ping', 'state', 'cravings', 'quest', 'native:feed', 'goal:plan', 'source:read', 'ai:breakdownPlan', 'events', 'tasks', 'refresh', 'emails', 'bugs:report', 'phone:starts', 'share:senders', 'share:pages', 'share:email', 'share:notion', 'board:list', 'board:read']);

async function appRpc(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Use POST.' }, { Allow: 'POST' });
  let msg;
  try {
    msg = JSON.parse(await readBody(req));
  } catch {
    return send(res, 400, { ok: false, error: 'Bad request.' });
  }
  if (!Object.hasOwn(appApi, msg?.name)) return send(res, 404, { ok: false, error: `Unknown command: ${msg?.name}` });
  return send(res, 200, await appCall(msg));
}

// A change the phone made while no PC was in reach comes with the id its outbox gave it. Each is
// made once: one sent again (its answer was lost on the way, or it went to another linked PC) gets
// the answer it got the first time. Remembered on every linked PC (sync.js), for 30 days.
const OPS_KEPT_MS = 30 * 86400000;
const MAX_OPS = 2000;
const opId = (v) => (typeof v === 'string' && /^[\w-]{6,64}$/.test(v) ? v : null);
/** What an answer is remembered as: enough to answer again (a made entry's id), not the whole of it. */
const brief = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(['id', 'seriesId', 'title', 'start', 'end'].filter((k) => k in v).map((k) => [k, v[k]])) : v ?? null);

/** Runs one of the app's commands ({ name, args, op? }); its answer, { ok, value } or { ok: false, error }. */
async function appCall(msg) {
  const fn = Object.hasOwn(appApi, msg?.name) ? appApi[msg.name] : null;
  if (!fn) return { ok: false, error: `Unknown command: ${msg?.name}` };
  const op = opId(msg.op);
  const done = op && store.data.opsDone?.[op];
  if (done) return { ok: true, value: done.value ?? null, again: true };
  try {
    const value = await fn(...(Array.isArray(msg.args) ? msg.args : []));
    if (op) {
      const ops = (store.data.opsDone ??= {});
      ops[op] = { at: new Date().toISOString(), value: brief(value) };
      const cut = Date.now() - OPS_KEPT_MS;
      const keys = Object.keys(ops);
      for (const k of keys) if (Date.parse(ops[k]?.at) < cut || keys.length - keys.indexOf(k) > MAX_OPS) delete ops[k];
      store.save();
    }
    if (!READS.has(msg.name)) onChange();
    return { ok: true, value: value ?? null };
  } catch (err) {
    // The PC's own connection dropped (it couldn't reach Google, say): nothing was made, so the
    // phone keeps the change and sends it again later, rather than taking it as turned down.
    if (err.network) return { ok: false, error: err.message, retry: true };
    // Its Google (or Microsoft) sign-in needs renewing (1.151.0): nothing was made either, and once
    // signed in again it will be, so the phone keeps this change too, and says what is needed.
    if (err.signin) return { ok: false, error: err.message, retry: true, signin: true };
    require('./bugs').noteError(err, msg.name);
    return { ok: false, error: err.message || String(err) };
  }
}

/** A picture or a video on a whiteboard, sent whole: only ones picked on this PC by hand (board-media.js). */
function appMedia(req, res, src) {
  if (req.method !== 'GET') return send(res, 405, { error: 'Use GET.' }, { Allow: 'GET' });
  const found = require('./board-media').lookup(src || '');
  if (found.status !== 200) return send(res, found.status, { ok: false, error: found.error });
  // A part of the file when asked for one (Range), so a player streaming it can seek (media-range.js).
  const p = require('./media-range').plan(found.size, req.headers.range, found.mime);
  res.writeHead(p.status, { ...CORS, ...p.headers, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  if (p.status === 416 || p.end < p.start) return res.end();
  const stream = fs.createReadStream(found.file, { start: p.start, end: p.end });
  stream.on('error', () => res.destroy());
  stream.pipe(res);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) { reject(new Error('too large')); req.destroy(); } else chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

async function handle(req, res) {
  const url = new URL(req.url, 'http://onyx');
  const route = url.pathname.replace(/\/+$/, '') || '/';
  if (req.method === 'OPTIONS') return send(res, 204);
  if (route === '/health') return send(res, 200, { ok: true, name: 'onyx-calendar', version });
  // Other desktops linked to this one. These carry their own key instead of the token (sync.js).
  if (route === '/sync' && req.method === 'POST') return require('./sync').handleSync(req, res);
  if (route === '/sync/join' && req.method === 'POST') return require('./sync').handleJoin(req, res);
  // The page the phone's camera opens from the pairing QR code. It holds no secrets: the
  // pairing link rides after the #, which the browser keeps to itself.
  if (route === '/pair' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'" });
    return res.end(fs.readFileSync(path.join(__dirname, 'pair-page.html')));
  }
  if (!authorised(req)) return send(res, 401, { ok: false, error: 'Missing or wrong token. Send "Authorization: Bearer <token>" (the token is in Onyx Calendar > Settings > MCP server).' }, { 'WWW-Authenticate': 'Bearer' });
  if (route === '/app/rpc') return appRpc(req, res);
  if (route === '/app/media') return appMedia(req, res, url.searchParams.get('src'));

  if (route === '/mcp' || route === '/') {
    // No server-initiated stream and no sessions: every POST is answered with plain JSON.
    if (req.method !== 'POST') return send(res, 405, { error: 'Use POST.' }, { Allow: 'POST' });
    let msg;
    try {
      msg = JSON.parse(await readBody(req));
    } catch {
      return send(res, 400, { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
    }
    const replies = (await Promise.all((Array.isArray(msg) ? msg : [msg]).map(rpc))).filter(Boolean);
    if (!replies.length) return send(res, 202);
    return send(res, 200, Array.isArray(msg) ? replies : replies[0]);
  }

  if (req.method !== 'GET') return send(res, 405, { error: 'Use GET.' }, { Allow: 'GET' });
  const args = Object.fromEntries(url.searchParams);
  try {
    if (route === '/api/agenda') return send(res, 200, await agenda(args));
    if (route === '/api/tasks') return send(res, 200, await tasks(args));
    if (route === '/api/calendars') return send(res, 200, { calendars: listCalendars() });
    if (route === '/api/tags') return send(res, 200, { tags: hub.allTags() });
  } catch (err) {
    return send(res, 400, { error: err.message });
  }
  return send(res, 404, { error: 'Not found. Try /mcp, /api/agenda, /api/tasks, /api/tags or /api/calendars.' });
}

function stop() {
  return new Promise((resolve) => {
    if (!server) return resolve();
    server.closeAllConnections?.();
    server.close(() => resolve());
    server = null;
    status = { running: false, error: '' };
  });
}

/** (Re)starts the server from the current settings. Never throws; see info().error. */
async function start(changed) {
  if (changed) onChange = changed;
  await stop();
  const { enabled, port, lan } = store.data.settings.mcp;
  if (!enabled) return;
  await new Promise((resolve) => {
    const s = http.createServer((req, res) => {
      handle(req, res).catch((err) => { if (!res.headersSent) send(res, 500, { error: err.message }); else res.end(); });
    });
    s.once('error', (err) => {
      status = { running: false, error: err.code === 'EADDRINUSE' ? `Port ${port} is already in use. Pick another port.` : err.message };
      resolve();
    });
    s.listen(port, lan ? '0.0.0.0' : '127.0.0.1', () => {
      server = s;
      status = { running: true, error: '' };
      resolve();
    });
  });
}

function info() {
  const { enabled, port, lan } = store.data.settings.mcp;
  // Home-network addresses first, then Tailscale (100.64.0.0/10), which reaches the PC from anywhere.
  const rank = (a) => (/^(192\.168|10)\./.test(a) || /^172\.(1[6-9]|2\d|3[01])\./.test(a) ? 0 : /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(a) ? 1 : 2);
  // Virtual adapters (WSL, Hyper-V, Docker, VMs) have addresses no phone can reach.
  const virtual = /vEthernet|WSL|Hyper-V|Docker|VirtualBox|VMware|Loopback/i;
  const addresses = Object.entries(os.networkInterfaces())
    .filter(([name]) => !virtual.test(name))
    .flatMap(([, list]) => list)
    .filter((n) => n && n.family === 'IPv4' && !n.internal && !n.address.startsWith('169.254.'))
    .map((n) => n.address)
    .sort((a, b) => rank(a) - rank(b));
  return { enabled, port, lan, ...status, token: store.data.secrets.mcpToken, addresses: lan ? addresses : [] };
}

module.exports = { start, stop, info, rpc, TOOLS, appCall, setAppApi: (handlers) => { appApi = handlers; } };
