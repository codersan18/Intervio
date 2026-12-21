// Practice cases call a function in a fresh Node-compatible runtime, including a fresh file system.
(() => {
  const test = (label, args, expected) => ({ label, args, expected });

  function exercise(id, title, difficulty, tags, description, hint, fixture, starter, solution, harness, tests) {
    return {
      id: 'nodejs-' + id, title, difficulty, tags, description, hint, fixture, harness, tests,
      starter: { nodejs: starter }, solution: { nodejs: solution },
    };
  }

  const problems = [
    exercise('file-path', 'Read the parts of a POSIX file path', 'Easy', ['path', 'POSIX'],
      '<p>Complete <code>describePath(file)</code> so it returns the directory, base name, and extension as <code>{ directory, name, extension }</code>. Keep the dot in the extension. Use POSIX rules so the result is the same on every platform.</p>',
      'Call dirname, basename, and extname on node:path/posix. A name that starts with a dot can have an empty extension.',
      'describePath("/srv/build/report.json")\n→ { directory: "/srv/build", name: "report.json", extension: ".json" }',
      'const path = require("node:path/posix");\n\nfunction describePath(file) {\n  return { directory: "", name: file, extension: "" };\n}\n',
      'const path = require("node:path/posix");\n\nfunction describePath(file) {\n  return { directory: path.dirname(file), name: path.basename(file), extension: path.extname(file) };\n}\n',
      'function checkPractice(file) { return describePath(file); }', [
        test('Separates a directory, filename and extension', ['/srv/build/report.json'],
          { directory: '/srv/build', name: 'report.json', extension: '.json' }),
        test('Uses the final extension on a multi-dot file', ['archives/release.tar.gz'],
          { directory: 'archives', name: 'release.tar.gz', extension: '.gz' }),
        test('Treats a standalone dotfile as having no extension', ['.env'],
          { directory: '.', name: '.env', extension: '' }),
        test('Handles a file directly under the root', ['/LICENSE'],
          { directory: '/', name: 'LICENSE', extension: '' }),
      ]),
    exercise('json-byte-length', 'Measure a JSON payload in UTF-8 bytes', 'Easy', ['Buffer', 'UTF-8'],
      '<p>Complete <code>payloadSize(value)</code> so it returns the number of UTF-8 bytes in the JSON representation of <code>value</code>. The value is JSON-serializable. Count the bytes of the encoded JSON, including quotes and escapes.</p>',
      'Serialize the value with JSON.stringify, then measure it with Buffer.byteLength.',
      'payloadSize("🌿") → 6\nFour bytes for the emoji plus two bytes for the JSON quotes.',
      'const { Buffer } = require("node:buffer");\n\nfunction payloadSize(value) {\n  return JSON.stringify(value).length;\n}\n',
      'const { Buffer } = require("node:buffer");\n\nfunction payloadSize(value) {\n  return Buffer.byteLength(JSON.stringify(value), "utf8");\n}\n',
      'function checkPractice(value) { return payloadSize(value); }', [
        test('Counts ASCII and JSON punctuation', [{ id: 42 }], 9),
        test('Counts the bytes in a multi-byte character', ['café'], 7),
        test('Counts the full UTF-8 size of an emoji', ['🌿'], 6),
        test('Counts JSON escaping and a multi-byte character together', [['a\n', 'é']], 12),
      ]),
    exercise('search-url', 'Set repeated search filters in a URL', 'Easy', ['URL', 'URLSearchParams'],
      '<p>Complete <code>setTags(address, tags)</code> so it replaces all <code>tag</code> parameters with one entry per supplied tag, in order. Leave other parameters and the fragment intact. The input is an absolute URL. Return the URL as a string.</p>',
      'Parse the address with URL, delete the old tag parameters, and append each new tag separately.',
      'setTags("https://example.test/search?sort=date&tag=old#results", ["node", "web"])\n' +
        '→ "https://example.test/search?sort=date&tag=node&tag=web#results"',
      'const { URL } = require("node:url");\n\nfunction setTags(address, tags) {\n  return new URL(address).toString();\n}\n',
      'const { URL } = require("node:url");\n\nfunction setTags(address, tags) {\n' +
        '  const url = new URL(address);\n  url.searchParams.delete("tag");\n' +
        '  for (const tag of tags) url.searchParams.append("tag", tag);\n  return url.toString();\n}\n',
      'function checkPractice(address, tags) { return setTags(address, tags); }', [
        test('Replaces old tags and keeps the fragment', ['https://example.test/search?sort=date&tag=old#results', ['node', 'web']],
          'https://example.test/search?sort=date&tag=node&tag=web#results'),
        test('Encodes spaces and ampersands', ['https://example.test/search', ['café & tea']],
          'https://example.test/search?tag=caf%C3%A9+%26+tea'),
        test('Removes all tags when no new tags are supplied', ['https://example.test/search?tag=one&tag=two&sort=date', []],
          'https://example.test/search?sort=date'),
        test('Keeps repeated new values as separate entries', ['https://example.test/search', ['js', 'js']],
          'https://example.test/search?tag=js&tag=js'),
      ]),
    exercise('wait-for-event', 'Wait for the first completed task', 'Medium', ['EventEmitter', 'Promises'],
      '<p>Complete <code>waitForTask(bus)</code> so it returns a Promise for the <code>id</code> from the first <code>done</code> event. The event delivers one object with an <code>id</code>. Ignore other events. If the emitter produces an <code>error</code> first, reject with that error and stop waiting.</p>',
      'Use the once function from node:events. It resolves with the event arguments and handles an error emitted before the awaited event.',
      'Event sequence: progress → done({ id: "job-a" }) → done({ id: "job-b" })\nExpected result: "job-a"',
      'const { once } = require("node:events");\n\nasync function waitForTask(bus) {\n  return null;\n}\n',
      'const { once } = require("node:events");\n\nasync function waitForTask(bus) {\n' +
        '  const [task] = await once(bus, "done");\n  return task.id;\n}\n',
      'async function checkPractice(events) {\n' +
        '  const { EventEmitter } = require("node:events");\n' +
        '  const bus = new EventEmitter();\n' +
        '  bus.on("error", () => {});\n' +
        '  const pending = waitForTask(bus);\n' +
        '  let taskError;\n' +
        '  for (const [event, id] of events) {\n' +
        '    if (event === "error") {\n' +
        '      taskError = new Error(id);\n' +
        '      bus.emit(event, taskError);\n' +
        '    } else {\n' +
        '      bus.emit(event, { id });\n' +
        '    }\n' +
        '  }\n' +
        '  const listeners = () => [bus.listenerCount("done"), bus.listenerCount("error") - 1];\n' +
        '  try { return ["value", await pending, ...listeners()]; }\n' +
        '  catch (error) { return ["error", error.message, error === taskError, ...listeners()]; }\n' +
        '}', [
        test('Returns the completed task ID and removes its listeners', [[['done', 'job-a']]],
          ['value', 'job-a', 0, 0]),
        test('Ignores progress and takes the first completion', [[['progress', 'queued'], ['done', 'job-b'], ['done', 'job-c']]],
          ['value', 'job-b', 0, 0]),
        test('Rejects with the original error and stops listening', [[['error', 'queue offline'], ['done', 'job-d']]],
          ['error', 'queue offline', true, 0, 0]),
      ]),
    exercise('load-settings', 'Load settings with a missing-file fallback', 'Medium', ['fs/promises', 'Error handling'],
      '<p>Complete <code>loadSettings(file, defaults)</code>. Read the file as UTF-8 and return its parsed JSON. If the file is missing, return <code>defaults</code>. Let malformed JSON and all other failures reject the Promise. The browser supplies the files for each check.</p>',
      'Catch file errors and return defaults only when error.code equals ENOENT. Re-throw other errors.',
      'settings.json may exist, be missing, contain invalid JSON, or be a directory.\nExample defaults: { retries: 3 }',
      'const { readFile } = require("node:fs/promises");\n\nasync function loadSettings(file, defaults) {\n  return defaults;\n}\n',
      'const { readFile } = require("node:fs/promises");\n\nasync function loadSettings(file, defaults) {\n' +
        '  try {\n    return JSON.parse(await readFile(file, "utf8"));\n' +
        '  } catch (error) {\n    if (error.code === "ENOENT") return defaults;\n    throw error;\n  }\n}\n',
      'async function checkPractice(kind, contents, defaults) {\n' +
        '  const { mkdir, writeFile } = require("node:fs/promises");\n' +
        '  const file = "settings.json";\n' +
        '  if (kind === "file") await writeFile(file, contents, "utf8");\n' +
        '  if (kind === "directory") await mkdir(file);\n' +
        '  try { return ["value", await loadSettings(file, defaults)]; }\n' +
        '  catch (error) { return ["error", error.code || error.name]; }\n' +
        '}', [
        test('Reads and parses an existing UTF-8 file', ['file', '{"greeting":"Olá","retries":5}', { retries: 3 }],
          ['value', { greeting: 'Olá', retries: 5 }]),
        test('Returns the supplied defaults for a missing file', ['missing', '', { retries: 3 }],
          ['value', { retries: 3 }]),
        test('Rejects malformed JSON', ['file', '{"retries":}', { retries: 3 }], ['error', 'SyntaxError']),
        test('Propagates a file error other than ENOENT', ['directory', '', { retries: 3 }], ['error', 'EISDIR']),
      ]),
    exercise('promisify-lookup', 'Convert a callback lookup to a Promise', 'Medium', ['util.promisify', 'Callbacks'],
      '<p>Complete <code>lookupAsync(lookup, key)</code>. The supplied <code>lookup</code> takes <code>(key, callback)</code> and calls <code>callback(error, value)</code> asynchronously. Return a Promise that resolves with the value, even if it is zero, and rejects with the original error.</p>',
      'Use util.promisify on the supplied function, then call the promisified version with key.',
      'lookup("active", callback) may call callback(null, 0) on a later tick.\nThe Promise should resolve to 0.',
      'const { promisify } = require("node:util");\n\nasync function lookupAsync(lookup, key) {\n  return null;\n}\n',
      'const { promisify } = require("node:util");\n\nfunction lookupAsync(lookup, key) {\n  return promisify(lookup)(key);\n}\n',
      'async function checkPractice(entries, key) {\n' +
        '  const missing = new Error("missing: " + key);\n' +
        '  let calls = 0;\n' +
        '  function lookup(name, done) {\n' +
        '    calls++;\n' +
        '    setImmediate(() => {\n' +
        '      if (Object.hasOwn(entries, name)) done(null, entries[name]);\n' +
        '      else done(missing);\n' +
        '    });\n' +
        '  }\n' +
        '  try { return ["value", await lookupAsync(lookup, key), calls]; }\n' +
        '  catch (error) { return ["error", error.message, error === missing, calls]; }\n' +
        '}', [
        test('Passes the key and resolves the callback value', [{ a: 'ready', b: 'done' }, 'b'], ['value', 'done', 1]),
        test('Preserves zero rather than treating it as a failure', [{ active: 0 }, 'active'], ['value', 0, 1]),
        test('Rejects with the original callback error', [{ a: 'ready' }, 'missing'],
          ['error', 'missing: missing', true, 1]),
      ]),
  ];

  window.NodePractice = { problems };
})();
