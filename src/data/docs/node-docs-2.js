// Node.js documentation, part 2: HTTP and Express, streams, data and APIs, testing, scaling,
// security, production and references. Examples that need a network or a real machine are shown as code.
addDocs('nodejs', 'Node.js HTTP & Express', [
  {
    id: 'node-http', title: 'Node.js HTTP Module',
    body: [
      `<p>The built-in <code>node:http</code> module creates web servers. <code>http.createServer</code> calls your handler with a <b>request</b> (method, URL, headers, and a readable body stream) and a <b>response</b> (status, headers, and a writable body). Frameworks like Express are built on it.</p>`,
      CODE(`
// server.js: run with  node server.js  then open http://localhost:3000
const http = require('node:http');

const todos = [{ id: 1, title: 'Learn Node.js', done: false }];

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, \`http://\${req.headers.host}\`);

  if (req.method === 'GET' && url.pathname === '/todos') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(todos));
  }

  if (req.method === 'POST' && url.pathname === '/todos') {
    let body = '';
    for await (const chunk of req) body += chunk;        // the body arrives as a stream
    const todo = { id: todos.length + 1, done: false, ...JSON.parse(body) };
    todos.push(todo);
    res.writeHead(201, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(todo));
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(3000, () => console.log('Listening on http://localhost:3000'));`, 'js'),
      `<p>Making HTTP requests: Node 18+ has a global <b><code>fetch</code></b> (built on the <b>undici</b> client), so you rarely need <code>axios</code> or <code>http.request</code>.</p>`,
      CODE(`
const res = await fetch('https://api.github.com/repos/nodejs/node', {
  headers: { Accept: 'application/json' },
  signal: AbortSignal.timeout(5000),              // give up after 5 seconds
});
if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
const repo = await res.json();
console.log(repo.stargazers_count);

await fetch('https://httpbin.org/post', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ name: 'Ada' }),
});`, 'js'),
    ],
  },
  {
    id: 'node-routing', title: 'Node.js Routing & Middleware',
    body: [
      `<p>Web frameworks are built on two ideas: a <b>router</b> matches the method and path (with parameters like <code>/users/:id</code>) to a handler, and <b>middleware</b> functions run in order, each doing one job (logging, parsing, authentication) and calling <code>next()</code> to pass control on. This example builds both in a few lines, so you can see what Express does for you.</p>`,
      TRY(`
function createApp() {
  const middleware = [];
  const routes = [];
  const app = {
    use: (fn) => middleware.push(fn),
    get: (path, fn) => routes.push({ method: 'GET', path, fn }),
    post: (path, fn) => routes.push({ method: 'POST', path, fn }),
    async handle(req) {
      const res = { status: 200, body: null, json(data) { this.body = data; return this; } };
      const route = routes.find(r => r.method === req.method && match(r.path, req.path, req));
      const chain = [...middleware, route ? route.fn : (req, res) => { res.status = 404; res.json({ error: 'Not found' }); }];
      let i = 0;
      const next = async (err) => {
        if (err) { res.status = err.status || 500; return res.json({ error: err.message }); }
        const fn = chain[i++];
        if (fn) await fn(req, res, next);
      };
      await next();
      return res;
    },
  };
  return app;
}

function match(pattern, path, req) {
  const p = pattern.split('/'), a = path.split('/');
  if (p.length !== a.length) return false;
  const params = {};
  for (let i = 0; i < p.length; i++) {
    if (p[i].startsWith(':')) params[p[i].slice(1)] = decodeURIComponent(a[i]);
    else if (p[i] !== a[i]) return false;
  }
  req.params = params;
  return true;
}

const users = { 1: { id: 1, name: 'Ada' }, 2: { id: 2, name: 'Linus' } };
const app = createApp();
app.use((req, res, next) => { console.log(\`→ \${req.method} \${req.path}\`); return next(); });
app.use((req, res, next) => {                                   // authentication
  if (req.path.startsWith('/admin') && req.headers.token !== 'secret') return next({ status: 401, message: 'Unauthorized' });
  return next();
});
app.get('/users/:id', (req, res) => {
  const user = users[req.params.id];
  if (!user) { res.status = 404; return res.json({ error: 'User not found' }); }
  res.json(user);
});
app.get('/admin/stats', (req, res) => res.json({ users: Object.keys(users).length }));

async function main() {
  for (const req of [
    { method: 'GET', path: '/users/1', headers: {} },
    { method: 'GET', path: '/users/9', headers: {} },
    { method: 'GET', path: '/admin/stats', headers: {} },
    { method: 'GET', path: '/admin/stats', headers: { token: 'secret' } },
    { method: 'DELETE', path: '/users/1', headers: {} },
  ]) {
    const res = await app.handle(req);
    console.log('  ', res.status, res.body);
  }
}
main();`),
    ],
  },
  {
    id: 'node-express', title: 'Express.js',
    body: [
      `<p><b>Express</b> is the most widely used Node web framework: minimal, with routing, middleware and helpers like <code>res.json()</code>. Express 5 (stable since 2024) passes errors from <code>async</code> handlers to the error handler automatically.</p>`,
      CODE(`
npm install express`, 'shell'),
      CODE(`
// app.js
import express from 'express';

const app = express();
app.use(express.json());                        // parse JSON request bodies
app.use(express.static('public'));              // serve files from ./public

const books = [{ id: 1, title: 'Eloquent JavaScript' }];

app.get('/api/books', (req, res) => {
  const { q } = req.query;                       // /api/books?q=java
  res.json(q ? books.filter(b => b.title.toLowerCase().includes(q.toLowerCase())) : books);
});

app.get('/api/books/:id', (req, res) => {
  const book = books.find(b => b.id === Number(req.params.id));
  if (!book) return res.status(404).json({ error: 'Book not found' });
  res.json(book);
});

app.post('/api/books', (req, res) => {
  const { title } = req.body;
  if (!title) return res.status(400).json({ error: 'title is required' });
  const book = { id: books.length + 1, title };
  books.push(book);
  res.status(201).location(\`/api/books/\${book.id}\`).json(book);
});

// Error-handling middleware has four parameters and goes last
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status ?? 500).json({ error: err.status ? err.message : 'Internal Server Error' });
});

app.listen(process.env.PORT ?? 3000, () => console.log('API ready'));`, 'js'),
      `<p>Organise larger apps with <code>express.Router()</code>, one router per resource, and keep business logic in separate service modules so it can be tested without HTTP. Other popular frameworks: <b>Fastify</b> (faster, schema-based validation), <b>NestJS</b> (structured, TypeScript, dependency injection), <b>Hono</b> and <b>Koa</b>.</p>`,
    ],
  },
  {
    id: 'node-express-middleware', title: 'Express Middleware',
    body: [
      `<p>A middleware is <code>(req, res, next) =&gt; { … }</code>. It can read or change the request and response, end the request, or call <code>next()</code>. Order matters: they run in the order they're registered.</p>
<table><tr><th>Middleware</th><th>Purpose</th></tr>
<tr><td><code>express.json()</code>, <code>express.urlencoded()</code></td><td>Parse request bodies</td></tr>
<tr><td><code>helmet</code></td><td>Security headers</td></tr>
<tr><td><code>cors</code></td><td>Allow browser requests from other origins</td></tr>
<tr><td><code>express-rate-limit</code></td><td>Limit requests per client</td></tr>
<tr><td><code>morgan</code> / <code>pino-http</code></td><td>Request logging</td></tr>
<tr><td><code>compression</code></td><td>gzip/brotli responses</td></tr>
<tr><td><code>cookie-parser</code>, <code>express-session</code></td><td>Cookies and sessions</td></tr></table>`,
      CODE(`
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';

app.use(helmet());
app.use(cors({ origin: ['https://app.example.com'], credentials: true }));
app.use('/api/', rateLimit({ windowMs: 15 * 60 * 1000, limit: 100 }));

// Custom middleware: time every request
app.use((req, res, next) => {
  const start = performance.now();
  res.on('finish', () => console.log(\`\${req.method} \${req.originalUrl} \${res.statusCode} \${(performance.now() - start).toFixed(1)}ms\`));
  next();
});

// Route-level middleware: only for this route
function requireRole(role) {
  return (req, res, next) => (req.user?.role === role ? next() : res.status(403).json({ error: 'Forbidden' }));
}
app.delete('/api/users/:id', authenticate, requireRole('admin'), deleteUser);`, 'js'),
    ],
  },
  {
    id: 'node-rest-api', title: 'Building a REST API',
    body: [
      `<p>A well-designed REST API uses nouns for resources and HTTP methods for actions, returns the right status codes, validates input, and keeps a consistent error format.</p>
<table><tr><th>Request</th><th>Action</th><th>Success</th></tr>
<tr><td><code>GET /api/orders</code></td><td>List (with <code>?page=&amp;limit=&amp;status=</code>)</td><td>200</td></tr>
<tr><td><code>GET /api/orders/42</code></td><td>Get one</td><td>200 (404 if missing)</td></tr>
<tr><td><code>POST /api/orders</code></td><td>Create</td><td>201 + <code>Location</code> header</td></tr>
<tr><td><code>PATCH /api/orders/42</code></td><td>Partial update</td><td>200</td></tr>
<tr><td><code>PUT /api/orders/42</code></td><td>Replace</td><td>200</td></tr>
<tr><td><code>DELETE /api/orders/42</code></td><td>Delete</td><td>204</td></tr></table>
<p>Validate request bodies with a schema library such as <b>zod</b>, <b>joi</b> or <b>ajv</b>. This example shows validation and pagination logic you can run here:</p>`,
      TRY(`
function validateOrder(body) {
  const errors = [];
  if (typeof body.customerId !== 'number') errors.push('customerId must be a number');
  if (!Array.isArray(body.items) || body.items.length === 0) errors.push('items must be a non-empty array');
  else body.items.forEach((item, i) => {
    if (!item.sku) errors.push(\`items[\${i}].sku is required\`);
    if (!Number.isInteger(item.qty) || item.qty < 1) errors.push(\`items[\${i}].qty must be a positive integer\`);
  });
  return errors;
}

function paginate(all, { page = 1, limit = 2 } = {}) {
  page = Math.max(1, Number(page)); limit = Math.min(100, Math.max(1, Number(limit)));
  const start = (page - 1) * limit;
  return {
    data: all.slice(start, start + limit),
    meta: { page, limit, total: all.length, totalPages: Math.ceil(all.length / limit) },
  };
}

console.log(validateOrder({ customerId: 7, items: [{ sku: 'BOOK-1', qty: 2 }] }));
console.log(validateOrder({ customerId: '7', items: [{ qty: 0 }] }));

const orders = ['A-1', 'A-2', 'A-3', 'A-4', 'A-5'].map((id, i) => ({ id, total: (i + 1) * 10 }));
console.log(paginate(orders, { page: 2, limit: 2 }));
console.log(paginate(orders, { page: '3', limit: '2' }).data);`),
      CODE(`
// The same validation with zod in an Express route
import { z } from 'zod';
const Order = z.object({
  customerId: z.number().int(),
  items: z.array(z.object({ sku: z.string(), qty: z.number().int().positive() })).min(1),
});

app.post('/api/orders', async (req, res) => {
  const parsed = Order.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid order', details: parsed.error.issues });
  const order = await orderService.create(parsed.data);
  res.status(201).json(order);
});`, 'js'),
    ],
  },
  {
    id: 'node-auth', title: 'Authentication (JWT & Sessions)',
    body: [
      `<p>Two common ways to keep users signed in:</p>
<ul><li><b>Sessions</b>: the server stores session data (in Redis or a database) and gives the browser a random session ID in an <code>HttpOnly</code> cookie. Easy to revoke.</li>
<li><b>JWT</b> (JSON Web Token): a signed token <code>header.payload.signature</code> holding claims such as the user ID and expiry. The server verifies the signature without a database lookup. Hard to revoke before expiry, so keep access tokens short-lived and use refresh tokens.</li></ul>
<p>The JWT payload is only base64url-encoded, <b>not encrypted</b>: never put secrets in it. This example builds and verifies an HS256 JWT with <code>node:crypto</code> (use the <code>jose</code> or <code>jsonwebtoken</code> package in real apps):</p>`,
      TRY(`
const crypto = require('node:crypto');
const SECRET = 'change-me-in-production';

const b64url = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64url');

function sign(payload, expiresInSec, now) {
  const header = b64url({ alg: 'HS256', typ: 'JWT' });
  const body = b64url({ ...payload, iat: now, exp: now + expiresInSec });
  const signature = crypto.createHmac('sha256', SECRET).update(\`\${header}.\${body}\`).digest('base64url');
  return \`\${header}.\${body}.\${signature}\`;
}

function verify(token, now) {
  const [header, body, signature] = token.split('.');
  const expected = crypto.createHmac('sha256', SECRET).update(\`\${header}.\${body}\`).digest('base64url');
  const a = Buffer.from(signature), b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) throw new Error('invalid signature');
  const claims = JSON.parse(Buffer.from(body, 'base64url').toString());
  if (claims.exp <= now) throw new Error('token expired');
  return claims;
}

const now = 1_700_000_000;                     // fixed "current time" in seconds, for a stable example
const token = sign({ sub: 'user_42', role: 'editor' }, 900, now);
console.log(token);
console.log(verify(token, now + 60));

const [h, , s] = token.split('.');
const forged = [h, b64url({ sub: 'user_42', role: 'admin', exp: now + 999 }), s].join('.');
for (const [label, t, at] of [['forged', forged, now], ['expired', token, now + 901]]) {
  try { verify(t, at); } catch (err) { console.log(label, '→', err.message); }
}`),
      CODE(`
// Express: protect routes with a JWT from the Authorization header
import { jwtVerify } from 'jose';
const key = new TextEncoder().encode(process.env.JWT_SECRET);

export async function authenticate(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer /, '');
  if (!token) return res.status(401).json({ error: 'Missing token' });
  try {
    const { payload } = await jwtVerify(token, key);
    req.user = { id: payload.sub, role: payload.role };
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}`, 'js'),
    ],
  },
]);

