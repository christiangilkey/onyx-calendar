// The coach (1.164.0): when it speaks, how far up the ladder it goes, and when it stays quiet. Nothing here sends
// anything: the push, the call and Claude are stand-ins.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const store = require('../src/main/store');
store.save = () => {};
const R = require('../src/main/coach-rules');
const L = require('../src/main/coach-lines');
const C = require('../src/main/coach-card');
const coach = require('../src/main/coach');
const { createReplica } = require('../src/main/sync');

global.fetch = () => { throw new Error('a test reached for the network'); };
const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const { MIN, HOUR, DAY } = R;
const T = new Date(2026, 11, 16, 15, 0).getTime(); // a Wednesday, 3 pm
const iso = (t) => new Date(t).toISOString();
const block = (over = {}) => ({ id: 'local/blocks/a', kind: 'event', calendarId: 'local/blocks', writable: true, title: 'Invoice draft', start: iso(T - HOUR), end: iso(T), allDay: false, done: false, ...over });
const on = R.settingsOf({ coach: { on: true } });
const ctx = (over = {}) => ({
  now: T + 3 * MIN, settings: on, state: { since: T - DAY }, log: {}, replies: {}, device: 'pc1', leads: true, quiet: false,
  events: [block()], tasks: {}, moves: {}, movesBefore: {}, focus: null, sessions: [], wins: {}, idle: 0, locked: false, slip: null, canPush: true, ring: 'ntfy', ...over,
});
const nudge = (at, over = {}) => ({ id: `n${at}`, at, kind: 'nudge', trigger: 'missed', ref: `r${at}`, title: 'x', device: 'pc1', line: 'x', ...over });
const record = (...es) => Object.fromEntries(es.map((e) => [e.id, e]));

// ---------------------------------------------------------------- triggers

test('off until turned on; a block that ended 2 to 5 minutes ago undone is brought up once', () => {
  assert.equal(R.settingsOf({}).on, false);
  assert.equal(R.look(ctx({ settings: R.settingsOf({}) })).make, null);
  assert.equal(R.look(ctx({ now: T + MIN })).make, null, 'not the moment it ends');
  const m = R.look(ctx()).make;
  assert.equal(m.trigger, 'missed');
  assert.equal(R.look(ctx({ now: T + 6 * MIN })).make, null, 'and not later: a PC woken late says nothing old');
  assert.equal(R.look(ctx({ log: record({ ...m, line: 'x' }) })).make, null, 'once');
  assert.equal(R.look(ctx({ leads: false })).make, null, 'by the leading desktop');
});

test('what is no missed block: done, its checklist ticked, worked on, a meeting, someone else\'s, just to keep in mind', () => {
  const none = (e, more) => assert.equal(R.look(ctx({ events: [block(e)], ...more })).make, null, JSON.stringify(e));
  none({ done: true });
  none({ taskList: [{ done: true }, { done: true }] });
  none({ aware: true });
  none({ title: 'Lunch' });
  none({ title: 'Meeting with Sam' });
  none({ calendarId: 'g1/team', writable: true });
  none({ calendarId: 'g1/feed', writable: false });
  none({}, { sessions: [{ id: 's', entry: { id: 'local/blocks/a' }, startedAt: iso(T - 50 * MIN), endedAt: iso(T - 5 * MIN) }] });
  assert.ok(R.look(ctx({ events: [block({ calendarId: 'g1/mine' })], defaultCalendar: 'g1/mine' })).make, 'the calendar your blocks go to counts');
  assert.ok(R.look(ctx({ events: [block({ kind: 'task', writable: false, calendarId: 'g1/tasks' })] })).make, 'and a task with a time');
  assert.ok(R.look(ctx({ events: [block({ title: 'Meeting prep call with Al', calendarId: 'g1/team', critical: true })] })).make, 'and anything marked critical');
});

