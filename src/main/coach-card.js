// The coach's card (1.164.0): a small window in the corner, like the eye breaks' (eyes.js). It only shows what it is
// given and reports the button pressed through its title ('coach:<button>'). A slip in a focus session gets a pause
// first: a few seconds with nothing to press but breathing, which is the part that works (one sec, PNAS 2023).
'use strict';

const PAUSE_S = 5;
const W = 430, H = 196;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** The buttons for each kind of card: [what it reports, its label, primary]. */
function buttonsFor(e) {
  const goal = String(e.title || 'it').slice(0, 26) + (String(e.title || '').length > 26 ? '…' : '');
  switch (e.trigger) {
    case 'missed': return [['start', 'Start 10 min now', true], ['reschedule', 'Reschedule'], ['onit', 'On it']];
    case 'snoozed': return [['breakdown', 'Break it down', true], ['step', 'First step now'], ['drop', 'Drop it']];
    case 'snoozedLots': return [['delete', 'Delete it', true], ['step', 'First step now'], ['keep', 'Keep it']];
    case 'distracted': return [['back', `Back to ${goal}`, true], ['never', 'Never mind']];
    case 'idle': return [['onit', 'Back on it', true], ['done', 'It\'s done'], ['reschedule', 'Reschedule']];
    case 'week': return [['much', 'Too much'], ['right', 'About right', true], ['soft', 'Too soft']];
    default: return [];
  }
}
const HEAD = { missed: 'Block ended', snoozed: 'Put off again', snoozedLots: 'Still on the list', distracted: 'Pause', idle: 'Gone quiet', boss: 'Credit', session: 'Credit', first: 'Credit', week: 'Weekly check' };
const ACTIONS = ['start', 'reschedule', 'onit', 'breakdown', 'step', 'drop', 'delete', 'keep', 'back', 'never', 'done', 'much', 'right', 'soft', 'dismiss', 'hour'];

/** The card's page. `e`: { trigger, kind, title, line }. */
function cardPage(e, { name = 'Sarge' } = {}) {
  const credit = e.kind === 'credit';
  const pause = e.trigger === 'distracted' ? PAUSE_S : 0;
  const color = credit ? '#5fd38d' : '#ff9f4a';
  const buttons = buttonsFor(e).map(([a, label, primary]) => `<button class="${primary ? 'p' : 'q'}" data-a="${a}">${esc(label)}</button>`).join('');
  const lines = String(e.line || '').split('\n').slice(0, 2).map((l) => `<div>${esc(l)}</div>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><title>Onyx</title><style>
html,body{margin:0;height:100%;background:#0b0b0e;color:#f2f2f5;font-family:"Segoe UI",system-ui,sans-serif;user-select:none;overflow:hidden}
body{box-sizing:border-box;border:1px solid #26262e;border-left:3px solid ${color};border-radius:12px;padding:14px 16px;display:flex;flex-direction:column}
.h{display:flex;align-items:center;gap:8px;font-size:12px}
.k{letter-spacing:.12em;text-transform:uppercase;color:${color};font-weight:700}
.w{color:#8a8a96}.g{flex:1}
.x{background:none;color:#8a8a96;font-size:17px;line-height:1;padding:3px 7px}.x:hover{color:#f2f2f5}
.m{font-size:14.5px;line-height:1.42;color:#e6e6ec;margin-top:8px;overflow-wrap:anywhere;flex:1;overflow:hidden}
.m div+div{color:#b9b9c2;margin-top:3px}
.b{display:flex;gap:8px;align-items:center;margin-top:10px;min-height:32px}
button{font:inherit;font-size:13px;font-weight:600;padding:7px 12px;border-radius:8px;border:0;cursor:pointer;white-space:nowrap}
button:focus-visible{outline:2px solid ${color};outline-offset:2px}
.p{background:#fff;color:#0b0b10}.q{background:#1c1c24;color:#d8d8de}.q:hover{background:#26262f}
.s{margin-left:auto;background:none;color:#8a8a96;font-weight:500;padding:7px 2px}.s:hover{color:#d8d8de}
.t{flex:1;height:4px;border-radius:4px;background:#1c1c24;overflow:hidden}.t i{display:block;height:100%;width:100%;background:${color};transition:width 1s linear}
[hidden]{display:none!important}
</style></head><body>
<div class="h"><span class="w">${esc(name)}</span><span class="k">${esc(HEAD[e.trigger] || '')}</span><span class="g"></span><button class="x" data-a="dismiss" aria-label="Close" title="Close">×</button></div>
<div class="m" role="status">${lines}</div>
<div class="b" id="p"${pause ? '' : ' hidden'}><span class="w" style="font-size:12.5px">Breathe</span><span class="t"><i id="i"></i></span></div>
<div class="b" id="b"${pause || !buttons ? ' hidden' : ''}>${buttons}${e.kind === 'nudge' ? '<button class="s" data-a="hour" title="The coach stays quiet for an hour">Quiet 1 h</button>' : ''}</div>
<script>
document.addEventListener('click',(e)=>{const a=e.target.closest&&e.target.closest('[data-a]');if(a)document.title='coach:'+a.dataset.a;});
document.addEventListener('keydown',(e)=>{if(e.key==='Escape')document.title='coach:dismiss';});
let left=${pause};
if(left){const i=document.getElementById('i');const t=setInterval(()=>{left--;i.style.width=(left/${PAUSE_S}*100)+'%';
if(left<=0){clearInterval(t);document.getElementById('p').hidden=true;document.getElementById('b').hidden=false;}},1000);}
</script></body></html>`;
}

module.exports = { cardPage, buttonsFor, ACTIONS, PAUSE_S, W, H };
