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

  function mountComponent(host, Component, application, createComponent, watch, emit) {
    const node = host.ownerDocument.createElement('app-root');
    host.replaceChildren(node);
    const component = createComponent(Component, {
      environmentInjector: application.injector,
      hostElement: node,
    });
    application.attachView(component.hostView);
    try {
      for (const name of watch) {
        const output = component.instance[name];
        if (typeof output?.subscribe !== 'function') throw new Error('Missing Angular output ' + name + '.');
        // Angular automatically unsubscribes output() listeners when the component is destroyed.
        const subscription = output.subscribe(value => emit(name, value));
        component.onDestroy(() => subscription.unsubscribe());
      }
    } catch (error) {
      component.destroy();
      node.remove();
      throw error;
    }
    return {
      render(inputs) {
        for (const [name, value] of Object.entries(inputs)) component.setInput(name, value);
      },
      act(action) {
        action();
        if (!component.hostView.destroyed) component.changeDetectorRef.detectChanges();
      },
      destroy() {
        if (!component.hostView.destroyed) component.destroy();
        node.remove();
      },
    };
  }

  function checkModule(compiledJs, hasConfig) {
    return `import '@angular/compiler';
import { createApplication as __ngCreate } from '@angular/platform-browser';
import { createComponent as __ngComponent, provideZonelessChangeDetection as __ngZoneless } from '@angular/core';
${compiledJs}
const __ngMount = ${mountComponent.toString()};
const __ngChecks = ${window.ComponentChecks.run.toString()};
export async function __runPractice(tests) {
  const host = document.querySelector('app-root');
  const application = await __ngCreate({ providers: [__ngZoneless(), ...(${hasConfig ? 'appConfig.providers || []' : '[]'})] });
  try {
    return await __ngChecks(host, tests, (watch, emit) => __ngMount(host, App, application, __ngComponent, watch, emit));
  } finally {
    application.destroy();
  }
}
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

  async function check(source, { tests }, onStatus) {
    const prep = prepare(source);
    if (prep.error) return { ok: false, error: prep.error };
    const compiled = await window.Runner.run('ng', { code: source }, onStatus);
    if (!compiled.ok) return compiled;
    const code = checkModule(compiled.js, prep.hasConfig);
    const frame = document.createElement('iframe');
    const token = Math.random().toString(36).slice(2);
    frame.hidden = true;
    frame.title = 'Angular practice checks';
    frame.setAttribute('sandbox', 'allow-scripts');
    onStatus?.('Checking the component in Angular…');
    return new Promise(resolve => {
      const done = result => {
        clearTimeout(timer);
        listeners.delete(token);
        frame.remove();
        resolve(result);
      };
      const timer = setTimeout(() => done({ ok: false, error: 'Angular checks did not finish. Check your connection and try again.' }), 60000);
      const handler = message => {
        if (message.type === 'error') done({ ok: false, error: message.text });
        if (message.type === 'checks' && Array.isArray(message.results) && message.results.length === tests.length) {
          done({ ok: true, results: message.results });
        }
      };
      handler.frame = frame;
      listeners.set(token, handler);
      frame.addEventListener('load', () => frame.contentWindow.postMessage({ token, code, tests }, '*'), { once: true });
      frame.src = FRAME_URL;
      document.body.appendChild(frame);
    });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  return { run, check, prepare, bootstrapModule, checkModule, ANGULAR_VERSION, RXJS_VERSION, FRAME_URL };
})();
