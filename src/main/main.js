const { app, BrowserWindow, Menu, Notification, Tray, clipboard, dialog, globalShortcut, ipcMain, nativeImage, net, protocol, screen, session, shell } = require('electron');
const fs = require('fs');
const { spawn } = require('child_process');
const path = require('path');

// Lets a test run use a throwaway settings folder instead of the real one.
if (process.env.ONYX_USER_DATA) app.setPath('userData', process.env.ONYX_USER_DATA);

const store = require('./store');
const accounts = require('./accounts');
const hub = require('./hub');
const mcp = require('./mcp');
const api = require('./api');
const library = require('./library');
const updater = require('./updater');
const sync = require('./sync');
const cloud = require('./cloud');

const { state } = api;

const ICON = path.join(__dirname, '../assets/icon.png');
const SMOKE_SHOT = process.env.ONYX_SMOKE; // test runs: save a screenshot here, then quit

let win = null;
let tray = null;
let quitting = false;

// Pictures and videos on whiteboards are files on this PC, shown through onyx-media:// (serveMedia), never file://,
// so the window's CSP stays as tight as it is. Registered before the app is ready, as Electron asks.
protocol.registerSchemesAsPrivileged([{ scheme: 'onyx-media', privileges: { standard: true, secure: true, stream: true, supportFetchAPI: true } }]);

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  // A link opened while Onyx runs (onyx://task…) reaches this instance as an argument of the second one.
  app.on('second-instance', (_event, argv) => {
    showWindow();
    const link = linkIn(argv);
    if (link) receiveLink(link);
  });
  app.whenReady().then(boot);
}

// ---- onyx:// links: another app hands over a task or a board (see deeplink.js). Only task and board links
// are taken on the PC; pairing links are for the phone.
const linkIn = (argv) => (argv || []).find((a) => /^onyx:\/\/(task|board)/i.test(a));
let pendingLink = null; // what the window is to plan: it asks for it when it is ready
let pendingBoard = null; // a board to make: the window asks for it when it is ready

async function receiveLink(url) {
  if (/^onyx:\/\/board/i.test(url)) {
    pendingBoard = require('./deeplink').parseBoardLink(url) || { error: 'That board link had nothing in it.' };
    showWindow();
    win?.webContents.send('board-link');
    return;
  }
  try {
    pendingLink = await api.handlers['link:task'](url);
  } catch (err) {
    pendingLink = { error: err.message };
  }
  showWindow();
  win?.webContents.send('magic-link');
}

function showWindow() {
  if (!win) return createWindow();
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
}

function createWindow() {
  const saved = store.data.window || {};
  win = new BrowserWindow({
    width: saved.width || 1360, height: saved.height || 860, x: saved.x, y: saved.y,
    minWidth: 920, minHeight: 600,
    show: false,
    backgroundColor: '#000000',
    icon: ICON,
    title: 'Onyx Calendar',
    titleBarStyle: 'hidden',
    titleBarOverlay: { color: '#000000', symbolColor: '#8f8f98', height: 48 },
    webPreferences: {
      preload: path.join(__dirname, '../preload.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: true,
      // The pomodoro timer chimes by itself when a block starts, without a click first.
      autoplayPolicy: 'no-user-gesture-required',
      // The Now / Next bar and the pomodoro timer chime on time while the window is hidden in the tray.
      backgroundThrottling: false,
    },
  });
  if (saved.maximized) win.maximize();
  win.loadFile(path.join(__dirname, '../renderer/index.html'));
  win.once('ready-to-show', () => {
    if (!process.argv.includes('--hidden') && !SMOKE_SHOT) win.show();
  });

  // The window only ever shows the app itself; links open in the real browser.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  if (!app.isPackaged) {
    win.webContents.on('before-input-event', (e, input) => {
      if (input.type === 'keyDown' && input.control && input.shift && input.key.toLowerCase() === 'i') win.webContents.toggleDevTools();
    });
  }

  win.on('close', (e) => {
    store.data.window = { ...win.getNormalBounds(), maximized: win.isMaximized() };
    store.save();
    if (!quitting && store.data.settings.closeToTray) {
      e.preventDefault();
      win.hide();
    }
  });
  // Sticky notes are windows too, so with nothing kept in the tray, closing Onyx's window quits.
  win.on('closed', () => { win = null; if (!quitting && !store.data.settings.closeToTray) { quitting = true; app.quit(); } });

  // With background throttling off (so chimes keep time in the tray), the page cannot tell it
  // is hidden by itself: it is told, so the globe stops drawing while nobody can see it.
  const visibility = () => win?.webContents.send('window-visibility', !win.isVisible() || win.isMinimized());
  for (const name of ['hide', 'minimize', 'show', 'restore']) win.on(name, visibility);
  win.webContents.on('did-finish-load', visibility);

  if (SMOKE_SHOT) {
    win.webContents.once('did-finish-load', () => setTimeout(async () => {
      // Test runs can drive the window first, e.g. open a view, then wait for it to settle.
      if (process.env.ONYX_SMOKE_JS) {
        await win.webContents.executeJavaScript(process.env.ONYX_SMOKE_JS).catch((err) => console.error(err));
        await new Promise((r) => setTimeout(r, 4000));
      }
      fs.writeFileSync(SMOKE_SHOT, (await win.webContents.capturePage()).toPNG());
      quitting = true;
      app.quit();
    }, 3000));
  }
}