test('put off three times, then five: said as the count grows, never for what was there when it was turned on', () => {
  const tasks = { t: { title: 'Call the dentist' } };
  const at = (was, n, more) => R.look(ctx({ events: [], tasks, movesBefore: was == null ? null : { t: was }, moves: { t: n }, ...more })).make?.trigger || null;
  assert.equal(at(1, 2), null);
  assert.equal(at(2, 3), 'snoozed');
  assert.equal(at(3, 4), null);
  assert.equal(at(4, 5), 'snoozedLots');
  assert.equal(at(5, 6), null, 'no more pressure after that');
  assert.equal(at(null, 9), null, 'just turned on');
  assert.equal(at(2, 3, { tasks: { t: { title: 'x', done: true } } }), null);
});

test('ten idle minutes, only inside a block he was here for, and never with the PC locked', () => {
  const now = T - 30 * MIN;
  const idle = (o) => R.look(ctx({ now, idle: 10.5 * 60, ...o })).make?.trigger || null;
  assert.equal(idle({}), 'idle');
  assert.equal(idle({ idle: 9 * 60 }), null);
  assert.equal(idle({ idle: 40 * 60 }), null, 'gone since before it began');
  assert.equal(idle({ locked: true }), null);
  assert.equal(idle({ events: [] }), null, 'no block, no word');
});

test('in a focus session only a slip is brought up, once, and not what was open as it began', () => {
  const focus = { id: 'f1', goal: 'API refactor', startedAt: T - 20 * MIN, plannedEnd: T + HOUR };
  const slip = { what: 'youtube.com', at: T + 3 * MIN };
  assert.equal(R.look(ctx({ focus })).make, null, 'the missed block is held');
  const m = R.look(ctx({ focus, slip })).make;
  assert.equal(m.trigger, 'distracted');
  assert.equal(m.what, 'youtube.com');
  assert.equal(R.look(ctx({ focus, slip, log: record(m) })).make, null);
  assert.equal(R.look(ctx({ focus: { ...focus, startedAt: slip.at - 40000 }, slip })).make, null);
  assert.equal(R.look(ctx({ slip, events: [] })).make, null, 'no session, no word');
});

// ---------------------------------------------------------------- caps

test('three an hour, ten a day, and the same thing not twice in 20 minutes', () => {
  const answered = (es) => Object.fromEntries(es.map((e) => [e.id, { response: 'onit', at: e.at }]));
  const three = [10, 20, 30].map((m) => nudge(T - m * MIN));
  assert.equal(R.look(ctx({ log: record(...three), replies: answered(three) })).make, null);
  assert.ok(R.look(ctx({ log: record(...three.slice(1)), replies: answered(three) })).make);
  const ten = Array.from({ length: 10 }, (_, i) => nudge(T - (70 + i * 20) * MIN));
  assert.equal(R.look(ctx({ log: record(...ten), replies: answered(ten) })).make, null);
  assert.ok(R.look(ctx({ log: record(...ten.slice(1)), replies: answered(ten) })).make);
  assert.equal(R.fits(record(nudge(T - 10 * MIN, { ref: 'a' })), {}, T, { trigger: 'missed', ref: 'a' }), false);
  assert.equal(R.fits(record(nudge(T - 21 * MIN, { ref: 'a' })), {}, T, { trigger: 'missed', ref: 'a' }), true);
});

test('three ignored in a row halves the rate for the rest of the day, and only that day', () => {
  const ig = [5, 4, 3].map((h) => nudge(T - h * HOUR, { ignoredAt: T - h * HOUR + 1 }));
  assert.deepEqual(R.caps(record(...ig), {}, T), { count: 3, window: 2 * HOUR, day: 5, half: true });
  assert.equal(R.caps(record(...ig, nudge(T - HOUR)), {}, T).half, true, 'one answered later does not undo it');
  assert.equal(R.caps(record(ig[0], nudge(T - 4.5 * HOUR), ig[1], ig[2]), {}, T).half, false, 'not in a row');
  assert.equal(R.caps(record(...ig), {}, T + DAY).half, false);
});

