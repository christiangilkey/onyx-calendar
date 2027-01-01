// A chat's change to a board and a change at the app, made at the same time, both kept (1.166.0):
// src/renderer/board-merge.js, src/main/boards.js (save), src/main/board-api.js, app.js (flushBoard, absorbBoard).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const store = require('../src/main/store');
const B = require('../src/main/boards');
const api = require('../src/main/board-api');
const M = require('../src/renderer/board-merge');

store.save = () => {};
const ID = 'board/merge1';
const card = (id, extra = {}) => ({ id, kind: 'step', x: 0, y: 0, title: id, notes: '', ...extra });
function fresh(nodes = [card('a'), card('b')], links = [{ id: 'l1', from: 'a', to: 'b', label: '' }], strokes) {
  store.data.boards = [];
  B.save({ id: ID, title: 'Merge', nodes, links, ...(strokes ? { strokes } : {}) });
  return structuredClone(B.boards()[0]); // the copy the app loaded
}
const titles = () => B.boards()[0].nodes.map((n) => n.title);
const nodeOf = (id) => B.boards()[0].nodes.find((n) => n.id === id);

test('idle: a chat adds a card, then the app saves its own edit made from the older copy: both stay', () => {
  const mine = fresh();
  const r = api.add(ID, { title: 'From the chat' });
  mine.nodes[0].title = 'a, edited';
  B.save(mine);
  assert.deepEqual(titles(), ['a, edited', 'b', 'From the chat']);
  assert.ok(nodeOf(r.id));
});

test('a save in flight and a second one made before its answer: still both, nothing doubled', () => {
  const loaded = fresh();
  const first = structuredClone(loaded); first.nodes[0].title = 'one';
  B.save(first); // in flight: the app has not taken its answer yet
  api.update(ID, 'b', { notes: 'chat notes' });
  const second = structuredClone(first); second.nodes[0].title = 'two'; second.updated = loaded.updated; // still the old stamp
  B.save(second);
  assert.deepEqual(titles(), ['two', 'b']);
  assert.equal(nodeOf('b').notes, 'chat notes');
});

test('the same card on both sides: merged field by field, and the same field goes to the app', () => {
  const mine = fresh();
  api.update(ID, 'a', { title: 'chat title', notes: 'chat notes', x: 500 });
  mine.nodes[0].title = 'my title'; // the same field: mine wins
  mine.nodes[0].y = 300; // a field only I changed
  B.save(mine);
  const a = nodeOf('a');
  assert.equal(a.title, 'my title');
  assert.equal(a.notes, 'chat notes');
  assert.equal(a.x, 500);
  assert.equal(a.y, 300);
});

test('deletions stay deleted on either side, with their arrows', () => {
  let mine = fresh([card('a'), card('b'), card('c')], [{ id: 'l1', from: 'a', to: 'b', label: '' }]);
  api.remove(ID, 'b'); // the chat deletes b
  mine.nodes.find((n) => n.id === 'b').title = 'I edited b'; // while I changed it
  B.save(mine);
  assert.deepEqual(titles(), ['a', 'c']);
  assert.equal(B.boards()[0].links.length, 0);
  mine = fresh([card('a'), card('b'), card('c')]);
  api.update(ID, 'c', { notes: 'chat' }); // the chat changes c
  mine.nodes = mine.nodes.filter((n) => n.id !== 'c'); // while I deleted it
  B.save(mine);
  assert.deepEqual(titles(), ['a', 'b']);
});

test('drawing strokes survive a chat change, and strokes drawn or rubbed out here are kept so', () => {
  const st = (id, x) => ({ id, color: '#ffffff', width: 3, pts: [x, 0, x + 10, 10] });
  const mine = fresh(undefined, undefined, [st('s1', 0), st('s2', 50)]);
  api.add(ID, { title: 'chat card' });
  mine.strokes = mine.strokes.filter((s) => s.id !== 's1'); // rubbed out here
  mine.strokes.push(st('s3', 90)); // drawn here
  B.save(mine);
  assert.deepEqual(B.boards()[0].strokes.map((s) => s.id), ['s2', 's3']);
  // and a chat change alone never drops the drawing
  api.update(ID, 'a', { title: 'again' });
  assert.equal(B.boards()[0].strokes.length, 2);
});

