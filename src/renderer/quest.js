// The hero's city (1.158.0, the city since 1.159.0): a prize for every real win, and the small city in the
// corner of the screen that the prizes feed. Pure logic, shared by the PC (src/main/quest.js keeps the record), the phone's engine,
// the preview (mock.js) and the window (app.js draws it).
//
// A win is something done: a task ticked, a block finished, a sprint run to the end, the evening review, a
// craving ridden out, an Unstick timer seen through. Each rolls once on one of ten tiers. Luck raises the odds
// of the rare ones: beating the clock, sprints back to back, a golden hour. Tasks put off three times or more
// are boss tasks, and pay Legendary or better. Rolls fade after the first 25 of a day and stop after 50, a
// task ticked a minute after it was made pays nothing, and a sprint stopped early pays nothing: the prizes
// follow the work, not the clicking.
//
// What is won is kept as a list of wins (each with the tier and item it rolled), and since 1.160.0 a list of
// what the player chose (a weapon bought, a place to work). Everything else, the hero's level, gear, cash,
// energy and how far it has got in each place, is replayed from those two lists, so a PC and a phone that
// each add to them agree once they have both seen them.
(function () {
  const TIERS = [
    { key: 'common', name: 'Common', odds: 0, color: '#b9b9c2' },
    { key: 'uncommon', name: 'Uncommon', odds: 4, color: '#5fd38d' },
    { key: 'rare', name: 'Rare', odds: 12, color: '#4ea3ff' },
    { key: 'epic', name: 'Epic', odds: 40, color: '#b07cff' },
    { key: 'legendary', name: 'Legendary', odds: 150, color: '#ffb340' },
    { key: 'mythic', name: 'Mythic', odds: 600, color: '#ff5c8a' },
    { key: 'ancient', name: 'Ancient', odds: 2500, color: '#3fe0d0' },
    { key: 'celestial', name: 'Celestial', odds: 10000, color: '#9fd8ff' },
    { key: 'cosmic', name: 'Cosmic', odds: 50000, color: '#ff7cf2' },
    { key: 'eternal', name: 'Eternal', odds: 250000, color: '#fff2a8' },
  ];
  const EPIC = 3, LEGENDARY = 4;
  const KINDS = { task: 'Task done', block: 'Block finished', sprint: 'Sprint', aar: 'Evening review', craving: 'Craving ridden out', unstick: 'Got unstuck' };
  const FULL_A_DAY = 25, ROLLS_A_DAY = 50;   // full luck for the first 25 wins of a day, a quarter for the next 25, then none
  const BOSS_MOVES = 3, BOSSES_A_DAY = 5;
  const PITY_EPIC = 50, PITY_LEGENDARY = 300;
  const GOLDEN_ODDS = 150, GOLDEN_MS = 10 * 60000;
  const SPRINT_GAP = 15 * 60000;              // a sprint started this soon after the last one ended keeps the chain
  const MAX_LUCK = 6;
  const QUICK_MS = 2 * 60000;                 // a task ticked this soon after it first showed up pays nothing

  const XP = [10, 15, 25, 40, 70, 120, 200, 350, 600, 1000];
  const GOLD = [3, 5, 8, 12, 20, 35, 60, 100, 170, 300];
  const ITEM_CHANCE = [0.2, 0.45, 1, 1, 1, 1, 1, 1, 1, 1];
  const ITEM_POWER = [2, 4, 7, 11, 17, 26, 40, 60, 90, 135];
  const SLOTS = ['weapon', 'armor', 'helm', 'boots', 'charm'];
  // The slots keep their old keys (the record has them); the hero wears street gear.
  const SLOT_NAMES = { weapon: 'Weapon', armor: 'Jacket', helm: 'Mask', boots: 'Sneakers', charm: 'Gadget' };
  const NOUNS = {
    weapon: ['Bat', 'Pipe', 'Crowbar', 'Knuckles', 'Baton'],
    armor: ['Jacket', 'Hoodie', 'Vest', 'Trench Coat'],
    helm: ['Mask', 'Cap', 'Visor'],
    boots: ['Sneakers', 'Boots', 'Kicks'],
    charm: ['Grapple', 'Scanner', 'Radio', 'Smartwatch'],
  };
  const ADJ = ['Scuffed', 'Street', 'Custom', 'Chrome', 'Elite', 'Mythic', 'Ancient', 'Celestial', 'Cosmic', 'Eternal'];
  const OF = ['of the Night Shift', 'of Neon', 'of the Long Block', 'of Resolve', 'of Focus', 'of the First Step', 'of Iron Will', 'of the Last Train'];
  const hash = (str) => { let x = 2166136261; for (const c of String(str)) x = Math.imul(x ^ c.charCodeAt(0), 16777619) >>> 0; return x; };
  /** Gear won before the city (a "Heroic Plate of Embers") gets a street name, the same one everywhere. */
  function streetName(item, tier, seed) {
    if (!item || !NOUNS[item.slot] || NOUNS[item.slot].some((n) => item.name.includes(n)) && ADJ.some((a) => item.name.startsWith(a))) return item;
    const k = hash(seed), t = Math.max(0, Math.min(9, tier || 0));
    return { ...item, name: `${ADJ[t]} ${NOUNS[item.slot][k % NOUNS[item.slot].length]}${t >= 2 ? ` ${OF[(k >>> 4) % OF.length]}` : ''}` };
  }

  const ymd = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const pick = (list, r) => list[Math.min(list.length - 1, Math.floor(r * list.length))];
  const sorted = (wins) => Object.values(wins || {}).filter((w) => w && Number.isFinite(w.at)).sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : 1));

  /** The chance of each tier at this luck, rarest first: each one-in-N is multiplied by luck, Common takes the rest. */
  function chances(luck = 1) {
    const out = new Array(TIERS.length).fill(0);
    let left = 1;
    for (let i = TIERS.length - 1; i >= 1; i--) {
      const p = Math.min(left, luck / TIERS[i].odds);
      out[i] = p;
      left -= p;
    }
    out[0] = Math.max(0, left);
    return out;
  }

  /** One roll: the tier for a random number in [0, 1) at this luck, never below `floor`. */
  function rollTier(luck, r, floor = 0) {
    const c = chances(luck);
    let acc = 0;
    for (let i = TIERS.length - 1; i >= 1; i--) {
      acc += c[i];
      if (r < acc) return Math.max(i, floor);
    }
    return floor;
  }

  /** The item a tier brings (or null): its slot, name and power, from a few random numbers. */
  function makeItem(tier, rand) {
    if (rand() >= ITEM_CHANCE[tier]) return null;
    const slot = pick(SLOTS, rand());
    const power = Math.max(1, Math.round(ITEM_POWER[tier] * (0.85 + 0.3 * rand())));
    const suffix = tier >= 2 ? ` ${pick(OF, rand())}` : '';
    return { slot, name: `${ADJ[tier]} ${pick(NOUNS[slot], rand())}${suffix}`, power };
  }

  /**
   * What the record says about today and the luck now: wins rolled today, bosses beaten today, pity, golden hour,
   * and the sprint chain (as of `from`: when the sprint being judged began).
   */
  function standing(wins, now = Date.now(), from = now) {
    const list = sorted(wins).filter((w) => w.at <= now + 60000);
    const today = ymd(now);
    let rolledToday = 0, bossesToday = 0, sinceEpic = 0, sinceLegendary = 0, goldenUntil = 0, goldenToday = false;
    for (const w of list) {
      const day = ymd(w.at);
      if (w.tier != null) {
        if (day === today) rolledToday++;
        sinceEpic = w.tier >= EPIC ? 0 : sinceEpic + 1;
        sinceLegendary = w.tier >= LEGENDARY ? 0 : sinceLegendary + 1;
      }
      if (w.boss && day === today) bossesToday++;
      if (w.golden) { goldenUntil = Math.max(goldenUntil, w.golden); if (day === today) goldenToday = true; }
    }
    // The sprint chain: sprints in a row, each started within 15 minutes of the last one's end.
    let chain = 0, end = null;
    for (const w of [...list].reverse()) {
      if (w.kind !== 'sprint') continue;
      const finished = w.at, started = w.at - (w.minutes || 0) * 60000;
      if (end == null) { if (from - finished > SPRINT_GAP || finished > from) break; chain = 1; end = started; continue; }
      if (end - finished > SPRINT_GAP) break;
      chain++; end = started;
    }
    return { rolledToday, bossesToday, sinceEpic, sinceLegendary, goldenUntil: goldenUntil > now ? goldenUntil : 0, goldenToday, chain };
  }

  /** The luck of a sprint by its place in the chain: x2 from the third in a row, x3 from the fifth. */
  const chainLuck = (n) => (n >= 5 ? 3 : n >= 3 ? 2 : 1);

  /**
   * Decides one win: whether it rolls, at what luck, and what it brings. `req`: { kind, ref, title, clock, quick,
   * minutes, startedAt }. `moves`: task id -> times put off. Returns the win to keep, { dup, win } for one already
   * won, or { error }.
   */
  function decide(wins, moves, req, now = Date.now(), rand = Math.random) {
    const kind = KINDS[req?.kind] ? req.kind : null;
    if (!kind) return { error: 'That is not something that wins a prize.' };
    const ref = String(req.ref ?? '').slice(0, 200);
    if (!ref && kind !== 'sprint') return { error: 'Nothing says what was done.' };
    const id = kind === 'sprint' ? `sprint:${Math.round(Number(req.startedAt) || now)}` : `${kind}:${ref}`;
    if (wins && wins[id]) return { dup: true, win: wins[id] };
    const s = standing(wins, now, kind === 'sprint' ? Number(req.startedAt) || now : now);
    const win = { id, at: now, kind, title: String(req.title || '').replace(/\s+/g, ' ').trim().slice(0, 80) };
    const why = [];
    let luck = 1, rolls = true, floor = 0;
    if (kind === 'sprint') {
      const minutes = Math.round(Number(req.minutes) || 0);
      const started = Number(req.startedAt) || 0;
      if (![15, 20].includes(minutes)) return { error: 'A sprint is 15 or 20 minutes.' };
      if (now - started < minutes * 60000 - 15000) return { error: 'That sprint stopped before its end.' };
      win.minutes = minutes;
      const n = s.chain + 1;
      win.chain = n;
      if (chainLuck(n) > 1) { luck *= chainLuck(n); why.push(`${n} sprints in a row x${chainLuck(n)}`); }
    }
    if (req.quick) { rolls = false; why.push('ticked as soon as it was made'); }
    if (req.clock) { luck *= 2; win.clock = true; why.push('beat the clock x2'); }
    if (s.goldenUntil > now) { luck *= 3; why.push('golden hour x3'); }
    if (kind === 'task' && rolls && (moves?.[ref] || 0) >= BOSS_MOVES && s.bossesToday < BOSSES_A_DAY) {
      win.boss = true; floor = LEGENDARY; why.push(`boss task: put off ${moves[ref]} times`);
    }
    if (s.rolledToday >= ROLLS_A_DAY) { rolls = false; why.push('50 prizes today: the rest is rest'); }
    else if (s.rolledToday >= FULL_A_DAY) { luck *= 0.25; why.push('past 25 today: luck x0.25'); }
    if (!rolls) { delete win.boss; win.tier = null; win.xp = 2; win.gold = 0; win.why = why; return win; }
    if (s.sinceEpic + 1 >= PITY_EPIC) { floor = Math.max(floor, EPIC); why.push('50 rolls without an Epic'); }
    if (s.sinceLegendary + 1 >= PITY_LEGENDARY) { floor = Math.max(floor, LEGENDARY); why.push('300 rolls without a Legendary'); }
    luck = Math.min(MAX_LUCK, luck);
    const tier = rollTier(luck, rand(), floor);
    win.tier = tier;
    win.luck = Math.round(luck * 100) / 100;
    win.xp = XP[tier];
    win.gold = GOLD[tier];
    const item = makeItem(tier, rand);
    if (item) win.item = item;
    if (!s.goldenToday && rand() < 1 / GOLDEN_ODDS) win.golden = now + GOLDEN_MS;
    win.why = why;
    return win;
  }

  // ---- The hero, the city's underworld, its shops ----

  const levelCost = (lv) => 30 + 8 * lv;
  function levelOf(xp) {
    let lv = 1, left = xp;
    while (left >= levelCost(lv) && lv < 999) { left -= levelCost(lv); lv++; }
    return { level: lv, into: left, need: levelCost(lv) };
  }

  /** The hero's own numbers from its level and gear (and its training), before a weapon. */
  function warrior(level, gear, train = {}) {
    const g = (slot) => gear[slot]?.power || 0;
    const gym = train.gym || 0, tailor = train.tailor || 0;
    return {
      atk: Math.round(6 + 2 * (level - 1) + g('weapon') + 0.5 * g('charm') + 2 * gym),
      def: Math.round(3 + (level - 1) + g('armor') + 0.6 * g('helm') + 0.4 * g('boots') + 2 * tailor),
      hp: Math.round(60 + 8 * (level - 1) + 2 * g('charm') + g('armor') + g('boots') + 6 * gym),
    };
  }

  // Since 1.160.0 the hero goes where it is sent. Six places, each a run of jobs that never ends (every tenth a
  // boss); a place opens once the boss of the one before it is down. Each bad guy has a weakness: the right kind
  // of weapon hits it a third harder, so where the hero goes and what it carries is the strategy.
  const STYLES = { blunt: 'Blunt', blade: 'Blade', gun: 'Gun' };
  const WEAK = { punk: 'blunt', thug: 'blunt', rat: 'blade', dog: 'blade', hitman: 'blade', enforcer: 'gun', boss: 'gun' };
  const FOE_NAMES = { punk: 'Street punk', thug: 'Thug', rat: 'Sewer rat', dog: 'Attack dog', hitman: 'Hitman', enforcer: 'Enforcer', boss: 'Boss' };
  const MATCH = 1.35;
  const PLACES = [
    { key: 'warehouses', name: 'Warehouses', foes: ['punk', 'thug'] },
    { key: 'sewers', name: 'The Sewers', foes: ['rat', 'dog'] },
    { key: 'lairs', name: 'Mob Lairs', foes: ['thug', 'enforcer'] },
    { key: 'docks', name: 'The Docks', foes: ['dog', 'hitman'] },
    { key: 'subway', name: 'Subway Tunnels', foes: ['punk', 'rat', 'enforcer'] },
    { key: 'penthouse', name: 'Penthouse Row', foes: ['hitman', 'enforcer'] },
  ];
  const MONSTERS = ['punk', 'rat', 'thug', 'dog', 'enforcer', 'hitman'];
  const REALMS = PLACES.map((p) => p.name);

  const foeNumbers = (f, boss) => {
    const m = boss ? 1.3 : 1;
    return {
      hp: Math.round((20 + 7 * f + 0.06 * f * f) * m),
      atk: Math.round((4 + 1.3 * f + 0.012 * f * f) * m),
      def: Math.round((1 + 0.6 * f) * m),
    };
  };
  /** Job `n` (from 1) at place `p`: who is there, how tough, and what it pays. */
  function job(p, n) {
    const place = PLACES[p];
    const f = p * 10 + n, boss = n % 10 === 0;
    const kind = boss ? 'boss' : place.foes[(n * 7 + p) % place.foes.length];
    return { place: p, n, floor: f, boss, kind, weak: WEAK[kind], realm: place.name, ...foeNumbers(f, boss), pay: Math.round((3 + f) * (boss ? 5 : 1)) };
  }
  /** The old run of floors, one place after the other (kept for what was written against it). */
  function monster(floor) {
    const p = Math.floor((floor - 1) / 10) % PLACES.length;
    return job(p, ((floor - 1) % 10) + 1);
  }
  const hit = (atk, def) => Math.max(1, (atk * atk) / (atk + def));
  /** A fight, blow for blow, the hero striking first. Whether it wins, how many blows it takes, the damage taken. */
  function fight(w, mon) {
    const toKill = Math.ceil(mon.hp / hit(w.atk, mon.def));
    const taken = (toKill - 1) * hit(mon.atk, w.def);
    return { wins: taken < w.hp, blows: toKill, taken: Math.round(taken), dealt: hit(w.atk, mon.def), hurt: hit(mon.atk, w.def) };
  }
  /** How much stronger (in %) the hero must get, all round, to win this fight: 0 when it already does. */
  function shortBy(w, mon) {
    if (fight(w, mon).wins) return 0;
    let lo = 1, hi = 2;
    const at = (k) => fight({ atk: w.atk * k, def: w.def * k, hp: w.hp * k }, mon).wins;
    while (!at(hi) && hi < 64) hi *= 2;
    for (let i = 0; i < 20; i++) { const mid = (lo + hi) / 2; if (at(mid)) hi = mid; else lo = mid; }
    return Math.max(1, Math.ceil((hi - 1) * 100));
  }

  // What the shops sell. Weapons are kept once bought; lessons and linings stack, each dearer than the last;
  // coffee and pie is energy for two more jobs, three a day.
  const WEAPONS = [
    { key: 'fists', name: 'Bare knuckles', style: 'blunt', atk: 0, price: 0, shop: null },
    { key: 'switchblade', name: 'Switchblade', style: 'blade', atk: 5, price: 40, shop: 'pawn' },
    { key: 'bat', name: 'Ash bat', style: 'blunt', atk: 7, price: 60, shop: 'pawn' },
    { key: 'revolver', name: '.38 snub revolver', style: 'gun', atk: 12, price: 180, shop: 'guns' },
    { key: 'pipe', name: 'Lead pipe', style: 'blunt', atk: 15, price: 260, shop: 'pawn' },
    { key: 'katana', name: 'Katana', style: 'blade', atk: 19, price: 340, shop: 'dojo' },
    { key: 'shotgun', name: 'Pump shotgun', style: 'gun', atk: 28, price: 700, shop: 'guns' },
    { key: 'sledge', name: 'Sledgehammer', style: 'blunt', atk: 31, price: 780, shop: 'pawn' },
    { key: 'nodachi', name: 'Folded-steel nodachi', style: 'blade', atk: 46, price: 1800, shop: 'dojo' },
    { key: 'tommy', name: 'Tommy gun', style: 'gun', atk: 58, price: 2600, shop: 'guns' },
    { key: 'magnum', name: '.44 Magnum', style: 'gun', atk: 90, price: 6000, shop: 'guns' },
    { key: 'cursed', name: 'The cursed blade', style: 'blade', atk: 115, price: 9500, shop: 'dojo' },
  ];
  const WEAPON = Object.fromEntries(WEAPONS.map((w) => [w.key, w]));
  const TRAINING = {
    gym: { key: 'gym', name: 'Boxing lessons', what: '+2 ATK, +6 HP', base: 50, shop: 'gym' },
    tailor: { key: 'tailor', name: 'Kevlar lining', what: '+2 DEF', base: 60, shop: 'tailor' },
  };
  const trainPrice = (key, k) => Math.round(TRAINING[key].base * Math.pow(1.35, k));
  const COFFEE = { key: 'coffee', name: 'Coffee and pie', what: '+2 energy', shop: 'diner', perDay: 3 };
  const coffeePrice = (level) => 15 + 3 * level;
  const MAX_ENERGY = 15;
  /** Energy a win brings: a job's worth, and one more for every two tiers. */
  const energyOf = (w) => (w.tier == null ? 0 : 1 + Math.floor(w.tier / 2));

  /** The weapon the hero carries against this foe: the one chosen, or (none chosen) the strongest it has. */
  function armed(s) {
    if (s.equip && s.owned.has(s.equip)) return WEAPON[s.equip];
    return [...s.owned].map((k) => WEAPON[k]).filter(Boolean).reduce((a, b) => (b.atk > a.atk ? b : a), WEAPON.fists);
  }
  /** The hero's numbers against one foe: its own, its weapon, and a third more when the weapon is the foe's weakness. */
  function against(s, foe) {
    const own = warrior(s.level, s.gear, s.train), wep = armed(s);
    const match = !!foe && wep.style === foe.weak;
    return { atk: Math.round((own.atk + wep.atk) * (match ? MATCH : 1)), def: own.def, hp: own.hp, weapon: wep, match };
  }
  const opened = (s, p) => p === 0 || s.cleared[p - 1] >= 10;
  /** Where the hero works: the place it was sent to, or (left to itself) the furthest open place it can win at. */
  function workplace(s) {
    if (Number.isInteger(s.go) && s.go >= 0 && s.go < PLACES.length && opened(s, s.go)) return s.go;
    for (let p = PLACES.length - 1; p >= 0; p--) if (opened(s, p) && fight(against(s, job(p, s.cleared[p] + 1)), job(p, s.cleared[p] + 1)).wins) return p;
    return 0;
  }
  /** The hero spends its energy on the jobs it can win where it works, and stops at the first it cannot. */
  function work(s) {
    while (s.energy > 0) {
      const p = workplace(s), foe = job(p, s.cleared[p] + 1);
      if (!fight(against(s, foe), foe).wins) break;
      s.cleared[p]++; s.cash += foe.pay; s.energy--; s.jobs++;
    }
  }
  /** One thing the player did (bought, chose a weapon, sent the hero somewhere), if it can be done now. */
  function apply(s, a) {
    if (a.act === 'go') {
      if (a.place === 'auto') { s.go = 'auto'; return true; }
      const p = Number(a.place);
      if (!Number.isInteger(p) || p < 0 || p >= PLACES.length || !opened(s, p)) return false;
      s.go = p; return true;
    }
    if (a.act === 'equip') {
      if (a.item === 'auto') { s.equip = null; return true; }
      if (!s.owned.has(a.item)) return false;
      s.equip = a.item; return true;
    }
    if (a.act === 'buy') {
      const wep = WEAPON[a.item];
      if (wep && wep.shop) {
        if (s.owned.has(wep.key) || s.cash < wep.price) return false;
        s.cash -= wep.price; s.spent += wep.price; s.owned.add(wep.key); s.equip = wep.key; return true;
      }
      if (TRAINING[a.item]) {
        const price = trainPrice(a.item, s.train[a.item] || 0);
        if (s.cash < price) return false;
        s.cash -= price; s.spent += price; s.train[a.item] = (s.train[a.item] || 0) + 1; return true;
      }
      if (a.item === 'coffee') {
        const day = ymd(a.at), price = coffeePrice(s.level);
        if ((s.coffee[day] || 0) >= COFFEE.perDay || s.cash < price || s.energy >= MAX_ENERGY) return false;
        s.cash -= price; s.spent += price; s.coffee[day] = (s.coffee[day] || 0) + 1; s.energy = Math.min(MAX_ENERGY, s.energy + 2); return true;
      }
    }
    return false;
  }
  const sortedActs = (acts) => Object.values(acts || {}).filter((a) => a && Number.isFinite(a.at) && a.act).sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : 1));

  /**
   * The whole story, replayed from the record: every win (XP, cash, gear, energy) and every choice, in the order
   * they happened, the hero working after each. A PC and a phone with the same record tell the same story.
   */
  function replay(wins, acts) {
    const s = { xp: 0, level: 1, gear: {}, cash: 0, spent: 0, energy: 0, jobs: 0, cleared: PLACES.map(() => 0), owned: new Set(['fists']), equip: null, go: 'auto', train: {}, coffee: {}, done: 0 };
    const ws = sorted(wins), as = sortedActs(acts);
    let i = 0, j = 0;
    while (i < ws.length || j < as.length) {
      if (j >= as.length || (i < ws.length && ws[i].at <= as[j].at)) {
        const w = ws[i++];
        s.xp += w.xp || 0;
        s.level = levelOf(s.xp).level;
        s.cash += w.gold || 0;
        const it = w.item && streetName(w.item, w.tier, w.id);
        if (it && SLOTS.includes(it.slot) && (!s.gear[it.slot] || it.power > s.gear[it.slot].power)) s.gear[it.slot] = { ...it, tier: w.tier };
        s.energy = Math.min(MAX_ENERGY, s.energy + energyOf(w));
      } else if (apply(s, as[j++])) s.done++;
      work(s);
    }
    return s;
  }

  /** Can this choice be made now? The act to keep, or { error }. */
  function act(wins, acts, req, now = Date.now()) {
    const kind = ['buy', 'equip', 'go'].includes(req?.act) ? req.act : null;
    if (!kind) return { error: 'That is not something the hero can do.' };
    const a = { id: `${kind}:${now.toString(36)}:${Math.random().toString(36).slice(2, 8)}`, at: now, act: kind };
    if (kind === 'go') a.place = req.place === 'auto' ? 'auto' : Number(req.place);
    else a.item = String(req.item || '').slice(0, 40);
    const s = replay(wins, acts);
    const why = kind === 'buy' && WEAPON[a.item]?.shop && s.owned.has(a.item) ? 'Already yours.' : null;
    if (why || !apply(s, a)) return { error: why || (kind === 'buy' ? 'Not enough cash for that.' : kind === 'go' ? 'That place is not open yet.' : 'You do not have that.') };
    return a;
  }

  /** What each shop has on its shelf now, with prices and whether it can be had. */
  function shelves(s, now = Date.now()) {
    const out = {};
    const add = (shop, x) => (out[shop] ??= []).push(x);
    for (const w of WEAPONS) if (w.shop) add(w.shop, { key: w.key, kind: 'weapon', name: w.name, style: w.style, what: `+${w.atk} ATK · ${STYLES[w.style]}`, price: w.price, owned: s.owned.has(w.key), can: !s.owned.has(w.key) && s.cash >= w.price });
    for (const t of Object.values(TRAINING)) { const k = s.train[t.key] || 0, price = trainPrice(t.key, k); add(t.shop, { key: t.key, kind: 'training', name: t.name, what: t.what, price, count: k, can: s.cash >= price }); }
    const left = COFFEE.perDay - (s.coffee[ymd(now)] || 0), price = coffeePrice(s.level);
    add('diner', { key: 'coffee', kind: 'energy', name: COFFEE.name, what: `${COFFEE.what} · ${left} left today`, price, can: left > 0 && s.cash >= price && s.energy < MAX_ENERGY });
    return out;
  }

  /**
   * Everything the window shows, worked out from the record: level, gear, cash, energy, the weapons, every place
   * (open or not, how far along, the next job and whether the hero can win it), the shops, today's prizes, the luck.
   */
  function summary(wins, moves, now = Date.now(), acts = {}) {
    const list = sorted(wins);
    const s = replay(wins, acts);
    const lv = levelOf(s.xp);
    const counts = new Array(TIERS.length).fill(0);
    for (const w of list) if (w.tier != null) counts[w.tier]++;
    const places = PLACES.map((p, i) => {
      const next = job(i, s.cleared[i] + 1), me = against(s, next);
      return { i, key: p.key, name: p.name, foes: p.foes, open: opened(s, i), cleared: s.cleared[i], next, canWin: fight(me, next).wins, shortBy: shortBy(me, next), match: me.match };
    });
    const at = workplace(s), here = places[at], me = against(s, here.next);
    const st = standing(wins, now);
    const today = ymd(now);
    const todays = list.filter((x) => ymd(x.at) === today);
    return {
      xp: s.xp, level: lv.level, into: lv.into, need: lv.need,
      gold: s.cash, cash: s.cash, spent: s.spent, energy: s.energy, maxEnergy: MAX_ENERGY,
      gear: s.gear, atk: me.atk, def: me.def, hp: me.hp, weapon: { ...me.weapon, match: me.match }, equip: s.equip, owned: [...s.owned], train: { ...s.train },
      go: s.go, place: at, places, floor: s.jobs, jobs: s.jobs, next: here.next, shortBy: here.shortBy,
      shops: shelves(s, now),
      wins: list.length, counts,
      today: todays.length, todayBest: todays.reduce((b, x) => (x.tier != null && x.tier > b ? x.tier : b), -1),
      recent: list.slice(-12).reverse().map((x) => (x.item ? { ...x, item: streetName(x.item, x.tier, x.id) } : x)),
      goldenUntil: st.goldenUntil, chain: st.chain, rolledToday: st.rolledToday,
      pity: { epic: Math.max(0, PITY_EPIC - st.sinceEpic), legendary: Math.max(0, PITY_LEGENDARY - st.sinceLegendary) },
      bosses: Object.fromEntries(Object.entries(moves || {}).filter(([, n]) => n >= BOSS_MOVES)),
    };
  }

  /** A short line for a win: what it brought. */
  function describe(win) {
    if (!win) return '';
    if (win.tier == null) return `No prize: ${(win.why || []).join(', ') || 'none'}`;
    const t = TIERS[win.tier].name;
    const item = win.item ? `${win.item.name} (+${win.item.power} ${SLOT_NAMES[win.item.slot].toLowerCase()})` : `${win.gold} gold`;
    return `${t}: ${item}, +${win.xp} XP`;
  }

  const api = {
    TIERS, KINDS, SLOTS, SLOT_NAMES, REALMS, MONSTERS, BOSS_MOVES, QUICK_MS, GOLDEN_MS, SPRINT_GAP, FULL_A_DAY, ROLLS_A_DAY,
    PLACES, WEAPONS, WEAPON, TRAINING, COFFEE, STYLES, WEAK, FOE_NAMES, MATCH, MAX_ENERGY,
    chances, rollTier, makeItem, streetName, standing, chainLuck, decide, levelOf, warrior, job, monster, fight, shortBy, energyOf, replay, act, summary, describe, ymd,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else globalThis.OnyxQuest = api;
})();
