// The coach (1.164.0): when it speaks, how far it goes, and when it stays quiet. Pure logic: no clock, no network,
// no Electron, so it can be tested on its own (test/coach.test.js). coach.js does what it decides.
//
// What it goes by (research, December 2026): nudges work but wear out, so few of them, at natural breaks, and fewer
// still when they are ignored. What was not done is named, never the person. A phone is rung only for a block marked
// critical, once a day at most.
//
// Everything is read back from two records, so a restart or a second desktop changes nothing:
//   log      id -> { id, at, kind: 'nudge' | 'credit' | 'week', trigger, ref, title, critical?, device, line, tpl,
//                    pushedAt?, ringAt?, ring?, ignoredAt? }     written by the PC that made it (then the leading one)
//   replies  id -> { response, at, backAt? }                     written by the PC you answered on
// They are apart so that a reply on one PC and a step up the ladder on another never overwrite each other. An id
// says what it is about (missed|<block>|<start>), so two desktops can't make the same nudge twice.
'use strict';

const MIN = 60000, HOUR = 60 * MIN, DAY = 24 * HOUR;
const MISSED_FROM = 2 * MIN, MISSED_TO = 5 * MIN;   // after a block ends
const PUSH_AFTER = 3 * MIN, RING_AFTER = 5 * MIN;   // the ladder: the card ignored, then the push ignored
const LADDER_MAX = 20 * MIN;                        // a ladder older than this is over (the PC was off or asleep)
const IDLE_MIN = 10, IDLE_LATE_MIN = 13;            // minutes with no mouse or keyboard, inside a block
const IDLE_IGNORED = 14 * MIN;                      // an idle card is for when you come back: it waits longer
const SAME_AGAIN = 20 * MIN;                        // the same trigger about the same thing
const FOCUS_SETTLE = 90000;                         // a blocked app that was open as the session began is no slip
const CREDIT_A_DAY = 3, RINGS_A_DAY = 1;
const IGNORED_IN_A_ROW = 3;
const SNOOZED = 3, SNOOZED_LOTS = 5;
const CARD_MS = 15 * MIN, CREDIT_CARD_MS = 25000;
const KEEP_MS = 60 * DAY;
const ROUGH_DAY_MS = DAY;
const HARD_MINUTES = 25;                            // a focus session this long, rated 4 or 5, is a hard one
// An hour's and a day's most. The weekly check-in moves between them; the first is the ceiling.
const LEVELS = [{ hour: 3, day: 10 }, { hour: 2, day: 6 }, { hour: 1, day: 3 }];
const DEFAULTS = { on: false, name: 'Sarge', tone: 'clean', calls: true, speak: false };

const pad = (n) => String(n).padStart(2, '0');
const ymd = (t) => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const ms = (v) => (typeof v === 'number' ? v : Date.parse(v));

function settingsOf(s) {
  const c = { ...DEFAULTS, ...(s && s.coach) };
  return {
    on: c.on === true, tone: c.tone === 'rough' ? 'rough' : 'clean', calls: c.calls !== false, speak: c.speak === true,
    name: String(c.name || '').replace(/\s+/g, ' ').trim().slice(0, 24) || DEFAULTS.name,
  };
}

// ---------------------------------------------------------------- what is on the calendar

const MEETING = /\b(meeting|call with|zoom|teams|1:1|one-on-one|stand-?up|interview|appointment|dentist|doctor|lunch|dinner|breakfast|sleep|commute|flight|birthday|party)\b/i;
/** Something with other people in it, or a meal: not work left undone, and no time to speak aloud. */
const isMeeting = (e) => MEETING.test(e.title || '') || /\b(meet\.google\.com|zoom\.us|teams\.microsoft\.com)\b/i.test(`${e.location || ''} ${e.notes || ''}`);

/**
 * A block you planned to work in: a task with a time, or an entry made in Onyx, in the calendar your blocks go to,
 * or with its own checklist. Not somebody else's meeting, which nobody ticks off. One marked critical always is.
 */
