// The hero's city (1.159.0; a city to walk since 1.160.0): the little world in the bottom-left corner that the
// prizes feed (quest.js has the rules; app.js owns the panel around it and the shops' counters).
//
// A 1970s city at night, seen from above like an old RPG, the camera following the hero down its streets:
// brick tenements with fire escapes, a diner, a pawn shop, a gun shop, a dojo, a bar, a cinema, a hotel, and
// under it all the underworld: the warehouses, the sewers, the mob's club, the docks, the subway, the
// penthouses at the Regent. People walk the sidewalks and go in and out of the shops, the doorman waits, cabs
// and cruisers pass. Click a place to send the hero there, click a shop to go in and buy.
//
// Inside a job place the hero fights wave after wave, one job at a time, with the weapon it carries: a blade
// slashes, a gun fires, a bat swings. A job it cannot win yet throws it back into the street.
//
// Everything done in the calendar shows here too: coins and cash for any prize, a supply drop for Uncommon, a
// combo for Rare, lightning for Epic, a strike from the sky for Legendary, fireworks and gold rain beyond, and
// one for each kind of win (a sprint dashes, a block sets the sirens going, a boss task drops a mob boss to be
// knocked out of the picture).
(function () {
  'use strict';
  const W = 192, H = 120, T = 16;
  const MW = 56, MH = 44;
  const VR = [1, 16, 31, 46], HR = [8, 21, 34];
  const BLOCK_ROWS = [[0, 6], [11, 19], [24, 32]];
  const BLOCK_COLS = [[4, 14], [19, 29], [34, 44], [49, 55]];
  const K = { LOT: 0, ROAD: 1, WALK: 2, PIER: 3, WATER: 4 };

  function kindAt(x, y) {
    if (y >= 40) return K.WATER;
    if (y >= 37) return K.PIER;
    if (VR.some((r) => x === r || x === r + 1) || HR.some((r) => y === r || y === r + 1)) return K.ROAD;
    if (VR.some((r) => x === r - 1 || x === r + 2) || HR.some((r) => y === r - 1 || y === r + 2)) return K.WALK;
    return K.LOT;
  }
  const KIND = new Uint8Array(MW * MH);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) KIND[y * MW + x] = kindAt(x, y);
  const kind = (x, y) => (x < 0 || y < 0 || x >= MW || y >= MH ? -1 : KIND[y * MW + x]);
  const walkable = (x, y) => { const k = kind(x, y); return k === K.WALK || k === K.ROAD || k === K.PIER; };

  // What stands on each block, left to right, each lot the full depth of its block, its front on the street below.
  const TYPES = {
    warehouse: { name: 'Warehouse 9', place: 0, fh: 3 },
    alley: { name: 'The storm drain', place: 1, fh: 2 },
    club: { name: 'Club Velvet', place: 2, fh: 2 },
    pier: { name: 'Pier 4', place: 3, fh: 2 },
    subway: { name: 'Subway', place: 4, fh: 2 },
    regent: { name: 'The Regent', place: 5, fh: 3 },
    pawn: { name: "Mo's Pawn", shop: 'pawn', fh: 2 },
    guns: { name: 'Ace Guns', shop: 'guns', fh: 2 },
    dojo: { name: "Kenji's Dojo", shop: 'dojo', fh: 2 },
    gym: { name: 'Corner Gym', shop: 'gym', fh: 2 },
    tailor: { name: "Sal's Tailor", shop: 'tailor', fh: 2 },
    diner: { name: 'Starlite Diner', shop: 'diner', fh: 2 },
    bar: { name: 'The Low Tide', shop: 'bar', fh: 2 },
    hotel: { name: 'Hotel Carver', safe: true, fh: 3 },
    cinema: { name: 'Roxy Cinema', fh: 2 },
    tenement: { name: 'Tenement', fh: 3 },
    liquor: { name: 'Liquor store', fh: 2 },
    barber: { name: 'Barber shop', fh: 2 },
    laundry: { name: 'Laundromat', fh: 2 },
    garage: { name: 'Auto repair', fh: 2 },
  };
  const LAYOUT = [
    [0, 0, [['dojo', 5], ['hotel', 6]]],
    [0, 1, [['cinema', 6], ['tenement', 5]]],
    [0, 2, [['regent', 11]]],
    [0, 3, [['tenement', 3], ['liquor', 4]]],
    [1, 0, [['diner', 6], ['barber', 5]]],
    [1, 1, [['pawn', 4], ['guns', 4], ['laundry', 3]]],
    [1, 2, [['club', 7], ['bar', 4]]],
    [1, 3, [['subway', 7]]],
    [2, 0, [['gym', 5], ['tailor', 6]]],
    [2, 1, [['garage', 5], ['alley', 2], ['tenement', 4]]],
    [2, 2, [['warehouse', 11]]],
    [2, 3, [['pier', 7]]],
  ];
  const LOTS = [];
  for (const [row, col, list] of LAYOUT) {
    let x = BLOCK_COLS[col][0];
    const [y0, y1] = BLOCK_ROWS[row];
    for (const [type, w] of list) {
      const t = TYPES[type];
      LOTS.push({ type, ...t, x0: x, x1: x + w - 1, y0, y1, w, door: [x + Math.floor(w / 2), y1 + 1], seed: LOTS.length * 977 + 13 });
      x += w;
    }
  }
  /** The six places of the underworld (REALMS in quest.js), in their order: their names and doors on the street. */
  const PLACES = [0, 1, 2, 3, 4, 5].map((i) => { const l = LOTS.find((x) => x.place === i); return { name: ['Warehouses', 'The Sewers', 'Mob Lairs', 'The Docks', 'Subway Tunnels', 'Penthouse Row'][i], lot: l.name, door: l.door }; });
  const SAFE = LOTS.find((l) => l.safe).door;
  // The shops: who is behind the counter and what they say.
  const SHOPS = {
    pawn: { name: "Mo's Pawn & Loan", clerk: 'Mo', line: 'Everything in here has a story. Most of them ended badly.' },
    guns: { name: 'Ace Guns & Ammo', clerk: 'Ace', line: 'Cash only. No questions, no names.' },
    dojo: { name: "Kenji's Dojo", clerk: 'Sensei Kenji', line: 'A blade is patience you can hold.' },
    gym: { name: 'Corner Gym', clerk: 'Pops', line: 'Hit the bag till the bag hits back.' },
    tailor: { name: "Sal's Tailor", clerk: 'Sal', line: 'I line it with Kevlar. Nobody needs to know.' },
    diner: { name: 'Starlite Diner', clerk: 'Dot', line: "Coffee's hot, pie's cherry. Sit down, hon." },
    bar: { name: 'The Low Tide', clerk: 'Lou', line: "You want a tip? I hear things. Pull up a stool." },
  };
  const shopDoor = (key) => LOTS.find((l) => l.shop === key)?.door;

  /** The way between two street tiles (sidewalks first, crossing the road where it must): the tiles to walk, start excluded. */
  function route(from, to) {
    const idx = (x, y) => y * MW + x;
    const s = idx(from[0], from[1]), goal = idx(to[0], to[1]);
    if (!walkable(to[0], to[1])) return [];
    const dist = new Float64Array(MW * MH).fill(Infinity), prev = new Int32Array(MW * MH).fill(-1);
    const buckets = [[s]];
    dist[s] = 0;
    for (let c = 0; c < buckets.length; c++) {
      const b = buckets[c];
      if (!b) continue;
      for (const n of b) {
        if (dist[n] < c) continue;
        if (n === goal) { c = buckets.length; break; }
        const x = n % MW, y = (n / MW) | 0;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx, ny = y + dy;
          if (!walkable(nx, ny)) continue;
          const m = idx(nx, ny), cost = c + (kind(nx, ny) === K.ROAD ? 4 : 1);
          if (cost < dist[m]) { dist[m] = cost; prev[m] = n; (buckets[cost] ??= []).push(m); }
        }
      }
    }
    if (!Number.isFinite(dist[goal])) return [];
    const out = [];
    for (let n = goal; n !== s && n >= 0; n = prev[n]) out.unshift([n % MW, (n / MW) | 0]);
    return out;
  }

  // ---- small helpers
  const rnd = (seed) => { let s = seed >>> 0 || 1; return () => ((s = (Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9) >>> 0) / 4294967296); };
  const hexRgb = (c) => { const n = parseInt(c.slice(1, 7), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const mix = (a, b, t) => { const x = hexRgb(a), y = hexRgb(b); return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')}`; };
  const shade = (c, f) => (f < 0 ? mix(c, '#000000', -f) : mix(c, '#ffffff', f));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // A 3x5 pixel font for the signs: five rows of three.
  const GLYPH = {
    A: '.#.#.#####.##.#', B: '##.#.###.#.###.', C: '.###..#..#...##', D: '##.#.##.##.###.', E: '####..##.#..###', F: '####..##.#..#..',
    G: '.###..#.##.#.##', H: '#.##.#####.##.#', I: '###.#..#..#.###', J: '..#..#..##.#.#.', K: '#.##.###.#.##.#', L: '#..#..#..#..###',
    M: '#.########.##.#', N: '##.#.##.##.##.#', O: '.#.#.##.##.#.#.', P: '##.#.###.#..#..', Q: '.#.#.##.###..##', R: '##.#.###.#.##.#',
    S: '.###...#...###.', T: '###.#..#..#..#.', U: '#.##.##.##.####', V: '#.##.##.##.#.#.', W: '#.##.########.#', X: '#.##.#.#.#.##.#',
    Y: '#.##.#.#..#..#.', Z: '###..#.#.#..###', '0': '####.##.##.####', '1': '.#.##..#..#.###', '2': '##...#.#.#..###', '3': '##...#.#...###.',
    '4': '#.##.####..#..#', '5': '####..##...###.', '6': '.###..####.####', '7': '###..#.#..#..#.', '8': '####.#####.####', '9': '####.####..###.',
    '.': '.............#.', "'": '.#..#..........', '&': '.#.#...#.#.#.##', '-': '......###......', '$': '.####..#..####.', ' ': '...............',
    '!': '.#..#..#.....#.', '+': '....#.###.#....', '%': '#.#..#.#.#..#.#', '/': '..#..#.#.#..#..', ':': '....#.....#....',
  };
  const textWidth = (str, s = 1) => str.length * 4 * s - s;
  function text(c, str, x, y, color, s = 1) {
    c.fillStyle = color;
    let cx = Math.round(x);
    for (const ch of String(str).toUpperCase()) {
      const g = GLYPH[ch] || GLYPH[' '];
      for (let i = 0; i < 15; i++) if (g[i] === '#') c.fillRect(cx + (i % 3) * s, Math.round(y) + Math.floor(i / 3) * s, s, s);
      cx += 4 * s;
    }
  }

  // ---- people: one way to draw everyone, from a look
  const SKIN = ['#f1c9a5', '#e0ac7e', '#c68a5a', '#9a6440', '#6e4428', '#4a2e1c'];
  const COATS = ['#8a7652', '#5a3a24', '#2c3448', '#5c2a2e', '#9a7a2a', '#3e4a32', '#4a4038', '#6a5a48', '#3a2f2a', '#70402a'];
  const PANTS = ['#2a2622', '#3a3550', '#4a3a28', '#2e3a4e', '#5a4a3a', '#1e1e24'];
  const HAIR = ['#1a1410', '#3a2414', '#6a4a24', '#b08a50', '#2a2a2a', '#8a8a8a'];
  function randomLook(r) {
    const pick = (a) => a[Math.floor(r() * a.length)];
    const roll = r();
    const look = { skin: pick(SKIN), hair: pick(HAIR), coat: pick(COATS), pants: pick(PANTS), shoes: '#141210', hat: null, style: 'coat', extra: null };
    if (roll < 0.3) { look.hat = 'fedora'; look.hatC = pick(['#2b2520', '#4a3a2a', '#5a5048', '#1a1a1e']); look.style = 'trench'; look.coat = pick(['#8a7652', '#6a5a48', '#4a4038', '#2c2c30']); }
    else if (roll < 0.42) { look.hat = 'cap'; look.hatC = pick(['#7a2a24', '#2a3a5a', '#3a3a3a']); }
    else if (roll < 0.52) { look.hairdo = 'afro'; }
    else if (roll < 0.62) { look.hairdo = 'long'; look.style = 'dress'; look.coat = pick(['#7a3048', '#a0703a', '#3a5a6a', '#6a2a2a']); }
    if (r() < 0.15) look.extra = pick(['case', 'bag', 'paper', 'cane']);
    if (r() < 0.12) look.shades = true;
    return look;
  }
  const LOOK = {
    cop: { skin: SKIN[1], hair: HAIR[0], coat: '#1e2a4a', pants: '#1a2238', shoes: '#0c0c0c', hat: 'cop', hatC: '#16203a', style: 'coat', badge: true },
    punk: { skin: SKIN[0], hair: '#ff3d8a', hairdo: 'mohawk', coat: '#1a1a1a', pants: '#3a4a6a', shoes: '#2a2a2a', style: 'coat', studs: true },
    thug: { skin: SKIN[3], hair: HAIR[0], hairdo: 'bald', coat: '#d8d0c0', pants: '#2a2a30', shoes: '#141414', style: 'tank', chain: true, big: true },
    rat: { skin: SKIN[2], hair: HAIR[1], coat: '#4a5038', pants: '#3a3a2a', shoes: '#2a2418', hat: 'hood', hatC: '#3a4030', style: 'coat', goggles: true },
    enforcer: { skin: SKIN[4], hair: HAIR[0], coat: '#22252a', pants: '#1a1c20', shoes: '#0a0a0a', style: 'suit', vest: true, shades: true, big: true },
    hitman: { skin: SKIN[0], hair: '#101010', coat: '#121216', pants: '#121216', shoes: '#050505', style: 'trench', gloves: true },
    boss: { skin: SKIN[1], hair: '#101010', coat: '#e8e0d0', pants: '#e8e0d0', shoes: '#3a2a1a', hat: 'fedora', hatC: '#e8e0d0', style: 'suit', cigar: true, big: true, tie: '#a02030' },
    doorman: { skin: SKIN[2], hair: HAIR[0], coat: '#5a1a24', pants: '#2a1a1e', shoes: '#0a0a0a', hat: 'cap', hatC: '#5a1a24', style: 'coat', gold: true },
    bouncer: { skin: SKIN[5], hair: HAIR[0], hairdo: 'bald', coat: '#101012', pants: '#101012', shoes: '#050505', style: 'suit', shades: true, big: true },
    cook: { skin: SKIN[1], hair: HAIR[2], coat: '#e8e4dc', pants: '#a8a4a0', shoes: '#2a2a2a', hat: 'paper', hatC: '#ffffff', style: 'coat', apron: true },
    clerk: { skin: SKIN[0], hair: HAIR[5], coat: '#6a5a40', pants: '#3a3028', shoes: '#141210', style: 'vest', shirt: '#d8d0b8' },
    waitress: { skin: SKIN[0], hair: '#c8502a', hairdo: 'long', coat: '#e07a9a', pants: '#e07a9a', shoes: '#ffffff', style: 'dress', apron: true },
    sensei: { skin: SKIN[1], hair: '#2a2a2a', coat: '#f0ece0', pants: '#f0ece0', shoes: '#2a2a2a', style: 'gi', belt: '#101010' },
    bartender: { skin: SKIN[2], hair: HAIR[0], coat: '#1a1a1a', pants: '#1a1a1a', shoes: '#0a0a0a', style: 'vest', shirt: '#e8e4dc', tie: '#7a1a1a' },
    vendor: { skin: SKIN[3], hair: HAIR[1], coat: '#6a5030', pants: '#3a3028', shoes: '#141210', hat: 'cap', hatC: '#4a3a2a', style: 'coat' },
  };
  function heroLook(q) {
    const tc = (slot, fallback) => (q?.gear?.[slot] ? (globalThis.OnyxQuest || null)?.TIERS?.[q.gear[slot].tier]?.color || fallback : fallback);
    return {
      skin: SKIN[1], hair: '#1a1410', hairdo: 'slick', coat: shade(tc('armor', '#4a2a1a'), -0.25), trim: tc('armor', '#6a3a22'), pants: '#1e2230', shoes: tc('boots', '#d8d8d8'),
      style: 'jacket', mask: q?.gear?.helm ? tc('helm', '#8a1a1a') : null, hero: true,
    };
  }

  function create(canvas, opts = {}) {
    const Q = opts.Q;
    const tierColor = (i) => Q.TIERS[Math.max(0, Math.min(9, i ?? 0))].color;
    const doc = canvas.ownerDocument || document;
    const mk = (w, h) => { const c = doc.createElement('canvas'); c.width = w; c.height = h; return c; };
    const bufCanvas = mk(W, H);
    const b = bufCanvas.getContext('2d');
    const out = canvas.getContext('2d');
    const store = opts.store || { get: () => null, set: () => {} };
    const today = new Date();
    const daySeed = today.getFullYear() * 372 + today.getMonth() * 31 + today.getDate();
    const rainy = daySeed % 2 === 0;
    const R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };

    // ---- the city, drawn once
    const map = mk(MW * T, MH * T);
    const m = map.getContext('2d');
    const lights = [];   // street lamps, shop windows, neon: { x, y, r, color, a, kind }
    const windows = [];  // windows that light up at night: { x, y, w, h, color, flicker }
    const neons = [];    // signs that glow: { x, y, w, h, draw }
    const steams = [];   // manholes that steam: { x, y }
    const props = [];    // things drawn over people (lamp heads): none for now
    function drawGround() {
      const r = rnd(4242);
      for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
        const k = kind(x, y), px = x * T, py = y * T;
        if (k === K.ROAD) {
          R(m, px, py, T, T, '#25242a');
          for (let i = 0; i < 6; i++) R(m, px + r() * T, py + r() * T, 1, 1, r() < 0.5 ? '#2c2b31' : '#1f1e23');
          if (r() < 0.05) { m.globalAlpha = 0.5; m.fillStyle = '#121216'; m.beginPath(); m.ellipse(px + 8, py + 8, 4 + r() * 3, 2 + r() * 2, 0, 0, Math.PI * 2); m.fill(); m.globalAlpha = 1; }
        } else if (k === K.WALK) {
          R(m, px, py, T, T, '#4e4a46');
          R(m, px, py, T, 1, '#57534e'); R(m, px, py, 1, T, '#57534e');
          R(m, px + 8, py, 1, T, '#47443f'); R(m, px, py + 8, T, 1, '#47443f');
          if (r() < 0.25) R(m, px + r() * 12, py + r() * 12, 3, 1, '#3e3b37');
          if (r() < 0.06) R(m, px + 4 + r() * 6, py + 4 + r() * 6, 2, 2, '#6a6458');
        } else if (k === K.PIER) {
          R(m, px, py, T, T, '#4a3826');
          for (let i = 0; i < 4; i++) R(m, px, py + i * 4, T, 1, '#3a2a1c');
          R(m, px + ((x * 7) % 16), py, 1, T, '#3a2a1c');
          if (y === 39) R(m, px, py + 14, T, 2, '#2a1e14');
        } else if (k === K.WATER) {
          R(m, px, py, T, T, '#0e1a24');
          if (r() < 0.4) R(m, px + r() * 12, py + r() * 14, 3 + r() * 4, 1, '#163040');
        }
      }
      // Curbs, lane lines, crosswalks.
      for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
        const k = kind(x, y), px = x * T, py = y * T;
        if (k !== K.ROAD) continue;
        if (kind(x, y - 1) === K.WALK) R(m, px, py, T, 2, '#6a655e');
        if (kind(x, y + 1) === K.WALK) R(m, px, py + T - 2, T, 2, '#36332f');
        if (kind(x - 1, y) === K.WALK) R(m, px, py, 2, T, '#5e5a54');
        if (kind(x + 1, y) === K.WALK) R(m, px + T - 2, py, 2, T, '#36332f');
        const hRoad = HR.find((r0) => y === r0 || y === r0 + 1), vRoad = VR.find((r0) => x === r0 || x === r0 + 1);
        const cross = hRoad != null && vRoad != null;
        if (hRoad != null && !cross && y === hRoad && x % 2 === 0) R(m, px + 4, py + T - 1, 8, 1, '#8a7a3a');
        if (vRoad != null && !cross && x === vRoad && y % 2 === 0) R(m, px + T - 1, py + 4, 1, 8, '#8a7a3a');
        // Zebra stripes where a road meets a crossing.
        if (hRoad != null && !cross && (VR.some((v) => x === v - 1 + 0 && false))) R(m, px, py, 1, 1, '#000');
        if (hRoad != null && !cross && VR.some((v) => x === v + 2 || x === v - 1)) for (let i = 0; i < 4; i++) R(m, px + 1 + i * 4, py + 2, 2, T - 4, '#8a8680');
        if (vRoad != null && !cross && HR.some((h0) => y === h0 + 2 || y === h0 - 1)) for (let i = 0; i < 4; i++) R(m, px + 2, py + 1 + i * 4, T - 4, 2, '#8a8680');
        if (r() < 0.03 && !cross) { R(m, px + 5, py + 5, 6, 6, '#1a1a1e'); R(m, px + 6, py + 6, 4, 4, '#2e2d33'); steams.push({ x: px + 8, y: py + 8 }); }
      }
      // Street lamps every few tiles along the sidewalks by the roads.
      for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
        if (kind(x, y) !== K.WALK) continue;
        const byRoadBelow = kind(x, y + 1) === K.ROAD, byRoadAbove = kind(x, y - 1) === K.ROAD;
        if ((byRoadBelow || byRoadAbove) && x % 6 === 2) {
          const px = x * T + 8, py = y * T + (byRoadBelow ? 14 : 3);
          R(m, px, py - 14, 1, 14, '#1a1a1c'); R(m, px - 1, py - 15, 4, 2, '#2a2a2c'); R(m, px + 1, py - 14, 2, 1, '#ffd08a');
          lights.push({ x: px + 2, y: py - 6, r: 34, color: '#ffae4a', a: 0.55, kind: 'lamp' });
        }
      }
      // The waterfront: bollards, cranes, containers, a barge.
      for (let x = 0; x < MW; x += 3) R(m, x * T + 6, 39 * T + 10, 3, 3, '#1a1a1a');
      const cont = ['#7a2a20', '#2a4a6a', '#6a6a2a', '#3a5a3a', '#8a5a2a'];
      for (let i = 0; i < 9; i++) {
        const x = 4 + i * 6 + (i % 2), y = 37 * T + 2 + (i % 2) * 8, c = cont[i % cont.length];
        R(m, x * T, y, 22, 10, c); R(m, x * T, y, 22, 1, shade(c, 0.25)); for (let j = 2; j < 22; j += 3) R(m, x * T + j, y + 1, 1, 9, shade(c, -0.2));
      }
      for (const cx of [12, 40]) {
        R(m, cx * T, 37 * T - 30, 3, 44, '#a87a1a'); R(m, cx * T + 10, 37 * T - 30, 3, 44, '#a87a1a');
        R(m, cx * T - 6, 37 * T - 32, 40, 4, '#c08a20'); for (let i = 0; i < 40; i += 5) R(m, cx * T - 6 + i, 37 * T - 32, 1, 4, '#7a5a10');
        R(m, cx * T + 26, 37 * T - 28, 1, 30, '#222');
        lights.push({ x: cx * T + 30, y: 37 * T - 30, r: 14, color: '#ff4030', a: 0.7, kind: 'blink' });
      }
      R(m, 20 * T, 41 * T, 90, 22, '#3a2a1e'); R(m, 20 * T + 4, 41 * T + 4, 82, 14, '#2a1e14'); for (let i = 0; i < 5; i++) R(m, 20 * T + 8 + i * 16, 41 * T + 6, 12, 10, cont[(i + 2) % 5]);
    }

    // A building: its roof from above and its front, the street side, with the door on the sidewalk below.
    function drawLot(l) {
      const r = rnd(l.seed);
      const x0 = l.x0 * T, x1 = (l.x1 + 1) * T, wpx = x1 - x0;
      const fh = (l.fh || 2) * T, fy = (l.y1 + 1) * T - fh, top = l.y0 * T, roofH = fy - top;
      const doorX = l.door[0] * T + 5;
      // Roof.
      const tar = l.type === 'regent' ? '#5a5248' : l.type === 'warehouse' ? '#4a4c50' : l.type === 'subway' || l.type === 'pier' || l.type === 'alley' ? null : '#38343a';
      if (tar) {
        R(m, x0, top, wpx, roofH, tar);
        R(m, x0, top, wpx, 2, shade(tar, 0.18)); R(m, x0, top, 2, roofH, shade(tar, 0.1)); R(m, x1 - 2, top, 2, roofH, shade(tar, -0.2));
        R(m, x0, fy - 3, wpx, 3, shade(tar, 0.15));
        for (let i = 0; i < 18; i++) R(m, x0 + 3 + r() * (wpx - 6), top + 3 + r() * (roofH - 6), 1, 1, shade(tar, r() < 0.5 ? 0.08 : -0.12));
        if (l.type === 'warehouse') {
          for (let i = 0; i < wpx - 8; i += 6) R(m, x0 + 4 + i, top + 3, 1, roofH - 6, '#3a3c40');
          for (let i = 0; i < 4; i++) R(m, x0 + 16 + i * 40, top + 14, 18, 10, '#6a8aa0'), R(m, x0 + 17 + i * 40, top + 15, 16, 8, '#8aa8bc');
        } else if (l.type === 'regent') {
          R(m, x0 + 8, top + 6, wpx - 16, roofH - 14, '#6a6052'); R(m, x0 + 10, top + 8, wpx - 20, roofH - 18, '#2e4a30');
          for (let i = 0; i < 10; i++) R(m, x0 + 14 + r() * (wpx - 30), top + 10 + r() * (roofH - 24), 4, 4, '#3e6a3a');
          R(m, x0 + wpx / 2 - 14, top + 14, 28, 14, '#3a7a9a'); R(m, x0 + wpx / 2 - 12, top + 16, 24, 10, '#5aa0c0');
          R(m, x0 + 4, top + 4, wpx - 8, 1, '#c8a050'); R(m, x0 + 4, fy - 6, wpx - 8, 1, '#c8a050');
          lights.push({ x: x0 + wpx / 2, y: top + 20, r: 26, color: '#5ac8e8', a: 0.35, kind: 'pool' });
        } else {
          // Water towers, vents, skylights, an AC unit or a roof door.
          if (wpx >= 64 && r() < 0.8) { const tx = x0 + 10 + r() * (wpx - 34), ty = top + 6 + r() * Math.max(1, roofH - 26); m.fillStyle = '#5a4030'; m.beginPath(); m.arc(tx + 8, ty + 8, 8, 0, Math.PI * 2); m.fill(); m.fillStyle = '#6e5038'; m.beginPath(); m.arc(tx + 8, ty + 7, 6, 0, Math.PI * 2); m.fill(); R(m, tx + 2, ty + 7, 12, 1, '#3a2a1e'); R(m, tx + 7, ty + 1, 2, 2, '#3a2a1e'); }
          const n = 1 + Math.floor(r() * 3);
          for (let i = 0; i < n; i++) { const vx = x0 + 6 + r() * (wpx - 18), vy = top + 6 + r() * Math.max(1, roofH - 16); R(m, vx, vy, 8, 6, '#5a5a60'); R(m, vx + 1, vy + 1, 6, 1, '#7a7a80'); R(m, vx + 2, vy + 3, 4, 2, '#3a3a40'); }
          if (r() < 0.6) { const sx = x0 + 6 + r() * (wpx - 20), sy = top + 6 + r() * Math.max(1, roofH - 16); R(m, sx, sy, 12, 8, '#404650'); R(m, sx + 1, sy + 1, 10, 6, '#5a7088'); }
          if (r() < 0.5) { const hx = x0 + wpx - 18, hy = top + 4; R(m, hx, hy, 12, 10, '#4a3e38'); R(m, hx, hy, 12, 2, '#5a4e48'); R(m, hx + 4, hy + 5, 4, 5, '#2a201c'); }
          if (r() < 0.35) { m.strokeStyle = '#8a8478'; m.lineWidth = 1; m.beginPath(); m.moveTo(x0 + 6, top + roofH / 2); m.lineTo(x1 - 6, top + roofH / 2 + 3); m.stroke(); for (let i = 0; i < 5; i++) R(m, x0 + 10 + i * (wpx - 20) / 5, top + roofH / 2 + 1, 3, 4, ['#d8d0c0', '#a83a3a', '#3a5a9a', '#e0c060'][i % 4]); }
        }
      }
      const brickWall = (y, h, base) => {
        R(m, x0, y, wpx, h, base);
        for (let yy = 0; yy < h; yy += 4) {
          R(m, x0, y + yy, wpx, 1, shade(base, -0.28));
          for (let xx = (yy / 4) % 2 ? 0 : 4; xx < wpx; xx += 8) R(m, x0 + xx, y + yy, 1, 4, shade(base, -0.28));
        }
        for (let i = 0; i < wpx * h / 40; i++) R(m, x0 + r() * wpx, y + r() * h, 3, 1, shade(base, (r() - 0.5) * 0.25));
      };
      const winRow = (y, h, frame, lit) => {
        for (let x = x0 + 4; x < x1 - 7; x += 9) {
          R(m, x - 1, y - 1, 7, h + 3, frame); R(m, x, y, 5, h, '#141820'); R(m, x, y + h, 5, 1, shade(frame, 0.2));
          if (r() < 0.3) R(m, x, y, 5, 2, ['#7a3a3a', '#3a5a3a', '#6a5a2a', '#4a4a6a'][Math.floor(r() * 4)]);
          if (r() < lit) windows.push({ x, y, w: 5, h, color: ['#ffd88a', '#ffc870', '#ffe8b0', '#b8d8ff'][Math.floor(r() * 4)], flicker: r() < 0.08 });
        }
      };
      const door = (color = '#2a1e16', w = 6) => { R(m, doorX - 1, fy + fh - 13, w + 2, 13, shade(color, -0.4)); R(m, doorX, fy + fh - 12, w, 12, color); R(m, doorX + w - 2, fy + fh - 6, 1, 1, '#c8a050'); };
      const awning = (y, c1, c2) => { for (let x = x0 + 2; x < x1 - 2; x += 2) R(m, x, y, 2, 4, (x / 2) % 2 ? c1 : c2); R(m, x0 + 2, y + 4, wpx - 4, 1, shade(c1, -0.4)); };
      const shopWindow = (wx, w, y, h, glow) => { R(m, wx - 1, y - 1, w + 2, h + 2, '#1a1a1a'); R(m, wx, y, w, h, '#202830'); windows.push({ x: wx, y, w, h, color: glow, flicker: false, shop: true }); lights.push({ x: wx + w / 2, y: y + h + 6, r: 18, color: glow, a: 0.35, kind: 'window' }); };
      const sign = (str, color, y, s = 1, board = '#141216') => {
        const tw = textWidth(str, s), sx = x0 + Math.round((wpx - tw) / 2);
        R(m, sx - 3, y - 2, tw + 6, 5 * s + 4, board);
        text(m, str, sx, y, shade(color, -0.45), s);
        neons.push({ x: sx, y, str, color, s });
        lights.push({ x: sx + tw / 2, y: y + 6, r: 22 + tw / 2, color, a: 0.4, kind: 'neon' });
      };
      const t = l.type;
      const upper = fy, lower = fy + fh - 16;
      if (t === 'tenement' || t === 'hotel') {
        brickWall(fy, fh, t === 'hotel' ? '#6a3a2e' : ['#7a3e2e', '#6a4a3a', '#5e3a30'][Math.floor(r() * 3)]);
        winRow(upper + 3, 7, '#8a7a6a', 0.45); if (fh > 32) winRow(upper + 19, 7, '#8a7a6a', 0.45);
        // Fire escape.
        if (t === 'tenement') for (let yy = upper + 12; yy < lower; yy += 16) { R(m, x0 + 3, yy, wpx - 6, 1, '#141414'); for (let xx = x0 + 3; xx < x1 - 3; xx += 3) R(m, xx, yy - 3, 1, 3, '#141414'); R(m, x0 + wpx - 10, yy - 14, 1, 14, '#141414'); }
        if (t === 'hotel') {
          R(m, x1 - 14, top + roofH - 4, 8, fh, '#1a1214');
          for (let i = 0; i < 5; i++) neons.push({ x: x1 - 12, y: top + roofH + i * 7, str: 'HOTEL'[i], color: '#ff4a5a', s: 1, flick: i === 2 });
          lights.push({ x: x1 - 10, y: top + roofH + 18, r: 30, color: '#ff4a5a', a: 0.45, kind: 'neon' });
          sign('CARVER', '#ffd080', lower - 4, 1);
        } else R(m, doorX - 3, fy + fh - 2, 12, 2, '#7a7068');
        door(t === 'hotel' ? '#4a2418' : '#3a2a20');
      } else if (t === 'warehouse') {
        R(m, x0, fy, wpx, fh, '#5a5e62');
        for (let x = x0; x < x1; x += 3) R(m, x, fy, 1, fh, '#4a4e52');
        R(m, x0, fy, wpx, 2, '#6a6e72');
        for (let i = 0; i < 3; i++) { const dx = x0 + 18 + i * 52; R(m, dx, fy + 14, 30, fh - 14, '#3a3c40'); for (let yy = fy + 16; yy < fy + fh; yy += 3) R(m, dx, yy, 30, 1, '#2e3034'); }
        text(m, 'WAREHOUSE 9', x0 + 60, fy + 5, '#d8c890', 1);
        R(m, x0 + 4, fy + fh - 8, 8, 8, '#5a3a1a'); R(m, x0 + 14, fy + fh - 7, 6, 7, '#3a5a3a'); R(m, x1 - 12, fy + fh - 9, 8, 9, '#6a4a2a');
        lights.push({ x: x0 + 34, y: fy + 12, r: 26, color: '#c8e0ff', a: 0.4, kind: 'lamp' }); lights.push({ x: x0 + 140, y: fy + 12, r: 26, color: '#c8e0ff', a: 0.4, kind: 'lamp' });
        R(m, doorX - 1, fy + fh - 12, 8, 12, '#1a1a1a');
      } else if (t === 'club') {
        R(m, x0, fy, wpx, fh, '#141016');
        for (let x = x0 + 2; x < x1 - 2; x += 4) { R(m, x, fy + 2, 1, 1, '#ffd080'); R(m, x, fy + fh - 15, 1, 1, '#ffd080'); }
        sign('CLUB VELVET', '#ff4ab8', fy + 5, 1, '#0a080c');
        R(m, doorX - 8, fy + fh - 15, 22, 4, '#8a1a2a'); R(m, doorX - 8, fy + fh - 11, 1, 11, '#c8a050'); R(m, doorX + 13, fy + fh - 11, 1, 11, '#c8a050');
        door('#4a0a18', 6);
        R(m, doorX - 10, fy + fh + 2, 26, 3, '#7a1020');
        lights.push({ x: doorX + 3, y: fy + fh, r: 22, color: '#ff3060', a: 0.5, kind: 'neon' });
      } else if (t === 'regent') {
        R(m, x0, fy, wpx, fh, '#b8ae98');
        for (let x = x0 + 4; x < x1 - 4; x += 12) R(m, x, fy, 2, fh, '#c8bea8');
        R(m, x0, fy, wpx, 3, '#c8a050'); R(m, x0, fy + 22, wpx, 1, '#c8a050');
        for (let x = x0 + 8; x < x1 - 8; x += 12) { R(m, x, fy + 6, 6, 12, '#1a2028'); windows.push({ x, y: fy + 6, w: 6, h: 12, color: '#ffe8b8', flicker: false }); }
        for (let x = x0 + 8; x < x1 - 8; x += 24) if (Math.abs(x - doorX) > 16) shopWindow(x, 14, fy + fh - 18, 12, '#ffe0a0');
        R(m, doorX - 10, fy + fh - 20, 26, 4, '#2a1a10'); R(m, doorX - 10, fy + fh - 20, 26, 1, '#c8a050');
        door('#c8a050', 8); R(m, doorX + 1, fy + fh - 11, 6, 10, '#2a2a30');
        sign('THE REGENT', '#ffd080', fy + 26, 1, '#1a140c');
        R(m, doorX - 6, fy + fh, 20, 4, '#7a1020');
      } else if (t === 'subway') {
        // A plaza: benches, a newsstand, the green rails round the stairs.
        R(m, x0, top, wpx, (l.y1 - l.y0 + 1) * T, '#4a4642');
        for (let yy = top; yy < (l.y1 + 1) * T; yy += 8) for (let xx = x0; xx < x1; xx += 8) R(m, xx, yy, 8, 8, ((xx + yy) / 8) % 2 ? '#4e4a46' : '#46423e');
        const sx = doorX - 10, sy = fy + fh - 26;
        R(m, sx, sy, 26, 24, '#1a1a1a'); for (let i = 0; i < 6; i++) R(m, sx + 3, sy + 3 + i * 3, 20, 2, shade('#5a5650', -i * 0.08));
        R(m, sx - 1, sy, 1, 24, '#2a6a3a'); R(m, sx + 26, sy, 1, 24, '#2a6a3a'); R(m, sx - 1, sy, 28, 1, '#2a6a3a');
        R(m, sx - 3, sy - 4, 3, 3, '#e8f0c8'); R(m, sx + 26, sy - 4, 3, 3, '#e8f0c8');
        lights.push({ x: sx - 2, y: sy - 3, r: 16, color: '#e8f8c0', a: 0.5, kind: 'lamp' }); lights.push({ x: sx + 28, y: sy - 3, r: 16, color: '#e8f8c0', a: 0.5, kind: 'lamp' });
        R(m, sx - 6, sy - 14, 38, 8, '#14301e'); text(m, 'SUBWAY', sx - 6 + 7, sy - 12, '#e8f0d8', 1); neons.push({ x: sx + 1, y: sy - 12, str: 'SUBWAY', color: '#e8f8d8', s: 1 });
        const nx = x0 + 6, ny = top + 30; R(m, nx, ny, 22, 16, '#2a4a2a'); R(m, nx, ny, 22, 3, '#3a6a3a'); for (let i = 0; i < 5; i++) R(m, nx + 2 + i * 4, ny + 6, 3, 4, ['#e8e0c8', '#c83a3a', '#e8c83a', '#3a6ac8'][i % 4]);
        text(m, 'NEWS', nx + 3, ny - 7, '#e8d8a0', 1);
        R(m, x1 - 26, top + 20, 18, 3, '#5a3a24'); R(m, x1 - 26, top + 60, 18, 3, '#5a3a24');
        R(m, x0 + 40, top + 8, 4, 4, '#3a6a2a'); m.fillStyle = '#2a5a22'; m.beginPath(); m.arc(x0 + 42, top + 10, 7, 0, Math.PI * 2); m.fill();
      } else if (t === 'alley') {
        R(m, x0, top, wpx, (l.y1 - l.y0 + 1) * T, '#2a2826');
        for (let i = 0; i < 30; i++) R(m, x0 + r() * wpx, top + r() * (l.y1 - l.y0 + 1) * T, 2, 1, '#34312e');
        R(m, x0 + 2, top + 20, 12, 8, '#2a4a2a'); R(m, x0 + 2, top + 20, 12, 2, '#3a5a3a');
        R(m, x0 + 18, top + 50, 8, 6, '#5a5048');
        const mx = doorX + 1, my = fy + fh - 12;
        m.fillStyle = '#141414'; m.beginPath(); m.arc(mx, my, 6, 0, Math.PI * 2); m.fill();
        m.fillStyle = '#3a3a3e'; m.beginPath(); m.arc(mx, my, 5, 0, Math.PI * 2); m.fill();
        for (let i = -3; i <= 3; i += 2) R(m, mx - 4, my + i, 8, 1, '#24242a');
        steams.push({ x: mx, y: my, big: true });
        text(m, 'SEWR', x0 + 1, top + 60, '#4a8a3a', 1);
        lights.push({ x: mx, y: my, r: 16, color: '#7aff6a', a: 0.18, kind: 'pool' });
      } else if (t === 'pier') {
        R(m, x0, fy, wpx, fh, '#5a4630');
        for (let x = x0; x < x1; x += 4) R(m, x, fy, 1, fh, '#4a3824');
        R(m, x0, fy, wpx, 2, '#6a5638');
        sign('PIER 4', '#e8d8a0', fy + 4, 1, '#2a2018');
        winRow(upper + 13, 6, '#4a3824', 0.6);
        door('#2a2018', 8);
        for (let i = 0; i < 3; i++) R(m, x0 + 6 + i * 8, fy + fh - 6, 6, 6, '#6a4a2a');
        m.strokeStyle = '#a89870'; m.beginPath(); m.arc(x1 - 12, fy + fh - 5, 4, 0, Math.PI * 2); m.stroke();
      } else {
        // A shop on the ground floor, rooms over it.
        const bricks = { diner: '#9aa0a8', pawn: '#6a4a3a', guns: '#5a3a30', laundry: '#7a6a5a', bar: '#3a2a2a', barber: '#7a4a3a', dojo: '#5a3a22', gym: '#6a3a2a', tailor: '#5a4a44', cinema: '#5a2a3a', liquor: '#6a4030', garage: '#5a5450' };
        const base = bricks[t] || '#6a4a3a';
        if (t === 'diner') { R(m, x0, fy, wpx, fh, '#b8bec8'); for (let x = x0; x < x1; x += 2) R(m, x, fy, 1, fh, '#c8ced8'); R(m, x0, fy + 13, wpx, 2, '#c83a3a'); }
        else if (t === 'dojo') { R(m, x0, fy, wpx, fh, '#6a4a2a'); for (let x = x0; x < x1; x += 6) R(m, x, fy, 1, fh, '#4a3018'); R(m, x0 - 2, fy - 2, wpx + 4, 4, '#8a1a1a'); R(m, x0 - 4, fy - 4, 4, 3, '#8a1a1a'); R(m, x1, fy - 4, 4, 3, '#8a1a1a'); }
        else brickWall(fy, fh, base);
        if (t !== 'diner' && t !== 'cinema') winRow(upper + 2, 6, shade(base, 0.15), 0.4);
        const signs = {
          diner: ['STARLITE', '#5af0ff'], pawn: ['PAWN', '#ffd040'], guns: ['ACE GUNS', '#ff4a3a'], laundry: ['LAUNDRY', '#9ad8ff'], bar: ['LOW TIDE', '#4a8aff'],
          barber: ['BARBER', '#ff6a5a'], dojo: ['DOJO', '#ffffff'], gym: ['CORNER GYM', '#ffb040'], tailor: ["SAL'S", '#ffd8a0'], cinema: ['ROXY', '#ff5a8a'], liquor: ['LIQUOR', '#ff3a3a'], garage: ['AUTO REPAIR', '#e8e8e8'],
        }[t] || ['OPEN', '#ffd080'];
        if (t === 'cinema') {
          R(m, x0, fy, wpx, fh, '#3a1a24');
          R(m, x0 + 4, fy + 2, wpx - 8, 12, '#e8e0c8'); text(m, 'NOW SHOWING', x0 + 8, fy + 4, '#1a1a1a'); text(m, 'TAXI NIGHT', x0 + 10, fy + 9 - 0, '#7a1a1a');
          for (let x = x0 + 4; x < x1 - 4; x += 3) { R(m, x, fy + 1, 1, 1, '#ffd080'); R(m, x, fy + 14, 1, 1, '#ffd080'); }
          R(m, x0 + 6, fy + 17, 10, 14, '#c8a040'); R(m, x0 + 7, fy + 18, 8, 12, '#8a2a2a'); R(m, x1 - 16, fy + 17, 10, 14, '#c8a040'); R(m, x1 - 15, fy + 18, 8, 12, '#2a3a6a');
          R(m, x1 - 8, top + roofH - 10, 7, fh + 6, '#2a0a14');
          for (let i = 0; i < 4; i++) neons.push({ x: x1 - 6, y: top + roofH - 8 + i * 7, str: 'ROXY'[i], color: '#ff5a8a', s: 1 });
          lights.push({ x: x0 + wpx / 2, y: fy + 10, r: 40, color: '#ffd080', a: 0.4, kind: 'neon' });
          door('#2a1a1a', 10);
          return;
        }
        const sY = upper + (t === 'diner' ? 2 : 11);
        sign(signs[0], signs[1], sY, 1);
        if (t === 'diner') {
          for (let x = x0 + 4; x < x1 - 4; x += 14) if (Math.abs(x + 5 - doorX) > 10) { shopWindow(x, 11, lower + 1, 9, '#ffe8c0'); R(m, x + 2, lower + 7, 3, 3, '#c83a3a'); }
          door('#c8ced8'); R(m, doorX + 1, fy + fh - 11, 4, 6, '#3a5060');
        } else {
          if (['pawn', 'guns', 'laundry', 'bar', 'barber', 'tailor', 'liquor'].includes(t)) awning(lower - 4, t === 'guns' ? '#7a1a1a' : t === 'bar' ? '#1a2a4a' : '#2a5a3a', t === 'pawn' ? '#c8a040' : '#d8d0c0');
          const leftW = doorX - x0 - 6, rightX = doorX + 10;
          if (leftW > 6) shopWindow(x0 + 4, leftW, lower + 1, 9, t === 'bar' ? '#4a6aff' : t === 'laundry' ? '#d8f0ff' : '#ffd8a0');
          if (x1 - 4 - rightX > 6) shopWindow(rightX, x1 - 4 - rightX, lower + 1, 9, t === 'bar' ? '#4a6aff' : '#ffd8a0');
          if (t === 'pawn' || t === 'guns') for (let x = x0 + 4; x < x1 - 4; x += 3) if (Math.abs(x - doorX - 3) > 5) R(m, x, lower + 1, 1, 9, '#2a2a2a');
          if (t === 'pawn') for (let i = 0; i < 3; i++) { m.fillStyle = '#c8a040'; m.beginPath(); m.arc(x1 - 6 - (i % 2) * 3, sY - 6 + i * 2, 1.6, 0, Math.PI * 2); m.fill(); }
          if (t === 'barber') { R(m, doorX + 8, lower + 1, 2, 10, '#e8e8e8'); props.push({ k: 'pole', x: doorX + 8, y: lower + 1 }); }
          if (t === 'garage') { R(m, x0 + 4, lower - 4, wpx - 22, 20, '#3a3a3e'); for (let yy = lower - 3; yy < lower + 16; yy += 3) R(m, x0 + 4, yy, wpx - 22, 1, '#2e2e32'); }
          if (t === 'gym') { R(m, x0 + 4, upper + 2, 7, 6, '#c83a3a'); R(m, x0 + 5, upper + 3, 5, 3, '#e85a5a'); }
          door(t === 'dojo' ? '#c8b890' : t === 'bar' ? '#1a1418' : '#3a2a20');
        }
      }
    }
    function buildMap() {
      drawGround();
      for (const l of LOTS) drawLot(l);
      // Fire hydrants, trash cans, mailboxes, phone booths: a few along the sidewalks.
      const r = rnd(99);
      for (let i = 0; i < 70; i++) {
        const x = Math.floor(r() * MW), y = Math.floor(r() * MH);
        if (kind(x, y) !== K.WALK || LOTS.some((l) => l.door[0] === x && l.door[1] === y)) continue;
        const px = x * T + 3 + r() * 8, py = y * T + 4 + r() * 6, what = r();
        if (what < 0.3) { R(m, px, py, 3, 5, '#b8281e'); R(m, px - 1, py + 1, 5, 1, '#8a1a14'); }
        else if (what < 0.55) { R(m, px, py, 5, 6, '#4a4e50'); R(m, px, py, 5, 1, '#6a6e70'); R(m, px + 1, py - 1, 3, 1, '#3a3e40'); }
        else if (what < 0.7) { R(m, px, py, 4, 6, '#2a4a8a'); R(m, px, py, 4, 2, '#3a5aa0'); }
        else if (what < 0.8) { R(m, px, py - 8, 6, 14, '#7a1a14'); R(m, px + 1, py - 7, 4, 8, '#a8c8d8'); windows.push({ x: px + 1, y: py - 7, w: 4, h: 8, color: '#e8f0ff', flicker: true }); }
        else { R(m, px, py, 6, 4, '#3a2e24'); R(m, px + 1, py - 2, 4, 2, '#5a8a3a'); }
      }
    }
    buildMap();

    // Light sprites, one per colour, to add up at night.
    const lightCache = new Map();
    function lightSprite(color) {
      if (lightCache.has(color)) return lightCache.get(color);
      const c = mk(64, 64), g = c.getContext('2d');
      const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      const [rr, gg, bb] = hexRgb(color);
      grd.addColorStop(0, `rgba(${rr},${gg},${bb},1)`); grd.addColorStop(0.35, `rgba(${rr},${gg},${bb},0.45)`); grd.addColorStop(1, `rgba(${rr},${gg},${bb},0)`);
      g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
      lightCache.set(color, c);
      return c;
    }
    const vignette = (() => {
      const c = mk(W, H), g = c.getContext('2d');
      const grd = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.62);
      grd.addColorStop(0, 'rgba(0,0,0,0)'); grd.addColorStop(1, 'rgba(0,0,0,0.65)');
      g.fillStyle = grd; g.fillRect(0, 0, W, H);
      return c;
    })();

    // ---- state
    const saved = (() => { const v = store.get(); return v && typeof v === 'object' ? v : {}; })();
    const st = {
      q: null, shown: saved.shown && typeof saved.shown === 'object' ? { ...saved.shown } : null, time: 0,
      scene: 'city', cam: { x: SAFE[0] * T - W / 2, y: SAFE[1] * T - H / 2 },
      hero: { x: SAFE[0] * T + 8, y: SAFE[1] * T + 12, path: [], dir: 'd', walk: 0, goal: null, wait: 2, hidden: 0, inside: null },
      people: [], workers: [], cars: [], room: null, shop: null, note: '', fail: '', fade: 0, fadeFn: null,
      fx: [], says: [], banners: [], shake: 0, flash: null, aura: null, shield: 0, police: 0, dawn: 0, dash: 0, tint: null, combo: 0, boss: null, glow: 0,
      sprint: false, rain: [], wantShop: null,
    };
    const save = () => store.set({ shown: st.shown });

    // People on the sidewalks, people at work, cars on the roads.
    const pr = rnd(daySeed);
    const sidewalk = [];
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (kind(x, y) === K.WALK) sidewalk.push([x, y]);
    for (let i = 0; i < 26; i++) {
      const [x, y] = sidewalk[Math.floor(pr() * sidewalk.length)];
      const look = i < 2 ? LOOK.cop : i === 2 ? { ...LOOK.punk, hair: '#4aff6a' } : randomLook(pr);
      st.people.push({ x: x * T + 8, y: y * T + 12, path: [], dir: 'd', walk: pr() * 4, look, wait: pr() * 6, hidden: 0, speed: 22 + pr() * 12 });
    }
    const lotOf = (type) => LOTS.find((l) => l.type === type);
    const atDoor = (type, dx, look, dir = 'd', act = null) => { const l = lotOf(type); st.workers.push({ x: l.door[0] * T + 8 + dx, y: l.door[1] * T + 6, look, dir, act, walk: 0 }); };
    atDoor('regent', -12, LOOK.doorman);
    atDoor('club', 14, LOOK.bouncer);
    atDoor('diner', -26, LOOK.cook, 'r', 'smoke');
    atDoor('barber', 12, { ...LOOK.clerk, coat: '#e8e4dc', style: 'coat' }, 'd', 'smoke');
    atDoor('subway', -40, LOOK.vendor, 'd', 'paper');
    atDoor('hotel', -16, { ...randomLook(rnd(5)), style: 'dress', hairdo: 'long', coat: '#a0284a' }, 'r', 'smoke');
    const lanes = [];
    for (const r0 of HR) { lanes.push({ axis: 'x', at: r0 * T + 6, dir: -1 }); lanes.push({ axis: 'x', at: (r0 + 1) * T + 9, dir: 1 }); }
    for (const r0 of VR) { lanes.push({ axis: 'y', at: r0 * T + 7, dir: 1 }); lanes.push({ axis: 'y', at: (r0 + 1) * T + 8, dir: -1 }); }
    const CARS = ['#6a2a1e', '#2a3a5a', '#5a5a2a', '#e8c040', '#3a3a3a', '#8a6a4a', '#2a4a3a', '#7a7a80', '#e8c040', '#10101a'];
    for (let i = 0; i < 12; i++) {
      const lane = lanes[i % lanes.length];
      const len = lane.axis === 'x' ? MW * T : 37 * T;
      const color = CARS[i % CARS.length];
      st.cars.push({ lane, pos: pr() * len, v: 34 + pr() * 22, color, taxi: color === '#e8c040', cop: i === 9 });
    }

    // ---- the record changes
    const places = () => st.q?.places || [];
    const placeOk = (i) => !!places()[i];
    function set(q) {
      if (!q || !Number.isFinite(q.level)) return;
      const before = st.q;
      st.q = q;
      if (!st.shown) { st.shown = {}; for (const p of places()) st.shown[p.i] = p.cleared; save(); }
      for (const p of places()) {
        if (st.shown[p.i] == null || st.shown[p.i] > p.cleared) st.shown[p.i] = p.cleared;
        if (p.cleared - st.shown[p.i] > 4) { st.note = `Cleared jobs at ${p.name}`; st.shown[p.i] = p.cleared - 3; }
      }
      save();
      if (before && q.level > before.level) {
        st.banners.push({ text: `LEVEL ${q.level}`, sub: 'stronger', color: '#ffffff', t: 0, dur: 2.6 });
        st.fx.push({ k: 'beam', color: '#ffffff', t: 0, dur: 1.4 });
        burst(heroAt(), 18, '#ffffff', 40);
      }
      const power = (x) => Object.values(x?.gear || {}).reduce((s, it) => s + (it?.power || 0), 0);
      if (before && (power(q) > power(before) || (q.weapon?.key && q.weapon.key !== before.weapon?.key))) st.glow = 2.5;
      if (before && q.go !== before.go && st.scene === 'city') st.hero.goal = null;
    }

    // ---- what a win looks like (the effects live in screen space)
    function heroAt() {
      if (st.scene === 'room' && st.room) return [st.room.hero.x, st.room.hero.y];
      if (st.scene === 'shop') return [W / 2, 96];
      return [st.hero.x - st.cam.x, st.hero.y - st.cam.y];
    }
    function burst([x, y], n, color, speed = 30, up = 12) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, v = speed * (0.4 + Math.random() * 0.8);
        st.fx.push({ k: 'spark', x, y: y - up, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 10, t: 0, dur: 0.6 + Math.random() * 0.5, color });
      }
    }
    const say = (text, color, delay = 0, big = false, at = heroAt()) => { st.says.push({ text, color, x: at[0], y: Math.max(14, at[1] - 26), t: -delay, dur: 1.6, big }); };

    function win(w) {
      if (!w) return;
      const t = w.tier;
      const col = t == null ? '#8a8a96' : tierColor(t);
      const [hx, hy] = heroAt();
      say(`+${w.xp} XP`, col);
      if (t == null) return;
      if (w.gold) say(`+$${w.gold}`, '#7dff9a', 0.35);
      const energy = Q.energyOf ? Q.energyOf(w) : 1;
      if (energy) say(`+${energy} energy`, '#ffd25a', 0.7);
      for (let i = 0; i < 3 + t * 2; i++) st.fx.push({ k: 'coin', x: hx, y: hy - 8, vx: (Math.random() - 0.5) * 50, vy: -30 - Math.random() * 30, t: -i * 0.04, dur: 1.3, floor: hy + 2 });
      if (w.kind === 'sprint') st.dash = 3;
      if (w.kind === 'block') { st.police = 3.2; say('Shift done', '#9fd8ff', 1.05); }
      if (w.kind === 'aar') st.dawn = 6;
      if (w.kind === 'craving') { st.shield = 8; say('Held the line', '#9fd8ff', 1.05); }
      if (w.kind === 'unstick') { st.fx.push({ k: 'ring', x: hx, y: hy, t: 0, dur: 0.8, color: '#ffffff', r: 40 }); say('Unstuck!', '#ffffff', 1.05); }
      if (t >= 1) st.fx.push({ k: 'crate', x: hx + 14, y: -12, ground: hy, vy: 0, t: 0, dur: 3.4, color: col, item: w.item ? col : null, opened: false });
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
      const r = st.room;
      if (st.scene === 'room' && r && r.phase === 'fight' && t >= 2) {
        const f = r.foes.find((x) => !x.ko);
        if (f) { f.stagger = 0.5; st.says.push({ text: 'CRIT!', color: col, x: f.x, y: f.y - 30, t: -0.3, dur: 1.2, big: true }); }
      }
    }

    // ---- the hero in the street: where it goes and why
    const STYLE_WORD = { blunt: 'blunt', blade: 'blade', gun: 'gun' };
    function hint(p) {
      if (!p) return '';
      if (!p.match && p.next?.weak) return `try a ${STYLE_WORD[p.next.weak]} weapon, or +${p.shortBy}% power`;
      return `needs +${p.shortBy}% power`;
    }
    const pending = () => places().find((p) => (st.shown?.[p.i] ?? p.cleared) < p.cleared);
    const tileOf = (e) => [clamp(Math.floor(e.x / T), 0, MW - 1), clamp(Math.floor((e.y - 4) / T), 0, MH - 1)];
    function walkTo(e, tile) {
      let from = tileOf(e);
      if (!walkable(...from)) { const near = sidewalk.reduce((a, s) => (Math.hypot(s[0] - from[0], s[1] - from[1]) < Math.hypot(a[0] - from[0], a[1] - from[1]) ? s : a), sidewalk[0]); from = near; e.x = near[0] * T + 8; e.y = near[1] * T + 12; }
      e.path = route(from, tile);
      return e.path.length > 0 || (from[0] === tile[0] && from[1] === tile[1]);
    }
    function decide() {
      const h = st.hero, q = st.q;
      if (!q) return;
      if (st.wantShop) { const key = st.wantShop; st.wantShop = null; h.goal = { k: 'shop', key }; walkTo(h, shopDoor(key)); return; }
      const p = pending();
      if (p) { h.goal = { k: 'job', i: p.i }; walkTo(h, PLACES[p.i].door); return; }
      const here = places()[q.place];
      const failKey = here ? `${here.i}:${here.next?.n}:${q.atk}:${q.def}` : '';
      if (here && q.energy > 0 && !here.canWin && st.fail !== failKey) { st.fail = failKey; h.goal = { k: 'fail', i: here.i }; walkTo(h, PLACES[here.i].door); return; }
      // Nothing to do: rest somewhere when out of energy, else walk the beat.
      const r = Math.random();
      if (q.energy <= 0 && r < 0.6) { const l = [lotOf('diner'), lotOf('bar'), lotOf('hotel')][Math.floor(Math.random() * 3)]; h.goal = { k: 'rest', lot: l }; walkTo(h, l.door); return; }
      const near = sidewalk.filter((s) => Math.abs(s[0] - h.x / T) < 14 && Math.abs(s[1] - h.y / T) < 10);
      h.goal = { k: 'beat' };
      walkTo(h, near[Math.floor(Math.random() * near.length)] || SAFE);
    }
    function arrive() {
      const h = st.hero, g = h.goal;
      h.goal = null;
      if (!g) return;
      if (g.k === 'job' || g.k === 'fail') fadeTo(() => enterRoom(g.i, g.k === 'fail'));
      else if (g.k === 'shop') fadeTo(() => enterShop(g.key));
      else if (g.k === 'rest') { h.hidden = 15 + Math.random() * 25; h.inside = g.lot; }
      else h.wait = 1 + Math.random() * 3;
    }
    function fadeTo(fn) { if (!st.fadeFn) { st.fadeFn = fn; st.fade = 0.001; } }
    function toStreet(door) { st.scene = 'city'; st.room = null; st.shop = null; st.hero.x = door[0] * T + 8; st.hero.y = door[1] * T + 12; st.hero.path = []; st.hero.goal = null; st.hero.wait = 0.8; st.hero.dir = 'd'; }

    // ---- inside a job: waves of bad guys, one job at a time
    const BOSS_NAMES = ['Big Sal', 'Johnny Knuckles', 'The Dutchman', 'Mama Rizzo', 'Frankie Two-Times', 'Vic the Knife', 'Lucky Moran', 'Eddie Ice'];
    function enterRoom(i, failing) {
      st.scene = 'room';
      st.room = { place: i, failing, phase: 'enter', t: 0, hero: { x: W / 2, y: H + 6, dir: 'u', walk: 0, act: null, actT: 0, hp: 1, hurt: 0 }, foes: [], jobN: 0, bg: roomCanvas(i) };
      nextWave();
    }
    function nextWave() {
      const r = st.room, p = places()[r.place];
      if (!p) return;
      const n = r.failing ? p.next.n : (st.shown[p.i] ?? 0) + 1;
      const job = Q.job ? Q.job(p.i, n) : p.next;
      r.job = job; r.jobN = n; r.phase = 'wave'; r.t = 0; r.foes = []; r.paid = false;
      const count = job.boss ? 3 : 1 + ((n * 5 + p.i) % 3);
      for (let k = 0; k < count; k++) {
        const kind2 = job.boss && k === 0 ? 'boss' : job.kind === 'boss' ? Q.PLACES?.[p.i]?.foes?.[k % 2] || 'thug' : job.kind;
        const tx = W / 2 + (k - (count - 1) / 2) * 34, ty = 50 + (k % 2) * 8;
        r.foes.push({ kind: kind2, x: tx + (Math.random() - 0.5) * 20, y: 12, tx, ty, hp: 1, ko: 0, stagger: 0, hit: 0, dir: 'd', walk: 0, name: kind2 === 'boss' ? BOSS_NAMES[(n + p.i * 3) % BOSS_NAMES.length] : null });
      }
      st.banners.push({ text: job.boss ? 'BOSS' : `JOB ${n}`, sub: `${p.name}${job.boss ? ` · ${r.foes[0].name}` : ` · ${(Q.FOE_NAMES || {})[job.kind] || job.kind}`}`, color: job.boss ? '#ffb340' : '#e8e0c8', t: 0, dur: 1.6 });
    }
    function stepRoom(dt) {
      const r = st.room, h = r.hero;
      r.t += dt;
      h.actT = Math.max(0, h.actT - dt);
      if (!h.actT) h.act = null;
      h.hurt = Math.max(0, h.hurt - dt);
      const wep = st.q?.weapon || { style: 'blunt', key: 'fists' };
      const speed = (st.sprint || st.dash ? 70 : 44) * dt;
      for (const f of r.foes) {
        f.stagger = Math.max(0, f.stagger - dt); f.hit = Math.max(0, f.hit - dt);
        if (f.ko) { f.ko += dt; continue; }
        const dx = f.tx - f.x, dy = f.ty - f.y, d = Math.hypot(dx, dy);
        if (d > 1) { f.x += (dx / d) * Math.min(d, 30 * dt); f.y += (dy / d) * Math.min(d, 30 * dt); f.walk += dt; } else f.dir = h.x < f.x - 8 ? 'l' : h.x > f.x + 8 ? 'r' : 'd';
      }
      if (r.phase === 'enter' || r.phase === 'wave') {
        const ty = 96;
        if (h.y > ty) { h.y = Math.max(ty, h.y - speed); h.walk += dt; h.dir = 'u'; }
        if (r.t > 1.3 && h.y <= ty + 1) { r.phase = 'fight'; r.t = 0; r.swing = 0; }
        return;
      }
      if (r.phase === 'fight') {
        const target = r.foes.find((f) => !f.ko);
        if (!target) { r.phase = 'won'; r.t = 0; return; }
        const p = places()[r.place];
        const range = wep.style === 'gun' ? 46 : 14;
        const ax = target.x + (h.x < target.x ? -range * 0.7 : range * 0.7), ay = target.y + (wep.style === 'gun' ? range * 0.7 : 6);
        const dx = ax - h.x, dy = ay - h.y, d = Math.hypot(dx, dy);
        if (d > 3) { h.x += (dx / d) * Math.min(d, speed * 1.2); h.y += (dy / d) * Math.min(d, speed * 1.2); h.walk += dt; h.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : dy > 0 ? 'd' : 'u'; return; }
        h.dir = Math.abs(target.x - h.x) > Math.abs(target.y - h.y) ? (target.x > h.x ? 'r' : 'l') : target.y > h.y ? 'd' : 'u';
        r.swing = (r.swing || 0) + dt;
        const beat = wep.style === 'gun' ? 0.42 : wep.style === 'blade' ? 0.36 : 0.5;
        if (r.swing < beat) return;
        r.swing = 0;
        const total = r.foes.length;
        h.act = wep.style === 'gun' ? 'shoot' : wep.style === 'blade' ? 'slash' : 'swing'; h.actT = 0.22;
        const f = Q.fight && st.q ? Q.fight(st.q, r.job) : { blows: 4, dealt: 10, wins: true };
        const blows = clamp(Math.ceil(f.blows / total), 1, 4);
        const dmg = r.failing ? 1 / (blows * 3) : 1 / blows;
        target.hp = Math.max(r.failing ? 0.2 : 0, target.hp - dmg); target.hit = 0.18; target.stagger = 0.12;
        st.says.push({ text: String(Math.round(f.dealt)), color: p?.match ? '#ffd25a' : '#ffffff', x: target.x + 4, y: target.y - 26, t: 0, dur: 0.7 });
        if (wep.style === 'gun') { st.fx.push({ k: 'tracer', x: h.x, y: h.y - 12, x2: target.x, y2: target.y - 10, t: 0, dur: 0.12 }); st.fx.push({ k: 'shell', x: h.x, y: h.y - 10, vx: (Math.random() - 0.5) * 30, vy: -30, t: 0, dur: 0.6 }); }
        else st.fx.push({ k: 'slash', x: (h.x + target.x) / 2, y: (h.y + target.y) / 2 - 10, t: 0, dur: 0.2, color: wep.style === 'blade' ? '#e8f4ff' : '#ffffff', blade: wep.style === 'blade' });
        burst([target.x, target.y - 8], wep.style === 'blade' ? 5 : 3, wep.style === 'blade' ? '#c83a3a' : '#ffffff', 26, 0);
        if (target.hp <= 0) { target.ko = 0.001; burst([target.x, target.y - 6], 10, '#ffd25a', 26, 0); }
        // They hit back.
        if (Math.random() < 0.45) { h.hurt = 0.18; h.hp = Math.max(r.failing ? 0 : 0.25, h.hp - (r.failing ? 0.16 : 0.04)); }
        if (r.failing && h.hp <= 0) { r.phase = 'lost'; r.t = 0; st.note = `${p.name} job ${r.jobN}: ${hint(p)}`; }
        return;
      }
      if (r.phase === 'won') {
        if (!r.paid) {
          r.paid = true;
          const p = places()[r.place];
          say(`+$${r.job.pay}`, '#7dff9a', 0.2);
          st.says.push({ text: r.job.boss ? 'BOSS DOWN' : 'JOB DONE', color: '#ffd25a', x: W / 2, y: 30, t: 0, dur: 1.3, big: r.job.boss });
          for (let i = 0; i < 6; i++) st.fx.push({ k: 'coin', x: h.x, y: h.y - 8, vx: (Math.random() - 0.5) * 50, vy: -30 - Math.random() * 30, t: -i * 0.04, dur: 1.3, floor: h.y + 2 });
          st.shown[p.i] = Math.max(st.shown[p.i] || 0, Math.min(p.cleared, r.jobN)); save();
        }
        if (r.t > 1.6) {
          const p = places()[r.place];
          if (p && st.shown[p.i] < p.cleared) nextWave();
          else { r.phase = 'leave'; r.t = 0; }
        }
        return;
      }
      if (r.phase === 'lost') {
        h.y = Math.min(H + 10, h.y + dt * 60); h.dir = 'd'; h.walk += dt;
        if (r.t > 1.3) { r.phase = 'gone'; fadeTo(() => toStreet(PLACES[r.place].door)); }
        return;
      }
      if (r.phase === 'leave') {
        h.dir = 'd';
        if (h.x !== W / 2) h.x += clamp(W / 2 - h.x, -speed, speed);
        h.y += speed; h.walk += dt;
        if (h.y > H + 4) { r.phase = 'gone'; fadeTo(() => toStreet(PLACES[r.place].door)); }
      }
    }

    // ---- shops: the hero goes in while the counter is open
    function enterShop(key) {
      st.scene = 'shop';
      st.shop = { key, t: 0, bg: shopCanvas(key), hero: { x: W / 2, y: H + 4, dir: 'u', walk: 0 }, customers: [] };
      const r = rnd(key.length * 31 + daySeed);
      for (let i = 0; i < 1 + Math.floor(r() * 2); i++) st.shop.customers.push({ x: 30 + r() * (W - 60), y: 78 + r() * 18, look: randomLook(r), dir: r() < 0.5 ? 'u' : 'l', walk: 0, sway: r() * 6 });
      opts.onShop?.(key);
    }
    function leaveShop() {
      if (st.scene === 'shop' && st.shop) { const key = st.shop.key; st.shop.leaving = true; fadeTo(() => toStreet(shopDoor(key))); }
      else if (st.hero.goal?.k === 'shop') st.hero.goal = null;
    }

    // ---- moving on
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
      stepCars(dt);
      for (const p of st.people) stepPerson(p, dt);
      if (st.q && !st.fadeFn) {
        if (st.scene === 'city') stepHero(dt);
        else if (st.scene === 'room' && st.room) stepRoom(dt);
        else if (st.scene === 'shop' && st.shop) {
          const s = st.shop; s.t += dt;
          if (s.hero.y > 84) { s.hero.y -= dt * 40; s.hero.walk += dt; }
          for (const c of s.customers) { c.sway += dt; }
        }
      }
      // The camera follows the hero, a little behind.
      const tx = clamp(st.hero.x - W / 2, 0, MW * T - W), ty = clamp(st.hero.y - 8 - H / 2, 0, MH * T - H);
      const k = Math.min(1, dt * 4);
      st.cam.x += (tx - st.cam.x) * k; st.cam.y += (ty - st.cam.y) * k;
      if (rainy) {
        for (let i = 0; i < 4; i++) st.rain.push({ x: Math.random() * (W + 40), y: -4, v: 160 + Math.random() * 60, t: 0 });
        for (const d of st.rain) { d.y += d.v * dt; d.x -= d.v * 0.25 * dt; d.t += dt; }
        st.rain = st.rain.filter((d) => d.y < H && st.rain.length < 260);
      }
      stepFx(dt);
    }
    function moveAlong(e, dt, speed) {
      const next = e.path[0];
      if (!next) return true;
      const tx = next[0] * T + 8, ty = next[1] * T + 12;
      const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy);
      e.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : dy > 0 ? 'd' : 'u';
      e.walk += dt;
      const s = speed * dt;
      if (d <= s) { e.x = tx; e.y = ty; e.path.shift(); } else { e.x += (dx / d) * s; e.y += (dy / d) * s; }
      return e.path.length === 0;
    }
    function stepHero(dt) {
      const h = st.hero;
      if (h.hidden > 0) {
        h.hidden -= dt;
        if (st.wantShop || pending() || h.hidden <= 0) { h.hidden = 0; const l = h.inside; h.inside = null; if (l) { h.x = l.door[0] * T + 8; h.y = l.door[1] * T + 12; } h.wait = 0.4; }
        return;
      }
      if (h.goal) {
        if (h.goal.k === 'beat' && (st.wantShop || pending())) { h.goal = null; h.path = []; return; }
        if (moveAlong(h, dt, st.sprint || st.dash ? 72 : 44)) arrive();
        return;
      }
      h.wait -= dt;
      if (h.wait <= 0 || st.wantShop || pending()) decide();
    }
    function stepPerson(p, dt) {
      if (p.hidden > 0) { p.hidden -= dt; return; }
      if (p.path.length) { if (moveAlong(p, dt, p.speed) && p.shop) { p.hidden = 8 + Math.random() * 20; p.shop = false; } return; }
      p.wait -= dt;
      if (p.wait > 0) return;
      p.wait = 1 + Math.random() * 5;
      const from = tileOf(p);
      if (Math.random() < 0.25) { const l = LOTS[Math.floor(Math.random() * LOTS.length)]; if (Math.abs(l.door[0] - from[0]) + Math.abs(l.door[1] - from[1]) < 24) { p.path = route(from, l.door); p.shop = true; return; } }
      const near = sidewalk.filter((s) => Math.abs(s[0] - from[0]) + Math.abs(s[1] - from[1]) < 12);
      const to = near[Math.floor(Math.random() * near.length)];
      if (to) p.path = route(from, to).slice(0, 40);
    }
    function stepCars(dt) {
      for (const c of st.cars) {
        const len = c.lane.axis === 'x' ? MW * T : 37 * T;
        let v = c.v;
        for (const o of st.cars) {
          if (o === c || o.lane !== c.lane) continue;
          const ahead = (o.pos - c.pos) * c.lane.dir;
          if (ahead > 0 && ahead < 30) v = Math.min(v, o.v * 0.9);
        }
        c.pos += v * dt * c.lane.dir;
        if (c.pos > len + 30) c.pos = -30;
        if (c.pos < -30) c.pos = len + 30;
      }
    }
    function stepFx(dt) {
      for (const p of st.fx) {
        p.t += dt;
        if (p.t < 0) continue;
        if (p.k === 'spark') { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 50 * dt; }
        if (p.k === 'shell') { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 140 * dt; }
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

    // ---- drawing people
    function person(c, x, y, look, dir, walk, opt = {}) {
      x = Math.round(x); y = Math.round(y);
      const big = look.big ? 1 : 0;
      const ph = walk > 0 ? Math.floor(walk * 8) % 4 : 0;
      const step = ph === 1 ? 1 : ph === 3 ? -1 : 0;
      const ko = opt.ko;
      if (ko) {
        c.globalAlpha = Math.max(0, 1 - (ko - 0.8) / 0.8);
        R(c, x - 8, y - 4, 16, 4, look.coat); R(c, x + 6, y - 5, 4, 4, look.skin); R(c, x - 10, y - 3, 3, 2, look.pants);
        c.globalAlpha = 1;
        return;
      }
      c.globalAlpha = 0.35; R(c, x - 5 - big, y - 1, 10 + big * 2, 2, '#000'); c.globalAlpha = 1;
      const flash = opt.hit ? '#ffffff' : null;
      const col = (v) => flash || v;
      const side = dir === 'l' || dir === 'r', f = dir === 'l' ? -1 : 1;
      const bw = (side ? 6 : 8) + big * 2, top = y - 21 - big * 2;
      // Legs.
      const legY = y - 7;
      if (look.style === 'dress') { R(c, x - bw / 2, legY - 1, bw, 5, col(look.coat)); R(c, x - 2, y - 3, 1, 2, col(look.skin)); R(c, x + 1, y - 3, 1, 2, col(look.skin)); R(c, x - 3 + (side ? step : 0), y - 1, 2, 1, look.shoes); R(c, x + 1 - (side ? step : 0), y - 1, 2, 1, look.shoes); }
      else if (side) { R(c, x - 2 + step, legY, 2, 6, col(look.pants)); R(c, x - step, legY, 2, 6, col(shade(look.pants, -0.2))); R(c, x - 2 + step + (f > 0 ? 0 : -1), y - 1, 3, 1, look.shoes); R(c, x - step + (f > 0 ? 0 : -1), y - 1, 3, 1, look.shoes); }
      else { R(c, x - 3 - big, legY - (step > 0 ? 1 : 0), 2 + big, 6, col(look.pants)); R(c, x + 1, legY - (step < 0 ? 1 : 0), 2 + big, 6, col(look.pants)); R(c, x - 3 - big, y - 1, 3, 1, look.shoes); R(c, x + 1, y - 1, 3, 1, look.shoes); }
      // Body.
      const coatC = col(look.coat);
      const bodyTop = top + 7, bodyH = look.style === 'trench' ? 11 : 8;
      R(c, x - bw / 2, bodyTop, bw, bodyH, coatC);
      R(c, x - bw / 2, bodyTop, bw, 1, col(shade(look.coat, 0.15)));
      if (look.style === 'tank' && !side) { R(c, x - 2, bodyTop, 4, 2, col(look.skin)); }
      if ((look.style === 'suit' || look.style === 'vest') && !side && dir !== 'u') { R(c, x - 1, bodyTop, 2, 5, col(look.shirt || '#d8d4cc')); R(c, x, bodyTop + 1, 1, 4, col(look.tie || '#3a1a1a')); }
      if (look.style === 'jacket' && dir !== 'u') { R(c, x - (side ? 0 : 1), bodyTop + 1, 1, 6, col(look.trim)); if (!side) R(c, x - bw / 2, bodyTop + 6, bw, 1, col(shade(look.coat, -0.3))); }
      if (look.style === 'gi') { R(c, x - bw / 2, bodyTop + 5, bw, 1, look.belt); if (!side) R(c, x - 1, bodyTop, 2, 4, col(shade(look.coat, -0.15))); }
      if (look.apron && dir !== 'u') R(c, x - 3, bodyTop + 3, 6, 6, '#f4f0e8');
      if (look.vest) R(c, x - bw / 2 + 1, bodyTop + 1, bw - 2, 5, col('#5a5e62'));
      if (look.chain && !side) R(c, x - 2, bodyTop + 2, 4, 1, '#e8c040');
      if (look.badge && !side) R(c, x + 1, bodyTop + 2, 1, 1, '#e8c040');
      if (look.studs) for (let i = 0; i < bw; i += 2) R(c, x - bw / 2 + i, bodyTop, 1, 1, '#c8c8c8');
      if (look.gold) R(c, x - bw / 2, bodyTop + 2, bw, 1, '#c8a050');
      // Arms.
      const armSwing = walk > 0 ? (ph === 1 ? 1 : ph === 3 ? -1 : 0) : 0;
      const act = opt.act;
      if (side) {
        if (act) { R(c, x + f * 2 - (f < 0 ? 4 : 0), bodyTop + 2, 5, 2, coatC); R(c, x + f * 6 - (f < 0 ? 1 : 0), bodyTop + 2, 2, 2, col(look.gloves ? '#111' : look.skin)); }
        else { R(c, x - 1 + armSwing * f, bodyTop + 1, 2, 6, col(shade(look.coat, -0.2))); R(c, x - 1 + armSwing * f, bodyTop + 7, 2, 1, col(look.gloves ? '#111' : look.skin)); }
      } else {
        R(c, x - bw / 2 - 2, bodyTop + 1 + armSwing, 2, 6, col(shade(look.coat, -0.15))); R(c, x + bw / 2, bodyTop + 1 - armSwing, 2, 6, col(shade(look.coat, -0.15)));
        if (look.style !== 'tank') { R(c, x - bw / 2 - 2, bodyTop + 7 + armSwing, 2, 1, col(look.gloves ? '#111' : look.skin)); R(c, x + bw / 2, bodyTop + 7 - armSwing, 2, 1, col(look.gloves ? '#111' : look.skin)); }
        else { R(c, x - bw / 2 - 2, bodyTop + 1 + armSwing, 2, 7, col(look.skin)); R(c, x + bw / 2, bodyTop + 1 - armSwing, 2, 7, col(look.skin)); }
      }
      // Head.
      const hx = x - 3, hy = top;
      R(c, hx, hy + 1, 6, 6, col(look.skin));
      if (look.hairdo === 'afro') { c.fillStyle = look.hair; c.beginPath(); c.arc(x, hy + 2, 5, 0, Math.PI * 2); c.fill(); if (dir !== 'u') R(c, hx + 1, hy + 3, 4, 4, col(look.skin)); }
      else if (look.hairdo === 'mohawk') { R(c, x - 1, hy - 3, 2, 5, look.hair); }
      else if (look.hairdo === 'bald') { R(c, hx + 1, hy + 1, 4, 1, shade(look.skin, 0.2)); }
      else if (look.hairdo === 'long') { R(c, hx - 1, hy, 8, 3, look.hair); R(c, hx - 1, hy + 2, 2, 7, look.hair); R(c, hx + 5, hy + 2, 2, 7, look.hair); if (dir === 'u') R(c, hx, hy, 6, 8, look.hair); }
      else { R(c, hx, hy, 6, 2, look.hair); if (dir === 'u') R(c, hx, hy, 6, 5, look.hair); else if (side) R(c, f > 0 ? hx : hx + 4, hy, 2, 4, look.hair); if (look.hairdo === 'slick') R(c, hx + 1, hy, 4, 1, shade(look.hair, 0.3)); }
      if (dir !== 'u') {
        const ex = side ? (f > 0 ? hx + 4 : hx + 1) : hx + 1;
        if (look.shades || look.goggles) R(c, side ? ex - 1 : hx + 1, hy + 3, side ? 2 : 4, 1, look.goggles ? '#7a8a6a' : '#0a0a0a');
        else { R(c, ex, hy + 3, 1, 1, '#141414'); if (!side) R(c, hx + 4, hy + 3, 1, 1, '#141414'); }
        if (side) R(c, f > 0 ? hx + 6 : hx - 1, hy + 4, 1, 1, col(look.skin));
        if (look.mask) R(c, side ? (f > 0 ? hx + 2 : hx) : hx, hy + 4, side ? 5 : 6, 3, look.mask);
        if (look.cigar) { R(c, side ? (f > 0 ? hx + 6 : hx - 3) : hx + 4, hy + 5, 3, 1, '#7a4a2a'); }
      }
      if (look.hat === 'fedora') { R(c, hx - 2, hy + 1, 10, 1, look.hatC); R(c, hx, hy - 2, 6, 3, look.hatC); R(c, hx, hy, 6, 1, shade(look.hatC, -0.35)); }
      else if (look.hat === 'cap' || look.hat === 'cop') { R(c, hx, hy - 1, 6, 3, look.hatC); if (dir !== 'u') R(c, side ? (f > 0 ? hx + 4 : hx - 2) : hx, hy + 1, side ? 4 : 6, 1, shade(look.hatC, -0.3)); if (look.hat === 'cop') R(c, x, hy, 1, 1, '#e8c040'); }
      else if (look.hat === 'hood') { R(c, hx - 1, hy - 1, 8, 4, look.hatC); R(c, hx - 1, hy + 2, 1, 5, look.hatC); R(c, hx + 6, hy + 2, 1, 5, look.hatC); }
      else if (look.hat === 'paper') R(c, hx, hy - 2, 6, 3, '#ffffff');
      // What they carry.
      if (look.extra === 'case') R(c, x + bw / 2, bodyTop + 6, 4, 4, '#3a2416');
      if (look.extra === 'bag') R(c, x - bw / 2 - 3, bodyTop + 5, 3, 4, '#8a2a3a');
      if (look.extra === 'paper' && !side) R(c, x - 3, bodyTop + 2, 6, 4, '#d8d4c8');
      if (look.extra === 'cane') R(c, x + bw / 2 + 1, bodyTop + 4, 1, 10, '#3a2416');
      if (opt.weapon) drawWeapon(c, x, bodyTop, dir, opt.weapon, act, opt.actT || 0);
    }
    function drawWeapon(c, x, bodyTop, dir, wep, act, actT) {
      const side = dir === 'l' || dir === 'r', f = dir === 'l' ? -1 : 1;
      const style = wep.style || 'blunt';
      if (wep.key === 'fists') return;
      if (act) {
        if (style === 'gun') { const gx = side ? x + f * 7 : x + 4; const gy = bodyTop + 2; R(c, side ? (f > 0 ? gx : gx - 4) : gx, side ? gy : gy - (dir === 'u' ? 4 : -2), side ? 5 : 2, side ? 2 : 5, '#1a1a1e'); if (actT > 0.1) { c.fillStyle = '#ffe070'; const mx = side ? gx + f * 6 : gx + 1, my = side ? gy + 1 : dir === 'u' ? gy - 6 : gy + 8; c.beginPath(); c.arc(mx, my, 2.5, 0, Math.PI * 2); c.fill(); } }
        else { const len = style === 'blade' ? 11 : 8; const a = (side ? (f > 0 ? -0.4 : Math.PI + 0.4) : dir === 'u' ? -Math.PI / 2 : Math.PI / 2) + (actT - 0.11) * 8 * (f || 1); c.strokeStyle = style === 'blade' ? '#dfe8f0' : wep.key === 'sledge' ? '#5a5a5e' : '#8a5a2a'; c.lineWidth = style === 'blade' ? 1 : 2; c.beginPath(); c.moveTo(x + f * 3, bodyTop + 4); c.lineTo(x + f * 3 + Math.cos(a) * len, bodyTop + 4 + Math.sin(a) * len); c.stroke(); }
        return;
      }
      // Carried: a blade on the back, a bat on the shoulder, a gun on the hip.
      if (style === 'blade') { c.strokeStyle = '#2a1a14'; c.lineWidth = 1; c.beginPath(); c.moveTo(x - 4, bodyTop - 3); c.lineTo(x + 5, bodyTop + 8); c.stroke(); R(c, x - 5, bodyTop - 4, 2, 2, '#c8a050'); }
      else if (style === 'blunt') { c.strokeStyle = wep.key === 'sledge' ? '#5a5a5e' : '#8a5a2a'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 4, bodyTop + 4); c.lineTo(x + 7, bodyTop - 5); c.stroke(); }
      else R(c, side ? x - f * 2 : x + 4, bodyTop + 6, 2, 3, '#1a1a1e');
    }
    function dog(c, x, y, dir, walk, opt = {}) {
      x = Math.round(x); y = Math.round(y);
      if (opt.ko) { c.globalAlpha = Math.max(0, 1 - (opt.ko - 0.8) / 0.8); R(c, x - 7, y - 3, 14, 3, '#4a3424'); c.globalAlpha = 1; return; }
      const f = dir === 'l' ? -1 : 1, ph = Math.floor(walk * 10) % 2;
      c.globalAlpha = 0.35; R(c, x - 7, y - 1, 14, 2, '#000'); c.globalAlpha = 1;
      const col = opt.hit ? '#ffffff' : '#4a3424';
      R(c, x - 6, y - 8, 12, 5, col); R(c, x - 6, y - 3, 2, 3 - ph, col); R(c, x + 4, y - 3, 2, 2 + ph, col); R(c, x - 3, y - 3, 2, 2 + ph, col); R(c, x + 1, y - 3, 2, 3 - ph, col);
      R(c, x + f * 5 - (f < 0 ? 4 : 0), y - 11, 5, 4, col); R(c, x + f * 9 - (f < 0 ? 1 : 0), y - 9, 2, 2, '#2a1a10');
      R(c, x + f * 5 - (f < 0 ? 4 : 0), y - 8, 4, 1, '#c83a3a'); R(c, x - f * 7 - (f < 0 ? 0 : 1), y - 9, 2, 1, col);
      R(c, x + f * 6, y - 10, 1, 1, '#ff3030');
    }
    function drawCar(c, car, x, y) {
      const horiz = car.lane.axis === 'x', f = car.lane.dir;
      const body = car.cop ? '#141418' : car.color;
      x = Math.round(x); y = Math.round(y);
      c.globalAlpha = 0.4; R(c, x - (horiz ? 12 : 6), y - (horiz ? 4 : 10) + 2, horiz ? 24 : 12, horiz ? 10 : 22, '#000'); c.globalAlpha = 1;
      if (horiz) {
        R(c, x - 12, y - 6, 24, 10, body); R(c, x - 12, y - 6, 24, 1, shade(body, 0.25));
        R(c, x - 5, y - 5, 11, 7, shade(body, -0.25)); R(c, x + (f > 0 ? 6 : -9), y - 5, 3, 7, '#3a4a5a'); R(c, x + (f > 0 ? -8 : 5), y - 5, 3, 7, '#2a3440');
        R(c, x + (f > 0 ? 11 : -12), y - 5, 1, 2, '#ffe8a0'); R(c, x + (f > 0 ? 11 : -12), y, 1, 2, '#ffe8a0'); R(c, x + (f > 0 ? -12 : 11), y - 5, 1, 2, '#c82020'); R(c, x + (f > 0 ? -12 : 11), y, 1, 2, '#c82020');
        R(c, x - 12, y + 3, 24, 1, '#a8a8a8');
        if (car.cop) { R(c, x - 12, y - 1, 24, 2, '#e8e8e8'); R(c, x - 1, y - 6, 3, 1, Math.floor(st.time * 6) % 2 ? '#ff3030' : '#3060ff'); }
        if (car.taxi) { R(c, x - 1, y - 7, 4, 2, '#f8f0c0'); for (let i = -10; i < 10; i += 4) R(c, x + i, y + 1, 2, 1, '#1a1a1a'); }
      } else {
        R(c, x - 6, y - 12, 12, 22, body); R(c, x - 6, y - 12, 1, 22, shade(body, 0.25));
        R(c, x - 5, y - 5, 10, 9, shade(body, -0.25)); R(c, x - 5, y + (f > 0 ? 4 : -8), 10, 3, '#3a4a5a');
        R(c, x - 5, y + (f > 0 ? 9 : -12), 2, 1, '#ffe8a0'); R(c, x + 3, y + (f > 0 ? 9 : -12), 2, 1, '#ffe8a0');
        R(c, x - 5, y + (f > 0 ? -12 : 9), 2, 1, '#c82020'); R(c, x + 3, y + (f > 0 ? -12 : 9), 2, 1, '#c82020');
        if (car.cop) { R(c, x - 6, y - 1, 12, 2, '#e8e8e8'); R(c, x - 1, y - 2, 3, 1, Math.floor(st.time * 6) % 2 ? '#ff3030' : '#3060ff'); }
        if (car.taxi) R(c, x - 2, y - 2, 4, 2, '#f8f0c0');
      }
    }
    const carAt = (car) => (car.lane.axis === 'x' ? [car.pos, car.lane.at] : [car.lane.at, car.pos]);

    // ---- the time of day: a 1970s city is mostly night
    function daylight() {
      const n = new Date(), hr = n.getHours() + n.getMinutes() / 60;
      if (hr >= 7.5 && hr < 17.5) return { dark: 0.12, tint: '#b89868', tintA: 0.12, night: false };
      if ((hr >= 17.5 && hr < 20) || (hr >= 5.5 && hr < 7.5)) return { dark: 0.38, tint: '#ff7a3a', tintA: 0.12, night: true };
      return { dark: 0.6, tint: '#1a2a5a', tintA: 0.18, night: true };
    }

    // ---- drawing the street
    function drawCity(time) {
      const cx = Math.round(st.cam.x), cy = Math.round(st.cam.y);
      b.drawImage(map, cx, cy, W, H, 0, 0, W, H);
      const inView = (x, y, pad = 24) => x > cx - pad && x < cx + W + pad && y > cy - pad && y < cy + H + pad;
      // The water moves.
      if (cy + H > 40 * T) for (let i = 0; i < 14; i++) { const wx = ((i * 71 + time * 6) % (W + 20)) - 10, wy = 40 * T - cy + 4 + ((i * 37) % (H)) ; if (wy > 40 * T - cy) R(b, wx, wy, 4, 1, '#2a4a60'); }
      // Barber pole stripes.
      for (const p of props) if (p.k === 'pole' && inView(p.x, p.y)) for (let i = 0; i < 10; i += 3) R(b, p.x - cx, p.y - cy + ((i + Math.floor(time * 6)) % 10), 2, 1, '#c82a2a');
      // Everyone, back to front.
      const list = [];
      for (const p of st.people) if (!p.hidden && inView(p.x, p.y)) list.push({ y: p.y, draw: () => person(b, p.x - cx, p.y - cy, p.look, p.dir, p.path.length ? p.walk : 0) });
      for (const w of st.workers) if (inView(w.x, w.y)) list.push({ y: w.y, draw: () => { person(b, w.x - cx, w.y - cy, w.look, w.dir, 0); if (w.act === 'smoke' && Math.floor(time * 2 + w.x) % 5 === 0) st.fx.push({ k: 'smoke', x: w.x - cx + 4, y: w.y - cy - 18, t: 0, dur: 1.5 }); } });
      for (const car of st.cars) { const [x, y] = carAt(car); if (inView(x, y, 40)) list.push({ y: y + 4, draw: () => drawCar(b, car, x - cx, y - cy) }); }
      const h = st.hero;
      if (!h.hidden) list.push({ y: h.y, draw: () => drawHeroAt(h.x - cx, h.y - cy, h.dir, h.path.length ? h.walk : 0, time) });
      list.sort((a, c) => a.y - c.y);
      for (const e of list) e.draw();
      // Steam from the manholes.
      for (const s of steams) if (inView(s.x, s.y)) for (let i = 0; i < (s.big ? 4 : 2); i++) { const k = ((time * 0.6 + i * 0.37 + s.x * 0.01) % 1); b.globalAlpha = 0.18 * (1 - k); R(b, s.x - cx - 3 + Math.sin(time + i) * 3, s.y - cy - k * 22, 6 + k * 6, 4, '#c8c8d0'); }
      b.globalAlpha = 1;
      // Night: dark, then the lights.
      const day = daylight();
      b.globalAlpha = day.dark; R(b, 0, 0, W, H, '#05060c');
      b.globalAlpha = day.tintA; R(b, 0, 0, W, H, day.tint); b.globalAlpha = 1;
      if (day.night) {
        b.globalCompositeOperation = 'lighter';
        for (const l of lights) {
          if (!inView(l.x, l.y, l.r)) continue;
          if (l.kind === 'blink' && Math.floor(time * 1.5) % 2) continue;
          b.globalAlpha = l.a * (l.kind === 'neon' ? 0.85 + 0.15 * Math.sin(time * 9 + l.x) : 1);
          b.drawImage(lightSprite(l.color), l.x - cx - l.r, l.y - cy - l.r, l.r * 2, l.r * 2);
        }
        for (const car of st.cars) {
          const [x, y] = carAt(car); if (!inView(x, y, 40)) continue;
          const horiz = car.lane.axis === 'x', f = car.lane.dir;
          b.globalAlpha = 0.5; b.drawImage(lightSprite('#fff0c0'), x - cx + (horiz ? f * 22 : 0) - 12, y - cy + (horiz ? 0 : f * 22) - 12, 24, 24);
          if (car.cop) { b.globalAlpha = 0.6; b.drawImage(lightSprite(Math.floor(time * 6) % 2 ? '#ff2020' : '#2050ff'), x - cx - 16, y - cy - 16, 32, 32); }
        }
        b.globalCompositeOperation = 'source-over';
        b.globalAlpha = 1;
        for (const w of windows) {
          if (!inView(w.x, w.y)) continue;
          if (w.flicker && Math.sin(time * 13 + w.x) > 0.7) continue;
          b.globalAlpha = w.shop ? 0.85 : 0.75; R(b, w.x - cx, w.y - cy, w.w, w.h, w.color);
          if (w.shop) { b.globalAlpha = 0.5; R(b, w.x - cx, w.y - cy + w.h - 2, w.w, 2, shade(w.color, -0.3)); }
        }
        b.globalAlpha = 1;
      }
      for (const n of neons) {
        if (!inView(n.x, n.y)) continue;
        if (n.flick && Math.sin(time * 7) > 0.6) continue;
        text(b, n.str, n.x - cx, n.y - cy, day.night ? n.color : shade(n.color, -0.25), n.s);
      }
      // Puddles catch the light when it rains.
      if (rainy) { b.globalAlpha = 0.5; for (const d of st.rain) R(b, d.x, d.y, 1, 3, '#8aa0c0'); b.globalAlpha = 1; }
    }
    function drawHeroAt(x, y, dir, walk, time) {
      const q = st.q;
      if (st.aura) { b.globalAlpha = 0.35 + 0.15 * Math.sin(time * 8); b.fillStyle = st.aura.color; b.beginPath(); b.ellipse(x, y - 10, 9, 14, 0, 0, Math.PI * 2); b.fill(); b.globalAlpha = 1; }
      if (st.shield) { b.globalAlpha = 0.4; b.strokeStyle = '#9fd8ff'; b.lineWidth = 1; b.beginPath(); b.arc(x, y - 10, 13, 0, Math.PI * 2); b.stroke(); b.globalAlpha = 1; }
      if (st.dash || st.sprint) { b.globalAlpha = 0.3; R(b, x - (dir === 'r' ? 14 : -6), y - 14, 8, 1, '#ffffff'); R(b, x - (dir === 'r' ? 16 : -8), y - 9, 8, 1, '#ffffff'); b.globalAlpha = 1; }
      person(b, x, y, heroLook(q), dir, walk, { weapon: q?.weapon });
      if (st.glow) { b.globalAlpha = 0.5 * Math.min(1, st.glow); b.strokeStyle = '#ffd25a'; b.beginPath(); b.ellipse(x, y - 10, 8, 13, 0, 0, Math.PI * 2); b.stroke(); b.globalAlpha = 1; }
      // A marker over the hero so it is easy to find.
      if (st.scene === 'city') { const bob = Math.round(Math.sin(time * 4)); R(b, x - 1, y - 30 + bob, 3, 2, '#ffd25a'); R(b, x, y - 28 + bob, 1, 1, '#ffd25a'); }
    }

    // ---- rooms: a job place, drawn once each time the hero goes in
    const ROOM = {
      0: { floor: '#4a4a4c', line: '#3e3e40', wall: '#5a5e62', name: 'warehouse' },
      1: { floor: '#2a3028', line: '#1e241c', wall: '#4a3a30', name: 'sewer' },
      2: { floor: '#3a0e18', line: '#2a0810', wall: '#1a1018', name: 'club' },
      3: { floor: '#4a3826', line: '#3a2a1c', wall: '#2a3a4a', name: 'docks' },
      4: { floor: '#7a786e', line: '#6a6860', wall: '#c8c0a8', name: 'subway' },
      5: { floor: '#d8d0c0', line: '#c8c0b0', wall: '#3a2a20', name: 'penthouse' },
    };
    function roomCanvas(i) {
      const c = mk(W, H), g = c.getContext('2d'), L = ROOM[i] || ROOM[0], r = rnd(i * 77 + 5);
      R(g, 0, 0, W, H, L.floor);
      if (i === 2) for (let y = 24; y < H; y += 8) for (let x = 0; x < W; x += 8) if (((x + y) / 8) % 2) R(g, x, y, 8, 8, '#2a0a12');
      else if (i === 5) for (let y = 24; y < H; y += 16) for (let x = 0; x < W; x += 16) { R(g, x, y, 16, 1, L.line); R(g, x, y, 1, 16, L.line); }
      else if (i === 3) for (let y = 24; y < H; y += 4) R(g, 0, y, W, 1, L.line);
      else for (let y = 24; y < H; y += 12) { R(g, 0, y, W, 1, L.line); for (let x = (y / 12) % 2 ? 0 : 12; x < W; x += 24) R(g, x, y, 1, 12, L.line); }
      for (let n = 0; n < 60; n++) R(g, r() * W, 24 + r() * (H - 24), 2, 1, shade(L.floor, (r() - 0.5) * 0.3));
      // The back wall.
      R(g, 0, 0, W, 24, L.wall); R(g, 0, 22, W, 2, shade(L.wall, -0.35));
      if (i === 0) { for (let x = 0; x < W; x += 3) R(g, x, 0, 1, 22, '#4a4e52'); for (let k = 0; k < 6; k++) { const x = 8 + k * 30 + r() * 6, y = 30 + (k % 2) * 50; R(g, x, y, 16, 12, '#7a5a30'); R(g, x, y, 16, 2, '#8a6a3a'); R(g, x + 7, y, 2, 12, '#5a4020'); } R(g, W - 40, 70, 24, 14, '#c8a020'); R(g, W - 44, 78, 6, 2, '#888'); }
      if (i === 1) { R(g, 0, 56, W, 16, '#1a3a22'); for (let x = 0; x < W; x += 6) R(g, x, 60 + (x % 4), 4, 1, '#3a6a3a'); for (let x = 0; x < W; x += 8) R(g, x, 0, 8, 22, (x / 8) % 2 ? '#4a3a30' : '#42332a'); R(g, 0, 10, W, 3, '#5a5a4a'); R(g, 30, 0, 3, 22, '#6a6a5a'); R(g, 140, 0, 3, 22, '#6a6a5a'); }
      if (i === 2) { R(g, 0, 0, W, 22, '#1a1018'); for (let x = 6; x < W; x += 40) { R(g, x, 26, 26, 12, '#6a0a1a'); R(g, x + 2, 28, 22, 6, '#8a1a2a'); } R(g, W - 50, 4, 44, 14, '#3a2a1a'); for (let k = 0; k < 8; k++) R(g, W - 48 + k * 5, 6, 2, 5, ['#4a8a3a', '#8a3a2a', '#c8a040'][k % 3]); R(g, 10, 4, 60, 12, '#0a0a0a'); text(g, 'VELVET', 18, 7, '#ff4ab8'); }
      if (i === 3) { R(g, 0, 0, W, 22, '#0e1a24'); for (let x = 0; x < W; x += 9) R(g, x, 8 + (x % 5), 5, 1, '#1e3a50'); for (let k = 0; k < 4; k++) { const x = 10 + k * 46; R(g, x, 30 + (k % 2) * 46, 28, 14, ['#7a2a20', '#2a4a6a', '#6a6a2a', '#3a5a3a'][k]); } R(g, 0, 22, W, 2, '#6a5a3a'); }
      if (i === 4) { R(g, 0, 0, W, 22, '#c8c0a8'); for (let x = 0; x < W; x += 4) for (let y = 0; y < 22; y += 4) R(g, x, y, 4, 1, '#b8b098'); R(g, 0, 24, W, 14, '#2a2622'); for (let x = 0; x < W; x += 6) R(g, x, 27, 4, 8, '#3a3028'); R(g, 0, 26, W, 1, '#8a8a8a'); R(g, 0, 33, W, 1, '#8a8a8a'); R(g, 0, 38, W, 2, '#e8c040'); for (let x = 20; x < W; x += 60) R(g, x, 40, 8, 70, '#5a5850'); text(g, 'NO 7 LOCAL', 60, 8, '#1a1a1a'); for (let k = 0; k < 4; k++) text(g, ['KING', 'ZAP', 'ACE', 'T-REX'][k], 12 + k * 46, 46 + (k % 2) * 30, ['#ff4a8a', '#4aff8a', '#ffd040', '#4ab8ff'][k]); }
      if (i === 5) { R(g, 0, 0, W, 22, '#141a2a'); for (let k = 0; k < 30; k++) R(g, r() * W, 4 + r() * 14, 1, 1 + Math.floor(r() * 3), ['#ffe8a0', '#ff8a5a', '#8ac8ff'][k % 3]); for (let x = 0; x < W; x += 32) R(g, x, 0, 2, 22, '#3a2a20'); R(g, 30, 40, 60, 40, '#7a1a24'); R(g, 32, 42, 56, 36, '#8a2a30'); R(g, W - 50, 36, 30, 18, '#101010'); R(g, W - 48, 38, 26, 4, '#e8e8e8'); R(g, 120, 90, 20, 8, '#c8a050'); }
      // The door they came in by.
      R(g, W / 2 - 8, H - 4, 16, 4, '#0a0a0a');
      return c;
    }
    function shopCanvas(key) {
      const c = mk(W, H), g = c.getContext('2d'), r = rnd(key.length * 13 + 3);
      const theme = {
        pawn: ['#5a4a3a', '#3a2a20', '#6a5a40'], guns: ['#4a3a30', '#2a201a', '#5a4a3a'], dojo: ['#c8b890', '#6a4a2a', '#a8986a'], gym: ['#5a4a40', '#4a2a20', '#7a1a1a'],
        tailor: ['#6a5a50', '#4a3a3a', '#8a7a6a'], diner: ['#e8e0d0', '#b8bec8', '#c83a3a'], bar: ['#3a2a24', '#1a1214', '#5a3a2a'],
      }[key] || ['#5a4a3a', '#3a2a20', '#6a5a40'];
      R(g, 0, 0, W, H, theme[0]);
      if (key === 'diner') for (let y = 40; y < H; y += 8) for (let x = 0; x < W; x += 8) R(g, x, y, 8, 8, ((x + y) / 8) % 2 ? '#1a1a1a' : '#e8e4dc');
      else if (key === 'dojo') for (let y = 40; y < H; y += 16) for (let x = 0; x < W; x += 32) { R(g, x, y, 32, 16, '#b8a878'); R(g, x, y, 32, 1, '#8a7a50'); R(g, x, y, 1, 16, '#8a7a50'); }
      else for (let y = 40; y < H; y += 6) R(g, 0, y, W, 1, shade(theme[0], -0.15));
      R(g, 0, 0, W, 30, theme[1]); R(g, 0, 28, W, 2, shade(theme[1], -0.4));
      if (key === 'guns') { R(g, 10, 4, W - 20, 22, '#2a1a12'); for (let k = 0; k < 9; k++) { R(g, 16 + k * 19, 8 + (k % 2) * 8, 14, 2, '#1a1a1e'); R(g, 16 + k * 19, 10 + (k % 2) * 8, 3, 3, '#5a3a20'); } R(g, 60, 34, 70, 6, '#1a1a1e'); }
      if (key === 'pawn') { for (let k = 0; k < 6; k++) { R(g, 8 + k * 30, 6, 20, 16, ['#8a5a2a', '#2a2a2a', '#c8a040', '#5a3a5a', '#3a5a6a', '#8a2a2a'][k]); } R(g, 12, 8, 6, 12, '#d8b080'); R(g, 72, 8, 12, 10, '#e8e0c8'); }
      if (key === 'dojo') { R(g, 0, 0, W, 30, '#6a4a2a'); for (let k = 0; k < 5; k++) { g.strokeStyle = '#d8dce0'; g.beginPath(); g.moveTo(20 + k * 34, 18); g.lineTo(44 + k * 34, 10); g.stroke(); R(g, 18 + k * 34, 17, 4, 2, '#1a1a1a'); } R(g, W / 2 - 10, 2, 20, 6, '#f0ece0'); text(g, 'KEN', W / 2 - 6, 3, '#1a1a1a'); }
      if (key === 'gym') { R(g, 120, 44, 60, 50, '#3a5a8a'); R(g, 120, 44, 60, 2, '#e8e8e8'); R(g, 120, 52, 60, 1, '#e8e8e8'); R(g, 20, 40, 8, 22, '#7a1a1a'); R(g, 23, 30, 2, 10, '#888'); for (let k = 0; k < 3; k++) R(g, 10 + k * 30, 6, 18, 18, '#c8b890'); }
      if (key === 'tailor') { for (let k = 0; k < 6; k++) R(g, 8 + k * 30, 4, 22, 22, ['#3a2a4a', '#6a2a2a', '#2a3a2a', '#8a7a5a', '#1a1a2a', '#5a3a2a'][k]); R(g, 150, 40, 10, 24, '#c8b8a0'); R(g, 146, 44, 18, 10, '#2a2a3a'); }
      if (key === 'diner') { R(g, 0, 0, W, 30, '#b8bec8'); R(g, 0, 26, W, 4, '#c83a3a'); for (let k = 0; k < 5; k++) R(g, 10 + k * 38, 6, 26, 12, '#3a3020'); text(g, 'PIE 35', 14, 9, '#ffd080'); text(g, 'JOE 10', 52, 9, '#ffd080'); for (let x = 20; x < W - 20; x += 22) { g.fillStyle = '#c83a3a'; g.beginPath(); g.arc(x, 66, 4, 0, Math.PI * 2); g.fill(); } }
      if (key === 'bar') { for (let k = 0; k < 24; k++) R(g, 8 + k * 7.5, 8 + (k % 3) * 6, 3, 5, ['#4a8a3a', '#8a3a2a', '#c8a040', '#3a5aa0'][k % 4]); R(g, 0, 26, W, 2, '#c8a050'); for (let x = 20; x < W - 20; x += 24) { g.fillStyle = '#5a1a1a'; g.beginPath(); g.arc(x, 66, 4, 0, Math.PI * 2); g.fill(); } text(g, 'LOW TIDE', 64, 1, '#4a8aff'); }
      // The counter.
      R(g, 0, 50, W, 10, theme[2]); R(g, 0, 50, W, 2, shade(theme[2], 0.25)); R(g, 0, 60, W, 2, shade(theme[2], -0.4));
      for (let n = 0; n < 40; n++) R(g, r() * W, 62 + r() * (H - 62), 2, 1, shade(theme[0], (r() - 0.5) * 0.2));
      R(g, W / 2 - 8, H - 4, 16, 4, '#0a0a0a');
      return c;
    }
    const CLERK = { pawn: LOOK.clerk, guns: { ...LOOK.clerk, coat: '#3a4a2a', hat: 'cap', hatC: '#3a4a2a' }, dojo: LOOK.sensei, gym: { ...LOOK.clerk, coat: '#7a7a7a', style: 'tank', hairdo: 'bald', skin: SKIN[4] }, tailor: { ...LOOK.clerk, coat: '#3a3a4a', hair: '#e8e8e8' }, diner: LOOK.waitress, bar: LOOK.bartender };

    function drawRoom(time) {
      const r = st.room;
      b.drawImage(r.bg, 0, 0);
      const L = ROOM[r.place] || ROOM[0];
      // Moving parts: the sewer's water, the club's lights, the subway train.
      if (r.place === 1) for (let i = 0; i < 8; i++) R(b, ((i * 31 + time * 20) % (W + 10)) - 5, 60 + (i % 3) * 4, 6, 1, '#4a8a4a');
      if (r.place === 2) { b.globalAlpha = 0.15; for (let i = 0; i < 3; i++) { b.fillStyle = ['#ff3a8a', '#3a8aff', '#ffd040'][i]; b.beginPath(); b.arc(W / 2 + Math.sin(time * 1.3 + i * 2) * 60, 70 + Math.cos(time + i) * 20, 22, 0, Math.PI * 2); b.fill(); } b.globalAlpha = 1; }
      if (r.place === 4) { const tx = ((time * 160) % (W * 6)) - W * 2; if (tx > -W && tx < W) { R(b, tx, 26, W, 11, '#8a8a90'); for (let x = 0; x < W; x += 12) R(b, tx + x + 2, 28, 8, 4, '#e8e0b0'); R(b, tx, 30, W, 1, '#6a1a1a'); } }
      const list = [];
      for (const f of r.foes) list.push({ y: f.y, draw: () => {
        if (f.kind === 'dog') dog(b, f.x, f.y, f.dir === 'u' ? 'r' : f.dir, f.walk, { ko: f.ko, hit: f.hit > 0 });
        else person(b, f.x + (f.stagger ? (Math.random() - 0.5) * 2 : 0), f.y, LOOK[f.kind] || LOOK.thug, f.dir, f.walk && !f.ko && Math.hypot(f.tx - f.x, f.ty - f.y) > 1 ? f.walk : 0, { ko: f.ko, hit: f.hit > 0, weapon: f.kind === 'hitman' || f.kind === 'enforcer' ? { style: 'gun', key: 'x' } : f.kind === 'boss' ? null : null });
        if (!f.ko) { R(b, f.x - 7, f.y - 30 - (f.kind === 'boss' ? 2 : 0), 14, 2, '#3a0a0a'); R(b, f.x - 7, f.y - 30 - (f.kind === 'boss' ? 2 : 0), Math.round(14 * f.hp), 2, f.kind === 'boss' ? '#ffb340' : '#e83a3a'); }
        if (f.name && !f.ko) text(b, f.name.toUpperCase().slice(0, 14), f.x - textWidth(f.name.slice(0, 14)) / 2, f.y - 37, '#ffd080');
      } });
      const h = r.hero;
      list.push({ y: h.y, draw: () => {
        if (st.aura) { b.globalAlpha = 0.35; b.fillStyle = st.aura.color; b.beginPath(); b.ellipse(h.x, h.y - 10, 9, 14, 0, 0, Math.PI * 2); b.fill(); b.globalAlpha = 1; }
        person(b, h.x, h.y, heroLook(st.q), h.dir, h.walk && r.phase !== 'fight' ? h.walk : 0, { weapon: st.q?.weapon, act: h.act, actT: h.actT, hit: h.hurt > 0.1 });
      } });
      list.sort((a, c) => a.y - c.y);
      for (const e of list) e.draw();
      // The hero's health, bottom left.
      R(b, 4, H - 8, 40, 4, '#1a0a0a'); R(b, 5, H - 7, Math.round(38 * h.hp), 2, '#5ad06a');
      // Dim, with pools of light.
      b.globalAlpha = r.place === 5 ? 0.15 : 0.35; R(b, 0, 0, W, H, '#05060c'); b.globalAlpha = 1;
      b.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 3; k++) { b.globalAlpha = 0.25; b.drawImage(lightSprite(r.place === 1 ? '#7aff6a' : r.place === 2 ? '#ff3a8a' : '#ffd8a0'), 20 + k * 64, 30, 60, 60); }
      b.globalCompositeOperation = 'source-over'; b.globalAlpha = 1;
      void L;
    }
    function drawShop(time) {
      const s = st.shop;
      b.drawImage(s.bg, 0, 0);
      const list = [];
      list.push({ y: 49, draw: () => person(b, W / 2 + Math.sin(time * 0.5) * 20, 49, CLERK[s.key] || LOOK.clerk, 'd', 0) });
      for (const c of s.customers) list.push({ y: c.y, draw: () => person(b, c.x + Math.sin(c.sway * 0.4) * 2, c.y, c.look, c.dir, 0) });
      list.push({ y: s.hero.y, draw: () => person(b, s.hero.x, s.hero.y, heroLook(st.q), 'u', s.hero.y > 84 ? s.hero.walk : 0, { weapon: st.q?.weapon }) });
      list.sort((a, c) => a.y - c.y);
      for (const e of list) e.draw();
      b.globalAlpha = 0.25; R(b, 0, 0, W, H, '#05060c'); b.globalAlpha = 1;
      b.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 3; k++) { b.globalAlpha = 0.22; b.drawImage(lightSprite(s.key === 'bar' ? '#4a8aff' : '#ffd8a0'), 10 + k * 64, 10, 60, 60); }
      b.globalCompositeOperation = 'source-over'; b.globalAlpha = 1;
      const name = SHOPS[s.key]?.name || '';
      R(b, 0, H - 11, W, 11, '#000000aa');
      text(b, name.toUpperCase(), 4, H - 8, '#ffd080');
    }

    function drawFx(time) {
      for (const p of st.fx) {
        if (p.t < 0) continue;
        const k = p.t / p.dur;
        if (p.k === 'spark') { b.globalAlpha = Math.max(0, 1 - k); R(b, p.x, p.y, 1, 1, p.color); }
        if (p.k === 'smoke') { b.globalAlpha = 0.25 * (1 - k); R(b, p.x + Math.sin(p.t * 3) * 2, p.y - p.t * 8, 2 + k * 3, 2, '#c8c8c8'); }
        if (p.k === 'shell') { b.globalAlpha = 1; R(b, p.x, p.y, 1, 1, '#e8c040'); }
        if (p.k === 'tracer') { b.globalAlpha = 1 - k; b.strokeStyle = '#fff0a0'; b.lineWidth = 1; b.beginPath(); b.moveTo(p.x, p.y); b.lineTo(p.x2, p.y2); b.stroke(); }
        if (p.k === 'slash') { b.globalAlpha = 1 - k; b.strokeStyle = p.color; b.lineWidth = p.blade ? 2 : 1; b.beginPath(); b.arc(p.x, p.y, 7 + k * 5, -1.2 + k, 0.8 + k); b.stroke(); if (!p.blade) { R(b, p.x - 1, p.y - 4, 2, 8, '#ffffff'); R(b, p.x - 4, p.y - 1, 8, 2, '#ffffff'); } }
        if (p.k === 'coin') { b.globalAlpha = Math.max(0, 1.4 - k * 1.4); R(b, p.x, p.y, 2, 2, '#ffd25a'); R(b, p.x, p.y, 1, 1, '#fff2a8'); }
        if (p.k === 'drop') { b.globalAlpha = 0.9; R(b, p.x, p.y, 1, 2, '#ffd25a'); }
        if (p.k === 'crate') {
          b.globalAlpha = p.opened ? Math.max(0, 1 - (p.t - 1.6) / 1.8) : 1;
          if (p.y < p.ground) { b.strokeStyle = '#ddd'; b.lineWidth = 1; b.beginPath(); b.moveTo(p.x - 4, p.y - 9); b.lineTo(p.x, p.y - 4); b.lineTo(p.x + 4, p.y - 9); b.stroke(); b.fillStyle = p.color; b.beginPath(); b.moveTo(p.x - 7, p.y - 9); b.lineTo(p.x, p.y - 14); b.lineTo(p.x + 7, p.y - 9); b.closePath(); b.fill(); }
          R(b, p.x - 3, p.y - 5, 7, 5, '#6b4a2a'); R(b, p.x - 3, p.y - (p.opened ? 7 : 5), 7, 2, p.color); R(b, p.x, p.y - 3, 1, 1, '#ffd25a');
        }
        if (p.k === 'item') { b.globalAlpha = 1; const x = p.x + (p.dx || 0), y = p.y + (p.dy || 0); R(b, x - 2, y - 2, 5, 5, '#111'); R(b, x - 1, y - 1, 3, 3, p.color); }
        if (p.k === 'rocket' && !p.done) { b.globalAlpha = 1; R(b, p.x, p.y, 1, 3, '#fff2a8'); }
        if (p.k === 'ring') { b.globalAlpha = Math.max(0, 1 - k); b.strokeStyle = p.color; b.lineWidth = 2; b.beginPath(); b.ellipse(p.x, p.y, p.r * k + 2, (p.r * k + 2) * 0.5, 0, 0, Math.PI * 2); b.stroke(); }
        if (p.k === 'beam') { const [x] = heroAt(); const w = 4 + 14 * Math.sin(Math.min(1, k * 2) * Math.PI / 2); b.globalAlpha = Math.max(0, 0.7 * (1 - k)); R(b, x - w / 2, 0, w, H, p.color); b.globalAlpha = Math.max(0, 0.9 * (1 - k)); R(b, x - 1, 0, 2, H, '#ffffff'); }
        if (p.k === 'bolt') {
          const f = st.scene === 'room' ? st.room?.foes.find((x) => !x.ko) : null;
          const [tx, ty] = f ? [f.x, f.y] : heroAt();
          const r2 = rnd(p.seed + Math.floor(p.t * 20));
          b.globalAlpha = Math.max(0, 1 - k); b.strokeStyle = p.color; b.lineWidth = 3; b.beginPath(); b.moveTo(tx + 10, 0);
          for (let i = 1; i <= 6; i++) b.lineTo(tx + 10 - i * 1.6 + (r2() - 0.5) * 12, (ty - 10) * (i / 6));
          b.stroke(); b.strokeStyle = '#ffffff'; b.lineWidth = 1; b.stroke();
        }
      }
      b.globalAlpha = 1;
      // The boss of a boss task: drops in, takes one hit, and leaves the picture.
      if (st.boss) {
        const t = st.boss.t, [hx, hy] = heroAt();
        const x = hx + 16, y = t < 0.5 ? hy - 60 * (1 - t / 0.5) : t < 0.9 ? hy : hy - (t - 0.9) * 140;
        b.save();
        if (t > 0.9) { b.translate(x + (t - 0.9) * 60, y); b.rotate((t - 0.9) * 8); b.translate(-x - (t - 0.9) * 60, -y); }
        person(b, x + (t > 0.9 ? (t - 0.9) * 60 : 0), y, LOOK.boss, 'l', 0, { hit: t > 0.85 && t < 1 });
        b.restore();
        if (t > 0.88 && t < 0.92) { burst([hx + 12, hy - 20], 24, '#ffb340', 50, 0); st.banners.push({ text: 'BOSS TASK DOWN', sub: 'it waited long enough', color: '#ffb340', t: 0, dur: 2.6 }); st.shake = 0.6; }
      }
    }
    function overlays(time) {
      if (st.police) { const on = Math.floor(time * 6) % 2; b.globalAlpha = 0.22 * Math.min(1, st.police); R(b, 0, 0, W / 2, H, on ? '#ff3d3d' : '#3d6bff'); R(b, W / 2, 0, W / 2, H, on ? '#3d6bff' : '#ff3d3d'); }
      if (st.dawn) { b.globalAlpha = 0.3 * Math.min(1, st.dawn / 2); const g = b.createLinearGradient(0, H, 0, 0); g.addColorStop(0, '#ffb36b'); g.addColorStop(1, 'rgba(255,179,107,0)'); b.fillStyle = g; b.fillRect(0, 0, W, H); }
      if (st.tint) { b.globalAlpha = 0.08 + 0.05 * Math.sin(time * 3); R(b, 0, 0, W, H, st.tint.color); }
      if (st.q?.goldenUntil > Date.now()) { b.globalAlpha = 0.09; R(b, 0, 0, W, H, '#ffd25a'); b.globalAlpha = 0.9; for (let i = 0; i < 16; i++) R(b, (i * 53 + time * 9 * (1 + (i % 3))) % W, (i * 23 + Math.sin(time + i) * 4) % H, 1, 1, '#fff2a8'); }
      if (st.flash) { b.globalAlpha = 0.6 * (1 - st.flash.t / st.flash.dur); R(b, 0, 0, W, H, st.flash.color); }
      // Film: a little grain and dark corners.
      b.globalAlpha = 1; b.drawImage(vignette, 0, 0);
      b.globalAlpha = 0.06; for (let i = 0; i < 40; i++) R(b, Math.random() * W, Math.random() * H, 1, 1, Math.random() < 0.5 ? '#ffffff' : '#000000');
      if (st.fade) { b.globalAlpha = st.fade < 1 ? st.fade : 2 - st.fade; R(b, 0, 0, W, H, '#000'); }
      b.globalAlpha = 1;
    }

    // ---- one frame: the scene into the small buffer, scaled onto the canvas, words on top at full size
    const frame = () => { const cw = canvas.width, ch = canvas.height, k = Math.max(1, Math.floor(Math.min(cw / W, ch / H) * 4) / 4); return { cw, ch, k, ox: (cw - W * k) / 2, oy: (ch - H * k) / 2 }; };
    function draw(time = st.time) {
      if (!st.q) { b.fillStyle = '#060608'; b.fillRect(0, 0, W, H); }
      else if (st.scene === 'room' && st.room) drawRoom(time);
      else if (st.scene === 'shop' && st.shop) drawShop(time);
      else drawCity(time);
      drawFx(time);
      overlays(time);
      const { cw, ch, k, ox, oy } = frame();
      const sx = st.shake ? (Math.random() - 0.5) * 6 * st.shake * k : 0, sy = st.shake ? (Math.random() - 0.5) * 6 * st.shake * k : 0;
      out.setTransform(1, 0, 0, 1, 0, 0);
      out.imageSmoothingEnabled = false;
      out.fillStyle = '#000'; out.fillRect(0, 0, cw, ch);
      out.drawImage(bufCanvas, ox + sx, oy + sy, W * k, H * k);
      const dpr = opts.dpr ? opts.dpr() : 1;
      const sc = Math.max(1, k / 2 / dpr);
      out.textAlign = 'center';
      out.textBaseline = 'middle';
      for (const s of st.says) {
        if (s.t < 0) continue;
        const a = Math.max(0, 1 - s.t / s.dur);
        out.globalAlpha = Math.min(1, a * 2);
        out.font = `800 ${(s.big ? 13 : 10.5) * dpr * sc}px "Segoe UI Variable", "Segoe UI", system-ui, sans-serif`;
        const x = ox + s.x * k, y = oy + (s.y - s.t * 10) * k;
        out.lineWidth = 3 * dpr; out.strokeStyle = '#000000cc'; out.strokeText(s.text, x, y);
        out.fillStyle = s.color; out.fillText(s.text, x, y);
      }
      const bn = st.banners.find((x) => x.t >= 0);
      if (bn) {
        const k2 = bn.t < 0.25 ? 1.6 - bn.t * 2.4 : 1;
        out.globalAlpha = Math.min(1, (bn.dur - bn.t) * 2);
        out.font = `900 ${17 * k2 * dpr * sc}px "Segoe UI Variable", "Segoe UI", system-ui, sans-serif`;
        out.lineWidth = 4 * dpr; out.strokeStyle = '#000000dd';
        out.strokeText(bn.text, cw / 2, ch * 0.42); out.fillStyle = bn.color; out.fillText(bn.text, cw / 2, ch * 0.42);
        if (bn.sub) { out.font = `600 ${10.5 * dpr * sc}px "Segoe UI Variable", "Segoe UI", system-ui, sans-serif`; out.strokeText(bn.sub, cw / 2, ch * 0.42 + 17 * dpr * sc); out.fillStyle = '#ffffff'; out.fillText(bn.sub, cw / 2, ch * 0.42 + 17 * dpr * sc); }
      }
      out.globalAlpha = 1;
    }

    /** What is at this point of the canvas (in its own pixels): a place, a shop, a building, or nothing. */
    function hitAt(px, py) {
      if (st.scene !== 'city') return st.scene === 'shop' ? { kind: 'inside', shop: st.shop?.key } : null;
      const { k, ox, oy } = frame();
      const wx = (px - ox) / k + st.cam.x, wy = (py - oy) / k + st.cam.y;
      const l = LOTS.find((x) => wx >= x.x0 * T && wx < (x.x1 + 1) * T && wy >= x.y0 * T && wy < (x.y1 + 1.6) * T);
      if (!l) return null;
      if (l.place != null) return { kind: 'place', i: l.place, name: PLACES[l.place].name, lot: l.name };
      if (l.shop) return { kind: 'shop', key: l.shop, name: SHOPS[l.shop].name };
      return { kind: 'lot', name: l.name };
    }

    return {
      set, win, step, draw,
      sprint(on) { st.sprint = !!on; },
      hitAt,
      /** Send the hero into a shop (the counter opens in the window when it gets there: onShop). */
      visit(key) { if (!SHOPS[key]) return; if (st.scene === 'shop' && st.shop?.key === key) { opts.onShop?.(key); return; } st.wantShop = key; if (st.scene === 'city') { st.hero.goal = null; st.hero.path = []; st.hero.hidden = 0; } },
      leaveShop,
      /** What the panel's label says: where the hero is and what it is doing. */
      status() {
        if (!st.q) return '';
        const q = st.q, h = st.hero;
        if (st.scene === 'room' && st.room) {
          const r = st.room, p = places()[r.place];
          if (r.phase === 'lost' || r.failing) return `${p?.name || ''} · too tough: ${hint(p)}`;
          return `${p?.name || ''} · ${r.job?.boss ? 'Boss' : `Job ${r.jobN}`} · ${(Q.FOE_NAMES || {})[r.job?.kind] || ''}`;
        }
        if (st.scene === 'shop' && st.shop) return `At ${SHOPS[st.shop.key].name}`;
        if (h.goal?.k === 'shop') return `Walking to ${SHOPS[h.goal.key].name}`;
        if (h.goal?.k === 'job' || h.goal?.k === 'fail') return `Heading to ${PLACES[h.goal.i].name}`;
        if (st.note && st.time < 8) return st.note;
        if (h.hidden && h.inside) return `At the ${h.inside.name} · finish a task for energy`;
        const here = places()[q.place];
        if (q.energy <= 0) return 'Out of energy · finish a task';
        if (here && !here.canWin) return `Stuck at ${here.name}: ${hint(here)}`;
        return `Walking the beat · ${q.energy} energy`;
      },
      get state() { return st; },
    };
  }

  const api = { create, route, walkable, PLACES, SHOPS, LOTS, SAFE, W, H, T, MW, MH };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else globalThis.OnyxCity = api;
})();
