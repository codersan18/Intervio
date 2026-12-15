// Node.js documentation, part 1: tutorial, core modules and asynchronous programming.
// Runnable examples run in a Node.js-compatible runtime in the browser (with an in-memory disk);
// npm test runs each one in real Node.js too and checks that the output is identical.
addDocs('nodejs', 'Node.js Tutorial', [
  {
    id: 'node-home', title: 'Node.js Home',
    body: [
      `<p><b>Node.js</b> is a JavaScript runtime that runs outside the browser. It's used for web servers and APIs, command-line tools, build tools (Vite, webpack, ESLint all run on Node), real-time apps, and scripts. It runs JavaScript with Google's <b>V8</b> engine and does input/output (files, network) without blocking, using an <b>event loop</b>.</p>
<p>This documentation covers Node.js from A to Z: modules, the event loop, core modules (fs, path, events, buffer, crypto…), asynchronous patterns, HTTP servers and Express, streams, scaling, testing, security and deployment. Most examples can be edited and run right here.</p>`,
      TRY(`
const os = require('os');
const path = require('path');

console.log('Hello from Node.js!');
console.log('File name:', path.basename(__filename));
console.log('Type of process.version:', typeof process.version);
console.log('2 + 3 =', 2 + 3);`),
      `<div class="note">The editor here runs a Node.js-compatible runtime in your browser, with an in-memory disk. Each example is also run in real Node.js when the site is built, to check the output is identical. Examples that need a real machine (HTTP servers, child processes, streams) are shown as code to run on your computer.</div>`,
    ],
  },
  {
    id: 'node-intro', title: 'Node.js Introduction',
    body: [
      `<p>Node.js was created in 2009 by Ryan Dahl. Its key ideas:</p>
<ul><li><b>V8</b> compiles JavaScript to fast machine code.</li>
<li><b>libuv</b> (a C library) provides the event loop, a thread pool and asynchronous I/O for files, networking, DNS and timers.</li>
<li><b>Non-blocking I/O</b>: instead of waiting for a file or database, Node starts the operation and runs a callback (or resolves a promise) when it finishes. One thread can therefore serve thousands of connections.</li>
<li><b>Single-threaded JavaScript</b>: your code runs on one main thread. CPU-heavy work blocks everything, so it goes to worker threads or other services.</li>
<li><b>npm</b>, the largest package registry in the world.</li></ul>
<table><tr><th>Good fit</th><th>Less suitable</th></tr>
<tr><td>APIs, microservices, real-time apps (chat, notifications), streaming, BFFs, CLIs, tooling</td><td>Heavy CPU work (video encoding, big number crunching) on the main thread</td></tr></table>`,
      TRY(`
const fs = require('fs');

console.log('1. Start reading the file (non-blocking)');
fs.writeFileSync('data.txt', 'Some data');
fs.readFile('data.txt', 'utf8', (err, text) => {
  console.log('3. File read finished:', text);
});
console.log('2. Node keeps running other code meanwhile');`),
    ],
  },
  {
    id: 'node-get-started', title: 'Node.js Get Started',
    body: [
      `<p>Install the <b>LTS</b> (long-term support) version from nodejs.org, or use a version manager such as <b>nvm</b>, <b>fnm</b> or <b>Volta</b> so you can switch versions per project.</p>`,
      CODE(`
node --version              # check the installed version
nvm install --lts           # install the latest LTS with nvm
node                        # interactive REPL (.exit to quit)
node app.js                 # run a file
node --watch app.js         # restart automatically when files change
node --env-file=.env app.js # load environment variables from a file (20.6+)
npm init -y                 # create package.json
npm run dev                 # run a script from package.json`, 'shell'),
      CODE(`
// app.js
const name = process.argv[2] ?? 'world';     // node app.js Ada
console.log(\`Hello, \${name}!\`);`, 'js'),
    ],
  },
  {
    id: 'node-modules', title: 'Node.js Modules (CommonJS)',
    body: [
      `<p>Each file is a <b>module</b> with its own scope. In <b>CommonJS</b> (the original Node module system), export with <code>module.exports</code> (or <code>exports.name</code>) and import with <code>require()</code>.</p>
<ul><li><code>require('fs')</code>: a core module (also <code>require('node:fs')</code>).</li>
<li><code>require('./math')</code>: a file of yours, relative to the current file (<code>.js</code>, <code>.json</code> or <code>./math/index.js</code>).</li>
<li><code>require('express')</code>: a package from <code>node_modules</code>.</li></ul>
<p>Modules are <b>cached</b> after the first <code>require</code>: they run once, and every <code>require</code> returns the same object. Node wraps each file in a function, which is where <code>exports</code>, <code>require</code>, <code>module</code>, <code>__filename</code> and <code>__dirname</code> come from.</p>`,
      TRY(`
const fs = require('fs');

// Create two small modules on the (in-memory) disk, then require them
fs.writeFileSync('math.js', \`
console.log('math.js is loading (runs only once)');
const square = (x) => x * x;
module.exports = { square, PI: 3.14159 };
\`);
fs.writeFileSync('greet.js', \`
exports.hello = (name) => 'Hello ' + name;
exports.bye = (name) => 'Bye ' + name;
\`);
fs.writeFileSync('config.json', '{ "port": 3000, "debug": true }');

const math = require('./math');
const { hello } = require('./greet');
const config = require('./config.json');
const again = require('./math');          // cached: no second "loading" message

console.log(math.square(4), math.PI, hello('Ada'), config.port);
console.log(math === again, require.main === module);`),
      `<div class="note warn">Don't reassign <code>exports = {...}</code>: it only changes the local variable. Assign <code>module.exports = {...}</code> instead.</div>`,
    ],
  },
  {
    id: 'node-esm', title: 'Node.js ES Modules',
    body: [
      `<p><b>ES modules</b> (<code>import</code>/<code>export</code>) are the JavaScript standard and the recommended choice for new code. Node treats a file as ESM if it ends in <code>.mjs</code>, or ends in <code>.js</code> and the nearest <code>package.json</code> has <code>"type": "module"</code>.</p>
<table><tr><th></th><th>CommonJS</th><th>ES modules</th></tr>
<tr><td>Syntax</td><td><code>require</code>, <code>module.exports</code></td><td><code>import</code>, <code>export</code></td></tr>
<tr><td>Loading</td><td>Synchronous, at runtime</td><td>Asynchronous, analysed before running (enables tree-shaking)</td></tr>
<tr><td>Top-level <code>await</code></td><td>No</td><td>Yes</td></tr>
<tr><td>File path</td><td><code>__dirname</code>, <code>__filename</code></td><td><code>import.meta.dirname</code>, <code>import.meta.filename</code> (20.11+), <code>import.meta.url</code></td></tr>
<tr><td>Importing the other kind</td><td><code>await import()</code>; <code>require()</code> of ESM in 22.12+</td><td>Can import CommonJS packages</td></tr></table>`,
      TRY(`
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

// Top-level await works in ES modules
await writeFile('user.json', JSON.stringify({ name: 'Ada', role: 'admin' }));
await sleep(100);
const user = JSON.parse(await readFile('user.json', 'utf8'));

console.log(user);
console.log(path.extname('user.json'), typeof import.meta.url);`),
      CODE(`
// math.mjs
export const PI = 3.14159;
export function square(x) { return x * x; }
export default function cube(x) { return x ** 3; }

// app.mjs
import cube, { PI, square } from './math.mjs';     // file extension is required
import * as math from './math.mjs';
const { default: lazy } = await import('./math.mjs'); // dynamic import`, 'js'),
    ],
  },
  {
    id: 'node-npm', title: 'Node.js npm & package.json',
    body: [
      `<p><b>npm</b> installs packages and runs scripts. <code>package.json</code> describes the project: name, version, scripts, dependencies and settings. <code>package-lock.json</code> records the exact installed versions so every machine gets the same ones: commit it.</p>`,
      CODE(`
{
  "name": "orders-api",
  "version": "1.2.0",
  "type": "module",
  "main": "src/index.js",
  "engines": { "node": ">=20" },
  "scripts": {
    "dev": "node --watch src/index.js",
    "start": "node src/index.js",
    "test": "node --test",
    "lint": "eslint ."
  },
  "dependencies": { "express": "^5.1.0" },
  "devDependencies": { "eslint": "^9.0.0" }
}`, 'json'),
      CODE(`
npm install express          # add a dependency
npm install -D vitest        # add a development-only dependency
npm ci                       # clean install exactly from package-lock.json (CI, Docker)
npm update / npm outdated    # update within ranges / see newer versions
npm audit                    # check for known vulnerabilities
npx eslint .                 # run a package binary without installing it globally
npm run test                 # run a script`, 'shell'),
      `<p><b>Semantic versioning</b>: <code>MAJOR.MINOR.PATCH</code>. <code>^1.4.2</code> allows 1.x.x updates (no breaking changes), <code>~1.4.2</code> allows 1.4.x, <code>1.4.2</code> pins exactly. Alternatives to npm: <b>pnpm</b> (fast, disk-efficient), <b>Yarn</b>, and <b>Bun</b>.</p>`,
    ],
  },
  {
    id: 'node-globals', title: 'Node.js Globals',
    body: [
      `<p>Node has no <code>window</code> or <code>document</code>. Its global object is <code>globalThis</code> (also <code>global</code>). Commonly used globals: <code>process</code>, <code>console</code>, <code>Buffer</code>, timers (<code>setTimeout</code>, <code>setInterval</code>, <code>setImmediate</code>), <code>URL</code>, <code>TextEncoder</code>, <code>structuredClone</code>, <code>fetch</code> (18+), <code>AbortController</code>, <code>performance</code>, <code>crypto</code>, <code>queueMicrotask</code>. In CommonJS, each module also has <code>require</code>, <code>module</code>, <code>exports</code>, <code>__filename</code> and <code>__dirname</code>.</p>`,
      TRY(`
console.log(typeof window, typeof globalThis, global === globalThis);
console.log(typeof process, typeof Buffer, typeof setImmediate, typeof structuredClone);

const copy = structuredClone({ date: new Date(0), tags: new Set(['a']) });
console.log(copy);

const url = new URL('https://shop.example.com/search?q=shoes&page=2');
console.log(url.hostname, url.searchParams.get('q'), url.searchParams.get('page'));
console.log(new TextEncoder().encode('Hi'));`),
    ],
  },
]);