function isBlock(e, { defaultCalendar = '' } = {}) {
  if (!e || e.allDay || e.aware || e.mirror || !e.start || !e.end) return false;
  if (e.critical) return true;
  if (e.kind === 'task') return true;
  if (e.kind !== 'event' || !e.writable || isMeeting(e)) return false;
  return !!e.madeHere || /^local\//.test(e.calendarId || '') || (!!defaultCalendar && e.calendarId === defaultCalendar) || !!e.taskList?.length;
}

const isDone = (e) => !!e.done || (!!e.taskList?.length && e.taskList.every((t) => t.done));

const OFF = /^\s*off\s*$|\b(day|days|time|week) off\b|\boff (work|sick|today)\b|\b(vacation|holiday|holidays|sick|sick day|sick leave|on leave|annual leave|pto|ooo|out of office)\b/i;
/** An all-day "off" entry on that day: sick, away or on holiday. */
const isAway = (events, now) => (events || []).some((e) => e.allDay && e.kind === 'event' && OFF.test(e.title || '')
  && new Date(`${String(e.start).slice(0, 10)}T00:00`).getTime() <= now && now < new Date(`${String(e.end).slice(0, 10)}T00:00`).getTime());

/** Whether a session was on this block and took up at least half of it (or half an hour): it was not missed. */
function workedOn(e, sessions) {
  const s = ms(e.start), f = ms(e.end);
  let sum = 0;
  for (const x of sessions || []) {
    if (x.entry?.id !== e.id) continue;
    sum += Math.max(0, Math.min(f, ms(x.endedAt)) - Math.max(s, ms(x.startedAt)));
  }
  return sum > 0 && sum >= Math.min(30 * MIN, (f - s) / 2);
}

// ---------------------------------------------------------------- the record

const list = (log) => Object.values(log || {}).filter((e) => e && Number.isFinite(e.at)).sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : 1));
const nudgesOn = (log, now) => list(log).filter((e) => e.kind === 'nudge' && ymd(e.at) === ymd(now));
const answered = (e, replies) => !!replies?.[e.id]?.response;

/** Three nudges in a row ignored today: half as many for the rest of the day. */
function backedOff(log, now) {
  let run = 0;
  for (const e of nudgesOn(log, now)) {
    run = e.ignoredAt ? run + 1 : 0;
    if (run >= IGNORED_IN_A_ROW) return true;
  }
  return false;
}

/** The most for now: a half rate is the same number over twice the hours, and half as many a day. */
function caps(log, state, now) {
  const base = LEVELS[Math.min(LEVELS.length - 1, Math.max(0, Math.round(Number(state?.level) || 0)))];
  const half = backedOff(log, now);
  return { count: base.hour, window: half ? 2 * HOUR : HOUR, day: half ? Math.max(1, Math.floor(base.day / 2)) : base.day, half };
}

/** Whether one more nudge fits: the hour, the day, and the same thing not twice in 20 minutes. */
function fits(log, state, now, { trigger, ref } = {}) {
  const c = caps(log, state, now);
  const nudges = list(log).filter((e) => e.kind === 'nudge');
  if (nudges.filter((e) => now - e.at < c.window).length >= c.count) return false;
  if (nudgesOn(log, now).length >= c.day) return false;
  return !nudges.some((e) => e.trigger === trigger && e.ref === ref && now - e.at < SAME_AGAIN);
}
const creditFits = (log, now) => list(log).filter((e) => e.kind === 'credit' && ymd(e.at) === ymd(now)).length < CREDIT_A_DAY;
const rungToday = (log, now) => list(log).filter((e) => e.ringAt && ymd(e.ringAt) === ymd(now)).length;

/** Why the coach is silent now, or null: 'off', 'snoozed', 'quiet' (quiet hours), 'away'. */
function silent(ctx) {
  if (!ctx.settings.on) return 'off';
  if ((ctx.state?.snoozeUntil || 0) > ctx.now) return 'snoozed';
  if (ctx.quiet) return 'quiet';
  if (isAway(ctx.events, ctx.now)) return 'away';
  return null;
}
const roughDay = (state, now) => (state?.roughUntil || 0) > now;

