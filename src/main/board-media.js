// Pictures and videos on whiteboards, for the phone (1.162.0). The phone has no onyx-media://, so it
// loads a card's file from this PC over its pairing link (GET /app/media, mcp.js) and shows it from there.
//
// Only files picked on this PC by hand (the file picker, or dropped on a board) are ever sent. The
// pairing token crosses the wifi as it is, and anything holding it can put a card on a board (board_add):
// were every card's file sent, that would read any picture or video on this PC. A card an agent added
// shows its file name on the phone instead, with "on your PC".
//
// The list stays on this PC (paths are this PC's own; sync.js names what it shares, and this is not in it).

const fs = require('fs');
const path = require('path');

const MAX_KEPT = 5000;
// The most sent at once: the phone holds the whole file in memory to show it.
const MAX_BYTES = { image: 15 * 1024 * 1024, video: 40 * 1024 * 1024 };
const MIME = {
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', bmp: 'image/bmp', avif: 'image/avif', svg: 'image/svg+xml',
  mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime', m4v: 'video/mp4', ogv: 'video/ogg', mkv: 'video/x-matroska',
};

let deps = null;
const use = (d) => { deps = d; };
function d() {
  if (deps) return deps;
  const store = require('./store');
  return { list: () => (store.data.boardMediaPicked ??= []), save: () => store.save(), fs };
}

// Windows paths: one file, however its letters are cased or its slashes lean.
const key = (p) => path.win32.normalize(String(p)).toLowerCase();

/** A picture or video path checked as boards.js keeps it, and which of the two it is; null when neither. */
function checked(src) {
  const { mediaPath } = require('./boards');
  const image = mediaPath(src, 'image');
  if (image) return { file: image, kind: 'image' };
  const video = mediaPath(src, 'video');
  return video ? { file: video, kind: 'video' } : null;
}

/** Remembers files picked on this PC by hand; the ones that are pictures or videos. */
function allow(paths) {
  const list = d().list();
  const have = new Set(list.map(key));
  const added = [];
  for (const p of Array.isArray(paths) ? paths : []) {
    const c = checked(p);
    if (!c) continue;
    added.push(c.file);
    if (have.has(key(c.file))) continue;
    have.add(key(c.file));
    list.push(c.file);
  }
  if (list.length > MAX_KEPT) list.splice(0, list.length - MAX_KEPT);
  if (added.length) d().save();
  return added;
}

const allowed = (src) => { const k = key(src); return d().list().some((p) => key(p) === k); };

/**
 * What GET /app/media?src=… answers: { status, file?, mime?, size?, error? }. 200 only for a picture or
 * video picked here by hand that is still there and not too big to send.
 */
function lookup(src) {
  const c = checked(src);
  if (!c) return { status: 400, error: 'Not a picture or a video.' };
  if (!allowed(c.file)) return { status: 403, error: 'Only pictures and videos picked on the PC are sent to the phone.' };
  let st;
  try { st = d().fs.statSync(c.file); } catch { return { status: 404, error: 'Not on the PC any more.' }; }
  if (!st.isFile()) return { status: 404, error: 'Not on the PC any more.' };
  if (st.size > MAX_BYTES[c.kind]) return { status: 413, error: 'Too big to send to the phone.' };
  const ext = require('./boards').ext(c.file);
  return { status: 200, file: c.file, kind: c.kind, size: st.size, mime: MIME[ext] || 'application/octet-stream' };
}

module.exports = { use, allow, allowed, lookup, MAX_BYTES, MIME };
