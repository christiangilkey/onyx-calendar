// Boards for agents (docs/whiteboard-api.md): a small, cheap way for a chat to read a whiteboard and put cards
// on it (steps, notes, web links, pictures and videos on this PC) without knowing how the app draws it. Each
// call is one change; a "ledger" puts a whole list on a board at once, laid out in a grid below what is there.
// Answers are short on purpose: ids, kinds, titles and where things sit, details cut unless asked for.

const fs = require('fs');
const path = require('path');
const B = require('./boards');

// How wide (and, for cards with something to show, how tall) a new card is, as the app draws them.
const W = { step: 200, optional: 200, decision: 220, goal: 200, note: 180, link: 240, image: 280, video: 360 };
const H = { link: 90, image: 210, video: 240 };
const GAP = 40;
const NOTE_CUT = 160;
const FIELDS = ['kind', 'title', 'notes', 'x', 'y', 'w', 'h', 'url', 'src', 'done', 'minutes', 'color'];

const newId = (p) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
const heightOf = (n) => n.h || H[n.kind] || 90;
const widthOf = (n) => n.w || W[n.kind] || 200;

/** A board by its id or its title (any case); an error that names the boards there are when none matches. */
function find(ref) {
  const all = B.boards();
  const s = String(ref ?? '').trim();
  const b = all.find((x) => x.id === s) || all.find((x) => x.title.toLowerCase() === s.toLowerCase());
  if (b) return structuredClone(b);
  const some = all.slice(0, 12).map((x) => `"${x.title}" (${x.id})`).join(', ');
  throw new Error(`No board "${s}".${some ? ` Boards: ${some}.` : ' There are no boards yet: board_ledger makes one.'}`);
}

/** The kind a card is: the one given, else a link for a web address, a picture or video for a file. */
function kindOf(item, fallback) {
  if (B.KINDS.has(item.kind)) return item.kind;
  if (item.url) return 'link';
  if (item.src) return B.VIDEO_EXT.has(B.ext(item.src)) ? 'video' : 'image';
  return fallback;
}

/** A link's address and a picture's or video's file, checked; an error that says what is wrong. */
function checked(kind, item) {
  const out = {};
  if (kind === 'link') {
    out.url = B.webUrl(item.url);
    if (!out.url) throw new Error(`A link needs a web address (http or https): "${String(item.url ?? '').slice(0, 80)}" is not one.`);
  }
  if (B.MEDIA.has(kind)) {
    out.src = B.mediaPath(item.src, kind);
    const kinds = [...(kind === 'video' ? B.VIDEO_EXT : B.IMAGE_EXT)].join(', ');
    if (!out.src) throw new Error(`A ${kind} needs the full path of a file on this PC ending in ${kinds}: "${String(item.src ?? '').slice(0, 120)}" is not one.`);
    if (!fs.existsSync(out.src)) throw new Error(`There is no file at ${out.src}.`);
  }
  return out;
}

/** A new card from what an agent sent: a title from the address or file name when none is given. */
function card(item, at, fallback = 'step') {
  if (!item || typeof item !== 'object') throw new Error('Each card is an object, e.g. {"title": "…"} or {"url": "https://…"}.');
  const kind = kindOf(item, fallback);
  const extra = checked(kind, item);
  let title = String(item.title ?? '').trim();
  if (!title && extra.url) title = new URL(extra.url).hostname.replace(/^www\./, '');
  if (!title && extra.src) title = path.basename(extra.src);
  const pos = (v, d) => (v != null && v !== '' && Number.isFinite(+v) ? Math.round(+v) : d); // 0 is a place too
  const n = { id: newId('n'), kind, x: pos(item.x, at.x), y: pos(item.y, at.y), title, notes: String(item.notes ?? ''), ...extra };
  for (const k of ['w', 'h', 'minutes', 'color']) if (item[k] != null) n[k] = item[k];
  if (!n.w && (W[kind] !== 200)) n.w = W[kind];
  if (!n.h && H[kind]) n.h = H[kind];
  if (item.done) n.done = true;
  return n;
}

/** Where new cards go: under everything on the board, from its left edge. */
function below(b) {
  if (!b.nodes.length) return { x: 40, y: 40 };
  return { x: Math.min(...b.nodes.map((n) => n.x)), y: Math.max(...b.nodes.map((n) => n.y + heightOf(n))) + GAP * 2 };
}

/** A card as an agent sees it: short, with only what it has. */
function brief(n, full) {
  const o = { id: n.id, kind: n.kind, title: n.title, x: n.x, y: n.y };
  if (n.w) o.w = n.w;
  if (n.h) o.h = n.h;
  if (n.url) o.url = n.url;
  if (n.src) o.src = n.src;
  if (n.notes) o.notes = full || n.notes.length <= NOTE_CUT ? n.notes : `${n.notes.slice(0, NOTE_CUT)}…`;
  if (n.minutes) o.minutes = n.minutes;
  if (n.done) o.done = true;
  if (n.chosen) o.chosen = n.chosen;
  if (n.choice) o.choice = n.choice;
  return o;
}