/** The step a nudge is on, for the ladder and the log: 'card', 'push' or 'ring'. */
const stepOf = (e) => (e.ringAt ? 'ring' : e.pushedAt ? 'push' : 'card');
const climbs = (e) => e.kind === 'nudge' && (e.trigger === 'missed' || e.trigger === 'snoozed' || e.trigger === 'snoozedLots');

// ---------------------------------------------------------------- the look, every few seconds

/**
 * What to do now. ctx:
 *   now, settings (settingsOf), state { snoozeUntil, roughUntil, level, since, askedAt }, log, replies, device, leads
 *   quiet (in quiet hours), events (yesterday evening to tomorrow), defaultCalendar
 *   moves / movesBefore (task id -> times put off, now and at the last look), tasks (task id -> { title, done })
 *   focus (the session on this PC, or null), sessions (this PC's finished ones), wins (quest wins)
 *   idle (seconds), locked, slip ({ what, at } a blocked app or site just now, or null)
 *   canPush, ring: 'alarm' | 'ntfy' | 'twilio' | null (how this PC could ring the phone)
 * Returns { make: a new nudge or null, credit, week, push: [ids], ring: [ids], ignored: [ids], replies: { id: reply } }
 */
function look(ctx) {
  const { now, settings, state = {}, log = {}, replies = {}, focus } = ctx;
  const out = { make: null, credit: null, week: null, push: [], ring: [], ignored: [], replies: {} };
  const why = silent(ctx);
  const rough = roughDay(state, now);
  const recent = list(log).filter((e) => e.kind === 'nudge' && now - e.at < 3 * HOUR && now >= e.at);

  // Back on it: the thing ticked off, or a focus session begun. Heard on every PC (a session is only known on its own).
  for (const e of recent) {
    const r = replies[e.id];
    if (r?.backAt) continue;
    const src = (ctx.events || []).find((x) => x.id === e.ref && (!e.start || x.start === e.start));
    const done = e.trigger !== 'distracted' && ((src && isDone(src)) || ctx.tasks?.[e.ref]?.done);
    const started = focus && focus.startedAt > e.at ? focus.startedAt : null;
    if (done || started) out.replies[e.id] = { response: r?.response || (done ? 'done' : 'back'), at: r?.at || now, backAt: started || now };
    // Moved to another time, or taken off the calendar: dealt with.
    else if (!r && e.trigger === 'missed' && ctx.events?.length && !src) out.replies[e.id] = { response: 'moved', at: now };
    // A session already running here as it came: it was never shown, so it was not ignored either.
    else if (!r && focus && focus.startedAt <= e.at && climbs(e)) out.replies[e.id] = { response: 'held', at: now };
  }
  const open = (e) => !answered(e, replies) && !out.replies[e.id];

  // The ladder, by the leading desktop alone: the card ignored, a push; the push ignored, the phone, for a critical one.
  if (ctx.leads) {
    for (const e of recent) {
      if (!open(e) || e.ignoredAt) continue;
      const stop = why || rough || focus || now - e.at > LADDER_MAX;
      if (!climbs(e) || stop) {
        if (now - e.at >= (e.trigger === 'idle' ? IDLE_IGNORED : PUSH_AFTER)) out.ignored.push(e.id);
        continue;
      }
      const wantsRing = !!e.critical && settings.calls && !!ctx.ring;
      if (!e.pushedAt && !e.ringAt && now - e.at >= PUSH_AFTER && ctx.canPush) { out.push.push(e.id); continue; }
      // With no push set up, the call waits as long as it would have.
      const ringDue = (e.pushedAt || e.at + PUSH_AFTER) + RING_AFTER;
      if (now < ringDue) continue;
      if (wantsRing && !e.ringAt && rungToday(log, now) + out.ring.length < RINGS_A_DAY) { out.ring.push(e.id); continue; }
      if (!e.ringAt || now >= e.ringAt + RING_AFTER) out.ignored.push(e.id);
    }
  }

  if (why) return out;
  const make = (m) => ({ at: now, device: ctx.device, ...m });
  const fresh = (id) => !log[id];

  // A slip during a focus session: the one thing said while it runs, once a session.
  if (focus) {
    const id = `distracted|${focus.id}`;
    if (!rough && ctx.slip && ctx.slip.at - focus.startedAt >= FOCUS_SETTLE && fresh(id) && fits(log, state, now, { trigger: 'distracted', ref: focus.id })) {
      out.make = make({ id, kind: 'nudge', trigger: 'distracted', ref: focus.id, title: focus.goal, what: ctx.slip.what, minutes: Math.max(1, Math.round((now - focus.startedAt) / MIN)) });
    }
    return out;
  }

  // Credit: a boss task beaten (said by the leading desktop), a hard session or the day's first block on time (by its own PC).
  if (creditFits(log, now)) out.credit = credit(ctx, make, fresh);
  if (rough) return out;

  const blocks = (ctx.events || []).filter((e) => isBlock(e, ctx));
  const found = [];
  if (ctx.leads) {
    for (const e of blocks) {
      const since = now - ms(e.end);
      if (since < MISSED_FROM || since > MISSED_TO || isDone(e) || workedOn(e, ctx.sessions)) continue;
      found.push(make({ id: `missed|${e.id}|${e.start}`, kind: 'nudge', trigger: 'missed', ref: e.id, title: e.title || 'your block', start: e.start, end: e.end, critical: !!e.critical }));
    }
    found.sort((a, b) => b.critical - a.critical || ms(b.end) - ms(a.end));
    // Put off again: only a count that has just grown, so turning the coach on doesn't bring up every old one.
    if (ctx.movesBefore) {
      for (const [task, n] of Object.entries(ctx.moves || {})) {
        const was = ctx.movesBefore[task] || 0;
        const at = was < SNOOZED_LOTS && n >= SNOOZED_LOTS ? SNOOZED_LOTS : was < SNOOZED && n >= SNOOZED && n < SNOOZED_LOTS ? SNOOZED : 0;
        const t = ctx.tasks?.[task];
        if (!at || !t || t.done) continue;
        found.push(make({ id: `snoozed|${task}|${at}|${ymd(now)}`, kind: 'nudge', trigger: at === SNOOZED ? 'snoozed' : 'snoozedLots', ref: task, title: t.title, times: n, critical: !!t.critical }));
      }
    }
  }
  // Nothing touched for ten minutes in a block, by someone who was here in it. A locked PC is a break taken on purpose.
  const quietMin = (ctx.idle || 0) / 60;
  if (!ctx.locked && quietMin >= IDLE_MIN && quietMin < IDLE_LATE_MIN) {
    const e = blocks.find((x) => ms(x.start) <= now - ctx.idle * 1000 && now < ms(x.end) - 2 * MIN && !isDone(x));
    if (e) found.push(make({ id: `idle|${e.id}|${e.start}`, kind: 'nudge', trigger: 'idle', ref: e.id, title: e.title || 'your block', start: e.start, end: e.end, minutes: Math.round(quietMin) }));
  }
  out.make = found.find((m) => fresh(m.id) && fits(log, state, now, m)) || null;

  // Once a week: too much, about right, too soft?
  const last = Math.max(state.askedAt || 0, state.since || now);
  const hour = new Date(now).getHours();
  if (ctx.leads && !out.make && !out.credit && now - last >= 7 * DAY && hour >= 9 && hour < 21 && !ctx.locked && (ctx.idle || 0) < 60 && fresh(`week|${ymd(now)}`)) {
    out.week = make({ id: `week|${ymd(now)}`, kind: 'week', trigger: 'week', ref: 'week', title: '' });
  }
  return out;
}

