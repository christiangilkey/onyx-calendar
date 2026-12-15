// Ringing in the web app (1.163.0): what rings in an open browser tab, once, and how app.js uses it.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const R = require('../src/renderer/web-ring');

const NOW = new Date(2026, 11, 15, 10, 0, 0).getTime();
const iso = (ms) => new Date(ms).toISOString();
const entry = (alerts, extra = {}) => ({
  id: 'e1', title: 'Dentist', start: iso(NOW + 15 * 60000), piAlerts: alerts.map(([ms, kind]) => ({ at: iso(NOW + ms), kind })), ...extra,
});

test('an alarm, a call and a push due now ring; the call first', () => {
  const rings = R.due({ items: [entry([[-1000, 'push'], [-2000, 'alarm'], [-3000, 'call']])], now: NOW });
  assert.deepEqual(rings.map((r) => r.kind), ['call', 'alarm', 'push']);
  assert.equal(rings[0].title, 'Dentist');
  assert.equal(rings[0].key, `e1|${iso(NOW - 3000)}|call`);
});

test('not before its time, and not long after (a tab opened late)', () => {
  assert.equal(R.due({ items: [entry([[1000, 'alarm']])], now: NOW }).length, 0);
  assert.equal(R.due({ items: [entry([[-9 * 60000, 'alarm']])], now: NOW }).length, 1);
  assert.equal(R.due({ items: [entry([[-11 * 60000, 'alarm']])], now: NOW }).length, 0);
});

test('acknowledged, done or all-day entries do not ring', () => {
  for (const extra of [{ callAck: true }, { done: true }, { allDay: true }]) {
    assert.equal(R.due({ items: [entry([[-1000, 'call']], extra)], now: NOW }).length, 0, JSON.stringify(extra));
  }
});

test('rings once: a rung key is not rung again, and old keys are dropped', () => {
  const items = [entry([[-1000, 'alarm']])];
  const first = R.due({ items, now: NOW });
  const fired = R.mark({ old: NOW - 3 * 86400000, recent: NOW - 3600000 }, first, NOW);
  assert.equal(R.due({ items, fired, now: NOW + 4000 }).length, 0);
  assert.ok(!('old' in fired));
  assert.ok('recent' in fired);
});

test('wake-up and bedtime ring at their time each day, when on', () => {
  const days = { wake: { on: true, at: '09:58', note: 'Pray first' }, sleep: { on: false, at: '10:00' } };
  const rings = R.due({ days, now: NOW });
  assert.equal(rings.length, 1);
  assert.equal(rings[0].kind, 'wake');
  assert.equal(rings[0].key, 'day-wake|2026-12-15|wake');
  assert.deepEqual(R.words(rings[0], NOW), ['Wake up', 'Pray first']);
});

test('snooze brings the same ring back five minutes later', () => {
  const [r] = R.due({ items: [entry([[-1000, 'call']])], now: NOW });
  const s = R.snooze(r, NOW);
  assert.equal(s.at, NOW + 5 * 60000);
  assert.notEqual(s.key, r.key);
  assert.equal(R.dueSnoozed([s], NOW + 60000).ready.length, 0);
  assert.equal(R.dueSnoozed([s], NOW + 5 * 60000).ready.length, 1);
});

test('the screen says what it is and when', () => {
  const [r] = R.due({ items: [entry([[-1000, 'call']])], now: NOW });
  assert.deepEqual(R.words(r, NOW), ['Incoming reminder call', 'Starts in 15 minutes']);
});

test('app.js rings in the web app, and the old popup stands aside there', () => {
  const app = fs.readFileSync(path.join(__dirname, '../src/renderer/app.js'), 'utf8');
  assert.match(app, /function tickWebRing\(\)/);
  assert.match(app, /tickPopups\(\); tickWebRing\(\);/);
  assert.match(app, /if \(onyx\.isWeb\) continue; \/\/ the web app rings these itself/);
  assert.match(app, /onyx\.ackCall\?\.\(r\.id\)/);
  assert.match(app, /Alarms ring while this tab is open: tap to enable sound/);
  assert.match(app, /ring here only while this tab stays open/); // the limits, said once (WR_TOLD)
  assert.match(app, /userActivation\?\.hasBeenActive !== false/); // no buzz asked before a tap
  const html = fs.readFileSync(path.join(__dirname, '../src/renderer/index.html'), 'utf8');
  assert.ok(html.indexOf('web-ring.js') > 0 && html.indexOf('web-ring.js') < html.indexOf('src="app.js"'));
  assert.match(fs.readFileSync(path.join(__dirname, '../scripts/build-mobile.js'), 'utf8'), /'web-ring\.js'/);
  assert.match(fs.readFileSync(path.join(__dirname, '../src/renderer/styles.css'), 'utf8'), /\.wr-shade \{/);
});