addDocs('nodejs', 'Node.js Streams & Data', [
  {
    id: 'node-streams', title: 'Node.js Streams',
    body: [
      `<p><b>Streams</b> process data piece by piece (in <b>chunks</b>) instead of loading it all into memory, so a 10 GB file can be processed with a few MB of RAM. There are four types:</p>
<table><tr><th>Type</th><th>Examples</th></tr>
<tr><td><b>Readable</b></td><td><code>fs.createReadStream</code>, an HTTP request on the server, <code>process.stdin</code></td></tr>
<tr><td><b>Writable</b></td><td><code>fs.createWriteStream</code>, an HTTP response, <code>process.stdout</code></td></tr>
<tr><td><b>Duplex</b></td><td>TCP sockets</td></tr>
<tr><td><b>Transform</b></td><td><code>zlib.createGzip()</code>, encryption, parsers</td></tr></table>
<p><b>Backpressure</b>: when the writer is slower than the reader, <code>write()</code> returns <code>false</code> and the reader should pause until <code>'drain'</code>. <code>pipeline()</code> handles backpressure, errors and clean-up for you: prefer it over <code>.pipe()</code>.</p>`,
      CODE(`
import { createReadStream, createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { Transform } from 'node:stream';
import { createGzip } from 'node:zlib';

// Upper-case a big log file and gzip it, using constant memory
const upperCase = new Transform({
  transform(chunk, encoding, callback) {
    callback(null, chunk.toString().toUpperCase());
  },
});

await pipeline(
  createReadStream('access.log'),
  upperCase,
  createGzip(),
  createWriteStream('access.log.gz'),
);
console.log('done');`, 'js'),
      CODE(`
// Read a large file line by line
import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';

const lines = createInterface({ input: createReadStream('huge.csv'), crlfDelay: Infinity });
let count = 0;
for await (const line of lines) {
  if (line.includes('ERROR')) count++;
}
console.log(\`\${count} error lines\`);

// Stream a file as an HTTP response (Express)
app.get('/download', (req, res) => {
  res.setHeader('Content-Type', 'application/pdf');
  createReadStream('report.pdf').pipe(res);
});`, 'js'),
      `<p>Readable streams are <b>async iterable</b>, and async generators can feed <code>pipeline</code> as sources or transforms. This runnable example processes data in chunks the same way:</p>`,
      TRY(`
const { setTimeout: sleep } = require('node:timers/promises');

async function* readChunks() {               // pretend this is a big file arriving in pieces
  const data = 'id,amount\\n1,30\\n2,45\\n3,1';
  const more = '5\\n4,100\\n';
  for (const chunk of [data, more]) { await sleep(10); yield chunk; }
}

async function* toLines(chunks) {            // a "transform": chunks → complete lines
  let rest = '';
  for await (const chunk of chunks) {
    const lines = (rest + chunk).split('\\n');
    rest = lines.pop();                      // keep the incomplete last line
    yield* lines;
  }
  if (rest) yield rest;
}

async function main() {
  let total = 0, rows = 0;
  for await (const line of toLines(readChunks())) {
    if (line.startsWith('id')) continue;     // header
    const [, amount] = line.split(',');
    total += Number(amount);
    rows++;
    console.log('row', line);
  }
  console.log({ rows, total });
}
main();`),
    ],
  },
  {
    id: 'node-files-csv-json', title: 'Working with JSON & CSV Files',
    body: [
      `<p>Typical scripting tasks: read data files, transform them, write results. For small files, read them whole; for large ones, use streams. For real CSV files (quoted fields, commas inside values) use a library like <b>csv-parse</b> or <b>papaparse</b>.</p>`,
      TRY(`
const fs = require('node:fs/promises');

async function main() {
  await fs.writeFile('sales.csv', [
    'region,product,units,price',
    'north,widget,10,2.5',
    'south,widget,4,2.5',
    'north,gadget,3,10',
    'east,gadget,7,10',
  ].join('\\n'));

  const [header, ...lines] = (await fs.readFile('sales.csv', 'utf8')).trim().split('\\n');
  const keys = header.split(',');
  const rows = lines.map(line => Object.fromEntries(line.split(',').map((v, i) => [keys[i], isNaN(v) ? v : Number(v)])));

  const byRegion = {};
  for (const r of rows) byRegion[r.region] = (byRegion[r.region] ?? 0) + r.units * r.price;
  console.table(byRegion);

  await fs.writeFile('summary.json', JSON.stringify(byRegion, null, 2));
  console.log(await fs.readFile('summary.json', 'utf8'));
}
main();`),
    ],
  },
  {
    id: 'node-databases', title: 'Node.js & Databases',
    body: [
      `<p>Node talks to every major database through drivers and libraries:</p>
<table><tr><th>Database</th><th>Driver</th><th>Higher level</th></tr>
<tr><td>PostgreSQL</td><td><code>pg</code>, <code>postgres</code></td><td>Prisma, Drizzle, Kysely, TypeORM, Sequelize</td></tr>
<tr><td>MySQL</td><td><code>mysql2</code></td><td>Prisma, Drizzle, Sequelize</td></tr>
<tr><td>MongoDB</td><td><code>mongodb</code></td><td>Mongoose</td></tr>
<tr><td>Redis</td><td><code>ioredis</code>, <code>redis</code></td><td>Caching, sessions, queues (BullMQ)</td></tr>
<tr><td>SQLite</td><td><code>node:sqlite</code> (22.5+), <code>better-sqlite3</code></td><td>Prisma, Drizzle</td></tr></table>
<p>Key practices: use a <b>connection pool</b>, always use <b>parameterised queries</b> (never build SQL by joining strings, which allows SQL injection), use <b>transactions</b> for multi-step changes, and manage the schema with <b>migrations</b>.</p>`,
      CODE(`
import pg from 'pg';
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 10 });

// Parameterised query: $1 is sent separately from the SQL text, so input can't change the query
export async function findUserByEmail(email) {
  const { rows } = await pool.query('SELECT id, name FROM users WHERE email = $1', [email]);
  return rows[0] ?? null;
}

// Transaction: both updates happen, or neither does
export async function transfer(fromId, toId, amount) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('UPDATE accounts SET balance = balance - $1 WHERE id = $2', [amount, fromId]);
    await client.query('UPDATE accounts SET balance = balance + $1 WHERE id = $2', [amount, toId]);
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}`, 'js'),
      CODE(`
// Mongoose (MongoDB)
import mongoose from 'mongoose';
await mongoose.connect(process.env.MONGO_URL);

const Product = mongoose.model('Product', new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, min: 0 },
  tags: [String],
}, { timestamps: true }));

await Product.create({ name: 'Keyboard', price: 49, tags: ['usb'] });
const cheap = await Product.find({ price: { $lt: 100 } }).sort({ price: 1 }).limit(10);`, 'js'),
    ],
  },
  {
    id: 'node-caching', title: 'Caching',
    body: [
      `<p>Caching keeps the results of slow work (database queries, API calls) so later requests are fast. Options: an <b>in-memory</b> cache inside the process (fastest, but not shared between instances), <b>Redis</b> (shared, survives restarts), and <b>HTTP caching</b> with <code>Cache-Control</code> and <code>ETag</code> headers or a CDN. Every cache needs a rule for when data expires or is invalidated.</p>`,
      TRY(`
const { setTimeout: sleep } = require('node:timers/promises');

class TTLCache {
  constructor({ ttlMs, max = 100 }) { this.ttlMs = ttlMs; this.max = max; this.map = new Map(); this.hits = 0; this.misses = 0; }
  get(key) {
    const entry = this.map.get(key);
    if (!entry || entry.expires < Date.now()) { this.map.delete(key); this.misses++; return undefined; }
    this.map.delete(key); this.map.set(key, entry);           // move to the end: most recently used
    this.hits++;
    return entry.value;
  }
  set(key, value) {
    this.map.delete(key);
    this.map.set(key, { value, expires: Date.now() + this.ttlMs });
    if (this.map.size > this.max) this.map.delete(this.map.keys().next().value);   // evict least recently used
  }
}

const cache = new TTLCache({ ttlMs: 100, max: 2 });
const inFlight = new Map();
let dbCalls = 0;

async function getProduct(id) {
  const cached = cache.get(id);
  if (cached) return cached;
  if (inFlight.has(id)) return inFlight.get(id);           // share one DB call between concurrent requests
  const promise = (async () => { dbCalls++; await sleep(20); return { id, name: 'Product ' + id }; })();
  inFlight.set(id, promise);
  try { const value = await promise; cache.set(id, value); return value; } finally { inFlight.delete(id); }
}

async function main() {
  await Promise.all([getProduct(1), getProduct(1), getProduct(1)]);
  await getProduct(1);
  console.log('db calls after 4 requests:', dbCalls);
  await sleep(150);                                          // let the entry expire
  await getProduct(1);
  console.log('db calls after expiry:', dbCalls, { hits: cache.hits, misses: cache.misses });
}
main();`),
      CODE(`
// Cache-aside with Redis
import Redis from 'ioredis';
const redis = new Redis(process.env.REDIS_URL);

async function getUser(id) {
  const hit = await redis.get(\`user:\${id}\`);
  if (hit) return JSON.parse(hit);
  const user = await db.users.findById(id);
  await redis.set(\`user:\${id}\`, JSON.stringify(user), 'EX', 300);   // expire after 5 minutes
  return user;
}`, 'js'),
    ],
  },
  {
    id: 'node-realtime', title: 'Real-time: WebSockets & SSE',
    body: [
      `<p>For live updates (chat, notifications, dashboards), the server needs to push data to the browser:</p>
<ul><li><b>Server-Sent Events (SSE)</b>: one-way server → browser over plain HTTP; reconnects automatically. Good for notifications and live feeds.</li>
<li><b>WebSockets</b>: two-way, persistent connection. Libraries: <code>ws</code> (minimal) and <b>Socket.IO</b> (rooms, reconnection, fallbacks).</li></ul>
<p>With several server instances, connected clients are spread across them, so broadcast through a shared channel such as Redis pub/sub.</p>`,
      CODE(`
// Server-Sent Events with Express
app.get('/events', (req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
  const timer = setInterval(() => res.write(\`data: \${JSON.stringify({ time: Date.now() })}\\n\\n\`), 1000);
  req.on('close', () => clearInterval(timer));
});

// WebSocket chat with the ws package
import { WebSocketServer } from 'ws';
const wss = new WebSocketServer({ port: 8080 });
wss.on('connection', (socket) => {
  socket.on('message', (data) => {
    for (const client of wss.clients) if (client.readyState === 1) client.send(data.toString());
  });
});`, 'js'),
    ],
  },
]);

