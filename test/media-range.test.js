// Byte ranges for whiteboard videos (src/main/media-range.js): without them a <video> can't seek (1.162.2).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { parseRange, plan } = require('../src/main/media-range');

test('a Range header becomes the part of the file it asks for', () => {
  assert.equal(parseRange(undefined, 100), null);
  assert.equal(parseRange('', 100), null);
  assert.deepEqual(parseRange('bytes=0-', 100), { start: 0, end: 99 });
  assert.deepEqual(parseRange('bytes=10-19', 100), { start: 10, end: 19 });
  assert.deepEqual(parseRange('bytes=90-500', 100), { start: 90, end: 99 }, 'an end past the file stops at its end');
  assert.deepEqual(parseRange('bytes=-30', 100), { start: 70, end: 99 }, 'the last 30 bytes');
  assert.deepEqual(parseRange('bytes=-500', 100), { start: 0, end: 99 });
  assert.equal(parseRange('bytes=100-', 100), 'bad');
  assert.equal(parseRange('bytes=20-10', 100), 'bad');
  assert.equal(parseRange('bytes=0-1,5-6', 100), null, 'several ranges: the whole file');
  assert.equal(parseRange('items=0-1', 100), null);
});

test('the answer: 200 with Accept-Ranges, 206 with Content-Range, 416 past the end', () => {
  const all = plan(100, null, 'video/mp4');
  assert.equal(all.status, 200);
  assert.equal(all.headers['Accept-Ranges'], 'bytes');
  assert.equal(all.headers['Content-Length'], '100');
  assert.deepEqual([all.start, all.end], [0, 99]);
  const part = plan(100, 'bytes=50-', 'video/mp4');
  assert.equal(part.status, 206);
  assert.equal(part.headers['Content-Range'], 'bytes 50-99/100');
  assert.equal(part.headers['Content-Length'], '50');
  assert.equal(part.headers['Content-Type'], 'video/mp4');
  const past = plan(100, 'bytes=200-', 'video/mp4');
  assert.equal(past.status, 416);
  assert.equal(past.headers['Content-Range'], 'bytes */100');
});

test('onyx-media:// answers ranges itself, not with net.fetch of the file (which drops them)', () => {
  const main = fs.readFileSync(path.join(__dirname, '../src/main/main.js'), 'utf8');
  const serve = main.slice(main.indexOf('function serveMedia'), main.indexOf('function registerIpc'));
  assert.match(serve, /media-range'\)\.plan\(/);
  assert.match(serve, /req\.headers\.get\('range'\)/);
  assert.doesNotMatch(serve, /net\.fetch\(/);
});

test('a pointer on a video is left to its player (seek bar), not taken by the board', () => {
  const src = fs.readFileSync(path.join(__dirname, '../src/renderer/boards.js'), 'utf8');
  const down = src.slice(src.indexOf("space.addEventListener('pointerdown'"));
  assert.ok(down.indexOf("closest('video')") < down.indexOf('pts.set('), 'ignored before it counts as a finger');
});
