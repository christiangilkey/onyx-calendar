// The phone says plainly, on the calendar, when it still needs the PC (1.157.0): a bar that stays until it
// works without the PC, says what is left to do, and comes back if syncing through Google Drive stops.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

test('the phone shows a bar on the calendar until it works without the PC', () => {
  const html = read('src/renderer/index.html'), app = read('src/renderer/app.js'), css = read('src/renderer/styles.css');
  assert.match(html, /<div id="nopc-bar" hidden><\/div>/);
  assert.match(css, /#nopc-bar\[hidden\] \{ display: none; \}/);
  assert.match(app, /async function showNoPc\(\) \{/);
  assert.match(app, /if \(!bar \|\| !onyx\.isPhone \|\| onyx\.isWeb \|\| !onyx\.standalone \|\| !onyx\.paired\?\.\(\)\) return;/, 'only on a paired phone (the web has its own)');
  for (const state of ['waiting', 'declined', "'pc-off'", "'old-pc'", "''"]) assert.ok(app.includes(`
    ${state}: ['`), `says what to do when ${state}`);
  assert.match(app, /action === 'Ask again'\n\s+\? \(\) => \{ onyx\.standalone\.askAgain\(\);/, 'a no from the PC can be asked again from the bar');
  assert.match(app, /info\.state === 'ok' \|\| info\.state === 'working'\) && !info\.error && !info\.expired\) \{ bar\.hidden = true;/, 'gone once it syncs through Drive, back if that stops');
  assert.match(app, /showNoPc\(\); \/\/ set up to work without the PC, or how far it got/, 'follows the setup as it goes');
  assert.match(app, /setInterval\(showNoPc, 20000\)/);
});
