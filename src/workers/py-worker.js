// Runs Python with Pyodide (CPython compiled to WebAssembly). Downloaded once on first use, then cached.
const PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
let pyodidePromise = null;

function load(packages) {
  if (!pyodidePromise) {
    pyodidePromise = (async () => {
      importScripts(PYODIDE_URL + 'pyodide.js');
      const py = await self.loadPyodide({ indexURL: PYODIDE_URL, packages });
      if (packages.includes('pandas')) {
        py.runPython(`
import warnings
with warnings.catch_warnings():
    warnings.filterwarnings(
        "ignore", message=r"\\s*Pyarrow will become a required dependency of pandas",
        category=DeprecationWarning,
    )
    import pandas
`);
        importScripts('pandas-check.js');
        py.runPython(PANDAS_CHECK);
      }
      return py;
    })();
    pyodidePromise.catch(() => { pyodidePromise = null; });
  }
  return pyodidePromise;
}

function shortError(err) {
  const msg = String(err && err.message || err);
  const lines = msg.trim().split('\n');
  // Drop Pyodide's internal frames; keep the user's frames and the final error line.
  const idx = lines.findIndex(l => l.includes('File "<exec>"'));
  return (idx >= 0 ? ['Traceback (most recent call last):', ...lines.slice(idx)] : lines.slice(-3)).join('\n');
}

self.onmessage = async (e) => {
  const { type, mode, code, fnName, tests, packages = [] } = e.data;
  let py;
  try {
    py = await load(packages);
  } catch (err) {
    self.postMessage({ ok: false, error: 'Could not load the Python runtime. An internet connection is needed the first time you run Python.\n' + err });
    return;
  }
  if (type === 'init') { self.postMessage({ ok: true, ready: true }); return; }

  const out = [];
  py.setStdout({ batched: (s) => out.push(s) });
  py.setStderr({ batched: (s) => out.push(s) });
  const ns = py.globals.get('dict')();
  ns.set('__name__', '__main__');
  const checkFrame = mode === 'pandas-test' ? py.globals.get('check_pandas') : null;
  try {
    await py.runPythonAsync(code, { globals: ns });
    if (mode === 'run') {
      self.postMessage({ ok: true, output: out.join('\n') });
      return;
    }
    const results = [];
    for (const t of tests) {
      const argsJson = JSON.stringify(t.args);
      const details = { expected: t.expected, args: t.args, label: t.label };
      try {
        let r;
        if (checkFrame) {
          r = checkFrame(ns, fnName, argsJson);
        } else {
          ns.set('__args_json', argsJson);
          r = py.runPython(`import json as __j\n__j.dumps(${fnName}(*__j.loads(__args_json)))`, { globals: ns });
        }
        const got = JSON.parse(r);
        results.push({ ...details, pass: JSON.stringify(got) === JSON.stringify(t.expected), got });
      } catch (err) {
        results.push({ ...details, pass: false, error: shortError(err) });
      }
    }
    self.postMessage({ ok: true, output: out.join('\n'), results });
  } catch (err) {
    self.postMessage({ ok: false, output: out.join('\n'), error: shortError(err) });
  } finally {
    checkFrame?.destroy();
    ns.destroy();
  }
};