test('the weekly answer moves the caps, never past three an hour and ten a day', () => {
  assert.equal(R.levelAfter(0, 'much'), 1);
  assert.equal(R.levelAfter(2, 'much'), 2);
  assert.equal(R.levelAfter(1, 'soft'), 0);
  assert.equal(R.levelAfter(0, 'soft'), 0);
  assert.equal(R.caps({}, { level: 1 }, T).day, 6);
  const week = (over) => R.look(ctx({ events: [], state: { since: T - 8 * DAY }, ...over })).week;
  assert.ok(week());
  assert.equal(week({ state: { since: T - 8 * DAY, askedAt: T - DAY } }), null);
  assert.equal(week({ state: { since: T - 2 * DAY } }), null);
});

// ---------------------------------------------------------------- quiet

test('silent when off, snoozed, in quiet hours or on a day off; "kick-off" is no day off', () => {
  const off = (title) => block({ id: 'x', title, allDay: true, start: '2026-12-16', end: '2026-12-17' });
  assert.equal(R.look(ctx({ quiet: true })).make, null);
  assert.equal(R.look(ctx({ state: { snoozeUntil: T + HOUR } })).make, null);
  for (const t of ['Off', 'Day off', 'Vacation', 'Sick', 'PTO', 'Out of office']) assert.equal(R.look(ctx({ events: [block(), off(t)] })).make, null, t);
  for (const t of ['Kick-off', 'Project kick-off', 'Offsite prep']) assert.ok(R.look(ctx({ events: [block(), off(t)] })).make, t);
  assert.ok(R.look(ctx({ events: [block(), { ...off('Off'), start: '2026-12-15', end: '2026-12-16' }] })).make, 'yesterday off is over');
});

test('a rough day: credit only, no nudges, and a ladder under way stops', () => {
  const state = { roughUntil: T + DAY };
  const wins = { w: { id: 'task:t', at: T, boss: true, title: 'Tax form', tier: 4, item: { name: 'Chrome Bat' } } };
  const out = R.look(ctx({ state, wins }));
  assert.equal(out.make, null);
  assert.equal(out.credit.trigger, 'boss');
  const e = nudge(T - 4 * MIN, { critical: true, ref: 'local/blocks/a' });
  assert.deepEqual(R.look(ctx({ state, now: T, log: record(e) })).push, []);
});

// ---------------------------------------------------------------- the ladder

/** Plays the ladder on a clock: what goes out, and when (minutes after the card). */
function climb(over = {}, stopAt = 20, each = () => {}) {
  const e = { ...R.look(ctx({ events: [block(over.block)] })).make, line: 'x' };
  const log = record(e), replies = {}, sent = [];
  for (let m = 0; m <= stopAt; m += 0.25) {
    const c = ctx({ now: e.at + m * MIN, log, replies, events: [block(over.block)], ...over.ctx });
    each(c, m);
    const out = R.look(c);
    Object.assign(replies, out.replies);
    for (const id of out.push) { log[id] = { ...log[id], pushedAt: c.now }; sent.push(['push', m]); }
    for (const id of out.ring) { log[id] = { ...log[id], ringAt: c.now }; sent.push(['ring', m]); }
    for (const id of out.ignored) if (!log[id].ignoredAt) { log[id] = { ...log[id], ignoredAt: c.now }; sent.push(['ignored', m]); }
  }
  return { sent, log, replies, e };
}

test('card, a push after 3 minutes, and a ring after 5 more only for a critical block', () => {
  assert.deepEqual(climb().sent, [['push', 3], ['ignored', 8]]);
  assert.deepEqual(climb({ block: { critical: true } }).sent, [['push', 3], ['ring', 8], ['ignored', 13]]);
  assert.deepEqual(climb({ block: { critical: true }, ctx: { canPush: false } }).sent, [['ring', 8], ['ignored', 13]], 'no push set up: the ring is no sooner');
  assert.deepEqual(climb({ block: { critical: true }, ctx: { settings: R.settingsOf({ coach: { on: true, calls: false } }) } }).sent, [['push', 3], ['ignored', 8]]);
  assert.deepEqual(climb({ block: { critical: true }, ctx: { ring: null } }).sent, [['push', 3], ['ignored', 8]]);
});

