// Checks Angular documentation examples the way the website runs them (src/angular-preview.js):
// compiled by TypeScript with src/workers/ng-jit-transform.js, then bootstrapped with Angular's JIT compiler,
// here rendered once on the server with @angular/platform-server (no browser needed).
// Compile errors, Angular errors and warnings logged while rendering (unknown elements or properties, NG0xxx),
// and an empty page fail the check.
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { createNgJitTransformer } = require('../src/workers/ng-jit-transform.js');

const root = path.join(__dirname, '..');
// Compiled examples are written inside the repository so their imports resolve to node_modules.
const outDir = path.join(root, '.tmp', 'ng-examples');
let ng = null, count = 0;

async function load() {
  if (ng) return ng;
  try {
    await import('@angular/compiler');
    await import('@angular/platform-server/init');
    const [core, browser, server] = await Promise.all([import('@angular/core'), import('@angular/platform-browser'), import('@angular/platform-server')]);
    ng = { core, browser, server, ts: require('typescript') };
  } catch (_) {
    ng = false;
  }
  return ng;
}

/** Same check the preview does before compiling (see AngularPreview.prepare). */
function prepare(source) {
  if (!/\bclass\s+App\b/.test(source)) return { error: 'has no component class called App' };
  if (!/selector\s*:\s*['"`]app-root['"`]/.test(source)) return { error: "App needs selector: 'app-root'" };
  return { hasConfig: /\b(const|let|var)\s+appConfig\b/.test(source) };
}

function compileAngular(source, ts) {
  const out = ts.transpileModule(source, {
    reportDiagnostics: true, fileName: 'example.ts',
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, experimentalDecorators: true, useDefineForClassFields: false },
    transformers: { before: [createNgJitTransformer(ts)] },
  });
  const diags = (out.diagnostics || []).filter(d => d.category === ts.DiagnosticCategory.Error);
  if (diags.length) return { error: 'syntax error: ' + ts.flattenDiagnosticMessageText(diags[0].messageText, ' ') };
  return { js: out.outputText };
}

/** Returns { error } or { html, logs }. */
async function runAngularDoc(source) {
  const lib = await load();
  if (!lib) return { skipped: true };
  const prep = prepare(source);
  if (prep.error) return { error: prep.error };
  const compiled = compileAngular(source, lib.ts);
  if (compiled.error) return compiled;
  fs.mkdirSync(outDir, { recursive: true });
  const file = path.join(outDir, `example-${++count}.mjs`);
  // Extra exports under other names, so the runner can reach App (and appConfig) whether or not the example exports them.
  fs.writeFileSync(file, compiled.js + `\nexport { App as __App${prep.hasConfig ? ', appConfig as __appConfig' : ''} };\n`);

  const logs = [], problems = [];
  const real = { log: console.log, warn: console.warn, error: console.error, info: console.info };
  const text = (args) => args.map(a => a instanceof Error ? `${a.name}: ${a.message}` : typeof a === 'string' ? a : (() => { try { return JSON.stringify(a); } catch (_) { return String(a); } })()).join(' ');
  console.log = console.info = (...a) => { const t = text(a); if (!/development mode/.test(t)) logs.push(t); };
  // The security page shows sanitization on purpose; Angular warns when it strips content.
  console.warn = (...a) => { const t = text(a); if (!/sanitizing HTML stripped some content/.test(t)) problems.push('warning: ' + t); };
  console.error = (...a) => problems.push(text(a));
  try {
    const mod = await import(pathToFileURL(file).href);
    const providers = [lib.core.provideZonelessChangeDetection(), ...((mod.__appConfig && mod.__appConfig.providers) || [])];
    const html = await lib.server.renderApplication(
      (context) => lib.browser.bootstrapApplication(mod.__App, { providers }, context),
      { document: '<html><head></head><body><app-root></app-root></body></html>', url: '/' });
    // Let effects and timers that finish soon after start run (their errors count too).
    await new Promise(r => setTimeout(r, 30));
    if (problems.length) return { error: problems[0].slice(0, 400) };
    const body = (html.match(/<app-root[^>]*>([\s\S]*)<\/app-root>/) || [])[1] || '';
    if (!body.replace(/<!--[\s\S]*?-->/g, '').trim()) return { error: 'renders nothing' };
    return { html: body, logs };
  } catch (err) {
    return { error: String(err && err.message || err).split('\n')[0].slice(0, 400) };
  } finally {
    Object.assign(console, real);
  }
}

function cleanup() {
  fs.rmSync(outDir, { recursive: true, force: true });
}

module.exports = { runAngularDoc, cleanup, prepare, compileAngular };
