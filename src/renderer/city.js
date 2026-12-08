// The hero's city (1.159.0): the little world in the bottom-left corner that the prizes feed (quest.js has
// the rules; app.js owns the panel around it). Drawn in isometric 3D at 192 x 120 pixels and scaled up.
//
// Up top is the city: streets, cars, lit windows, rain some days. Underneath it is the underworld the hero
// clears, ten jobs to a place: the warehouses, the sewers, the mob lairs, the docks, the subway tunnels and the
// penthouses. The hero walks across town to the next place, goes in, and fights room by room; at the job it
// cannot win yet, it is beaten back, limps home to the safehouse, patches up and tries again. What the hero
// wears comes from the prizes: the colour of the jacket, the mask, the sneakers, the bat.
//
// Everything done in the calendar shows here too: coins and cash for any prize, a supply drop for Uncommon, a
// combo for Rare, lightning for Epic, a strike from the sky for Legendary, fireworks and gold rain beyond, and
// one for each kind of win (a sprint dashes, a block sets the sirens going, a boss task drops a mob boss to be
// knocked out of the picture).
(function () {
  const W = 192, H = 120;
  const N = 10, ROADS = [2, 7];
  const isRoad = (x, y) => ROADS.includes(x) || ROADS.includes(y);
  const inMap = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
  const SAFE = [2, 1];
  // The six places of the underworld, in the order the hero takes them (REALMS in quest.js): their doors on the street.
  const PLACES = [
    { name: 'Warehouses', door: [4, 2] },
    { name: 'The Sewers', door: [2, 8] },
    { name: 'Mob Lairs', door: [7, 4] },
    { name: 'The Docks', door: [8, 7] },
    { name: 'Subway Tunnels', door: [2, 4] },
    { name: 'Penthouse Row', door: [5, 7] },
  ];
  const placeOf = (floor) => Math.floor((Math.max(1, floor) - 1) / 10) % PLACES.length;
  const jobOf = (floor) => ((Math.max(1, floor) - 1) % 10) + 1;

  /** The street route between two road tiles: the tiles to walk, start excluded. */
  function route(from, to) {
    const key = (p) => p[0] * 100 + p[1];
    const prev = new Map([[key(from), null]]);
    const queue = [from];
    while (queue.length) {
      const p = queue.shift();
      if (p[0] === to[0] && p[1] === to[1]) break;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const n = [p[0] + dx, p[1] + dy];
        if (!inMap(...n) || !isRoad(...n) || prev.has(key(n))) continue;
        prev.set(key(n), p);
        queue.push(n);
      }
    }
    if (!prev.has(key(to))) return [];
    const out = [];
    for (let p = to; p && key(p) !== key(from); p = prev.get(key(p))) out.unshift(p);
    return out;
  }

  // ---- small helpers
  const rnd = (seed) => { let s = seed >>> 0 || 1; return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9 >>> 0) / 4294967296); };
  const hexRgb = (c) => { const n = parseInt(c.slice(1, 7), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const mix = (a, b, t) => { const x = hexRgb(a), y = hexRgb(b); return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')}`; };
  const shade = (c, f) => (f < 0 ? mix(c, '#000000', -f) : mix(c, '#ffffff', f));

  // The town: a height and a look for every tile that is not street. Seeded, so it is the same town every day.
  function buildTown() {
    const r = rnd(1590);
    const town = [];
    const COLORS = ['#3a3f5c', '#46405e', '#3b4d5c', '#4f4458', '#38485a', '#5a4a4a', '#3f3f4f'];
    for (let x = 0; x < N; x++) {
      town[x] = [];
      for (let y = 0; y < N; y++) {
        if (isRoad(x, y)) { town[x][y] = { kind: 'road' }; continue; }
        town[x][y] = { kind: 'block', h: r() < 0.3 ? 5 + Math.round(r() * 3) : 9 + Math.round(r() * 13), color: COLORS[Math.floor(r() * COLORS.length)], seed: Math.floor(r() * 1e9), antenna: r() < 0.3 };
      }
    }
    const set = (tiles, v) => { for (const [x, y] of tiles) town[x][y] = { ...town[x][y], ...v }; };
    const rect = (x0, y0, x1, y1) => { const o = []; for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) o.push([x, y]); return o; };
    set(rect(3, 0, 6, 1), { kind: 'warehouse', h: 9, color: '#5b5346', antenna: false });
    set(rect(0, 0, 1, 1), { kind: 'safehouse', h: 11, color: '#7a4638', antenna: false });
    set(rect(8, 3, 9, 4), { kind: 'club', h: 13, color: '#3b2547', antenna: false });
    set(rect(8, 8, 9, 9), { kind: 'water', h: 0 });
    set([[8, 8]], { kind: 'container', h: 5, color: '#a8443a' });
    set([[8, 9]], { kind: 'container', h: 5, color: '#3a6aa8' });
    set([[1, 4]], { kind: 'subway', h: 3, color: '#2f6b4a', antenna: false });
    set(rect(3, 3, 6, 6), { kind: 'park', h: 0 });
    set(rect(4, 4, 5, 5), { kind: 'tower', h: 34, color: '#2c3550', antenna: true });
    return town;
  }

  function create(canvas, opts = {}) {
    const Q = opts.Q;
    const tierColor = (i) => Q.TIERS[Math.max(0, Math.min(9, i ?? 0))].color;
    const doc = canvas.ownerDocument || document;
    const bufCanvas = doc.createElement('canvas');
    bufCanvas.width = W; bufCanvas.height = H;
    const b = bufCanvas.getContext('2d');
    const out = canvas.getContext('2d');
    const town = buildTown();
    const store = opts.store || { get: () => 0, set: () => {} };
    const today = new Date();
    const rainy = (today.getFullYear() * 372 + today.getMonth() * 31 + today.getDate()) % 4 === 0;

    // The view: the city uses small tiles, a room inside bigger ones.
    const V = { TW: 8, TH: 4, OX: 96, OY: 36 };
    const P = (x, y, z = 0) => [V.OX + (x - y) * V.TW, V.OY + (x + y) * V.TH - z];
    const R = (x, y, w, h, c) => { b.fillStyle = c; b.fillRect(Math.round(x), Math.round(y), w, h); };
    const poly = (pts, c) => { b.fillStyle = c; b.beginPath(); b.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) b.lineTo(pts[i][0], pts[i][1]); b.closePath(); b.fill(); };
    function box(x, y, w, d, h, color, z0 = 0) {
      poly([P(x, y + d, z0), P(x + w, y + d, z0), P(x + w, y + d, z0 + h), P(x, y + d, z0 + h)], shade(color, -0.15));
      poly([P(x + w, y + d, z0), P(x + w, y, z0), P(x + w, y, z0 + h), P(x + w, y + d, z0 + h)], shade(color, -0.4));
      poly([P(x, y, z0 + h), P(x + w, y, z0 + h), P(x + w, y + d, z0 + h), P(x, y + d, z0 + h)], shade(color, 0.12));
    }
    const tile = (x, y, c, w = 1, d = 1) => poly([P(x, y), P(x + w, y), P(x + w, y + d), P(x, y + d)], c);

    // ---- state
    const st = {
      q: null, shown: Math.max(0, Number(store.get()) || 0), floor: 1,
      place: 'city', goal: 'loc', hero: { x: SAFE[0], y: SAFE[1], path: [], dir: 1, walk: 0 },
      room: null, rest: 0, note: '', fade: 0, fadeFn: null, time: 0,
      fx: [], says: [], banners: [], shake: 0, flash: null, aura: null, shield: 0, police: 0, dawn: 0, dash: 0, tint: null, combo: 0, boss: null, glow: 0,
      cars: [0, 1, 2, 3].map((i) => ({ axis: i % 2 ? 'y' : 'x', line: ROADS[i >> 1], pos: i * 2.7, v: (i % 3 ? 1 : -1) * (1.1 + i * 0.25), color: ['#d94f4f', '#e8c547', '#4f8fd9', '#d9d9e0'][i] })),
      train: -20, sprint: false, stepRain: [],
    };
    st.floor = st.shown + 1;

    const canWin = () => !!st.q && st.floor <= st.q.floor;
    const save = () => store.set(st.shown);
    function goTo(target) { st.hero.path = route([Math.round(st.hero.x), Math.round(st.hero.y)], target); }
    function newRoom() {
      return { x: 0.3, y: 2.5, mode: 'walk', t: 0, foeHp: 1, hp: 1, blows: 0, swing: 0, stagger: 0, ko: 0, loot: false };
    }
    function startCity(goal) {
      st.place = 'city';
      st.goal = goal;
      goTo(goal === 'safe' ? SAFE : PLACES[placeOf(st.floor)].door);
    }
    function fadeTo(fn) { if (!st.fadeFn) { st.fadeFn = fn; st.fade = 0.001; } }
    function enter() { st.place = 'inside'; st.room = newRoom(); st.note = ''; }
    /** Where the hero starts: in the street on the way to a new place, or in the room of the job it is on. */
    function placeHero() {
      if (jobOf(st.floor) === 1) {
        const prev = st.floor > 1 ? PLACES[placeOf(st.floor - 1)].door : SAFE;
        st.hero.x = prev[0]; st.hero.y = prev[1];
        startCity('loc');
      } else enter();
    }
    placeHero();

    // ---- the record changes
    function set(q) {
      if (!q || !Number.isFinite(q.level)) return;
      const before = st.q;
      st.q = q;
      if (before && q.level > before.level) {
        st.banners.push({ text: `LEVEL ${q.level}`, sub: 'stronger', color: '#ffffff', t: 0, dur: 2.6 });
        st.fx.push({ k: 'beam', color: '#ffffff', t: 0, dur: 1.4 });
        burst(heroAt(), 18, '#ffffff', 40);
      }
      const power = (x) => Object.values(x?.gear || {}).reduce((s, it) => s + (it?.power || 0), 0);
      if (before && power(q) > power(before)) st.glow = 2.5;
      // Far behind (a week away, or a phone that had not seen the PC's wins): skip ahead, never more than a few jobs to watch.
      if (q.floor - st.shown > 6) {
        const from = st.shown + 1;
        st.shown = q.floor - 5;
        st.floor = st.shown + 1;
        save();
        st.note = `Cleared jobs ${from}–${st.shown}`;
        placeHero();
      } else if (st.shown > q.floor) {
        st.shown = q.floor; st.floor = st.shown + 1; save(); placeHero();
      } else if (st.place === 'city' && st.goal === 'rest' && canWin()) {
        st.note = 'Patched up: back to it';
        startCity('loc');
      }
    }

    // ---- what a win looks like
    function heroAt() {
      if (st.place === 'inside' && st.room) { useRoom(); return P(st.room.x, st.room.y); }
      useCity();
      return P(st.hero.x + 0.5, st.hero.y + 0.5);
    }
    const foeAt = () => { useRoom(); return P(FOE_X, 2.5); };
    function burst([x, y], n, color, speed = 30, up = 12) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, v = speed * (0.4 + Math.random() * 0.8);
        st.fx.push({ k: 'spark', x, y: y - up, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 10, t: 0, dur: 0.6 + Math.random() * 0.5, color });
      }
    }
    const say = (text, color, delay = 0, big = false) => { const [x, y] = heroAt(); st.says.push({ text, color, x, y: Math.max(22, y - (st.place === 'inside' ? 30 : 16)), t: -delay, dur: 1.6, big }); };

    function win(w) {
      if (!w) return;
      const t = w.tier;
      const col = t == null ? '#8a8a96' : tierColor(t);
      const [hx, hy] = heroAt();
      say(`+${w.xp} XP`, col);
      if (t == null) return;
      if (w.gold) say(`+$${w.gold}`, '#7dff9a', 0.35);
      // Coins for every prize: more for the rarer.
      for (let i = 0; i < 3 + t * 2; i++) st.fx.push({ k: 'coin', x: hx, y: hy - 8, vx: (Math.random() - 0.5) * 50, vy: -30 - Math.random() * 30, t: -i * 0.04, dur: 1.3, floor: hy + 2 });
      // What kind of win it was.
      if (w.kind === 'sprint') st.dash = 3;
      if (w.kind === 'block') { st.police = 3.2; say('Shift done', '#9fd8ff', 0.7); }
      if (w.kind === 'aar') st.dawn = 6;
      if (w.kind === 'craving') { st.shield = 8; say('Held the line', '#9fd8ff', 0.7); }
      if (w.kind === 'unstick') { st.fx.push({ k: 'ring', x: hx, y: hy, t: 0, dur: 0.8, color: '#ffffff', r: 40 }); say('Unstuck!', '#ffffff', 0.7); }
      // What tier.
      if (t >= 1) st.fx.push({ k: 'crate', x: hx + 12, y: -12, ground: hy, vy: 0, t: 0, dur: 3.4, color: col, item: w.item ? col : null, opened: false });
      if (t >= 2) st.combo = 1.1;
      if (t >= 3) { st.fx.push({ k: 'bolt', t: 0, dur: 0.45, color: col, seed: Math.random() * 1e9 }); st.flash = { color: col, t: 0, dur: 0.5 }; st.aura = { color: col, left: 12 }; }
      if (t >= 4) {
        st.fx.push({ k: 'beam', color: col, t: 0, dur: 1.5 });
        st.fx.push({ k: 'ring', x: hx, y: hy, t: 0, dur: 1.1, color: col, r: 90 });
        st.shake = Math.max(st.shake, 0.5);
        st.banners.push({ text: Q.TIERS[t].name.toUpperCase(), sub: w.item ? w.item.name : `$${w.gold}`, color: col, t: 0, dur: 3 });
      }
      if (t >= 5) for (let i = 0; i < t - 2; i++) st.fx.push({ k: 'rocket', x: 20 + Math.random() * (W - 40), y: H, vy: -70 - Math.random() * 30, t: -i * 0.35, dur: 2.6, top: 10 + Math.random() * 30, color: i % 2 ? col : tierColor(Math.max(0, t - 1 - i % 3)), done: false });
      if (t >= 6) { st.fx.push({ k: 'goldrain', t: 0, dur: 4.5 }); st.tint = { color: col, left: 20 }; st.shake = Math.max(st.shake, 0.9); }
      if (w.boss) st.boss = { t: 0 };
      if (w.golden) st.banners.push({ text: 'GOLDEN HOUR', sub: 'luck x3 for 10 minutes', color: '#ffd25a', t: -1, dur: 3 });
      // In a fight, a good prize lands a blow of its own (a job the hero cannot win yet only staggers).
      const r = st.room;
      if (st.place === 'inside' && r && r.mode === 'fight' && t >= 2) {
        r.stagger = 0.5;
        if (canWin()) r.foeHp = Math.max(0, r.foeHp - 0.25 * (t - 1));
        st.says.push({ text: 'CRIT!', color: col, x: foeAt()[0], y: foeAt()[1] - 34, t: -0.3, dur: 1.2, big: true });
      }
    }

    // ---- moving on
    const FOE_X = 5.2, BLOW = 0.5;
    function step(dt) {
      st.time += dt;
      if (st.fade) {
        st.fade += dt * 2.6;
        if (st.fade >= 1 && st.fadeFn) { const f = st.fadeFn; st.fadeFn = null; f(); }
        if (st.fade >= 2) st.fade = 0;
      }
      st.shake = Math.max(0, st.shake - dt);
      st.shield = Math.max(0, st.shield - dt);
      st.police = Math.max(0, st.police - dt);
      st.dawn = Math.max(0, st.dawn - dt);
      st.dash = Math.max(0, st.dash - dt);
      st.combo = Math.max(0, st.combo - dt);
      st.glow = Math.max(0, st.glow - dt);
      if (st.aura && (st.aura.left -= dt) <= 0) st.aura = null;
      if (st.tint && (st.tint.left -= dt) <= 0) st.tint = null;
      if (st.flash && (st.flash.t += dt) > st.flash.dur) st.flash = null;
      if (st.boss && (st.boss.t += dt) > 2.4) st.boss = null;
      for (const c of st.cars) { c.pos += c.v * dt; if (c.pos > N + 1) c.pos = -1; if (c.pos < -1) c.pos = N + 1; }
      st.train += dt * 14; if (st.train > 40) st.train = -30;
      if (st.q && !st.fadeFn) (st.place === 'city' ? stepCity : stepRoom)(dt);
      stepFx(dt);
    }
    function stepCity(dt) {
      const h = st.hero;
      const speed = (st.sprint || st.dash ? 4.2 : 2.6) * dt;
      if (st.goal === 'rest') {
        st.rest += dt;
        if (st.rest > 30 || canWin()) { st.note = canWin() ? 'Patched up: back to it' : 'Trying again'; startCity('loc'); }
        return;
      }
      const next = h.path[0];
      if (!next) {
        if (st.goal === 'safe') { st.goal = 'rest'; st.rest = 0; st.note = `Patching up · +${st.q.shortBy}% needed`; return; }
        fadeTo(enter);
        return;
      }
      const dx = next[0] - h.x, dy = next[1] - h.y, dist = Math.hypot(dx, dy);
      if (dx - dy) h.dir = dx - dy > 0 ? 1 : -1;
      h.walk += dt;
      if (dist <= speed) { h.x = next[0]; h.y = next[1]; h.path.shift(); } else { h.x += (dx / dist) * speed; h.y += (dy / dist) * speed; }
    }
    function stepRoom(dt) {
      const r = st.room;
      if (!r) return;
      r.t += dt;
      r.swing = Math.max(0, r.swing - dt * 3);
      r.stagger = Math.max(0, r.stagger - dt);
      const speed = (st.sprint || st.dash ? 2.4 : 1.5) * dt;
      const foe = Q.monster(st.floor);
      if (r.mode === 'walk') {
        r.x = Math.min(FOE_X - 0.9, r.x + speed);
        if (r.x >= FOE_X - 0.9) { r.mode = 'fight'; r.t = 0; r.blows = 0; }
      } else if (r.mode === 'fight') {
        const f = Q.fight(st.q, foe);
        const blows = Math.min(6, Math.max(2, f.blows));
        if (r.foeHp <= 0) { r.mode = 'ko'; r.t = 0; return; }
        if (r.t > BLOW) {
          r.t = 0; r.blows++; r.swing = 1; r.stagger = 0.2;
          const [fx, fy] = foeAt();
          st.says.push({ text: String(Math.round(f.dealt)), color: '#ffffff', x: fx + 4, y: fy - 30, t: 0, dur: 0.8 });
          if (canWin()) {
            r.foeHp = Math.max(0, r.foeHp - 1 / blows);
            r.hp = Math.max(0.2, 1 - (f.taken / Math.max(1, st.q.hp)) * (r.blows / blows));
          } else {
            r.foeHp = Math.max(0.15, r.foeHp - 1 / (blows * 2.5));
            r.hp = Math.max(0, 1 - r.blows / 4);
            if (r.hp <= 0) { r.mode = 'beaten'; r.t = 0; st.note = `${foe.boss ? 'The boss' : 'Job ' + jobOf(st.floor)}: +${st.q.shortBy}% power needed`; }
          }
        }
      } else if (r.mode === 'ko') {
        if (!r.loot) { r.loot = true; burst(foeAt(), 14, '#ffd25a', 28, 14); st.says.push({ text: foe.boss ? 'BOSS DOWN' : 'KO', color: '#ffd25a', x: foeAt()[0], y: foeAt()[1] - 36, t: 0, dur: 1.2, big: foe.boss }); }
        if (r.t > 1.1) { r.mode = 'exit'; r.t = 0; }
      } else if (r.mode === 'exit') {
        if (r.x < 7.5) r.x = Math.min(7.5, r.x + speed);
        else r.y = Math.max(0.2, r.y - speed);
        if (r.y <= 0.2) {
          st.shown = st.floor; save();
          st.floor++;
          if (jobOf(st.floor) === 1) {
            fadeTo(() => { const d = PLACES[placeOf(st.floor - 1)].door; st.hero.x = d[0]; st.hero.y = d[1]; st.note = `${PLACES[placeOf(st.floor - 1)].name} cleared`; startCity('loc'); });
          } else fadeTo(enter);
          r.mode = 'gone';
        }
      } else if (r.mode === 'beaten') {
        r.x = Math.max(0.3, r.x - dt * 2.5);
        if (r.t > 1.4) { r.mode = 'gone'; fadeTo(() => { const d = PLACES[placeOf(st.floor)].door; st.hero.x = d[0]; st.hero.y = d[1]; startCity('safe'); }); }
      }
    }
    function stepFx(dt) {
      for (const p of st.fx) {
        p.t += dt;
        if (p.t < 0) continue;
        if (p.k === 'spark') { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 50 * dt; }
        if (p.k === 'coin') { p.x += p.vx * dt; p.y = Math.min(p.floor, p.y + p.vy * dt); p.vy += 140 * dt; if (p.y >= p.floor) { p.vx *= 0.8; p.vy = -p.vy * 0.35; } }
        if (p.k === 'crate') {
          if (p.y < p.ground) { p.vy = Math.min(p.vy + 60 * dt, 26); p.y = Math.min(p.ground, p.y + p.vy * dt); }
          else if (!p.opened && p.t > 1.6) { p.opened = true; burst([p.x, p.y], 16, p.color, 30, 4); if (p.item) st.fx.push({ k: 'item', x: p.x, y: p.y - 6, t: 0, dur: 1.4, color: p.item }); }
        }
        if (p.k === 'item') { const [hx, hy] = heroAt(); const k = Math.min(1, Math.max(0, (p.t - 0.6) / 0.8)); p.dx = (hx - p.x) * k; p.dy = (hy - 12 - p.y) * k - Math.sin(Math.min(1, p.t / 0.6) * Math.PI / 2) * 10; if (p.t > 1.35 && !p.hit) { p.hit = true; st.glow = 2; } }
        if (p.k === 'rocket' && !p.done) { p.y += p.vy * dt; if (p.y <= p.top) { p.done = true; burst([p.x, p.y], 26, p.color, 38, 0); burst([p.x, p.y], 10, '#ffffff', 22, 0); } }
        if (p.k === 'goldrain' && p.t < p.dur - 1) for (let i = 0; i < 3; i++) st.fx.push({ k: 'drop', x: Math.random() * W, y: -2, t: 0, dur: 1.6, vy: 60 + Math.random() * 40 });
        if (p.k === 'drop') p.y += p.vy * dt;
      }
      st.fx = st.fx.filter((p) => p.t < p.dur && st.fx.length < 900);
      for (const s of st.says) s.t += dt;
      st.says = st.says.filter((s) => s.t < s.dur);
      for (const x of st.banners) x.t += dt;
      st.banners = st.banners.filter((x) => x.t < x.dur);
    }

    // ---- drawing: the city
    function useCity() { V.TW = 8; V.TH = 4; V.OX = 96; V.OY = 36; }
    function useRoom() { V.TW = 12; V.TH = 6; V.OX = 70; V.OY = 46; }
    function sky(time) {
      const hr = new Date().getHours() + new Date().getMinutes() / 60;
      const day = hr >= 8 && hr < 17, dusk = (hr >= 17 && hr < 20) || (hr >= 6 && hr < 8);
      const top = day ? '#2d5c8f' : dusk ? '#2a2350' : '#070914', low = day ? '#7fb3d9' : dusk ? '#d9734f' : '#1d1838';
      const g = b.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, top); g.addColorStop(1, low);
      b.fillStyle = g; b.fillRect(0, 0, W, H);
      if (!day) {
        for (let i = 0; i < 26; i++) { const tw = Math.sin(time * 2 + i * 7) > 0.6 ? '#ffffff' : '#9a9ab8'; R((i * 37) % W, (i * 13) % 40, 1, 1, tw); }
        R(160, 8, 5, 5, '#f2ecd0'); R(162, 8, 3, 3, top);
      }
      // The far skyline.
      for (let i = 0; i < 24; i++) {
        const w = 6 + (i * 5) % 9, h = 14 + (i * 23) % 26, x = i * 9 - 4;
        R(x, 58 - h, w, h + 10, day ? '#5a7892' : '#141530');
        if (!day) for (let k = 0; k < 4; k++) if ((i * 7 + k * 3) % 5 === 0) R(x + 1 + (k * 2) % (w - 2), 60 - h + k * 3, 1, 1, '#f5d58a');
      }
      // The ground the town stands on.
      R(0, 58, W, H - 58, day ? '#3d4250' : '#101018');
      useCity();
      poly([P(-0.4, -0.4), P(N + 0.4, -0.4), P(N + 0.4, N + 0.4), P(-0.4, N + 0.4)], day ? '#5a5f6b' : '#24242e');
      return { day, dusk };
    }
    function drawCity(time) {
      useCity();
      const light = sky(time);
      const night = !light.day;
      // Ground first: streets, sidewalks, the park, the water.
      for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) {
        const t = town[x][y];
        if (t.kind === 'road') {
          tile(x, y, '#2a2a33');
          const iX = ROADS.includes(x), iY = ROADS.includes(y);
          if (iX && iY) { for (let k = 0; k < 4; k++) { const [a, c] = P(x + 0.2 + k * 0.2, y + 0.1); R(a, c, 1, 1, '#8a8a96'); } }
          else if (iY) { const [a, c] = P(x + 0.5, y + 0.5); R(a - 1, c, 3, 1, '#c9a646'); }
          else { const [a, c] = P(x + 0.5, y + 0.5); R(a - 1, c, 3, 1, '#c9a646'); }
        } else if (t.kind === 'water') {
          tile(x, y, '#13324d');
          const [a, c] = P(x + 0.5, y + 0.5); R(a - 3 + Math.round(Math.sin(time * 2 + x) * 2), c, 4, 1, '#3f7aa8');
        } else if (t.kind === 'park') tile(x, y, light.day ? '#3f6b3a' : '#1f3a24');
        else tile(x, y, '#4a4a55');
      }
      // The manhole to the sewers, steaming.
      { const [a, c] = P(PLACES[1].door[0] + 0.5, PLACES[1].door[1] + 0.5); R(a - 2, c - 1, 5, 2, '#111'); for (let i = 0; i < 3; i++) { const k = (time * 0.6 + i / 3) % 1; b.globalAlpha = 0.35 * (1 - k); R(a - 2 + Math.sin(time + i) * 2, c - 4 - k * 14, 4, 3, '#d8d8e0'); b.globalAlpha = 1; } }
      // Everything standing, back to front: buildings, trees, cars, the hero.
      const items = [];
      const hero = st.hero;
      const heroD = hero.x + hero.y + 1;
      for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) {
        const t = town[x][y];
        if (t.kind === 'block' || t.kind === 'warehouse' || t.kind === 'safehouse' || t.kind === 'club' || t.kind === 'container' || t.kind === 'subway' || t.kind === 'tower') items.push({ d: x + y + 1, draw: () => building(x, y, t, time, night, heroD) });
        if (t.kind === 'park' && (x + y) % 2 === 0) items.push({ d: x + y + 1, draw: () => { const [a, c] = P(x + 0.5, y + 0.5); R(a, c - 5, 1, 5, '#4a3424'); R(a - 2, c - 9, 5, 5, light.day ? '#4f8f45' : '#2c5a33'); } });
      }
      for (const c of st.cars) {
        const [x, y] = c.axis === 'x' ? [c.pos, c.line + 0.5] : [c.line + 0.5, c.pos];
        items.push({ d: x + y, draw: () => car(x, y, c, night) });
      }
      // Street lights on the corners.
      for (const x of ROADS) for (const y of ROADS) items.push({ d: x + y + 0.2, draw: () => { const [a, c] = P(x + 0.05, y + 0.05); R(a, c - 12, 1, 12, '#555'); R(a - 1, c - 13, 3, 1, night ? '#ffe9a8' : '#888'); if (night) { b.globalAlpha = 0.12; poly([[a, c - 12], [a - 8, c + 2], [a + 8, c + 2]], '#ffe9a8'); b.globalAlpha = 1; } } });
      // The place the hero is headed for: a marker over its door.
      const goalDoor = st.goal === 'safe' || st.goal === 'rest' ? SAFE : PLACES[placeOf(st.floor)].door;
      items.push({ d: 99, draw: () => { const [a, c] = P(goalDoor[0] + 0.5, goalDoor[1] + 0.5); const bob = Math.round(Math.sin(time * 5) * 2); R(a - 1, c - 22 + bob, 3, 3, st.goal === 'loc' ? '#ff5c6c' : '#4fd18b'); R(a, c - 19 + bob, 1, 2, st.goal === 'loc' ? '#ff5c6c' : '#4fd18b'); } });
      items.push({ d: heroD, draw: () => drawHero(...P(hero.x + 0.5, hero.y + 0.5), 1, hero.dir, st.goal === 'rest' ? 'sit' : hero.path.length ? 'walk' : 'stand', time) });
      items.sort((a, c) => a.d - c.d);
      for (const it of items) it.draw();
      // Rain, some days.
      if (rainy) { b.globalAlpha = 0.35; for (let i = 0; i < 60; i++) { const x = (i * 29 + time * 40) % (W + 20) - 10, y = (i * 17 + time * 120) % H; R(x, y, 1, 3, '#9fb6d9'); } b.globalAlpha = 1; }
      if (st.goal === 'rest') { const [a, c] = P(SAFE[0] + 0.5, SAFE[1] + 0.5); if (Math.floor(time * 2) % 2) R(a + 5, c - 16, 2, 2, '#ffffff'); }
    }
    function building(x, y, t, time, night, heroD) {
      // A building in front of the hero lets it be seen through.
      const [hx, hy] = P(st.hero.x + 0.5, st.hero.y + 0.5);
      const [bx, by] = P(x + 0.5, y + 0.5);
      const hides = st.place === 'city' && x + y + 1 > heroD && Math.abs(hx - bx) < 14 && hy < by + 4 && hy > by - t.h - 14;
      if (hides) b.globalAlpha = 0.35;
      box(x, y, 1, 1, t.h, t.color);
      const lit = (k) => night ? ((t.seed >> k) & 3) !== 0 && !(Math.floor(time * 0.2 + k) % 23 === 0 && k % 5 === 0) : false;
      const win = night ? '#f5d58a' : '#8fb3cf', dark = shade(t.color, -0.5);
      if (t.kind === 'block' || t.kind === 'tower' || t.kind === 'safehouse') {
        let k = 0;
        for (let z = 4; z < t.h - 2; z += 5) for (const u of [0.25, 0.65]) {
          const [a, c] = P(x + u, y + 1, z); R(a, c - 2, 1, 2, lit(k++) ? win : dark);
          const [a2, c2] = P(x + 1, y + 1 - u, z); R(a2, c2 - 2, 1, 2, lit(k++) ? shade(win, -0.2) : dark);
        }
      }
      if (t.kind === 'warehouse') { for (let u = 0.1; u < 1; u += 0.3) { const [a, c] = P(x + u, y + 1, 1); R(a, c - 7, 1, 7, shade(t.color, -0.3)); } if (x === 4 && y === 1) { const [a, c] = P(x + 0.3, y + 1); R(a, c - 6, 5, 6, '#2a2620'); } }
      if (t.kind === 'safehouse' && x === 1 && y === 1) { const [a, c] = P(x + 1, y + 0.4); R(a - 1, c - 5, 2, 5, '#2a1a14'); R(a - 3, c - 9, 5, 2, '#4fd18b'); }
      if (t.kind === 'club' && x === 8 && y === 4) { const on = Math.sin(time * 9) > -0.7; const [a, c] = P(x, y + 0.5, 8); R(a - 6, c - 3, 7, 3, on ? '#ff4fa3' : '#5a2040'); R(a - 6, c + 1, 7, 1, on ? '#9f5cff' : '#30204a'); }
      if (t.kind === 'subway') { const [a, c] = P(x + 0.5, y + 0.5, t.h); R(a - 2, c - 4, 5, 3, '#3fd08a'); R(a - 1, c - 3, 3, 1, '#0b2a1a'); }
      if (t.kind === 'tower' && x === 4 && y === 4) { const [a, c] = P(x + 1, y + 1, t.h); R(a - 1, c - 6, 2, 6, '#ffd25a'); if (Math.floor(time * 1.5) % 2) R(a - 1, c - 8, 2, 2, '#ff3d3d'); }
      if (t.antenna && t.kind === 'block') { const [a, c] = P(x + 0.5, y + 0.5, t.h); R(a, c - 5, 1, 5, '#777'); if (Math.floor(time + x) % 3 === 0) R(a, c - 6, 1, 1, '#ff3d3d'); }
      b.globalAlpha = 1;
    }
    function car(x, y, c, night) {
      const [a, d] = P(x, y);
      R(a - 3, d - 3, 7, 3, c.color); R(a - 2, d - 5, 5, 2, shade(c.color, -0.3)); R(a - 1, d - 5, 2, 1, '#9fd8ff');
      const front = c.v > 0 ? 1 : -1;
      if (night) { R(front > 0 ? a + 3 : a - 3, d - 2, 1, 1, '#fff5c0'); b.globalAlpha = 0.18; R(front > 0 ? a + 4 : a - 9, d - 3, 6, 3, '#fff5c0'); b.globalAlpha = 1; }
      R(a - 3, d, 2, 1, '#111'); R(a + 2, d, 2, 1, '#111');
    }

    // ---- drawing: a room of the underworld
    const ROOM_LOOK = [
      { floor: '#4a4a50', alt: '#434349', wall: '#5b5346', wall2: '#4c463b', light: '#ffd58a' },   // Warehouses
      { floor: '#2f3b36', alt: '#2a3530', wall: '#3b4a42', wall2: '#33413a', light: '#7dffb0' },   // The Sewers
      { floor: '#3a1c22', alt: '#331820', wall: '#2a1a2e', wall2: '#231628', light: '#ff4fa3' },   // Mob Lairs
      { floor: '#5a4630', alt: '#52402b', wall: '#2a3a4a', wall2: '#22313f', light: '#9fd8ff' },   // The Docks
      { floor: '#55555c', alt: '#4d4d54', wall: '#d8d8d0', wall2: '#c4c4bc', light: '#3fd08a' },   // Subway Tunnels
      { floor: '#d8d4cc', alt: '#c9c3b8', wall: '#1a2440', wall2: '#141c33', light: '#ffd25a' },   // Penthouse Row
    ];
    const wallQuad = (x0, y0, x1, y1, z0, z1, c) => poly([P(x0, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y0, z1)], c);
    function drawRoom(time) {
      const pi = placeOf(st.floor), L = ROOM_LOOK[pi], r = st.room;
      b.fillStyle = '#060608'; b.fillRect(0, 0, W, H);
      useRoom();
      const WH = 40;
      // Back walls, then the floor.
      wallQuad(0, 0, 8, 0, 0, WH, L.wall);
      wallQuad(0, 4, 0, 0, 0, WH, L.wall2);
      for (let x = 0; x < 8; x++) for (let y = 0; y < 4; y++) tile(x, y, (x + y) % 2 ? L.floor : L.alt);
      // The doors: in on the left, out at the back.
      wallQuad(0, 3, 0, 2, 0, 18, '#0b0b0e');
      wallQuad(7, 0, 8, 0, 0, 18, '#0b0b0e');
      { const [a, c] = P(7.5, 0, 20); R(a - 3, c - 3, 6, 3, '#3fd08a'); }
      const items = [];
      props(pi, L, time, items);
      // The bad guy, then the hero.
      const foe = Q.monster(st.floor);
      if (r && r.mode !== 'gone' || r?.mode === 'gone') {
        const ko = r.mode === 'ko' || r.mode === 'exit' || r.mode === 'gone';
        if (!(ko && r.t > 0.9 && r.mode !== 'ko')) items.push({ d: FOE_X + 2.5, draw: () => drawFoe(foe, ...P(FOE_X + (r.stagger ? 0.12 : 0), 2.5), 2, ko, r.swing > 0.6, time, L) });
        items.push({ d: r.x + r.y, draw: () => drawHero(...P(r.x, r.y), 2, 1, r.mode === 'fight' && r.swing > 0.4 || st.combo > 0 && Math.floor(st.combo * 10) % 3 === 0 ? 'swing' : r.mode === 'beaten' ? 'hurt' : r.mode === 'ko' ? 'cheer' : r.mode === 'fight' ? 'stand' : 'walk', time) });
      }
      items.sort((a, c) => a.d - c.d);
      for (const it of items) it.draw();
      // Light from the ceiling.
      for (const lx of [2, 5]) { const [a, c] = P(lx, 1.5, WH); b.globalAlpha = 0.07; poly([[a - 1, c], [a + 1, c], [a + 18, c + 56], [a - 18, c + 56]], L.light); b.globalAlpha = 1; R(a - 2, c, 5, 2, '#222'); R(a - 1, c + 2, 3, 1, L.light); }
      if (r && (r.mode === 'fight' || r.mode === 'beaten')) {
        const [fx, fy] = P(FOE_X, 2.5), [hx, hy] = P(r.x, r.y);
        R(fx - 8, fy - 38, 16, 2, '#00000099'); R(fx - 8, fy - 38, Math.round(16 * r.foeHp), 2, '#ff5c6c');
        R(hx - 7, hy - 32, 14, 2, '#00000099'); R(hx - 7, hy - 32, Math.round(14 * r.hp), 2, '#4fd18b');
      }
    }
    function props(pi, L, time, items) {
      const crate = (x, y, h, z = 0, c = '#8a6a42') => items.push({ d: x + y + 0.8, draw: () => { box(x, y, 0.8, 0.8, h, c, z); const [a, d] = P(x + 0.4, y + 0.8, z + h / 2); R(a - 1, d - 1, 3, 1, shade(c, -0.35)); } });
      if (pi === 0) {
        crate(0.2, 0.2, 10); crate(0.2, 0.2, 10, 10); crate(1.1, 0.2, 10); crate(2.4, 0.3, 10, 0, '#6e5a3c'); crate(5.6, 0.2, 10); crate(5.6, 0.2, 10, 10, '#6e5a3c');
        items.push({ d: 0, draw: () => { for (let x = 0; x < 8; x += 0.5) { const [a, c] = P(x, 1.7); R(a, c, 3, 1, Math.floor(x * 2) % 2 ? '#c9a646' : '#222'); } } });
      } else if (pi === 1) {
        items.push({ d: 0, draw: () => { for (let x = 0; x < 8; x++) { tile(x, 3.3, '#1f4a52', 1, 0.7); const [a, c] = P(x + 0.5, 3.6); R(a - 3 + Math.round(Math.sin(time * 3 + x) * 2), c, 4, 1, '#5fb3b0'); } } });
        items.push({ d: 0, draw: () => { wallQuad(0, 0, 8, 0, 26, 28, '#2a5a3a'); wallQuad(0, 0, 8, 0, 31, 33, '#244d33'); const [a, c] = P(3, 0, 26); R(a, c, 2, 26, '#2a5a3a'); const k = (time * 0.8) % 1; R(a, c + 26 + k * 30, 1, 2, '#7dffb0'); } });
      } else if (pi === 2) {
        items.push({ d: 0, draw: () => { tile(0, 2.1, '#7a1a2a', 8, 0.8); const on = Math.sin(time * 7) > -0.8; const [a, c] = P(3.5, 0, 30); R(a - 8, c - 2, 16, 4, on ? '#ff4fa3' : '#4a1a33'); R(a - 6, c - 1, 12, 2, on ? '#ffd1ea' : '#3a1428'); } });
        for (const [x, y] of [[1.2, 0.6], [3.4, 0.6], [6.0, 0.8], [1.4, 3.4], [4.6, 3.4]]) items.push({ d: x + y + 0.6, draw: () => { box(x, y, 0.6, 0.6, 7, '#2a1a1a'); const [a, c] = P(x + 0.3, y + 0.3, 8); R(a, c - 2, 1, 2, '#ffd25a'); } });
      } else if (pi === 3) {
        items.push({ d: 0, draw: () => { for (let x = 0; x < 8; x += 0.5) { const [a, c] = P(x, 0); R(a, c - 30, 1, 30, '#3a4a5a'); } wallQuad(0, 0, 8, 0, 29, 30, '#5a6a7a'); } });
        for (const [x, c] of [[0.2, '#a8443a'], [2.0, '#3a6aa8'], [4.0, '#3a8a5a']]) items.push({ d: x + 1.2, draw: () => { box(x, 0.2, 1.6, 0.9, 18, c); for (let k = 0.2; k < 1.6; k += 0.3) { const [a, d] = P(x + k, 1.1, 2); R(a, d - 14, 1, 14, shade(c, -0.3)); } } });
      } else if (pi === 4) {
        items.push({ d: 0, draw: () => { tile(0, 0, '#1a1a1e', 8, 1.2); for (const y of [0.4, 0.8]) for (let x = 0; x < 8; x += 0.25) { const [a, c] = P(x, y); R(a, c, 2, 1, '#8a8a96'); } for (let x = 0; x < 8; x += 0.5) { const [a, c] = P(x, 1.2); R(a, c, 3, 1, '#e8c547'); } wallQuad(0, 0, 8, 0, 14, 17, '#2f8a5a'); } });
        items.push({ d: 1, draw: () => { const tx = st.train; if (tx > -12 && tx < 20) { box(tx * 0.5 - 4, 0.15, 6, 0.9, 20, '#9aa0aa'); for (let k = 0; k < 6; k += 0.6) { const x = tx * 0.5 - 4 + k; if (x < 0 || x > 8) continue; const [a, c] = P(x, 1.05, 12); R(a, c - 4, 3, 4, '#fff2b0'); } } } });
      } else {
        items.push({ d: 0, draw: () => { for (let x = 0.5; x < 8; x += 1.5) { const [a, c] = P(x, 0, 8); for (let k = 0; k < 6; k++) R(a + 2 + (k * 3) % 8, c - 22 + k * 4, 1, 1, '#f5d58a'); } const [a, c] = P(4, 2, 38); for (let k = -3; k <= 3; k++) R(a + k * 3, c + Math.abs(k), 1, 2, Math.sin(time * 3 + k) > 0 ? '#ffd25a' : '#fff2b0'); } });
        for (const [x, y] of [[0.4, 0.3], [2.6, 0.3]]) items.push({ d: x + y + 0.8, draw: () => box(x, y, 1.4, 0.6, 6, '#e8e4dc') });
        items.push({ d: 7, draw: () => { box(6.3, 0.3, 0.5, 0.5, 6, '#7a5a3a'); const [a, c] = P(6.55, 0.55, 6); R(a - 3, c - 7, 7, 7, '#3f8a45'); } });
      }
    }

    // ---- the people (all simple sprites; s is how big a pixel is)
    function person(x, y, s, dir, o, pose, time) {
      const bw = o.wide ? 7 : 5, half = Math.floor(bw / 2);
      const r = (dx, dy, w, h, c) => { if (!c) return; const X = dir > 0 ? dx : -dx - w; b.fillStyle = o.flash || c; b.fillRect(Math.round(x + X * s), Math.round(y + dy * s), w * s, h * s); };
      const walk = pose === 'walk' ? Math.floor(time * 8) % 2 : 0;
      if (pose === 'sit') {
        r(-half, -3, bw + 2, 3, o.legs); r(-half + bw, -1, 3, 1, o.shoes);
        r(-half, -8, bw, 5, o.top);
      } else {
        r(-half, -4, 2, 4 - walk, o.legs); r(-half + bw - 2, -4, 2, 3 + walk, o.legs);
        r(-half, -1 - (walk ? 1 : 0), 3, 1, o.shoes); r(-half + bw - 2, -1 + (walk ? 0 : 0), 3, 1, o.shoes);
        r(-half, -9, bw, 5, o.top);
        if (o.coat) r(-half, -4, bw, 2, o.top);
      }
      const top = pose === 'sit' ? 1 : 0;
      if (o.shirt) { r(0, -9 + top, 1, 4, o.shirt); if (o.tie) r(0, -8 + top, 1, 2, o.tie); }
      // Arms: the front one holds whatever it holds.
      const arm = pose === 'cheer' ? -13 : -9;
      r(-half - 1, -9 + top, 1, 4, o.top); r(-half - 1, -5 + top, 1, 1, o.skin);
      r(-half + bw, arm + top, 1, 4, o.top); r(-half + bw, arm + 4 + top, 1, 1, o.skin);
      // Head.
      r(-2, -13 + top, 4, 4, o.skin);
      r(1, -11 + top, 1, 1, o.eye || '#111');
      if (o.hair) r(-2, -13 + top, 4, 1, o.hair);
      if (o.mohawk) r(-1, -15 + top, 2, 2, o.mohawk);
      if (o.hood) { r(-2, -14 + top, 4, 1, o.hood); r(-3, -13 + top, 1, 4, o.hood); }
      if (o.mask) { r(-2, -11 + top, 4, 1, o.mask); r(1, -11 + top, 1, 1, '#ffffff'); }
      if (o.shades) { r(-1, -11 + top, 3, 1, '#0a0a0a'); }
      if (o.hat) { r(-3, -13 + top, 7, 1, o.hat); r(-2, -15 + top, 5, 2, o.hat); if (o.band) r(-2, -14 + top, 5, 1, o.band); }
      if (o.cigar && pose !== 'hurt') { r(2, -10 + top, 2, 1, '#8a6a42'); if (Math.sin(time * 3) > 0) r(4, -10 + top, 1, 1, '#ff7a3d'); }
      if (o.chain) r(-1, -8 + top, 3, 1, '#ffd25a');
      if (o.gadget && Math.floor(time * 3) % 2) r(-half, -5, 1, 1, o.gadget);
      // The weapon.
      if (o.weapon) {
        const fx = -half + bw;
        if (pose === 'swing') { r(fx + 1, -8, 7, 1, o.weapon); r(fx + 1, -7, 1, 1, '#3a2a1a'); }
        else if (pose === 'cheer') r(fx, -19, 1, 7, o.weapon);
        else if (pose !== 'sit') r(fx + 1, -13, 1, 7, o.weapon);
      }
    }
    function beast(x, y, s, dir, o, time) {
      const r = (dx, dy, w, h, c) => { const X = dir > 0 ? dx : -dx - w; b.fillStyle = o.flash || c; b.fillRect(Math.round(x + X * s), Math.round(y + dy * s), w * s, h * s); };
      const k = Math.floor(time * 8) % 2;
      if (o.dog) {
        r(-4, -6, 8, 3, o.body); r(3, -9, 3, 3, o.body); r(6, -8, 1, 1, '#111'); r(3, -10, 1, 1, o.body); r(4, -8, 1, 1, '#ff3d3d');
        r(2, -6, 1, 1, '#c0c0c0'); r(-5, -7 + k, 1, 2, o.body);
        for (const lx of [-4, -2, 1, 3]) r(lx, -3, 1, 3 - ((lx + k) % 2 ? 1 : 0), shade(o.body, -0.2));
      } else {
        r(-4, -4, 7, 3, o.body); r(3, -4, 2, 2, o.body); r(5, -3, 1, 1, '#ff9ab0'); r(3, -4, 1, 1, '#ff3d3d'); r(2, -5, 1, 1, o.body);
        r(-7, -2 + k, 3, 1, '#ff9ab0');
        for (const lx of [-3, 1]) r(lx, -1, 1, 1, shade(o.body, -0.3));
      }
    }
    function heroLook() {
      const g = st.q?.gear || {};
      const tc = (slot, plain) => (g[slot] ? tierColor(g[slot].tier) : plain);
      return { skin: '#e0b48c', top: tc('armor', '#3b4a63'), legs: '#23232b', shoes: tc('boots', '#d9d9d9'), hood: tc('helm', '#2b2b33'), mask: '#101014', weapon: tc('weapon', '#b08a5a'), gadget: g.charm ? tierColor(g.charm.tier) : null };
    }
    function drawHero(x, y, s, dir, pose, time) {
      const look = heroLook();
      // Glows: an Epic's aura, new gear, the shield of a craving beaten.
      if (st.aura || st.glow) { b.globalAlpha = 0.25 + 0.15 * Math.sin(time * 8); b.fillStyle = st.aura?.color || '#ffffff'; b.beginPath(); b.ellipse(x, y - 7 * s, 6 * s, 9 * s, 0, 0, Math.PI * 2); b.fill(); b.globalAlpha = 1; }
      if (st.dash || st.sprint) { b.globalAlpha = 0.25; for (let i = 1; i <= 3; i++) person(x - dir * i * 3 * s, y, s, dir, { ...look, flash: '#9fd8ff' }, 'walk', time); b.globalAlpha = 1; }
      person(x, y, s, dir, look, pose, time);
      if (st.combo > 0 && s > 1) { b.globalAlpha = 0.8; b.strokeStyle = '#ffffff'; b.lineWidth = 1; b.beginPath(); b.arc(x + dir * 8 * s, y - 8 * s, 6 * s, -1.2 + st.combo * 4, -0.2 + st.combo * 4); b.stroke(); b.globalAlpha = 1; }
      if (st.shield) { b.globalAlpha = 0.25 + 0.1 * Math.sin(time * 6); b.strokeStyle = '#9fd8ff'; b.lineWidth = 1; b.beginPath(); b.ellipse(x, y - 7 * s, 7 * s, 9 * s, 0, 0, Math.PI * 2); b.stroke(); b.globalAlpha = 1; }
      if (pose === 'hurt') { for (let i = 0; i < 3; i++) R(x + Math.cos(time * 6 + i * 2) * 5 * s, y - 15 * s + Math.sin(time * 6 + i * 2) * 2, 1, 1, '#ffd25a'); }
    }
    const FOES = {
      punk: { skin: '#d9a982', top: '#1c1c22', legs: '#2f4c7a', shoes: '#111', mohawk: '#ff4fa3', weapon: '#9a9aa8' },
      thug: { wide: true, skin: '#b98762', top: '#e8e8e8', legs: '#3a3a3a', shoes: '#222' },
      enforcer: { skin: '#e0b48c', top: '#2d2f36', legs: '#2d2f36', shoes: '#111', shirt: '#f0f0f0', tie: '#c0392b', shades: true, hair: '#1a1a1a' },
      hitman: { skin: '#e8d0b8', top: '#8a7350', legs: '#3a3020', shoes: '#111', hat: '#1d1d1d', coat: true, weapon: '#c0c0c8' },
    };
    function drawFoe(m, x, y, s, ko, hit, time, L) {
      const flash = hit ? '#ffffff' : null;
      if (ko) { b.save(); b.translate(x, y); b.rotate(-Math.PI / 2); b.globalAlpha = 0.85; b.translate(-x, -y + 2); }
      if (m.kind === 'rat') beast(x, y, s, -1, { body: '#6b5f57', flash }, time);
      else if (m.kind === 'dog') beast(x, y, s, -1, { dog: true, body: '#3b2b20', flash }, time);
      else if (m.boss) person(x, y, s + 1, -1, { wide: true, skin: '#d9a982', top: '#26222e', legs: '#26222e', shoes: '#111', shirt: '#f0f0f0', tie: L.light, hat: '#141414', band: L.light, cigar: true, chain: true, flash }, ko ? 'stand' : 'stand', time);
      else person(x, y, s, -1, { ...FOES[m.kind], flash }, 'stand', time);
      if (ko) { b.restore(); for (let i = 0; i < 3; i++) R(x + 10 + Math.cos(time * 5 + i * 2) * 6, y - 8 + Math.sin(time * 5 + i * 2) * 2, 1, 1, '#ffd25a'); }
    }

    // ---- effects over the scene
    function drawFx(time) {
      for (const p of st.fx) {
        if (p.t < 0) continue;
        const k = p.t / p.dur;
        if (p.k === 'spark') { b.globalAlpha = Math.max(0, 1 - k); R(p.x, p.y, 1, 1, p.color); }
        if (p.k === 'coin') { b.globalAlpha = Math.max(0, 1.4 - k * 1.4); R(p.x, p.y, 2, 2, '#ffd25a'); R(p.x, p.y, 1, 1, '#fff2a8'); }
        if (p.k === 'drop') { b.globalAlpha = 0.9; R(p.x, p.y, 1, 2, '#ffd25a'); }
        if (p.k === 'crate') {
          b.globalAlpha = p.opened ? Math.max(0, 1 - (p.t - 1.6) / 1.8) : 1;
          if (p.y < p.ground) { b.strokeStyle = '#ddd'; b.beginPath(); b.moveTo(p.x - 4, p.y - 9); b.lineTo(p.x, p.y - 4); b.lineTo(p.x + 4, p.y - 9); b.stroke(); poly([[p.x - 7, p.y - 9], [p.x, p.y - 14], [p.x + 7, p.y - 9]], p.color); }
          R(p.x - 3, p.y - 5, 7, 5, '#6b4a2a'); R(p.x - 3, p.y - (p.opened ? 7 : 5), 7, 2, p.color); R(p.x, p.y - 3, 1, 1, '#ffd25a');
        }
        if (p.k === 'item') { b.globalAlpha = 1; const x = p.x + (p.dx || 0), y = p.y + (p.dy || 0); R(x - 2, y - 2, 5, 5, '#111'); R(x - 1, y - 1, 3, 3, p.color); }
        if (p.k === 'rocket' && !p.done) { b.globalAlpha = 1; R(p.x, p.y, 1, 3, '#fff2a8'); }
        if (p.k === 'ring') { b.globalAlpha = Math.max(0, 1 - k); b.strokeStyle = p.color; b.lineWidth = 2; b.beginPath(); b.ellipse(p.x, p.y, p.r * k + 2, (p.r * k + 2) * 0.5, 0, 0, Math.PI * 2); b.stroke(); }
        if (p.k === 'beam') { const [x] = heroAt(); const w = 4 + 14 * Math.sin(Math.min(1, k * 2) * Math.PI / 2); b.globalAlpha = Math.max(0, 0.7 * (1 - k)); R(x - w / 2, 0, w, H, p.color); b.globalAlpha = Math.max(0, 0.9 * (1 - k)); R(x - 1, 0, 2, H, '#ffffff'); }
        if (p.k === 'bolt') {
          const [tx, ty] = st.place === 'inside' && st.room?.mode === 'fight' ? foeAt() : heroAt();
          const r2 = rnd(p.seed + Math.floor(p.t * 20));
          b.globalAlpha = Math.max(0, 1 - k); b.strokeStyle = p.color; b.lineWidth = 3; b.beginPath(); b.moveTo(tx + 10, 0);
          for (let i = 1; i <= 6; i++) b.lineTo(tx + 10 - i * 1.6 + (r2() - 0.5) * 12, (ty - 10) * (i / 6));
          b.stroke(); b.strokeStyle = '#ffffff'; b.lineWidth = 1; b.stroke();
        }
      }
      b.globalAlpha = 1;
      // The boss of a boss task: drops in, takes one uppercut, and leaves the picture.
      if (st.boss) {
        const t = st.boss.t, [hx, hy] = heroAt(), s = st.place === 'inside' ? 2 : 2;
        const x = hx + 16, y = t < 0.5 ? hy - 60 * (1 - t / 0.5) : t < 0.9 ? hy : hy - (t - 0.9) * 140;
        b.save();
        if (t > 0.9) { b.translate(x + (t - 0.9) * 60, y); b.rotate((t - 0.9) * 8); b.translate(-x, -y); }
        drawFoe({ kind: 'boss', boss: true }, x + (t > 0.9 ? (t - 0.9) * 60 : 0), y, s, false, t > 0.85 && t < 1, time, ROOM_LOOK[2]);
        b.restore();
        if (t > 0.88 && t < 0.92) { burst([hx + 12, hy - 20], 24, '#ffb340', 50, 0); st.banners.push({ text: 'BOSS TASK DOWN', sub: 'it waited long enough', color: '#ffb340', t: 0, dur: 2.6 }); st.shake = 0.6; }
      }
    }
    function overlays(time) {
      if (st.police) { const on = Math.floor(time * 6) % 2; b.globalAlpha = 0.22 * Math.min(1, st.police); R(0, 0, W / 2, H, on ? '#ff3d3d' : '#3d6bff'); R(W / 2, 0, W / 2, H, on ? '#3d6bff' : '#ff3d3d'); }
      if (st.dawn) { b.globalAlpha = 0.3 * Math.min(1, st.dawn / 2); const g = b.createLinearGradient(0, H, 0, 0); g.addColorStop(0, '#ffb36b'); g.addColorStop(1, 'rgba(255,179,107,0)'); b.fillStyle = g; b.fillRect(0, 0, W, H); }
      if (st.tint) { b.globalAlpha = 0.08 + 0.05 * Math.sin(time * 3); R(0, 0, W, H, st.tint.color); }
      if (st.q?.goldenUntil > Date.now()) { b.globalAlpha = 0.09; R(0, 0, W, H, '#ffd25a'); b.globalAlpha = 0.9; for (let i = 0; i < 16; i++) R((i * 53 + time * 9 * (1 + (i % 3))) % W, (i * 23 + Math.sin(time + i) * 4) % H, 1, 1, '#fff2a8'); }
      if (st.flash) { b.globalAlpha = 0.6 * (1 - st.flash.t / st.flash.dur); R(0, 0, W, H, st.flash.color); }
      if (st.fade) { b.globalAlpha = st.fade < 1 ? st.fade : 2 - st.fade; R(0, 0, W, H, '#000'); }
      b.globalAlpha = 1;
    }

    // ---- one frame: the scene into the small buffer, scaled onto the canvas, words on top at full size
    function draw(time = st.time) {
      if (!st.q) { b.fillStyle = '#060608'; b.fillRect(0, 0, W, H); }
      else if (st.place === 'city') drawCity(time);
      else drawRoom(time);
      drawFx(time);
      overlays(time);
      const cw = canvas.width, ch = canvas.height;
      const k = Math.min(cw / W, ch / H);
      const sx = st.shake ? (Math.random() - 0.5) * 6 * st.shake * k : 0, sy = st.shake ? (Math.random() - 0.5) * 6 * st.shake * k : 0;
      out.setTransform(1, 0, 0, 1, 0, 0);
      out.imageSmoothingEnabled = false;
      out.fillStyle = '#000'; out.fillRect(0, 0, cw, ch);
      out.drawImage(bufCanvas, (cw - W * k) / 2 + sx, (ch - H * k) / 2 + sy, W * k, H * k);
      const dpr = opts.dpr ? opts.dpr() : 1;
      out.textAlign = 'center';
      out.textBaseline = 'middle';
      for (const s of st.says) {
        if (s.t < 0) continue;
        const a = Math.max(0, 1 - s.t / s.dur);
        out.globalAlpha = Math.min(1, a * 2);
        out.font = `800 ${(s.big ? 13 : 10.5) * dpr}px "Segoe UI Variable", "Segoe UI", system-ui, sans-serif`;
        const x = (cw - W * k) / 2 + s.x * k, y = (ch - H * k) / 2 + (s.y - s.t * 10) * k;
        out.lineWidth = 3 * dpr; out.strokeStyle = '#000000cc'; out.strokeText(s.text, x, y);
        out.fillStyle = s.color; out.fillText(s.text, x, y);
      }
      const bn = st.banners.find((x) => x.t >= 0);
      if (bn) {
        const k2 = bn.t < 0.25 ? 1.6 - bn.t * 2.4 : 1;
        out.globalAlpha = Math.min(1, (bn.dur - bn.t) * 2);
        out.font = `900 ${17 * k2 * dpr}px "Segoe UI Variable", "Segoe UI", system-ui, sans-serif`;
        out.lineWidth = 4 * dpr; out.strokeStyle = '#000000dd';
        out.strokeText(bn.text, cw / 2, ch * 0.42); out.fillStyle = bn.color; out.fillText(bn.text, cw / 2, ch * 0.42);
        if (bn.sub) { out.font = `600 ${10.5 * dpr}px "Segoe UI Variable", "Segoe UI", system-ui, sans-serif`; out.strokeText(bn.sub, cw / 2, ch * 0.42 + 17 * dpr); out.fillStyle = '#ffffff'; out.fillText(bn.sub, cw / 2, ch * 0.42 + 17 * dpr); }
      }
      out.globalAlpha = 1;
    }

    return {
      set, win, step, draw,
      sprint(on) { st.sprint = !!on; },
      /** What the panel's label says: where the hero is and what it is doing. */
      status() {
        if (!st.q) return '';
        const name = PLACES[placeOf(st.floor)].name, job = jobOf(st.floor);
        if (st.note && (st.goal === 'rest' || st.place === 'city')) return st.note;
        if (st.place === 'city') return `Heading to ${name}`;
        return `${name} · ${job === 10 ? 'Boss' : `Job ${job}/10`}`;
      },
      get state() { return st; },
    };
  }

  const api = { create, route, placeOf, jobOf, PLACES, W, H };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else globalThis.OnyxCity = api;
})();
