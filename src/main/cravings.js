// The craving breaker's log (1.153.0, craving.js in the window): each craving, ridden out or given in to,
// with what set it off and the if-then plan made after it. Kept to say how many were beaten and how long
// since the last slip, and to show the last plan the next time one hits.
//
// store.data.cravings: id -> { id, at, outcome: 'passed' | 'slip', triggers: [], plan, secs }. Synced.

const store = require('./store');

const MAX = 3000;          // entries kept
const MAX_PLAN = 300;
const OUTCOMES = new Set(['passed', 'slip']);
const DAY = 86400000;

const all = () => (store.data.cravings ??= {});
const newId = () => `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

/** Logs one; its answer is the numbers after it (stats). */
function log(entry = {}, now = Date.now()) {
  const outcome = OUTCOMES.has(entry.outcome) ? entry.outcome : null;
  if (!outcome) throw new Error('Did it pass, or did you give in?');
  const id = typeof entry.id === 'string' && /^[\w-]{4,40}$/.test(entry.id) ? entry.id : newId();
  const triggers = (Array.isArray(entry.triggers) ? entry.triggers : []).map((t) => String(t).slice(0, 40)).filter(Boolean).slice(0, 10);
  const plan = String(entry.plan || '').replace(/\s+/g, ' ').trim().slice(0, MAX_PLAN);
  const secs = Math.max(0, Math.min(6 * 3600, Math.round(Number(entry.secs) || 0)));
  const at = Number.isFinite(entry.at) && entry.at <= now && entry.at > now - 7 * DAY ? entry.at : now;
  all()[id] = { id, at, outcome, triggers, plan, secs };
  const ids = Object.keys(all());
  if (ids.length > MAX) {
    for (const old of Object.values(all()).sort((a, b) => a.at - b.at).slice(0, ids.length - MAX)) delete all()[old.id];
  }
  store.save();
  return stats(now);
}

/**
 * The numbers: cravings beaten (all time, and the last 7 days), slips, whole days since the last slip (or
 * since the first one logged), the last if-then plan, and what sets them off most.
 */
function stats(now = Date.now()) {
  const list = Object.values(all()).filter((c) => c && OUTCOMES.has(c.outcome)).sort((a, b) => a.at - b.at);
  const beaten = list.filter((c) => c.outcome === 'passed');
  const slips = list.filter((c) => c.outcome === 'slip');
  const lastSlip = slips.length ? slips[slips.length - 1].at : null;
  const from = lastSlip ?? (list[0]?.at ?? null);
  const counts = {};
  for (const c of list) for (const t of c.triggers || []) counts[t] = (counts[t] || 0) + 1;
  return {
    beaten: beaten.length,
    week: beaten.filter((c) => c.at > now - 7 * DAY).length,
    slips: slips.length,
    lastSlip,
    days: from == null ? 0 : Math.max(0, Math.floor((now - from) / DAY)),
    plan: [...list].reverse().find((c) => c.plan)?.plan || '',
    triggers: Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([t, n]) => ({ t, n })),
  };
}

module.exports = { log, stats };
