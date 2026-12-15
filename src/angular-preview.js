// Live preview for Angular documentation examples.
// The example (TypeScript with decorators) is compiled by the TypeScript compiler in workers/ts-worker.js
// (with ng-jit-transform.js), then bootstrapped with Angular's JIT compiler inside a sandboxed iframe
// (angular-frame.html: scripts only, opaque origin), which loads Angular from jsDelivr and rxjs from esm.sh.
// An example defines a standalone component class App with selector 'app-root'; it can also export an
// `appConfig` ({ providers: [...] }) for things like provideRouter or provideHttpClient.
window.AngularPreview = (() => {
  const ANGULAR_VERSION = '22.3.3';   // keep in step with package.json
  const RXJS_VERSION = '7.8.2';
  // The frame is a static page (angular-frame.html) with its own Content-Security-Policy, because Angular's
  // JIT compiler needs eval, which this page does not allow. It is sandboxed (scripts only, opaque origin).
  const FRAME_URL = 'angular-frame.html';

  /** Checks the example has a root component, and whether it exports an appConfig. */
  function prepare(source) {
    if (!/\bclass\s+App\b/.test(source)) return { error: 'Define a standalone component class called App (export class App { … }) so it can be shown here.' };
    if (!/selector\s*:\s*['"`]app-root['"`]/.test(source)) return { error: "The App component needs selector: 'app-root'." };
    return { hasConfig: /\b(const|let|var)\s+appConfig\b/.test(source) };
  }

  /** The module that runs in the frame: the compiled example, then bootstrapping App without zone.js. */
  function bootstrapModule(compiledJs, hasConfig) {
    return `import '@angular/compiler';
import { bootstrapApplication as __ngBoot } from '@angular/platform-browser';
import { provideZonelessChangeDetection as __ngZoneless } from '@angular/core';
${compiledJs}
await __ngBoot(App, { providers: [__ngZoneless(), ...(${hasConfig ? 'appConfig.providers || []' : '[]'})] });
`;
  }

  const listeners = new Map();
  window.addEventListener('message', (e) => {
    const d = e.data;
    if (d && d.__rp && listeners.has(d.__rp) && e.source === listeners.get(d.__rp).frame.contentWindow) listeners.get(d.__rp)(d);
  });

  /** Compiles and runs `source` into `out`. Resolves {ok, error?} once the app has started (or failed). */
  async function run(out, source, onStatus) {
    const prep = prepare(source);
    if (prep.error) {
      out.innerHTML = `<div class="err">${escapeHtml(prep.error)}</div>`;
      return { ok: false };
    }
    const compiled = await window.Runner.run('ng', { code: source }, onStatus);
    if (!compiled.ok) {
      out.innerHTML = `<div class="err">${escapeHtml(compiled.error)}</div>`;
      return compiled;
    }
    const js = bootstrapModule(compiled.js, prep.hasConfig);
    const token = Math.random().toString(36).slice(2);
    out.innerHTML = '<div class="rp-label small muted">Result</div><iframe class="rp-frame" title="Example result" sandbox="allow-scripts allow-forms allow-modals"></iframe><div class="rp-console" hidden></div>';
    const frame = out.querySelector('iframe'), con = out.querySelector('.rp-console');
    for (const [k, h] of listeners) if (!document.body.contains(h.frame)) listeners.delete(k);
    // The label shows progress (onStatus would replace the whole output area, frame included).
    const label = out.querySelector('.rp-label');
    label.textContent = 'Result (starting Angular…)';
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
        else if (d.type === 'log') {
          if (/^Angular is running in development mode/.test(d.text)) return;
          line(d.level === 'error' ? 'err' : d.level === 'warn' ? 'warn' : '', d.text);
        } else if (d.type === 'error') { label.textContent = 'Result'; line('err', d.text); done({ ok: false, error: d.text }); }
        else if (d.type === 'ready') { label.textContent = 'Result'; setTimeout(() => done({ ok: true }), 300); }
      };
      handler.frame = frame;
      listeners.set(token, handler);
      setTimeout(() => done({ ok: false, error: 'The example did not start in time.' }), 45000);
      frame.addEventListener('load', () => frame.contentWindow.postMessage({ token, code: js }, '*'), { once: true });
      frame.src = FRAME_URL;
    });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  return { run, prepare, bootstrapModule, ANGULAR_VERSION, RXJS_VERSION, FRAME_URL };
})();
