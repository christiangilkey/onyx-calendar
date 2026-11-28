// Wake-up and bedtime alarms (1.148.0): every day at the times set (Settings > General).
//
// The phone rings them itself, over the lock screen (AlarmActivity: they are handed over with
// the other alarms, as `daily: 'HH:MM'`, and Android's alarm clock is set for the next one, so
// they ring with Onyx closed). Turning one off opens the after-action review: the morning one
// last night's (with today's plan), the bedtime one tonight's.
//
// Here on the PC, at the same times, Onyx comes forward with that review open.

const DEFAULTS = { wake: { on: false, at: '06:00' }, sleep: { on: false, at: '23:00' } };
const KINDS = ['wake', 'sleep'];
const HOUR = 3600000;

function settingsOf(s) {
  const d = (s && s.dayAlarms) || {};
  const out = {};
  for (const k of KINDS) {
    const c = { ...DEFAULTS[k], ...d[k] };
    out[k] = { on: c.on === true, at: minutes(c.at) == null ? DEFAULTS[k].at : c.at, note: noteOf(c.note) };
  }
  return out;
}

/** The note shown on the alarm's screen (1.149.0): plain text, at most NOTE_MAX characters. */
const NOTE_MAX = 600;
const noteOf = (n) => (typeof n === 'string' ? n.replace(/\r\n?/g, '\n').trim().slice(0, NOTE_MAX) : '');

/** '06:00' -> 360; null when it is not a time. */
function minutes(at) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(at || ''));
  if (!m || +m[1] > 23 || +m[2] > 59) return null;
  return +m[1] * 60 + +m[2];
}

const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/**
 * The review an alarm opens: the morning one, yesterday's (it holds today's plan); the bedtime
 * one, today's, or yesterday's when bedtime is after midnight (before 5 am).
 */
function reviewDay(kind, when) {
  const d = new Date(when);
  if (kind === 'wake' || d.getHours() < 5) d.setDate(d.getDate() - 1);
  return ymd(d);
}

/** The alarms that went off after `from` and by `to` (ms): at most an hour back, so a PC woken late doesn't pop old ones. */
function due(cfg, from, to) {
  const out = [];
  for (const kind of KINDS) {
    const c = cfg[kind];
    const m = minutes(c && c.at);
    if (!c || !c.on || m == null) continue;
    for (const back of [1, 0]) {
      const d = new Date(to);
      d.setDate(d.getDate() - back);
      d.setHours(Math.floor(m / 60), m % 60, 0, 0);
      const t = d.getTime();
      if (t > from && t <= to && to - t < HOUR) out.push({ kind, at: t, day: reviewDay(kind, t) });
    }
  }
  return out.sort((a, b) => a.at - b.at);
}

/** Looks every 20 s; `onFire({ kind, at, day })` at each alarm. */
function start(store, onFire, every = 20000) {
  let last = Date.now();
  const tick = () => {
    const now = Date.now();
    for (const a of due(settingsOf(store.data.settings), last, now)) {
      try { onFire(a); } catch { /* the window is gone */ }
    }
    last = now;
  };
  const timer = setInterval(tick, every);
  if (timer.unref) timer.unref();
  return { tick, stop: () => clearInterval(timer) };
}

module.exports = { DEFAULTS, NOTE_MAX, settingsOf, noteOf, minutes, reviewDay, due, start };
