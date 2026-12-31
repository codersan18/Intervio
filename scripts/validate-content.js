// Verifies all built-in content: every lesson solution must print exactly its `expected` output,
// every problem solution must pass all its tests, and every starter must NOT already pass.
// JavaScript runs through the real worker (src/workers/js-worker.js); Python runs with local CPython if available.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { spawnSync } = require('child_process');

const root = path.join(__dirname, '..');
// Load content in the same order as index.html.
const html = fs.readFileSync(path.join(root, 'src', 'index.html'), 'utf8');
const dataFiles = [...html.matchAll(/<script src="((?:data|vendor)\/[^"]+)"/g)].map(m => m[1]);
// As in a browser, `window` is the global object, so content files can call helpers like addTrack() directly.
const ctx = vm.createContext({ TextEncoder });
ctx.window = ctx;
const win = ctx;
for (const f of dataFiles) vm.runInContext(fs.readFileSync(path.join(root, 'src', f), 'utf8'), ctx, { filename: f });

// TypeScript: the compiler comes from the dev dependency (npm install), same version the website loads.
function loadTs() {
  try { return require('typescript'); } catch (_) { return null; }
}
function transpile(ts, code) {
  const out = ts.transpileModule(code, { reportDiagnostics: true, compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None, strict: true } });
  const errs = (out.diagnostics || []).filter(d => d.category === ts.DiagnosticCategory.Error);
  if (errs.length) return { error: errs.map(d => ts.flattenDiagnosticMessageText(d.messageText, ' ')).join('; ') };
  return { js: out.outputText.replace(/^"use strict";\s*/, '').replace(/^export \{\};?\s*$/m, '') };
}

// Full type-check for TypeScript documentation examples (strict mode). Lines that are meant to fail
// carry "// @ts-expect-error", so an example that no longer errors there is reported too.
const tsLib = loadTs();
const libCache = new Map();
function typeCheck(code) {
  const ts = tsLib;
  const options = { strict: true, noEmit: true, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext,
    moduleDetection: ts.ModuleDetectionKind.Force, lib: ['lib.es2023.d.ts', 'lib.dom.d.ts'], types: [], skipLibCheck: true };
  const host = ts.createCompilerHost(options);
  const getSourceFile = host.getSourceFile.bind(host);
  host.getSourceFile = (name, lang) => {
    if (name === 'example.ts') return ts.createSourceFile(name, code, lang, true);
    if (!libCache.has(name)) libCache.set(name, getSourceFile(name, lang));
    return libCache.get(name);
  };
  const program = ts.createProgram(['example.ts'], options, host);
  const diags = ts.getPreEmitDiagnostics(program).filter(d => d.category === ts.DiagnosticCategory.Error);
  return diags.map(d => {
    const where = d.file && d.start != null ? 'line ' + (d.file.getLineAndCharacterOfPosition(d.start).line + 1) + ': ' : '';
    return where + ts.flattenDiagnosticMessageText(d.messageText, ' ');
  }).join('; ');
}

// React documentation examples: compiled like the browser preview (src/react-preview.js + ts-worker), then
// rendered once with react-dom/server. Render errors and React warnings (missing keys, bad props) fail the check.
function loadReact() {
  try { return { React: require('react'), ReactDOM: require('react-dom'), server: require('react-dom/server') }; } catch (_) { return null; }
}
const reactLib = loadReact();
// Node.js documentation examples: run in real Node.js and in the website's runtime, outputs must match.
const { checkNodeExample, runRealNodePractice, runShim: runNodeShim } = require('./node-doc-runner.js');
const { isDeepStrictEqual } = require('node:util');
const previewCtx = { window: { addEventListener() {} }, structuredClone };
vm.createContext(previewCtx);
vm.runInContext(fs.readFileSync(path.join(root, 'src', 'data', 'component-checks.js'), 'utf8'), previewCtx);
vm.runInContext(fs.readFileSync(path.join(root, 'src', 'react-preview.js'), 'utf8'), previewCtx);
const ReactPreview = previewCtx.window.ReactPreview;
const { runAngularDoc, cleanup: cleanupAngular } = require('./angular-doc-runner.js');
function compileReact(source) {
  const ts = tsLib;
  const { code, name } = ReactPreview.prepare(source);
  if (!name) return { error: 'no App component to render' };
  const out = ts.transpileModule(code, { reportDiagnostics: true, fileName: 'example.tsx', compilerOptions: {
    target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.React,
    jsxFactory: '__R.createElement', jsxFragmentFactory: '__R.Fragment' } });
  const errs = (out.diagnostics || []).filter(d => d.category === ts.DiagnosticCategory.Error);
  if (errs.length) return { error: 'syntax: ' + errs.map(d => ts.flattenDiagnosticMessageText(d.messageText, ' ')).join('; ') };
  return { name, js: out.outputText };
}
function loadReactComponent({ name, js }, fakeConsole) {
  const modules = { react: reactLib.React, 'react-dom': reactLib.ReactDOM };
  const req = (m) => { if (!(m in modules)) throw new Error(`cannot import "${m}" in an example`); return modules[m]; };
  const mod = { exports: {} };
  new Function('require', 'module', 'exports', 'console', 'const __R = require("react");\n' + js + `\nmodule.exports.__App = ${name};`)(req, mod, mod.exports, fakeConsole);
  return mod.exports.__App;
}
function runReactDoc(source) {
  const compiled = compileReact(source);
  if (compiled.error) return compiled;
  const logs = [], problems = [];
  const fmt = (args) => args.map(a => typeof a === 'string' ? a : (a instanceof Error ? a.message : JSON.stringify(a))).join(' ');
  const fakeConsole = { log: (...a) => logs.push(fmt(a)), info: (...a) => logs.push(fmt(a)), warn: (...a) => problems.push(fmt(a)), error: (...a) => problems.push(fmt(a)) };
  const realConsole = { warn: console.warn, error: console.error };
  console.warn = fakeConsole.warn; console.error = fakeConsole.error;   // React reports warnings through the global console
  try {
    const Component = loadReactComponent(compiled, fakeConsole);
    const html = reactLib.server.renderToString(reactLib.React.createElement(Component));
    if (problems.length) return { error: 'React warning: ' + problems[0].slice(0, 300) };
    if (!html.replace(/<!--.*?-->/g, '').trim()) return { error: 'renders nothing' };
    return { html, logs };
  } catch (err) {
    return { error: String(err && err.message || err) };
  } finally {
    Object.assign(console, realConsole);
  }
}

// Run the browser's interaction checks against the real React DOM and a temporary document.
async function runReactPractice(source, tests) {
  const compiled = compileReact(source);
  if (compiled.error) return compiled;
  const { JSDOM } = require('jsdom');
  const dom = new JSDOM('<!doctype html><html><head></head><body><div id="root"></div></body></html>');
  const globals = { window: dom.window, document: dom.window.document, navigator: dom.window.navigator };
  const before = Object.entries(globals).map(([key, value]) => {
    const original = Object.getOwnPropertyDescriptor(global, key);
    Object.defineProperty(global, key, { value, configurable: true, writable: true });
    return [key, original];
  });
  try {
    const { createRoot } = require('react-dom/client');
    const { createElement } = reactLib.React;
    const { flushSync } = reactLib.ReactDOM;
    const Component = loadReactComponent(compiled, console);
    const results = await ReactPreview.runComponentChecks(
      { createRoot, createElement, flushSync }, document.getElementById('root'), Component, tests);
    return { results };
  } catch (error) {
    return { error: String(error.message || error) };
  } finally {
    for (const [key, original] of before) {
      if (original) Object.defineProperty(global, key, original);
      else delete global[key];
    }
    dom.window.close();
  }
}