// ---------------------------------------------------------------- on-screen popups
// When the Pi phones about something, and when something starts, a small window pops up
// in the corner of the screen, over everything (even with Onyx hidden in the tray). The
// calendar window decides when (app.js, tickPopups); a popup only reports its button.

const ALERT_W = 384, ALERT_H = 156, ALERT_GAP = 10;
const alerts = [];

const FULL_KINDS = ['call', 'push', 'leave']; // the full-screen action card; a start is a small card

function placeAlerts() {
  const area = screen.getPrimaryDisplay().workArea;
  alerts.filter((w) => !w.isDestroyed() && !FULL_KINDS.includes(w.alertData.kind)).forEach((w, i) => {
    w.setBounds({ x: area.x + area.width - ALERT_W - 16, y: area.y + area.height - (ALERT_H + ALERT_GAP) * (i + 1) - 6, width: ALERT_W, height: ALERT_H });
  });
}

function showAlert(a) {
  if (!a || typeof a !== 'object') throw new Error('Nothing to show.');
  const data = {
    key: String(a.key || ''), kind: FULL_KINDS.includes(a.kind) ? a.kind : 'start', id: String(a.id || ''),
    leaveAt: Number.isNaN(Date.parse(a.leaveAt || '')) ? '' : String(a.leaveAt),
    steps: Array.isArray(a.steps) ? a.steps.slice(0, 8).map((s) => String(s).slice(0, 90)).filter(Boolean) : [],
    title: String(a.title || '').slice(0, 200), start: String(a.start || ''), end: String(a.end || ''),
    color: /^#[0-9a-f]{3,8}$/i.test(a.color || '') ? a.color : '', calendar: String(a.calendar || '').slice(0, 80),
    sound: a.sound !== false, hour12: a.hour12 !== false, snoozed: !!a.snoozed,
  };
  const open = alerts.find((w) => !w.isDestroyed() && w.alertData.key === data.key);
  if (open) { open.showInactive(); return true; } // the same one is already up
  // The action card covers the whole screen (dimmed, see-through) at the point of performance.
  const full = FULL_KINDS.includes(data.kind);
  const bounds = full ? screen.getPrimaryDisplay().bounds : { width: ALERT_W, height: ALERT_H };
  const w = new BrowserWindow({
    ...bounds, frame: false, resizable: false, maximizable: false, minimizable: false, fullscreenable: false,
    alwaysOnTop: true, skipTaskbar: !full, show: false, icon: ICON, title: 'Onyx',
    ...(full ? { transparent: true, backgroundColor: '#00000000', hasShadow: false } : { backgroundColor: '#0b0b0e' }),
    webPreferences: {
      preload: path.join(__dirname, '../alert-preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true,
      autoplayPolicy: 'no-user-gesture-required', backgroundThrottling: false,
    },
  });
  w.alertData = data;
  w.setAlwaysOnTop(true, 'screen-saver');
  w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  w.webContents.on('will-navigate', (e) => e.preventDefault());
  w.loadFile(path.join(__dirname, '../renderer/alert.html'), { query: { d: JSON.stringify(data) } });
  // The small card shows without taking the keyboard from what you are typing in; the action
  // card takes it, so Enter (Leaving now) and Esc work straight away.
  w.once('ready-to-show', () => { if (full) { w.show(); w.focus(); } else w.showInactive(); });
  w.on('closed', () => { alerts.splice(alerts.indexOf(w), 1); placeAlerts(); });
  alerts.push(w);
  placeAlerts();
  return true;
}

ipcMain.on('alert:act', (e, action) => {
  const w = BrowserWindow.fromWebContents(e.sender);
  if (!w || !alerts.includes(w)) return;
  const a = w.alertData;
  if (action === 'open') { showWindow(); win?.webContents.send('alert-action', { action: 'open', alert: a }); }
  if (action === 'snooze' || action === 'leaving') win?.webContents.send('alert-action', { action, alert: a });
  w.close();
});

// Sticky notes (stickies.js): a new one from anywhere with this, as well as from the tray and Onyx's window.
const STICKY_KEY = 'CommandOrControl+Alt+N';

function createTray() {
  tray = new Tray(nativeImage.createFromPath(ICON).resize({ width: 16, height: 16 }));
  tray.setToolTip('Onyx Calendar');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Open Onyx Calendar', click: showWindow },
    { label: 'New sticky note', accelerator: STICKY_KEY, click: () => require('./stickies').create() },
    { label: 'Show sticky notes', click: () => require('./stickies').showAll() },
    { type: 'separator' },
    { label: 'Quit', click: () => { quitting = true; app.quit(); } },
  ]));
  tray.on('click', showWindow);
}