test('one ring a day at most', () => {
  const rung = nudge(T - 3 * HOUR, { ringAt: T - 3 * HOUR, ignoredAt: 1 });
  const { sent } = climb({ block: { critical: true } }, 20, (c) => { c.log[rung.id] = rung; });
  assert.deepEqual(sent, [['push', 3], ['ignored', 8]]);
});

test('an answer, the thing done, a session begun or the block moved ends the ladder where it is', () => {
  const crit = { block: { critical: true } };
  assert.deepEqual(climb(crit, 20, (c, m) => { if (m === 4) c.replies[Object.keys(c.log)[0]] = { response: 'onit', at: c.now }; }).sent, [['push', 3]]);
  const done = climb(crit, 20, (c, m) => { if (m >= 5) c.events = [block({ critical: true, done: true })]; });
  assert.deepEqual(done.sent, [['push', 3]]);
  assert.equal(done.replies[done.e.id].response, 'done');
  assert.equal(done.replies[done.e.id].backAt, done.e.at + 5 * MIN);
  const back = climb(crit, 20, (c, m) => { if (m >= 2) c.focus = { id: 'f', goal: 'x', startedAt: T + 5 * MIN, plannedEnd: T + HOUR }; });
  assert.deepEqual(back.sent, []);
  assert.equal(back.replies[back.e.id].response, 'back');
  const moved = climb(crit, 20, (c, m) => { if (m >= 1) c.events = [block({ critical: true, start: iso(T + HOUR), end: iso(T + 2 * HOUR) })]; });
  assert.deepEqual(moved.sent, []);
  assert.equal(moved.replies[moved.e.id].response, 'moved');
});

test('quiet hours beginning mid-ladder stop it; so does the PC having been off', () => {
  assert.deepEqual(climb({ block: { critical: true } }, 20, (c, m) => { if (m > 4) c.quiet = true; }).sent.filter(([w]) => w === 'ring'), []);
  const e = nudge(T, { critical: true, ref: 'local/blocks/a', start: block().start });
  const late = R.look(ctx({ now: T + 2 * HOUR, log: record(e) }));
  assert.deepEqual([late.push, late.ring, late.ignored], [[], [], [e.id]]);
});

test('only the leading desktop climbs; a slip or a quiet stretch never leaves the PC', () => {
  assert.deepEqual(climb({ block: { critical: true }, ctx: { leads: false } }).sent, []);
  for (const trigger of ['idle', 'distracted']) {
    const out = R.look(ctx({ now: T + 10 * MIN, log: record(nudge(T, { trigger, critical: true })) }));
    assert.deepEqual([out.push, out.ring], [[], []]);
  }
});

// ---------------------------------------------------------------- credit

test('credit: a boss beaten, a hard session rated 4 or 5, the first block on time; three a day', () => {
  const s = (over) => ({ id: 's1', entry: { id: 'local/blocks/a', title: 'Invoice draft' }, goal: 'Invoice draft', startedAt: iso(T - 58 * MIN), endedAt: iso(T), rating: 5, ...over });
  const c = (over) => R.look(ctx({ now: T + MIN, events: [block()], ...over })).credit?.trigger || null;
  assert.equal(c({ sessions: [s()] }), 'session');
  assert.equal(c({ sessions: [s({ rating: 3 })] }), 'first');
  assert.equal(c({ sessions: [s({ rating: 3, startedAt: iso(T - 40 * MIN) })] }), null, 'late');
  assert.equal(c({ sessions: [s({ rating: 5, startedAt: iso(T - 10 * MIN) })] }), null, 'short');
  assert.equal(c({ sessions: [s()], now: T + 30 * MIN }), null, 'stale');
  assert.equal(c({ wins: { w: { id: 'task:t', at: T, boss: true, title: 'x', tier: 4 } } }), 'boss');
  assert.equal(c({ wins: { w: { id: 'task:t', at: T, title: 'x', tier: 9 } } }), null, 'an easy win gets none');
  const three = [1, 2, 3].map((h) => nudge(T - h * HOUR, { kind: 'credit', trigger: 'boss' }));
  assert.equal(c({ sessions: [s()], log: record(...three) }), null);
  assert.ok(R.fits(record(...three.map((e, i) => ({ ...e, at: T - i * MIN }))), {}, T, { trigger: 'missed', ref: 'q' }), 'credit does not use up nudges');
});

