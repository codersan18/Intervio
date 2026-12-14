// Code execution manager: JavaScript runs in a fresh worker per run; Python keeps one warm Pyodide worker.
window.Runner = (() => {
  const JS_TIMEOUT = 5000;
  const PY_TIMEOUT = 10000;
  const PY_LOAD_TIMEOUT = 120000;
  let pyWorker = null;
  let pyReady = null;

  function once(worker, message, timeoutMs, onTimeout) {
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        onTimeout();
        resolve({ ok: false, error: `Time limit exceeded (${timeoutMs / 1000}s). Check for an infinite loop.`, timeout: true });
      }, timeoutMs);
      worker.onmessage = (e) => { clearTimeout(timer); resolve(e.data); };
      worker.onerror = (e) => { clearTimeout(timer); e.preventDefault(); resolve({ ok: false, error: e.message || 'Worker error' }); };
      worker.postMessage(message);
    });
  }

  async function runJS(payload) {
    const w = new Worker('workers/js-worker.js');
    const res = await once(w, payload, JS_TIMEOUT, () => {});
    w.terminate();
    return res;
  }

  function resetPy() {
    if (pyWorker) pyWorker.terminate();
    pyWorker = null; pyReady = null;
  }

  function ensurePy(onStatus) {
    if (pyReady) return pyReady;
    pyWorker = new Worker('workers/py-worker.js');
    onStatus && onStatus('Loading Python runtime (first run downloads ~10 MB)…');
    pyReady = once(pyWorker, { type: 'init' }, PY_LOAD_TIMEOUT, resetPy).then((r) => {
      if (!r.ok) { resetPy(); throw new Error(r.error); }
      return true;
    });
    return pyReady;
  }

  async function runPy(payload, onStatus) {
    try { await ensurePy(onStatus); } catch (err) { return { ok: false, error: String(err.message || err) }; }
    onStatus && onStatus('Running…');
    return once(pyWorker, payload, PY_TIMEOUT, resetPy);
  }

  /** lang: 'js' | 'py'. payload: {mode:'run'|'test', code, fnName?, tests?} */
  function run(lang, payload, onStatus) {
    return lang === 'py' ? runPy(payload, onStatus) : runJS(payload);
  }

  return { run, warmPython: () => ensurePy().catch(() => {}) };
})();
