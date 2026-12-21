// Live preview for React documentation examples.
// The example (JSX) is compiled by the TypeScript compiler in workers/ts-worker.js, then rendered inside a
// sandboxed iframe (scripts only, opaque origin: no access to this page or its storage) that loads React from a CDN.
// An example defines a component called App (usually "export default function App"), which gets mounted.
window.ReactPreview = (() => {
  const REACT_VERSION = '19.3.1';   // keep in step with package.json
  // The frame is built from these fixed pieces. Its two scripts are allowed by their sha256 hashes in the
  // Content-Security-Policy of index.html (npm test checks the hashes), so change them together.
  const FRAME_STYLE = `  :root { color-scheme: dark; }
  body { margin: 0; padding: 14px; font: 14px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; color: #e6e8ef; background: #151823; }
  button { font: inherit; padding: 5px 12px; border-radius: 7px; border: 1px solid #3a4259; background: #232838; color: inherit; cursor: pointer; }
  button:hover { border-color: #7c6cff; }
  button:disabled { opacity: .5; cursor: default; }
  input, select, textarea { font: inherit; padding: 5px 8px; border-radius: 7px; border: 1px solid #3a4259; background: #0f1117; color: inherit; }
  input[type=checkbox], input[type=radio] { padding: 0; }
  h1, h2, h3 { margin: 0 0 8px; line-height: 1.25; } p { margin: 0 0 8px; } ul, ol { margin: 0 0 8px; padding-left: 22px; }
  a { color: #a99dff; } code { background: #232838; padding: 1px 5px; border-radius: 5px; }
`;
  const FRAME_IMPORT_MAP = `{ "imports": {
  "react": "https://esm.sh/react@${REACT_VERSION}",
  "react-dom": "https://esm.sh/react-dom@${REACT_VERSION}?external=react",
  "react-dom/client": "https://esm.sh/react-dom@${REACT_VERSION}/client?external=react,react-dom"
} }
`;
  async function runComponentChecks({ createElement, createRoot, flushSync }, host, Component, tests) {
    const doc = host.ownerDocument;
    const win = doc.defaultView;
    const originalTitle = doc.title;
    const results = [];
    for (const { label, props = {}, steps = [], read, expected, title = originalTitle } of tests) {
      let root, renderError, prevented;
      const element = selector => {
        const found = host.querySelector(selector);
        if (!found) throw new Error('Missing element ' + selector + '.');
        return found;
      };
      const update = async action => {
        flushSync(action);
        await new Promise(resolve => win.setTimeout(resolve, 0));
        if (renderError) throw renderError;
      };
      const render = props => root.render(createElement(Component, structuredClone(props)));
      const unmount = () => { root.unmount(); root = null; };
      try {
        doc.title = title;
        root = createRoot(host, { onUncaughtError: error => { renderError = error; } });
        await update(() => render(props));
        for (const [action, target, value] of steps) {
          await update(() => {
            if (action === 'render') render(target);
            if (action === 'click') element(target).click();
            if (action === 'input') {
              const input = element(target);
              const setter = Object.getOwnPropertyDescriptor(win.HTMLInputElement.prototype, 'value').set;
              setter.call(input, value);
              input.dispatchEvent(new win.Event('input', { bubbles: true }));
            }
            if (action === 'submit') {
              prevented = !element(target).dispatchEvent(new win.Event('submit', { bubbles: true, cancelable: true }));
            }
            if (action === 'unmount') unmount();
          });
        }
        const [kind, selector] = read;
        let got;
        if (kind === 'text') got = element(selector).textContent.trim();
        if (kind === 'texts') got = [...host.querySelectorAll(selector)].map(el => el.textContent.trim());
        if (kind === 'value') got = element(selector).value;
        if (kind === 'title') got = doc.title;
        if (kind === 'prevented') got = prevented;
        results.push({ label, expected, got, pass: JSON.stringify(got) === JSON.stringify(expected) });
      } catch (error) {
        results.push({ label, expected, error: String(error.message || error), pass: false });
      } finally {
        if (root) flushSync(unmount);
        doc.title = originalTitle;
      }
    }
    return results;
  }

  const FRAME_BOOT = `  const runComponentChecks = ${runComponentChecks.toString().replace(/\r\n/g, '\n')};
  let token = null;
  const send = (m) => token && parent.postMessage(Object.assign({ __rp: token }, m), '*');
  const fmt = (a) => {
    if (typeof a === 'string') return a;
    if (a instanceof Error) return a.name + ': ' + a.message;
    try { return JSON.stringify(a); } catch (_) { return String(a); }
  };
  for (const level of ['log', 'info', 'warn', 'error']) {
    const orig = console[level].bind(console);
    console[level] = (...args) => { orig(...args); send({ type: 'log', level, text: args.map(fmt).join(' ') }); };
  }
  addEventListener('error', (e) => send({ type: 'error', text: e.error ? fmt(e.error) : e.message }));
  addEventListener('unhandledrejection', (e) => send({ type: 'error', text: 'Unhandled promise rejection: ' + fmt(e.reason) }));
  const height = () => send({ type: 'height', value: Math.ceil(document.body.getBoundingClientRect().height) });
  addEventListener('message', async (e) => {
    if (e.source !== parent || token || !e.data || typeof e.data.code !== 'string') return;
    token = e.data.token;
    const tests = e.data.tests;
    if (!tests) new ResizeObserver(height).observe(document.body);
    const url = URL.createObjectURL(new Blob([e.data.code], { type: 'text/javascript' }));
    try {
      const loaded = await import(url);
      if (tests) {
        const [react, dom, client] = await Promise.all([
          import('react'), import('react-dom'), import('react-dom/client'),
        ]);
        const results = await runComponentChecks(
          { createElement: react.createElement, createRoot: client.createRoot, flushSync: dom.flushSync },
          document.getElementById('root'), loaded.__PracticeApp, tests);
        send({ type: 'checks', results });
        return;
      }
      requestAnimationFrame(height);
      setTimeout(height, 50);
      setTimeout(height, 500);
      send({ type: 'ready' });
    } catch (err) {
      const offline = /fetch|import|network|resolve/i.test(String(err && err.message));
      send({ type: 'error', text: offline && !navigator.onLine ? 'Could not load React. An internet connection is needed to run React examples.' : fmt(err) });
    } finally { URL.revokeObjectURL(url); }
  });
  parent.postMessage({ __rpFrame: true }, '*');
`;
  const frameHtml = (forPractice = false) => `<!doctype html><html><head><meta charset="utf-8">` +
    (forPractice ? '<meta http-equiv="Content-Security-Policy" content="connect-src \'none\'; form-action \'none\'; frame-src \'none\'; img-src data:">' : '') +
    `<style>${FRAME_STYLE}</style>` +
    `<script type="importmap">${FRAME_IMPORT_MAP}</script><script>${FRAME_BOOT}</script></head><body><div id="root"></div></body></html>`;

  /** Finds the component to mount and removes "export default" so the code can run as a plain module. */
  function prepare(source) {
    let name = null;
    let code = source.replace(/export\s+default\s+(function|class)\s+([A-Za-z_$][\w$]*)/, (_, kw, n) => { name = n; return `${kw} ${n}`; });
    if (!name) code = code.replace(/^export\s+default\s+([A-Za-z_$][\w$]*)\s*;?\s*$/m, (_, n) => { name = n; return ''; });
    if (!name && /\b(function|class|const|let)\s+App\b/.test(code)) name = 'App';
    code = code.replace(/^export\s+(?=(function|class|const|let)\b)/gm, '');
    return { code, name };
  }

  const listeners = new Map();
  window.addEventListener('message', (e) => {
    const d = e.data;
    if (d && d.__rp && listeners.has(d.__rp) && e.source === listeners.get(d.__rp).frame.contentWindow) listeners.get(d.__rp)(d);
  });

  /** Compiles and renders `source` into `out`. Resolves {ok, error?} once the example has started (or failed). */
  async function run(out, source, onStatus) {
    const { code, name } = prepare(source);
    if (!name) {
      out.innerHTML = '<div class="err">Define a component called App (for example: export default function App() { … }) so it can be shown here.</div>';
      return { ok: false };
    }
    const compiled = await window.Runner.run('jsx', { code }, onStatus);
    if (!compiled.ok) {
      out.innerHTML = `<div class="err">${escapeHtml(compiled.error)}</div>`;
      return compiled;
    }
    const js = `import * as __R from 'react';\nimport * as __RDC from 'react-dom/client';\n${compiled.js}\n` +
      `__RDC.createRoot(document.getElementById('root')).render(__R.createElement(${name}));`;
    const token = Math.random().toString(36).slice(2);
    out.innerHTML = '<div class="rp-label small muted">Result</div><iframe class="rp-frame" title="Example result" sandbox="allow-scripts allow-forms allow-modals"></iframe><div class="rp-console" hidden></div>';
    const frame = out.querySelector('iframe'), con = out.querySelector('.rp-console');
    for (const [k, h] of listeners) if (!document.body.contains(h.frame)) listeners.delete(k);
    return new Promise((resolve) => {
      let settled = false;
      const done = (r) => { if (!settled) { settled = true; resolve(r); } };
      const line = (cls, text) => {
        con.hidden = false;
        const div = document.createElement('div');
        div.className = cls;
        div.textContent = text;
        con.appendChild(div);
      };
      const handler = (d) => {
        if (d.type === 'height') frame.style.height = Math.min(Math.max(d.value, 50), 520) + 'px';
        else if (d.type === 'log') line(d.level === 'error' ? 'err' : d.level === 'warn' ? 'warn' : '', d.text);
        else if (d.type === 'error') { line('err', d.text); done({ ok: false, error: d.text }); }
        else if (d.type === 'ready') setTimeout(() => done({ ok: true }), 300);
      };
      handler.frame = frame;
      listeners.set(token, handler);
      setTimeout(() => done({ ok: false, error: 'The example did not start in time.' }), 30000);
      frame.addEventListener('load', () => frame.contentWindow.postMessage({ token, code: js }, '*'), { once: true });
      frame.srcdoc = frameHtml();
    });
  }

  async function check(source, { tests }, onStatus) {
    const { code, name } = prepare(source);
    if (!name) return { ok: false, error: 'Define an App component or export a named component as default.' };
    const compiled = await window.Runner.run('jsx', { code }, onStatus);
    if (!compiled.ok) return compiled;
    const js = `import * as __R from 'react';\n${compiled.js}\nexport { ${name} as __PracticeApp };`;
    const frame = document.createElement('iframe');
    const token = Math.random().toString(36).slice(2);
    frame.hidden = true;
    frame.title = 'React practice checks';
    frame.setAttribute('sandbox', 'allow-scripts');
    onStatus?.('Checking the component in React…');
    return new Promise(resolve => {
      const done = result => {
        clearTimeout(timer);
        listeners.delete(token);
        frame.remove();
        resolve(result);
      };
      const timer = setTimeout(() => done({ ok: false, error: 'React checks did not finish. Check your connection and try again.' }), 45000);
      const handler = message => {
        if (message.type === 'error') done({ ok: false, error: message.text });
        if (message.type === 'checks' && Array.isArray(message.results) && message.results.length === tests.length) {
          done({ ok: true, results: message.results });
        }
      };
      handler.frame = frame;
      listeners.set(token, handler);
      frame.addEventListener('load', () => frame.contentWindow.postMessage({ token, code: js, tests }, '*'), { once: true });
      frame.srcdoc = frameHtml(true);
      document.body.appendChild(frame);
    });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  return { run, check, prepare, runComponentChecks, REACT_VERSION, FRAME_SCRIPTS: [FRAME_IMPORT_MAP, FRAME_BOOT] };
})();