/** The day's first planned block, if this session was on it and began on time (5 minutes before to 10 after). */
function firstOnTime(session, events, opts) {
  const day = ymd(ms(session.startedAt));
  const first = (events || []).filter((e) => isBlock(e, opts) && ymd(ms(e.start)) === day).sort((a, b) => ms(a.start) - ms(b.start))[0];
  if (!first || first.id !== session.entry?.id) return false;
  const late = ms(session.startedAt) - ms(first.start);
  return late >= -5 * MIN && late <= 10 * MIN;
}

function credit(ctx, make, fresh) {
  const { now } = ctx;
  if (ctx.leads) {
    for (const w of Object.values(ctx.wins || {})) {
      if (!w?.boss || now - w.at > 2 * HOUR || now < w.at) continue;
      const id = `credit|${w.id}`;
      if (fresh(id)) return make({ id, kind: 'credit', trigger: 'boss', ref: w.id, title: w.title, tier: w.tier, ...(w.item ? { loot: w.item.name } : {}) });
    }
  }
  for (const s of ctx.sessions || []) {
    const end = ms(s.endedAt), minutes = Math.round((end - ms(s.startedAt)) / MIN);
    if (now - end > 15 * MIN || now < end - MIN) continue;
    const id = `credit|session|${s.id}`;
    if (!fresh(id)) continue;
    const about = { id, kind: 'credit', ref: s.entry?.id || s.id, title: s.goal || s.entry?.title || 'the block', minutes };
    if (s.rating >= 4 && minutes >= HARD_MINUTES) return make({ ...about, trigger: 'session', rating: s.rating });
    if (minutes >= 5 && firstOnTime(s, ctx.events, ctx)) return make({ ...about, trigger: 'first' });
  }
  return null;
}

