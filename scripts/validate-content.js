// Verifies all built-in content: every lesson solution must print exactly its `expected` output,
// every problem solution must pass all its tests, and every starter must NOT already pass.
// JavaScript runs through the real worker (src/workers/js-worker.js); Python runs with local CPython if available.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { spawnSync } = require('child_process');

const root = path.join(__dirname, '..');
const win = {};
for (const f of ['lessons.js', 'problems.js', 'interview-bank.js']) {
  vm.runInNewContext(fs.readFileSync(path.join(root, 'src', 'data', f), 'utf8'), { window: win });
}
const workerSrc = fs.readFileSync(path.join(root, 'src', 'workers', 'js-worker.js'), 'utf8');

function runJsWorker(payload) {
  return new Promise((resolve) => {
    const ctx = { setTimeout, JSON, Promise, Map, Set, Error };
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

function runPy(code) {
  const r = spawnSync(python, ['-I', '-c', code], { encoding: 'utf8', timeout: 20000 });
  return { out: r.stdout, err: r.stderr, status: r.status };
}

(async () => {
  console.log('Lessons');
  for (const track of win.TRACKS) {
    for (const l of track.lessons) {
      for (const field of ['id', 'title', 'body', 'code', 'exercise']) if (!l[field]) fail(`${l.id}: missing ${field}`);
      const ex = l.exercise;
      checks++;
      if (track.lang === 'js') {
        const sol = await runJsWorker({ mode: 'run', code: ex.solution });
        if (!sol.ok || normalize(sol.output) !== normalize(ex.expected)) fail(`${l.id}: solution output ${JSON.stringify(sol.output || sol.error)} ≠ expected ${JSON.stringify(ex.expected)}`);
        const ex1 = await runJsWorker({ mode: 'run', code: l.code });
        if (!ex1.ok) fail(`${l.id}: example code errors: ${ex1.error}`);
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

  console.log('Problems');
  const ids = new Set();
  for (const p of win.PROBLEMS) {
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
      const code = `${p.solution.py}
import json
tests = json.loads(${JSON.stringify(JSON.stringify(p.tests))})
print(json.dumps([${p.fn.py}(*t["args"]) for t in tests]))
`;
      const r = runPy(code);
      if (r.status !== 0) fail(`${p.id} [py]: ${r.err}`);
      else {
        const got = JSON.parse(r.out);
        got.forEach((g, i) => {
          if (JSON.stringify(g) !== JSON.stringify(p.tests[i].expected)) fail(`${p.id} [py] test ${i + 1}: got ${JSON.stringify(g)} expected ${JSON.stringify(p.tests[i].expected)}`);
        });
      }
    }
    console.log(`  ✓ ${p.id}`);
  }

  console.log('Interview bank');
  for (const role of win.INTERVIEW_ROLES) {
    checks++;
    if (!role.questions || role.questions.length < 6) fail(`${role.id}: needs at least 6 questions`);
    for (const q of role.questions) if (!q.q || !q.answer || !(q.keywords && q.keywords.length)) fail(`${role.id}: incomplete question ${q.q}`);
    console.log(`  ✓ ${role.id} (${role.questions.length} questions)`);
  }

  if (!python) console.log('\n(Python not found — Python content was not executed.)');
  console.log(`\n${checks} items checked, ${failures} failure(s).`);
  process.exit(failures ? 1 : 0);
})();
