// Byte ranges for whiteboard videos (1.162.2). A <video> seeks by asking for a part of the file
// ("Range: bytes=1000-"): it needs 206 with Content-Range, and Accept-Ranges on every answer, or it can
// only play from the start. Electron's net.fetch of a file: URL answers a range with 200 and neither
// header, so onyx-media:// (main.js) and GET /app/media (mcp.js) answer it here instead.

/**
 * The part of a file of `size` bytes a Range header asks for: { start, end } (end included), null for the
 * whole file (no header, or one this doesn't take, such as several ranges), or 'bad' when it starts past the end.
 */
function parseRange(header, size) {
  const m = /^\s*bytes\s*=\s*(\d*)\s*-\s*(\d*)\s*$/i.exec(String(header || ''));
  if (!m || (m[1] === '' && m[2] === '')) return null;
  let start, end;
  if (m[1] === '') {
    // The last n bytes.
    const n = Number(m[2]);
    if (!n) return 'bad';
    start = Math.max(0, size - n);
    end = size - 1;
  } else {
    start = Number(m[1]);
    end = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1);
  }
  if (!Number.isSafeInteger(start) || start >= size || end < start) return 'bad';
  return { start, end };
}

/**
 * How to answer a request for a file: { status, headers, start?, end? }. Read bytes start..end (included)
 * for a 200 or a 206; a 416 has no body.
 */
function plan(size, rangeHeader, mime) {
  const base = { 'Accept-Ranges': 'bytes', 'Content-Type': mime || 'application/octet-stream' };
  const r = parseRange(rangeHeader, size);
  if (r === 'bad') return { status: 416, headers: { ...base, 'Content-Range': `bytes */${size}`, 'Content-Length': '0' } };
  if (!r) return { status: 200, headers: { ...base, 'Content-Length': String(size) }, start: 0, end: size - 1 };
  return {
    status: 206,
    headers: { ...base, 'Content-Range': `bytes ${r.start}-${r.end}/${size}`, 'Content-Length': String(r.end - r.start + 1) },
    start: r.start,
    end: r.end,
  };
}

module.exports = { parseRange, plan };
