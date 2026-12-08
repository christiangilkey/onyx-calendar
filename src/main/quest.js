// The warrior's quest (1.158.0): the record of wins and of tasks put off. The rules (what a win rolls, the
// warrior and the dungeon) are in src/renderer/quest.js, shared with the phone and the window.
//
// store.data.questWins: win id -> { id, at, kind, title, tier, luck, xp, gold, item?, boss?, clock?, golden?,
//   minutes?, chain?, why }. Synced: a PC and a phone each add theirs, and the same task ticked on both wins once.
// store.data.questMoves: task id -> how many times it was put off to a later day. Synced.
// store.data.questActs (1.160.0): act id -> { id, at, act: 'buy' | 'equip' | 'go', item?, place? }: what the player
//   chose in the city. Synced, and replayed with the wins, so every device tells the same story.

const store = require('./store');
const Q = require('../renderer/quest');

const MAX = 20000;

const wins = () => (store.data.questWins ??= {});
const moves = () => (store.data.questMoves ??= {});
const acts = () => (store.data.questActs ??= {});

/** Everything the window shows. */
const get = (now = Date.now()) => Q.summary(wins(), moves(), now, acts());

/** One win: rolled, kept, and handed back with what the warrior looks like after it. */
function win(req = {}, now = Date.now()) {
  const res = Q.decide(wins(), moves(), req, now);
  if (res.error) throw new Error(res.error);
  if (res.dup) return { win: res.win, dup: true, quest: get(now) };
  wins()[res.id] = res;
  const ids = Object.keys(wins());
  if (ids.length > MAX) {
    for (const old of Object.values(wins()).sort((a, b) => a.at - b.at).slice(0, ids.length - MAX)) delete wins()[old.id];
  }
  if (req.kind === 'task' && req.ref) delete moves()[req.ref]; // a boss beaten is a boss no longer
  store.save();
  return { win: res, quest: get(now) };
}

/** A task put off to a later day (or off the calendar): three times makes it a boss task. */
function moved(id) {
  const key = String(id || '').slice(0, 200);
  if (!key) return 0;
  moves()[key] = Math.min(99, (moves()[key] || 0) + 1);
  store.save();
  return moves()[key];
}

/** Something the player chose in the city: a buy, a weapon to carry, a place to work. */
function act(req = {}, now = Date.now()) {
  const res = Q.act(wins(), acts(), req, now);
  if (res.error) throw new Error(res.error);
  acts()[res.id] = res;
  store.save();
  return { act: res, quest: get(now) };
}

module.exports = { get, win, moved, act };
