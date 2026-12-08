// The warrior's quest (1.158.0): prizes for real wins, and the dungeon they feed.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Q = require('../src/renderer/quest');

const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const NOON = new Date('2027-03-10T12:00:00').getTime();
const seq = (...xs) => { let i = 0; return () => xs[i++ % xs.length]; };
const add = (wins, w) => { wins[w.id] = w; return w; };

test('ten tiers, rarest first; luck multiplies every rare chance and Common takes the rest', () => {
  assert.equal(Q.TIERS.length, 10);
  const c1 = Q.chances(1), c3 = Q.chances(3);
  assert.ok(Math.abs(c1.reduce((a, b) => a + b, 0) - 1) < 1e-9);
  assert.ok(Math.abs(c1[1] - 1 / 4) < 1e-9);
  assert.ok(Math.abs(c1[9] - 1 / 250000) < 1e-12);
  assert.ok(Math.abs(c3[3] - 3 / 40) < 1e-9);
  assert.ok(c3[0] < c1[0]);
  assert.equal(Q.rollTier(1, 0.999), 0);
  assert.equal(Q.rollTier(1, 0), 9);
  assert.equal(Q.rollTier(1, 0.999, 4), 4, 'never below the floor');
});

test('gear won before the city gets a street name, the same each time; city gear keeps its own', () => {
  const old = Q.streetName({ slot: 'armor', name: 'Heroic Plate of Embers', power: 20 }, 4, 'task:x');
  assert.match(old.name, /^Elite (Jacket|Hoodie|Vest|Trench Coat) of /);
  assert.equal(old.power, 20);
  assert.deepEqual(Q.streetName({ slot: 'armor', name: 'Heroic Plate of Embers', power: 20 }, 4, 'task:x'), old);
  const city = { slot: 'weapon', name: 'Chrome Bat of Neon', power: 9 };
  assert.equal(Q.streetName(city, 3, 'a'), city);
  for (let i = 0; i < 30; i++) { const it = Q.makeItem(5, Math.random); if (it) assert.equal(Q.streetName(it, 5, 'z'), it); }
});

test('a task wins once, however often it is ticked, on any device', () => {
  const wins = {};
  const w = add(wins, Q.decide(wins, {}, { kind: 'task', ref: 'g1/a', title: 'Call the bank' }, NOON, seq(0.9, 0.5, 0.5, 0.5)));
  assert.equal(w.id, 'task:g1/a');
  assert.equal(w.tier, 0);
  assert.ok(w.xp > 0);
  const again = Q.decide(wins, {}, { kind: 'task', ref: 'g1/a' }, NOON + 1000);
  assert.equal(again.dup, true);
  assert.ok(Q.decide(wins, {}, { kind: 'nonsense', ref: 'x' }).error);
  assert.ok(Q.decide(wins, {}, { kind: 'task', ref: '' }).error);
});

test('a task ticked as soon as it was made wins nothing', () => {
  const w = Q.decide({}, {}, { kind: 'task', ref: 'g1/b', quick: true }, NOON, seq(0));
  assert.equal(w.tier, null);
  assert.match(w.why.join(), /as soon as it was made/);
});

test('beating the clock doubles the luck; a golden hour triples it', () => {
  const w = Q.decide({}, {}, { kind: 'block', ref: 'e1|2027-03-10', clock: true }, NOON, seq(0.9, 0.9, 0.9, 0.9));
  assert.equal(w.luck, 2);
  assert.equal(w.clock, true);
  const wins = { g: { id: 'g', at: NOON - 60000, kind: 'task', tier: 0, golden: NOON + 5 * 60000 } };
  const w2 = Q.decide(wins, {}, { kind: 'task', ref: 'x', clock: true }, NOON, seq(0.9, 0.9, 0.9, 0.9));
  assert.equal(w2.luck, 6);
});

