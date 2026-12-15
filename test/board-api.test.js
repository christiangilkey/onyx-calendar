// Boards for agents (src/main/board-api.js, docs/whiteboard-api.md): a chat reads a whiteboard short and puts
// cards on it (notes, web links, pictures and videos on this PC) one at a time or as a ledger, laid out for it.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const store = require('../src/main/store');
const boards = require('../src/main/boards');
const api = require('../src/main/board-api');
const mcp = require('../src/main/mcp');

store.save = () => {};
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'onyx-board-api-'));
const pic = path.join(dir, 'chart.png');
const clip = path.join(dir, 'demo.mp4');
fs.writeFileSync(pic, 'x');
fs.writeFileSync(clip, 'x');
test.after(() => fs.rmSync(dir, { recursive: true, force: true }));
const fresh = () => { store.data.boards = []; };

test('a ledger makes the board, lays the cards out in rows below, and infers each kind', () => {
  fresh();
  const r = api.ledger('Research', [
    { title: 'Finding one', notes: 'x'.repeat(400) },
    { url: 'https://example.com/page' },
    { src: pic },
    { src: clip, title: 'Walkthrough' },
  ], { columns: 2, heading: 'What I found', chain: true });
  assert.equal(r.title, 'Research');
  assert.equal(r.ids.length, 5, 'the heading and the four cards');
  const b = api.read('research');
  assert.deepEqual(b.cards.map((c) => c.kind), ['goal', 'note', 'link', 'image', 'video']);
  const [, a, link, img, vid] = b.cards;
  assert.equal(link.title, 'example.com', 'a link with no title is named for its site');
  assert.equal(img.title, 'chart.png');
  assert.equal(a.y, link.y, 'two to a row');
  assert.ok(img.y > a.y && img.x === a.x, 'the next row below, from the left');
  assert.equal(a.notes.length, 161, 'notes cut short');
  assert.equal(api.read(r.board, true).cards[1].notes.length, 400, 'whole when asked');
  assert.equal(b.arrows.length, 3, 'chained in order');
  assert.deepEqual(api.list(), [{ id: r.board, title: 'Research', cards: 5, updated: api.list()[0].updated }]);
  // A second ledger goes under the first.
  const r2 = api.ledger(r.board, [{ title: 'Later' }]);
  const later = api.read(r.board).cards.find((c) => c.id === r2.ids[0]);
  assert.ok(later.y > Math.max(...b.cards.map((c) => c.y)));
});

test('add, update and remove one card; bad addresses and files are refused with a reason', () => {
  fresh();
  const { board } = api.ledger('Plan', [{ title: 'Start' }]);
  const first = api.read(board).cards[0].id;
  const { id } = api.add(board, { title: 'Next', after: first, label: 'then' });
  assert.deepEqual(api.read(board).arrows, [[first, id, 'then']]);
  api.update(board, id, { title: 'Renamed', w: 320, nope: 1 });
  const n = api.read(board).cards.find((c) => c.id === id);
  assert.equal(n.title, 'Renamed');
  assert.equal(n.w, 320);
  assert.throws(() => api.update(board, id, {}), /Nothing to change/);
  assert.throws(() => api.add(board, { url: 'javascript:alert(1)' }), /http or https/);
  assert.throws(() => api.add(board, { kind: 'image', src: 'chart.png' }), /full path/);
  assert.throws(() => api.add(board, { src: path.join(dir, 'gone.png') }), /no file/);
  assert.throws(() => api.add(board, { kind: 'video', src: pic }), /ending in mp4/);
  api.remove(board, first);
  assert.deepEqual(api.read(board).arrows, [], 'its arrows go with it');
  assert.throws(() => api.remove(board, first), /No card/);
  assert.throws(() => api.read('Nowhere'), /No board "Nowhere"\. Boards: "Plan"/);
});

test('cards keep their size and their link or file; only web addresses and picture or video paths', () => {
  const b = boards.clean({ id: 'board/test1', title: 'T', links: [], nodes: [
    { id: 'a', kind: 'note', title: 'n', x: 0, y: 0, w: 5000, h: 3 },
    { id: 'b', kind: 'link', title: 'l', x: 0, y: 0, url: 'https://a.b/c' },
    { id: 'c', kind: 'video', title: 'v', x: 0, y: 0, src: 'C:\\clips\\a.webm', w: 400, h: 225 },
    { id: 'd', kind: 'note', title: 'x', x: 0, y: 0, url: 'https://a.b', src: 'C:\\a.png' },
  ] });
  assert.deepEqual([b.nodes[0].w, b.nodes[0].h], [1600, 40], 'sizes held to bounds');
  assert.equal(b.nodes[1].url, 'https://a.b/c');
  assert.deepEqual([b.nodes[2].src, b.nodes[2].w, b.nodes[2].h], ['C:\\clips\\a.webm', 400, 225]);
  assert.ok(!('url' in b.nodes[3]) && !('src' in b.nodes[3]), 'only a link has an address, only media a file');
  assert.equal(boards.webUrl('file:///C:/x'), '');
  assert.equal(boards.mediaPath('/home/me/a.JPG', 'image'), '/home/me/a.JPG');
  assert.equal(boards.mediaPath('C:\\a.exe', 'image'), '');
  assert.equal(boards.mediaPath('C:\\a.mp4', 'image'), '', 'a video is not a picture');
});

test('the MCP board tools are there, short, and the writes are marked as writes', () => {
  const names = ['board_list', 'board_read', 'board_add', 'board_update', 'board_remove', 'board_ledger'];
  for (const name of names) {
    const t = mcp.TOOLS.find((x) => x.name === name);
    assert.ok(t && t.compact, name);
    assert.equal(!!t.write, !['board_list', 'board_read'].includes(name), `${name} write`);
    assert.ok(t.description.length < 400, `${name} is described briefly`);
  }
  const api = fs.readFileSync(path.join(__dirname, '../src/main/api.js'), 'utf8');
  for (const c of ['board:list', 'board:read', 'board:add', 'board:update', 'board:remove', 'board:ledger']) assert.ok(api.includes(`'${c}'`), c);
  assert.ok(fs.existsSync(path.join(__dirname, '../docs/whiteboard-api.md')), 'documented');
});

test('pictures and videos come through onyx-media:, only picture and video files, and the window may show them', () => {
  const main = fs.readFileSync(path.join(__dirname, '../src/main/main.js'), 'utf8');
  assert.match(main, /registerSchemesAsPrivileged\(\[\{ scheme: 'onyx-media'/);
  assert.match(main, /protocol\.handle\('onyx-media'/);
  const html = fs.readFileSync(path.join(__dirname, '../src/renderer/index.html'), 'utf8');
  assert.match(html, /img-src [^;]*onyx-media:/);
  const js = fs.readFileSync(path.join(__dirname, '../src/renderer/boards.js'), 'utf8');
  assert.match(js, /space\.addEventListener\('drop'/, 'files dropped on the board');
  assert.match(js, /wb-resize/, 'every card can be resized');
});
