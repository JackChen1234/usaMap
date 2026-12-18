const { app, BrowserWindow, shell, session } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 960,
    minHeight: 640,
    title: '全球全景探索地图 · World Explorer',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // Open external links (websites, etc.) in default macOS browser
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  const devUrl = process.env.VITE_DEV_SERVER_URL;
  if (devUrl) {
    win.loadURL(devUrl);
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((_webContents, permission, callback) => {
    callback(permission === 'geolocation');
  });

  // Normalize User-Agent for ESPN API requests to avoid Electron UA being blocked by CDN
  session.defaultSession.webRequest.onBeforeSendHeaders(
    { urls: ['https://*.espn.com/*'] },
    (details, callback) => {
      const ua = (details.requestHeaders['User-Agent'] || '')
        .replace(/\s+world-explorer\/[^\s]+/gi, '')
        .replace(/\s+Electron\/[^\s]+/gi, '');
      callback({
        requestHeaders: {
          ...details.requestHeaders,
          ...(ua ? { 'User-Agent': ua } : {}),
          Referer: 'https://www.espn.com/',
        },
      });
    }
  );

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
