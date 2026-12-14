// Intervio — main process
// Owns the window, settings storage (API keys encrypted with the OS keychain via safeStorage)
// and AI calls (shared logic in src/ai-core.js, which the website also uses).
const { app, BrowserWindow, ipcMain, safeStorage, shell, Menu } = require('electron');
const path = require('path');
const fs = require('fs');

const core = require('./src/ai-core.js');

const settingsFile = () => path.join(app.getPath('userData'), 'settings.json');

async function encrypt(value) {
  if (!value) return '';
  if (await safeStorage.isAsyncEncryptionAvailable()) return 'enc:' + (await safeStorage.encryptStringAsync(value)).toString('base64');
  return 'raw:' + Buffer.from(value, 'utf8').toString('base64');
}

async function decrypt(value) {
  if (!value) return '';
  try {
    if (value.startsWith('enc:')) return (await safeStorage.decryptStringAsync(Buffer.from(value.slice(4), 'base64'))).result;
    if (value.startsWith('raw:')) return Buffer.from(value.slice(4), 'base64').toString('utf8');
  } catch (_) { /* key unreadable on this machine */ }
  return '';
}

async function loadSettings() {
  let stored = {};
  try { stored = JSON.parse(fs.readFileSync(settingsFile(), 'utf8')); } catch (_) { /* first run */ }
  const s = core.normalize(stored);
  s.gemini.apiKey = await decrypt(s.gemini.apiKey);
  s.openai.apiKey = await decrypt(s.openai.apiKey);
  return s;
}

async function saveSettings(s) {
  const out = JSON.parse(JSON.stringify(s));
  out.gemini.apiKey = await encrypt(s.gemini.apiKey);
  out.openai.apiKey = await encrypt(s.openai.apiKey);
  fs.mkdirSync(path.dirname(settingsFile()), { recursive: true });
  fs.writeFileSync(settingsFile(), JSON.stringify(out, null, 2));
}

const mergeIncoming = async (incoming) => core.merge(await loadSettings(), incoming || {});
const friendlyError = (err) => core.friendlyError(err, false);

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 980,
    minHeight: 640,
    backgroundColor: '#0f1117',
    title: 'Intervio',
    icon: path.join(__dirname, 'build', 'icon.png'),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  // Links open in the user's browser, never inside the app.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('file://')) { e.preventDefault(); if (/^https:\/\//.test(url)) shell.openExternal(url); }
  });

  win.loadFile(path.join(__dirname, 'src', 'index.html'));
}

ipcMain.handle('settings:get', async () => core.publicView(await loadSettings()));
ipcMain.handle('settings:save', async (_e, incoming) => {
  const next = await mergeIncoming(incoming || {});
  await saveSettings(next);
  return core.publicView(next);
});
ipcMain.handle('ai:chat', async (_e, messages) => {
  try { return { ok: true, text: await core.chat(messages, await loadSettings()) }; }
  catch (err) { return { ok: false, error: friendlyError(err) }; }
});
ipcMain.handle('ai:test', async (_e, incoming) => {
  try {
    const s = await mergeIncoming(incoming || {});
    const text = await core.chat([
      { role: 'system', content: 'You are a connection test. Reply with a short greeting.' },
      { role: 'user', content: 'Say hello in five words or fewer.' },
    ], s);
    return { ok: true, text };
  } catch (err) { return { ok: false, error: friendlyError(err) }; }
});
ipcMain.handle('ollama:models', async (_e, baseUrl) => {
  try { return { ok: true, models: await core.ollamaModels(baseUrl) }; }
  catch (err) { return { ok: false, error: friendlyError(err) }; }
});
ipcMain.handle('app:version', () => require('./package.json').version);
ipcMain.handle('app:open', (_e, url) => { if (/^https:\/\//.test(url)) shell.openExternal(url); });

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const [win] = BrowserWindow.getAllWindows();
    if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
  });
  app.whenReady().then(() => {
    if (process.platform !== 'darwin') Menu.setApplicationMenu(null);
    createWindow();
    app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
  });
  app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
}
