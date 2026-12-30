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

function deepEqual(a, b, unorderedObjectKeys) {
  const sortObjectKeys = (_, value) => {
    if (!unorderedObjectKeys || !value || Object.getPrototypeOf(value) !== Object.prototype) return value;
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, value[key]]));
  };
  return JSON.stringify(a, sortObjectKeys) === JSON.stringify(b, sortObjectKeys);
}

self.onmessage = async (e) => {
  const { mode, code, fnName, tests, unorderedObjectKeys } = e.data;
  const logs = [];
  let indent = '';
  const push = (prefix) => (...args) => logs.push(indent + prefix + args.map(fmt).join(' '));
  const counts = {}, times = {};
  const con = {
    log: push(''), info: push(''), debug: push(''), dir: push(''), warn: push('⚠ '), error: push('✖ '),
    table: (data) => {
      if (!data || typeof data !== 'object') return push('')(data);
      const rows = Object.entries(data);
      const cols = [...new Set(rows.flatMap(([, r]) => (r && typeof r === 'object' ? Object.keys(r) : ['Values'])))];
      const head = ['(index)', ...cols];
      const body = rows.map(([k, r]) => [k, ...cols.map(c => (r && typeof r === 'object' ? (c in r ? fmt(r[c]) : '') : (c === 'Values' ? fmt(r) : '')))]);
      const w = head.map((h, i) => Math.max(String(h).length, ...body.map(b => String(b[i]).length)));
      const line = (cells) => '│ ' + cells.map((c, i) => String(c).padEnd(w[i])).join(' │ ') + ' │';
      [line(head), '├' + w.map(n => '─'.repeat(n + 2)).join('┼') + '┤', ...body.map(line)].forEach(l => logs.push(indent + l));
    },
    group: (...a) => { if (a.length) push('')(...a); indent += '  '; },
    groupCollapsed: (...a) => { if (a.length) push('')(...a); indent += '  '; },
    groupEnd: () => { indent = indent.slice(2); },
    count: (label = 'default') => { counts[label] = (counts[label] || 0) + 1; push('')(`${label}: ${counts[label]}`); },
    countReset: (label = 'default') => { counts[label] = 0; },
    time: (label = 'default') => { times[label] = performance.now(); },
    timeLog: (label = 'default') => push('')(`${label}: ${(performance.now() - (times[label] ?? performance.now())).toFixed(3)} ms`),
    timeEnd: (label = 'default') => { push('')(`${label}: ${(performance.now() - (times[label] ?? performance.now())).toFixed(3)} ms`); delete times[label]; },
    assert: (cond, ...a) => { if (!cond) push('✖ Assertion failed: ')(...a); },
    trace: push('Trace: '),
    clear: () => { logs.length = 0; },
  };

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
        results.push({ pass: deepEqual(got, t.expected, unorderedObjectKeys), got: got === undefined ? null : got, expected: t.expected, args: t.args });
      } catch (err) {
        results.push({ pass: false, error: fmt(err), expected: t.expected, args: t.args });
      }
    }
    self.postMessage({ ok: true, output: logs.join('\n'), results });
  } catch (err) {
    self.postMessage({ ok: false, output: logs.join('\n'), error: fmt(err) });
  }
};
