// The agenda and the open tasks as plain JSON: for agents (mcp.js: /api/agenda, /api/tasks, get_agenda,
// list_tasks) and for the phone's widgets, which read the same shapes from the PC or, with the PC out of
// reach, from the phone's own engine (nativefeed.js). Times are local, with their UTC offset.
'use strict';

const hub = require('./hub');

const pad = (n) => String(n).padStart(2, '0');
const localDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Local wall-clock time with its UTC offset, which is easier for an agent to read than "Z" time. */
function localStamp(value) {
  if (value.length === 10) return value;
  const d = new Date(value);
  const off = -d.getTimezoneOffset();
  return `${localDate(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}:00${off < 0 ? '-' : '+'}${pad(Math.floor(Math.abs(off) / 60))}:${pad(Math.abs(off) % 60)}`;
}

/** A date or time from a caller. A bare "YYYY-MM-DD" means local midnight, not UTC. */
function when(value, name) {
  const text = String(value).trim();
  const d = /^\d{4}-\d{2}-\d{2}$/.test(text) ? new Date(`${text}T00:00`) : new Date(text);
  if (Number.isNaN(+d)) throw new Error(`${name} is not a date or time: "${text}"`);
  return d;
}

function range(args) {
  const start = args.start ? when(args.start, 'start') : new Date(new Date().setHours(0, 0, 0, 0));
  let end;
  if (args.end) {
    end = when(args.end, 'end');
  } else {
    const days = Math.min(Math.max(Number(args.days) || 1, 1), 92);
    end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + days);
  }
  return [start.toISOString(), end.toISOString()];
}

const briefEvent = (e) => ({
  id: e.id, kind: e.kind, title: e.title, start: localStamp(e.start), end: localStamp(e.end), all_day: e.allDay,
  calendar: e.calendarName, color: e.color, ...(e.location ? { location: e.location } : {}), ...(e.notes ? { notes: e.notes } : {}), ...(e.memo ? { my_notes: e.memo } : {}),
  pi_call: e.piCall, read_only: !e.writable, tags: e.tags || [], ...(e.aware ? { keep_in_mind: true } : {}),
  ...(e.pomodoro ? { pomodoro: `${e.pomodoro.work} min work, ${e.pomodoro.rest} min rest` } : {}), ...(e.warning ? { warning: e.warning } : {}),
});

const briefTask = (t) => ({
  id: t.id, title: t.title, list: t.listName, due_date: t.date, time: t.time, tags: t.tags || [],
  ...(t.notes ? { notes: t.notes } : {}), ...(t.goal ? { goal: t.goal.title } : {}), ...(t.series ? { repeats: t.series.rule || (t.series.everyDays ? `every ${t.series.everyDays} days` : 'yes'), open_copies: t.series.count } : t.repeat ? { repeats: t.repeat } : {}),
  pi_call: t.call ? (t.call.past ? 'already due' : t.call.quiet ? 'skipped: quiet hours' : localStamp(t.call.at)) : null,
});

const hasTag = (tag) => (item) => !tag || (item.tags || []).some((t) => t.toLowerCase() === String(tag).replace(/^#/, '').toLowerCase());

async function agenda(args) {
  const [start, end] = range(args);
  const { events, errors } = await hub.getEvents(start, end, { includeHidden: !!args.include_hidden });
  return {
    from: localStamp(start), to: localStamp(end), events: events.filter(hasTag(args.tag)).map(briefEvent),
    ...(errors.length ? { problems: errors } : {}),
  };
}

async function tasks(args = {}) {
  const { tasks: all, errors } = await hub.getTasks();
  return { tasks: all.filter((t) => !t.mirror).filter(hasTag(args.tag)).map(briefTask), ...(errors.length ? { problems: errors } : {}) };
}

module.exports = { pad, localDate, localStamp, when, range, briefEvent, briefTask, hasTag, agenda, tasks };
