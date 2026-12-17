// Next.js 16 App Router reference. Start with the shared practice project.
addDocs('nextjs', "Caching, mutations and APIs", [
  {
    id: 'nextjs-doc-fetch-cache', title: "Choose a fetch cache policy",
    body: [
      `<p>A server-side <code>fetch</code> can explicitly reuse data with <code>cache: 'force-cache'</code> or fetch fresh data with <code>cache: 'no-store'</code>. This page waits for a request with <code>connection()</code> and sets a 60-second revalidation interval for an upstream response. Save the fixture file, start <code>node fixtures/catalog.mjs</code> in a second terminal, then visit <code>/cache-demo</code>. <a href="https://nextjs.org/docs/app/api-reference/functions/fetch">Next.js fetch reference</a>.</p>`,
      `<p><code>fixtures/catalog.mjs</code></p>`,
      CODE(`import { createServer } from 'node:http';

let stock = 4;

createServer((request, response) => {
  if (request.method === 'GET' && request.url === '/catalog') {
    response.writeHead(200, { 'Content-Type': 'application/json' });
    response.end(JSON.stringify({ title: 'Atlas' }));
  } else if (request.method === 'GET' && request.url === '/inventory') {
    response.writeHead(200, { 'Content-Type': 'application/json' });
    response.end(JSON.stringify({ stock }));
  } else if (request.method === 'POST' && request.url === '/inventory') {
    stock++;
    response.writeHead(204).end();
  } else {
    response.writeHead(404).end();
  }
}).listen(4319, '127.0.0.1');`, 'javascript'),
      `<p><code>app/cache-demo/page.jsx</code></p>`,
      CODE(`import { connection } from 'next/server';

export default async function CachePage() {
  await connection();
  const origin = process.env.CATALOG_ORIGIN ?? 'http://127.0.0.1:4319';
  const response = await fetch(new URL('/catalog', origin), {
    cache: 'force-cache',
    next: { revalidate: 60 },
  });
  if (!response.ok) throw new Error('Could not load the catalogue');

  const book = await response.json();
  return <h1>Featured book: {book.title}</h1>;
}`, 'jsx'),
    ],
  },
  {
    id: 'nextjs-doc-cache-components', title: "Cache Components and explicit caching",
    body: [
      `<p>In a separate copy of the starter project named <code>cache-lab</code>, enable Cache Components and Partial Prefetching with Next.js 16.5. The <code>'use cache'</code> directive caches the featured data, <code>cacheLife</code> sets its lifetime profile and <code>cacheTag</code> labels it for invalidation. Put uncached request-time work behind a Suspense boundary when needed. Visit <code>/cached</code> in this project. <a href="https://nextjs.org/docs/app/guides/adopting-partial-prefetching">Next.js Partial Prefetching guide</a>.</p>`,
      `<p><code>cache-lab/next.config.mjs</code></p>`,
      CODE(`const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;`, 'javascript'),
      `<p><code>cache-lab/app/cached/page.jsx</code></p>`,
      CODE(`import { cacheLife, cacheTag } from 'next/cache';

async function featuredBook() {
  'use cache';

  cacheLife('minutes');
  cacheTag('featured-books');
  return { title: 'Atlas' };
}

export default async function CachedPage() {
  const book = await featuredBook();
  return <h1>Cached selection: {book.title}</h1>;
}`, 'jsx'),
    ],
  },
  {
    id: 'nextjs-doc-revalidation', title: "Invalidate cached data after a write",
    body: [
      `<p>Tag cacheable data when separate routes need to share an invalidation key. In a Server Action, <code>updateTag</code> expires a tag immediately for read-your-writes behavior. <code>revalidateTag(tag, 'max')</code> marks data stale for background revalidation. This local demonstration uses the inventory fixture from the fetch page. Production mutations need authorization and durable storage. Visit <code>/inventory</code> and add one copy.</p>`,
      `<p><code>app/inventory/actions.js</code></p>`,
      CODE(`'use server';

import { updateTag } from 'next/cache';

export async function addPracticeCopy() {
  const origin = process.env.CATALOG_ORIGIN ?? 'http://127.0.0.1:4319';
  const response = await fetch(new URL('/inventory', origin), { method: 'POST' });
  if (!response.ok) throw new Error('Could not update practice inventory');

  updateTag('practice-inventory');
}`, 'javascript'),
      `<p><code>app/inventory/page.jsx</code></p>`,
      CODE(`import { connection } from 'next/server';
import { addPracticeCopy } from './actions';

export default async function InventoryPage() {
  await connection();
  const origin = process.env.CATALOG_ORIGIN ?? 'http://127.0.0.1:4319';
  const response = await fetch(new URL('/inventory', origin), {
    cache: 'force-cache',
    next: { tags: ['practice-inventory'] },
  });
  if (!response.ok) throw new Error('Could not load practice inventory');

  const { stock } = await response.json();
  return (
    <main>
      <h1>Practice inventory: {stock} copies</h1>
      <form action={addPracticeCopy}>
        <button type="submit">Add one copy</button>
      </form>
    </main>
  );
}`, 'jsx'),
    ],
  },
  {
    id: 'nextjs-doc-handlers', title: "HTTP APIs with Route Handlers",
    body: [
      `<p>Export HTTP methods from a <code>route.js</code> file. Handlers receive standard Request objects and return Response objects. Validate incoming JSON before using it and return appropriate status codes. This POST normalizes a title and returns a preview. Try <code>GET /api/books</code> and POST a JSON body with a <code>title</code>.</p>`,
      `<p><code>app/api/books/route.js</code></p>`,
      CODE(`export function GET() {
  return Response.json({ books: [{ id: 'atlas', title: 'Atlas' }] });
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Expected a JSON body' }, { status: 400 });
  }

  const title = typeof body?.title === 'string' ? body.title.trim() : '';
  if (!title || title.length > 120) {
    return Response.json({ error: 'Enter a title between 1 and 120 characters' },
      { status: 400 });
  }

  return Response.json({ preview: title });
}`, 'javascript'),
    ],
  },
  {
    id: 'nextjs-doc-actions', title: "Forms and Server Actions",
    body: [
      `<p>A Server Action can receive FormData directly from a form. Validate values in the action, since requests can arrive independently of browser input constraints. This action validates a message preview and redirects to a result state with no persistent write. Visit <code>/message</code>.</p>`,
      `<p><code>app/message/actions.js</code></p>`,
      CODE(`'use server';

import { redirect } from 'next/navigation';

export async function previewMessage(formData) {
  const input = formData.get('message');
  const message = typeof input === 'string' ? input.trim() : '';
  const status = message && message.length <= 120 ? 'ready' : 'invalid';

  redirect('/message?status=' + status);
}`, 'javascript'),
      `<p><code>app/message/page.jsx</code></p>`,
      CODE(`import { previewMessage } from './actions';

export default async function MessagePage({ searchParams }) {
  const { status } = await searchParams;
  return (
    <main>
      <h1>Message preview</h1>
      {status === 'ready' && <p role="status">Message is ready to preview.</p>}
      {status === 'invalid' && <p role="alert">Enter a message of 1 to 120 characters.</p>}
      <form action={previewMessage}>
        <label htmlFor="message">Message</label>
        <textarea id="message" name="message" />
        <button type="submit">Preview</button>
      </form>
    </main>
  );
}`, 'jsx'),
    ],
  },
  {
    id: 'nextjs-doc-authorization', title: "Authorize access close to the data",
    body: [
      `<p>Check identity from a verified server-side session, then authorize the operation against the resource. Enforce this policy from Server Actions, Route Handlers or server data access as appropriate. UI visibility alone does not grant or deny access. This small policy receives a viewer from the session layer and returns a minimal order DTO. Run <code>node --test test/order-access.test.mjs</code>. <a href="https://nextjs.org/docs/app/guides/authentication">Next.js authentication guide</a>.</p>`,
      `<p><code>lib/order-access.mjs</code></p>`,
      CODE(`export function orderForViewer(viewer, order) {
  if (!viewer?.id || !order || viewer.id !== order.ownerId) return null;

  return { id: order.id, status: order.status };
}`, 'javascript'),
      `<p><code>test/order-access.test.mjs</code></p>`,
      CODE(`import assert from 'node:assert/strict';
import test from 'node:test';
import { orderForViewer } from '../lib/order-access.mjs';

const order = {
  id: 'o17',
  ownerId: 'u1',
  status: 'shipped',
  internalNote: 'Warehouse A',
};

test('returns the public fields only for the owner', () => {
  assert.deepEqual(orderForViewer({ id: 'u1' }, order), {
    id: 'o17',
    status: 'shipped',
  });
  assert.equal(orderForViewer({ id: 'u2' }, order), null);
  assert.equal(orderForViewer(null, order), null);
});`, 'javascript'),
    ],
  },
]);