addDocs('nodejs', 'Testing & Debugging', [
  {
    id: 'node-testing', title: 'Node.js Testing',
    body: [
      `<p>Node 20+ has a built-in test runner, <code>node:test</code>: no extra packages needed. Run <code>node --test</code> to find and run <code>*.test.js</code> files. Popular alternatives: <b>Vitest</b> and <b>Jest</b>. Use <b>Supertest</b> to test Express routes without starting a real server.</p>`,
      CODE(`
// cart.test.js: run with  node --test
import { describe, it, beforeEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import { Cart } from './cart.js';

describe('Cart', () => {
  let cart;
  beforeEach(() => { cart = new Cart(); });

  it('adds items and sums the total', () => {
    cart.add({ sku: 'A', price: 10 }, 2);
    assert.equal(cart.total, 20);
  });

  it('rejects a negative quantity', () => {
    assert.throws(() => cart.add({ sku: 'A', price: 10 }, -1), /quantity/);
  });

  it('notifies the payment service once', async () => {
    const pay = mock.fn(async () => ({ ok: true }));
    await cart.checkout({ pay });
    assert.equal(pay.mock.callCount(), 1);
  });
});`, 'js'),
      CODE(`
node --test                          # run all tests
node --test --watch                  # re-run on change
node --test --experimental-test-coverage
npx vitest                           # with Vitest`, 'shell'),
      `<p>The ideas are simple enough to try here: a tiny test runner with <code>assert</code>:</p>`,
      TRY(`
const assert = require('node:assert/strict');

const tests = [];
const test = (name, fn) => tests.push({ name, fn });

function slugify(text) {
  return text.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

test('lower-cases and joins words', () => assert.equal(slugify('Hello World'), 'hello-world'));
test('removes symbols', () => assert.equal(slugify('  Node.js & Express!  '), 'node-js-express'));
test('handles empty input', () => assert.equal(slugify(''), ''));
test('async test', async () => {
  const value = await Promise.resolve(slugify('A B'));
  assert.equal(value, 'a-b');
});
test('a failing test', () => assert.equal(slugify('Café'), 'cafe', 'accents are not handled yet'));

async function run() {
  let passed = 0;
  for (const { name, fn } of tests) {
    try { await fn(); passed++; console.log('✔', name); }
    catch (err) { console.log('✖', name, '→', err.message.split('\\n')[0]); }
  }
  console.log(\`\${passed}/\${tests.length} passed\`);
}
run();`),
    ],
  },
  {
    id: 'node-debugging', title: 'Node.js Debugging & Logging',
    body: [
      `<ul><li><b>Inspector</b>: <code>node --inspect app.js</code> (or <code>--inspect-brk</code> to pause on the first line), then open <code>chrome://inspect</code> or use the VS Code debugger (<b>JavaScript Debug Terminal</b>). Add <code>debugger;</code> statements as breakpoints.</li>
<li><b>Logging</b>: use a structured (JSON) logger such as <b>pino</b> or <b>winston</b> in production, with levels (<code>debug</code>, <code>info</code>, <code>warn</code>, <code>error</code>) and a request ID in every line so you can follow one request.</li>
<li><b>Stack traces</b>: <code>--enable-source-maps</code> for TypeScript; <code>Error.captureStackTrace</code>; <code>err.cause</code> to keep the original error.</li>
<li><b>Memory leaks</b>: take heap snapshots (<code>--heapsnapshot-signal</code>, Chrome DevTools Memory tab), watch <code>process.memoryUsage()</code>.</li>
<li><b>Performance</b>: <code>node --cpu-prof</code>, <code>--prof</code>, clinic.js, flame graphs.</li></ul>`,
      CODE(`
import pino from 'pino';
const logger = pino({ level: process.env.LOG_LEVEL ?? 'info' });

logger.info({ orderId: 42, total: 99.5 }, 'order placed');
// {"level":30,"time":1718000000000,"pid":123,"orderId":42,"total":99.5,"msg":"order placed"}

const child = logger.child({ requestId: req.id });  // every line of this request carries the ID
child.error({ err }, 'payment failed');`, 'js'),
    ],
  },
]);

