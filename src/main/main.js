const { app, BrowserWindow, BrowserView, ipcMain, shell } = require('electron');
const path = require('path');
const Store = require('electron-store');

const DISCORD_PRELOAD_PATH = path.join(__dirname, 'discord-preload.js');

const store = new Store({
  defaults: {
    channels: []
  }
});

let mainWindow = null;
const views = new Map();

const GRID_COLUMNS = 12;
const DEFAULT_TOOLBAR_HEIGHT = 48;
const VIEW_GAP = 3; // Gap between BrowserViews in pixels

let currentToolbarHeight = DEFAULT_TOOLBAR_HEIGHT;

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  const isDev = !app.isPackaged;
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../../dist/index.html'));
  }

  mainWindow.on('resize', () => {
    mainWindow.webContents.send('window-resized', mainWindow.getBounds());
  });

  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (input.control && input.type === 'keyDown') {
      if (input.key === '=' || input.key === '+') {
        zoomAllViews(0.1);
        event.preventDefault();
      } else if (input.key === '-') {
        zoomAllViews(-0.1);
        event.preventDefault();
      } else if (input.key === '0') {
        resetZoomAllViews();
        event.preventDefault();
      }
    }
  });

  loadSavedChannels();
}

function zoomAllViews(delta) {
  views.forEach((view) => {
    const currentZoom = view.webContents.getZoomFactor();
    const newZoom = Math.max(0.25, Math.min(3, currentZoom + delta));
    view.webContents.setZoomFactor(newZoom);
  });
}

function resetZoomAllViews() {
  views.forEach((view) => {
    view.webContents.setZoomFactor(1.0);
  });
}

function loadSavedChannels() {
  const channels = store.get('channels');
  channels.forEach(channel => {
    createChannelView(channel.id, channel.url, channel.bounds);
  });
  mainWindow.webContents.on('did-finish-load', () => {
    mainWindow.webContents.send('channels-loaded', channels);
  });
}

function getPlatform(url) {
  if (url.includes('discord.com')) return 'discord';
  if (url.includes('telegram.org') || url.includes('web.telegram.org') || url.includes('t.me')) return 'telegram';
  if (url.includes('twitter.com') || url.includes('x.com')) return 'twitter';
  return 'other';
}

function getBaseDomain(url) {
  try {
    const hostname = new URL(url).hostname;
    // Handle common platform domains
    if (hostname.includes('discord.com') || hostname.includes('discord.gg')) return 'discord';
    if (hostname.includes('telegram.org') || hostname.includes('t.me')) return 'telegram';
    if (hostname.includes('twitter.com') || hostname.includes('x.com')) return 'twitter';
    return hostname;
  } catch {
    return null;
  }
}

function isExternalUrl(currentUrl, newUrl) {
  const currentDomain = getBaseDomain(currentUrl);
  const newDomain = getBaseDomain(newUrl);

  if (!currentDomain || !newDomain) return true;
  return currentDomain !== newDomain;
}

function createChannelView(id, url, bounds) {
  const platform = getPlatform(url);

  const partitionMap = {
    discord: 'persist:discord',
    telegram: 'persist:telegram',
    twitter: 'persist:twitter',
    other: 'persist:other'
  };

  const preloadPath = platform === 'discord' ? DISCORD_PRELOAD_PATH : undefined;
  const needsNodeAccess = platform === 'discord';

  const view = new BrowserView({
    webPreferences: {
      preload: preloadPath,
      contextIsolation: !needsNodeAccess,
      nodeIntegration: false,
      partition: partitionMap[platform]
    }
  });

  mainWindow.addBrowserView(view);
  view.setBounds({
    x: bounds.x + VIEW_GAP,
    y: bounds.y + VIEW_GAP,
    width: bounds.width - VIEW_GAP * 2,
    height: bounds.height - VIEW_GAP * 2
  });
  view.setAutoResize({ width: false, height: false });
  view.webContents.loadURL(url);

  view.webContents.on('preload-error', (event, preloadPath, error) => {
    console.error(`[CryptoDeck] Preload error for ${platform}:`, error);
  });

  // Open external links in system browser
  view.webContents.setWindowOpenHandler(({ url: targetUrl }) => {
    const currentUrl = view.webContents.getURL();
    if (isExternalUrl(currentUrl, targetUrl)) {
      shell.openExternal(targetUrl);
      return { action: 'deny' };
    }
    // Allow same-domain popups to open in system browser too (cleaner UX)
    shell.openExternal(targetUrl);
    return { action: 'deny' };
  });

  // Intercept navigation to external URLs
  view.webContents.on('will-navigate', (event, targetUrl) => {
    const currentUrl = view.webContents.getURL();
    if (isExternalUrl(currentUrl, targetUrl)) {
      event.preventDefault();
      shell.openExternal(targetUrl);
    }
  });

  views.set(id, view);
  return view;
}