// SQL: run with CPython's sqlite3, formatting rows exactly like src/workers/sql-worker.js.
const SQL_RUNNER = `
import sqlite3, sys
db = sqlite3.connect(':memory:')
db.executescript(sys.argv[1])
cur = db.cursor()
rows = []
def statements(script):
    start = 0
    for end, char in enumerate(script, 1):
        if char == ';' and sqlite3.complete_statement(script[start:end]):
            yield script[start:end]
            start = end
    if script[start:].strip():
        yield script[start:]
for stmt in statements(sys.argv[2]):
    cur.execute(stmt)
    if cur.description: rows = cur.fetchall()
def cell(v):
    if v is None: return 'NULL'
    if isinstance(v, float) and v.is_integer(): return str(int(v))
    return str(v)
print(chr(10).join(' | '.join(cell(v) for v in r) for r in rows))
`;
function runSql(query) {
  const r = spawnSync(python, ['-I', '-c', SQL_RUNNER, win.SQL_SAMPLE_DB, query], { encoding: 'utf8', timeout: 20000 });
  return { out: r.stdout, err: r.stderr, status: r.status };
}
const workerSrc = fs.readFileSync(path.join(root, 'src', 'workers', 'js-worker.js'), 'utf8');

function runJsWorker(payload) {
  return new Promise((resolve) => {
    const ctx = { setTimeout, clearTimeout, JSON, Promise, Map, Set, Error, structuredClone, EventTarget, Event, CustomEvent, URL, URLSearchParams, Request, Response, FormData, TextEncoder, AbortController, performance, crypto };
    ctx.self = ctx;
    ctx.postMessage = resolve;
    vm.createContext(ctx);
    vm.runInContext(workerSrc, ctx);
    ctx.onmessage({ data: payload });
  });
}

const normalize = (s) => String(s || '').replace(/\r/g, '').trim();
let failures = 0, checks = 0;
const fail = (msg) => { failures++; console.error('  ✖ ' + msg); };

function findPython() {
  for (const cmd of ['python3', 'python', 'py']) {
    const r = spawnSync(cmd, ['--version'], { encoding: 'utf8' });
    if (r.status === 0) return cmd;
  }
  return null;
}
const python = findPython();

// ---- Code challenges: run every "What does this print?" snippet and compare with the marked answer ----
const ws = (x) => String(x ?? '').replace(/\r/g, '').replace(/\s+/g, ' ').trim();
const printChallenges = (track) => track.lessons.flatMap(l => (l.quiz || [])
  .filter(q => q.code && /^What does this print\?/.test(q.q)).map(q => ({ l, q })));

function hasJava() {
  const a = spawnSync('java', ['-version'], { encoding: 'utf8' });
  const b = spawnSync('javac', ['-version'], { encoding: 'utf8' });
  return a.status === 0 && b.status === 0;
}
/** Splits a Java snippet into top-level declarations (classes, records, static methods) and main-body statements. */
function splitJava(code) {
  const decls = [], body = [];
  const lines = code.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^(static |record |class |enum |interface |final class |abstract class )/.test(line)) {
      let depth = 0, block = [];
      for (; i < lines.length; i++) {
        block.push(lines[i]);
        depth += (lines[i].match(/\{/g) || []).length - (lines[i].match(/\}/g) || []).length;
        if (depth <= 0 && /[;}]\s*$/.test(lines[i])) break;
      }
      const text = block.join('\n');
      decls.push(/^(class|final class|abstract class|enum|interface) /.test(text) ? 'static ' + text : text);
    } else body.push(line);
  }
  return { decls: decls.join('\n'), body: body.join('\n') };
}
function runJavaChallenges(items) {
  const dir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'intervio-java-'));
  const classes = items.map((it, i) => {
    const { decls, body } = splitJava(it.q.code);
    return `static class C${i} {\n${decls}\nstatic void run() throws Exception {\n${body}\n}\n}`;
  }).join('\n');
  const runs = items.map((_, i) => `    try { C${i}.run(); } catch (Throwable t) { System.out.print("THREW " + t.getClass().getSimpleName()); }\n    out.add(buf.toString()); buf.reset();`).join('\n');
  const src = `import java.util.*;\nimport java.util.function.*;\nimport java.util.stream.*;\nimport java.io.*;\n
public class Challenges {
${classes}
public static void main(String[] args) throws Exception {
    PrintStream real = System.out;
    ByteArrayOutputStream buf = new ByteArrayOutputStream();
    System.setOut(new PrintStream(buf, true));
    List<String> out = new ArrayList<>();
${runs}
    System.setOut(real);
    for (String o : out) { System.out.print(o.replace("\\n", "\\\\n")); System.out.print("\\u0000"); }
}
}`;
  const file = path.join(dir, 'Challenges.java');
  fs.writeFileSync(file, src);
  const c = spawnSync('javac', ['-encoding', 'UTF-8', '-nowarn', '-d', dir, file], { encoding: 'utf8' });
  if (c.status !== 0) { fs.rmSync(dir, { recursive: true, force: true }); return { error: c.stderr }; }
  const r = spawnSync('java', ['-cp', dir, 'Challenges'], { encoding: 'utf8', timeout: 60000 });
  fs.rmSync(dir, { recursive: true, force: true });
  if (r.status !== 0) return { error: r.stderr };
  return { outputs: r.stdout.split('\u0000').slice(0, items.length).map(o => o.replace(/\\n/g, '\n')) };
}

// PowerShell's Add-Type uses the .NET compiler. This runs only the built-in reference and starter code.
function runCsharpPractice(items) {
  const dir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'intervio-csharp-'));
  const file = path.join(dir, 'Practice.cs');
  try {
    const classes = items.map(({ method, body }, i) =>
      `static class C${i} {\n${method}\npublic static string Run() {\nvar result = new StringBuilder();\n${body}\nreturn result.ToString();\n}\n}`);
    const calls = items.map((_, i) => `C${i}.Run()`);
    fs.writeFileSync(file, `#nullable enable
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;

public static class IntervioCsharpPractice {
${classes.join('\n')}
public static string[] Run() => new string[] { ${calls.join(', ')} };
}`);
    const compiler = spawnSync('pwsh', ['-NoLogo', '-NoProfile', '-NonInteractive', '-Command',
      'Add-Type -Path $env:INTERVIO_CSHARP_FIXTURES -ErrorAction Stop; [IntervioCsharpPractice]::Run()'], {
      env: { ...process.env, INTERVIO_CSHARP_FIXTURES: file },
      encoding: 'utf8', timeout: 60000,
    });
    if (compiler.error?.code === 'ENOENT') return { skipped: true };
    if (compiler.status !== 0) return { error: compiler.stderr || compiler.error?.message || 'C# compiler exited unsuccessfully' };
    return { outputs: compiler.stdout.trim().split(/\r?\n/) };
  } finally {
    fs.rmSync(file, { force: true });
    fs.rmdirSync(dir);
  }
}

// Compile only the built-in reference answers and starters, using the standard library offline.
function runGoPractice(items) {
  const compiler = spawnSync('go', ['version'], { encoding: 'utf8' });
  if (compiler.error?.code === 'ENOENT') return { skipped: true };
  if (compiler.status !== 0) return { error: compiler.stderr || compiler.error?.message || 'Go is unavailable' };
  const dir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'intervio-go-'));
  const file = path.join(dir, 'practice.go');
  try {
    fs.writeFileSync(file, `package main
import ("errors"; "fmt"; "reflect"; "slices"; "unicode/utf8")

var errMissing = errors.New("missing")
var errLookalike = errors.New("missing")
var errDenied = errors.New("denied")

${items.map(item => item.method).join('\n')}

func check(run func() any, want any) (result string) {
    defer func() { if recover() != nil { result = "E" } }()
    if reflect.DeepEqual(run(), want) { return "1" }
    return "0"
}

func main() {
${items.map(item => item.body).join('\n')}
}
`);
    const result = spawnSync('go', ['run', file], {
      cwd: dir,
      env: { ...process.env, GOTOOLCHAIN: 'local', GO111MODULE: 'off', GOPROXY: 'off', CGO_ENABLED: '0' },
      encoding: 'utf8', timeout: 120000,
    });
    if (result.status !== 0) return { error: result.stderr || result.error?.message || 'Go exited unsuccessfully' };
    return { outputs: result.stdout.trim().split(/\r?\n/) };
  } finally {
    fs.rmSync(file, { force: true });
    fs.rmdirSync(dir);
  }
}

