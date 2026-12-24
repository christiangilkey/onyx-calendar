// The coach on this PC (1.164.0): looks every few seconds, does what coach-rules.js decides, shows its card and keeps
// the record. Off until it is turned on in Settings → Coach.
//
// store.data.coachLog, coachReplies (coach-rules.js), coachState { snoozeUntil, roughUntil, level, since, askedAt }
//   and criticalBlocks (hub.js setCritical) are shared by linked desktops. coachLocal { moves } is this PC's own.
//
// The words come from Claude when an API key is set (ai.js coachLine) and from coach-lines.js when not, or when Claude
// is slow, fails, or writes something that breaks the rules. Only the facts in coach-lines.js factsOf are sent.
'use strict';

const store = require('./store');
const R = require('./coach-rules');
const L = require('./coach-lines');
const C = require('./coach-card');

const TICK_MS = 5000;
const READ_MS = 60000;      // the calendar is read again this often (and at once before the phone is reached)
const LINE_MS = 3000;       // Claude's time to write a line that is wanted now
const EARLY_MS = 75000;     // a line whose moment is known is asked for this long before

let io = null;              // what it needs from Electron and the other modules (start), so tests can stand in for it
let timer = null, busy = false, again = false;
let read = null;            // { at, events, tasks }
let slip = null;            // the last blocked app or site during a session: { what, at }
let shown = null;           // the id of the card up now
let trying = null;          // a sample card (Settings → See a card)
let prunedAt = 0;
const early = new Map();    // nudge id -> a promise of Claude's line, asked for ahead of time

const clockNow = () => (io ? io.now() : Date.now()); // the phone's engine answers too, with nothing started
const log = () => (store.data.coachLog ??= {});
const replies = () => (store.data.coachReplies ??= {});
const state = () => (store.data.coachState ??= {});
const settings = () => R.settingsOf(store.data.settings);
const focusNow = () => (store.data.focusActive?.plannedEnd > io.now() ? store.data.focusActive : null);

function quiet(now) {
  const pi = store.data.settings.pi || {};
  try { return require('./taskname').inQuietHours(new Date(now), pi.quietStart, pi.quietEnd); } catch { return false; }
}

const midnight = (t, days = 0) => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + days); return d; };

/** The calendar and the tasks, kept for a minute. What can't be read stays as it was. */
async function readAll(force) {
  const now = io.now();
  if (!force && read && now - read.at < READ_MS) return read;
  const [ev, ts] = await Promise.all([
    io.hub.getEvents(midnight(now - 3 * R.HOUR).toISOString(), midnight(now, 1).toISOString(), { force: !!force }).catch(() => null),
    io.hub.getTasks({ force: !!force }).catch(() => null),
  ]);
  const critical = store.data.criticalBlocks || {};
  const tasks = ts ? Object.fromEntries(ts.tasks.map((t) => [t.id, { title: t.label || t.title, done: !!t.done, critical: !!critical[t.id] }])) : read?.tasks || {};
  // A task put off that is on no list any more was finished or deleted (when every list could be read).
  if (ts && !ts.errors?.length) for (const e of Object.values(log())) if (e.trigger?.startsWith('snoozed') && !tasks[e.ref]) tasks[e.ref] = { title: e.title, done: true };
  read = { at: now, events: ev ? ev.events : read?.events || [], tasks };
  return read;
}

function context(data, extra = {}) {
  const now = io.now();
  const idle = io.idle();
  const method = io.caller.method();
  return {
    now, settings: settings(), state: state(), log: log(), replies: replies(), device: io.device(), leads: io.leads(), quiet: quiet(now),
    events: data.events, tasks: data.tasks, defaultCalendar: store.data.settings.defaultCalendar || '',
    moves: store.data.questMoves || {}, movesBefore: store.data.coachLocal?.moves || null,
    focus: focusNow(), sessions: (store.data.focusSessions || []).slice(-20), wins: store.data.questWins || {},
    idle: idle.seconds, locked: idle.locked, slip,
    canPush: !!io.caller.info().ntfyTopic, ring: ['alarm', 'ntfy', 'twilio'].includes(method) ? method : null, ...extra,
  };
}

// ---------------------------------------------------------------- the words

const today = (now) => Object.values(log()).filter((e) => R.ymd(e.at) === R.ymd(now));

/** The best thing this PC's focus log can say for them in the last two weeks: "90 minutes on "API" on Tuesday". */
function evidence(now) {
  const best = (store.data.focusSessions || []).filter((s) => now - Date.parse(s.startedAt) < 14 * R.DAY && s.goal)
    .map((s) => ({ s, min: Math.round((Date.parse(s.endedAt) - Date.parse(s.startedAt)) / R.MIN) }))
    .filter((x) => x.min >= 25).sort((a, b) => b.min - a.min)[0];
  return best ? `${best.min} focused minutes on "${L.clip(best.s.goal, 50)}" on ${new Date(best.s.startedAt).toLocaleDateString('en-US', { weekday: 'long' })}` : '';
}