test('a task put off three times is a boss: Legendary or better, five a day at most', () => {
  const moves = { 'g1/boss': 3 };
  const w = Q.decide({}, moves, { kind: 'task', ref: 'g1/boss' }, NOON, seq(0.99, 0.5, 0.5, 0.5));
  assert.equal(w.boss, true);
  assert.ok(w.tier >= 4);
  const wins = {};
  for (let i = 0; i < 5; i++) add(wins, { id: `b${i}`, at: NOON - 1000 * (i + 1), kind: 'task', tier: 4, boss: true });
  const sixth = Q.decide(wins, moves, { kind: 'task', ref: 'g1/boss' }, NOON, seq(0.99, 0.5));
  assert.ok(!sixth.boss);
  const s = Q.summary({}, { 'g1/boss': 3, 'g1/two': 2 });
  assert.deepEqual(Object.keys(s.bosses), ['g1/boss']);
});

test('pity: an Epic at least every 50 rolls', () => {
  const wins = {};
  for (let i = 0; i < 49; i++) add(wins, { id: `c${i}`, at: NOON - 86400000 * 2 + i, kind: 'task', tier: 0 });
  const w = Q.decide(wins, {}, { kind: 'task', ref: 'next' }, NOON, seq(0.999, 0.5, 0.5, 0.5));
  assert.ok(w.tier >= 3);
});

test('after 25 prizes in a day the luck drops; after 50 it rests', () => {
  const wins = {};
  for (let i = 0; i < 25; i++) add(wins, { id: `d${i}`, at: NOON - 3600000 + i, kind: 'task', tier: 0 });
  assert.equal(Q.decide(wins, {}, { kind: 'task', ref: 'x' }, NOON, seq(0.9)).luck, 0.25);
  for (let i = 25; i < 50; i++) add(wins, { id: `d${i}`, at: NOON - 3600000 + i, kind: 'task', tier: 0 });
  const rest = Q.decide(wins, {}, { kind: 'task', ref: 'y' }, NOON, seq(0.9));
  assert.equal(rest.tier, null);
});

test('sprints: 15 or 20 minutes, seen through, and back to back they raise the luck', () => {
  assert.ok(Q.decide({}, {}, { kind: 'sprint', minutes: 25, startedAt: NOON - 25 * 60000 }, NOON).error);
  assert.match(Q.decide({}, {}, { kind: 'sprint', minutes: 15, startedAt: NOON - 5 * 60000 }, NOON).error, /before its end/);
  const wins = {};
  let t = NOON;
  const luck = [];
  for (let i = 0; i < 5; i++) {
    const w = add(wins, Q.decide(wins, {}, { kind: 'sprint', minutes: 15, startedAt: t }, t + 15 * 60000, seq(0.9, 0.9, 0.9, 0.9)));
    luck.push(w.luck);
    t += 20 * 60000; // five minutes' rest between
  }
  assert.deepEqual(luck, [1, 1, 2, 2, 3]);
  // A long break ends the chain.
  const late = Q.decide(wins, {}, { kind: 'sprint', minutes: 15, startedAt: t + 3600000 }, t + 3600000 + 15 * 60000, seq(0.9));
  assert.equal(late.chain, 1);
});

