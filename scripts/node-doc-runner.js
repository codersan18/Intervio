// Runs a Node.js documentation example twice: in real Node.js (a child process in an empty temporary
// folder) and in the in-browser runtime (src/workers/node-worker.js), so npm test can check that the
// website shows exactly what Node.js prints.
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const { spawnSync } = require('child_process');

const root = path.join(__dirname, '..');
const workerSrc = fs.readFileSync(path.join(root, 'src', 'workers', 'node-worker.js'), 'utf8');

// Same rule as isEsm() in node-worker.js.
const isEsm = (code) => /^\s*(import\s+[\w${*'"]|export\s)/m.test(code) || /\bimport\.meta\b/.test(code);

// The website behaves like Linux. On Windows, give the example's own require('path') / import 'node:path'
// the POSIX version so the outputs match (Node's own loader keeps using the Windows one).
const PRELOAD = `if (process.platform === 'win32') {
  const Module = require('module');
  const path = require('path');
  const work = process.cwd();
  const load = Module._load;
  Module._load = function (request, parent, isMain) {
    if ((request === 'path' || request === 'node:path') && parent && parent.filename && parent.filename.startsWith(work)) return path.posix;
    return load.apply(this, arguments);
  };
  const hooks = \`
export async function resolve(spec, ctx, next) {
  if ((spec === 'path' || spec === 'node:path') && ctx.parentURL && ctx.parentURL.startsWith('file:')) return { url: 'intervio:posix-path', shortCircuit: true };
  return next(spec, ctx);
}
export async function load(url, ctx, next) {
  if (url === 'intervio:posix-path') return { format: 'module', shortCircuit: true, source: "import p from 'node:path'; const x = p.posix; export default x; export const { join, resolve, normalize, isAbsolute, relative, dirname, basename, extname, format, parse, sep, delimiter, toNamespacedPath } = x; export const posix = x; export const win32 = p.win32;" };
  return next(url, ctx);
}\`;
  Module.register('data:text/javascript,' + encodeURIComponent(hooks));
}`;

function runRealNode(code) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'intervio-node-'));
  const work = path.join(dir, 'app');
  fs.mkdirSync(work);
  const file = isEsm(code) ? 'index.mjs' : 'index.js';
  fs.writeFileSync(path.join(work, file), code);
  fs.writeFileSync(path.join(dir, 'preload.cjs'), PRELOAD);
  const outFile = path.join(dir, 'out.txt');
  const fd = fs.openSync(outFile, 'w');
  const r = spawnSync(process.execPath, ['--require', path.join(dir, 'preload.cjs'), '--no-warnings', file], {
    cwd: work, stdio: ['ignore', fd, fd], timeout: 20000,
    env: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, TZ: 'UTC' },
  });
  fs.closeSync(fd);
  let out = fs.readFileSync(outFile, 'utf8').replace(/\r\n/g, '\n');
  // On Windows, Node puts absolute paths in fs error messages; Linux keeps the path as written.
  if (process.platform === 'win32') out = out.split(work + path.sep).join('').split(JSON.stringify(work + path.sep).slice(1, -1)).join('');
  fs.rmSync(dir, { recursive: true, force: true });
  return { status: r.status, out };
}

function runShim(input) {
  return new Promise((resolve) => {
    const ctx = {
      setTimeout, clearTimeout, queueMicrotask, TextEncoder, TextDecoder, URL, URLSearchParams, structuredClone,
      performance, crypto: require('crypto').webcrypto, atob, btoa, AbortController, AbortSignal, DOMException, Event, EventTarget,
    };
    ctx.self = ctx;
    ctx.postMessage = resolve;
    vm.createContext(ctx);
    vm.runInContext(workerSrc, ctx, { filename: 'node-worker.js' });
    ctx.onmessage({ data: typeof input === 'string' ? { code: input } : input });
  });
}

const tidy = (s) => String(s || '').replace(/\r/g, '').split('\n').map(l => l.trimEnd()).join('\n').trim();

/** Returns null when both runs succeed with the same output, otherwise a description of the problem. */
async function checkNodeExample(code) {
  const real = runRealNode(code);
  if (real.status !== 0) return `fails in Node.js (exit ${real.status}):\n${tidy(real.out).split('\n').slice(0, 6).join('\n')}`;
  const shim = await runShim(code);
  if (!shim.ok) return `fails in the website runtime: ${shim.error}`;
  const a = tidy(real.out), b = tidy(shim.output);
  if (!a) return 'prints nothing';
  if (a !== b) {
    const la = a.split('\n'), lb = b.split('\n');
    let i = 0;
    while (i < la.length && la[i] === lb[i]) i++;
    return `output differs from Node.js at line ${i + 1}:\n    node:    ${JSON.stringify(la[i])}\n    website: ${JSON.stringify(lb[i])}`;
  }
  return null;
}

function runRealNodePractice(code, args) {
  const marker = 'INTERVIO_PRACTICE_RESULT:';
  const input = JSON.stringify(JSON.stringify(args));
  const result = runRealNode(code + `
;(async () => {
  const got = await checkPractice(...JSON.parse(${input}));
  console.log(${JSON.stringify(marker)} + JSON.stringify(got));
})().catch(error => { console.error(error); process.exitCode = 1; });
`);
  if (result.status !== 0) return { error: result.out || `Node.js exited with status ${result.status}` };
  const line = result.out.split('\n').find(entry => entry.startsWith(marker));
  if (!line) return { error: 'Node.js did not return a practice result.' };
  try { return { got: JSON.parse(line.slice(marker.length)) }; }
  catch (_) { return { error: 'Node.js did not return a JSON result.' }; }
}

module.exports = { checkNodeExample, runRealNode, runRealNodePractice, runShim, isEsm };
