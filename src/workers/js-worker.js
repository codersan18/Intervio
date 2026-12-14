// Runs user JavaScript in an isolated worker. The page terminates the worker on timeout.
function fmt(v) {
  if (typeof v === 'string') return v;
  if (v === undefined) return 'undefined';
  if (typeof v === 'number') return Object.is(v, -0) ? '-0' : String(v);   // NaN, Infinity
  if (typeof v === 'bigint') return v + 'n';
  if (typeof v === 'symbol') return v.toString();
  if (typeof v === 'function') return `[Function ${v.name || 'anonymous'}]`;
  if (v instanceof Error) return `${v.name}: ${v.message}`;
  try {
    if (v instanceof Map) return `Map(${v.size}) ${JSON.stringify([...v])}`;
    if (v instanceof Set) return `Set(${v.size}) ${JSON.stringify([...v])}`;
    return JSON.stringify(v);
  } catch (_) { return String(v); }
}

function deepEqual(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

self.onmessage = async (e) => {
  const { mode, code, fnName, tests } = e.data;
  const logs = [];
  const push = (prefix) => (...args) => logs.push(prefix + args.map(fmt).join(' '));
  const con = { log: push(''), info: push(''), debug: push(''), warn: push('⚠ '), error: push('✖ '), table: push('') };

  // Track pending timers so `setTimeout` examples finish before we report output.
  let pending = 0;
  const realSetTimeout = self.setTimeout.bind(self);
  const timers = new Set();
  const trackedSetTimeout = (fn, ms, ...a) => {
    pending++;
    const id = realSetTimeout(() => {
      timers.delete(id);
      pending--;
      try { fn(...a); } catch (err) { logs.push('✖ Uncaught ' + fmt(err)); }
    }, ms);
    timers.add(id);
    return id;
  };
  // A cleared timer will never fire, so stop waiting for it.
  const trackedClearTimeout = (id) => {
    if (timers.delete(id)) { pending--; self.clearTimeout(id); }
  };

  try {
    if (mode === 'run') {
      const runner = new Function('console', 'setTimeout', 'clearTimeout', `return (async () => {\n${code}\n})();`);
      await runner(con, trackedSetTimeout, trackedClearTimeout);
      while (pending > 0) await new Promise(r => realSetTimeout(r, 10));
      self.postMessage({ ok: true, output: logs.join('\n') });
      return;
    }

    const factory = new Function('console', 'setTimeout', 'clearTimeout',
      `${code}\n;return (typeof ${fnName} === 'function') ? ${fnName} : undefined;`);
    const fn = factory(con, trackedSetTimeout, trackedClearTimeout);
    if (!fn) throw new Error(`Function "${fnName}" was not found. Keep the function name from the starter code.`);
    const results = [];
    for (const t of tests) {
      const args = JSON.parse(JSON.stringify(t.args));
      try {
        let got = fn(...args);
        if (got && typeof got.then === 'function') got = await got;
        results.push({ pass: deepEqual(got, t.expected), got: got === undefined ? null : got, expected: t.expected, args: t.args });
      } catch (err) {
        results.push({ pass: false, error: fmt(err), expected: t.expected, args: t.args });
      }
    }
    self.postMessage({ ok: true, output: logs.join('\n'), results });
  } catch (err) {
    self.postMessage({ ok: false, output: logs.join('\n'), error: fmt(err) });
  }
};