addDocs('nodejs', 'Node.js Scaling & Performance', [
  {
    id: 'node-worker-threads', title: 'Worker Threads',
    body: [
      `<p>JavaScript in Node runs on one thread, so CPU-heavy work (image processing, parsing big files, hashing, complex calculations) blocks every other request. <b><code>worker_threads</code></b> run JavaScript in parallel threads with their own event loop; they communicate by messages and can share memory with <code>SharedArrayBuffer</code>. For many tasks, use a pool (e.g. <b>Piscina</b>) instead of starting a worker per task.</p>`,
      CODE(`
// main.js
import { Worker } from 'node:worker_threads';

function runInWorker(n) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./fib-worker.js', import.meta.url), { workerData: n });
    worker.once('message', resolve);
    worker.once('error', reject);
  });
}

const results = await Promise.all([40, 41, 42].map(runInWorker));  // three CPU cores at once
console.log(results);

// fib-worker.js
import { parentPort, workerData } from 'node:worker_threads';
const fib = (n) => (n < 2 ? n : fib(n - 1) + fib(n - 2));
parentPort.postMessage(fib(workerData));`, 'js'),
    ],
  },
  {
    id: 'node-cluster', title: 'Cluster & Process Managers',
    body: [
      `<p>To use all CPU cores for a web server, run <b>one Node process per core</b>. The <code>cluster</code> module forks workers that share the same port; in practice you usually let a process manager or the platform do this:</p>
<ul><li><b>PM2</b>: <code>pm2 start app.js -i max</code> runs a process per core, restarts on crash, and does zero-downtime reloads.</li>
<li><b>Containers</b>: run one process per container and scale the number of containers (Kubernetes, ECS, Cloud Run).</li></ul>
<p>Processes don't share memory, so keep the app <b>stateless</b>: put sessions, caches and rate-limit counters in Redis or a database.</p>`,
      CODE(`
import cluster from 'node:cluster';
import { availableParallelism } from 'node:os';
import http from 'node:http';

if (cluster.isPrimary) {
  for (let i = 0; i < availableParallelism(); i++) cluster.fork();
  cluster.on('exit', (worker) => {
    console.log(\`worker \${worker.process.pid} died, starting a new one\`);
    cluster.fork();
  });
} else {
  http.createServer((req, res) => res.end(\`handled by \${process.pid}\\n\`)).listen(3000);
}`, 'js'),
    ],
  },
  {
    id: 'node-child-process', title: 'Child Processes',
    body: [
      `<p><code>node:child_process</code> runs other programs:</p>
<table><tr><th>Function</th><th>Use</th></tr>
<tr><td><code>execFile(cmd, args)</code></td><td>Run a program and collect its output (no shell: safer)</td></tr>
<tr><td><code>spawn(cmd, args)</code></td><td>Stream output of long-running processes</td></tr>
<tr><td><code>exec('cmd string')</code></td><td>Runs through a shell: never pass user input (command injection)</td></tr>
<tr><td><code>fork('script.js')</code></td><td>Another Node process with a message channel</td></tr></table>`,
      CODE(`
import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';
const execFileAsync = promisify(execFile);

const { stdout } = await execFileAsync('git', ['log', '-1', '--format=%h %s']);
console.log('last commit:', stdout.trim());

const ffmpeg = spawn('ffmpeg', ['-i', 'in.mp4', 'out.webm']);
ffmpeg.stderr.on('data', (chunk) => process.stdout.write(chunk));
ffmpeg.on('close', (code) => console.log('ffmpeg exited with', code));`, 'js'),
    ],
  },
  {
    id: 'node-performance', title: 'Node.js Performance',
    body: [
      `<ul><li><b>Never block the event loop</b>: avoid <code>*Sync</code> functions in request handlers, huge <code>JSON.parse</code>/<code>JSON.stringify</code> calls, and slow regular expressions (ReDoS). Move CPU work to worker threads or a job queue (BullMQ).</li>
<li><b>Do I/O in parallel</b> with <code>Promise.all</code> instead of awaiting one at a time.</li>
<li><b>Stream</b> large files and responses instead of buffering them.</li>
<li><b>Cache</b> expensive results; use connection pools; add database indexes.</li>
<li><b>Compress</b> responses and put a CDN in front of static files.</li>
<li><b>Measure first</b>: <code>performance.now()</code>, <code>perf_hooks.monitorEventLoopDelay()</code>, profilers, load tests (autocannon, k6).</li></ul>`,
      TRY(`
const { performance } = require('node:perf_hooks');

const timings = {};
function timeIt(label, fn) {
  const start = performance.now();
  const result = fn();
  timings[label] = performance.now() - start;      // milliseconds
  console.log(label.padEnd(24), '→', result);
}

const ids = Array.from({ length: 20_000 }, (_, i) => i);
const wanted = Array.from({ length: 2_000 }, (_, i) => i * 7);

timeIt('array.includes in loop', () => wanted.filter(id => ids.includes(id)).length);   // O(n·m)
const idSet = new Set(ids);
timeIt('Set.has in loop', () => wanted.filter(id => idSet.has(id)).length);               // O(n)

console.log('Set version faster:', timings['Set.has in loop'] < timings['array.includes in loop']);`),
      `<div class="note">The first version checks every ID against a 20,000-item array; the <code>Set</code> version does a constant-time lookup. Choosing the right data structure is often the biggest performance win.</div>`,
    ],
  },
]);