const PY_DOC_RUNNER = `
import ast, asyncio, sys
code = compile(sys.argv[1], '<exec>', 'exec', flags=ast.PyCF_ALLOW_TOP_LEVEL_AWAIT)
result = eval(code, {'__name__': '__main__'})
if asyncio.iscoroutine(result):
    asyncio.run(result)
`;
function runPyDoc(code) {
  const r = spawnSync(python, ['-I', '-X', 'utf8', '-c', PY_DOC_RUNNER, code], { encoding: 'utf8', timeout: 20000 });
  return { out: r.stdout, err: r.stderr, status: r.status };
}
function runPy(code) {
  const r = spawnSync(python, ['-I', '-c', code], { encoding: 'utf8', timeout: 20000 });
  return { out: r.stdout, err: r.stderr, status: r.status };
}

(async () => {
  console.log('Catalogue');
  const cats = new Set(win.CATEGORIES.map(c => c.id));
  const lessonIds = new Set(), trackIds = new Set();
  for (const track of win.TRACKS) {
    if (trackIds.has(track.id)) fail(`duplicate track id ${track.id}`);
    trackIds.add(track.id);
    if (!cats.has(track.category)) fail(`${track.id}: unknown category ${track.category}`);
    for (const f of ['name', 'icon', 'color', 'blurb']) if (!track[f]) fail(`${track.id}: missing ${f}`);
    if (!track.roleId || !win.INTERVIEW_ROLES.some(r => r.id === track.roleId)) fail(`${track.id}: no mock interview role`);
    for (const l of track.lessons) {
      if (lessonIds.has(l.id)) fail(`duplicate lesson id ${l.id}`);
      lessonIds.add(l.id);
    }
  }
  console.log(`  ✓ ${win.TRACKS.length} technologies in ${cats.size} areas, ${lessonIds.size} lessons`);
  const ts = loadTs();
  if (!ts) console.log('  (TypeScript not installed — run npm install to check TypeScript lessons)');

  console.log('Lessons');
  for (const track of win.TRACKS) {
    for (const l of track.lessons) {
      for (const field of ['id', 'title', 'body', 'code']) if (!l[field]) fail(`${l.id}: missing ${field}`);
      checks++;
      if (!l.exercise && (!Array.isArray(l.quiz) || l.quiz.length < 3)) fail(`${l.id}: needs an exercise or at least 3 quiz questions`);
      for (const q of l.quiz || []) {
        if (!q.q || !q.explain || !Array.isArray(q.options) || q.options.length < 2) fail(`${l.id}: incomplete quiz question ${q.q}`);
        else if (!(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length)) fail(`${l.id}: quiz answer index out of range for "${q.q}"`);
        else if (new Set(q.options).size !== q.options.length) fail(`${l.id}: duplicate options in "${q.q}"`);
        if (q.code !== undefined && (typeof q.code !== 'string' || !q.code.trim())) fail(`${l.id}: empty code in "${q.q}"`);
      }
      if (!l.exercise) {
        console.log(`  ✓ ${track.id}/${l.id} (quiz)`);
        continue;
      }
      const ex = l.exercise;
      if (track.lang === 'ts') {
        if (!ts) { console.log(`  - ${track.id}/${l.id} skipped (no TypeScript)`); continue; }
        const run = async (code) => { const t = transpile(ts, code); return t.error ? { ok: false, error: t.error } : runJsWorker({ mode: 'run', code: t.js }); };
        const sol = await run(ex.solution);
        if (!sol.ok || normalize(sol.output) !== normalize(ex.expected)) fail(`${l.id}: solution output ${JSON.stringify(sol.output || sol.error)} ≠ expected ${JSON.stringify(ex.expected)}`);
        const ex1 = await run(l.code);
        if (!ex1.ok) fail(`${l.id}: example code errors: ${ex1.error}`);
        const st = await run(ex.starter);
        if (st.ok && normalize(st.output) === normalize(ex.expected)) fail(`${l.id}: starter already passes`);
      } else if (track.lang === 'sql') {
        if (!python) { console.log(`  - ${track.id}/${l.id} skipped (no Python for sqlite3)`); continue; }
        const sol = runSql(ex.solution);
        if (sol.status !== 0 || normalize(sol.out) !== normalize(ex.expected)) fail(`${l.id}: solution output ${JSON.stringify(sol.out || sol.err)} ≠ expected ${JSON.stringify(ex.expected)}`);
        const ex1 = runSql(l.code);
        if (ex1.status !== 0) fail(`${l.id}: example query errors: ${ex1.err}`);
        const st = runSql(ex.starter);
        if (st.status === 0 && normalize(st.out) === normalize(ex.expected)) fail(`${l.id}: starter already passes`);
      } else if (track.lang === 'js') {
        const sol = await runJsWorker({ mode: 'run', code: ex.solution });
        if (!sol.ok || normalize(sol.output) !== normalize(ex.expected)) fail(`${l.id}: solution output ${JSON.stringify(sol.output || sol.error)} ≠ expected ${JSON.stringify(ex.expected)}`);
        if (l.exampleRuns !== false) {   // false: the example needs a real page, network or newer runtime
          const ex1 = await runJsWorker({ mode: 'run', code: l.code });
          if (!ex1.ok) fail(`${l.id}: example code errors: ${ex1.error}`);
        }
        const st = await runJsWorker({ mode: 'run', code: ex.starter });
        if (st.ok && normalize(st.output) === normalize(ex.expected)) fail(`${l.id}: starter already passes`);
      } else if (python) {
        const sol = runPy(ex.solution);
        if (sol.status !== 0 || normalize(sol.out) !== normalize(ex.expected)) fail(`${l.id}: solution output ${JSON.stringify(sol.out || sol.err)} ≠ expected ${JSON.stringify(ex.expected)}`);
        const ex1 = runPy(l.code);
        if (ex1.status !== 0) fail(`${l.id}: example code errors: ${ex1.err}`);
      }
      console.log(`  ✓ ${track.id}/${l.id}`);
    }
  }

  console.log('Documentation');
  const assignmentIds = new Set();
  let assignmentFieldCount = 0;
  for (const track of win.TRACKS) {
    const pages = (win.DOCS[track.id] || []).flatMap(section => section.pages);
    if (!pages.length) fail(`${track.id}: no documentation pages`);
    for (const page of pages) {
      const { intro, example, walkthrough, task, outcome } = page.guide || {};
      if (![intro, example?.run ?? example?.code, walkthrough, task, outcome].every(text => typeof text === 'string' && text.trim())) {
        fail(`${track.id}/${page.id}: incomplete guided lesson`);
        continue;
      }
      const id = `${track.id}/${page.id}`;
      assignmentIds.add(id);
      const fields = win.DocAssignments.fields(track.id, page.id, outcome, task);
      if (!fields.length) fail(`${id}: missing assignment checks`);
      for (const { label, before, after, answers } of fields) {
        assignmentFieldCount++;
        const hasPrompt = label?.trim() || (typeof before === 'string' && typeof after === 'string' && (before + after).trim());
        if (!hasPrompt || !answers.length || answers.some(answer => !answer.trim() || answer.length > 300 ||
          !win.DocAssignments.agrees(answer, answer)) ||
          ['', 'unrelated answer ~@@~'].some(wrong => answers.some(answer => win.DocAssignments.agrees(wrong, answer)))) {
          fail(`${id}: invalid assignment result check`);
        }
      }
      const check = win.DocAssignments.codeCheck(track.id, page.id);
      if (check && (!check.instruction || !(check.starter ?? example.run ?? example.code)?.trim() ||
        !(check.tests?.length || check.output?.length || check.checks?.length || check.problem?.tests?.length || check.contract?.trim()))) {
        fail(`${id}: incomplete assignment code check`);
      }
    }
  }
  for (const id of [...win.DocAssignments.authoredPages, ...win.DocAssignments.codePages]) {
    if (!assignmentIds.has(id)) fail(`${id}: assignment check refers to a missing page`);
  }
  if (new Set(win.DocAssignments.codePages).size !== win.DocAssignments.codePages.length) fail('Duplicate documentation code check');
  console.log(`  ✓ ${assignmentIds.size} assignments, ${assignmentFieldCount} answer fields, ${win.DocAssignments.codePages.length} code checks`);
  const hasPandas = python && runPy("from importlib.util import find_spec; raise SystemExit(find_spec('pandas') is None)").status === 0;
  for (const [trackId, sections] of Object.entries(win.DOCS || {})) {
    const docTrack = win.TRACKS.find(t => t.id === trackId);
    if (!docTrack) { fail(`docs for unknown track ${trackId}`); continue; }
    if (docTrack.lang === 'ts' && !tsLib) { console.log(`  - ${trackId} docs skipped (run npm install for TypeScript)`); continue; }
    if (['py', 'sql'].includes(docTrack.lang) && !python) { console.log(`  - ${trackId} docs skipped (no Python installed)`); continue; }
    if (docTrack.docsLang === 'pandas' && !hasPandas) { console.log(`  - ${trackId} docs skipped (install pandas with python -m pip install pandas==2.2.3)`); continue; }
    if (docTrack.docsLang === 'jsx' && (!reactLib || !tsLib)) { console.log(`  - ${trackId} docs skipped (run npm install for React and TypeScript)`); continue; }
    const ids = new Set();
    let pages = 0, examples = 0;
    for (const sec of sections) {
      if (!sec.section || !Array.isArray(sec.pages) || !sec.pages.length) fail(`${trackId}: empty docs section ${sec.section}`);
      for (const p of sec.pages) {
        checks++; pages++;
        if (!p.id || !p.title || !Array.isArray(p.body) || !p.body.length) { fail(`${trackId}: incomplete doc page ${p.id}`); continue; }
        if (ids.has(p.id)) fail(`${trackId}: duplicate doc page id ${p.id}`);
        ids.add(p.id);
        const parts = p.guide && !p.body.includes(p.guide.example) ? [p.guide.example, ...p.body] : p.body;
        for (const part of parts) {
          if (typeof part === 'string' || part.code !== undefined) continue;
          if (part.run === undefined) { fail(`${trackId}/${p.id}: unknown body part`); continue; }
          examples++;
          let code = part.run;
          if (docTrack.docsLang === 'node') {
            const problem = await checkNodeExample(code);
            if (problem) fail(`${trackId}/${p.id}: example ${problem}\n${code.slice(0, 120)}`);
            continue;
          }
          if (docTrack.docsLang === 'ng') {
            const r = await runAngularDoc(code);
            if (r.skipped) { fail(`${trackId}: Angular is not installed (run npm install)`); break; }
            if (r.error) fail(`${trackId}/${p.id}: example ${r.error}\n${code.slice(0, 120)}`);
            continue;
          }
          if (docTrack.docsLang === 'jsx') {
            const r = runReactDoc(code);
            if (r.error) fail(`${trackId}/${p.id}: example ${r.error}\n${code.slice(0, 120)}`);
            continue;
          }
          if (docTrack.lang === 'py') {
            const r = runPyDoc(code);
            if (r.status !== 0) fail(`${trackId}/${p.id}: example errors: ${(r.err || '').trim().split('\n').slice(-3).join(' | ')}\n${code.slice(0, 120)}`);
            else if (!normalize(r.out)) fail(`${trackId}/${p.id}: example prints nothing`);
            continue;
          }
          if (docTrack.lang === 'sql') {
            const r = runSql(code);
            if (r.status !== 0) fail(`${trackId}/${p.id}: example errors: ${(r.err || '').trim()}\n${code.slice(0, 120)}`);
            else if (!normalize(r.out)) fail(`${trackId}/${p.id}: example returns no rows`);
            continue;
          }
          if (docTrack.lang === 'ts') {
            const tc = typeCheck(code);
            if (tc) { fail(`${trackId}/${p.id}: type error: ${tc}\n${code.slice(0, 120)}`); continue; }
            const t = transpile(tsLib, code);
            if (t.error) { fail(`${trackId}/${p.id}: ${t.error}`); continue; }
            code = t.js;
          }
          const res = await runJsWorker({ mode: 'run', code });
          if (!res.ok) fail(`${trackId}/${p.id}: example errors: ${res.error}\n${part.run.slice(0, 120)}`);
          else if (!normalize(res.output)) fail(`${trackId}/${p.id}: example prints nothing`);
        }
      }
    }
    console.log(`  ✓ ${trackId}: ${pages} pages, ${examples} runnable examples`);
  }
  // The React preview frame's inline scripts are allowed by hash in index.html's Content-Security-Policy.
  checks++;
  const cspHashes = require('./update-csp.js').frameHashes();
  if (!cspHashes.every(h => html.includes(h))) fail('React preview scripts changed: run "npm run csp" to update the CSP hashes in src/index.html');
  else console.log('  ✓ React preview frame allowed by the Content-Security-Policy');
  // The Angular preview frame loads the same Angular and rxjs versions the examples are checked with.
  checks++;
  {
    const frame = fs.readFileSync(path.join(root, 'src', 'angular-frame.html'), 'utf8');
    const pkg = require('../package.json').devDependencies;
    const wanted = { '@angular/core': pkg['@angular/core'], '@angular/router': pkg['@angular/router'], rxjs: pkg.rxjs };
    const preview = fs.readFileSync(path.join(root, 'src', 'angular-preview.js'), 'utf8');
    const versions = [...frame.matchAll(/(@angular\/[a-z-]+|rxjs)@(\d[\w.-]*)/g)];
    const bad = versions.filter(([, name, v]) => v !== (name === 'rxjs' ? wanted.rxjs : wanted['@angular/core']));
    if (!versions.length || bad.length) fail(`angular-frame.html loads ${bad.map(m => m[0]).join(', ') || 'nothing'}: keep it in step with package.json`);
    else if (!preview.includes(`ANGULAR_VERSION = '${wanted['@angular/core']}'`) || !preview.includes(`RXJS_VERSION = '${wanted.rxjs}'`)) fail('angular-preview.js versions differ from package.json');
    else console.log(`  ✓ Angular preview frame loads Angular ${wanted['@angular/core']} and rxjs ${wanted.rxjs}, as checked here`);
  }
  console.log('Interview questions');
  for (const [trackId, groups] of Object.entries(win.QA_BANK || {})) {
    const seen = new Set();
    let n = 0, outputQs = 0;
    for (const g of groups) for (const item of g.items) {
      checks++; n++;
      if (!g.topic || !item.q || !item.a) fail(`${trackId}: incomplete question ${item.q}`);
      if (!['Beginner', 'Intermediate', 'Advanced'].includes(item.level)) fail(`${trackId}: bad level ${item.level} for "${item.q}"`);
      if (seen.has(item.q)) fail(`${trackId}: duplicate question "${item.q}"`);
      seen.add(item.q);
      // Node.js output questions: the first <pre> in the answer must be exactly what Node.js prints.
      if (trackId === 'nodejs' && item.code && /print|output|order/i.test(item.q)) {
        const m = /<pre>([\s\S]*?)<\/pre>/.exec(item.a);
        if (!m) { fail(`${trackId}: output question without a <pre> answer: "${item.q}"`); continue; }
        const unescape = (t) => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
        const real = require('./node-doc-runner.js').runRealNode(item.code);
        const tidy = (t) => t.replace(/\r/g, '').split('\n').map(l => l.trimEnd()).join('\n').trim();
        if (tidy(real.out) !== tidy(unescape(m[1]))) fail(`${trackId}: "${item.q}" answer says ${JSON.stringify(tidy(unescape(m[1])))} but Node.js prints ${JSON.stringify(tidy(real.out))}`);
        else outputQs++;
      }
    }
    console.log(`  ✓ ${trackId}: ${n} questions${outputQs ? ` (${outputQs} output answers checked in Node.js)` : ''}`);
  }

  console.log('Code challenges');
  for (const track of win.TRACKS) {
    const items = printChallenges(track);
    if (!items.length) continue;
    let checked = 0;
    if (track.id === 'javascript' || track.id === 'typescript') {
      for (const { l, q } of items) {
        const res = await runJsWorker({ mode: 'run', code: q.code });
        checks++; checked++;
        if (!res.ok || ws(res.output) !== ws(q.options[q.answer])) fail(`${l.id}: challenge prints ${JSON.stringify(res.output || res.error)}, marked answer is ${JSON.stringify(q.options[q.answer])}`);
      }
    } else if (track.id === 'python' && python) {
      for (const { l, q } of items) {
        const res = runPy(q.code);
        checks++; checked++;
        if (res.status !== 0 || ws(res.out) !== ws(q.options[q.answer])) fail(`${l.id}: challenge prints ${JSON.stringify(res.out || res.err)}, marked answer is ${JSON.stringify(q.options[q.answer])}`);
      }
    } else if (track.id === 'java' && hasJava()) {
      const res = runJavaChallenges(items);
      if (res.error) fail(`java challenges do not compile/run:\n${res.error}`);
      else items.forEach(({ l, q }, i) => {
        checks++; checked++;
        if (ws(res.outputs[i]) !== ws(q.options[q.answer])) fail(`${l.id}: challenge prints ${JSON.stringify(res.outputs[i])}, marked answer is ${JSON.stringify(q.options[q.answer])}\n${q.code}`);
      });
    }
    console.log(checked ? `  ✓ ${track.id}: ${checked} "what does this print" challenges verified` : `  - ${track.id}: ${items.length} challenges (no runtime here to verify)`);
  }

  console.log('Algorithms and Data Structures & Algorithms practice');
  const ids = new Set();
  for (const p of [...win.PROBLEMS, ...win.DsaPractice.problems]) {
    if (ids.has(p.id)) fail(`duplicate problem id ${p.id}`);
    ids.add(p.id);
    checks++;
    const js = await runJsWorker({ mode: 'test', code: p.solution.js, fnName: p.fn.js, tests: p.tests });
    if (!js.ok) fail(`${p.id} [js]: ${js.error}`);
    else js.results.forEach((r, i) => { if (!r.pass) fail(`${p.id} [js] test ${i + 1}: got ${JSON.stringify(r.got ?? r.error)} expected ${JSON.stringify(r.expected)}`); });
    const jsStarter = await runJsWorker({ mode: 'test', code: p.starter.js, fnName: p.fn.js, tests: p.tests });
    if (jsStarter.ok && jsStarter.results.every(r => r.pass)) fail(`${p.id} [js]: starter already passes`);

    if (python) {
      // Compare canonically on the JS side to match the app (JSON round-trip of the result).
      const grade = code => runPy(`${code}
import json
tests = json.loads(${JSON.stringify(JSON.stringify(p.tests))})
print(json.dumps([${p.fn.py}(*t["args"]) for t in tests]))
`);
      const r = grade(p.solution.py);
      if (r.status !== 0) fail(`${p.id} [py]: ${r.err}`);
      else {
        const got = JSON.parse(r.out);
        got.forEach((g, i) => {
          if (JSON.stringify(g) !== JSON.stringify(p.tests[i].expected)) fail(`${p.id} [py] test ${i + 1}: got ${JSON.stringify(g)} expected ${JSON.stringify(p.tests[i].expected)}`);
        });
      }
      const pyStarter = grade(p.starter.py);
      if (pyStarter.status === 0 && JSON.parse(pyStarter.out).every((got, i) =>
        JSON.stringify(got) === JSON.stringify(p.tests[i].expected))) {
        fail(`${p.id} [py]: starter already passes`);
      }
    }
    console.log(`  ✓ ${p.id}`);
  }

  for (const p of [...win.HTML_PROBLEMS, ...win.CSS_PROBLEMS, ...win.NextPractice, ...win.SpringPractice.problems, ...win.ApiPractice, ...win.PostgresPractice, ...win.MongoPractice, ...win.GitPractice.problems, ...win.LinuxPractice.problems, ...win.DockerPractice.problems, ...win.KubernetesPractice.problems, ...win.CloudPractice.problems, ...win.CicdPractice.problems, ...win.JavaPractice.problems, ...win.CsharpPractice.problems, ...win.GoPractice.problems, ...win.ReactPractice.problems, ...win.AngularPractice.problems, ...win.NodePractice.problems, ...win.SystemDesignPractice.problems, ...win.SqlPractice.problems, ...win.PandasPractice.problems, ...win.AiEngineeringPractice.problems, ...win.AiWorkflowsPractice.problems, ...win.TypeScriptPractice.problems, ...win.JavaScriptPractice.problems, ...win.PythonPractice.problems]) {
    if (ids.has(p.id)) fail(`duplicate problem id ${p.id}`);
    ids.add(p.id);
  }
  console.log('Learning paths');
  const goalIds = new Set();
  for (const goal of win.LEARNING_GOALS) {
    checks++;
    if (!goal.id || goalIds.has(goal.id) || !goal.title || !goal.description) fail(`Invalid learning goal ${goal.id}`);
    goalIds.add(goal.id);
    const steps = new Set();
    if (!goal.steps.some(step => step.lessonId) || !goal.steps.some(step => step.problemId)) {
      fail(`${goal.id}: add both lessons and practice`);
    }
    for (const { trackId, lessonId, problemId, language } of goal.steps) {
      const key = lessonId ? `lesson:${lessonId}` : `practice:${problemId}`;
      if (steps.has(key)) fail(`${goal.id}: repeat step ${key}`);
      steps.add(key);
      if (lessonId) {
        const track = win.TRACKS.find(item => item.id === trackId);
        if (problemId || !track?.lessons.some(lesson => lesson.id === lessonId)) fail(`${goal.id}: invalid lesson ${lessonId}`);
      } else if (!ids.has(problemId) || (language && !win.PROBLEMS.find(p => p.id === problemId)?.starter[language])) {
        fail(`${goal.id}: invalid practice problem ${problemId}`);
      }
    }
    console.log(`  ✓ ${goal.title} (${steps.size} steps)`);
  }
  for (const [label, topic, problems] of [
    ['JavaScript', 'javascript', win.JavaScriptPractice.problems],
    ['Next.js', 'nextjs', win.NextPractice],
    ['REST APIs & Microservices', 'api-design', win.ApiPractice],
    ['System Design', 'system-design', win.SystemDesignPractice.problems],
  ]) {
    console.log(label + ' practice');
    for (const p of problems) {
      checks++;
      const run = code => runJsWorker(win.practiceTestPayload(code, p));
      const solution = await run(p.solution[topic]);
      if (!solution.ok) fail(`${p.id}: ${solution.error}`);
      else solution.results.forEach((result, i) => {
        if (!result.pass) fail(`${p.id}: ${p.tests[i].label}: got ${JSON.stringify(result.error ?? result.got)}, expected ${JSON.stringify(result.expected)}`);
      });
      const starter = await run(p.starter[topic]);
      if (!starter.ok || starter.results.every(result => result.pass)) fail(`${p.id}: starter must run and fail at least one check`);
      console.log(`  ✓ ${p.id}`);
    }
  }

  console.log('Spring Boot practice');
  for (const problem of win.SpringPractice.problems) {
    checks++;
    const grade = code => win.SpringPractice.grade(code, problem);
    const solution = grade(problem.solution['spring-boot']);
    if (!solution.ok) fail(`${problem.id}: ${solution.error}`);
    else solution.results.forEach(result => {
      if (!result.pass) fail(`${problem.id}: ${result.label}`);
    });
    const starter = grade(problem.starter['spring-boot']);
    if (!starter.ok || starter.results.every(result => result.pass)) fail(`${problem.id}: starter must run and fail at least one check`);
    console.log(`  ✓ ${problem.id}`);
  }

  console.log('TypeScript practice');
  if (!tsLib) console.log('  - skipped (run npm install to load TypeScript)');
  else {
    const source = fs.readFileSync(path.join(root, 'src', 'workers', 'typescript-check.js'), 'utf8');
    const createCompiler = vm.runInNewContext(source + '\ncreateTypeScriptPracticeCompiler');
    const libDir = path.dirname(require.resolve('typescript'));
    const compile = await createCompiler(tsLib, name => fs.readFileSync(path.join(libDir, name), 'utf8'));
    for (const { id, fnName, contract, tests, solution, starter } of win.TypeScriptPractice.problems) {
      checks++;
      const grade = code => {
        const compiled = compile(code, contract, fnName);
        return compiled.ok ? runJsWorker({ mode: 'test', code: compiled.js, fnName, tests }) : compiled;
      };
      const solved = await grade(solution.typescript);
      if (!solved.ok) fail(`${id}: ${solved.error}`);
      else solved.results.forEach((result, i) => {
        if (!result.pass) fail(`${id}: ${tests[i].label}: got ${JSON.stringify(result.error ?? result.got)}, expected ${JSON.stringify(result.expected)}`);
      });
      const initial = await grade(starter.typescript);
      if (!initial.ok || initial.results.some(result => result.error) || initial.results.every(result => result.pass)) {
        fail(`${id}: starter must compile, run and fail at least one check`);
      }
      console.log(`  ✓ ${id}`);
    }
  }

  const pythonPracticeScript = `
import json, sys
from copy import deepcopy

problem = json.load(sys.stdin)
def grade(code):
    namespace = {"__name__": "__main__"}
    exec(code, namespace)
    solve = namespace[problem["fnName"]]
    return [solve(*deepcopy(test["args"])) for test in problem["tests"]]

print(json.dumps([grade(problem["solution"]), grade(problem["starter"])]))
`;
  for (const [name, topic, problems] of [
    ['Python', 'python', win.PythonPractice.problems],
    ['AI Engineering', 'ai-engineering', win.AiEngineeringPractice.problems],
    ['AI Agents & Workflows', 'ai-workflows', win.AiWorkflowsPractice.problems],
  ]) {
    console.log(name + ' practice');
    if (!python) {
      console.log('  - skipped (no Python installed)');
      continue;
    }
    for (const problem of problems) {
      checks++;
      const { id, tests, solution, starter } = problem;
      const reference = win.pythonPracticeTestPayload(solution[topic], problem);
      const incomplete = win.pythonPracticeTestPayload(starter[topic], problem);
      const input = JSON.stringify({ fnName: reference.fnName, tests, solution: reference.code, starter: incomplete.code });
      const result = spawnSync(python, ['-I', '-X', 'utf8', '-c', pythonPracticeScript], { input, encoding: 'utf8', timeout: 20000 });
      if (result.status !== 0) {
        fail(`${id}: ${result.error ?? result.stderr}`);
        continue;
      }
      const [solved, initial] = JSON.parse(result.stdout);
      const matches = (got, expected) => JSON.stringify(got) === JSON.stringify(expected);
      tests.forEach(({ label, expected }, i) => {
        if (!matches(solved[i], expected)) fail(`${id}: ${label}: got ${JSON.stringify(solved[i])}, expected ${JSON.stringify(expected)}`);
      });
      if (tests.every(({ expected }, i) => matches(initial[i], expected))) fail(`${id}: starter already passes`);
      console.log(`  ✓ ${id}`);
    }
  }

  console.log('pandas practice');
  if (!hasPandas) console.log('  - skipped (install pandas with python -m pip install pandas==2.2.3)');
  else {
    const source = fs.readFileSync(path.join(root, 'src', 'workers', 'pandas-check.js'), 'utf8');
    const checker = vm.runInNewContext(source + '\nPANDAS_CHECK');
    const script = checker + `
import sys

problem = json.load(sys.stdin)
def grade(code):
    namespace = {"__name__": "__main__"}
    exec(code, namespace)
    return [json.loads(check_pandas(namespace, problem["fnName"], json.dumps(test["args"])))
            for test in problem["tests"]]

print(json.dumps([grade(problem["solution"]), grade(problem["starter"])]))
`;
    for (const { id, fnName, tests, solution, starter } of win.PandasPractice.problems) {
      checks++;
      const input = JSON.stringify({ fnName, tests, solution: solution.pandas, starter: starter.pandas });
      const result = spawnSync(python, ['-I', '-X', 'utf8', '-c', script], { input, encoding: 'utf8', timeout: 20000 });
      if (result.status !== 0) {
        fail(`${id}: ${result.error ?? result.stderr}`);
        continue;
      }
      const [solved, initial] = JSON.parse(result.stdout);
      const matches = (got, expected) => JSON.stringify(got) === JSON.stringify(expected);
      tests.forEach(({ label, expected }, i) => {
        if (!matches(solved[i], expected)) fail(`${id}: ${label}: got ${JSON.stringify(solved[i])}, expected ${JSON.stringify(expected)}`);
      });
      if (tests.every(({ expected }, i) => matches(initial[i], expected))) fail(`${id}: starter already passes`);
      console.log(`  ✓ ${id}`);
    }
  }

  console.log('SQL practice');
  const initSqlJs = require('sql.js');
  const sqlite = await initSqlJs();
  const sqliteChecker = fs.readFileSync(path.join(root, 'src', 'workers', 'sqlite-check.js'), 'utf8');
  const checkSqlite = vm.runInNewContext(sqliteChecker + '\ncheckSqlite');
  for (const problem of win.SqlPractice.problems) {
    checks++;
    const grade = code => checkSqlite(sqlite, code, problem);
    const solution = grade(problem.solution.sql);
    for (const result of solution.results) {
      if (!result.pass) fail(`${problem.id}: ${result.label}: got ${JSON.stringify(result.error ?? result.got)}, expected ${JSON.stringify(result.expected)}`);
    }
    const starter = grade(problem.starter.sql);
    if (starter.results.some(result => result.error) || starter.results.every(result => result.pass)) {
      fail(`${problem.id}: starter must run and fail at least one check`);
    }
    console.log(`  ✓ ${problem.id}`);
  }

  console.log('PostgreSQL practice');
  const { PGlite } = require('@electric-sql/pglite');
  const postgresChecker = fs.readFileSync(path.join(root, 'src', 'workers', 'postgres-check.js'), 'utf8');
  const checkPostgres = vm.runInNewContext(postgresChecker + '\ncheckPostgres');
  for (const problem of win.PostgresPractice) {
    checks++;
    const grade = code => checkPostgres(() => PGlite.create(), code, problem);
    const solution = await grade(problem.solution.postgresql);
    for (const result of solution.results) {
      if (!result.pass) fail(`${problem.id}: ${result.label}: got ${JSON.stringify(result.error ?? result.got)}, expected ${JSON.stringify(result.expected)}`);
    }
    const starter = await grade(problem.starter.postgresql);
    if (starter.results.some(result => result.error) || starter.results.every(result => result.pass)) {
      fail(`${problem.id}: starter must run and fail at least one check`);
    }
    console.log(`  ✓ ${problem.id}`);
  }

  console.log('MongoDB practice');
  const mingo = require('mingo');
  const mongoChecker = fs.readFileSync(path.join(root, 'src', 'workers', 'mongo-check.js'), 'utf8');
  const checkMongo = vm.runInNewContext(mongoChecker + '\ncheckMongo', { structuredClone });
  for (const problem of win.MongoPractice) {
    checks++;
    const grade = code => checkMongo(mingo, code, problem);
    const solution = grade(problem.solution.mongodb);
    if (!solution.ok) fail(`${problem.id}: ${solution.error}`);
    else for (const result of solution.results) {
      if (!result.pass) fail(`${problem.id}: ${result.label}: got ${JSON.stringify(result.error ?? result.got)}, expected ${JSON.stringify(result.expected)}`);
    }
    const starter = grade(problem.starter.mongodb);
    if (!starter.ok || starter.results.some(result => result.error) || starter.results.every(result => result.pass)) {
      fail(`${problem.id}: starter must run and fail at least one check`);
    }
    console.log(`  ✓ ${problem.id}`);
  }

  console.log('Git practice');
  for (const problem of win.GitPractice.problems) {
    checks++;
    const solution = win.GitPractice.grade(problem.solution.git, problem);
    if (!solution.ok) fail(`${problem.id}: ${solution.error}`);
    else for (const result of solution.results) {
      if (!result.pass) fail(`${problem.id}: ${result.label}`);
    }
    const starter = win.GitPractice.grade(problem.starter.git, problem);
    if (!starter.ok || starter.results.every(result => result.pass)) {
      fail(`${problem.id}: starter must run and fail at least one check`);
    }
    console.log(`  ✓ ${problem.id}`);
  }

  console.log('Linux & Bash practice');
  for (const problem of win.LinuxPractice.problems) {
    checks++;
    const solution = win.LinuxPractice.grade(problem.solution.linux, problem);
    if (!solution.ok) fail(`${problem.id}: ${solution.error}`);
    else for (const result of solution.results) {
      if (!result.pass) fail(`${problem.id}: ${result.label}: got ${JSON.stringify(result.got)}, expected ${JSON.stringify(result.expected)}`);
    }
    const starter = win.LinuxPractice.grade(problem.starter.linux, problem);
    if (!starter.ok || starter.results.every(result => result.pass)) {
      fail(`${problem.id}: starter must run and fail at least one check`);
    }
    console.log(`  ✓ ${problem.id}`);
  }

  console.log('Docker practice');
  for (const problem of win.DockerPractice.problems) {
    checks++;
    const solution = win.DockerPractice.grade(problem.solution.docker, problem);
    if (!solution.ok) fail(`${problem.id}: ${solution.error}`);
    else for (const result of solution.results) {
      if (!result.pass) fail(`${problem.id}: ${result.label}`);
    }
    const starter = win.DockerPractice.grade(problem.starter.docker, problem);
    if (!starter.ok || starter.results.every(result => result.pass)) {
      fail(`${problem.id}: starter must parse and fail at least one check`);
    }
    console.log(`  ✓ ${problem.id}`);
  }

  console.log('Kubernetes practice');
  for (const problem of win.KubernetesPractice.problems) {
    checks++;
    const solution = win.KubernetesPractice.grade(problem.solution.kubernetes, problem);
    if (!solution.ok) fail(`${problem.id}: ${solution.error}`);
    else for (const result of solution.results) {
      if (!result.pass) fail(`${problem.id}: ${result.label}`);
    }
    const starter = win.KubernetesPractice.grade(problem.starter.kubernetes, problem);
    if (!starter.ok || starter.results.every(result => result.pass)) {
      fail(`${problem.id}: starter must parse and fail at least one check`);
    }
    console.log(`  ✓ ${problem.id}`);
  }

  console.log('AWS & Azure practice');
  for (const problem of win.CloudPractice.problems) {
    checks++;
    const solution = win.CloudPractice.grade(problem.solution.cloud, problem);
    if (!solution.ok) fail(`${problem.id}: ${solution.error}`);
    else for (const result of solution.results) {
      if (!result.pass) fail(`${problem.id}: ${result.label}`);
    }
    const starter = win.CloudPractice.grade(problem.starter.cloud, problem);
    if (!starter.ok || starter.results.every(result => result.pass)) {
      fail(`${problem.id}: starter must parse and fail at least one check`);
    }
    console.log(`  ✓ ${problem.id}`);
  }

  console.log('CI/CD practice');
  for (const problem of win.CicdPractice.problems) {
    checks++;
    const solution = win.CicdPractice.grade(problem.solution.cicd, problem);
    if (!solution.ok) fail(`${problem.id}: ${solution.error}`);
    else for (const result of solution.results) {
      if (!result.pass) fail(`${problem.id}: ${result.label}`);
    }
    const starter = win.CicdPractice.grade(problem.starter.cicd, problem);
    if (!starter.ok || starter.results.every(result => result.pass)) {
      fail(`${problem.id}: starter must parse and fail at least one check`);
    }
    console.log(`  ✓ ${problem.id}`);
  }

  console.log('Java practice');
  const javaPractice = win.JavaPractice;
  const javaSnippets = [];
  for (const problem of javaPractice.problems) {
    checks++;
    for (const variant of ['solution', 'starter']) {
      const code = problem[variant].java;
      const result = javaPractice.grade(code, problem);
      if (!result.ok) {
        fail(`${problem.id} ${variant}: ${result.error}`);
        continue;
      }
      if (variant === 'solution') {
        for (const check of result.results) {
          if (!check.pass) fail(`${problem.id}: ${check.label}: got ${JSON.stringify(check.error ?? check.got)}, expected ${JSON.stringify(check.expected)}`);
        }
      } else if (result.results.every(check => check.pass)) {
        fail(`${problem.id}: starter must fail at least one check`);
      }
      const body = problem.tests.map(test => {
        const call = javaPractice.invocation(problem, test, true);
        const expected = javaPractice.javaValue(problem.returnType, test.expected);
        return `try { System.out.print(Objects.equals(${call}, ${expected}) ? "1" : "0"); } catch (RuntimeException e) { System.out.print("E"); }`;
      });
      const snippet = `${problem.signature} {\n${code}\n}\nLocale.setDefault(Locale.ROOT);\n${body.join('\n')}`;
      javaSnippets.push({
        id: problem.id + ' ' + variant, q: { code: snippet },
        expected: result.results.map(check => check.pass ? '1' : check.error ? 'E' : '0').join(''),
      });
    }
    console.log(`  ✓ ${problem.id}`);
  }
  if (hasJava()) {
    const native = runJavaChallenges(javaSnippets);
    if (native.error) fail(`Java practice did not compile or run with the JDK:\n${native.error}`);
    else {
      const mismatches = javaSnippets.flatMap(({ id, expected }, i) => native.outputs[i] === expected
        ? [] : [`${id}: JDK got ${native.outputs[i]}, browser checks got ${expected}`]);
      mismatches.forEach(fail);
      if (!mismatches.length) console.log(`  - JDK matched the browser checks for ${javaSnippets.length} Java practice submissions`);
    }
  } else console.log('  - Java practice JDK comparison skipped (javac and java unavailable)');

  console.log('C# & .NET practice');
  const csharpPractice = win.CsharpPractice;
  const csharpSubmissions = [];
  for (const problem of csharpPractice.problems) {
    checks++;
    for (const variant of ['solution', 'starter']) {
      const code = problem[variant].csharp;
      const result = csharpPractice.grade(code, problem);
      if (!result.ok) {
        fail(`${problem.id} ${variant}: ${result.error}`);
        continue;
      }
      if (variant === 'solution') {
        for (const check of result.results) {
          if (!check.pass) fail(`${problem.id}: ${check.label}: got ${JSON.stringify(check.error ?? check.got)}, expected ${JSON.stringify(check.expected)}`);
        }
      } else if (result.results.every(check => check.pass)) {
        fail(`${problem.id}: starter must fail at least one check`);
      }
      const body = problem.tests.map(test => {
        const call = csharpPractice.invocation(problem, test);
        const expected = csharpPractice.csharpValue(problem.returnType, test.expected);
        return `try { result.Append(object.Equals(${call}, ${expected}) ? '1' : '0'); } catch (Exception) { result.Append('E'); }`;
      });
      csharpSubmissions.push({
        id: problem.id + ' ' + variant, method: `${problem.signature} {\n${code}\n}`, body: body.join('\n'),
        expected: result.results.map(check => check.pass ? '1' : check.error ? 'E' : '0').join(''),
      });
    }
    console.log(`  ✓ ${problem.id}`);
  }
  const nativeCsharp = runCsharpPractice(csharpSubmissions);
  if (nativeCsharp.skipped) console.log('  - C# practice .NET comparison skipped (PowerShell 7 unavailable)');
  else if (nativeCsharp.error) fail(`C# practice did not compile or run with .NET:\n${nativeCsharp.error}`);
  else {
    const mismatches = csharpSubmissions.flatMap(({ id, expected }, i) => nativeCsharp.outputs[i] === expected
      ? [] : [`${id}: .NET got ${nativeCsharp.outputs[i]}, browser checks got ${expected}`]);
    mismatches.forEach(fail);
    if (!mismatches.length) console.log(`  - .NET matched the browser checks for ${csharpSubmissions.length} C# practice submissions`);
  }

  console.log('Go practice');
  const goPractice = win.GoPractice;
  const goSubmissions = [];
  for (const problem of goPractice.problems) {
    checks++;
    for (const variant of ['solution', 'starter']) {
      const code = problem[variant].golang;
      const result = goPractice.grade(code, problem);
      if (!result.ok) {
        fail(`${problem.id} ${variant}: ${result.error}`);
        continue;
      }
      if (variant === 'solution') {
        for (const check of result.results) {
          if (!check.pass) fail(`${problem.id}: ${check.label}: got ${JSON.stringify(check.error ?? check.got)}, expected ${JSON.stringify(check.expected)}`);
        }
      } else if (result.results.every(check => check.pass)) {
        fail(`${problem.id}: starter must fail at least one check`);
      }
      const name = 'submission' + goSubmissions.length;
      const calls = problem.tests.map(test => {
        const call = goPractice.invocation(problem, test).replace(problem.name, name);
        const expected = goPractice.goValue(problem.returnType, test.expected);
        return `check(func() any { return ${call} }, ${expected})`;
      });
      goSubmissions.push({
        id: problem.id + ' ' + variant,
        method: `${problem.signature.replace(problem.name, name)} {\n${code}\n}`,
        body: `fmt.Println(${calls.join(' + ')})`,
        expected: result.results.map(check => check.pass ? '1' : check.error ? 'E' : '0').join(''),
      });
    }
    console.log(`  ✓ ${problem.id}`);
  }
  const nativeGo = runGoPractice(goSubmissions);
  if (nativeGo.skipped) console.log('  - Go practice compiler comparison skipped (Go unavailable)');
  else if (nativeGo.error) fail(`Go practice did not compile or run:\n${nativeGo.error}`);
  else {
    const mismatches = goSubmissions.flatMap(({ id, expected }, i) => nativeGo.outputs[i] === expected
      ? [] : [`${id}: Go got ${nativeGo.outputs[i]}, browser checks got ${expected}`]);
    mismatches.forEach(fail);
    if (!mismatches.length) console.log(`  - Go compiler matched the browser checks for ${goSubmissions.length} Go practice submissions`);
  }

  console.log('React practice');
  for (const problem of win.ReactPractice.problems) {
    checks++;
    const solution = await runReactPractice(problem.solution.react, problem.tests);
    if (solution.error) fail(`${problem.id}: ${solution.error}`);
    else for (const check of solution.results) {
      if (!check.pass) fail(`${problem.id}: ${check.label}: got ${JSON.stringify(check.error ?? check.got)}, expected ${JSON.stringify(check.expected)}`);
    }
    const starter = await runReactPractice(problem.starter.react, problem.tests);
    if (starter.error || starter.results.some(check => check.error) || starter.results.every(check => check.pass)) {
      fail(`${problem.id}: starter must render and fail at least one check${starter.error ? ': ' + starter.error : ''}`);
    }
    console.log(`  ✓ ${problem.id}`);
  }

  console.log('Angular practice');
  {
    const problems = win.AngularPractice.problems;
    const submissions = problems.flatMap(problem => ['solution', 'starter'].map(variant => ({
      code: problem[variant].angular, tests: problem.tests,
    })));
    checks += problems.length;
    const run = spawnSync(process.execPath, [path.join(__dirname, 'angular-practice-runner.js')], {
      input: JSON.stringify(submissions), encoding: 'utf8', timeout: 60000,
    });
    if (run.status !== 0) {
      fail(`Angular practice runner failed: ${run.stderr || run.error?.message || run.status}`);
    } else {
      const results = JSON.parse(run.stdout);
      for (const [i, problem] of problems.entries()) {
        const [solution, starter] = results.slice(i * 2, i * 2 + 2);
        if (solution.error) fail(`${problem.id}: ${solution.error}`);
        else for (const check of solution.results) {
          if (!check.pass) fail(`${problem.id}: ${check.label}: got ${JSON.stringify(check.error ?? check.got)}, expected ${JSON.stringify(check.expected)}`);
        }
        if (starter.error || starter.results.some(check => check.error) || starter.results.every(check => check.pass)) {
          fail(`${problem.id}: starter must render and fail at least one check${starter.error ? ': ' + starter.error : ''}`);
        }
        console.log(`  ✓ ${problem.id}`);
      }
    }
  }

  console.log('Node.js practice');
  for (const problem of win.NodePractice.problems) {
    checks++;
    for (const variant of ['solution', 'starter']) {
      const payload = win.practiceTestPayload(problem[variant].nodejs, problem);
      const browser = await runNodeShim(payload);
      if (!browser.ok) {
        fail(`${problem.id} ${variant}: ${browser.error}`);
        continue;
      }
      for (const [i, test] of problem.tests.entries()) {
        const result = browser.results[i];
        const native = runRealNodePractice(payload.code, test.args);
        const same = !native.error && !result.error && isDeepStrictEqual(native.got, structuredClone(result.got));
        if (!same) {
          fail(`${problem.id} ${variant}, ${test.label}: Node.js got ${JSON.stringify(native.error ?? native.got)}, browser got ${JSON.stringify(result.error ?? result.got)}`);
        }
        if (variant === 'solution' && !result.pass) {
          fail(`${problem.id}: ${test.label}: got ${JSON.stringify(result.error ?? result.got)}, expected ${JSON.stringify(test.expected)}`);
        }
      }
      if (variant === 'starter' && browser.results.every(result => result.pass)) {
        fail(`${problem.id}: starter must fail at least one check`);
      }
    }
    console.log(`  ✓ ${problem.id}`);
  }

  console.log('Interview bank');
  for (const role of win.INTERVIEW_ROLES) {
    checks++;
    if (!role.questions || role.questions.length < 6) fail(`${role.id}: needs at least 6 questions`);
    for (const q of role.questions) if (!q.q || !q.answer || !(q.keywords && q.keywords.length)) fail(`${role.id}: incomplete question ${q.q}`);
    console.log(`  ✓ ${role.id} (${role.questions.length} questions)`);
  }

  if (!python) console.log('\n(Python not found — Python content was not executed.)');
  cleanupAngular();
  console.log(`\n${checks} items checked, ${failures} failure(s).`);
  process.exit(failures ? 1 : 0);
})();
