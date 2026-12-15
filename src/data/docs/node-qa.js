// Node.js interview questions with model answers. Output questions are checked against real Node.js by npm test.
(() => {
const B = 'Beginner', I = 'Intermediate', A = 'Advanced';

addQA('nodejs', 'Fundamentals', [
  QA(B, 'What is Node.js, and how is it different from JavaScript in the browser?',
    `<p>Node.js is a JavaScript <b>runtime</b> built on Google's V8 engine and the libuv library, used to run JavaScript outside the browser (servers, CLIs, tooling). Same language, different environment: Node has no DOM, <code>window</code> or <code>document</code>, but it has access to the file system, network sockets, processes and environment variables through core modules (<code>fs</code>, <code>http</code>, <code>child_process</code>…), its own module system (CommonJS, plus ES modules), and <code>process</code>/<code>Buffer</code> globals. You also control the Node version, rather than depending on users' browsers.</p>`),
  QA(B, 'Is Node.js single-threaded?',
    `<p>Your JavaScript runs on a <b>single main thread</b> with one event loop. But Node itself is not single-threaded: libuv has a <b>thread pool</b> (4 threads by default, <code>UV_THREADPOOL_SIZE</code>) for file system work, DNS lookups, compression and some crypto, and the OS handles network I/O asynchronously. V8 also uses helper threads for garbage collection. For parallel JavaScript you use <code>worker_threads</code> or multiple processes (<code>cluster</code>, PM2, containers).</p>`),
  QA(B, 'What does "non-blocking I/O" mean, and why is it good for servers?',
    `<p>When Node starts an I/O operation (read a file, query a database, call an API), it doesn't wait: it registers a callback/promise and keeps running other code. When the operation completes, the event loop runs the callback. A server therefore spends no threads waiting, and one process can handle thousands of concurrent connections with little memory. The trade-off: CPU-heavy code still blocks, because it runs on the one JavaScript thread.</p>`),
  QA(B, 'What is npm, and what are package.json and package-lock.json?',
    `<p><b>npm</b> is Node's package manager and registry. <code>package.json</code> describes the project: name, version, scripts, <code>dependencies</code> (needed at runtime), <code>devDependencies</code> (tests, build tools), version ranges, <code>"type": "module"</code>, <code>engines</code>. <code>package-lock.json</code> records the exact version of every installed package (including nested ones) so all machines and CI get identical installs; commit it and use <code>npm ci</code> in CI.</p>`),
  QA(B, 'What is the difference between dependencies and devDependencies? And what do ^ and ~ mean?',
    `<p><code>dependencies</code> are needed to run the app in production (express, pg); <code>devDependencies</code> only for development (jest, eslint, typescript), and are skipped by <code>npm ci --omit=dev</code>. With semantic versioning <code>MAJOR.MINOR.PATCH</code>: <code>^1.4.2</code> accepts any 1.x.x ≥ 1.4.2 (no new major), <code>~1.4.2</code> accepts 1.4.x only, and <code>1.4.2</code> pins exactly.</p>`),
  QA(B, 'What are CommonJS and ES modules? How do they differ?',
    `<p><b>CommonJS</b> (<code>require</code>/<code>module.exports</code>) is Node's original system: synchronous, resolved at runtime, with <code>__dirname</code>/<code>__filename</code>. <b>ES modules</b> (<code>import</code>/<code>export</code>) are the JavaScript standard: static structure (analysed before running, enabling tree-shaking), asynchronous loading, top-level <code>await</code>, strict mode by default, <code>import.meta.url</code>/<code>dirname</code>. A file is ESM if it's <code>.mjs</code> or <code>.js</code> under <code>"type": "module"</code>. ESM can import CommonJS; CommonJS can load ESM with <code>import()</code> or, in Node 22.12+, <code>require()</code> (for ESM without top-level await).</p>`),
  QA(B, 'What is the difference between module.exports and exports?',
    `<p><code>exports</code> is a variable that initially points to the same object as <code>module.exports</code>, and <code>require</code> returns <code>module.exports</code>. Adding properties (<code>exports.add = …</code>) works through either. But reassigning <code>exports = { … }</code> only rebinds the local variable, so nothing is exported; to export a single function or new object, assign <code>module.exports = …</code>.</p>`),
  QA(B, 'What are __dirname and __filename, and how do you get them in ES modules?',
    `<p>In CommonJS they are the absolute path of the current file's folder and of the file itself (from the module wrapper), not the process's working directory (<code>process.cwd()</code>). In ES modules use <code>import.meta.dirname</code> and <code>import.meta.filename</code> (Node 20.11+), or <code>path.dirname(fileURLToPath(import.meta.url))</code> on older versions.</p>`),
  QA(B, 'How do you read environment variables, and how should configuration be handled?',
    `<p>Through <code>process.env.NAME</code>: values are always strings (or <code>undefined</code>), so convert and validate them (<code>Number(process.env.PORT ?? 3000)</code>). Keep config and secrets out of code (twelve-factor), load a local <code>.env</code> with <code>node --env-file=.env</code> (20.6+) or dotenv, never commit <code>.env</code>, validate everything at startup and fail fast, and use a secret manager in production.</p>`),
  QA(I, 'What is the module wrapper, and how does require() work?',
    `<p>Node wraps each CommonJS file in a function: <code>(function (exports, require, module, __filename, __dirname) { … })</code>, which gives each file its own scope and those five variables. <code>require(id)</code>: resolves the path (core module → relative/absolute file with <code>.js</code>/<code>.json</code>/<code>.node</code> or <code>index.js</code> → <code>node_modules</code> folders up the tree, using package.json <code>exports</code>/<code>main</code>), checks the cache (<code>require.cache</code>), otherwise loads and runs the file, caches the module, and returns <code>module.exports</code>.</p>`),
  QA(I, 'What happens with circular dependencies in CommonJS?',
    `<p>If <code>a.js</code> requires <code>b.js</code> and <code>b.js</code> requires <code>a.js</code>, the second <code>require('./a')</code> returns a's <b>partially filled</b> <code>module.exports</code> (whatever was exported before a required b), because a is already in the cache but hasn't finished running. This causes <code>undefined</code> functions. Fixes: restructure so shared code lives in a third module, require lazily inside functions, or export before requiring. ES modules handle cycles with live bindings but can still hit temporal dead zone errors.</p>`),
]);

addQA('nodejs', 'Event loop & async', [
  QA(B, 'What is the event loop?',
    `<p>The mechanism (implemented by libuv) that lets Node run asynchronous callbacks on its single JavaScript thread. After the main script runs, the loop repeatedly goes through phases: <b>timers</b> (expired <code>setTimeout</code>/<code>setInterval</code>), <b>pending callbacks</b>, <b>poll</b> (wait for and run I/O callbacks), <b>check</b> (<code>setImmediate</code>), and <b>close callbacks</b>. Between callbacks it drains the <code>process.nextTick</code> queue and then the promise microtask queue. When nothing is pending, the process exits.</p>`),
  QA(I, 'What is the difference between process.nextTick, setImmediate and setTimeout(fn, 0)?',
    `<p><code>process.nextTick</code> runs right after the current operation, before promise callbacks and before the loop continues: it can starve I/O if used recursively. <code>setImmediate</code> runs in the <b>check phase</b>, after I/O callbacks of the current iteration. <code>setTimeout(fn, 0)</code> (really 1 ms) runs in the <b>timers phase</b> of a later iteration. In the main module the order of <code>setTimeout 0</code> vs <code>setImmediate</code> is not deterministic; inside an I/O callback, <code>setImmediate</code> always runs first.</p>`),
  QA(I, 'What is the order of the output?',
    `<pre>sync 1
sync 2
nextTick
promise
microtask
timeout</pre><p>Synchronous code runs first. Then the nextTick queue, then microtasks (promise callbacks and <code>queueMicrotask</code>, in the order they were queued). The timer callback runs later, in the timers phase of the event loop.</p>`,
    `setTimeout(() => console.log('timeout'), 0);
Promise.resolve().then(() => console.log('promise'));
process.nextTick(() => console.log('nextTick'));
queueMicrotask(() => console.log('microtask'));
console.log('sync 1');
console.log('sync 2');`),
  QA(I, 'What is the order of the output inside an I/O callback?',
    `<pre>readFile done
nextTick
immediate
timeout</pre><p>Inside an I/O callback the loop is in the poll phase; next comes the check phase (<code>setImmediate</code>), and only in the next iteration the timers phase, so <code>setImmediate</code> always wins here. The nextTick callback runs as soon as the current callback finishes.</p>`,
    `const fs = require('fs');
fs.readFile(__filename, () => {
  setTimeout(() => console.log('timeout'), 0);
  setImmediate(() => console.log('immediate'));
  process.nextTick(() => console.log('nextTick'));
  console.log('readFile done');
});`),
  QA(B, 'What are error-first callbacks?',
    `<p>Node's callback convention: the callback's first argument is an error (or <code>null</code>) and the following ones are results: <code>fs.readFile(p, (err, data) =&gt; { if (err) return handle(err); … })</code>. Always check <code>err</code> first and return. <code>util.promisify</code> converts such functions to promise-returning ones.</p>`),
  QA(B, 'What is callback hell, and how do you avoid it?',
    `<p>Deeply nested callbacks for sequential async steps: hard to read, and error handling must be repeated at every level. Avoid it with <b>promises</b> and <b>async/await</b> (flat code, one <code>try/catch</code>), by naming and extracting functions, and with helpers like <code>Promise.all</code> for parallel work.</p>`),
  QA(I, 'How do you run async operations in parallel, and what is the difference between Promise.all, allSettled, race and any?',
    `<p>Start the operations without awaiting each one, then await them together. <code>Promise.all</code> resolves with all results or rejects on the first failure (fail fast). <code>allSettled</code> waits for all and gives each <code>{status, value|reason}</code>. <code>race</code> settles with the first to settle (success or failure): good for timeouts. <code>any</code> resolves with the first success and rejects only if all fail (<code>AggregateError</code>). For many items, limit concurrency (e.g. <code>p-limit</code>) to protect databases and APIs.</p>`),
  QA(I, 'What does this print (await and microtasks)?',
    `<pre>start
end
A
B
C</pre><p><code>start</code> logs, then <code>await null</code> pauses <code>main</code>, and <code>end</code> logs. Microtask turn 1: <code>main</code> resumes and logs <code>A</code> (queuing its next step, since <code>await f()</code> waits one turn), and the empty <code>.then</code> runs (queuing <code>C</code>). Turn 2: the queue is [main's continuation, C], so <code>B</code> logs before <code>C</code>.</p>`,
    `async function f() {
  console.log('A');
}
async function main() {
  console.log('start');
  await null;
  await f();
  console.log('B');
}
main();
Promise.resolve().then(() => {}).then(() => console.log('C'));
console.log('end');`),
  QA(I, 'How do you handle errors in async/await, and what happens to an unhandled rejection?',
    `<p>Wrap <code>await</code>s in <code>try/catch</code> (or attach <code>.catch()</code>), and handle errors at a boundary (an Express error middleware, a job runner). Since Node 15, an <b>unhandled promise rejection crashes the process</b> by default (<code>--unhandled-rejections=throw</code>). Watch out for fire-and-forget calls without <code>await</code> or <code>.catch</code>, and for <code>forEach(async …)</code>, which doesn't wait or catch.</p>`),
  QA(A, 'What does "blocking the event loop" mean, and how do you detect and avoid it?',
    `<p>Any long synchronous work (a big loop, <code>JSON.parse</code> of a huge payload, a catastrophic regex, <code>*Sync</code> fs calls, synchronous crypto) stops the loop: no other request, timer or I/O callback runs until it finishes, so latency spikes for every user. Detect it with <code>perf_hooks.monitorEventLoopDelay()</code>, APM tools, clinic.js and CPU profiles. Avoid it by using async APIs, streaming, splitting work into chunks (<code>setImmediate</code> between them), moving CPU work to worker threads or a job queue, and limiting input sizes.</p>`),
  QA(A, 'Which operations use the libuv thread pool, and why does that matter?',
    `<p>File system operations, <code>dns.lookup</code>, some <code>crypto</code> functions (<code>pbkdf2</code>, <code>scrypt</code>, <code>randomBytes</code> async), and <code>zlib</code> run on the thread pool, which has <b>4 threads by default</b>. Network I/O does not (it uses the OS's async mechanisms). If you do many slow pool operations at once (e.g. password hashing on every login), they queue up and delay file reads and DNS lookups too. Increase <code>UV_THREADPOOL_SIZE</code> (before the pool starts) or move the work elsewhere.</p>`),
]);

addQA('nodejs', 'Core modules', [
  QA(B, 'What is the EventEmitter?',
    `<p>The class from <code>node:events</code> that implements the publish/subscribe pattern: <code>on</code>/<code>once</code>/<code>off</code> register listeners and <code>emit(name, ...args)</code> calls them <b>synchronously</b> in registration order. Streams, servers, sockets and <code>process</code> extend it. An <code>'error'</code> event with no listener throws. More than 10 listeners for one event prints a possible-memory-leak warning (<code>setMaxListeners</code> changes the limit).</p>`),
  QA(I, 'What does this print (EventEmitter once and off)?',
    `<pre>before emit
listener 1: 42
listener 2: 42
after emit
false</pre><p>Listeners run synchronously, in order, inside <code>emit</code>. <code>once</code> removes the second listener after its first call; the first listener was removed with <code>off</code>, so the second <code>emit</code> finds no listeners and returns <code>false</code>.</p>`,
    `const EventEmitter = require('events');
const e = new EventEmitter();
const first = (v) => console.log('listener 1:', v);
e.on('data', first);
e.once('data', (v) => console.log('listener 2:', v));
console.log('before emit');
e.emit('data', 42);
console.log('after emit');
e.off('data', first);
console.log(e.emit('data', 7));`),
  QA(B, 'What is a Buffer?',
    `<p>A fixed-length chunk of raw bytes (a subclass of <code>Uint8Array</code>), allocated outside the V8 heap, used for binary data: files, network packets, images, crypto. Create with <code>Buffer.from(string, encoding)</code>, <code>Buffer.alloc(size)</code> (zero-filled; <code>allocUnsafe</code> is faster but may contain old memory), convert with <code>buf.toString('utf8'|'hex'|'base64')</code>. Note that string length ≠ byte length: <code>Buffer.byteLength('é')</code> is 2.</p>`),
  QA(I, 'What does this print (Buffer length and encodings)?',
    `<pre>4 5
&lt;Buffer 63 61 66 c3 a9&gt;
636166c3a9 Y2Fmw6k=</pre><p>The string has 4 characters, but é takes 2 bytes in UTF-8, so the buffer is 5 bytes. A Buffer prints its bytes in hex; <code>toString</code> converts to other encodings.</p>`,
    `const s = 'café';
const b = Buffer.from(s);
console.log(s.length, b.length);
console.log(b);
console.log(b.toString('hex'), b.toString('base64'));`),
  QA(B, 'Why use path.join instead of string concatenation?',
    `<p>Because path separators differ (<code>/</code> on Linux/macOS, <code>\\\\</code> on Windows), and <code>path.join</code>/<code>path.resolve</code> also normalise duplicate slashes and <code>..</code> segments. Use <code>path.join(__dirname, 'views')</code> for paths relative to the current file, and <code>path.resolve</code> for absolute paths.</p>`),
  QA(I, 'What is the difference between fs.readFile, fs.readFileSync and fs.createReadStream?',
    `<p><code>readFileSync</code> blocks the event loop until the whole file is read: fine at startup or in CLIs, bad in request handlers. <code>readFile</code> (callback or promise) reads the whole file asynchronously into memory. <code>createReadStream</code> reads it in chunks (64 KB by default), so memory stays constant whatever the file size, and you can start processing or sending data immediately. Use streams for large files and for piping to responses.</p>`),
  QA(I, 'What does util.promisify do, and how would you write it?',
    `<p>It converts a function that takes an error-first callback into one that returns a promise. A minimal version: <code>const promisify = (fn) =&gt; (...args) =&gt; new Promise((resolve, reject) =&gt; fn(...args, (err, value) =&gt; err ? reject(err) : resolve(value)));</code>. The real one also respects a <code>util.promisify.custom</code> symbol and preserves <code>this</code>.</p>`),
  QA(A, 'How would you hash passwords in Node.js, and why not SHA-256?',
    `<p>SHA-256 is designed to be fast, so attackers can try billions of guesses per second against a leaked database. Use a slow, salted, memory-hard algorithm: <code>crypto.scrypt</code> (built in), <b>argon2</b> or <b>bcrypt</b>, with a unique random salt per password (stored alongside the hash), and compare with <code>crypto.timingSafeEqual</code>. Never store plaintext or reversibly-encrypted passwords.</p>`),
]);

addQA('nodejs', 'Streams & performance', [
  QA(B, 'What are streams, and what types are there?',
    `<p>Objects that process data incrementally in chunks instead of all at once. Types: <b>Readable</b> (source: file read stream, HTTP request), <b>Writable</b> (destination: file write stream, HTTP response), <b>Duplex</b> (both, e.g. a TCP socket) and <b>Transform</b> (a duplex that modifies data, e.g. gzip). Benefits: constant memory for any data size, and lower latency because processing starts with the first chunk.</p>`),
  QA(I, 'What is backpressure, and how is it handled?',
    `<p>When a readable produces data faster than the writable can consume it, the data piles up in memory. <code>writable.write()</code> returns <code>false</code> when its internal buffer passes <code>highWaterMark</code>; the producer should pause and resume on the <code>'drain'</code> event. <code>pipe()</code> and especially <code>stream.pipeline()</code> do this automatically; <code>pipeline</code> also destroys all streams and reports errors if any stream fails, so prefer it.</p>`),
  QA(I, 'How would you process a 20 GB log file in Node.js?',
    `<p>Never read it whole. Stream it: <code>fs.createReadStream</code> → <code>readline.createInterface</code> (or a Transform that splits lines) → process each line with <code>for await</code>, aggregating results in small data structures, and write output with a write stream through <code>pipeline()</code>. Memory stays constant. To use more cores, split the file by byte ranges across worker threads.</p>`),
  QA(I, 'How do you scale a Node.js application across CPU cores and machines?',
    `<p>Run several processes: one per core with <code>cluster</code> or PM2 (<code>-i max</code>), or one per container scaled by Kubernetes/ECS, behind a load balancer. Keep processes <b>stateless</b>: sessions, caches, rate-limit counters and WebSocket fan-out in Redis or a database. Use worker threads for CPU-heavy tasks inside a process, and queues (BullMQ, SQS) to move slow work out of the request path.</p>`),
  QA(I, 'What is the difference between worker_threads, cluster and child_process?',
    `<p><b>worker_threads</b>: threads inside one process, each with its own V8 isolate and event loop; cheap messaging and optional shared memory (<code>SharedArrayBuffer</code>): for CPU-bound JavaScript. <b>cluster</b>: multiple Node processes sharing a server port: to use all cores for a web server. <b>child_process</b>: run any program (or another Node script with <code>fork</code>), communicating through stdio or IPC: for shell tools like ffmpeg or git.</p>`),
  QA(A, 'How do you find and fix a memory leak in a Node.js service?',
    `<p>Symptoms: heap usage that grows over time and never returns, more GC time, eventual crashes (heap out of memory). Diagnose: monitor <code>process.memoryUsage()</code>; take heap snapshots a few minutes apart (Chrome DevTools via <code>--inspect</code>, <code>--heapsnapshot-signal</code>, <code>v8.writeHeapSnapshot()</code>) and compare which objects grow and what retains them. Common causes: unbounded in-memory caches or Maps, event listeners added per request and never removed, timers/intervals not cleared, closures capturing large objects, global arrays of requests. Fix with bounded caches (LRU + TTL), removing listeners, <code>WeakMap</code>, and cleanup.</p>`),
  QA(A, 'How do you make a slow Node.js API faster?',
    `<p>Measure first (APM, logs with timings, profiling, load tests). Then: fix N+1 queries and add indexes; run independent I/O in parallel; cache results (memory/Redis/HTTP caching); paginate and select only needed fields; stream big responses; compress; move CPU work off the main thread and slow work to background jobs; use connection pooling and keep-alive; reduce JSON payload sizes; and scale horizontally.</p>`),
]);

addQA('nodejs', 'Express & APIs', [
  QA(B, 'What is Express, and what is middleware?',
    `<p>Express is a minimal web framework for Node, adding routing, middleware and request/response helpers on top of <code>http</code>. A middleware is a function <code>(req, res, next)</code> that runs in order for matching requests: it can read or modify <code>req</code>/<code>res</code>, end the response, or call <code>next()</code> to continue (<code>next(err)</code> jumps to error handlers). Examples: body parsing, logging, authentication, CORS, rate limiting.</p>`),
  QA(I, 'How does error handling work in Express?',
    `<p>Error-handling middleware has four parameters <code>(err, req, res, next)</code> and is registered last. Errors thrown synchronously in handlers, or passed with <code>next(err)</code>, go there. In Express 4, rejected promises in async handlers are <b>not</b> caught (you need <code>try/catch</code> + <code>next(err)</code> or a wrapper); Express 5 forwards them automatically. Send a safe message and status to the client and log the details; never leak stack traces.</p>`),
  QA(B, 'What is the difference between req.params, req.query and req.body?',
    `<p><code>req.params</code>: named route segments (<code>/users/:id</code> → <code>req.params.id</code>). <code>req.query</code>: query-string values (<code>?page=2</code>). <code>req.body</code>: the parsed request body, available only after body-parsing middleware such as <code>express.json()</code>. All are strings or client-supplied data: validate and convert them.</p>`),
  QA(I, 'How would you design a REST API for orders?',
    `<p>Resources as plural nouns: <code>GET /orders</code> (filter, sort, paginate with query params), <code>GET /orders/:id</code>, <code>POST /orders</code> (201 + Location), <code>PATCH /orders/:id</code>, <code>DELETE /orders/:id</code> (204); nested <code>/orders/:id/items</code>. Correct status codes (400 validation, 401 unauthenticated, 403 forbidden, 404, 409 conflict, 422, 429, 500), a consistent error body, input validation (zod/joi), versioning (<code>/v1</code>), idempotency keys for payments, auth, rate limiting, and OpenAPI documentation.</p>`),
  QA(I, 'How do JWT authentication and session authentication compare?',
    `<p><b>Sessions</b>: the server stores state and the client holds a random session ID cookie; revoking is easy (delete the session) but you need a shared store (Redis) across instances. <b>JWT</b>: a signed, self-contained token checked without a lookup, which scales easily, but revocation before expiry is hard and tokens can grow large. Common practice: short-lived access tokens (5–15 min) plus rotating refresh tokens in <code>HttpOnly</code>, <code>Secure</code>, <code>SameSite</code> cookies. Never store sensitive data in a JWT payload (it's only encoded) and always verify the signature and algorithm.</p>`),
  QA(I, 'What is CORS, and how do you configure it in Node?',
    `<p>Cross-Origin Resource Sharing: browsers block JavaScript from reading responses from another origin unless the server allows it with headers like <code>Access-Control-Allow-Origin</code>. For non-simple requests the browser first sends a preflight <code>OPTIONS</code> request. In Express use the <code>cors</code> middleware with an explicit allow-list of origins (not <code>*</code> when sending cookies, which also needs <code>credentials: true</code>). CORS protects users in browsers; it is not server-side access control.</p>`),
  QA(A, 'How do you implement graceful shutdown?',
    `<p>On <code>SIGTERM</code>/<code>SIGINT</code>: mark the instance unhealthy (so the load balancer stops routing), stop accepting new connections (<code>server.close()</code>), let in-flight requests finish (with a timeout, closing idle keep-alive connections with <code>server.closeIdleConnections()</code>), stop background workers, close database pools and message-queue connections, flush logs, then <code>process.exit(0)</code>. A hard timeout forces exit if something hangs. This prevents dropped requests during deployments.</p>`),
  QA(A, 'How do you implement rate limiting for an API running on several servers?',
    `<p>Count requests per client key (API key, user ID or IP) in a <b>shared store</b> such as Redis, so all instances see the same counters. Algorithms: fixed window (simple, bursty at edges), sliding window, or <b>token bucket</b> (allows short bursts, smooth average). Use atomic operations (<code>INCR</code> + <code>EXPIRE</code> or a Lua script), return <code>429 Too Many Requests</code> with <code>Retry-After</code> and <code>RateLimit-*</code> headers, and apply stricter limits to login and expensive endpoints. Often done at the API gateway instead.</p>`),
]);

addQA('nodejs', 'Security & production', [
  QA(I, 'What are the most important security practices for a Node.js API?',
    `<p>Validate all input with schemas; use parameterised queries (SQL/NoSQL injection); hash passwords with argon2/bcrypt/scrypt; secure cookies (<code>HttpOnly</code>, <code>Secure</code>, <code>SameSite</code>); security headers with <code>helmet</code>; CORS allow-lists; rate limits and body size limits; never use <code>eval</code> or <code>exec</code> with user input; prevent path traversal and prototype pollution; keep dependencies updated (<code>npm audit</code>, Dependabot); secrets in env vars / secret managers; don't leak stack traces; run as a non-root user; log security events.</p>`),
  QA(I, 'What is prototype pollution?',
    `<p>An attack where untrusted input sets properties on <code>Object.prototype</code>, for example through a naive deep merge or <code>set(obj, path, value)</code> with a key like <code>__proto__</code> or <code>constructor.prototype</code>. Every object then inherits the attacker's properties (e.g. <code>isAdmin: true</code>), which can bypass checks or lead to code execution. Prevent it by validating input with schemas, skipping those keys, using <code>Object.create(null)</code> or <code>Map</code> for dictionaries, and keeping libraries updated.</p>`),
  QA(I, 'How do you handle uncaughtException and unhandledRejection?',
    `<p>Treat them as fatal: the process may be in an unknown state. Register handlers only to <b>log</b> the error (and report to monitoring), then exit with a non-zero code and let the process manager (PM2, Kubernetes, systemd) restart it. Don't use them to keep the process running. Better still, catch errors where they happen and handle operational errors (bad input, network failures) properly.</p>`),
  QA(I, 'How do you deploy a Node.js app to production?',
    `<p>Build a minimal Docker image (<code>npm ci --omit=dev</code>, non-root user, LTS Node), set <code>NODE_ENV=production</code>, configure through env vars, run several instances behind a load balancer or on a PaaS/Kubernetes with health checks (<code>/healthz</code>, <code>/readyz</code>), graceful shutdown, structured JSON logs to stdout, metrics and tracing (OpenTelemetry), automatic restarts, and CI/CD that runs tests and lint before deploying. Serverless (Lambda, Cloud Run) is an option for spiky workloads.</p>`),
  QA(A, 'What is AsyncLocalStorage, and when would you use it?',
    `<p>A class from <code>node:async_hooks</code> that stores data for the duration of an asynchronous operation chain, like thread-local storage for async code. Typical use: set a request ID (or user, tenant, transaction) at the start of each request, and read it anywhere in the call chain (loggers, database layer) without passing it through every function. OpenTelemetry and many APM tools rely on it.</p>`),
]);

addQA('nodejs', 'Output & tricky questions', [
  QA(I, 'What does this print (timer vs promise)?',
    `<pre>1
4
3
2</pre><p><code>1</code> and <code>4</code> are synchronous. The promise callback (<code>3</code>) is a microtask and runs before the timer (<code>2</code>), which waits for the timers phase.</p>`,
    `console.log(1);
setTimeout(() => console.log(2), 0);
Promise.resolve().then(() => console.log(3));
console.log(4);`),
  QA(I, 'What does this print (nested nextTick and promises)?',
    `<pre>tick 1
tick 2
promise 1
promise 2</pre><p>Node empties the whole nextTick queue, including ticks added while it runs, before moving to promise microtasks.</p>`,
    `Promise.resolve().then(() => console.log('promise 1'));
process.nextTick(() => {
  console.log('tick 1');
  process.nextTick(() => console.log('tick 2'));
  Promise.resolve().then(() => console.log('promise 2'));
});`),
  QA(I, 'What does this print (require cache)?',
    `<pre>loading counter
1
2
true</pre><p>Modules are cached after their first load, so the second <code>require</code> returns the same object: the module code runs once, and the state is shared.</p>`,
    `const fs = require('fs');
fs.writeFileSync(__dirname + '/counter.js', "console.log('loading counter'); let n = 0; module.exports = { next: () => ++n };");
const a = require('./counter');
const b = require('./counter');
console.log(a.next());
console.log(b.next());
console.log(a === b);`),
  QA(I, 'What does this print (async forEach)?',
    `<pre>done
1
2
3</pre><p><code>forEach</code> ignores the promises returned by the async callback, so <code>done</code> prints before any of the delayed logs. Use <code>for...of</code> with <code>await</code> (sequential) or <code>await Promise.all(items.map(...))</code> (parallel).</p>`,
    `const sleep = (ms) => new Promise(r => setTimeout(r, ms));
async function main() {
  [1, 2, 3].forEach(async (n) => {
    await sleep(n * 10);
    console.log(n);
  });
  console.log('done');
}
main();`),
  QA(A, 'What does this print (error in an EventEmitter listener)?',
    `<pre>caught: listener failed
still running</pre><p><code>emit</code> calls listeners synchronously, so an exception thrown in a listener propagates out of <code>emit</code> to the caller's <code>try/catch</code>.</p>`,
    `const EventEmitter = require('events');
const e = new EventEmitter();
e.on('job', () => { throw new Error('listener failed'); });
try {
  e.emit('job');
} catch (err) {
  console.log('caught:', err.message);
}
console.log('still running');`),
  QA(A, 'What does this print (this and arrow functions in modules)?',
    `<pre>true
{}
undefined</pre><p>At the top level of a CommonJS module, <code>this</code> is <code>module.exports</code> (an empty object here). A regular function called without a receiver gets <code>this === undefined</code> in strict mode.</p>`,
    `'use strict';
console.log(this === module.exports);
console.log(this);
function f() { return this; }
console.log(f());`),
]);

addQA('nodejs', 'Coding questions', [
  QA(I, 'Implement a simple EventEmitter with on, off, once and emit.',
    `<p>Store an array of listeners per event name in a <code>Map</code>. <code>once</code> wraps the listener in a function that removes itself before calling it (keeping a reference to the original so <code>off</code> works). <code>emit</code> copies the array before iterating, so listeners removed during emit don't break the loop.</p>`,
    `class Emitter {
  #events = new Map();
  on(name, fn) {
    if (!this.#events.has(name)) this.#events.set(name, []);
    this.#events.get(name).push(fn);
    return this;
  }
  off(name, fn) {
    const list = this.#events.get(name) ?? [];
    this.#events.set(name, list.filter(l => l !== fn && l.original !== fn));
    return this;
  }
  once(name, fn) {
    const wrapper = (...args) => { this.off(name, wrapper); fn(...args); };
    wrapper.original = fn;
    return this.on(name, wrapper);
  }
  emit(name, ...args) {
    const list = [...(this.#events.get(name) ?? [])];
    list.forEach(fn => fn(...args));
    return list.length > 0;
  }
}`),
  QA(I, 'Write a function that retries an async operation with exponential backoff.',
    `<p>Loop up to a maximum number of attempts; on failure wait <code>base * 2^attempt</code> ms (plus random jitter, to avoid many clients retrying at the same moment), and rethrow the last error. Only retry errors that are likely temporary (timeouts, 503, ECONNRESET), never validation errors.</p>`,
    `async function retry(fn, { retries = 3, baseMs = 100, shouldRetry = () => true } = {}) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn(attempt);
    } catch (err) {
      if (attempt >= retries || !shouldRetry(err)) throw err;
      const delay = baseMs * 2 ** attempt + Math.random() * baseMs;
      await new Promise(r => setTimeout(r, delay));
    }
  }
}`),
  QA(A, 'Write a function that runs async tasks with a concurrency limit.',
    `<p>Start <code>limit</code> workers that each take the next index from a shared counter until all tasks are done; results are stored by index to keep the original order. This is what libraries like <code>p-limit</code> do.</p>`,
    `async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

// await mapLimit(urls, 5, (url) => fetch(url).then(r => r.json()));`),
  QA(I, 'Write Express middleware that logs each request with its duration.',
    `<p>Record the start time, then log when the response's <code>'finish'</code> event fires (that's when the status code is known), and call <code>next()</code> immediately so the request continues.</p>`,
    `function requestLogger(req, res, next) {
  const start = process.hrtime.bigint();
  res.on('finish', () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    console.log(\`\${req.method} \${req.originalUrl} \${res.statusCode} \${ms.toFixed(1)}ms\`);
  });
  next();
}
app.use(requestLogger);`),
  QA(A, 'Implement a debounce and an in-memory LRU cache.',
    `<p>Debounce delays a call until it hasn't been called for <code>ms</code>. An LRU cache can use a <code>Map</code>, which keeps insertion order: on <code>get</code>, delete and re-insert the key to mark it recently used; on <code>set</code> beyond capacity, delete the first (least recently used) key.</p>`,
    `function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

class LRU {
  constructor(max) { this.max = max; this.map = new Map(); }
  get(key) {
    if (!this.map.has(key)) return undefined;
    const value = this.map.get(key);
    this.map.delete(key);
    this.map.set(key, value);
    return value;
  }
  set(key, value) {
    this.map.delete(key);
    this.map.set(key, value);
    if (this.map.size > this.max) this.map.delete(this.map.keys().next().value);
  }
}`),
]);
})();
