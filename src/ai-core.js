// Shared AI provider + settings logic. Used by the website (window.AICore) and the desktop app (require).
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AICore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const DEFAULT_SETTINGS = {
    provider: 'offline', // offline | ollama | gemini | openai
    speakQuestions: false,
    ollama: { baseUrl: 'http://localhost:11434', model: 'llama3.2' },
    gemini: { model: 'gemini-2.5-flash', apiKey: '' },
    openai: { baseUrl: 'https://api.groq.com/openai/v1', model: 'llama-3.3-70b-versatile', apiKey: '' },
  };

  const clone = (o) => JSON.parse(JSON.stringify(o));

  /** Fill in defaults for anything missing from stored settings. */
  function normalize(stored) {
    stored = stored || {};
    return {
      ...clone(DEFAULT_SETTINGS),
      ...stored,
      ollama: { ...DEFAULT_SETTINGS.ollama, ...(stored.ollama || {}) },
      gemini: { ...DEFAULT_SETTINGS.gemini, ...(stored.gemini || {}) },
      openai: { ...DEFAULT_SETTINGS.openai, ...(stored.openai || {}) },
    };
  }

  /** Apply changes from the Settings form. An empty key field keeps the saved key; clearKey removes it. */
  function merge(current, incoming) {
    incoming = incoming || {};
    const next = {
      ...current,
      provider: incoming.provider ?? current.provider,
      speakQuestions: incoming.speakQuestions === undefined ? current.speakQuestions : !!incoming.speakQuestions,
      ollama: { ...current.ollama, ...(incoming.ollama || {}) },
      gemini: { ...current.gemini, ...(incoming.gemini || {}) },
      openai: { ...current.openai, ...(incoming.openai || {}) },
    };
    for (const p of ['gemini', 'openai']) {
      const inc = incoming[p] || {};
      next[p].apiKey = inc.clearKey ? '' : (inc.apiKey ? String(inc.apiKey).trim() : current[p].apiKey);
      delete next[p].clearKey; delete next[p].hasKey;
    }
    return next;
  }

  /** What the UI sees: whether a key is set, never the key itself. */
  function publicView(s) {
    const p = clone(s);
    p.gemini.hasKey = !!s.gemini.apiKey; p.gemini.apiKey = '';
    p.openai.hasKey = !!s.openai.apiKey; p.openai.apiKey = '';
    return p;
  }

  async function postJson(url, body, headers) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(headers || {}) },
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

  async function chat(messages, s) {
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
        throw new Error('The built-in offline interviewer does not use an AI provider.');
    }
  }

  async function ollamaModels(baseUrl) {
    const res = await fetch(`${String(baseUrl || DEFAULT_SETTINGS.ollama.baseUrl).replace(/\/+$/, '')}/api/tags`,
      { signal: AbortSignal.timeout(5000) });
    const data = await res.json();
    return (data.models || []).map(m => m.name);
  }

  function friendlyError(err, isWeb) {
    const msg = String(err && err.message || err);
    if (/ECONNREFUSED|fetch failed|Failed to fetch|NetworkError|Load failed/i.test(msg)) {
      return isWeb
        ? 'Could not reach the AI server. If you use Ollama, make sure it is running and allows this website (see the Ollama setup steps in Settings).'
        : `Could not reach the AI server (${msg}). If you use Ollama, make sure it is installed and running.`;
    }
    if (/TimeoutError|aborted|timed out/i.test(msg)) return 'The AI provider took too long to answer. Try again or pick a smaller model.';
    return msg;
  }

  return { DEFAULT_SETTINGS, normalize, merge, publicView, chat, ollamaModels, friendlyError };
});
