// The hero's city (1.159.0; an overworld with a follow camera since 1.160.0): the streets route, the hero
// works the jobs the player sends it to, walks into shops, and every prize shows.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Q = require('../src/renderer/quest');
global.OnyxQuest = Q;
const City = require('../src/renderer/city');

// A canvas that takes every call and draws nothing.
const grad = () => ({ addColorStop() {} });
const ctx = () => new Proxy({}, {
  get: (o, k) => (k in o ? o[k] : /create(Linear|Radial)Gradient/.test(k) ? grad : k === 'measureText' ? () => ({ width: 10 }) : () => {}),
  set: (o, k, v) => { o[k] = v; return true; },
});
const canvas = () => ({ width: 384, height: 240, getContext: ctx, ownerDocument: { createElement: () => ({ width: 0, height: 0, getContext: ctx }) } });
const winsOf = (n, from = 0, wins = {}) => {
  let t = Date.now() - 10 * 86400000 + from * 3600000;
  for (let i = from; i < from + n; i++) { const w = Q.decide(wins, {}, { kind: 'task', ref: `t${i}` }, t += 3600000); wins[w.id] = w; }
  return wins;
};

test('the streets: every place, shop and the safehouse can be reached from every other', () => {
  const doors = [...City.PLACES.map((p) => p.door), ...City.LOTS.filter((l) => l.shop).map((l) => l.door), City.SAFE];
  assert.deepEqual(City.LOTS.filter((l) => l.shop).map((l) => l.shop).sort(), Object.keys(City.SHOPS).sort(), 'every shop has a storefront');
  for (const a of doors) for (const b of doors) {
    if (a === b) continue;
    const r = City.route(a, b);
    assert.ok(r.length > 0, `${a} -> ${b}`);
    assert.deepEqual(r.at(-1), b);
  }
  assert.deepEqual(City.PLACES.map((p) => p.name), Q.PLACES.map((p) => p.name));
});

test('the hero plays out the jobs it did, walks into a shop when asked, and the city can be clicked', () => {
  let saved = null; let shop = null;
  const city = City.create(canvas(), { Q, store: { get: () => saved, set: (v) => { saved = v; } }, onShop: (k) => { shop = k; } });
  const wins = winsOf(20);
  city.set(Q.summary(wins, {}, Date.now(), {}));
  const first = { ...saved.shown };
  winsOf(6, 20, wins);
  const q = Q.summary(wins, {}, Date.now(), {});
  city.set(q);
  const scenes = new Set();
  for (let i = 0; i < 20 * 240; i++) { city.step(0.05); scenes.add(city.state.scene); if (i % 7 === 0) city.draw(i * 0.05); }
  for (const p of q.places) assert.equal(saved.shown[p.i], p.cleared, `${p.name}: every job shown`);
  if (q.places.some((p) => p.cleared > first[p.i])) assert.ok(scenes.has('room'), 'fought them in a room');
  city.visit('guns');
  for (let i = 0; i < 20 * 90 && !shop; i++) city.step(0.05);
  assert.equal(shop, 'guns');
  assert.equal(city.state.scene, 'shop');
  assert.equal(city.hitAt(10, 10)?.kind, 'inside');
  city.leaveShop();
  for (let i = 0; i < 40; i++) city.step(0.05);
  assert.equal(city.state.scene, 'city');
  assert.ok(city.status().length > 0);
});

test('every prize, of every tier and kind, shows without a slip', () => {
  const city = City.create(canvas(), { Q });
  city.set(Q.summary({}, {}, Date.now(), {}));
  const kinds = Object.keys(Q.KINDS);
  for (let t = -1; t < 10; t++) {
    for (const kind of kinds) city.win({ id: `${kind}${t}`, kind, tier: t < 0 ? null : t, xp: 10, gold: 5, item: t > 1 ? { slot: 'armor', name: 'x', power: 3 } : undefined, boss: t === 4, golden: t === 5 ? Date.now() + 600000 : undefined, why: [] });
    for (let i = 0; i < 40; i++) { city.step(0.05); city.draw(i * 0.05); }
  }
  for (let i = 0; i < 400; i++) city.step(0.05);
  assert.ok(city.state.fx.length < 900);
  city.set({ ...Q.summary({}, {}, Date.now(), {}), level: 99 });
  city.draw(1);
});

test('wired in: the page, the phone build, the panel, the cards', () => {
  const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  const html = read('src/renderer/index.html');
  const at = (f) => html.indexOf(`<script src="${f}"`);
  assert.ok(at('quest.js') > 0 && at('quest.js') < at('city.js') && at('city.js') < at('app.js'));
  assert.ok(read('scripts/build-mobile.js').includes("'city.js'"));
  const app = read('src/renderer/app.js');
  assert.ok(app.includes('window.OnyxCity.create(') && app.includes('questRun.city?.win(win)'));
  assert.ok(app.includes('function placeCard(') && app.includes('function shopCard(') && app.includes("questAct({ act: 'buy'"));
});
