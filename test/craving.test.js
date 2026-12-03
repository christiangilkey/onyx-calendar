// 1.153.0: the craving breaker. One button (the top bar, the lock screen), no choosing: a timer and a breath,
// the craving seen for what it is, things to do now, then "It passed" or "I gave in", kept and counted.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const store = require('../src/main/store');
const cravings = require('../src/main/cravings');

store.save = () => {};
const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const DAY = 86400000;

test('each craving is kept: beaten ones counted, days since the last slip, the last plan, what sets them off', () => {
  store.data.cravings = {};
  const now = Date.UTC(2026, 11, 10, 12);
  assert.deepEqual(cravings.stats(now), { beaten: 0, week: 0, slips: 0, lastSlip: null, days: 0, plan: '', triggers: [] });
  cravings.log({ outcome: 'passed', triggers: ['Bored'], at: now - 6 * DAY }, now);
  cravings.log({ outcome: 'slip', triggers: ['Stressed', 'Bored'], plan: 'If I am stressed, then I walk.', at: now - 4 * DAY }, now);
  cravings.log({ outcome: 'passed', triggers: ['Bored'], secs: 420, at: now - DAY }, now);
  const s = cravings.log({ outcome: 'passed' }, now);
  assert.equal(s.beaten, 3);
  assert.equal(s.week, 3);
  assert.equal(s.slips, 1);
  assert.equal(s.days, 4, 'whole days since the last slip');
  assert.equal(s.plan, 'If I am stressed, then I walk.', 'the last plan made');
  assert.deepEqual(s.triggers[0], { t: 'Bored', n: 3 });
  assert.equal(Object.keys(store.data.cravings).length, 4);
});

test('a log needs an outcome; odd input is trimmed, not trusted', () => {
  store.data.cravings = {};
  const now = Date.UTC(2026, 11, 10, 12);
  assert.throws(() => cravings.log({}, now), /Did it pass/);
  cravings.log({ outcome: 'passed', plan: 'x'.repeat(900), triggers: Array(30).fill('Tired'), secs: 1e9, at: now + DAY }, now);
  const [c] = Object.values(store.data.cravings);
  assert.equal(c.plan.length, 300);
  assert.equal(c.triggers.length, 10);
  assert.equal(c.secs, 6 * 3600);
  assert.equal(c.at, now, 'a time in the future is taken as now');
});

test('the screen: no choosing, a 10-minute timer with a 4-in 6-out breath, reframes, actions, both ways played forward', () => {
  const K = read('src/renderer/craving.js');
  assert.match(K, /window\.OnyxCraving = \{ REFRAMES, ACTIONS, FORWARD, TRIGGERS, PLANS, SLIP, SOURCES, MINUTES: 10 \}/);
  const app = read('src/renderer/app.js');
  assert.match(app, /function openCraving\(\) \{/);
  assert.match(app, /const inn = at % 10 < 4;/, 'in for 4, out for 6');
  assert.match(app, /h\('button', \{ class: 'btn primary', onclick: \(\) => finish\('passed'\) \}, icon\('check'\), 'It passed'\)/);
  assert.match(app, /onyx\.cravingLog\(\{ outcome, triggers: \[\.\.\.picked\], plan: plan\.value, secs, at: cravingRun\.began \}\)/);
  assert.match(app, /Stopping heavy drinking or some drugs suddenly can be dangerous/);
});

test('one tap from the top bar and the lock screen; kept on the PC, synced, and waits in the phone\'s outbox offline', () => {
  const app = read('src/renderer/app.js');
  assert.match(app, /\$\('#craving-btn'\)\.onclick = \(\) => openCraving\(\);/);
  assert.match(app, /if \(d\.view === 'craving'\) \{ openCraving\(\); return; \}/);
  assert.match(read('src/renderer/index.html'), /<button id="craving-btn"[^>]*><\/button>[\s\S]*<script src="craving\.js"><\/script>/);
  assert.match(read('scripts/build-mobile.js'), /'unstick\.js', 'craving\.js', 'quotes\.js'/, 'in the phone app and on the web');
  assert.match(read('src/main/api.js'), /'craving:log': \(entry\) => require\('\.\/cravings'\)\.log\(entry\),/);
  assert.match(read('src/main/sync.js'), /cravings: MAP,/);
  assert.match(read('src/renderer/remote.js'), /'blockList:save', 'blockList:delete', 'craving:log',/);
  const J = 'mobile/android/app/src/main/java/com/onyxcalendar/app/';
  assert.match(read(`${J}LockLayout.java`), /"unstick", "craving", "shortcuts"/);
  assert.match(read(`${J}ReviewParts.java`), /crave\.setOnClickListener\(v -> open\.accept\("view=craving"\)\);/);
  assert.match(read(`${J}LockPanelActivity.java`), /if \(!LockLayout\.shows\(layout, "craving"\)\) cravingPart\.setVisibility\(View\.GONE\);/);
});
