// Boards (whiteboards for long workflows; the canvas is src/renderer/boards.js): each a list of cards (steps,
// optional steps, decisions, goals and sticky notes, where they sit, which way each decision goes, and each
// optional step's call) and the arrows between
// them. Kept with the rest of Onyx's data and synced between PCs and the phone, one board at a time (sync.js:
// boards), the newest copy of a board winning. The app makes the ids, so a board saved offline is the same
// board once it reaches the PC.

const store = require('./store');
const M = require('../renderer/board-merge');

// An optional step is a step you might do: each time, you run it, skip it this time, or drop it (`choice`).
// A link is a web page (opened in the browser); an image and a video show a file on this PC on the card itself.
const KINDS = new Set(['step', 'optional', 'decision', 'goal', 'note', 'link', 'image', 'video']);
const MEDIA = new Set(['image', 'video']);
const IMAGE_EXT = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'avif', 'svg']);
const VIDEO_EXT = new Set(['mp4', 'webm', 'mov', 'm4v', 'ogv', 'mkv']);
const ext = (p) => (String(p).match(/\.([A-Za-z0-9]{1,5})$/) || [])[1]?.toLowerCase() || '';
/** A web address worth keeping on a link card: http or https only. */
function webUrl(v) {
  const s = String(v ?? '').trim().slice(0, 2000);
  try { const u = new URL(s); return u.protocol === 'http:' || u.protocol === 'https:' ? u.href : ''; } catch { return ''; }
}
/** A file on this PC worth showing on an image or video card: an absolute path with a picture or video ending. */
function mediaPath(v, kind) {
  const s = String(v ?? '').trim().slice(0, 1000);
  if (!/^(?:[A-Za-z]:[\\/]|\/|\\\\)/.test(s) || /[\0\r\n]/.test(s)) return '';
  return (kind === 'video' ? VIDEO_EXT : IMAGE_EXT).has(ext(s)) ? s : '';
}
const CHOICES = new Set(['run', 'skip', 'drop']);
const MAX_BOARDS = 200, MAX_NODES = 500, MAX_LINKS = 1000;
// A card's details: room for a long how-to. A save with more than this is refused (see save), never cut.
const MAX_NOTES = 100000, MAX_TITLE = 300;
// Drawing on the board (the pencil): strokes of points in the board's own units, each with its colour and width.
const MAX_STROKES = 1500, MAX_STROKE_PTS = 4000, MAX_INK_PTS = 60000;
const text = (v, max) => String(v ?? '').slice(0, max);
const num = (v, lo, hi, d = 0) => (Number.isFinite(+v) ? Math.max(lo, Math.min(hi, Math.round(+v))) : d);
const COLOR = /^#[0-9a-f]{6}$/i;
const ID = /^[A-Za-z0-9/_-]{1,64}$/;

function list() {
  if (!Array.isArray(store.data.boards)) store.data.boards = [];
  return store.data.boards;
}

/** A board as kept: only what a board has, each within bounds; arrows only between its own cards. */
function clean(b) {
  const nodes = [];
  const seen = new Set();
  for (const n of Array.isArray(b.nodes) ? b.nodes : []) {
    if (!n || !ID.test(String(n.id)) || seen.has(n.id) || nodes.length >= MAX_NODES) continue;
    seen.add(n.id);
    const kind = KINDS.has(n.kind) ? n.kind : 'step';
    const out = { id: n.id, kind, x: num(n.x, -1e6, 1e6), y: num(n.y, -1e6, 1e6), title: text(n.title, MAX_TITLE), notes: text(n.notes, MAX_NOTES) };
    const doable = kind === 'step' || kind === 'optional'; // has a length, and can go to the calendar
    // Every card can be resized (its corner): a width, and a height once it was set by hand.
    if (n.w) out.w = num(n.w, 80, 1600, 200);
    if (n.h) out.h = num(n.h, 40, 1600, 120);
    if (kind === 'link') { const u = webUrl(n.url); if (u) out.url = u; }
    if (MEDIA.has(kind)) { const p = mediaPath(n.src, kind); if (p) out.src = p; }
    if (doable) out.minutes = num(n.minutes, 0, 12 * 60, 30);
    if (n.done) out.done = true; // every card can be ticked off (its box at the top right)
    if (kind === 'note' && COLOR.test(String(n.color || ''))) out.color = n.color;
    if (kind === 'decision' && n.chosen) out.chosen = text(n.chosen, 64);
    if (kind === 'optional' && CHOICES.has(n.choice)) out.choice = n.choice;
    if (doable && n.placed && typeof n.placed === 'object' && n.placed.start) {
      out.placed = { start: text(n.placed.start, 40), ...(n.placed.id ? { id: text(n.placed.id, 300) } : {}) };
    }
    nodes.push(out);
  }
  const links = [];
  const ids = new Set();
  for (const l of Array.isArray(b.links) ? b.links : []) {
    if (!l || !ID.test(String(l.id)) || ids.has(l.id) || links.length >= MAX_LINKS) continue;
    if (!seen.has(l.from) || !seen.has(l.to) || l.from === l.to) continue;
    ids.add(l.id);
    links.push({ id: l.id, from: l.from, to: l.to, label: text(l.label, 80) });
  }
  // A decision's pick that is no longer one of its arrows is no pick.
  for (const n of nodes) if (n.chosen && !links.some((l) => l.id === n.chosen && l.from === n.id)) delete n.chosen;
  const strokes = cleanStrokes(b.strokes);
  return { id: b.id, title: text(b.title, 120).trim() || 'Untitled board', nodes, links, ...(strokes.length ? { strokes } : {}), created: text(b.created, 40) || new Date().toISOString(), updated: new Date().toISOString() };
}

