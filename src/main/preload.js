const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Channel Management
  addChannel: (id, url, bounds) => ipcRenderer.invoke('add-channel', { id, url, bounds }),
  removeChannel: (id) => ipcRenderer.invoke('remove-channel', id),
  updateChannelBounds: (id, bounds) => ipcRenderer.invoke('update-channel-bounds', { id, bounds }),
  getChannels: () => ipcRenderer.invoke('get-channels'),

  // Event Listeners
  onChannelsLoaded: (callback) => ipcRenderer.on('channels-loaded', (event, channels) => callback(channels)),
  onWindowResized: (callback) => ipcRenderer.on('window-resized', (event, bounds) => callback(bounds)),

  // Edit Mode
  enterEditMode: () => ipcRenderer.invoke('enter-edit-mode'),
  exitEditMode: () => ipcRenderer.invoke('exit-edit-mode'),
  applyLayout: (layouts, toolbarHeight) => ipcRenderer.invoke('apply-layout', { layouts, toolbarHeight }),
  getLayout: () => ipcRenderer.invoke('get-layout'),

  // View visibility (for dropdowns)
  hideViews: () => ipcRenderer.invoke('hide-views'),
  showViews: () => ipcRenderer.invoke('show-views'),

  // Toolbar
  setToolbarHeight: (height) => ipcRenderer.invoke('set-toolbar-height', height),

  // Refresh
  refreshChannel: (id) => ipcRenderer.invoke('refresh-channel', id),
  refreshAllChannels: () => ipcRenderer.invoke('refresh-all-channels')
});