/** Every board: id, title, how many cards, when it last changed. */
function list() {
  return B.boards().map((b) => ({ id: b.id, title: b.title, cards: b.nodes.length, updated: String(b.updated).slice(0, 16) }));
}

/** One board, short: its cards (details cut unless `full`) and its arrows as [from, to, label?]. */
function read(ref, full = false) {
  const b = find(ref);
  return {
    id: b.id, title: b.title,
    cards: b.nodes.map((n) => brief(n, full)),
    arrows: b.links.map((l) => (l.label ? [l.from, l.to, l.label] : [l.from, l.to])),
  };
}

function arrow(b, from, to, label = '') {
  if (!b.nodes.some((n) => n.id === from)) throw new Error(`No card ${from} on "${b.title}".`);
  b.links.push({ id: newId('l'), from, to, label: String(label || '').slice(0, 80) });
}

/** Puts one card on a board (below what is there unless x and y are given); `after` draws an arrow to it. */
function add(ref, item) {
  const b = find(ref);
  if (b.nodes.length >= B.MAX_NODES) throw new Error(`"${b.title}" is full (${B.MAX_NODES} cards).`);
  const n = card(item, below(b));
  b.nodes.push(n);
  if (item.after) arrow(b, String(item.after), n.id, item.label);
  B.save(b);
  return { board: b.id, id: n.id };
}

/** Changes one card: any of its fields (title, notes, x, y, w, h, url, src, kind, done, minutes, color). */
function update(ref, id, patch) {
  const b = find(ref);
  const n = b.nodes.find((x) => x.id === id);
  if (!n) throw new Error(`No card ${id} on "${b.title}".`);
  const p = Object.fromEntries(Object.entries(patch || {}).filter(([k]) => FIELDS.includes(k)));
  if (!Object.keys(p).length) throw new Error(`Nothing to change: give any of ${FIELDS.join(', ')}.`);
  const kind = p.kind && B.KINDS.has(p.kind) ? p.kind : n.kind;
  Object.assign(n, p, { kind }, checked(kind, { url: p.url ?? n.url, src: p.src ?? n.src }));
  B.save(b);
  return { ok: true };
}

/** Takes one card off a board, and its arrows with it. */
function remove(ref, id) {
  const b = find(ref);
  const before = b.nodes.length;
  b.nodes = b.nodes.filter((n) => n.id !== id);
  if (b.nodes.length === before) throw new Error(`No card ${id} on "${b.title}".`);
  b.links = b.links.filter((l) => l.from !== id && l.to !== id);
  B.save(b);
  return { ok: true };
}

/**
 * A list of things to show on a board, in one call: laid out in rows of `columns` below what the board has (a
 * board of that name is made when there is none). Each item is a card: a title and notes, a `url`, or a `src`.
 * `chain` draws an arrow from each card to the next, in order.
 */
function ledger(ref, items, { columns = 3, chain = false, heading = '' } = {}) {
  if (!Array.isArray(items) || !items.length) throw new Error('Give the cards as a list: [{"title": "…"}, {"url": "https://…"}, {"src": "C:\\\\…\\\\clip.mp4"}].');
  let b;
  try { b = find(ref); } catch {
    const title = String(ref ?? '').trim();
    if (!title || /^board\//.test(title)) throw new Error(`No board "${title}".`);
    b = { id: newId('board/'), title: title.slice(0, 120), nodes: [], links: [], created: new Date().toISOString() };
  }
  if (b.nodes.length + items.length + (heading ? 1 : 0) > B.MAX_NODES) throw new Error(`That is more cards than a board holds (${B.MAX_NODES}).`);
  const cols = Math.max(1, Math.min(8, Math.round(+columns) || 3));
  const start = below(b);
  let y = start.y;
  const ids = [];
  if (heading) {
    const g = card({ kind: 'goal', title: String(heading) }, { x: start.x, y });
    b.nodes.push(g);
    ids.push(g.id);
    y += heightOf(g) + GAP;
  }
  const made = items.map((it) => card(it, { x: 0, y: 0 }, 'note'));
  const colW = Math.max(...made.map(widthOf)) + GAP;
  for (let r = 0; r * cols < made.length; r++) {
    const row = made.slice(r * cols, r * cols + cols);
    row.forEach((n, c) => { n.x = start.x + c * colW; n.y = y; });
    y += Math.max(...row.map(heightOf)) + GAP;
  }
  b.nodes.push(...made);
  if (chain) for (let i = 1; i < made.length; i++) arrow(b, made[i - 1].id, made[i].id);
  ids.push(...made.map((n) => n.id));
  const kept = B.save(b);
  return { board: kept.id, title: kept.title, ids };
}

module.exports = { list, read, add, update, remove, ledger, find };