// ---------------------------------------------------------------- the words

const facts = (trigger, more) => L.factsOf({ kind: 'nudge', trigger, title: 'Invoice draft', start: iso(T - HOUR), end: iso(T), minutes: 12, times: 4, what: 'youtube.com', rating: 5, tier: 4, loot: 'Chrome Bat', ...more });

test('every built-in line is filled in, two lines at most, and passes the check Claude\'s lines go through', () => {
  for (const [trigger, set] of Object.entries(L.LINES)) {
    for (const tone of ['clean', 'rough']) {
      const used = [], lines = new Set();
      const all = (set.open.length + (tone === 'rough' ? set.rough.length : 0)) * set.end.length;
      for (let i = 0; i < Math.min(all, 10); i++) {
        const { line, tpl } = L.builtIn(facts(trigger), { tone, used });
        assert.doesNotMatch(line, /[{}]|undefined|\s{2,}(?!\n)/, line);
        assert.equal(L.check(line, { tone, title: 'Invoice draft', trigger }), line, line);
        assert.ok(!lines.has(line), 'said twice in a day');
        lines.add(line);
        used.push(tpl);
      }
    }
    for (const t of [...set.open, ...set.end]) assert.equal(L.check(t.replace(/\{\w+\}/g, 'X'), { tone: 'clean' }) != null, true, `clean: ${t}`);
  }
  assert.match(L.builtIn(facts('missed'), { tone: 'rough' }).tpl, /\.r\d/, 'rough openings come first when asked for');
});

test('insults, strong swearing, borrowed catchphrases, repeats and long answers are turned down', () => {
  const no = (t, o) => assert.equal(L.check(t, o), null, t);
  no('You\'re lazy. Start now.', { tone: 'rough' });
  no('You always do this.');
  no('Get the fuck up.', { tone: 'rough' });
  no('Damn, open it.');
  assert.ok(L.check('Damn, open it.', { tone: 'rough' }));
  no('Stay hard.', { tone: 'rough' });
  no('One.\nTwo.\nThree.');
  no('x'.repeat(300));
  no('Open the file.', { said: ['open the file!'] });
  no('');
  assert.equal(L.check('"Finish it. Ten minutes."'), 'Finish it. Ten minutes.');
  assert.ok(L.check('"Fix the lazy loader" is open. Ten minutes?', { title: 'Fix the lazy loader' }), 'his own title is not judged');
});

test('only the facts a line needs are sent, and no real person is asked for', () => {
  const f = L.factsOf({ kind: 'nudge', trigger: 'missed', title: 'Invoice', start: iso(T - HOUR), end: iso(T), notes: 'secret', ref: 'g1/abc', device: 'pc1' });
  assert.deepEqual(Object.keys(f).sort(), ['end', 'length', 'start', 'title', 'trigger']);
  const sys = L.system({ name: 'Sarge', tone: 'clean' });
  assert.match(sys, /never the person/);
  assert.match(sys, /Clean language only/);
  assert.match(L.system({ name: 'Sarge', tone: 'rough' }), /one mild swear word/);
  for (const f2 of ['src/main/coach-lines.js', 'src/main/coach.js', 'src/main/coach-card.js', 'src/main/store-defaults.js']) {
    assert.doesNotMatch(read(f2).replace(/const CATCHPHRASES = .*/, ''), /goggins|stay hard/i, f2);
  }
});

// ---------------------------------------------------------------- on this PC, with everything outward a stand-in

