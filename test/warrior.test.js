// 1.154.0: warrior of the day on the lock screen: a picture and a quote, new each day, shipped in the app.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '../mobile/android/app/src/main/assets/warriors');
const data = JSON.parse(fs.readFileSync(path.join(dir, 'warriors.json'), 'utf8'));
const J = path.join(__dirname, '../mobile/android/app/src/main/java/com/onyxcalendar/app');

test('about three months of pictures, each public domain or CC0, from its Commons page, in the app', () => {
  assert.ok(data.images.length >= 80, `${data.images.length} pictures`);
  let bytes = 0;
  for (const img of data.images) {
    assert.match(img.license, /^(Public domain|CC0)/, `${img.file}: ${img.license}`);
    assert.match(img.page, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/, img.file);
    assert.ok(img.title && img.artist, img.file);
    assert.ok(['center', 'top'].includes(img.focus), img.file);
    const buf = fs.readFileSync(path.join(dir, img.file));
    assert.equal(buf.subarray(0, 3).toString('hex'), 'ffd8ff', `${img.file} is a JPEG`);
    assert.ok(buf.length < 260000, `${img.file} is small`);
    bytes += buf.length;
  }
  assert.ok(bytes < 10e6, 'under 10 MB in all');
  assert.equal(new Set(data.images.map((i) => i.file)).size, data.images.length);
});

test('quotes with who said them, and some for each tradition with pictures that have its own', () => {
  assert.ok(data.quotes.length >= 30);
  for (const q of data.quotes) assert.ok(q.text && q.who, JSON.stringify(q));
  const any = data.quotes.filter((q) => !q.tradition);
  assert.ok(any.length >= 8, 'enough for any day');
  for (const t of ['samurai', 'greek', 'roman', 'viking', 'maori', 'joan']) {
    assert.ok(data.quotes.some((q) => q.tradition === t), t);
    assert.ok(data.images.some((i) => i.tradition === t), t);
  }
});

test('a part of the lock screen, after Now and next, drawn by WarriorPart; one a day, by the date', () => {
  assert.match(fs.readFileSync(path.join(J, 'LockLayout.java'), 'utf8'), /Arrays\.asList\("clock", "now", "warrior", "plan",/);
  const part = fs.readFileSync(path.join(J, 'WarriorPart.java'), 'utf8');
  assert.match(part, /long day = LocalDate\.now\(\)\.toEpochDay\(\);/);
  assert.match(part, /images\.optJSONObject\(\(int\) Math\.floorMod\(day, \(long\) images\.length\(\)\)\)/);
  assert.match(part, /ctx\.getAssets\(\)\.open\("warriors\/warriors\.json"\)/);
  const panel = fs.readFileSync(path.join(J, 'LockPanelActivity.java'), 'utf8');
  assert.match(panel, /parts\.put\("warrior", warriorPart\);/);
  assert.match(panel, /if \(warrior != null\) warrior\.render\(\);/);
  assert.match(fs.readFileSync(path.join(__dirname, '../src/renderer/app.js'), 'utf8'), /warrior: 'Warrior of the day'/);
});