test('an older phone sending no stamp, or one from before Onyx started: nothing on the PC is lost', () => {
  const mine = fresh();
  api.add(ID, { title: 'chat card' });
  delete mine.updated; // an older client
  mine.nodes[0].title = 'phone edit';
  B.save(mine);
  assert.deepEqual(titles(), ['phone edit', 'b', 'chat card']);
  const stale = structuredClone(B.boards()[0]);
  stale.updated = '2001-01-01T00:00:00.000Z'; // a copy the PC never handed out this run
  stale.nodes = stale.nodes.filter((n) => n.id !== 'b');
  api.update(ID, 'a', { notes: 'later' });
  B.save(stale);
  assert.deepEqual(titles().sort(), ['b', 'chat card', 'phone edit'], 'no base: b is kept rather than lost');
  // With nothing to compare with, a field both have goes to the save (as before 1.166.0): only whole cards are kept.
  assert.equal(nodeOf('a').notes, '');
});

test('a save from the copy the PC has now replaces it (no merge needed), and every save gets a later stamp', () => {
  const mine = fresh();
  const stamps = new Set([mine.updated]);
  for (let i = 0; i < 20; i++) {
    const cur = structuredClone(B.boards()[0]);
    cur.nodes = cur.nodes.filter((n) => n.id !== 'b');
    const kept = B.save(cur);
    assert.ok(!stamps.has(kept.updated), 'a new stamp every time');
    assert.ok(kept.updated > [...stamps].sort().pop());
    stamps.add(kept.updated);
  }
  assert.deepEqual(titles(), ['a']);
});

test('merge on its own: a new card on both sides, order, and the board title', () => {
  const base = { id: ID, title: 'T', nodes: [card('a')], links: [] };
  const mine = { ...structuredClone(base), title: 'Mine', nodes: [card('a'), card('m')] };
  const theirs = { ...structuredClone(base), nodes: [card('t'), card('a')] };
  const out = M.merge(base, mine, theirs);
  assert.equal(out.title, 'Mine');
  assert.deepEqual(out.nodes.map((n) => n.id), ['a', 'm', 't']);
  assert.equal(M.merge(base, base, theirs).title, 'T');
});

test('applyInPlace keeps each card\'s own object (the panel and a drag hold on to them)', () => {
  const target = { title: 'T', nodes: [card('a', { notes: 'x' }), card('b')], links: [] };
  const a = target.nodes[0], arr = target.nodes;
  M.applyInPlace(target, { title: 'T2', nodes: [card('a', { title: 'new' }), card('c')], links: [] });
  assert.equal(target.nodes, arr);
  assert.equal(target.nodes[0], a);
  assert.equal(a.title, 'new');
  assert.equal(a.notes, '');
  assert.deepEqual(target.nodes.map((n) => n.id), ['a', 'c']);
  assert.equal(target.title, 'T2');
});

test('exact places and sizes from a chat: 0 is a place, w and h kept as given', () => {
  fresh([card('a', { x: 300, y: 300 })], []);
  const r = api.add(ID, { title: 'corner', x: 0, y: 0, w: 80, h: 40 });
  let n = nodeOf(r.id);
  assert.deepEqual([n.x, n.y, n.w, n.h], [0, 0, 80, 40]);
  const r2 = api.add(ID, { title: 'big', x: -120, y: 7, w: 1600, h: 1600 });
  n = nodeOf(r2.id);
  assert.deepEqual([n.x, n.y, n.w, n.h], [-120, 7, 1600, 1600]);
  const r3 = api.add(ID, { title: 'odd', x: 13, y: 0, w: 333, h: 217 });
  n = nodeOf(r3.id);
  assert.deepEqual([n.x, n.y, n.w, n.h], [13, 0, 333, 217]);
  const r4 = api.add(ID, { title: 'only x', x: 0 }); // y left out: below what is there
  assert.equal(nodeOf(r4.id).x, 0);
  assert.ok(nodeOf(r4.id).y > 300);
  api.update(ID, r.id, { x: 0, y: 25, w: 640, h: 480 });
  n = nodeOf(r.id);
  assert.deepEqual([n.x, n.y, n.w, n.h], [0, 25, 640, 480]);
  assert.deepEqual(api.read(ID).cards.find((c) => c.id === r.id), { id: r.id, kind: 'step', title: 'corner', x: 0, y: 25, w: 640, h: 480, minutes: 30 });
});

test('one board_update changes the title and the notes together; 16,000-character notes survive add, update and read', () => {
  fresh([], []);
  const long = 'Line of the how-to. '.repeat(800); // 16,000 characters
  assert.equal(long.length, 16000);
  const r = api.add(ID, { title: 'Long', notes: long });
  assert.equal(nodeOf(r.id).notes, long);
  assert.equal(api.read(ID, true).cards[0].notes, long);
  assert.ok(api.read(ID).cards[0].notes.length < 200, 'cut unless full');
  const long2 = `${long.slice(0, 15999)}!`;
  api.update(ID, r.id, { title: 'Long, renamed', notes: long2 });
  assert.equal(nodeOf(r.id).title, 'Long, renamed');
  assert.equal(nodeOf(r.id).notes, long2);
  assert.equal(api.read(ID, true).cards[0].notes, long2);
});

