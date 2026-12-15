// The `window.intervio` API used by the app: settings in localStorage, AI calls via AICore.
(() => {
  const KEY = 'intervio:settings:v1';
  const core = window.AICore;
  const VERSION = '1.12.0';

  const load = () => {
    try { return core.normalize(JSON.parse(localStorage.getItem(KEY) || '{}')); }
    catch (_) { return core.normalize({}); }
  };
  const save = (s) => localStorage.setItem(KEY, JSON.stringify(s));

  window.intervio = {
    getSettings: async () => core.publicView(load()),
    saveSettings: async (incoming) => {
      const next = core.merge(load(), incoming);
      save(next);
      return core.publicView(next);
    },
    chat: async (messages) => {
      try { return { ok: true, text: await core.chat(messages, load()) }; }
      catch (err) { return { ok: false, error: core.friendlyError(err, true) }; }
    },
    testAI: async (incoming) => {
      try {
        const text = await core.chat([
          { role: 'system', content: 'You are a connection test. Reply with a short greeting.' },
          { role: 'user', content: 'Say hello in five words or fewer.' },
        ], core.merge(load(), incoming));
        return { ok: true, text };
      } catch (err) { return { ok: false, error: core.friendlyError(err, true) }; }
    },
    ollamaModels: async (baseUrl) => {
      try { return { ok: true, models: await core.ollamaModels(baseUrl) }; }
      catch (err) { return { ok: false, error: core.friendlyError(err, true) }; }
    },
    version: async () => VERSION,
    openExternal: async (url) => { if (/^https:\/\//.test(url)) window.open(url, '_blank', 'noopener'); },
  };
})();
