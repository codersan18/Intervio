// Intervio — main process
// Owns the window, settings storage (API keys encrypted with the OS keychain via safeStorage)
// and all network calls to AI providers, so the renderer never needs network access or CORS.
const { app, BrowserWindow, ipcMain, safeStorage, shell, Menu } = require('electron');
const path = require('path');
const fs = require('fs');

const DEFAULT_SETTINGS = {
  provider: 'offline', // offline | ollama | gemini | openai
  speakQuestions: false,
  ollama: { baseUrl: 'http://localhost:11434', model: 'llama3.2' },
  gemini: { model: 'gemini-2.5-flash', apiKey: '' },
  openai: { baseUrl: 'https://api.groq.com/openai/v1', model: 'llama-3.3-70b-versatile', apiKey: '' },
};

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
  const s = {
    ...DEFAULT_SETTINGS,
    ...stored,
    ollama: { ...DEFAULT_SETTINGS.ollama, ...(stored.ollama || {}) },
    gemini: { ...DEFAULT_SETTINGS.gemini, ...(stored.gemini || {}) },
    openai: { ...DEFAULT_SETTINGS.openai, ...(stored.openai || {}) },
  };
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

// The renderer only ever sees whether a key is set, never the key itself.
function publicSettings(s) {
  const p = JSON.parse(JSON.stringify(s));
  p.gemini.hasKey = !!s.gemini.apiKey; p.gemini.apiKey = '';
  p.openai.hasKey = !!s.openai.apiKey; p.openai.apiKey = '';
  return p;
}

async function mergeIncoming(incoming) {
  const current = await loadSettings();
  const next = {
    ...current,
    provider: incoming.provider ?? current.provider,
    speakQuestions: !!incoming.speakQuestions,
    ollama: { ...current.ollama, ...(incoming.ollama || {}) },
    gemini: { ...current.gemini, ...(incoming.gemini || {}) },
    openai: { ...current.openai, ...(incoming.openai || {}) },
  };
  // An empty key field means "keep the saved key"; clearKey removes it.
  for (const p of ['gemini', 'openai']) {
    const inc = (incoming[p] || {});
    next[p].apiKey = inc.clearKey ? '' : (inc.apiKey ? String(inc.apiKey).trim() : current[p].apiKey);
    delete next[p].clearKey; delete next[p].hasKey;
  }
  return next;
}

async function postJson(url, body, headers = {}) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(120000),
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch (_) { data = null; }
  if (!res.ok) {
    const msg = (data && (data.error?.message || data.error || data.message)) || text.slice(0, 300);
    throw new Error(`HTTP ${res.status}: ${typeof msg === 'string' ? msg : JSON.stringify(msg)}`);
  }
  return data;
}

async function chat(messages, settings) {
  const s = settings || await loadSettings();
  switch (s.provider) {
    case 'ollama': {
      const base = s.ollama.baseUrl.replace(/\/+$/, '');
      const data = await postJson(`${base}/api/chat`, { model: s.ollama.model, messages, stream: false });
      return data?.message?.content ?? '';
    }
    case 'gemini': {
      if (!s.gemini.apiKey) throw new Error('Add your free Google AI Studio API key in Settings.');
      const system = messages.filter(m => m.role === 'system').map(m => m.content).join('\n\n');
      const contents = messages.filter(m => m.role !== 'system').map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));
      const body = { contents };
      if (system) body.systemInstruction = { parts: [{ text: system }] };
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(s.gemini.model)}:generateContent`;
      const data = await postJson(url, body, { 'x-goog-api-key': s.gemini.apiKey });
      const parts = data?.candidates?.[0]?.content?.parts || [];
      const text = parts.map(p => p.text || '').join('');
      if (!text) throw new Error('Gemini returned an empty response (it may have been blocked or rate-limited).');
      return text;
    }
    case 'openai': {
      if (!s.openai.apiKey) throw new Error('Add an API key for your OpenAI-compatible provider in Settings.');
      const base = s.openai.baseUrl.replace(/\/+$/, '');
      const data = await postJson(`${base}/chat/completions`, { model: s.openai.model, messages, temperature: 0.7 },
        { Authorization: `Bearer ${s.openai.apiKey}` });
      return data?.choices?.[0]?.message?.content ?? '';
    }
    default:
      throw new Error('The built-in offline interviewer runs inside the app and does not use this channel.');
  }
}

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

ipcMain.handle('settings:get', async () => publicSettings(await loadSettings()));
ipcMain.handle('settings:save', async (_e, incoming) => {
  const next = await mergeIncoming(incoming || {});
  await saveSettings(next);
  return publicSettings(next);
});
ipcMain.handle('ai:chat', async (_e, messages) => {
  try { return { ok: true, text: await chat(messages) }; }
  catch (err) { return { ok: false, error: friendlyError(err) }; }
});
ipcMain.handle('ai:test', async (_e, incoming) => {
  try {
    const s = await mergeIncoming(incoming || {});
    const text = await chat([
      { role: 'system', content: 'You are a connection test. Reply with a short greeting.' },
      { role: 'user', content: 'Say hello in five words or fewer.' },
    ], s);
    return { ok: true, text };
  } catch (err) { return { ok: false, error: friendlyError(err) }; }
});
ipcMain.handle('ollama:models', async (_e, baseUrl) => {
  try {
    const res = await fetch(`${String(baseUrl || DEFAULT_SETTINGS.ollama.baseUrl).replace(/\/+$/, '')}/api/tags`,
      { signal: AbortSignal.timeout(5000) });
    const data = await res.json();
    return { ok: true, models: (data.models || []).map(m => m.name) };
  } catch (err) { return { ok: false, error: friendlyError(err) }; }
});
ipcMain.handle('app:version', () => require('./package.json').version);
ipcMain.handle('app:open', (_e, url) => { if (/^https:\/\//.test(url)) shell.openExternal(url); });

function friendlyError(err) {
  const msg = String(err && err.message || err);
  if (/ECONNREFUSED|fetch failed/i.test(msg)) return `Could not reach the AI server (${msg}). If you use Ollama, make sure it is installed and running.`;
  if (/TimeoutError|aborted/i.test(msg)) return 'The AI provider took too long to answer. Try again or pick a smaller model.';
  return msg;
}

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
