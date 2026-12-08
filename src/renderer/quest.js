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
// What is won is kept as a list of wins (each with the tier and item it rolled). Everything else, the
// warrior's level, gear, gold, forge and how deep into the dungeon it has fought, is worked out from that
// list, so a PC and a phone that each add wins agree once they have both seen them.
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

  // ---- The warrior and the dungeon ----

  const levelCost = (lv) => 30 + 8 * lv;
  function levelOf(xp) {
    let lv = 1, left = xp;
    while (left >= levelCost(lv) && lv < 999) { left -= levelCost(lv); lv++; }
    return { level: lv, into: left, need: levelCost(lv) };
  }
  const forgeCost = (k) => Math.round(25 * Math.pow(1.4, k));
  function forgeOf(gold) {
    let k = 0, spent = 0;
    while (k < 200 && spent + forgeCost(k) <= gold) { spent += forgeCost(k); k++; }
    return { forge: k, spent, next: forgeCost(k) };
  }

  /** The warrior's numbers from its level, gear and forge. */
  function warrior(level, gear, forge) {
    const g = (slot) => gear[slot]?.power || 0;
    const boost = 1 + 0.05 * forge;
    return {
      atk: Math.round((6 + 2 * (level - 1) + g('weapon') + 0.5 * g('charm')) * boost),
      def: Math.round((3 + (level - 1) + g('armor') + 0.6 * g('helm') + 0.4 * g('boots')) * boost),
      hp: Math.round((60 + 8 * (level - 1) + 2 * g('charm') + g('armor') + g('boots')) * boost),
    };
  }

  // The city's underworld: ten jobs to a place, the tenth its boss, then on across town to the next.
  const MONSTERS = ['punk', 'rat', 'thug', 'dog', 'enforcer', 'hitman'];
  const REALMS = ['Warehouses', 'The Sewers', 'Mob Lairs', 'The Docks', 'Subway Tunnels', 'Penthouse Row'];
  /** The bad guy on a job (a floor): every tenth is a boss. */
  function monster(floor) {
    const boss = floor % 10 === 0;
    const m = boss ? 1.3 : 1;
    return {
      floor, boss,
      kind: boss ? 'boss' : MONSTERS[(floor * 7 + Math.floor(floor / 10)) % MONSTERS.length],
      realm: REALMS[Math.floor((floor - 1) / 10) % REALMS.length],
      hp: Math.round((20 + 7 * floor + 0.06 * floor * floor) * m),
      atk: Math.round((4 + 1.3 * floor + 0.012 * floor * floor) * m),
      def: Math.round((1 + 0.6 * floor) * m),
    };
  }
  const hit = (atk, def) => Math.max(1, (atk * atk) / (atk + def));
  /** A fight, blow for blow, the warrior striking first. Whether it wins, how many blows it takes, the damage taken. */
  function fight(w, mon) {
    const toKill = Math.ceil(mon.hp / hit(w.atk, mon.def));
    const taken = (toKill - 1) * hit(mon.atk, w.def);
    return { wins: taken < w.hp, blows: toKill, taken: Math.round(taken), dealt: hit(w.atk, mon.def), hurt: hit(mon.atk, w.def) };
  }
  /** How many floors in a row this warrior clears. */
  function frontier(w) {
    let f = 0;
    while (f < 2000 && fight(w, monster(f + 1)).wins) f++;
    return f;
  }
  /** The gold the floors up to `f` paid: a chest each, a boss's worth five. */
  function floorGold(f) {
    let g = 0;
    for (let i = 1; i <= f; i++) g += Math.round((3 + i) * (i % 10 === 0 ? 5 : 1));
    return g;
  }
  /** How much stronger (in %) the warrior must get, all round, to beat this monster: 0 when it already does. */
  function shortBy(w, mon) {
    if (fight(w, mon).wins) return 0;
    let lo = 1, hi = 2;
    const at = (k) => fight({ atk: w.atk * k, def: w.def * k, hp: w.hp * k }, mon).wins;
    while (!at(hi) && hi < 64) hi *= 2;
    for (let i = 0; i < 20; i++) { const mid = (lo + hi) / 2; if (at(mid)) hi = mid; else lo = mid; }
    return Math.max(1, Math.ceil((hi - 1) * 100));
  }

  /**
   * Everything the window shows, worked out from the record: level, gear (the best piece per slot), gold and
   * forge, the warrior's numbers, the deepest floor, what the next floor takes, today's prizes and the luck now.
   */
  function summary(wins, moves, now = Date.now()) {
    const list = sorted(wins);
    let xp = 0, winGold = 0;
    const gear = {};
    const counts = new Array(TIERS.length).fill(0);
    for (const w of list) {
      xp += w.xp || 0;
      winGold += w.gold || 0;
      if (w.tier != null) counts[w.tier]++;
      const it = w.item && streetName(w.item, w.tier, w.id);
      if (it && SLOTS.includes(it.slot) && (!gear[it.slot] || it.power > gear[it.slot].power)) gear[it.slot] = { ...it, tier: w.tier };
    }
    const lv = levelOf(xp);
    // The dungeon's chests go to the forge, the forge makes the warrior stronger, and a stronger warrior goes
    // deeper: round until it settles.
    let forge = forgeOf(winGold), w = warrior(lv.level, gear, forge.forge), deep = frontier(w);
    for (let i = 0; i < 40; i++) {
      const f2 = forgeOf(winGold + floorGold(deep));
      if (f2.forge === forge.forge) { forge = f2; break; }
      forge = f2; w = warrior(lv.level, gear, forge.forge); deep = frontier(w);
    }
    const gold = winGold + floorGold(deep);
    const next = monster(deep + 1);
    const s = standing(wins, now);
    const today = ymd(now);
    const todays = list.filter((x) => ymd(x.at) === today);
    return {
      xp, level: lv.level, into: lv.into, need: lv.need,
      gold, forge: forge.forge, forgeNext: forge.next, forgeIn: gold - forge.spent,
      gear, atk: w.atk, def: w.def, hp: w.hp, floor: deep, next, shortBy: shortBy(w, next),
      wins: list.length, counts,
      today: todays.length, todayBest: todays.reduce((b, x) => (x.tier != null && x.tier > b ? x.tier : b), -1),
      recent: list.slice(-12).reverse().map((x) => (x.item ? { ...x, item: streetName(x.item, x.tier, x.id) } : x)),
      goldenUntil: s.goldenUntil, chain: s.chain, rolledToday: s.rolledToday,
      pity: { epic: Math.max(0, PITY_EPIC - s.sinceEpic), legendary: Math.max(0, PITY_LEGENDARY - s.sinceLegendary) },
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
    chances, rollTier, makeItem, streetName, standing, chainLuck, decide, levelOf, forgeOf, warrior, monster, fight, frontier, floorGold, shortBy, summary, describe, ymd,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else globalThis.OnyxQuest = api;
})();
