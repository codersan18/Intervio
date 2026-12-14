const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('intervio', {
  platform: 'desktop',
  getSettings: () => ipcRenderer.invoke('settings:get'),
  saveSettings: (s) => ipcRenderer.invoke('settings:save', s),
  chat: (messages) => ipcRenderer.invoke('ai:chat', messages),
  testAI: (s) => ipcRenderer.invoke('ai:test', s),
  ollamaModels: (baseUrl) => ipcRenderer.invoke('ollama:models', baseUrl),
  version: () => ipcRenderer.invoke('app:version'),
  openExternal: (url) => ipcRenderer.invoke('app:open', url),
});
