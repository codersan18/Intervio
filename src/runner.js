// Code execution manager.
// JavaScript runs in a fresh worker per run. Python (Pyodide), TypeScript (compiler) and SQL (sql.js)
// keep one warm worker each, because their runtimes are downloaded once and reused.
window.Runner = (() => {
  const JS_TIMEOUT = 5000;
  const RUN_TIMEOUT = 10000;
  const LOAD_TIMEOUT = 120000;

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

  // Node.js examples and practice use a Node-compatible runtime, fresh per run.
  async function runNode(payload) {
    const w = new Worker('workers/node-worker.js');
    const res = await once(w, payload, RUN_TIMEOUT, () => {});
    w.terminate();
    return res;
  }

  async function runJS(payload) {
    const w = new Worker('workers/js-worker.js');
    const res = await once(w, payload, JS_TIMEOUT, () => {});
    w.terminate();
    return res;
  }

  // A lazily started worker that stays warm between runs.
  function warmWorker(file, loadingText, init = {}) {
    let worker = null, ready = null;
    let pending = Promise.resolve();
    const reset = () => { if (worker) worker.terminate(); worker = null; ready = null; };
    const ensure = (onStatus) => {
      if (ready) return ready;
      worker = new Worker(file);
      onStatus && onStatus(loadingText);
      ready = once(worker, { type: 'init', ...init }, LOAD_TIMEOUT, reset).then((r) => {
        if (!r.ok) { reset(); throw new Error(r.error); }
        return true;
      });
      return ready;
    };
    const send = (payload, onStatus) => {
      // Keep each response paired with its request when examples are run in succession.
      const result = pending.then(async () => {
        try { await ensure(onStatus); } catch (err) { return { ok: false, error: String(err.message || err) }; }
        onStatus && onStatus('Running…');
        return once(worker, payload, RUN_TIMEOUT, reset);
      });
      pending = result.catch(() => {});
      return result;
    };
    return { ensure, send };
  }

  const py = warmWorker('workers/py-worker.js', 'Loading Python runtime (first run downloads ~10 MB)…');
  const pandas = warmWorker('workers/py-worker.js', 'Loading Python and pandas…', { packages: ['pandas'] });
  const ts = warmWorker('workers/ts-worker.js', 'Loading TypeScript compiler (first run downloads ~3 MB)…');
  const tsPractice = warmWorker('workers/ts-worker.js', 'Loading TypeScript compiler and standard library…', { practice: true });
  const sql = warmWorker('workers/sql-worker.js', 'Loading SQL engine…');
  const postgres = warmWorker('workers/postgres-worker.js', 'Loading PostgreSQL…');
  const mongo = warmWorker('workers/mongo-worker.js', 'Loading MongoDB query engine…');

  async function runTS(payload, onStatus) {
    const { code, contract, fnName } = payload;
    const compiler = contract === undefined ? ts : tsPractice;
    const compiled = await compiler.send({ code, contract, fnName }, onStatus);
    if (!compiled.ok) return compiled;
    return runJS({ ...payload, code: compiled.js });
  }

  function checkTypes(code, contract, onStatus) {
    return tsPractice.send({ code, contract }, onStatus);
  }

  /** lang: 'js' | 'ts' | 'py' | 'pandas' | 'sql' | 'node' | 'jsx' | 'ng' (jsx/ng: compile only, for the React/Angular previews). payload: {mode:'run'|'test'|'pandas-test', code, fnName?, tests?} */
  function run(lang, payload, onStatus) {
    if (lang === 'py') return py.send(payload, onStatus);
    if (lang === 'pandas') return pandas.send(payload, onStatus);
    if (lang === 'ts') return runTS(payload, onStatus);
    if (lang === 'jsx') return ts.send({ code: payload.code, jsx: true }, onStatus);
    if (lang === 'ng') return ts.send({ code: payload.code, ng: true }, onStatus);
    if (lang === 'node') return runNode(payload);
    if (lang === 'sql') {
      const request = payload.mode === 'test' ? payload : { code: payload.code, setup: window.SQL_SAMPLE_DB };
      return sql.send(request, onStatus);
    }
    if (lang === 'postgresql') return postgres.send(payload, onStatus);
    if (lang === 'mongodb') return mongo.send(payload, onStatus);
    return runJS(payload);
  }

  return { run, checkTypes, warmPython: () => py.ensure().catch(() => {}) };
})();