const factsFor = (e, now) => L.factsOf(e, { hour12: store.data.settings.hour12 !== false, evidence: evidence(now) });

/** Asks Claude; its line if it keeps the rules, null for anything else. Never throws. */
async function written(e, ms) {
  const now = io.now(), s = settings(), gentle = R.roughDay(state(), now);
  const said = today(now).map((x) => x.line).filter(Boolean);
  try {
    const text = await io.ai.coachLine(L.system({ name: s.name, tone: s.tone, gentle }), L.ask(factsFor(e, now), { said }), { timeout: ms });
    return L.check(text, { tone: gentle ? 'clean' : s.tone, said, title: e.title, trigger: e.trigger });
  } catch {
    return null;
  }
}

async function lineFor(e) {
  const now = io.now();
  if (e.kind === 'week') return { line: 'A week with me on your back. How was it?\nToo much means fewer nudges from now on.', tpl: 'week' };
  const used = today(now).map((x) => x.tpl).filter(Boolean);
  const own = L.builtIn(factsFor(e, now), { tone: settings().tone, gentle: R.roughDay(state(), now), used });
  if (!io.ai.info().ready) return own;
  const asked = early.get(e.id) || written(e, LINE_MS);
  let t;
  const late = new Promise((r) => { t = setTimeout(() => r(null), LINE_MS); });
  const line = await Promise.race([asked, late]);
  clearTimeout(t);
  early.delete(e.id);
  // One asked for early may since have been said by another.
  if (line && L.check(line, { tone: settings().tone, said: today(now).map((x) => x.line).filter(Boolean), title: e.title, trigger: e.trigger })) return { line, tpl: 'claude' };
  return own;
}

/** A block's end and a quiet stretch are seen coming: Claude is asked ahead, so the card has its line on time. */
function askEarly(ctx) {
  if (!io.ai.info().ready) return;
  const next = R.look({ ...ctx, now: ctx.now + EARLY_MS, idle: ctx.idle + EARLY_MS / 1000 }).make;
  if (!next || !['missed', 'idle'].includes(next.trigger) || early.has(next.id)) return;
  if (early.size > 20) early.clear();
  early.set(next.id, written(next, 20000));
}

// ---------------------------------------------------------------- the look

function reply(id, response, extra = {}) {
  replies()[id] = { ...(replies()[id] || {}), response, at: clockNow(), ...extra };
  store.save();
}

async function keep(m) {
  const { line, tpl } = await lineFor(m);
  if (log()[m.id]) return; // another desktop said it meanwhile
  const { minutes, times, what, rating, tier, loot, start, end, ...core } = m;
  log()[m.id] = { ...core, at: io.now(), line, tpl, ...(start ? { start, end } : {}), ...(minutes ? { minutes } : {}), ...(m.critical && io.caller.method() === 'alarm' ? { alarm: true } : {}) };
  if (m.kind === 'week') state().askedAt = io.now();
  store.save();
  if (m.kind === 'credit' && settings().speak && !meetingNow()) io.speak(line.replace(/\n/g, ' '));
}

const meetingNow = () => (read?.events || []).some((e) => !e.allDay && R.isMeeting(e) && Date.parse(e.start) <= io.now() && io.now() < Date.parse(e.end));

async function tick() {
  if (!io) return;
  if (busy) { again = true; return; }
  busy = true;
  try {
    const s = settings();
    if (!s.on) {
      if (store.data.coachLocal?.moves) { store.data.coachLocal = {}; store.save(); }
      if (shown && !trying) show(null);
      slip = null;
      return;
    }
    if (!state().since) { state().since = io.now(); store.save(); }
    const moved = JSON.stringify(store.data.coachLocal?.moves || null) !== JSON.stringify(store.data.questMoves || {});
    let ctx = context(await readAll(moved && !!store.data.coachLocal?.moves));
    let out = R.look(ctx);
    if (out.push.length || out.ring.length) { // reaching for the phone: only on what is true this minute
      ctx = context(await readAll(true));
      out = R.look(ctx);
    }
    if (moved) { store.data.coachLocal = { ...store.data.coachLocal, moves: { ...(store.data.questMoves || {}) } }; store.save(); }
    slip = null; // said, or let go: an old slip is not brought up later
    for (const [id, r] of Object.entries(out.replies)) { replies()[id] = r; store.save(); }
    for (const id of out.ignored) if (!log()[id].ignoredAt) { log()[id] = { ...log()[id], ignoredAt: ctx.now }; store.save(); }
    for (const id of out.push) await push(id);
    for (const id of out.ring) await ring(id);
    for (const m of [out.make, out.credit, out.week]) if (m) await keep(m);
    askEarly(ctx);
    draw();
    if (ctx.now - prunedAt > R.HOUR) prune(ctx.now);
  } finally {
    busy = false;
    if (again) { again = false; setTimeout(() => tick().catch(fault), 50).unref?.(); }
  }
}
const fault = (err) => console.error('onyx: the coach:', err.message);