addDocs('nodejs', 'Node.js Core', [
  {
    id: 'node-event-loop', title: 'Node.js Event Loop',
    body: [
      `<p>The <b>event loop</b> lets one JavaScript thread handle many operations. After your script runs, Node loops through <b>phases</b>, running the callbacks that are ready:</p>
<ol><li><b>Timers</b>: <code>setTimeout</code> and <code>setInterval</code> callbacks whose time has come.</li>
<li><b>Pending callbacks</b>: some system-level callbacks.</li>
<li><b>Poll</b>: waits for and runs I/O callbacks (files, network).</li>
<li><b>Check</b>: <code>setImmediate</code> callbacks.</li>
<li><b>Close callbacks</b>: for example <code>socket.on('close')</code>.</li></ol>
<p>Between every callback, Node empties two queues: first the <b><code>process.nextTick</code> queue</b>, then the <b>microtask queue</b> (promise callbacks, <code>queueMicrotask</code>). The loop ends, and the process exits, when nothing is left to do.</p>`,
      TRY(`
const fs = require('fs');

console.log('1. synchronous code runs first');
setTimeout(() => console.log('6. setTimeout (timers phase)'), 0);
Promise.resolve().then(() => console.log('4. promise (microtask)'));
process.nextTick(() => console.log('3. process.nextTick (before promises)'));
queueMicrotask(() => console.log('5. queueMicrotask (microtask)'));
console.log('2. still synchronous');

fs.readFile(__filename, () => {
  // Inside an I/O callback, setImmediate always runs before a 0 ms timer
  setTimeout(() => console.log('8. timeout scheduled in I/O'), 0);
  setImmediate(() => console.log('7. immediate scheduled in I/O'));
});`),
      `<div class="note">In the main script, the order of <code>setTimeout(fn, 0)</code> and <code>setImmediate</code> is not guaranteed in Node (it depends on timing); inside an I/O callback, <code>setImmediate</code> always runs first. Don't block the loop with long synchronous work: every other request waits.</div>`,
    ],
  },
  {
    id: 'node-events', title: 'Node.js Events (EventEmitter)',
    body: [
      `<p>Many Node objects (servers, streams, sockets, <code>process</code>) are <b>event emitters</b>: they emit named events and you subscribe with listeners. Use <code>EventEmitter</code> from <code>node:events</code> in your own code to decouple parts of an application.</p>
<ul><li><code>on(name, fn)</code> / <code>once</code> / <code>off</code>, <code>emit(name, ...args)</code> (returns whether there were listeners).</li>
<li>Listeners run <b>synchronously</b> in the order they were added.</li>
<li>An <code>'error'</code> event with no listener <b>throws</b> (and crashes the process): always handle <code>'error'</code>.</li>
<li><code>events.once(emitter, name)</code> returns a promise.</li></ul>`,
      TRY(`
const EventEmitter = require('node:events');

class OrderService extends EventEmitter {
  place(order) {
    if (!order.items.length) {
      this.emit('error', new Error('Order has no items'));
      return;
    }
    this.emit('placed', order);
  }
}

const orders = new OrderService();
orders.on('placed', (o) => console.log(\`Email: order \${o.id} confirmed\`));
orders.on('placed', (o) => console.log(\`Stock: reserve \${o.items.length} item(s)\`));
orders.once('placed', () => console.log('First order of the day! 🎉'));
orders.on('error', (err) => console.log('Handled error:', err.message));

orders.place({ id: 101, items: ['book'] });
orders.place({ id: 102, items: ['pen', 'ink'] });
orders.place({ id: 103, items: [] });
console.log('placed listeners:', orders.listenerCount('placed'), orders.eventNames());

const { once } = require('node:events');
once(orders, 'ready').then(([version]) => console.log('ready event with', version));
setTimeout(() => orders.emit('ready', 'v2'), 50);`),
    ],
  },
  {
    id: 'node-fs', title: 'Node.js File System (fs)',
    body: [
      `<p>The <code>fs</code> module reads and writes files. Every operation comes in three styles:</p>
<table><tr><th>Style</th><th>Example</th><th>Use</th></tr>
<tr><td>Promises</td><td><code>await fs.promises.readFile(p, 'utf8')</code> (or <code>node:fs/promises</code>)</td><td>Most application code</td></tr>
<tr><td>Callbacks</td><td><code>fs.readFile(p, 'utf8', (err, data) =&gt; …)</code></td><td>Older code</td></tr>
<tr><td>Synchronous</td><td><code>fs.readFileSync(p, 'utf8')</code></td><td>Startup scripts and CLIs only: it blocks the event loop</td></tr></table>
<p>Without an encoding, <code>readFile</code> returns a <code>Buffer</code>. Errors have a <code>code</code> such as <code>ENOENT</code> (no such file), <code>EEXIST</code>, <code>EACCES</code> or <code>EISDIR</code>.</p>`,
      TRY(`
const fs = require('node:fs');
const fsp = require('node:fs/promises');

async function main() {
  await fsp.writeFile('todo.txt', 'buy milk\\n');
  await fsp.appendFile('todo.txt', 'write docs\\n');
  const text = await fsp.readFile('todo.txt', 'utf8');
  console.log(text.trim().split('\\n'));

  const raw = await fsp.readFile('todo.txt');          // no encoding: a Buffer
  console.log(raw.length, 'bytes');

  try {
    await fsp.readFile('missing.txt', 'utf8');
  } catch (err) {
    console.log(err.code, '-', err.message);
  }

  await fsp.writeFile('settings.json', JSON.stringify({ theme: 'dark' }, null, 2));
  const settings = JSON.parse(await fsp.readFile('settings.json', 'utf8'));
  console.log(settings.theme, fs.existsSync('settings.json'));
}

main();`),
    ],
  },
  {
    id: 'node-fs-dirs', title: 'Node.js Directories & File Info',
    body: [
      `<p>Create folders with <code>mkdir(p, { recursive: true })</code>, list them with <code>readdir</code> (add <code>{ withFileTypes: true }</code> to know which entries are folders), get size and dates with <code>stat</code>, and delete with <code>rm(p, { recursive: true, force: true })</code>. Use <code>rename</code> to move and <code>copyFile</code> to copy.</p>`,
      TRY(`
const fs = require('node:fs/promises');
const path = require('node:path');

async function tree(dir, indent = '') {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      console.log(\`\${indent}📁 \${entry.name}/\`);
      await tree(full, indent + '  ');
    } else {
      const { size } = await fs.stat(full);
      console.log(\`\${indent}📄 \${entry.name} (\${size} bytes)\`);
    }
  }
}

async function main() {
  await fs.mkdir('project/src/utils', { recursive: true });
  await fs.writeFile('project/README.md', '# Project');
  await fs.writeFile('project/src/index.js', 'console.log("hi")');
  await fs.writeFile('project/src/utils/math.js', 'export const add = (a, b) => a + b;');
  await fs.copyFile('project/README.md', 'project/README.backup.md');
  await fs.rename('project/README.backup.md', 'project/src/notes.md');
  await tree('project');
  await fs.rm('project/src/utils', { recursive: true, force: true });
  console.log('after rm:', (await fs.readdir('project/src')).sort());
}

main();`),
    ],
  },
  {
    id: 'node-path', title: 'Node.js Path',
    body: [
      `<p>Never build file paths by joining strings with <code>/</code>: Windows uses <code>\\</code>. The <code>path</code> module builds and parses paths correctly for the current operating system.</p>
<table><tr><th>Method</th><th>Does</th></tr>
<tr><td><code>path.join(...parts)</code></td><td>Joins and normalises segments</td></tr>
<tr><td><code>path.resolve(...parts)</code></td><td>Builds an absolute path (from the current directory)</td></tr>
<tr><td><code>basename</code>, <code>dirname</code>, <code>extname</code></td><td>File name, folder, extension</td></tr>
<tr><td><code>parse</code> / <code>format</code></td><td>Split into / build from <code>{ root, dir, base, name, ext }</code></td></tr>
<tr><td><code>relative(from, to)</code>, <code>normalize</code>, <code>isAbsolute</code>, <code>sep</code></td><td>Other helpers</td></tr></table>`,
      TRY(`
const path = require('node:path');

const file = '/home/ada/projects/app/src/index.test.js';
console.log(path.basename(file));            // index.test.js
console.log(path.basename(file, '.js'));     // index.test
console.log(path.dirname(file));
console.log(path.extname(file));             // .js
console.log(path.parse(file));

console.log(path.join('/data', 'uploads', '..', 'images', 'cat.png'));
console.log(path.normalize('docs//guides/../api/./index.md'));
console.log(path.relative('/var/www/site/blog', '/var/www/site/images/logo.png'));
console.log(path.format({ dir: '/tmp/reports', name: 'summary', ext: '.csv' }));
console.log(path.isAbsolute('./notes.txt'), path.isAbsolute('/etc/hosts'));`),
      `<p>In CommonJS, <code>path.join(__dirname, 'views')</code> gives a path relative to the current file rather than to where the process was started. In ES modules use <code>import.meta.dirname</code>.</p>`,
    ],
  },
  {
    id: 'node-buffer', title: 'Node.js Buffer',
    body: [
      `<p>A <code>Buffer</code> is a fixed-size sequence of <b>bytes</b> (a subclass of <code>Uint8Array</code>) for binary data: file contents, network packets, images, hashes. Convert between strings and bytes with an <b>encoding</b>: <code>utf8</code> (default), <code>hex</code>, <code>base64</code>, <code>base64url</code>, <code>latin1</code>.</p>`,
      TRY(`
const text = 'Hello, Node! 👋';
const buf = Buffer.from(text, 'utf8');
console.log(buf);
console.log(text.length, 'characters,', buf.length, 'bytes');   // the emoji takes 4 bytes

console.log(buf.toString('hex'));
const b64 = buf.toString('base64');
console.log(b64, '→', Buffer.from(b64, 'base64').toString('utf8'));

const header = Buffer.alloc(6);
header.writeUInt16BE(0xcafe, 0);
header.writeUInt32LE(1024, 2);
console.log(header, header.readUInt16BE(0).toString(16), header.readUInt32LE(2));

const joined = Buffer.concat([Buffer.from('ab'), Buffer.from('cd')]);
console.log(joined.toString(), joined.subarray(1, 3).toString(), Buffer.byteLength('é'));
console.log(JSON.stringify(Buffer.from('hi')));`),
    ],
  },
  {
    id: 'node-process', title: 'Node.js Process & Environment',
    body: [
      `<p>The global <code>process</code> object describes the running program:</p>
<ul><li><code>process.env</code>: environment variables (always strings or <code>undefined</code>), used for configuration and secrets.</li>
<li><code>process.argv</code>: command-line arguments (<code>[nodePath, scriptPath, ...args]</code>).</li>
<li><code>process.exitCode = 1</code> / <code>process.exit(code)</code>: 0 means success.</li>
<li><code>process.cwd()</code>, <code>process.platform</code>, <code>process.version</code>, <code>process.memoryUsage()</code>, <code>process.uptime()</code>.</li>
<li>Events: <code>'exit'</code>, <code>'uncaughtException'</code>, <code>'unhandledRejection'</code>, and signals such as <code>'SIGINT'</code>/<code>'SIGTERM'</code> for graceful shutdown.</li></ul>`,
      TRY(`
const { parseArgs } = require('node:util');

// Configuration from the environment, with defaults
const config = {
  port: Number(process.env.APP_PORT ?? 3000),
  env: process.env.APP_ENV ?? 'development',
  debug: process.env.APP_DEBUG === 'true',
};
console.log(config);

// Parsing command-line arguments: node index.js --name Ada -v report.csv
const { values, positionals } = parseArgs({
  args: ['--name', 'Ada', '-v', 'report.csv'],          // normally process.argv.slice(2)
  options: { name: { type: 'string' }, verbose: { type: 'boolean', short: 'v' } },
  allowPositionals: true,
});
console.log(values.name, values.verbose, positionals);
console.log('real arguments:', process.argv.slice(2));

process.on('exit', (code) => console.log('exiting with code', code));
process.exitCode = 0;`),
      CODE(`
// Graceful shutdown of a server
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, closing…');
  server.close(async () => {
    await db.end();
    process.exit(0);
  });
});`, 'js'),
    ],
  },
  {
    id: 'node-util', title: 'Node.js util & os',
    body: [
      `<p><code>node:util</code> has helpers used all over Node code:</p>
<ul><li><code>util.promisify(fn)</code>: turn an error-first callback function into one that returns a promise.</li>
<li><code>util.inspect(obj, { depth })</code>: the formatter <code>console.log</code> uses.</li>
<li><code>util.format('%s has %d', a, b)</code>: printf-style formatting.</li>
<li><code>util.isDeepStrictEqual</code>, <code>util.types</code>, <code>util.parseArgs</code>, <code>util.styleText</code> (colours, 22+).</li></ul>
<p><code>node:os</code> describes the machine: <code>os.cpus()</code>, <code>os.totalmem()</code>, <code>os.freemem()</code>, <code>os.platform()</code>, <code>os.homedir()</code>, <code>os.tmpdir()</code>, <code>os.EOL</code>.</p>`,
      TRY(`
const util = require('node:util');
const os = require('node:os');

function legacyRead(name, callback) {
  setTimeout(() => (name ? callback(null, 'contents of ' + name) : callback(new Error('no name'))), 10);
}
const read = util.promisify(legacyRead);

async function main() {
  console.log(await read('a.txt'));
  try { await read(''); } catch (err) { console.log('rejected:', err.message); }

  const nested = { level1: { level2: { level3: { level4: 'deep' } } } };
  console.log(nested);                                   // depth 2 by default
  console.log(util.inspect(nested, { depth: Infinity }));
  console.log(util.format('%s ordered %d items (%j)', 'Ada', 3, { paid: true }));
  console.log(util.isDeepStrictEqual({ a: [1, 2] }, { a: [1, 2] }));
  console.log(typeof os.cpus().length, typeof os.totalmem(), typeof os.platform());
}

main();`),
    ],
  },
  {
    id: 'node-timers', title: 'Node.js Timers',
    body: [
      `<table><tr><th>Function</th><th>Runs</th></tr>
<tr><td><code>setTimeout(fn, ms)</code></td><td>Once, after at least <code>ms</code> milliseconds</td></tr>
<tr><td><code>setInterval(fn, ms)</code></td><td>Repeatedly, until <code>clearInterval</code></td></tr>
<tr><td><code>setImmediate(fn)</code></td><td>In the check phase of the current loop iteration</td></tr>
<tr><td><code>process.nextTick(fn)</code></td><td>Right after the current operation, before promises</td></tr></table>
<p>Timers return a <code>Timeout</code> object: <code>timer.unref()</code> lets the process exit even if the timer is still pending. <code>node:timers/promises</code> provides awaitable versions: <code>await setTimeout(1000)</code>, and <code>for await (const _ of setInterval(1000))</code>.</p>`,
      TRY(`
const { setTimeout: sleep } = require('node:timers/promises');

async function main() {
  let ticks = 0;
  const interval = setInterval(() => {
    ticks++;
    console.log('tick', ticks);
    if (ticks === 3) clearInterval(interval);
  }, 50);

  const timeout = setTimeout(() => console.log('never printed'), 100);
  clearTimeout(timeout);

  const watchdog = setTimeout(() => console.log('also never printed'), 10_000);
  watchdog.unref();                       // doesn't keep the process alive

  await sleep(250);
  const value = await sleep(10, 'resolved value');
  console.log('after sleeping:', value);
}

main();`),
    ],
  },
  {
    id: 'node-crypto', title: 'Node.js Crypto',
    body: [
      `<p><code>node:crypto</code> provides hashing, HMACs, random values, encryption and key handling.</p>
<ul><li><b>Hash</b> (<code>createHash('sha256')</code>): a fixed-size fingerprint of data, for checksums and cache keys. Not for passwords.</li>
<li><b>HMAC</b> (<code>createHmac('sha256', secret)</code>): a hash with a secret key, for signing webhooks and tokens.</li>
<li><b>Random</b>: <code>randomUUID()</code>, <code>randomBytes(n)</code>, <code>randomInt(min, max)</code>: cryptographically secure, unlike <code>Math.random()</code>.</li>
<li><b>Passwords</b>: use a slow, salted algorithm: <code>crypto.scrypt</code>, or the <code>bcrypt</code>/<code>argon2</code> packages.</li>
<li>Compare secrets with <code>timingSafeEqual</code> to avoid timing attacks.</li></ul>`,
      TRY(`
const crypto = require('node:crypto');

const hash = (text) => crypto.createHash('sha256').update(text).digest('hex');
console.log(hash('hello'));
console.log(hash('hello!'));                         // tiny change, completely different hash

const secret = 'webhook-secret';
const payload = JSON.stringify({ event: 'payment.succeeded', amount: 4999 });
const signature = crypto.createHmac('sha256', secret).update(payload).digest('hex');
console.log('signature:', signature);

function verify(body, sig) {
  const expected = Buffer.from(crypto.createHmac('sha256', secret).update(body).digest('hex'));
  const given = Buffer.from(sig);
  return expected.length === given.length && crypto.timingSafeEqual(expected, given);
}
console.log('valid:', verify(payload, signature), 'tampered:', verify(payload.replace('4999', '1'), signature));

console.log(crypto.randomUUID().length, crypto.randomBytes(16).toString('hex').length);`),
      CODE(`
// Password hashing with scrypt (built in)
import { scrypt, randomBytes, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
const scryptAsync = promisify(scrypt);

export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const key = await scryptAsync(password, salt, 64);
  return \`\${salt}:\${key.toString('hex')}\`;
}

export async function checkPassword(password, stored) {
  const [salt, keyHex] = stored.split(':');
  const key = await scryptAsync(password, salt, 64);
  return timingSafeEqual(key, Buffer.from(keyHex, 'hex'));
}`, 'js'),
    ],
  },
  {
    id: 'node-url', title: 'Node.js URL & Query Strings',
    body: [
      `<p>Use the WHATWG <code>URL</code> class (global) to parse and build URLs safely, and <code>URLSearchParams</code> for query strings: they handle encoding for you.</p>`,
      TRY(`
const url = new URL('https://api.example.com:8443/v1/products?category=books&sort=price#reviews');
console.log(url.protocol, url.hostname, url.port, url.pathname, url.hash);
console.log(url.searchParams.get('category'), url.searchParams.has('page'));

url.searchParams.set('page', '2');
url.searchParams.append('tag', 'sci-fi & fantasy');    // encoded automatically
url.searchParams.delete('sort');
console.log(url.href);

const params = new URLSearchParams({ q: 'node.js streams', limit: '10' });
console.log(params.toString());
console.log(Object.fromEntries(new URLSearchParams('a=1&b=2&a=3')));
console.log(new URLSearchParams('a=1&b=2&a=3').getAll('a'));

const api = new URL('/users/42', 'https://example.com/api/');   // resolve relative URLs
console.log(api.href);`),
    ],
  },
  {
    id: 'node-assert', title: 'Node.js Assert',
    body: [
      `<p><code>node:assert</code> throws an <code>AssertionError</code> when a condition is false. It's used by the built-in test runner, and for checking invariants in your own code. Prefer <code>node:assert/strict</code> (or the <code>strict*</code> methods), which compare with <code>===</code>.</p>`,
      TRY(`
const assert = require('node:assert/strict');

function applyDiscount(price, percent) {
  assert.ok(percent >= 0 && percent <= 100, 'percent must be between 0 and 100');
  return Math.round(price * (1 - percent / 100) * 100) / 100;
}

assert.equal(applyDiscount(80, 25), 60);
assert.deepEqual({ items: [1, 2] }, { items: [1, 2] });
assert.throws(() => applyDiscount(10, 150), { name: 'AssertionError' });
assert.match('order-2026-001', /^order-\\d{4}-\\d{3}$/);
console.log('All assertions passed');

try {
  applyDiscount(10, -5);
} catch (err) {
  console.log(err.name, err.code);
}

async function check() {
  await assert.rejects(Promise.reject(new TypeError('bad input')), TypeError);
  console.log('rejects passed');
}
check();`),
    ],
  },
]);

