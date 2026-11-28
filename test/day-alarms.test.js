// 1.148.0: wake-up and bedtime alarms, every day, over the lock screen; each opens the review.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const D = require('../src/main/dayalarms');

const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const at = (y, mo, d, h, m = 0) => new Date(y, mo, d, h, m).getTime();

test('off unless switched on; a bad time falls back to 6:00 and 23:00', () => {
  assert.deepEqual(D.settingsOf({}), { wake: { on: false, at: '06:00', note: '' }, sleep: { on: false, at: '23:00', note: '' } });
  assert.deepEqual(D.settingsOf({ dayAlarms: { wake: { on: true, at: '25:00' }, sleep: { on: true, at: '22:30' } } }),
    { wake: { on: true, at: '06:00', note: '' }, sleep: { on: true, at: '22:30', note: '' } });
  assert.equal(D.minutes('6:05'), 365);
  assert.equal(D.minutes('nope'), null);
});

test('the morning opens last night\'s review; bedtime tonight\'s, or yesterday\'s after midnight', () => {
  assert.equal(D.reviewDay('wake', at(2026, 10, 29, 6)), '2026-11-28');
  assert.equal(D.reviewDay('sleep', at(2026, 10, 28, 23)), '2026-11-28');
  assert.equal(D.reviewDay('sleep', at(2026, 10, 29, 0, 30)), '2026-11-28');
});

test('each goes off once as its time passes, and not when the PC wakes hours later', () => {
  const cfg = D.settingsOf({ dayAlarms: { wake: { on: true }, sleep: { on: true } } });
  assert.deepEqual(D.due(cfg, at(2026, 10, 29, 5, 59), at(2026, 10, 29, 6, 0)).map((a) => [a.kind, a.day]), [['wake', '2026-11-28']]);
  assert.equal(D.due(cfg, at(2026, 10, 29, 6, 0), at(2026, 10, 29, 6, 1)).length, 0, 'not twice');
  assert.deepEqual(D.due(cfg, at(2026, 10, 28, 22, 59), at(2026, 10, 28, 23, 0, 20)).map((a) => [a.kind, a.day]), [['sleep', '2026-11-28']]);
  assert.equal(D.due(cfg, at(2026, 10, 29, 5), at(2026, 10, 29, 9)).length, 0, 'asleep through it: no old pop-up');
  assert.equal(D.due(D.settingsOf({}), at(2026, 10, 29, 5, 59), at(2026, 10, 29, 6, 0)).length, 0, 'off');
});

test('the PC comes forward with the review; the phone rings them daily, over the lock screen', () => {
  assert.match(read('src/main/main.js'), /require\('\.\/dayalarms'\)\.start\(store, \(a\) => \{ showWindow\(\); win\?\.webContents\.send\('day-alarm', a\); \}\)/);
  assert.match(read('src/preload.js'), /onDayAlarm: \(fn\) => ipcRenderer\.on\('day-alarm'/);
  const app = read('src/renderer/app.js');
  assert.match(app, /onyx\.onDayAlarm\?\.\(\(a\) => \{ if \(a\?\.day\) openAar\(a\.day\); \}\)/);
  assert.match(app, /id: `day-\$\{k\}`, title, kind: k, daily: days\[k\]\.at/);
  assert.match(app, /dayAlarmsField\(s\),/);
  assert.match(read('src/main/store-defaults.js'), /dayAlarms: \{ wake: \{ on: (false|true), at: '06:00' \}, sleep: \{ on: (false|true), at: '23:00' \} \}/);
  const J = 'mobile/android/app/src/main/java/com/onyxcalendar/app/';
  const act = read(`${J}AlarmActivity.java`);
  assert.match(act, /long when = daily \? nextDaily\(a\.optString\("daily"\), t \+ 5_000\) : a\.optLong\("at", 0\);/);
  assert.match(act, /\|\| isDay\(what\.getStringExtra\(EXTRA_KIND\)\) \|\| "alarm"\.equals\(what\.getStringExtra\(EXTRA_WHY\)\);/, 'alarms proper always fill the lock screen');
  assert.match(act, /onyx:\/\/open\?view=aar&date=/);
  assert.match(read(`${J}AlarmService.java`), /return AlarmActivity\.covers\(this, what\);/);
  assert.match(read(`${J}Alerts.java`), /!id\.startsWith\("day-"\)/);
  assert.match(read(`${J}LockPanelActivity.java`), /am\.getNextAlarmClock\(\)/);
});