addDocs('nextjs', "Assets, configuration and deployment", [
  {
    id: 'nextjs-doc-images', title: "Local images and layout stability",
    body: [
      `<p>Use <code>next/image</code> for local image rendering. Supply meaningful alternative text for informative images and dimensions matching the source aspect ratio so the browser reserves space. Add your own 320 × 480 cover as <code>public/book-cover.png</code>, then visit <code>/image-demo</code>.</p>`,
      `<p><code>app/image-demo/page.jsx</code></p>`,
      CODE(`import Image from 'next/image';

export default function ImagePage() {
  return (
    <main>
      <h1>Book cover</h1>
      <Image src="/book-cover.png" alt="Cover of the featured book" width={320} height={480} />
    </main>
  );
}`, 'jsx'),
    ],
  },
  {
    id: 'nextjs-doc-styles', title: "Scoped CSS with CSS Modules",
    body: [
      `<p>A CSS Module scopes classes to the components that import it. Use global styles for shared foundations like body defaults. Keep component styles next to the component and apply styles through the imported class map. Visit <code>/styles-demo</code>.</p>`,
      `<p><code>app/styles-demo/card.module.css</code></p>`,
      CODE(`.card {
  max-width: 32rem;
  border: 1px solid #52616b;
  border-radius: 0.75rem;
  padding: 1rem;
}

.title {
  margin: 0;
  color: #17324d;
}`, 'css'),
      `<p><code>app/styles-demo/page.jsx</code></p>`,
      CODE(`import styles from './card.module.css';

export default function StylesPage() {
  return (
    <article className={styles.card}>
      <h1 className={styles.title}>Scoped styles</h1>
      <p>These styles belong to this card.</p>
    </article>
  );
}`, 'jsx'),
    ],
  },
  {
    id: 'nextjs-doc-proxy', title: "Redirect legacy paths with Proxy",
    body: [
      `<p>In Next.js 16, the <code>proxy.js</code> convention handles request decisions before a matching route renders. Use a narrow matcher for predictable request cost. This temporary redirect preserves the query string while moving a legacy URL to the routing guide. Visit <code>/old-guides?from=bookmark</code> after adding the static params example. <a href="https://nextjs.org/docs/app/api-reference/file-conventions/proxy">Proxy reference</a>.</p>`,
      `<p><code>proxy.js</code></p>`,
      CODE(`import { NextResponse } from 'next/server';

export function proxy(request) {
  const destination = request.nextUrl.clone();
  destination.pathname = '/guides/routing';
  return NextResponse.redirect(destination, 307);
}

export const config = {
  matcher: '/old-guides',
};`, 'javascript'),
    ],
  },
  {
    id: 'nextjs-doc-environment', title: "Server and public environment variables",
    body: [
      `<p>Read private configuration in server code. Values prefixed with <code>NEXT_PUBLIC_</code> can be inlined into browser bundles at build time, so use that prefix only for deliberately public data. This handler maps a server setting to a small set of known modes. Set <code>APP_MODE=preview</code> in <code>.env.local</code>, restart the server, and visit <code>/api/runtime-mode</code>.</p>`,
      `<p><code>app/api/runtime-mode/route.js</code></p>`,
      CODE(`export function GET() {
  const configuredMode = process.env.APP_MODE;
  const mode = configuredMode === 'preview' ? 'preview' : 'standard';

  return Response.json({ mode });
}`, 'javascript'),
    ],
  },
  {
    id: 'nextjs-doc-testing', title: "Test rendered routes and HTTP contracts",
    body: [
      `<p>Test pure business logic with a unit test and use an HTTP smoke test for rendering, status codes and API responses. Run these smoke tests after starting the app from the setup page and adding the Route Handlers page. Use <code>node --test test/smoke.test.mjs</code>. The <code>BASE_URL</code> environment variable can point to a different local server address.</p>`,
      `<p><code>test/smoke.test.mjs</code></p>`,
      CODE(`import assert from 'node:assert/strict';
import test from 'node:test';

const base = process.env.BASE_URL ?? 'http://localhost:3000';

test('renders the home page', async () => {
  const response = await fetch(new URL('/', base));
  assert.equal(response.status, 200);
  assert.match(await response.text(), /Hello, Next\\.js!/);
});

test('returns books and rejects an empty title', async () => {
  const list = await fetch(new URL('/api/books', base));
  assert.equal(list.status, 200);
  assert.deepEqual(await list.json(), {
    books: [{ id: 'atlas', title: 'Atlas' }],
  });

  const invalid = await fetch(new URL('/api/books', base), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: ' ' }),
  });
  assert.equal(invalid.status, 400);
});`, 'javascript'),
    ],
  },
  {
    id: 'nextjs-doc-deployment', title: "Production builds and hosting constraints",
    body: [
      `<p>Build the project and run the production server to verify what users receive. Keep a lockfile and set runtime variables in the deployment environment. A Node.js runtime or compatible hosting adapter can run the request-time pages, Proxy and Server Actions demonstrated here. A static export needs its own compatible route set and emits files for a static host. <a href="https://nextjs.org/docs/app/getting-started/deploying">Next.js deployment guide</a>.</p>`,
      `<p><code>Terminal</code></p>`,
      CODE(`npm ci
npm run build
npm start`, 'bash'),
    ],
  },
]);