function removeChannelView(id) {
  const view = views.get(id);
  if (!view) return;

  mainWindow.removeBrowserView(view);
  view.webContents.destroy();
  views.delete(id);
}

function updateViewBounds(id, bounds) {
  const view = views.get(id);
  if (view) {
    view.setBounds(bounds);
  }
}

// IPC Handlers

ipcMain.handle('add-channel', (event, { id, url, bounds }) => {
  createChannelView(id, url, bounds);
  const channels = store.get('channels');
  channels.push({ id, url, bounds });
  store.set('channels', channels);
  return { success: true };
});

ipcMain.handle('remove-channel', (event, id) => {
  removeChannelView(id);
  const channels = store.get('channels').filter(c => c.id !== id);
  store.set('channels', channels);
  return { success: true };
});

ipcMain.handle('update-channel-bounds', (event, { id, bounds }) => {
  updateViewBounds(id, bounds);
  const channels = store.get('channels').map(c =>
    c.id === id ? { ...c, bounds } : c
  );
  store.set('channels', channels);
  return { success: true };
});

ipcMain.handle('get-channels', () => {
  return store.get('channels');
});

// Edit Mode

let cachedBounds = new Map();

ipcMain.handle('enter-edit-mode', () => {
  views.forEach((view, id) => {
    cachedBounds.set(id, view.getBounds());
    view.setBounds({ x: -10000, y: -10000, width: 1, height: 1 });
  });
  return { success: true };
});

ipcMain.handle('exit-edit-mode', () => {
  views.forEach((view, id) => {
    const cached = cachedBounds.get(id);
    if (cached && view.getBounds().x < 0) {
      view.setBounds(cached);
    }
  });
  cachedBounds.clear();
  return { success: true };
});

// Hide/Show views for dropdowns
ipcMain.handle('hide-views', () => {
  views.forEach((view, id) => {
    if (!cachedBounds.has(id)) {
      cachedBounds.set(id, view.getBounds());
    }
    view.setBounds({ x: -10000, y: -10000, width: 1, height: 1 });
  });
  return { success: true };
});

ipcMain.handle('show-views', () => {
  views.forEach((view, id) => {
    const cached = cachedBounds.get(id);
    if (cached && view.getBounds().x < 0) {
      view.setBounds(cached);
    }
  });
  cachedBounds.clear();
  return { success: true };
});

ipcMain.handle('apply-layout', (event, { layouts, toolbarHeight }) => {
  if (typeof toolbarHeight === 'number') {
    currentToolbarHeight = toolbarHeight;
  }

  const contentBounds = mainWindow.getContentBounds();
  const containerWidth = contentBounds.width;
  const containerHeight = contentBounds.height - currentToolbarHeight;

  const maxRow = layouts.reduce((max, l) =>
    Math.max(max, l.grid.row + l.grid.rowSpan), 0);
  const rowCount = Math.max(1, maxRow);

  const colWidth = containerWidth / GRID_COLUMNS;
  const rowHeight = containerHeight / rowCount;

  layouts.forEach(layout => {
    const view = views.get(layout.id);
    if (!view) return;

    const x = Math.round(layout.grid.col * colWidth);
    const y = Math.round(currentToolbarHeight + layout.grid.row * rowHeight);
    const width = Math.round(layout.grid.colSpan * colWidth);
    const height = Math.round(layout.grid.rowSpan * rowHeight);

    view.setBounds({
      x: x + VIEW_GAP,
      y: y + VIEW_GAP,
      width: width - VIEW_GAP * 2,
      height: height - VIEW_GAP * 2
    });
  });

  store.set('layouts', layouts);
  store.set('layoutVersion', 2);
  cachedBounds.clear();
  return { success: true };
});

ipcMain.handle('get-layout', () => {
  return {
    layouts: store.get('layouts', []),
    version: store.get('layoutVersion', 1)
  };
});

ipcMain.handle('set-toolbar-height', (event, height) => {
  currentToolbarHeight = height;
  return { success: true };
});

// Refresh channels
ipcMain.handle('refresh-channel', (event, id) => {
  const view = views.get(id);
  if (view) {
    view.webContents.reload();
    return { success: true };
  }
  return { success: false, error: 'Channel not found' };
});

ipcMain.handle('refresh-all-channels', () => {
  views.forEach((view) => {
    view.webContents.reload();
  });
  return { success: true };
});

// App Lifecycle

app.whenReady().then(createMainWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createMainWindow();
  }
});