function prune(now) {
  prunedAt = now;
  const gone = R.old(log(), now);
  for (const id of gone) { delete log()[id]; delete replies()[id]; }
  if (gone.length) store.save();
}

// ---------------------------------------------------------------- the phone

const PUSH_ENDS = ['Start it or give it a new time.', 'The card on your PC is still waiting.', 'Ten minutes, or a new time. Your call.', 'Answer it on your PC: start or reschedule.'];

/** Marked as sent before it goes, so a slow or failed send is never made twice. */
async function push(id) {
  const e = log()[id];
  if (!e || e.pushedAt) return;
  log()[id] = { ...e, pushedAt: io.now() };
  store.save();
  const n = today(io.now()).filter((x) => x.pushedAt).length - 1;
  await io.caller.push(settings().name, `Still open: ${L.clip(e.title, 70)}. ${PUSH_ENDS[Math.max(0, n) % PUSH_ENDS.length]}`, false).catch((err) => console.error('onyx: the coach could not send a push:', err.message));
}

async function ring(id) {
  const e = log()[id], how = io.caller.method();
  if (!e || e.ringAt) return;
  log()[id] = { ...e, ringAt: io.now(), ring: how };
  store.save();
  if (how === 'alarm') return; // the phone was given it already (phoneItems)
  const text = `This is ${settings().name}, your coach in Onyx. You marked ${L.clip(e.title, 70)} as critical, and it is still open. Ten minutes now, or give it a new time.`;
  try {
    const sid = await io.caller.send('call', `Critical: ${L.clip(e.title, 60)}`, text, { detect: true });
    // Picked up by you, not voicemail: that is an answer. Either way there is no second call.
    if (how === 'twilio' && sid) io.caller.wasAnswered(sid).then((yes) => { if (yes && !replies()[id]?.response) reply(id, 'answered'); }).catch(() => {});
  } catch (err) {
    console.error('onyx: the coach could not call:', err.message);
  }
}

/**
 * With "Alarm on my phone" (as it was set on the PC that made the nudge: `alarm`): what the phone is shown, as Hyperfocus does its stop (focus.js phoneItems). A critical
 * block missed and not answered rings there when the ladder gets that far; an answer on the PC takes it back.
 */
function phoneItems(from, to, now = Date.now()) {
  const s = settings();
  if (!s.on || !s.calls) return [];
  const st = state();
  if ((st.snoozeUntil || 0) > now || R.roughDay(st, now) || (store.data.focusActive?.plannedEnd > now)) return [];
  if (R.rungToday(log(), now)) return [];
  const e = Object.values(log()).filter((x) => x.alarm && R.climbs(x) && !x.ignoredAt && !replies()[x.id]?.response).sort((a, b) => a.at - b.at)
    .find((x) => now < x.at + R.PUSH_AFTER + R.RING_AFTER + R.MIN);
  if (!e) return [];
  const t = e.at + R.PUSH_AFTER + R.RING_AFTER;
  if (quiet(t) || t < Date.parse(from) || t >= Date.parse(to)) return [];
  const at = new Date(t).toISOString();
  return [{
    id: `coach/${e.id}`, kind: 'event', calendarId: 'coach', calendarName: s.name, color: '#ff9f4a', writable: false,
    title: `Critical: ${e.title}`, start: at, end: new Date(t + 5 * R.MIN).toISOString(), allDay: false,
    notes: String(e.line || ''), tags: [], piCall: true, callMode: 'alarm', callAck: false, piAlerts: [{ at, kind: 'alarm' }],
  }];
}

// ---------------------------------------------------------------- the card and its answers

function draw() {
  if (trying) return;
  const now = io.now();
  const ctx = { now, settings: settings(), state: state(), quiet: quiet(now), events: read?.events || [] };
  const e = R.cardFor({ log: log(), replies: replies(), now, device: io.device(), focus: focusNow(), silentNow: !!R.silent(ctx) });
  show(e && !(R.roughDay(state(), now) && e.kind !== 'credit') ? e : null);
}

