// 1.150.0: the wake-up (red) and bedtime (purple) lines across the calendar: dragged to move, clicked for their card.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const app = read('src/renderer/app.js');
const css = read('src/renderer/styles.css');

test('one line for each, across the whole time grid, at the time set, and only on the time grid', () => {
  assert.match(app, /const DAY_LINES = \[\['wake', 'Wake up', 'sun'\], \['sleep', 'Bedtime', 'moon'\]\];/);
  assert.match(app, /const body = \$\('#calendar \.fc-timegrid-body'\);/, 'a month has no time grid, so no lines');
  assert.match(app, /el\.style\.top = `\$\{g\.top0 \+ m \* g\.perMin\}px`;/);
  assert.match(css, /\.fc \.fc-timegrid-body > \.day-line \{\s*--dl: #ff3b3b; position: absolute; left: 0; right: 0;/, 'red, from edge to edge');
  assert.match(css, /\.fc \.fc-timegrid-body > \.day-line-sleep \{ --dl: #a970ff; \}/, 'purple at night');
  assert.match(css, /\.day-line\.off \{ border-top-style: dashed;/, 'dashed while its alarm is off');
});

test('drawn again with the grid, by a timer (an animation frame waits while the window is hidden)', () => {
  assert.match(app, /setTimeout\(\(\) => \{ dayLine\.queued = false; drawDayLines\(\); \}, 0\);/);
  assert.match(app, /calendar\.render\(\);\n    watchDayLines\(\);/);
  assert.match(app, /renderMini\(\);\n        queueDayLines\(\);/, 'another week or view');
});

test('a drag moves it in 15-minute steps and keeps it (undo puts it back); the calendar\'s own presses are not its', () => {
  assert.match(app, /const DAY_LINE_SNAP = 15;/);
  assert.match(app, /for \(const type of \['mousedown', 'touchstart', 'click', 'dblclick', 'contextmenu'\]\) el\.addEventListener\(type, \(e\) => e\.stopPropagation\(\)\);/);
  assert.match(app, /recordAction\(`Moved \$\{kind === 'wake' \? 'the wake-up time' : 'bedtime'\}/);
  assert.match(app, /if \(touch && !byChip\) \{ finish\(\); return; \} \/\/ a swipe: the day scrolls/, 'on a phone the chip drags, the line scrolls');
  assert.match(app, /const res = await onyx\.settings\(\{ dayAlarms: next \}\);/);
  assert.match(app, /S\.settings\.dayAlarms = was;/, 'put back when it cannot be kept');
});

test('a click opens its card: time, the phone alarm, the morning note, the plan, and its review', () => {
  assert.match(app, /h\('b', null, 'Alarm on your phone'\)/);
  assert.match(app, /const plan = wake \? aarRun\.yesterday\?\.plan : aarRun\.today\?\.plan;/);
  assert.match(app, /openAar\(review\); \} \}, icon\('flag'\), wake \? "Last night's review" : "Tonight's review"\)/);
  assert.match(app, /saveSettings\(\{ dayLines: false \}, true\)/, 'and Hide lines');
});

test('Settings > General can hide them; the phone may change it; both sync through Drive', () => {
  assert.match(app, /h\('b', null, 'Show them on the calendar'\)/);
  assert.match(read('src/main/api.js'), /const PHONE_SETTINGS = \[[^\]]*'dayAlarms', 'dayLines'\]/);
  assert.match(read('src/main/store-defaults.js'), /dayLines: true,/);
  assert.match(read('src/main/sync.js'), /'settings\.dayAlarms': VALUE, 'settings\.dayLines': VALUE,/);
});