/** The card to have up on this PC now: the newest one not answered and not too old. A focus session holds all but its own. */
function cardFor({ log, replies, now, device, focus, silentNow }) {
  if (silentNow) return null;
  return list(log).reverse().find((e) => {
    if (now < e.at || now - e.at > (e.kind === 'credit' ? CREDIT_CARD_MS : CARD_MS) || answered(e, replies)) return false;
    const mine = e.trigger === 'idle' || e.trigger === 'distracted' || e.trigger === 'session' || e.trigger === 'first';
    if (mine && e.device !== device) return false;
    return focus ? e.trigger === 'distracted' && e.ref === focus.id : e.trigger !== 'distracted';
  }) || null;
}

/** The weekly answer: too much is one step fewer, too soft one step more, never past the first level. */
function levelAfter(level, answer) {
  const l = Math.min(LEVELS.length - 1, Math.max(0, Math.round(Number(level) || 0)));
  if (answer === 'much') return Math.min(LEVELS.length - 1, l + 1);
  if (answer === 'soft') return Math.max(0, l - 1);
  return l;
}

/** Ids older than two months: let go. */
const old = (log, now) => list(log).filter((e) => now - e.at > KEEP_MS).map((e) => e.id);

// ---------------------------------------------------------------- is it working?

const middle = (xs) => { if (!xs.length) return null; const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

/** This week and the one before: how many, how many answered, and the usual minutes until back on the task. */
function working(log, replies, now) {
  const week = (from, to) => {
    const es = list(log).filter((e) => e.kind === 'nudge' && e.at >= from && e.at < to && replies?.[e.id]?.response !== 'held');
    const back = es.map((e) => (replies?.[e.id]?.backAt ? (replies[e.id].backAt - e.at) / MIN : null)).filter((x) => x != null && x >= 0);
    return {
      nudges: es.length, answered: es.filter((e) => answered(e, replies) && !e.ignoredAt).length, ignored: es.filter((e) => e.ignoredAt).length,
      back: back.length, minutes: back.length ? Math.round(middle(back)) : null, rings: es.filter((e) => e.ringAt).length,
    };
  };
  return { week: week(now - 7 * DAY, now + 1), before: week(now - 14 * DAY, now - 7 * DAY) };
}

module.exports = {
  DEFAULTS, LEVELS, PUSH_AFTER, RING_AFTER, ROUGH_DAY_MS, CREDIT_CARD_MS, CARD_MS, MIN, HOUR, DAY,
  settingsOf, isMeeting, isBlock, isDone, isAway, workedOn, backedOff, caps, fits, creditFits, rungToday, silent, roughDay, stepOf, climbs,
  look, cardFor, levelAfter, old, working, ymd,
};
