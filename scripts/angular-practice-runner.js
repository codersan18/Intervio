// Run built-in Angular practice with the production Angular packages and a DOM.
// Use a separate process so Angular's browser and server testing platforms never share globals.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { pathToFileURL } = require('node:url');
const { JSDOM } = require('jsdom');
const ts = require('typescript');
const { compileAngular } = require('./angular-doc-runner.js');

const root = path.join(__dirname, '..');
const context = vm.createContext({ window: { addEventListener() {} } });
for (const file of ['data/component-checks.js', 'angular-preview.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, 'src', file), 'utf8'), context);
}
const preview = context.window.AngularPreview;

async function main() {
  const submissions = JSON.parse(fs.readFileSync(0, 'utf8'));
  const dom = new JSDOM('<!doctype html><html><head></head><body><app-root></app-root></body></html>', {
    url: 'http://localhost/', pretendToBeVisual: true,
  });
  const { window } = dom;
  for (const name of ['document', 'navigator', 'Node', 'HTMLElement', 'Event', 'CustomEvent']) {
    Object.defineProperty(globalThis, name, { value: window[name], configurable: true });
  }
  globalThis.window = window;
  globalThis.requestAnimationFrame = window.requestAnimationFrame.bind(window);
  globalThis.cancelAnimationFrame = window.cancelAnimationFrame.bind(window);
  console.log = console.info = console.warn = (...args) => console.error(...args);

  const temp = path.join(root, '.tmp');
  fs.mkdirSync(temp, { recursive: true });
  const dir = fs.mkdtempSync(path.join(temp, 'angular-practice-'));
  const files = [];
  try {
    const results = [];
    for (const { code, tests } of submissions) {
      const prep = preview.prepare(code);
      const compiled = prep.error ? prep : compileAngular(code, ts);
      if (compiled.error) {
        results.push(compiled);
        continue;
      }
      const file = path.join(dir, 'exercise-' + files.length + '.mjs');
      files.push(file);
      try {
        fs.writeFileSync(file, preview.checkModule(compiled.js, prep.hasConfig));
        const instance = await import(pathToFileURL(file).href);
        results.push({ results: await instance.__runPractice(tests) });
      } catch (error) {
        results.push({ error: String(error?.message ?? error) });
      }
    }
    process.stdout.write(JSON.stringify(results));
  } finally {
    dom.window.close();
    for (const file of files) fs.rmSync(file, { force: true });
    fs.rmdirSync(dir);
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