function pc({ now = T + 3 * MIN, events = [block({ critical: true })], method = 'ntfy', claude = null, leads = true, sync = false } = {}) {
  const at = { now }, sent = [], cards = [], acts = [], said = [];
  const world = { events, tasks: [] };
  const io = {
    still: true, now: () => at.now, leads: () => leads, device: () => 'pc1', idle: () => ({ seconds: 0, locked: false }),
    hub: { getEvents: async () => ({ events: world.events, errors: [] }), getTasks: async () => ({ tasks: world.tasks, errors: [] }) },
    caller: {
      method: () => method, info: () => ({ ntfyTopic: 'x' }),
      push: async (title, text) => { sent.push(['push', title, text]); }, send: async (kind, title) => { sent.push([kind, title]); return 'CA1'; }, wasAnswered: async () => true,
    },
    ai: { info: () => ({ ready: !!claude }), coachLine: async (...a) => claude(...a) },
    card: (e, name, press) => { cards.push(e && { id: e.id, line: e.line, trigger: e.trigger, press }); }, act: (m) => acts.push(m), speak: (l) => said.push(l),
  };
  if (!sync) Object.assign(store.data, { coachLog: {}, coachReplies: {}, coachState: { since: T - DAY }, coachLocal: {}, questMoves: {}, questWins: {}, focusSessions: [], focusActive: null });
  store.data.settings.coach = { on: true };
  store.data.settings.pi = { quietStart: '22:00', quietEnd: '07:00' };
  coach.start(io);
  const go = async (min) => { const to = at.now + min * MIN; while (at.now < to) { at.now += 15000; await coach.tick(); } };
  return { at, sent, cards, acts, said, world, io, go };
}
const only = () => Object.values(store.data.coachLog)[0];

test('a missed critical block, all the way: the card, one push, one call, and answered on the phone ends it', async () => {
  const p = pc({ method: 'twilio' });
  await coach.tick();
  assert.equal(p.cards.at(-1).trigger, 'missed');
  await p.go(20);
  assert.deepEqual(p.sent.map((s) => s[0]), ['push', 'call']);
  assert.equal(store.data.coachReplies[only().id].response, 'answered');
  assert.equal(p.cards.at(-1), null, 'the card is gone');
});

test('a restart mid-ladder carries on from the record: nothing is sent twice', async () => {
  const p = pc();
  await coach.tick();
  await p.go(4);
  coach.start(p.io); // Onyx started again
  await p.go(20);
  assert.deepEqual(p.sent.map((s) => s[0]), ['push', 'call']);
  assert.equal(Object.keys(store.data.coachLog).length, 1);
});

test('ticked off mid-ladder: the phone is left alone, and how long it took is kept', async () => {
  const p = pc();
  await coach.tick();
  await p.go(4);
  p.world.events = [block({ critical: true, done: true })];
  await p.go(20);
  assert.deepEqual(p.sent.map((s) => s[0]), ['push']);
  assert.equal(coach.status().working.week.back, 1);
  assert.ok(coach.status().working.week.minutes >= 4);
});

test('the buttons: Start is handed to the window, Quiet 1 h lets go without counting as ignored', async () => {
  let p = pc();
  await coach.tick();
  p.cards.at(-1).press('start');
  assert.deepEqual([p.acts[0].action, p.acts[0].event.title], ['start', 'Invoice draft']);
  assert.equal(p.cards.at(-1), null);
  await p.go(20);
  assert.deepEqual(p.sent, []);
  p = pc();
  await coach.tick();
  p.cards.at(-1).press('hour');
  await p.go(20);
  assert.deepEqual(p.sent, []);
  assert.equal(only().ignoredAt, undefined);
  assert.ok(coach.status().snoozeUntil > p.at.now);
  assert.equal(coach.set({ snooze: null }).snoozeUntil, 0);
});

test('Claude writes the line; slow, failing or out of bounds, a built-in one is used and nothing waits on it', async () => {
  const lineWith = async (claude) => { pc({ claude }); const t0 = Date.now(); await coach.tick(); return [only().line, only().tpl, Date.now() - t0]; };
  let asked = '';
  assert.equal((await lineWith(async (sys, ask) => { asked = ask; return 'The invoice is still open. Ten minutes on it?'; }))[0], 'The invoice is still open. Ten minutes on it?');
  assert.match(asked, /Invoice draft/);
  assert.notEqual((await lineWith(async () => { throw new Error('down'); }))[1], 'claude');
  assert.notEqual((await lineWith(async () => 'You are lazy.'))[1], 'claude');
  const slow = await lineWith(() => new Promise((r) => { setTimeout(() => r('Too late.'), 8000).unref(); }));
  assert.notEqual(slow[1], 'claude');
  assert.ok(slow[2] < 4000, `${slow[2]} ms`);
});