addDocs('nodejs', 'Asynchronous Node.js', [
  {
    id: 'node-callbacks', title: 'Node.js Callbacks',
    body: [
      `<p>Node's original async style is the <b>error-first callback</b>: the last argument is a function called as <code>callback(err, result)</code>. Check <code>err</code> first. Deeply nested callbacks become hard to read ("callback hell"), which is why modern code uses promises and <code>async</code>/<code>await</code>.</p>`,
      TRY(`
const fs = require('node:fs');

fs.writeFileSync('a.txt', 'first ');
fs.writeFileSync('b.txt', 'second');

// Callback style: nested steps
fs.readFile('a.txt', 'utf8', (err, a) => {
  if (err) return console.log('error:', err.message);
  fs.readFile('b.txt', 'utf8', (err, b) => {
    if (err) return console.log('error:', err.message);
    fs.writeFile('ab.txt', a + b, (err) => {
      if (err) return console.log('error:', err.message);
      console.log('combined:', fs.readFileSync('ab.txt', 'utf8'));

      fs.readFile('nope.txt', 'utf8', (err, data) => {
        console.log('missing file →', err.code, data);
      });
    });
  });
});`),
    ],
  },
  {
    id: 'node-promises', title: 'Node.js Promises & async/await',
    body: [
      `<p>Most Node APIs have promise versions (<code>node:fs/promises</code>, <code>node:timers/promises</code>, <code>node:stream/promises</code>), and <code>util.promisify</code> converts the rest. With <code>async</code>/<code>await</code>, asynchronous code reads like synchronous code, and errors are handled with <code>try/catch</code>.</p>
<ul><li>Run independent operations <b>in parallel</b> with <code>Promise.all</code> (fails fast) or <code>Promise.allSettled</code> (waits for all).</li>
<li><code>Promise.race</code> / <code>Promise.any</code> for the first to finish / succeed.</li>
<li>Avoid <code>await</code> inside loops when the iterations don't depend on each other.</li></ul>`,
      TRY(`
const { setTimeout: sleep } = require('node:timers/promises');

async function fetchUser(id) {
  await sleep(100);
  if (id === 3) throw new Error(\`user \${id} not found\`);
  return { id, name: ['Ada', 'Linus'][id - 1] };
}

async function main() {
  const a = await fetchUser(1);              // waits ~100 ms
  const b = await fetchUser(2);              // then another ~100 ms
  console.log('sequential:', a.name, b.name);

  const users = await Promise.all([fetchUser(1), fetchUser(2)]);   // both at once: ~100 ms
  console.log('parallel:', users.map(u => u.name));

  const results = await Promise.allSettled([fetchUser(1), fetchUser(3)]);
  console.log(results.map(r => r.status === 'fulfilled' ? r.value.name : r.reason.message));

  try {
    await fetchUser(3);
  } catch (err) {
    console.log('caught:', err.message);
  }
}

main();`),
    ],
  },
  {
    id: 'node-error-handling', title: 'Node.js Error Handling',
    body: [
      `<ul><li><b>Synchronous code</b>: <code>try/catch</code>.</li>
<li><b>Promises / async</b>: <code>try/catch</code> around <code>await</code>, or <code>.catch()</code>. An <b>unhandled rejection crashes</b> the process (Node 15+).</li>
<li><b>Callbacks</b>: check the <code>err</code> argument.</li>
<li><b>Event emitters</b>: listen for <code>'error'</code>.</li>
<li>Create <b>custom error classes</b> with a <code>code</code> or HTTP status, so callers can react to specific errors.</li>
<li>Distinguish <b>operational errors</b> (bad input, network down: handle them) from <b>programmer errors</b> (bugs: log, crash, restart with a process manager).</li>
<li><code>process.on('uncaughtException')</code> and <code>'unhandledRejection'</code> are a last resort for logging before exiting, not a way to keep running.</li></ul>`,
      TRY(`
class AppError extends Error {
  constructor(message, { status = 500, code = 'INTERNAL', cause } = {}) {
    super(message, { cause });
    this.name = this.constructor.name;
    this.status = status;
    this.code = code;
  }
}
class NotFoundError extends AppError {
  constructor(what) { super(\`\${what} not found\`, { status: 404, code: 'NOT_FOUND' }); }
}

const db = new Map([[1, { id: 1, title: 'Node.js in Action' }]]);

async function getBook(id) {
  if (!Number.isInteger(id)) throw new AppError('id must be an integer', { status: 400, code: 'BAD_REQUEST' });
  await new Promise(r => setTimeout(r, 10));
  const book = db.get(id);
  if (!book) throw new NotFoundError(\`Book \${id}\`);
  return book;
}

async function handle(id) {
  try {
    const book = await getBook(id);
    console.log(200, book.title);
  } catch (err) {
    if (err instanceof AppError) console.log(err.status, err.code, err.message);
    else console.log(500, 'Unexpected error');
  }
}

async function main() {
  await handle(1);
  await handle(7);
  await handle('x');
  const wrapped = new AppError('Could not save order', { cause: new Error('connection reset') });
  console.log(wrapped.message, '← caused by:', wrapped.cause.message);
}
main();`),
    ],
  },
  {
    id: 'node-async-patterns', title: 'Node.js Async Patterns',
    body: [
      `<p>Common patterns in production code:</p>
<ul><li><b>Retry with exponential backoff</b> for flaky network calls.</li>
<li><b>Timeouts and cancellation</b> with <code>AbortController</code> / <code>AbortSignal.timeout(ms)</code> (supported by <code>fetch</code>, timers, fs and streams).</li>
<li><b>Limited concurrency</b>: process many items, but only N at a time (to protect a database or an API rate limit).</li>
<li><b>Async iteration</b>: <code>for await (const item of source)</code> over streams and async generators.</li></ul>`,
      TRY(`
const { setTimeout: sleep } = require('node:timers/promises');

async function retry(fn, { attempts = 4, baseMs = 20 } = {}) {
  for (let i = 1; ; i++) {
    try {
      return await fn(i);
    } catch (err) {
      if (i >= attempts) throw err;
      const wait = baseMs * 2 ** (i - 1);
      console.log(\`attempt \${i} failed (\${err.message}), retrying in \${wait} ms\`);
      await sleep(wait);
    }
  }
}

async function mapLimit(items, limit, fn) {
  const results = [];
  let next = 0, running = 0, maxRunning = 0;
  async function worker() {
    while (next < items.length) {
      const index = next++;
      running++; maxRunning = Math.max(maxRunning, running);
      results[index] = await fn(items[index]);
      running--;
    }
  }
  await Promise.all(Array.from({ length: limit }, worker));
  return { results, maxRunning };
}

async function* paginate() {                     // async generator
  for (let page = 1; page <= 3; page++) {
    await sleep(10);
    yield [\`item\${page}a\`, \`item\${page}b\`];
  }
}

async function main() {
  const value = await retry(async (attempt) => {
    if (attempt < 3) throw new Error('ECONNRESET');
    return 'ok on attempt ' + attempt;
  });
  console.log(value);

  const { results, maxRunning } = await mapLimit([1, 2, 3, 4, 5, 6], 2, async (n) => { await sleep(20); return n * n; });
  console.log(results, 'max in parallel:', maxRunning);

  try {
    await sleep(1000, null, { signal: AbortSignal.timeout(50) });
  } catch (err) {
    console.log('cancelled:', err.name);
  }

  for await (const page of paginate()) console.log('page', page);
}
main();`),
    ],
  },
]);
