// Practice the behavior of individual system design building blocks with deterministic inputs.
(() => {
  const test = (label, args, expected) => ({ label, args, expected });

  function exercise(id, title, difficulty, tags, description, hint, fixture, starter, solution, harness, tests) {
    return {
      id: 'system-design-' + id, title, difficulty, tags, description, hint, fixture, harness, tests,
      starter: { 'system-design': starter }, solution: { 'system-design': solution },
    };
  }

  const problems = [
    exercise('capacity', 'Estimate peak traffic and storage', 'Easy', ['Capacity', 'Storage'],
      '<p>Complete <code>estimateCapacity(dailyUsers, requestsPerUser, writePercent, bytesPerWrite, peakMultiplier, retentionDays)</code> and return <code>{ peakRps, storageBytes }</code>. There are 86,400 seconds in one day. Round peak requests per second up after applying the multiplier. Round the estimated number of writes per day up before calculating retained bytes. Ignore replication and overhead.</p>',
      'Compute daily requests once. Peak traffic is based on all requests. Storage is based only on writes.',
      '100,000 daily users × 20 requests each\n25% of requests write 500 bytes, 3× peak traffic, 7 days of retention\nExpected: 70 peak RPS and 1,750,000,000 bytes',
      'function estimateCapacity(dailyUsers, requestsPerUser, writePercent, bytesPerWrite, peakMultiplier, retentionDays) {\n' +
        '  return { peakRps: 0, storageBytes: 0 };\n}\n',
      'function estimateCapacity(dailyUsers, requestsPerUser, writePercent, bytesPerWrite, peakMultiplier, retentionDays) {\n' +
        '  const requests = dailyUsers * requestsPerUser;\n' +
        '  const writes = Math.ceil(requests * writePercent / 100);\n' +
        '  return {\n    peakRps: Math.ceil(requests * peakMultiplier / 86400),\n' +
        '    storageBytes: writes * bytesPerWrite * retentionDays,\n  };\n}\n',
      'function checkPractice(...args) {\n  const result = estimateCapacity(...args);\n  return [result.peakRps, result.storageBytes];\n}', [
        test('Estimates peak traffic and retained write bytes', [100000, 20, 25, 500, 3, 7], [70, 1750000000]),
        test('Applies a fractional multiplier before rounding', [86400, 1, 100, 120, 2.5, 2], [3, 20736000]),
        test('Rounds up daily writes before multiplying by retention', [1, 3, 50, 200, 2, 2], [1, 800]),
        test('Counts traffic for a read-only workload', [86400, 3, 0, 1000, 5, 30], [15, 0]),
      ]),
    exercise('healthy-round-robin', 'Route requests to healthy servers', 'Medium', ['Load balancing', 'Health checks'],
      '<p>Complete <code>createBalancer(servers)</code> to return a function <code>next(healthyIds)</code>. Start at the first server. For each request scan cyclically from the current cursor, skipping unhealthy servers and returning the first healthy ID. Advance the cursor to the position after the selected server. If none are healthy, return <code>null</code> without moving the cursor.</p>',
      'Keep the cursor in the closure. Inspect at most one full pass over the original server array each time.',
      'Servers: ["a", "b", "c"]\nHealthy IDs for four requests: ["a","c"], [], ["b","c"], ["a","b","c"]\nExpected: ["a", null, "b", "c"]',
      'function createBalancer(servers) {\n  return function next(healthyIds) {\n    return null;\n  };\n}\n',
      'function createBalancer(servers) {\n' +
        '  let cursor = 0;\n' +
        '  return function next(healthyIds) {\n' +
        '    const healthy = new Set(healthyIds);\n' +
        '    for (let offset = 0; offset < servers.length; offset++) {\n' +
        '      const index = (cursor + offset) % servers.length;\n' +
        '      if (!healthy.has(servers[index])) continue;\n' +
        '      cursor = (index + 1) % servers.length;\n' +
        '      return servers[index];\n' +
        '    }\n' +
        '    return null;\n' +
        '  };\n}\n',
      'function checkPractice(servers, snapshots) {\n  const next = createBalancer(servers);\n' +
        '  return snapshots.map(healthy => {\n' +
        '    const target = next(healthy);\n' +
        '    if (target === undefined) throw new Error("Return null when no server is healthy.");\n' +
        '    return target;\n  });\n}', [
        test('Cycles through healthy servers in configured order', [['a', 'b', 'c'], [
          ['c', 'b', 'a'], ['a', 'b', 'c'], ['a', 'b', 'c'], ['a', 'b', 'c'],
        ]], ['a', 'b', 'c', 'a']),
        test('Keeps its cursor through an outage', [['a', 'b', 'c'], [
          ['a', 'c'], [], ['b', 'c'], ['a', 'b', 'c'],
        ]], ['a', null, 'b', 'c']),
        test('Wraps after a selection and ignores unknown IDs', [['a', 'b', 'c'], [
          ['unknown', 'c'], ['b', 'a'], ['a', 'b'],
        ]], ['c', 'a', 'b']),
        test('Returns null for an empty pool', [[], [['a'], []]], [null, null]),
      ]),
    exercise('cache-aside', 'Read through a cache with expiration', 'Medium', ['Caching', 'TTL'],
      '<p>Complete <code>createCache(load, ttlMs)</code> to return <code>read(key, now)</code>. Reuse a cached value while <code>now</code> is strictly before its expiry. On a miss or expiry, call the synchronous <code>load(key)</code> and cache the result until <code>now + ttlMs</code>. Cache <code>0</code>, <code>false</code>, and an empty string. A <code>null</code> result means absent and should never be cached. Reading an entry does not extend its lifetime.</p>',
      'Store each cached value together with its expiry. Test for null explicitly when deciding what to store.',
      'A value read at time 0 with TTL 1000 ms is cached at time 999 and expires at time 1000.',
      'function createCache(load, ttlMs) {\n  return function read(key, now) {\n    return load(key);\n  };\n}\n',
      'function createCache(load, ttlMs) {\n' +
        '  const entries = new Map();\n' +
        '  return function read(key, now) {\n' +
        '    const hit = entries.get(key);\n' +
        '    if (hit && now < hit.expiresAt) return hit.value;\n' +
        '    const value = load(key);\n' +
        '    if (value === null) entries.delete(key);\n' +
        '    else entries.set(key, { value, expiresAt: now + ttlMs });\n' +
        '    return value;\n' +
        '  };\n}\n',
      'function checkPractice(initial, ttl, changes) {\n' +
        '  const source = new Map(initial);\n' +
        '  const loads = [], output = [];\n' +
        '  const read = createCache(key => { loads.push(key); return source.get(key) ?? null; }, ttl);\n' +
        '  for (const [action, key, value] of changes) {\n' +
        '    if (action === "set") source.set(key, value);\n' +
        '    else {\n' +
        '      const result = read(key, value);\n' +
        '      if (result === undefined) throw new Error("Return null when a key is absent.");\n' +
        '      output.push(result);\n' +
        '    }\n' +
        '  }\n' +
        '  return [output, loads];\n}', [
        test('Refreshes at expiry and does not slide the TTL on a hit', [[['item', 'v1']], 1000, [
          ['read', 'item', 0], ['set', 'item', 'v2'], ['read', 'item', 999], ['read', 'item', 1000],
        ]], [['v1', 'v1', 'v2'], ['item', 'item']]),
        test('Caches falsy values independently for each key', [[['a', 0], ['b', false], ['c', '']], 30, [
          ['read', 'a', 1], ['read', 'b', 1], ['read', 'c', 1],
          ['read', 'a', 2], ['read', 'b', 2], ['read', 'c', 2],
        ]], [[0, false, '', 0, false, ''], ['a', 'b', 'c']]),
        test('Reloads an absent key instead of caching null', [[], 100, [
          ['read', 'key', 0], ['read', 'key', 1], ['set', 'key', 'now exists'], ['read', 'key', 2],
        ]], [[null, null, 'now exists'], ['key', 'key', 'key']]),
        test('A zero TTL reloads even at the same timestamp', [[['a', 1]], 0, [
          ['read', 'a', 0], ['set', 'a', 2], ['read', 'a', 0],
        ]], [[1, 2], ['a', 'a']]),
      ]),
    exercise('token-bucket', 'Limit requests with per-client token buckets', 'Medium', ['Rate limiting', 'Token bucket'],
      '<p>Complete <code>createLimiter(capacity, refillPerSecond)</code> to return <code>allow(clientId, nowMs)</code>. Each client starts with a full bucket. Refill tokens from elapsed time, retaining fractions and stopping at capacity. Allow a request only when at least one token is available and deduct exactly one on success. Requests have nondecreasing timestamps.</p>',
      'Keep a separate bucket per client. Record the time of every check after refilling, even when a request is denied.',
      'Capacity 2, refill 1 token/second, one client at [0, 0, 0, 500, 1000] ms\nExpected: [true, true, false, false, true]',
      'function createLimiter(capacity, refillPerSecond) {\n' +
        '  return function allow(clientId, nowMs) {\n    return true;\n  };\n}\n',
      'function createLimiter(capacity, refillPerSecond) {\n' +
        '  const buckets = new Map();\n' +
        '  return function allow(clientId, nowMs) {\n' +
        '    const previous = buckets.get(clientId) ?? { tokens: capacity, time: nowMs };\n' +
        '    const elapsedSeconds = (nowMs - previous.time) / 1000;\n' +
        '    const tokens = Math.min(capacity, previous.tokens + elapsedSeconds * refillPerSecond);\n' +
        '    const accepted = tokens >= 1;\n' +
        '    buckets.set(clientId, { tokens: accepted ? tokens - 1 : tokens, time: nowMs });\n' +
        '    return accepted;\n' +
        '  };\n}\n',
      'function checkPractice(capacity, rate, requests) {\n  const allow = createLimiter(capacity, rate);\n' +
        '  return requests.map(([client, now]) => allow(client, now));\n}', [
        test('Allows a burst, then preserves fractional refills', [2, 1, [
          ['a', 0], ['a', 0], ['a', 0], ['a', 500], ['a', 1000],
        ]], [true, true, false, false, true]),
        test('Keeps separate buckets for different clients', [1, 2, [
          ['a', 0], ['b', 0], ['a', 0], ['a', 500], ['b', 500],
        ]], [true, true, false, true, true]),
        test('Does not hoard tokens beyond capacity', [2, 2, [
          ['a', 0], ['a', 10000], ['a', 10000], ['a', 10000],
        ]], [true, true, true, false]),
        test('Does not refill early after a denied request', [1, 1, [
          ['a', 0], ['a', 500], ['a', 750], ['a', 1000], ['a', 1000],
        ]], [true, false, false, true, false]),
      ]),
    exercise('shard-ring', 'Find the owner of a shard-ring position', 'Easy', ['Sharding', 'Ring routing'],
      '<p>Complete <code>routePartition(ring, position)</code>. Ring entries are <code>{ position, node }</code> pairs with unique positions from 0 through 999. Return the node at the smallest position greater than or equal to the requested position. If none is greater or equal, wrap to the smallest position on the ring. Return <code>null</code> when the ring is empty. Entries may be unsorted. Keep the input order intact.</p>',
      'Find the next position clockwise and the smallest overall position. A sorted copy is another option.',
      'Ring positions: 700 → C, 100 → A, 400 → B\nPosition 400 routes to B. Position 950 wraps to A.',
      'function routePartition(ring, position) {\n  return ring[0]?.node ?? null;\n}\n',
      'function routePartition(ring, position) {\n' +
        '  let first, next;\n' +
        '  for (const entry of ring) {\n' +
        '    if (!first || entry.position < first.position) first = entry;\n' +
        '    if (entry.position >= position && (!next || entry.position < next.position)) next = entry;\n' +
        '  }\n' +
        '  return (next ?? first)?.node ?? null;\n}\n',
      'function checkPractice(entries, position) {\n' +
        '  const ring = entries.map(([position, node]) => ({ position, node }));\n' +
        '  const owner = routePartition(ring, position);\n' +
        '  if (owner === undefined) throw new Error("Return null when the ring is empty.");\n' +
        '  return [owner, ring.map(entry => entry.position)];\n}', [
        test('Includes an exact match on a ring boundary', [[[700, 'C'], [100, 'A'], [400, 'B']], 400],
          ['B', [700, 100, 400]]),
        test('Finds the next clockwise position on an unsorted ring', [[[700, 'C'], [100, 'A'], [400, 'B']], 250],
          ['B', [700, 100, 400]]),
        test('Wraps near the end while preserving the input order', [[[700, 'C'], [100, 'A'], [400, 'B']], 950],
          ['A', [700, 100, 400]]),
        test('Supports multiple ring positions for a single node', [[[800, 'A'], [100, 'A'], [400, 'B']], 650],
          ['A', [800, 100, 400]]),
        test('Returns null when no shard is configured', [[], 500], [null, []]),
      ]),
    exercise('quorum-read', 'Reconcile a versioned read after quorum', 'Medium', ['Replication', 'Quorum'],
      '<p>Complete <code>readQuorum(replies, required)</code>. Each array entry is a replica reply <code>{ version, value }</code> or <code>null</code> for a replica that did not respond. The required reply count is a positive integer. Once the array contains at least that many replies, return <code>{ ok: true, version, value }</code> from the highest version among all replies. A reply with <code>value: null</code> is a valid deletion marker. Equal versions have the same value. If too few replicas respond, return <code>{ ok: false, version: null, value: null }</code>.</p>',
      'Count replica replies, not non-null values. After checking quorum, choose the largest available version.',
      'Replies: [{ version: 4, value: "old" }, null, { version: 5, value: null }]\nRequired replies: 2. Expected: { ok: true, version: 5, value: null }',
      'function readQuorum(replies, required) {\n  return { ok: false, version: null, value: null };\n}\n',
      'function readQuorum(replies, required) {\n' +
        '  const available = replies.filter(reply => reply !== null);\n' +
        '  if (available.length < required) return { ok: false, version: null, value: null };\n' +
        '  const latest = available.reduce((best, reply) => reply.version > best.version ? reply : best);\n' +
        '  return { ok: true, version: latest.version, value: latest.value };\n}\n',
      'function checkPractice(replies, required) {\n' +
        '  const result = readQuorum(replies, required);\n' +
        '  if (result?.version === undefined || result.value === undefined) {\n' +
        '    throw new Error("Return both version and value fields, using null where specified.");\n' +
        '  }\n' +
        '  return [result.ok, result.version, result.value];\n}', [
        test('Uses the highest version across all available responses', [[
          { version: 3, value: 'old' }, { version: 9, value: 'newer' }, { version: 10, value: 'latest' },
        ], 2], [true, 10, 'latest']),
        test('Does not return a value when too few replicas respond', [[
          { version: 10, value: 'only reply' }, null, null,
        ], 2], [false, null, null]),
        test('Counts a deletion marker and does not resurrect older data', [[
          { version: 4, value: 'old' }, null, { version: 5, value: null },
        ], 2], [true, 5, null]),
        test('Returns the value when quorum replies agree', [[
          { version: 7, value: 'ready' }, { version: 7, value: 'ready' }, null,
        ], 2], [true, 7, 'ready']),
      ]),
  ];

  window.SystemDesignPractice = { problems };
})();