test('ai.js asks as Onyx does elsewhere, and takes nothing refused or cut short', async () => {
  const ai = require('../src/main/ai');
  const key = store.data.secrets.anthropicKey;
  store.data.secrets.anthropicKey = 'test-key';
  const real = global.fetch;
  let sent, stop = 'end_turn';
  global.fetch = async (url, o) => { sent = JSON.parse(o.body); return { ok: true, json: async () => ({ stop_reason: stop, content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: ' Go. ' }] }) }; };
  try {
    assert.equal(await ai.coachLine('s', 'a'), 'Go.');
    assert.equal(sent.model, ai.info().model);
    for (stop of ['refusal', 'max_tokens']) await assert.rejects(ai.coachLine('s', 'a'));
  } finally {
    global.fetch = real;
    store.data.secrets.anthropicKey = key;
  }
});

test('credit is spoken only when that is on, and not in a meeting', async () => {
  const win = { w: { id: 'task:t', at: T, boss: true, title: 'Tax form', tier: 4 } };
  const run = async (speak, events = []) => { const p = pc({ events }); store.data.settings.coach = { on: true, speak }; store.data.questWins = win; await coach.tick(); assert.equal(only().trigger, 'boss'); return p.said.length; };
  assert.equal(await run(false), 0);
  assert.equal(await run(true), 1);
  assert.equal(await run(true, [block({ title: 'Team meeting', start: iso(T), end: iso(T + HOUR) })]), 0);
});

test('with "Alarm on my phone" the phone is handed the ring for a critical one, and it is taken back once answered', async () => {
  const p = pc({ method: 'alarm' });
  await coach.tick();
  const [day0, day1] = [iso(T - 12 * HOUR), iso(T + 12 * HOUR)];
  const [item] = coach.phoneItems(day0, day1, p.at.now);
  assert.equal(Date.parse(item.piAlerts[0].at), only().at + 8 * MIN);
  assert.equal(item.piAlerts[0].kind, 'alarm');
  assert.equal(coach.answer(item.id.slice(6), 'onit'), true); // "On it" on the phone (api.js event:ack)
  assert.deepEqual(coach.phoneItems(day0, day1, p.at.now), []);
  await p.go(20);
  assert.deepEqual(p.sent.filter((s) => s[0] === 'call'), []);
  assert.match(read('src/main/api.js'), /startsWith\('coach\/'\) \? require\('\.\/coach'\)\.answer\(String\(id\)\.slice\(6\), 'onit'\)/);
});

test('two linked desktops: one nudge, and an answer on one stops the other even as it climbs', () => {
  let clock = T;
  const make = () => { const d = { coachLog: {}, coachReplies: {}, coachState: {}, settings: { coach: { on: true } } }; return { d, r: createReplica(() => d, () => {}, () => clock) }; };
  const a = make(), b = make();
  const swap = () => { a.r.track(); b.r.track(); const x = a.r.since(0), y = b.r.since(0); b.r.apply(x); a.r.apply(y); };
  const id = 'missed|local/blocks/a|s';
  a.d.coachLog[id] = nudge(T, { id });
  b.d.coachLog[id] = nudge(T + 1, { id }); // both were leading for a moment: the same id, so still one
  swap();
  assert.equal(Object.keys(a.d.coachLog).length, 1);
  assert.deepEqual(a.d.coachLog, b.d.coachLog);
  clock += 3 * MIN;
  b.d.coachReplies[id] = { response: 'onit', at: clock }; // answered on B...
  b.r.track();
  clock += 1000;
  a.d.coachLog[id] = { ...a.d.coachLog[id], pushedAt: clock }; // ...as A sends the push, a moment later
  swap();
  assert.equal(a.d.coachReplies[id].response, 'onit');
  assert.ok(b.d.coachLog[id].pushedAt);
  const out = R.look(ctx({ now: clock + 6 * MIN, events: [], log: a.d.coachLog, replies: a.d.coachReplies }));
  assert.deepEqual([out.push, out.ring], [[], []]);
});