addDocs('nodejs', 'Node.js in Production', [
  {
    id: 'node-env-config', title: 'Configuration & Environment Variables',
    body: [
      `<p>Follow the <b>twelve-factor</b> rule: keep configuration (database URLs, API keys, ports) in <b>environment variables</b>, not in code. Locally, load them from a <code>.env</code> file that is <b>never committed</b> (add it to <code>.gitignore</code>; commit a <code>.env.example</code> instead).</p>
<ul><li>Node 20.6+: <code>node --env-file=.env app.js</code> (no <code>dotenv</code> package needed).</li>
<li>Validate config at startup and fail fast if something is missing.</li>
<li>In production, use the platform's secret manager (AWS Secrets Manager, Vault, Kubernetes secrets).</li></ul>`,
      TRY(`
function loadConfig(env) {
  const errors = [];
  const required = (name) => { if (!env[name]) errors.push(\`\${name} is required\`); return env[name]; };
  const config = {
    nodeEnv: env.NODE_ENV ?? 'development',
    port: Number(env.PORT ?? 3000),
    databaseUrl: required('DATABASE_URL'),
    jwtSecret: required('JWT_SECRET'),
    corsOrigins: (env.CORS_ORIGINS ?? '').split(',').filter(Boolean),
  };
  if (Number.isNaN(config.port)) errors.push('PORT must be a number');
  if (errors.length) throw new Error('Invalid configuration:\\n  - ' + errors.join('\\n  - '));
  return Object.freeze(config);
}

// In an app: loadConfig(process.env)
console.log(loadConfig({ DATABASE_URL: 'postgres://localhost/app', JWT_SECRET: 'x', CORS_ORIGINS: 'https://a.com,https://b.com' }));
try {
  loadConfig({ PORT: 'eighty' });
} catch (err) {
  console.log(err.message);
}`),
    ],
  },
  {
    id: 'node-security', title: 'Node.js Security',
    body: [
      `<table><tr><th>Risk</th><th>Prevention</th></tr>
<tr><td>Injection (SQL, NoSQL, command)</td><td>Parameterised queries, validate input with a schema, <code>execFile</code> not <code>exec</code>; reject objects where strings are expected (<code>{"$gt": ""}</code> in MongoDB)</td></tr>
<tr><td>Broken authentication</td><td>Hash passwords with bcrypt/argon2/scrypt, rate-limit logins, short-lived tokens, <code>HttpOnly</code> + <code>Secure</code> + <code>SameSite</code> cookies</td></tr>
<tr><td>XSS</td><td>Escape output (template engines do it), Content-Security-Policy via <code>helmet</code></td></tr>
<tr><td>Path traversal</td><td>Resolve paths and check they stay inside the allowed folder</td></tr>
<tr><td>Prototype pollution</td><td>Don't deep-merge untrusted JSON into objects; block <code>__proto__</code>; use <code>Map</code> or <code>Object.create(null)</code></td></tr>
<tr><td>Vulnerable dependencies</td><td><code>npm audit</code>, Dependabot/Renovate, a lockfile, few dependencies</td></tr>
<tr><td>Denial of service</td><td>Body size limits, rate limits, timeouts, avoid ReDoS patterns</td></tr>
<tr><td>Secrets leakage</td><td>Env vars / secret manager, never log tokens, don't send stack traces to clients</td></tr></table>
<p>Node 20+ also has a <b>permission model</b> (<code>--permission</code>, <code>--allow-fs-read=…</code>) to restrict what a process can access.</p>`,
      TRY(`
const path = require('node:path');

const UPLOADS = '/app/uploads';
function safePath(userInput) {
  const full = path.resolve(UPLOADS, userInput);
  if (!full.startsWith(UPLOADS + path.sep)) throw new Error('Path traversal blocked: ' + userInput);
  return full;
}
for (const name of ['avatar.png', 'docs/cv.pdf', '../../etc/passwd', '/etc/shadow']) {
  try { console.log('ok     ', safePath(name)); } catch (err) { console.log('blocked', name); }
}

// Prototype pollution: a naive deep merge of untrusted JSON
function naiveMerge(target, source) {
  for (const key in source) {
    if (typeof source[key] === 'object') target[key] = naiveMerge(target[key] ?? {}, source[key]);
    else target[key] = source[key];
  }
  return target;
}
function safeMerge(target, source) {
  for (const key of Object.keys(source)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
    if (source[key] && typeof source[key] === 'object') target[key] = safeMerge(target[key] ?? {}, source[key]);
    else target[key] = source[key];
  }
  return target;
}
const evil = JSON.parse('{"__proto__": {"isAdmin": true}}');
safeMerge({}, evil);
console.log('after safe merge, {}.isAdmin =', ({}).isAdmin);
naiveMerge({}, evil);
console.log('after naive merge, {}.isAdmin =', ({}).isAdmin);   // every object is now "admin"!`),
    ],
  },
  {
    id: 'node-deployment', title: 'Deploying Node.js',
    body: [
      `<ul><li>Set <code>NODE_ENV=production</code> (libraries like Express enable optimisations).</li>
<li>Install with <code>npm ci --omit=dev</code>; pin the Node version (<code>engines</code>, <code>.nvmrc</code>).</li>
<li>Handle <code>SIGTERM</code> for <b>graceful shutdown</b>: stop accepting requests, finish in-flight ones, close DB connections.</li>
<li>Add a <b>health check</b> endpoint (<code>/healthz</code>) for load balancers and orchestrators.</li>
<li>Log to stdout as JSON; collect metrics (Prometheus, OpenTelemetry) and traces.</li>
<li>Put a reverse proxy or load balancer (nginx, a cloud LB) in front for TLS and compression; run several instances.</li>
<li>Platforms: containers (Docker + Kubernetes/ECS/Cloud Run), PaaS (Render, Railway, Fly.io, Heroku), serverless (AWS Lambda, Vercel/Netlify functions, Cloudflare Workers).</li></ul>`,
      CODE(`
# Dockerfile: small production image
FROM node:22-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY . .
USER node
EXPOSE 3000
HEALTHCHECK CMD wget -qO- http://localhost:3000/healthz || exit 1
CMD ["node", "src/index.js"]`, 'docker'),
    ],
  },
  {
    id: 'node-typescript', title: 'Node.js with TypeScript',
    body: [
      `<p>Most new Node projects use TypeScript. Options:</p>
<ul><li><b>Run TypeScript directly</b>: Node 22.18+/23.6+ strips types natively (<code>node app.ts</code>), for code that uses only erasable syntax (no <code>enum</code> or parameter properties). <b>tsx</b> runs any TypeScript in development.</li>
<li><b>Compile</b> with <code>tsc</code> (or esbuild/tsup/SWC) to JavaScript for production.</li>
<li>Install <code>@types/node</code> for Node's types; use <code>"module": "nodenext"</code> in tsconfig.</li></ul>`,
      CODE(`
// src/server.ts
import express, { type Request, type Response } from 'express';

interface Product { id: number; name: string; price: number }
const products: Product[] = [{ id: 1, name: 'Mouse', price: 25 }];

const app = express();
app.get('/products/:id', (req: Request<{ id: string }>, res: Response<Product | { error: string }>) => {
  const product = products.find(p => p.id === Number(req.params.id));
  if (!product) return res.status(404).json({ error: 'Not found' });
  res.json(product);
});
app.listen(3000);`, 'ts'),
      CODE(`
npm install -D typescript @types/node tsx
npx tsx watch src/server.ts       # development
npx tsc && node dist/server.js    # production build`, 'shell'),
    ],
  },
  {
    id: 'node-best-practices', title: 'Node.js Best Practices',
    body: [
      `<ul><li><b>Structure by feature</b> (<code>orders/</code>, <code>users/</code>), with layers: routes → controllers → services (business logic) → data access.</li>
<li>Use <b>async/await</b> everywhere; never leave a promise without error handling.</li>
<li>Validate all input at the edge; return consistent error responses; don't leak internal errors.</li>
<li>Keep the app <b>stateless</b> so it can scale horizontally.</li>
<li>Don't block the event loop; stream big data.</li>
<li>Use <b>ES modules</b>, <b>TypeScript</b>, a linter (ESLint) and a formatter (Prettier).</li>
<li>Write tests (unit + API tests) and run them in CI.</li>
<li>Keep dependencies few and up to date; commit the lockfile.</li>
<li>Configuration through environment variables; secrets never in code.</li>
<li>Structured logging, metrics, health checks, graceful shutdown.</li>
<li>Run an <b>LTS</b> (even-numbered) Node version in production.</li></ul>`,
    ],
  },
  {
    id: 'node-versions', title: 'Node.js Versions & New Features',
    body: [
      `<p>A new major version comes out every six months. <b>Even-numbered</b> versions become <b>LTS</b> (long-term support, about 30 months of fixes) and are the ones to use in production.</p>
<table><tr><th>Version</th><th>Highlights</th></tr>
<tr><td>18 (2022)</td><td>Global <code>fetch</code>, Web Streams, <code>node:test</code> (experimental), <code>--watch</code></td></tr>
<tr><td>20 (2023)</td><td>Stable test runner, permission model, <code>--env-file</code>, <code>import.meta.dirname</code>, single executable apps</td></tr>
<tr><td>22 (2024)</td><td><code>require()</code> of ES modules, <code>node:sqlite</code>, built-in WebSocket client, glob in <code>fs</code>, <code>--run</code> for package scripts, TypeScript type stripping</td></tr>
<tr><td>24 (2025)</td><td>V8 13.6 (<code>Float16Array</code>, explicit resource management <code>using</code>), npm 11, <code>URLPattern</code> global, improved permission model</td></tr></table>`,
    ],
  },
]);

