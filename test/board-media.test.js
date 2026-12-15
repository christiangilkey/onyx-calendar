// Whiteboard pictures and videos on the phone (src/main/board-media.js, GET /app/media in mcp.js): the phone
// is sent a card's file only when it was picked on the PC by hand, never one an agent named, and never
// without the pairing key.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const store = require('../src/main/store');
const media = require('../src/main/board-media');
const mcp = require('../src/main/mcp');

store.save = () => {};
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'onyx-board-media-'));
const pic = path.join(dir, 'chart.png');
const clip = path.join(dir, 'demo.mp4');
const other = path.join(dir, 'private.jpg');
const big = path.join(dir, 'huge.png');
const notes = path.join(dir, 'notes.txt');
fs.writeFileSync(pic, Buffer.from([0x89, 0x50, 0x4e, 0x47, 1, 2, 3]));
fs.writeFileSync(clip, 'video bytes');
fs.writeFileSync(other, 'someone else');
fs.writeFileSync(notes, 'text');
fs.writeFileSync(big, Buffer.alloc(media.MAX_BYTES.image + 1));
const fresh = () => { store.data.boardMediaPicked = []; };
let started = false;
test.after(async () => { if (started) await mcp.stop(); fs.rmSync(dir, { recursive: true, force: true }); });

test('only pictures and videos picked by hand are remembered', () => {
  fresh();
  assert.deepEqual(media.allow([pic, notes, 'relative.png', clip, pic]), [pic, clip, pic]);
  assert.deepEqual(store.data.boardMediaPicked, [pic, clip]);
  assert.ok(media.allowed(pic.toUpperCase()), 'the same file, however it is cased');
  assert.ok(!media.allowed(other));
});

test('a file is sent only when picked here, still there and not too big', () => {
  fresh();
  media.allow([pic, clip, big, path.join(dir, 'gone.png')]);
  const ok = media.lookup(pic);
  assert.equal(ok.status, 200);
  assert.equal(ok.mime, 'image/png');
  assert.equal(media.lookup(clip).mime, 'video/mp4');
  assert.equal(media.lookup(other).status, 403, 'an agent-added card is not sent');
  assert.equal(media.lookup(notes).status, 400);
  assert.equal(media.lookup('').status, 400);
  assert.equal(media.lookup(path.join(dir, 'gone.png')).status, 404);
  assert.equal(media.lookup(big).status, 413);
});

test('the list stays on the PC: sync does not share it', () => {
  const sync = fs.readFileSync(path.join(__dirname, '../src/main/sync.js'), 'utf8');
  assert.ok(!/boardMediaPicked/.test(sync));
});

function get(port, url, token, extra = {}) {
  return new Promise((resolve, reject) => {
    const req = http.get({ host: '127.0.0.1', port, path: url, headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...extra } }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve({ status: res.statusCode, type: res.headers['content-type'], headers: res.headers, body: Buffer.concat(chunks) }));
    });
    req.on('error', reject);
  });
}

test('GET /app/media needs the pairing key and sends only picked files', async () => {
  fresh();
  media.allow([pic]);
  const port = 47000 + Math.floor(Math.random() * 2000);
  store.data.settings.mcp = { ...store.data.settings.mcp, enabled: true, port, lan: false };
  store.data.secrets.mcpToken = 'test-only-token-for-board-media';
  await mcp.start();
  started = true;
  const at = (src) => `/app/media?src=${encodeURIComponent(src)}`;
  assert.equal((await get(port, at(pic))).status, 401, 'no key, no file');
  assert.equal((await get(port, at(pic), 'wrong-token-of-the-same-size!!!')).status, 401);
  const ok = await get(port, at(pic), store.data.secrets.mcpToken);
  assert.equal(ok.status, 200);
  assert.equal(ok.type, 'image/png');
  assert.deepEqual(ok.body, fs.readFileSync(pic));
  assert.equal((await get(port, at(other), store.data.secrets.mcpToken)).status, 403);
  // A video seeks by asking for part of the file: 206 with exactly those bytes (1.162.2).
  media.allow([clip]);
  const whole = fs.readFileSync(clip);
  const full = await get(port, at(clip), store.data.secrets.mcpToken);
  assert.equal(full.status, 200);
  assert.equal(full.headers['accept-ranges'], 'bytes');
  const part = await get(port, at(clip), store.data.secrets.mcpToken, { Range: 'bytes=2-5' });
  assert.equal(part.status, 206);
  assert.equal(part.headers['content-range'], `bytes 2-5/${whole.length}`);
  assert.equal(part.headers['content-length'], '4');
  assert.deepEqual(part.body, whole.subarray(2, 6));
  const tail = await get(port, at(clip), store.data.secrets.mcpToken, { Range: 'bytes=6-' });
  assert.equal(tail.status, 206);
  assert.deepEqual(tail.body, whole.subarray(6));
  const past = await get(port, at(clip), store.data.secrets.mcpToken, { Range: `bytes=${whole.length}-` });
  assert.equal(past.status, 416);
  assert.equal(past.headers['content-range'], `bytes */${whole.length}`);
});

test('the board shows a phone card from the PC, or its file name when it cannot', () => {
  const src = fs.readFileSync(path.join(__dirname, '../src/renderer/boards.js'), 'utf8');
  assert.match(src, /o\.loadMedia\(n\.src\)/);
  assert.match(src, /fileName\(n\.src\)/);
  const { fileName } = require('../src/renderer/boards.js');
  assert.equal(fileName('C:\\Users\\me\\Pictures\\plan.png'), 'plan.png');
  const remote = fs.readFileSync(path.join(__dirname, '../src/renderer/remote.js'), 'utf8');
  assert.match(remote, /\/app\/media\?src=/);
  assert.match(remote, /responseType: 'blob'/);
});