test('which card is up: not answered, not old, a session\'s own only during it, this PC\'s own only here', () => {
  const card = (e, o) => !!R.cardFor({ log: record(e), replies: {}, now: T + MIN, device: 'pc1', focus: null, silentNow: false, ...o });
  assert.ok(card(nudge(T)));
  assert.ok(card(nudge(T, { device: 'pc2' })), 'a missed block shows on every PC');
  assert.ok(!card(nudge(T, { device: 'pc2', trigger: 'idle' })));
  assert.ok(!card(nudge(T), { focus: { id: 'f' } }));
  assert.ok(card(nudge(T, { trigger: 'distracted', ref: 'f' }), { focus: { id: 'f' } }));
  assert.ok(!card(nudge(T), { now: T + 16 * MIN }));
  assert.ok(!card(nudge(T), { silentNow: true }));
  assert.ok(!card(nudge(T, { kind: 'credit' })), 'credit goes by itself');
});

test('the card: its buttons, a pause before a slip\'s, and nothing in a title can break out of it', () => {
  const page = C.cardPage({ kind: 'nudge', trigger: 'missed', title: 'x', line: '<img src=x onerror=alert(1)>\nTwo\nThree' }, { name: '<b>' });
  assert.match(page, />Start 10 min now</);
  assert.match(page, />Reschedule</);
  assert.doesNotMatch(page, /<img|<b>|Three/);
  const slip = C.cardPage({ kind: 'nudge', trigger: 'distracted', title: 'API refactor', line: 'x' });
  assert.match(slip, /Back to API refactor/);
  assert.match(slip, /Never mind/);
  assert.match(slip, new RegExp(`let left=${C.PAUSE_S};`));
  assert.match(slip, /id="b" hidden/);
  for (const trigger of ['missed', 'snoozed', 'snoozedLots', 'distracted', 'idle', 'week']) for (const [a] of C.buttonsFor({ trigger })) assert.ok(C.ACTIONS.includes(a), a);
});

test('it is wired in: the loop, the blocker, sync, settings and the critical mark', async () => {
  const main = read('src/main/main.js');
  assert.match(main, /coach\.start\(\{/);
  assert.match(main, /onBlocked: \(what\) => require\('\.\/coach'\)\.slipped\(what\),/);
  assert.match(read('src/main/sync.js'), /coachLog: MAP, coachReplies: MAP, coachState: MAP, criticalBlocks: MAP/);
  assert.match(read('src/main/sync.js'), /'settings\.coach': VALUE/);
  assert.match(read('src/main/store-defaults.js'), /coach: \{ on: false, name: 'Sarge', tone: 'clean', calls: true, speak: false \}/);
  assert.match(read('src/preload.js'), /setCritical: \(key, on\) => call\('critical:set', key, on\),/);
  const hub = require('../src/main/hub');
  store.data.criticalBlocks = {};
  assert.equal(hub.setCritical('a', true), true);
  assert.equal(hub.setCritical('a', false), false);
  assert.deepEqual(store.data.criticalBlocks, {});
  // The blocker says what it turned away.
  const { createBlocker } = require('../src/main/blocker');
  const seen = [];
  let t = 1e12;
  const b = createBlocker({ getLists: () => [{ id: 'l', name: 'Deep work', sites: [], pcApps: [{ exe: 'discord.exe', label: 'Discord' }], phoneApps: [], manual: { on: true } , on: true, until: null, duringFocus: true, schedule: [] }],
    focusUntil: () => t + HOUR, now: () => t, listen: false, platform: 'win32', onBlocked: (w) => seen.push(w), run: async (cmd) => (cmd === 'tasklist' ? '"Discord.exe","1"' : '') });
  await b.tick();
  t += 31000;
  await b.tick();
  assert.deepEqual(seen, ['Discord']);
});