test('the city: wins bring energy, jobs spend it, places open boss by boss, each foe has a weakness', () => {
  const none = Q.summary({}, {}, NOON, {});
  assert.equal(none.level, 1);
  assert.equal(none.energy, 0);
  assert.equal(none.go, 'auto');
  assert.deepEqual(none.places.map((p) => p.open), [true, false, false, false, false, false]);
  assert.equal(Q.job(0, 10).boss, true);
  assert.equal(Q.job(0, 1).realm, 'Warehouses');
  assert.equal(Q.job(1, 1).realm, 'The Sewers');
  assert.equal(Q.WEAK.boss, 'gun');
  assert.equal(Q.WEAK.rat, 'blade');
  assert.equal(Q.WEAK.thug, 'blunt');
  const wins = {};
  let t = NOON;
  for (let i = 0; i < 70; i++) add(wins, Q.decide(wins, {}, { kind: 'task', ref: `t${i}` }, (t += 2 * 3600000), seq(0.5, 0.1, 0.3, 0.6, 0.2)));
  const s = Q.summary(wins, {}, t, {});
  assert.ok(s.level > 5, `level ${s.level}`);
  assert.ok(s.jobs > 0 && s.cash > 0);
  assert.ok(s.energy <= Q.MAX_ENERGY);
  assert.ok(s.places[1].open, 'the Warehouses boss went down');
  // Shopping: not without the cash; a buy is owned for good and carried; the right weapon pays.
  assert.match(Q.act(wins, {}, { act: 'buy', item: 'magnum' }, t).error, /cash/);
  const acts = {};
  const buy = Q.act(wins, acts, { act: 'buy', item: 'switchblade' }, t);
  assert.ok(buy.id && !buy.error);
  acts[buy.id] = buy;
  const s2 = Q.summary(wins, {}, t, acts);
  assert.ok(s2.owned.includes('switchblade'));
  assert.equal(s2.weapon.key, 'switchblade');
  assert.deepEqual(Q.replay(wins, acts), Q.replay(wins, { ...acts }), 'the same record, the same city');
  // Sending the hero: only where it is open.
  const go = Q.act(wins, acts, { act: 'go', place: 0 }, t);
  acts[go.id] = go;
  assert.equal(Q.summary(wins, {}, t, acts).go, 0);
  assert.match(Q.act(wins, acts, { act: 'go', place: 5 }, t).error, /not open/);
});

test('the record: kept on the PC, shared with the phone, a boss beaten is a boss no longer', () => {
  const store = require('../src/main/store');
  store.save = () => {};
  store.data.questWins = {};
  store.data.questMoves = {};
  const quest = require('../src/main/quest');
  quest.moved('g1/x'); quest.moved('g1/x');
  assert.equal(quest.moved('g1/x'), 3);
  const res = quest.win({ kind: 'task', ref: 'g1/x', title: 'Taxes' });
  assert.ok(res.win.tier >= 4);
  assert.equal(store.data.questMoves['g1/x'], undefined);
  assert.equal(quest.win({ kind: 'task', ref: 'g1/x' }).dup, true);
  assert.throws(() => quest.win({ kind: 'sprint', minutes: 15, startedAt: Date.now() }), /before its end/);
  const sync = read('src/main/sync.js');
  assert.match(sync, /questWins: MAP, questMoves: MAP, questActs: MAP/);
  store.data.questActs = {};
  assert.throws(() => quest.act({ act: 'buy', item: 'cursed' }), /cash/, 'no cash, no sale');
  assert.equal(Object.keys(store.data.questActs).length, 0);
});

test('wired through: the window, the phone (and offline), the preview, the build', () => {
  const api = read('src/main/api.js');
  for (const name of ["quest: ()", "'quest:win'", "'quest:moved'", "'quest:act'"]) assert.ok(api.includes(name), name);
  for (const f of ['src/preload.js', 'src/renderer/remote.js', 'src/renderer/mock.js']) {
    const s = read(f);
    for (const fn of ['quest:', 'questWin:', 'questMoved:', 'questAct:']) assert.ok(s.includes(fn), `${f} ${fn}`);
  }
  assert.ok(read('src/renderer/remote.js').includes("'quest:win', 'quest:moved', 'quest:act',"));
  assert.ok(read('scripts/build-mobile.js').includes("'quest.js'"));
  const html = read('src/renderer/index.html');
  assert.ok(html.indexOf('quest.js') < html.indexOf('mock.js') && html.includes('id="quest"'));
  const app = read('src/renderer/app.js');
  for (const hook of ["kind: 'task', ref: t.id", "kind: 'block', ref:", "kind: 'craving'", "kind: 'unstick'", "kind: 'aar'", "kind: 'sprint'", 'questPutOff(t, was)', 'questSeen(tasks)']) assert.ok(app.includes(hook), hook);
});
