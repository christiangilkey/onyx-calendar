// Two changes to one board, made at the same time, both kept (1.166.0). The app saves the whole board a moment
// after a change; a chat (board_add, board_update, board_remove, board_ledger) or the phone can change the same
// board in between. A save no longer replaces the board kept: it is merged with it, against the copy the change
// was made from (its `base`), card by card, arrow by arrow and stroke by stroke:
// - a card only one side changed takes that side's change; both changed it: field by field, and where both
//   changed the same field, `mine` (the change being saved, the person at the app) wins;
// - a card added on either side stays; one deleted on either side stays deleted;
// - with no base to go by (an older phone, or a copy from before Onyx started), nothing on the board kept is
//   lost: a card it has and the save lacks stays (a deletion made there may come back, rather than a card lost).
// Used by the PC on every save (src/main/boards.js) and by the app to show a merged board in place (app.js).
(function () {
  const same = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);

  /** One thing (a card, an arrow, a stroke, the board's own fields) merged field by field; mine wins a clash. */
  function mergeFields(base, mine, theirs, skip) {
    if (!base) return { ...theirs, ...mine };
    const out = {};
    const keys = new Set([...Object.keys(base), ...Object.keys(mine), ...Object.keys(theirs)]);
    for (const k of keys) {
      if (skip?.has(k)) continue;
      const v = same(mine[k], base[k]) ? theirs[k] : mine[k];
      if (v !== undefined) out[k] = v;
    }
    return out;
  }

  /** A list of things with ids, merged. Order: mine's, then what only theirs has, in its order. */
  function mergeList(base, mine, theirs, haveBase) {
    const B = new Map((base || []).map((x) => [x.id, x]));
    const T = new Map((theirs || []).map((x) => [x.id, x]));
    const M = new Set((mine || []).map((x) => x.id));
    const out = [];
    for (const m of mine || []) {
      const b = B.get(m.id), t = T.get(m.id);
      if (haveBase && b && !t) continue; // deleted on their side
      out.push(t ? mergeFields(haveBase ? b : null, m, t) : m);
    }
    for (const t of theirs || []) {
      if (M.has(t.id)) continue;
      if (haveBase && B.has(t.id)) continue; // deleted on my side
      out.push(t);
    }
    return out;
  }

  /**
   * The board both changes make: `base` is the copy `mine` was changed from (null when unknown), `theirs` the
   * board as kept now. The board's id, created and updated are theirs (the PC stamps the result).
   */
  function merge(base, mine, theirs) {
    if (!theirs) return mine;
    if (!mine) return theirs;
    const haveBase = !!base;
    const top = mergeFields(base ? { title: base.title } : null, { title: mine.title }, { title: theirs.title });
    const out = {
      ...theirs,
      title: top.title ?? theirs.title,
      nodes: mergeList(base?.nodes, mine.nodes, theirs.nodes, haveBase),
      links: mergeList(base?.links, mine.links, theirs.links, haveBase),
    };
    const strokes = mergeList(base?.strokes, mine.strokes, theirs.strokes, haveBase);
    if (strokes.length) out.strokes = strokes; else delete out.strokes;
    // An arrow to or from a card no longer there goes with it.
    const ids = new Set(out.nodes.map((n) => n.id));
    out.links = out.links.filter((l) => ids.has(l.from) && ids.has(l.to));
    return out;
  }

  /** Whether two boards show the same (their stamps aside). */
  function sameBoard(a, b) {
    const strip = (x) => (x ? { title: x.title, nodes: x.nodes || [], links: x.links || [], strokes: x.strokes || [] } : null);
    return same(strip(a), strip(b));
  }

  /**
   * `target` made to hold `merged`, in place: each card, arrow and stroke still there keeps its own object (the
   * card panel, a drag under way and the picked card hold on to those), only its fields changing.
   */
  function applyInPlace(target, merged) {
    for (const key of ['nodes', 'links', 'strokes']) {
      const had = new Map((target[key] || []).map((x) => [x.id, x]));
      const list = (merged[key] || []).map((x) => {
        const o = had.get(x.id);
        if (!o) return structuredClone(x);
        for (const k of Object.keys(o)) if (!(k in x)) delete o[k];
        for (const [k, v] of Object.entries(x)) if (!same(o[k], v)) o[k] = structuredClone(v);
        return o;
      });
      if (key === 'strokes' && !list.length) delete target.strokes;
      else if (Array.isArray(target[key])) target[key].splice(0, target[key].length, ...list);
      else target[key] = list;
    }
    target.title = merged.title;
    return target;
  }

  const api = { merge, mergeFields, mergeList, sameBoard, applyInPlace };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else globalThis.OnyxBoardMerge = api;
})();
