// The hero's city (1.159.0): the streets route, the hero works through the underworld, and every prize shows.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Q = require('../src/renderer/quest');
const City = require('../src/renderer/city');

// A canvas that takes every call and draws nothing.
const ctx = () => new Proxy({}, {
  get: (o, k) => (k in o ? o[k] : k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : k === 'measureText' ? () => ({ width: 10 }) : () => {}),
  set: (o, k, v) => { o[k] = v; return true; },
});
const canvas = () => ({ width: 384, height: 240, getContext: ctx, ownerDocument: { createElement: () => ({ width: 0, height: 0, getContext: ctx }) } });

test('the streets: every place and the safehouse can be reached from every other', () => {
  const doors = [...City.PLACES.map((p) => p.door), [2, 1]];
  for (const a of doors) for (const b of doors) {
    const r = City.route(a, b);
    if (a === b) continue;
    assert.ok(r.length > 0, `${a} -> ${b}`);
    assert.deepEqual(r.at(-1), b);
  }
  assert.equal(City.placeOf(1), 0);
  assert.equal(City.placeOf(11), 1);
  assert.equal(City.placeOf(61), 0, 'round the city again');
  assert.equal(City.jobOf(10), 10);
  assert.deepEqual(City.PLACES.map((p) => p.name), Q.REALMS);
});

test('the hero works through the jobs it can win, and is beaten back at the one it cannot', () => {
  let shown = 0;
  const city = City.create(canvas(), { Q, store: { get: () => shown, set: (n) => { shown = n; } } });
  const q = { ...Q.summary({}, {}), floor: 4 };
  q.shortBy = 20;
  city.set(q);
  for (let i = 0; i < 20 * 600; i++) { city.step(0.05); if (i % 7 === 0) city.draw(i * 0.05); }
  assert.equal(shown, 4, 'cleared every job it could');
  assert.equal(city.state.floor, 5);
  assert.ok(['rest', 'safe', 'loc'].includes(city.state.goal) || city.state.place === 'inside');
  // Stronger: back to work, and on into the next place after the tenth job.
  city.set({ ...q, floor: 12, shortBy: 10 });
  for (let i = 0; i < 20 * 900; i++) city.step(0.05);
  assert.equal(shown, 12);
  assert.ok(city.status().length > 0);
});

test('every prize, of every tier and kind, shows without a slip', () => {
  const city = City.create(canvas(), { Q });
  city.set(Q.summary({}, {}));
  const kinds = Object.keys(Q.KINDS);
  for (let t = -1; t < 10; t++) {
    for (const kind of kinds) city.win({ id: `${kind}${t}`, kind, tier: t < 0 ? null : t, xp: 10, gold: 5, item: t > 1 ? { slot: 'armor', name: 'x', power: 3 } : undefined, boss: t === 4, golden: t === 5 ? Date.now() + 600000 : undefined, why: [] });
    for (let i = 0; i < 40; i++) { city.step(0.05); city.draw(i * 0.05); }
  }
  for (let i = 0; i < 400; i++) city.step(0.05);
  assert.ok(city.state.fx.length < 900);
  city.set({ ...Q.summary({}, {}), level: 99 });
  city.draw(1);
});

test('wired in: the page, the phone build, the panel', () => {
  const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  const html = read('src/renderer/index.html');
  const at = (f) => html.indexOf(`<script src="${f}"`);
  assert.ok(at('quest.js') > 0 && at('quest.js') < at('city.js') && at('city.js') < at('app.js'));
  assert.ok(read('scripts/build-mobile.js').includes("'city.js'"));
  const app = read('src/renderer/app.js');
  assert.ok(app.includes('window.OnyxCity.create(') && app.includes('questRun.city?.win(win)'));
});