// The window is a local file, so the YouTube player in the News panel would get no
// Referer and refuse to play ("Error 153: video player configuration"). Its requests
// are given one naming the app.
function allowYouTubeEmbeds() {
  session.defaultSession.webRequest.onBeforeSendHeaders(
    { urls: ['https://www.youtube-nocookie.com/*', 'https://www.youtube.com/*'] },
    (details, done) => {
      const headers = details.requestHeaders;
      if (!headers.Referer && !headers.referer) headers.Referer = 'https://onyx-calendar.app/';
      done({ requestHeaders: headers });
    },
  );
}

// YouTube itself, to browse as on youtube.com (signed in there once, kept in its own corner: persist:youtube),
// in a window of Onyx's own. Only YouTube and Google's sign-in pages open in it; other links go to the browser.
// It says it is plain Chrome, or Google refuses to sign in inside an app's window.
let youtubeWin = null;
const YOUTUBE_HOSTS = /^https:\/\/([\w-]+\.)*(youtube\.com|youtu\.be|google\.com|googleusercontent\.com|gstatic\.com|youtube-nocookie\.com)(\/|$)/i;
function youtubeUrl(u) {
  const s = String(u || '');
  if (/^https:\/\/(www\.|m\.|music\.)?youtube\.com\//i.test(s) || /^https:\/\/youtu\.be\//i.test(s)) return s;
  return 'https://www.youtube.com/';
}
function openYouTube(url) {
  const to = youtubeUrl(url);
  if (youtubeWin && !youtubeWin.isDestroyed()) {
    if (url) youtubeWin.loadURL(to);
    if (youtubeWin.isMinimized()) youtubeWin.restore();
    youtubeWin.show();
    youtubeWin.focus();
    return true;
  }
  const yt = session.fromPartition('persist:youtube');
  const chrome = `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${process.versions.chrome} Safari/537.36`;
  yt.setUserAgent(chrome);
  const saved = store.data.youtubeWindow || {};
  youtubeWin = new BrowserWindow({
    width: saved.width || 1180, height: saved.height || 800, x: saved.x, y: saved.y, minWidth: 480, minHeight: 360,
    title: 'YouTube · Onyx', icon: ICON, backgroundColor: '#0f0f0f', autoHideMenuBar: true,
    webPreferences: { partition: 'persist:youtube', contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  youtubeWin.setMenu(null);
  youtubeWin.webContents.setUserAgent(chrome);
  youtubeWin.webContents.setWindowOpenHandler(({ url: u }) => {
    if (YOUTUBE_HOSTS.test(u)) youtubeWin.loadURL(u); // a sign-in or a video in a new tab: here instead
    else if (/^https:\/\//i.test(u)) shell.openExternal(u);
    return { action: 'deny' };
  });
  youtubeWin.webContents.on('will-navigate', (e, u) => {
    if (YOUTUBE_HOSTS.test(u)) return;
    e.preventDefault();
    if (/^https:\/\//i.test(u)) shell.openExternal(u);
  });
  const keep = () => {
    if (!youtubeWin || youtubeWin.isDestroyed() || youtubeWin.isMinimized() || youtubeWin.isMaximized()) return;
    store.data.youtubeWindow = youtubeWin.getBounds();
    store.save();
  };
  youtubeWin.on('resized', keep);
  youtubeWin.on('moved', keep);
  youtubeWin.on('closed', () => { youtubeWin = null; });
  youtubeWin.loadURL(to);
  return true;
}

async function boot() {
  store.load();
  Menu.setApplicationMenu(null);
  allowYouTubeEmbeds();
  serveMedia();
  registerIpc();
  api.onSettingsChanged(async (before, now) => {
    if (now.launchAtLogin !== before.launchAtLogin && app.isPackaged) {
      app.setLoginItemSettings({ openAtLogin: now.launchAtLogin, args: ['--hidden'] });
    }
  });
  mcp.setAppApi(api.remote);
  // Onyx opens onyx:// links (a task from Tamkeen, say); an installed copy tells Windows each start.
  if (app.isPackaged) app.setAsDefaultProtocolClient('onyx');
  ipcMain.handle('magic-link:take', () => { const d = pendingLink; pendingLink = null; return d; });
  ipcMain.handle('board-link:take', () => { const d = pendingBoard; pendingBoard = null; return d; });
  ipcMain.handle('youtube:browse', (e, url) => openYouTube(url));
  // Another app (Hermes, through the MCP server) asks for a Hyperfocus session: the setup opens here.
  const focus = require('./focus');
  focus.setRequestHandler(() => { showWindow(); win?.webContents.send('focus-request'); });
  ipcMain.handle('focus-request:take', () => focus.takeRequest());
  createWindow();
  const first = linkIn(process.argv);
  if (first) receiveLink(first);
  if (!SMOKE_SHOT) createTray();
  // Tasks another app sent through magic_add that were placed at once: the window offers the undo.
  require('./magic').onPlaced((d) => win?.webContents.send('magic-placed', d));
  await mcp.start(() => win?.webContents.send('changed'));
  // Drive sync turned itself on (cloud.js auto): the window says so. A phone asking to sync through
  // Drive too (phone-setup.js): the window asks you, and Windows says so while it is in the background.
  cloud.onAuto(() => win?.webContents.send('cloud-auto'));
  require('./phone-setup').onAsk((asks) => {
    win?.webContents.send('phone-asks', asks);
    if (win?.isFocused() || !asks.length || !Notification.isSupported()) return;
    const n = new Notification({ title: 'Your phone asks to sync through Google Drive', body: `${asks[0].name} wants to keep working when this PC is off. Open Onyx to allow it.` });
    n.on('click', showWindow);
    n.show();
  });
  // Another linked desktop changed something: show it. New sign-ins need their calendars read.
  sync.start((touched) => {
    if ([...touched].some((s) => s !== 'desktops')) hub.invalidate();
    if (touched.has('accounts') || touched.has('secrets.tokens')) hub.refreshCalendars().catch(() => {}).then(() => win?.webContents.send('changed'));
    win?.webContents.send('changed');
  });
  hub.refreshCalendars().then(() => win?.webContents.send('changed')).catch(() => {});
  // The saved copy of the coming weeks (hub.js keptEvents), read in the background so it is there when a calendar can't be.
  if (!SMOKE_SHOT) hub.keepFresh();
  // Live Excel sheets: a row added (or changed) shows up as a block without a refresh.
  require('./providers/sheet').start(() => store.data.accounts, (acct) => { hub.invalidate(`${acct.id}/feed`); win?.webContents.send('changed'); });
  updater.start((s) => win?.webContents.send('update', s));
  require('./caller').start(hub); // reminders by push (ntfy) or call (Twilio), when set up
  require('./focus').start(hub); // a Hyperfocus stop left unanswered reaches the phone
  if (!SMOKE_SHOT) {
    require('./stickies').start({ hub, onChanged: () => win?.webContents.send('changed') });
    try { globalShortcut.register(STICKY_KEY, () => require('./stickies').create()); } catch { /* taken by another app: the tray still has it */ }
  }
  // Wake-up and bedtime (dayalarms.js): at those times Onyx comes forward with the review open.
  if (!SMOKE_SHOT) require('./dayalarms').start(store, (a) => { showWindow(); win?.webContents.send('day-alarm', a); });
  // The coach (coach.js): off until turned on in Settings → Coach.
  if (!SMOKE_SHOT) {
    const coach = require('./coach');
    coach.start({
      hub, ...require('./coach-window').electronParts(),
      act: (m) => { showWindow(); win?.webContents.send('coach-action', m); },
      speak: (line) => win?.webContents.send('coach-speak', line),
    });
  }
  if (!SMOKE_SHOT) require('./eyes').start(store); // eye breaks: the 20-20-20 card, and a longer break each hour
  // The blocker: a block list on now closes its apps here and turns its sites away (blocker.js).
  if (!SMOKE_SHOT) {
    require('./blocker').start({
      notify: (title, body) => {
        if (!Notification.isSupported()) return;
        const n = new Notification({ title, body, silent: true });
        n.on('click', showWindow);
        n.show();
      },
      onBlocked: (what) => require('./coach').slipped(what),
    });
  }
}

app.on('will-quit', () => globalShortcut.unregisterAll());
app.on('before-quit', () => { quitting = true; require('./blocker').stop(); store.flush(); });
app.on('window-all-closed', () => { if (quitting || !store.data.settings.closeToTray) app.quit(); });

// ---------------------------------------------------------------- what the window can ask for

/** Reads the client id and secret from a Google credentials file the user picks. */
async function loadGoogleCredentials() {
  const pick = await dialog.showOpenDialog(win, {
    title: 'Choose your Google credentials file',
    filters: [{ name: 'JSON', extensions: ['json'] }],
    properties: ['openFile'],
  });
  if (pick.canceled) return state();
  api.setGoogleClient(fs.readFileSync(pick.filePaths[0], 'utf8'));
  return state();
}

const { afterAccountChange } = api;

// Tamkeen, the Arabic study app: news videos can be opened in its player. It takes a
// tamkeen://watch?v=<id> link as its argument, and hands it to a copy already open.
const TAMKEEN_EXE = path.join(process.env.LOCALAPPDATA || '', 'Programs', 'ArabicPodcastStudio', 'ArabicPodcastStudio.exe');
const tamkeenInstalled = () => process.platform === 'win32' && !!process.env.LOCALAPPDATA && fs.existsSync(TAMKEEN_EXE);

function watchInTamkeen(id, seconds) {
  if (!/^[\w-]{11}$/.test(String(id || ''))) throw new Error('That is not a YouTube video.');
  if (!tamkeenInstalled()) throw new Error('Tamkeen is not installed on this PC.');
  const t = Number(seconds) > 0 ? `&t=${Math.floor(Number(seconds))}` : '';
  return new Promise((resolve, reject) => {
    const child = spawn(TAMKEEN_EXE, [`tamkeen://watch?v=${id}${t}&from=onyx`], { detached: true, stdio: 'ignore', cwd: path.dirname(TAMKEEN_EXE), windowsHide: false });
    child.once('error', (err) => reject(new Error(`Could not start Tamkeen: ${err.message}`)));
    child.once('spawn', () => { child.unref(); resolve(true); });
  });
}

// Tamkeen's player inside Onyx's News panel: Tamkeen serves just its player and clickable captions on
// http://127.0.0.1:<port>/embed while it runs. Its port is in instance.json; it is asked from here (it
// refuses pages with another origin), started hidden when it isn't running, and an older Tamkeen (no
// embed) or one that does not answer gets the tamkeen:// link instead ({ fallback: true }).
const TAMKEEN_INSTANCE = path.join(process.env.APPDATA || '', 'ArabicPodcastStudio', 'instance.json');
async function tamkeenAt() {
  try {
    const { port } = JSON.parse(fs.readFileSync(TAMKEEN_INSTANCE, 'utf8'));
    if (!port) return null;
    const r = await fetch(`http://127.0.0.1:${port}/api/app/info`, { signal: AbortSignal.timeout(1500) });
    if (r.status === 404) return { port, old: true };
    if (!r.ok) return null;
    const info = await r.json().catch(() => ({}));
    return { port, old: !info.embed };
  } catch {
    return null; // no file, or nothing answering yet
  }
}
async function tamkeenEmbed(id, seconds) {
  if (!/^[w-]{11}$/.test(String(id || ''))) throw new Error('That is not a YouTube video.');
  if (!tamkeenInstalled()) return { fallback: true };
  // A Tamkeen without the embed (it never wrote instance.json) is remembered until it is updated: no slow try each time.
  let stamp = 0;
  try { stamp = Math.round(fs.statSync(TAMKEEN_EXE).mtimeMs); } catch { /* checked above */ }
  if (store.data.tamkeenNoEmbed === stamp) return { fallback: true };
  const noEmbed = () => { store.data.tamkeenNoEmbed = stamp; store.save(); return { fallback: true }; };
  let at = await tamkeenAt();
  if (!at) {
    try {
      spawn(TAMKEEN_EXE, ['--background'], { detached: true, stdio: 'ignore', cwd: path.dirname(TAMKEEN_EXE), windowsHide: true }).unref();
    } catch { return { fallback: true }; }
    for (let i = 0; i < 60 && !at; i++) { await new Promise((r) => setTimeout(r, 500)); at = await tamkeenAt(); } // up to 30 s on a first start
  }
  if (!at || at.old) return noEmbed();
  const t = Number(seconds) > 0 ? `&t=${Math.floor(Number(seconds))}` : '';
  return { url: `http://127.0.0.1:${at.port}/embed?v=${id}${t}&from=onyx` };
}

// ------------------------------------------------------------ the bridge screen on the other screens
// One frameless, full-screen window on each screen but Onyx's own, showing where you left off. Its
// I'm back ends the cover everywhere: the page sets its title to 'onyx:back', which is heard here.
let coverWins = [];
const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function coverPage(card = {}) {
  return `<!doctype html><html><head><meta charset="utf-8"><title>Where you left off</title><style>
html,body{margin:0;height:100%;background:#050507;color:#f2f2f5;font-family:"Segoe UI",system-ui,sans-serif;cursor:default;user-select:none}
body{display:flex;align-items:center;justify-content:center}
.c{max-width:min(900px,86vw);text-align:center}
.k{letter-spacing:.18em;text-transform:uppercase;font-size:13px;color:#8b7cff;font-weight:700;margin-bottom:22px}
.t{font-size:20px;color:#b9b9c2;margin-bottom:14px}
.m{font-size:clamp(28px,4.2vw,54px);line-height:1.25;font-weight:600;white-space:pre-wrap;overflow-wrap:anywhere}
.s{margin-top:22px;font-size:15px;color:#8a8a96}
button{margin-top:40px;font:inherit;font-size:16px;font-weight:600;padding:12px 26px;border-radius:12px;border:0;background:#8b7cff;color:#0b0b10;cursor:pointer}
</style></head><body><div class="c"><div class="k">Where you left off</div>${card.title ? `<div class="t">${esc(card.title)}</div>` : ''}
<div class="m">${esc(card.text)}</div>${card.since ? `<div class="s">${esc(card.since)}</div>` : ''}
<button onclick="document.title='onyx:back'">I’m back</button></div></body></html>`;
}
function uncoverOthers() {
  const wins = coverWins;
  coverWins = [];
  for (const w of wins) if (!w.isDestroyed()) w.destroy();
}
function coverOthers(card) {
  uncoverOthers();
  if (!card || !win || win.isDestroyed()) return;
  const mine = screen.getDisplayMatching(win.getBounds()).id;
  for (const d of screen.getAllDisplays()) {
    if (d.id === mine) continue;
    const w = new BrowserWindow({ ...d.bounds, frame: false, show: false, fullscreen: true, skipTaskbar: true, alwaysOnTop: true,
      backgroundColor: '#050507', autoHideMenuBar: true, webPreferences: { sandbox: true, contextIsolation: true, javascript: true } });
    w.setAlwaysOnTop(true, 'screen-saver');
    w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    w.webContents.on('will-navigate', (e) => e.preventDefault());
    w.on('page-title-updated', (e, title) => {
      if (title !== 'onyx:back') return;
      e.preventDefault();
      uncoverOthers();
      if (win && !win.isDestroyed()) { win.setFullScreen(false); win.webContents.send('bridge-back'); }
    });
    w.once('ready-to-show', () => { w.setBounds(d.bounds); w.showInactive(); w.setFullScreen(true); });
    w.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(coverPage(card))}`);
    coverWins.push(w);
  }
}

// The shared commands (api.js), plus the ones only the desktop can do.
const HANDLERS = {
  ...api.handlers,
  'google:load': loadGoogleCredentials,
  // A Google sign-in turns Drive sync on too, unless it was turned off here (cloud.js auto).
  'google:connect': async () => { await accounts.connectGoogle(); showWindow(); cloud.autoOn(); return afterAccountChange(); },
  'microsoft:connect': async (clientId) => {
    store.data.microsoft.clientId = String(clientId || '').trim();
    store.save();
    await accounts.connectMicrosoft();
    showWindow();
    return afterAccountChange();
  },
  'account:remove': (id) => { accounts.remove(id); return afterAccountChange(); },
  // A live Excel sheet on this PC: an .xlsx or .csv file (one in a OneDrive or Google Drive folder stays live as it syncs).
  'sheet:pick': async (opts) => {
    const res = await dialog.showOpenDialog(win, {
      title: 'Choose the Excel sheet to show as blocks',
      filters: [{ name: 'Excel or CSV', extensions: ['xlsx', 'xlsm', 'csv'] }],
      properties: ['openFile'],
    });
    if (res.canceled) return null;
    const { blocks, acct } = await accounts.addSheet({ name: opts?.name, path: res.filePaths[0], tab: opts?.tab });
    return { ...(await afterAccountChange()), blocks, id: acct.id };
  },
  // Sync through Google Drive (cloud.js): turned on, the code typed in, and the code shown, on the PC only.
  'cloud:on': async (account) => { await cloud.enable(account); return sync.info(); },
  'cloud:allow': async () => { const acct = await accounts.connectGoogle(); showWindow(); await cloud.enable(acct.label); return sync.info(); },
  'cloud:code': async (code) => { await cloud.enterCode(code); return sync.info(); },
  'cloud:show-code': () => cloud.code(),
  'cloud:off': async () => { await cloud.disable(); return sync.info(); },
  // A paired phone asking to sync through Drive too (phone-setup.js): answered here only, never by the phone.
  'phone:asks': () => require('./phone-setup').pending(),
  'phone:answer': (id, yes) => require('./phone-setup').answer(id, !!yes),
  'update:check': () => updater.check(),
  'update:install': () => updater.install(),
  'update:state': () => updater.current(),
  // Web links only (links written in notes may be http): never files or other apps' schemes.
  open: (url) => { if (/^https?:\/\/[^\s]+$/i.test(String(url))) shell.openExternal(url); },
  copy: (text) => clipboard.writeText(String(text)),
  // Files and folders on this PC, pinned to the globe. These stay off the phone's list
  // (api.remote): only someone at the PC can pick, add or open them.
  'files:pick': async (folders, tags) => {
    const res = await dialog.showOpenDialog(win, {
      title: folders ? 'Add folders to the globe' : 'Add files to the globe',
      properties: folders ? ['openDirectory', 'multiSelections'] : ['openFile', 'multiSelections'],
    });
    return res.canceled ? [] : library.addLocalPins(res.filePaths, tags);
  },
  'files:add': (paths, tags) => library.addLocalPins(paths, tags),
  // A picture or a video for a whiteboard card: its path (the card shows it through onyx-media://).
  'board:pickMedia': async (kind) => {
    const { IMAGE_EXT, VIDEO_EXT } = require('./boards');
    const exts = [...(kind === 'video' ? VIDEO_EXT : kind === 'image' ? IMAGE_EXT : [...IMAGE_EXT, ...VIDEO_EXT])];
    const res = await dialog.showOpenDialog(win, {
      title: kind === 'video' ? 'Put a video on the board' : kind === 'image' ? 'Put a picture on the board' : 'Put a picture or a video on the board',
      properties: ['openFile', 'multiSelections'],
      filters: [{ name: kind === 'video' ? 'Videos' : kind === 'image' ? 'Pictures' : 'Pictures and videos', extensions: exts }],
    });
    // Picked here by hand: the phone may be sent them (board-media.js).
    return res.canceled ? [] : require('./board-media').allow(res.filePaths);
  },
  // Files dropped on a board on this PC: picked by hand as well.
  'board:allowMedia': (paths) => require('./board-media').allow(paths),
  'files:open': (id, reveal) => library.openLocal(id, !!reveal),
  // The on-screen popup (only the PC has windows to pop up; the phone shows it in the app).
  'alert:show': (a) => showAlert(a),
  // The popups up now (for the app's Turn off bar), and closing every one of them at once.
  'alert:open': () => alerts.filter((w) => !w.isDestroyed()).map((w) => ({ key: w.alertData.key, kind: w.alertData.kind, id: w.alertData.id, title: w.alertData.title, start: w.alertData.start })),
  'alert:closeAll': () => { let n = 0; for (const w of [...alerts]) if (!w.isDestroyed()) { w.close(); n++; } return n; },
  // Tamkeen on this PC (not offered to the phone, which opens its own Tamkeen).
  'tamkeen:info': () => ({ installed: tamkeenInstalled() }),
  // The bridge screen (1.137.0): Onyx shown and full screen while it is up, back to a window after.
  // Since 1.138.0 every other screen is covered too, by a plain window with the same message (coverOthers).
  'eyes:test': (kind) => require('./eyes').test(kind),
  // The coach on this PC (coach.js): how it is set and doing, quiet or a rough day, and a sample card.
  'coach:status': () => require('./coach').status(),
  'coach:set': (o) => require('./coach').set(o),
  'coach:test': () => require('./coach').test(),
  'stickies:new': () => require('./stickies').create(),
  'stickies:show': () => require('./stickies').showAll(),
  'window:cover': (on, card) => {
    if (!win || win.isDestroyed()) return false;
    if (on) { if (win.isMinimized()) win.restore(); win.show(); win.setFullScreen(true); win.focus(); coverOthers(card); } else { win.setFullScreen(false); uncoverOthers(); }
    return !!on;
  },
  // The blocker on this PC (blocker.js): how it is doing, Websites on this PC on or off, and the programs to pick from.
  'blocker:pc': () => require('./blocker').status(),
  'blocker:pcSet': (o) => require('./blocker').set(o),
  'blocker:apps': () => require('./blocker').apps(),
  'tamkeen:watch': (id, seconds) => watchInTamkeen(id, seconds),
  'tamkeen:embed': (id, seconds) => tamkeenEmbed(id, seconds),
};

/**
 * onyx-media://file/<the file's path, URL-encoded>: a picture or a video on this PC, for a whiteboard card. Only
 * files with a picture's or a video's ending are served, so the window can't read anything else through it.
 */
function serveMedia() {
  const { mediaPath } = require('./boards');
  protocol.handle('onyx-media', (req) => {
    let file = '';
    try { file = decodeURIComponent(new URL(req.url).pathname.replace(/^\/+/, '')); } catch { /* not a path */ }
    const ok = mediaPath(file, 'image') || mediaPath(file, 'video');
    let st = null;
    try { st = ok && fs.statSync(ok); } catch { /* gone */ }
    if (!st?.isFile()) return new Response('Not found', { status: 404 });
    // Answered here, not with net.fetch of the file: that answers a Range with 200 and no Content-Range,
    // so a video couldn't seek (media-range.js).
    const mime = require('./board-media').MIME[require('./boards').ext(ok)];
    const p = require('./media-range').plan(st.size, req.headers.get('range'), mime);
    const body = p.status !== 416 && p.end >= p.start
      ? require('stream').Readable.toWeb(fs.createReadStream(ok, { start: p.start, end: p.end }))
      : null;
    return new Response(body, { status: p.status, headers: p.headers });
  });
}

function registerIpc() {
  for (const [name, fn] of Object.entries(HANDLERS)) {
    // Errors cross to the window as plain messages, so they can be shown as they are.
    ipcMain.handle(name, async (_event, ...args) => {
      try {
        return { ok: true, value: await fn(...args) };
      } catch (err) {
        require('./bugs').noteError(err, name);
        return { ok: false, error: err.message || String(err) };
      }
    });
  }
}