test('the app sends its base stamp, shows a merge in place, and looks again after a save it waited for', () => {
  const app = fs.readFileSync(path.join(__dirname, '../src/renderer/app.js'), 'utf8');
  assert.match(app, /if \(board\.base\?\.id === b\.id\) sent\.updated = board\.base\.updated;/);
  assert.match(app, /OnyxBoardMerge\.applyInPlace\(b, merged\)/);
  assert.match(app, /if \(board\.saving\) \{ board\.reloadAsked = true; return; \}/);
  assert.doesNotMatch(app, /if \(!board\.on \|\| !board\.cur \|\| board\.dirty\) return;/, 'a change here no longer hides the chat\'s');
  const html = fs.readFileSync(path.join(__dirname, '../src/renderer/index.html'), 'utf8');
  assert.match(html, /<script src="boards\.js"><\/script>\n {2}<script src="board-merge\.js"><\/script>/);
  assert.match(fs.readFileSync(path.join(__dirname, '../scripts/build-mobile.js'), 'utf8'), /'board-merge\.js'/);
});

test('Settings → MCP server: one command adds Onyx to Claude Code at user scope, the token hidden on screen', () => {
  const app = fs.readFileSync(path.join(__dirname, '../src/renderer/app.js'), 'utf8');
  assert.ok(app.includes('claude mcp add --scope user --transport http onyx http://127.0.0.1:${m.port}/mcp --header "Authorization: Bearer ${token}"'));
  assert.match(app, /h\('pre', \{ class: 'code' \}, claudeCmd\(masked\)\)/);
  assert.match(app, /onyx\.copy\(claudeCmd\(m\.token\)\)/);
  assert.match(app, /every Onyx tool: your calendar and tasks/);
  assert.match(app, /need a restart/);
  const doc = fs.readFileSync(path.join(__dirname, '../docs/whiteboard-api.md'), 'utf8');
  assert.match(doc, /claude mcp add --scope user --transport http onyx http:\/\/127\.0\.0\.1:4747\/mcp --header "Authorization: Bearer <token>"/);
});

test('over the real server: a chat (MCP board_add, board_update) and the phone (POST /app/rpc board:save) at once', async () => {
  const http = require('http');
  const mcp = require('../src/main/mcp');
  const port = 49000 + Math.floor(Math.random() * 900);
  store.data.settings.mcp = { ...store.data.settings.mcp, enabled: true, port, lan: false };
  store.data.secrets.mcpToken = 'made-up-token-for-board-merge-tests';
  const post = (route, body) => new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const req = http.request({ host: '127.0.0.1', port, path: route, method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${store.data.secrets.mcpToken}`, 'Content-Length': Buffer.byteLength(data) } }, (res) => {
      let out = ''; res.on('data', (c) => { out += c; }); res.on('end', () => resolve(JSON.parse(out)));
    });
    req.on('error', reject); req.end(data);
  });
  const tool = async (name, args) => JSON.parse((await post('/mcp', { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } })).result.content[0].text);
  const appApi = require('../src/main/api');
  mcp.setAppApi({ boards: appApi.remote?.boards || (() => B.boards()), 'board:save': appApi.remote?.['board:save'] || ((b) => B.save(b)) });
  await mcp.start();
  try {
    fresh();
    const phone = await post('/app/rpc', { name: 'boards', args: [] }); // what the phone loads
    assert.equal(phone.ok, true, phone.error);
    const loaded = phone.value.find((b) => b.id === ID);
    const added = await tool('board_add', { board: ID, card: { title: 'chat card', x: 0, y: 0, w: 320, h: 160, notes: 'n'.repeat(16000) } });
    await tool('board_update', { board: ID, id: 'b', patch: { title: 'chat b', notes: 'chat b notes' } });
    loaded.nodes[0].title = 'phone a'; // the phone's edit, made from the copy it loaded
    const saved = await post('/app/rpc', { name: 'board:save', args: [loaded], op: 'merge-test-op-1' });
    assert.equal(saved.ok, true, saved.error);
    const read = await tool('board_read', { board: ID, full: true });
    const by = Object.fromEntries(read.cards.map((c) => [c.id, c]));
    assert.equal(by.a.title, 'phone a');
    assert.equal(by.b.title, 'chat b');
    assert.equal(by.b.notes, 'chat b notes');
    assert.deepEqual([by[added.id].x, by[added.id].y, by[added.id].w, by[added.id].h], [0, 0, 320, 160]);
    assert.equal(by[added.id].notes.length, 16000);
  } finally {
    await mcp.stop();
  }
});
