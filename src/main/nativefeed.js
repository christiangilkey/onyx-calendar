// What the phone's own screens show (1.149.0): the lock screen, Onyx Home, the alarm screen and the
// home-screen widgets. They fetch it from the PC themselves (LauncherData.fetch, WidgetData.fetch); with
// the PC out of reach, a phone that works on its own (Work without the PC: Google Drive) has it made
// here by its own engine instead, and the app hands it to them (remote.js feedNative), so they show
// today's blocks and reminders wherever the phone has internet, PC on or off.
//
// The same shapes as those fetches: `launcher` as LauncherData keeps it, `widget` as WidgetData does.
'use strict';

const brief = require('./brief');

const day = (d) => brief.localDate(d);

/** Never one part's failure for the whole: what can't be read is left out (the screens keep what they had). */
async function safe(fn) {
  try {
    return await fn();
  } catch {
    return null;
  }
}

/**
 * Today's and tomorrow's entries, the goals, the Hyperfocus session, last night's and today's reviews, the
 * proof of starts and the block lists (for the lock screen and Onyx Home); and for the widgets, the agenda
 * from `start` (YYYY-MM-DD, the top of the month grid) for `days` days, and the open tasks.
 */
async function feed(start, days, now = new Date()) {
  const remote = require('./api').remote;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  const after = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 2);
  const [events, goals, focus, aarY, aarT, proof, blocks] = await Promise.all([
    safe(() => remote.events(today.toISOString(), after.toISOString())),
    safe(() => remote.goals()),
    safe(() => remote['focus:active']()),
    safe(() => remote['aar:get'](day(yesterday))),
    safe(() => remote['aar:get'](day(today))),
    safe(() => remote['proof:get'](7)),
    safe(() => remote.blockLists()),
  ]);
  const launcher = { day: day(today), events: events?.events || [], goals: Array.isArray(goals) ? goals : [] };
  const aar = {};
  if (aarY) aar.yesterday = aarY;
  if (aarT) aar.today = aarT;
  launcher.aar = aar;
  if (proof) launcher.proof = proof;
  if (focus) launcher.focus = focus;
  if (blocks?.lists) launcher.blockLists = blocks;

  const from = /^\d{4}-\d{2}-\d{2}$/.test(String(start || '')) ? start : day(today);
  const [agenda, open] = await Promise.all([
    safe(() => brief.agenda({ start: from, days: Math.min(Math.max(Number(days) || 49, 1), 92) })),
    safe(() => brief.tasks()),
  ]);
  const widget = agenda || open ? { start: from, events: agenda?.events || [], tasks: open?.tasks || [] } : null;
  return { launcher: events ? launcher : null, widget };
}

module.exports = { feed };