/** The drawing as kept: strokes with a colour, a width and whole-number points [x0, y0, x1, y1, …], within bounds. */
function cleanStrokes(list) {
  const out = [];
  const seen = new Set();
  let total = 0;
  for (const st of Array.isArray(list) ? list : []) {
    if (out.length >= MAX_STROKES || total >= MAX_INK_PTS) break;
    if (!st || !ID.test(String(st.id)) || seen.has(st.id) || !Array.isArray(st.pts)) continue;
    const pts = [];
    const room = Math.min(MAX_STROKE_PTS, MAX_INK_PTS - total) * 2;
    for (let i = 0; i + 1 < st.pts.length && pts.length < room; i += 2) {
      const x = +st.pts[i], y = +st.pts[i + 1];
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
      pts.push(num(x, -1e6, 1e6), num(y, -1e6, 1e6));
    }
    if (pts.length < 2) continue;
    seen.add(st.id);
    total += pts.length / 2;
    out.push({ id: st.id, color: COLOR.test(String(st.color || '')) ? st.color.toLowerCase() : '#f1f1f4', width: num(st.width, 1, 40, 3), pts });
  }
  return out;
}

// The copies of each board handed out lately, by their `updated` stamp, so a save made from one of them can be
// merged with whatever changed since (board-merge.js). Kept in memory only: a copy from before Onyx started has
// no base, and its save keeps everything on the board kept (see merge).
const SEEN = new Map(); // board id -> Map(updated -> copy)
const SEEN_PER_BOARD = 30;
function remember(b) {
  if (!b?.id || !b.updated) return;
  let m = SEEN.get(b.id);
  if (!m) SEEN.set(b.id, (m = new Map()));
  if (m.has(b.updated)) return;
  m.set(b.updated, structuredClone(b));
  while (m.size > SEEN_PER_BOARD) m.delete(m.keys().next().value);
}
/** The copy of a board stamped `updated`, if it was handed out (or kept) since Onyx started. */
const seen = (id, updated) => (updated ? SEEN.get(id)?.get(updated) || null : null);

/** Every board, the one changed last first. */
function boards() {
  const all = [...list()].sort((a, b) => (a.updated < b.updated ? 1 : -1));
  for (const b of all) remember(b);
  return all;
}

/** A stamp later than the board's last one (two saves in one millisecond still get two). */
function stamp(prev) {
  let t = Date.now();
  const p = Date.parse(prev || '');
  if (Number.isFinite(p) && t <= p) t = p + 1;
  return new Date(t).toISOString();
}

/** Saves a board (made or changed in the app, whose id it keeps). */
function save(board) {
  if (!board || !/^board\/[A-Za-z0-9_-]{4,60}$/.test(String(board.id))) throw new Error('That is not a board.');
  // Too much to keep on a card: the save is refused, so nothing is cut off without a word.
  const long = (Array.isArray(board.nodes) ? board.nodes : []).find((n) => n && String(n.notes ?? '').length > MAX_NOTES);
  if (long) {
    const name = String(long.title || '').trim().slice(0, 60) || 'A card';
    throw new Error(`"${name}" has ${String(long.notes).length.toLocaleString('en-US')} characters of details, more than a card keeps (${MAX_NOTES.toLocaleString('en-US')}). Shorten them, or split them over two cards, and the board saves again.`);
  }
  const all = list();
  const i = all.findIndex((b) => b.id === board.id);
  if (i < 0 && all.length >= MAX_BOARDS) throw new Error(`That's the most boards (${MAX_BOARDS}). Delete one to make another.`);
  if (i < 0) SEEN.delete(board.id); // a new board (or one made again with the same id): no old copies to go by
  // Changed here since the copy this save was made from (a chat, the phone, another save): both kept.
  let mine = board;
  if (i >= 0 && board.updated !== all[i].updated) {
    remember(all[i]);
    mine = M.merge(seen(board.id, board.updated), board, all[i]);
  }
  const kept = clean({ ...(i >= 0 ? { created: all[i].created } : {}), ...mine });
  kept.updated = stamp(i >= 0 ? all[i].updated : '');
  if (i >= 0) all[i] = kept; else all.push(kept);
  remember(kept);
  store.save();
  return kept;
}

function remove(id) {
  const all = list();
  const i = all.findIndex((b) => b.id === id);
  SEEN.delete(id);
  if (i < 0) return { ok: true };
  all.splice(i, 1);
  store.save();
  return { ok: true };
}

module.exports = { boards, seen, save, remove, clean, cleanStrokes, webUrl, mediaPath, ext, KINDS, MEDIA, IMAGE_EXT, VIDEO_EXT, CHOICES, MAX_NODES, MAX_LINKS, MAX_STROKES, MAX_INK_PTS, MAX_NOTES, MAX_TITLE };
