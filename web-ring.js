// Ringing in the web app (1.163.0): while Onyx is open in a browser tab, the reminders the phone or the PC
// would give ring in that tab: an entry's alarm, call and push times (its reminder ladder, piAlerts) and the
// wake-up and bedtime alarms. For a place with wifi and no cell service: the tab needs no PC (it reads the
// synced data) and no phone signal.
//
// Nothing is sent from here: the tab only rings. "I'm on it" acknowledges like "Leaving now" (it syncs, so
// the PC makes no more calls about it). Each ring goes off once per tab (keys kept in localStorage), and not
// when the tab opens long after its time.
//
// No DOM in here: app.js (tickWebRing) draws the ringing screen; the tests use this alike.
(function () {
  const LATE_MS = 10 * 60000; // opened (or woken) later than this after its time: no old ring
  const KEEP_MS = 2 * 86400000; // rung keys kept this long
  const SNOOZE_MIN = 5;

  const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  /** Today's HH:MM, in ms. */
  function todayAt(hhmm, now) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || ''));
    if (!m) return null;
    const d = new Date(now);
    d.setHours(+m[1], +m[2], 0, 0);
    return d.getTime();
  }

  /**
   * What rings now: [{ key, id, title, kind: 'alarm'|'call'|'push'|'wake'|'sleep', at, start, critical?, note? }].
   * items: the entries coming up (with piAlerts); days: { wake: { on, at, note }, sleep: {...} };
   * fired: { key: ms } already rung here.
   */
  function due({ items = [], days = null, fired = {}, now = Date.now(), lateMs = LATE_MS } = {}) {
    const out = [];
    const take = (r) => {
      if (fired[r.key] || now < r.at || now - r.at >= lateMs) return;
      out.push(r);
    };
    for (const e of items) {
      if (!e || e.allDay || e.done || e.callAck) continue;
      for (const a of e.piAlerts || []) {
        if (!['alarm', 'call', 'push'].includes(a.kind)) continue;
        const at = Date.parse(a.at);
        if (Number.isNaN(at)) continue;
        take({
          key: `${e.id}|${a.at}|${a.kind}`, id: e.id, title: e.title || 'Reminder', kind: a.kind, at,
          start: e.start ? Date.parse(e.start) : at, ...(a.critical ? { critical: a.critical } : {}),
        });
      }
    }
    for (const k of ['wake', 'sleep']) {
      const d = days?.[k];
      if (!d?.on) continue;
      const at = todayAt(d.at, now);
      if (at == null) continue;
      take({ key: `day-${k}|${ymd(new Date(now))}|${k}`, id: `day-${k}`, title: k === 'wake' ? 'Wake up' : 'Bedtime', kind: k, at, start: at, ...(d.note ? { note: d.note } : {}) });
    }
    // A call before an alarm before a push, then by time: the loudest one shows first.
    const rank = { call: 0, alarm: 1, wake: 1, sleep: 1, push: 2 };
    return out.sort((a, b) => rank[a.kind] - rank[b.kind] || a.at - b.at);
  }

  /** Marks rings as rung, and drops keys older than two days. Returns a new map. */
  function mark(fired, rings, now = Date.now()) {
    const next = {};
    for (const [k, t] of Object.entries(fired || {})) if (now - t < KEEP_MS) next[k] = t;
    for (const r of rings) next[r.key] = now;
    return next;
  }

  /** The same ring, again in a few minutes. */
  function snooze(ring, now = Date.now(), min = SNOOZE_MIN) {
    const at = now + min * 60000;
    return { ...ring, key: `${ring.key}|snooze|${at}`, at, snoozed: true };
  }

  /** Snoozed rings whose time has come, and those still waiting. */
  function dueSnoozed(list, now = Date.now()) {
    const ready = [], wait = [];
    for (const r of list || []) (now >= r.at ? ready : wait).push(r);
    return { ready, wait };
  }

  /** Words for the screen: [heading, line]. */
  function words(r, now = Date.now()) {
    const left = Math.round((r.start - now) / 60000);
    const when = !r.start || r.kind === 'wake' || r.kind === 'sleep' ? '' : left > 1 ? `Starts in ${left} minutes` : left >= -1 ? 'Starting now' : `Started ${-left} minutes ago`;
    switch (r.kind) {
      case 'call': return [r.critical > 1 ? `Reminder call (${r.critical} of 3)` : 'Incoming reminder call', when];
      case 'push': return ['Heads up', when];
      case 'wake': return ['Wake up', r.note || 'Good morning.'];
      case 'sleep': return ['Bedtime', r.note || 'Time to wind down.'];
      default: return ['Alarm', when];
    }
  }

  const api = { LATE_MS, SNOOZE_MIN, due, mark, snooze, dueSnoozed, words, todayAt };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else globalThis.OnyxWebRing = api;
})();