addDocs('nodejs', 'Node.js References', [
  {
    id: 'node-ref-modules', title: 'Core Modules Reference',
    body: [
      `<table><tr><th>Module</th><th>Purpose</th><th>Key APIs</th></tr>
<tr><td><code>node:fs</code>, <code>node:fs/promises</code></td><td>Files and folders</td><td><code>readFile</code>, <code>writeFile</code>, <code>mkdir</code>, <code>readdir</code>, <code>stat</code>, <code>rm</code>, <code>createReadStream</code>, <code>watch</code></td></tr>
<tr><td><code>node:path</code></td><td>File paths</td><td><code>join</code>, <code>resolve</code>, <code>basename</code>, <code>extname</code>, <code>parse</code></td></tr>
<tr><td><code>node:events</code></td><td>Event emitters</td><td><code>EventEmitter</code>, <code>once</code>, <code>on</code></td></tr>
<tr><td><code>node:http</code>, <code>node:https</code></td><td>HTTP servers and clients</td><td><code>createServer</code>, <code>request</code></td></tr>
<tr><td><code>node:stream</code></td><td>Streams</td><td><code>Readable</code>, <code>Writable</code>, <code>Transform</code>, <code>pipeline</code></td></tr>
<tr><td><code>node:buffer</code></td><td>Binary data</td><td><code>Buffer.from</code>, <code>alloc</code>, <code>concat</code></td></tr>
<tr><td><code>node:crypto</code></td><td>Cryptography</td><td><code>createHash</code>, <code>createHmac</code>, <code>randomUUID</code>, <code>scrypt</code>, <code>createCipheriv</code></td></tr>
<tr><td><code>node:util</code></td><td>Utilities</td><td><code>promisify</code>, <code>inspect</code>, <code>format</code>, <code>parseArgs</code></td></tr>
<tr><td><code>node:os</code></td><td>Machine info</td><td><code>cpus</code>, <code>totalmem</code>, <code>platform</code>, <code>tmpdir</code></td></tr>
<tr><td><code>node:url</code></td><td>URLs</td><td><code>URL</code>, <code>fileURLToPath</code>, <code>pathToFileURL</code></td></tr>
<tr><td><code>node:child_process</code></td><td>Run programs</td><td><code>spawn</code>, <code>execFile</code>, <code>fork</code></td></tr>
<tr><td><code>node:worker_threads</code></td><td>Threads</td><td><code>Worker</code>, <code>parentPort</code>, <code>workerData</code></td></tr>
<tr><td><code>node:cluster</code></td><td>Multi-process servers</td><td><code>fork</code>, <code>isPrimary</code></td></tr>
<tr><td><code>node:zlib</code></td><td>Compression</td><td><code>createGzip</code>, <code>brotliCompress</code></td></tr>
<tr><td><code>node:readline</code></td><td>Line-by-line input</td><td><code>createInterface</code></td></tr>
<tr><td><code>node:timers/promises</code></td><td>Awaitable timers</td><td><code>setTimeout</code>, <code>setInterval</code></td></tr>
<tr><td><code>node:test</code>, <code>node:assert</code></td><td>Testing</td><td><code>test</code>, <code>describe</code>, <code>mock</code>, <code>assert.equal</code></td></tr>
<tr><td><code>node:async_hooks</code></td><td>Async context</td><td><code>AsyncLocalStorage</code> (request-scoped data)</td></tr></table>`,
    ],
  },
  {
    id: 'node-ref-cli', title: 'CLI & npm Reference',
    body: [
      `<table><tr><th>Command</th><th>Does</th></tr>
<tr><td><code>node file.js</code></td><td>Run a file</td></tr>
<tr><td><code>node --watch file.js</code></td><td>Restart on file changes</td></tr>
<tr><td><code>node --env-file=.env file.js</code></td><td>Load environment variables</td></tr>
<tr><td><code>node --inspect file.js</code></td><td>Enable the debugger</td></tr>
<tr><td><code>node --test</code></td><td>Run tests</td></tr>
<tr><td><code>node --run build</code></td><td>Run a package.json script (22+)</td></tr>
<tr><td><code>node -e "code"</code> / <code>-p</code></td><td>Evaluate / print</td></tr>
<tr><td><code>node --max-old-space-size=4096</code></td><td>Raise the heap limit (MB)</td></tr>
<tr><td><code>npm init -y</code></td><td>Create package.json</td></tr>
<tr><td><code>npm install pkg</code> / <code>-D</code> / <code>-g</code></td><td>Install a dependency / dev dependency / globally</td></tr>
<tr><td><code>npm ci</code></td><td>Clean install from the lockfile</td></tr>
<tr><td><code>npm run script</code></td><td>Run a script</td></tr>
<tr><td><code>npm outdated</code>, <code>npm update</code>, <code>npm audit fix</code></td><td>Maintain dependencies</td></tr>
<tr><td><code>npm ls pkg</code>, <code>npm why pkg</code></td><td>Why a package is installed</td></tr>
<tr><td><code>npx pkg</code></td><td>Run a package's command</td></tr>
<tr><td><code>npm publish</code>, <code>npm version patch</code></td><td>Publish a package</td></tr></table>`,
    ],
  },
]);
