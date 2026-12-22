(() => {
  const test = (label, args, expected) => ({ label, args, expected });

  function exercise(id, title, difficulty, tags, signature, instructions, hint, fixture, starter, solution, harness, tests) {
    const program = body => 'function ' + signature + ' {\n' + body.replace(/^\n/, '').trimEnd() + '\n}';
    return {
      id: 'javascript-' + id, title, difficulty, tags, hint, fixture, harness: harness.trim(), tests,
      description: '<p>Complete <code>' + signature + '</code>.</p><p>' + instructions + '</p>',
      starter: { javascript: program(starter) }, solution: { javascript: program(solution) },
    };
  }

  const problems = [
    exercise('options-defaults', 'Keep explicit values when applying defaults', 'Easy', ['Objects', 'Nullish coalescing'],
      'resolveOptions(overrides)',
      'Return a fresh object with only <code>pageSize</code>, <code>showArchived</code>, and <code>label</code>. Their defaults are <code>20</code>, <code>true</code>, and <code>"All items"</code>. Use a default for missing, null, or undefined values. Keep explicit zero, false, and empty strings. Treat missing or null overrides as an empty object.',
      'Use the optional chaining operator to read overrides and the nullish coalescing operator to apply each default.',
      'Input { pageSize: 0, showArchived: false, label: "" }\nExpected { pageSize: 0, showArchived: false, label: "" }',
      `
  return {
    pageSize: overrides?.pageSize || 20,
    showArchived: overrides?.showArchived || true,
    label: overrides?.label || "All items",
  };`,
      `
  return {
    pageSize: overrides?.pageSize ?? 20,
    showArchived: overrides?.showArchived ?? true,
    label: overrides?.label ?? "All items",
  };`,
      `
function checkPractice(...args) {
  const overrides = args[0];
  const before = JSON.stringify(overrides);
  const result = resolveOptions(...args);
  return [result.pageSize, result.showArchived, result.label, Object.keys(result).sort(),
    result !== overrides && JSON.stringify(overrides) === before];
}`, [
        test('Keeps all explicit falsy values', [{ pageSize: 0, showArchived: false, label: '' }], [0, false, '', ['label', 'pageSize', 'showArchived'], true]),
        test('Uses defaults for null and missing fields and ignores extras', [{ pageSize: null, label: 'Recent', debug: true }], [20, true, 'Recent', ['label', 'pageSize', 'showArchived'], true]),
        test('Uses defaults for null overrides', [null], [20, true, 'All items', ['label', 'pageSize', 'showArchived'], true]),
        test('Uses defaults when called with no argument', [], [20, true, 'All items', ['label', 'pageSize', 'showArchived'], true]),
      ]),
    exercise('group-tags', 'Index items by tag with a Map', 'Easy', ['Arrays', 'Map', 'Set'],
      'groupTags(items)',
      'Each item has a unique string <code>id</code> and an array of tag strings. Trim and lowercase each tag, discard blank tags, and index each item only once per tag. Return a Map with tags in first-appearance order and ID arrays in input order.',
      'Normalize and deduplicate each item’s tags before appending the ID to the corresponding Map entry.',
      'Input [{ id: "a", tags: [" JS ", "js", "UI"] }, { id: "b", tags: ["ui"] }]\nExpected Map entries [["js", ["a"]], ["ui", ["a", "b"]]]',
      `  return new Map();`,
      `
  const byTag = new Map();
  for (const { id, tags } of items) {
    const normalized = new Set(tags.map(tag => tag.trim().toLowerCase()));
    for (const tag of normalized) {
      if (!tag) continue;
      if (!byTag.has(tag)) byTag.set(tag, []);
      byTag.get(tag).push(id);
    }
  }
  return byTag;`,
      `
function checkPractice(items) {
  const byTag = groupTags(items);
  return byTag instanceof Map ? [...byTag.entries()] : null;
}`, [
        test('Normalizes tags and deduplicates per item', [[{ id: 'a', tags: [' JS ', 'js', 'UI'] }, { id: 'b', tags: ['ui'] }]], [['js', ['a']], ['ui', ['a', 'b']]]),
        test('Keeps first-appearance and item order', [[{ id: 'b', tags: ['Z', 'A'] }, { id: 'a', tags: ['a', 'z', 'C'] }]], [['z', ['b', 'a']], ['a', ['b', 'a']], ['c', ['a']]]),
        test('Discards blank tags and handles empty tag arrays', [[{ id: 'a', tags: ['  ', '\t', ' Map '] }, { id: 'b', tags: [] }]], [['map', ['a']]]),
        test('Returns an empty Map for empty input', [[]], []),
      ]),
    exercise('memoize-unary', 'Memoize a function with a closure', 'Medium', ['Closures', 'Map', 'Identity'],
      'memoizeUnary(fn)',
      'Return a function that calls <code>fn</code> at most once for each argument value and reuses its result. Cache undefined and other falsy results. Compare objects by reference and keep each wrapper’s cache independent.',
      'Create a new Map in the outer function. Check for a cached key with has() so an undefined result still counts as cached.',
      'Calls with arguments 7, "7", and 7 should invoke the original function twice. Two distinct objects use separate entries, even if their properties match.',
      `  return value => fn(value);`,
      `
  const cache = new Map();
  return value => {
    if (!cache.has(value)) cache.set(value, fn(value));
    return cache.get(value);
  };`,
      `
function checkPractice(calls, output) {
  const objects = new Map();
  let invocations = 0;
  const original = () => {
    invocations++;
    if (output === "count") return invocations;
    if (output === "zero") return 0;
  };
  const wrappers = [memoizeUnary(original), memoizeUnary(original)];
  return calls.map(([wrapper, kind, key]) => {
    if (kind === "ref" && !objects.has(key)) objects.set(key, { label: "same contents" });
    const result = wrappers[wrapper](kind === "ref" ? objects.get(key) : key);
    return [result === undefined ? "undefined" : result, invocations];
  });
}`, [
        test('Keeps number and string keys separate', [[[0, 'value', 7], [0, 'value', '7'], [0, 'value', 7]], 'count'], [[1, 1], [2, 2], [1, 2]]),
        test('Distinguishes separate objects with matching properties', [[[0, 'ref', 'a'], [0, 'ref', 'b'], [0, 'ref', 'a']], 'count'], [[1, 1], [2, 2], [1, 2]]),
        test('Caches undefined results', [[[0, 'value', 'a'], [0, 'value', 'a']], 'undefined'], [['undefined', 1], ['undefined', 1]]),
        test('Caches zero and keeps wrappers independent', [[[0, 'value', 'a'], [1, 'value', 'a'], [0, 'value', 'a']], 'zero'], [[0, 1], [0, 2], [0, 2]]),
      ]),
    exercise('event-subscriptions', 'Manage event subscriptions', 'Medium', ['Callbacks', 'Events', 'Closures'],
      'createEmitter()',
      'Return an object with <code>subscribe(listener)</code> and <code>emit(value)</code>. Subscribe returns an unsubscribe function for that registration. Emit calls listeners synchronously in subscription order using a snapshot taken at the start. Registering the same function twice creates two independent subscriptions. Unsubscribing more than once has no additional effect.',
      'Store one entry per subscription, even for the same callback. Copy the entries before invoking listeners.',
      'If listener A unsubscribes listener B during the first emit, both receive that event. Only A receives the next one.',
      `
  return {
    subscribe() { return () => {}; },
    emit() {},
  };`,
      `
  const subscriptions = new Set();
  return {
    subscribe(listener) {
      const registration = { listener };
      subscriptions.add(registration);
      return () => { subscriptions.delete(registration); };
    },
    emit(value) {
      for (const { listener } of [...subscriptions]) listener(value);
    },
  };`,
      `
function checkPractice(actions) {
  const emitter = createEmitter();
  const listeners = new Map();
  const subscriptions = new Map();
  const seen = [];
  function subscribe(id, label, remove, add) {
    if (!listeners.has(label)) {
      listeners.set(label, value => {
        seen.push([label, value]);
        subscriptions.get(remove)?.();
        if (add && !subscriptions.has(add)) subscribe(add, add);
      });
    }
    subscriptions.set(id, emitter.subscribe(listeners.get(label)));
  }
  for (const [action, id, label, remove, add] of actions) {
    if (action === "emit") {
      emitter.emit(id);
    } else if (action === "off") {
      subscriptions.get(id)();
    } else {
      subscribe(id, label, remove, add);
    }
  }
  return seen;
}`, [
        test('Emits in order and removes only the chosen subscription', [[['on', 'a', 'first'], ['on', 'b', 'second'], ['emit', 1], ['off', 'a'], ['emit', 2]]], [['first', 1], ['second', 1], ['second', 2]]),
        test('Shares the current emission snapshot even if a listener unsubscribes another', [[['on', 'a', 'first', 'b'], ['on', 'b', 'second'], ['emit', 1], ['emit', 2]]], [['first', 1], ['second', 1], ['first', 2]]),
        test('Keeps separate registrations of the same callback', [[['on', 'a', 'same'], ['on', 'b', 'same'], ['emit', 1], ['off', 'a'], ['off', 'a'], ['emit', 2]]], [['same', 1], ['same', 1], ['same', 2]]),
        test('Calls a listener added during an emission starting with the next event', [[['on', 'a', 'first', null, 'new'], ['on', 'b', 'second'], ['emit', 1], ['emit', 2]]], [['first', 1], ['second', 1], ['first', 2], ['second', 2], ['new', 2]]),
        test('Emits without error when there are no listeners', [[['emit', 1]]], []),
      ]),
    exercise('settle-tasks', 'Report the result of every task', 'Medium', ['Promises', 'Async functions'],
      'settleTasks(tasks)',
      'Accept an array of functions taking no arguments. Call each exactly once without waiting for earlier tasks to finish. Resolve to an array in input order of <code>{ status: "fulfilled", value }</code> or <code>{ status: "rejected", reason }</code>. For failures use the Error message, or convert other rejection reasons to strings. Handle synchronous returns and throws as well as promises.',
      'Wrap each call in an async function with try/catch, then await all mapped tasks together.',
      'If the first task eventually returns "slow" and the second rejects with Error("missing"), the first entry is fulfilled with "slow" and the second is rejected with reason "missing".',
      `  return Promise.resolve([]);`,
      `
  return Promise.all(tasks.map(async task => {
    try {
      return { status: "fulfilled", value: await task() };
    } catch (error) {
      return {
        status: "rejected",
        reason: error instanceof Error ? error.message : String(error),
      };
    }
  }));`,
      `
async function checkPractice(specs) {
  let started = 0;
  let firstAsyncFinish;
  const tasks = specs.map(([kind, value, turns = 1]) => () => {
    started++;
    if (kind === "throw") throw new Error(value);
    if (kind === "return") return value;
    return (async () => {
      for (let turn = 0; turn < turns; turn++) await Promise.resolve();
      firstAsyncFinish ??= started;
      if (kind === "reject") throw value;
      return value;
    })();
  });
  const results = await settleTasks(tasks);
  return [results.map(result => [result.status, result.status === "fulfilled" ? result.value : result.reason]),
    started, firstAsyncFinish ?? started];
}`, [
        test('Starts tasks together and reports results in input order', [[['resolve', 'slow', 4], ['reject', 'missing'], ['resolve', 'fast']]], [[['fulfilled', 'slow'], ['rejected', 'missing'], ['fulfilled', 'fast']], 3, 3]),
        test('Handles synchronous exceptions and continues to later tasks', [[['throw', 'invalid'], ['return', 0], ['resolve', false]]], [[['rejected', 'invalid'], ['fulfilled', 0], ['fulfilled', false]], 3, 3]),
        test('Converts a non-Error rejection to text and keeps a null result', [[['reject', 404], ['return', null]]], [[['rejected', '404'], ['fulfilled', null]], 2, 2]),
        test('Resolves an empty result when there are no tasks', [[]], [[], 0, 0]),
      ]),
    exercise('debounce-calls', 'Debounce calls with a supplied scheduler', 'Hard', ['Timers', 'Closures', 'this'],
      'debounce(fn, delay, scheduler)',
      'The scheduler supplies <code>setTimer(callback, ms)</code> and <code>clearTimer(id)</code>. Return a function that waits until <code>delay</code> milliseconds have passed since the most recent call, then invokes <code>fn</code> once with that call’s arguments and <code>this</code> value. Add <code>cancel()</code> to remove any pending call. Timer IDs may be zero. Use the supplied scheduler for all timing.',
      'Track the pending timer ID in a closure. Clear it before scheduling the next call and store the latest receiver and arguments.',
      'With a delay of 20 ms, calls at 0 ms and 10 ms cause one callback at 30 ms using the second call’s arguments.',
      `
  function wrapped(...args) {
    scheduler.setTimer(() => fn.apply(this, args), delay);
  }
  wrapped.cancel = () => {};
  return wrapped;`,
      `
  let timer;
  function cancel() {
    if (timer !== undefined) scheduler.clearTimer(timer);
    timer = undefined;
  }
  function wrapped(...args) {
    cancel();
    timer = scheduler.setTimer(() => {
      timer = undefined;
      fn.apply(this, args);
    }, delay);
  }
  wrapped.cancel = cancel;
  return wrapped;`,
      `
function checkPractice(delay, actions) {
  let now = 0;
  let nextId = 0;
  const timers = new Map();
  const calls = [];
  const scheduler = {
    setTimer(callback, ms) {
      const id = nextId++;
      timers.set(id, { callback, at: now + ms });
      return id;
    },
    clearTimer(id) { timers.delete(id); },
  };
  const wrapped = debounce(function (...args) {
    calls.push([now, this.name, args]);
  }, delay, scheduler);
  for (const [action, value, ...args] of actions) {
    if (action === "call") {
      wrapped.apply({ name: value }, args);
    } else if (action === "cancel") {
      wrapped.cancel();
    } else {
      const end = now + value;
      for (const [id, { at, callback }] of [...timers].sort((a, b) => a[1].at - b[1].at)) {
        if (at > end) break;
        if (!timers.delete(id)) continue;
        now = at;
        callback();
      }
      now = end;
    }
  }
  return calls;
}`, [
        test('Cancels the first timer even when its ID is zero and uses the latest receiver and arguments', [20, [['call', 'first', 1], ['advance', 10], ['call', 'latest', 2, false], ['advance', 40]]], [[30, 'latest', [2, false]]]),
        test('Waits until the full delay has elapsed', [5, [['call', 'first', 1], ['advance', 4]]], []),
        test('Allows a new burst after the prior callback runs', [5, [['call', 'first', 1], ['advance', 5], ['call', 'next'], ['advance', 5]]], [[5, 'first', [1]], [10, 'next', []]]),
        test('Cancels pending work and can be used again', [5, [['call', 'first', 1], ['cancel'], ['cancel'], ['advance', 6], ['call', 'new', 2], ['advance', 5]]], [[11, 'new', [2]]]),
      ]),
  ];

  window.JavaScriptPractice = { problems };
})();