function show(e) {
  if ((e?.id || null) === shown) return;
  shown = e?.id || null;
  io.card(e, settings().name, (action) => (trying ? endTry() : answer(e.id, action)));
}

/** A button on a card (or a phone's "On it"). The ones that need the window are handed to it. */
function answer(id, action) {
  const e = log()[id];
  if (!e || !C.ACTIONS.includes(action)) return false;
  if (action === 'hour') { set({ snooze: 'hour' }); return true; }
  reply(id, action);
  if (e.kind === 'week' && ['much', 'right', 'soft'].includes(action)) {
    const was = state().level || 0;
    state().level = R.levelAfter(was, action);
    store.save();
  }
  if (!io) return true;
  if (['start', 'reschedule', 'breakdown', 'step', 'drop', 'delete', 'done'].includes(action)) {
    io.act({ action, id: e.ref, title: e.title, start: e.start || null, event: (read?.events || []).find((x) => x.id === e.ref && (!e.start || x.start === e.start)) || null });
  }
  draw();
  return true;
}

/** Everything unanswered is let go: the coach was told to be quiet. */
function letGo() {
  const now = clockNow();
  for (const e of Object.values(log())) if (e.kind === 'nudge' && now - e.at < R.HOUR && !e.ignoredAt && !replies()[e.id]?.response) replies()[e.id] = { response: 'held', at: now };
}

/** Settings → Coach: { snooze: 'hour' | 'day' | null, rough: true | false, week: 'much' | 'right' | 'soft' }. */
function set(o = {}) {
  const now = clockNow(), st = state();
  if ('snooze' in o) {
    const five = midnight(now, new Date(now).getHours() < 5 ? 0 : 1); five.setHours(5); // the day ends at 5 in the morning
    st.snoozeUntil = o.snooze === 'hour' ? now + R.HOUR : o.snooze === 'day' ? five.getTime() : 0;
    if (st.snoozeUntil) letGo();
  }
  if ('rough' in o) { st.roughUntil = o.rough ? now + R.ROUGH_DAY_MS : 0; if (o.rough) letGo(); }
  if (['much', 'right', 'soft'].includes(o.week)) { st.level = R.levelAfter(st.level, o.week); st.askedAt = now; }
  store.save();
  if (io) draw();
  return status();
}

function status() {
  const now = clockNow(), s = settings(), st = state();
  const caller = require('./caller'), how = caller.method();
  const c = R.caps(log(), st, now);
  return {
    ...s, snoozeUntil: (st.snoozeUntil || 0) > now ? st.snoozeUntil : 0, roughUntil: R.roughDay(st, now) ? st.roughUntil : 0,
    quiet: quiet(now), cap: { hour: R.LEVELS[st.level || 0].hour, day: c.day, half: c.half }, level: st.level || 0,
    push: !!caller.info().ntfyTopic, ring: how, working: R.working(log(), replies(), now),
  };
}

/** Settings → See a card: one with the settings as they are, which is not kept or counted. */
function test() {
  if (!io) throw new Error('The coach runs on the PC.');
  const now = io.now(), end = new Date(now - 3 * R.MIN).toISOString();
  const e = { id: 'try', kind: 'nudge', trigger: 'missed', ref: 'try', title: 'Write the report', start: new Date(now - 63 * R.MIN).toISOString(), end, at: now };
  e.line = L.builtIn(L.factsOf(e, { hour12: store.data.settings.hour12 !== false }), { tone: settings().tone }).line;
  endTry();
  trying = setTimeout(endTry, 30000);
  trying.unref?.();
  show(e);
  return true;
}
function endTry() {
  if (!trying) return;
  clearTimeout(trying);
  trying = null;
  show(null);
}

/** A blocked app or site turned away (blocker.js). Only counts while a focus session runs. */
function slipped(what) {
  if (!io || !settings().on || !focusNow()) return;
  slip = { what: String(what || 'Something').slice(0, 60), at: io.now() };
  tick().catch(fault);
}

/** `o`: stand-ins for tests; main.js gives { hub, card, act, speak, idle }. */
function start(o) {
  io = {
    now: Date.now, caller: require('./caller'), ai: require('./ai'),
    leads: () => require('./sync').leads(), device: () => require('./sync').replica.meta().device,
    idle: () => ({ seconds: 0, locked: false }), card: () => {}, act: () => {}, speak: () => {}, ...o,
  };
  read = null; slip = null; shown = null; prunedAt = 0; early.clear();
  if (timer || o.still) return;
  timer = setInterval(() => tick().catch(fault), TICK_MS);
  timer.unref?.();
}

module.exports = { start, tick, slipped, answer, set, status, test, phoneItems };
