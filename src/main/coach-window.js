// The coach's card as a window, and how long the PC has been idle: the Electron side of coach.js (main.js joins them).
'use strict';

const C = require('./coach-card');

/** The card's window and the idle clock, for main.js. */
function electronParts() {
  const { BrowserWindow, powerMonitor, screen } = require('electron');
  let win = null, locked = false;
  powerMonitor.on('lock-screen', () => { locked = true; });
  powerMonitor.on('unlock-screen', () => { locked = false; });
  const close = () => { const w = win; win = null; if (w && !w.isDestroyed()) w.destroy(); };
  return {
    idle: () => { try { return { seconds: powerMonitor.getSystemIdleTime(), locked }; } catch { return { seconds: 0, locked }; } },
    card: (e, name, onAnswer) => {
      close();
      if (!e) return;
      const area = screen.getDisplayNearestPoint(screen.getCursorScreenPoint()).workArea;
      const w = new BrowserWindow({
        x: area.x + area.width - C.W - 16, y: area.y + 16 + 150 + 10, width: C.W, height: C.H, // under the eye break's
        frame: false, resizable: false, maximizable: false, minimizable: false, fullscreenable: false, skipTaskbar: true,
        alwaysOnTop: true, show: false, backgroundColor: '#0b0b0e', title: 'Onyx',
        webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false, backgroundThrottling: false },
      });
      win = w;
      w.setAlwaysOnTop(true, 'screen-saver');
      w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
      w.webContents.on('will-navigate', (ev) => ev.preventDefault());
      w.on('page-title-updated', (ev, title) => {
        const m = /^coach:(\w+)$/.exec(title);
        if (!m) return;
        ev.preventDefault();
        if (win === w) onAnswer(m[1]);
      });
      w.on('closed', () => { if (win === w) { win = null; onAnswer('dismiss'); } });
      w.once('ready-to-show', () => { if (!w.isDestroyed()) w.showInactive(); }); // without taking the keyboard
      w.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(C.cardPage(e, { name }))}`);
    },
  };
}

module.exports = { electronParts };
