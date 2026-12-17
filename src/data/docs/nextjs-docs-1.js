// Next.js 16 App Router reference. Start with the shared practice project.
addDocs('nextjs', "App Router and navigation", [
  {
    id: 'nextjs-doc-start', title: "Start a Next.js App Router project",
    body: [
      `<p>Use Node.js 20.9 or newer with Next.js 16.5 and React 19. These examples build on a small JavaScript App Router project. Save the three files in a new directory, run <code>npm install</code> and <code>npm run dev</code>, then open <code>http://localhost:3000</code>. The root layout defines the HTML document and the page handles <code>/</code>. <a href="https://nextjs.org/docs/app/getting-started/installation">Next.js installation guide</a>.</p>`,
      `<p><code>package.json</code></p>`,
      CODE(`{
  "name": "next-guide",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  },
  "dependencies": {
    "next": "^16.5.3",
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  }
}`, 'json'),
      `<p><code>app/layout.jsx</code></p>`,
      CODE(`export const metadata = {
  title: 'Next.js Practice',
  description: 'A small App Router project for interview practice.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}`, 'jsx'),
      `<p><code>app/page.jsx</code></p>`,
      CODE(`export default function Home() {
  return <main><h1>Hello, Next.js!</h1></main>;
}`, 'jsx'),
    ],
  },
  {
    id: 'nextjs-doc-layouts', title: "Pages and shared layouts",
    body: [
      `<p>Folders define route segments. A <code>page.jsx</code> makes a segment reachable, and a <code>layout.jsx</code> wraps its descendant pages. A nested layout can provide shared navigation and UI that persists during navigation within the segment. Visit <code>/dashboard</code> and <code>/dashboard/reports</code>.</p>`,
      `<p><code>app/dashboard/layout.jsx</code></p>`,
      CODE(`import Link from 'next/link';

export default function DashboardLayout({ children }) {
  return (
    <section>
      <nav aria-label="Dashboard">
        <Link href="/dashboard">Overview</Link>{' | '}
        <Link href="/dashboard/reports">Reports</Link>
      </nav>
      <main>{children}</main>
    </section>
  );
}`, 'jsx'),
      `<p><code>app/dashboard/page.jsx</code></p>`,
      CODE(`export default function DashboardPage() {
  return <h1>Dashboard overview</h1>;
}`, 'jsx'),
      `<p><code>app/dashboard/reports/page.jsx</code></p>`,
      CODE(`export default function ReportsPage() {
  return <h1>Dashboard reports</h1>;
}`, 'jsx'),
    ],
  },
  {
    id: 'nextjs-doc-dynamic', title: "Dynamic segments, params and notFound",
    body: [
      `<p>Square brackets create a dynamic segment. In Next.js 16, await the page's <code>params</code> before reading its fields. Resolve or validate the identifier before rendering. Call <code>notFound()</code> when the resource is absent. Visit <code>/products/notebook</code> and <code>/products/missing</code>. <a href="https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes">Dynamic segments reference</a>.</p>`,
      `<p><code>app/products/[slug]/page.jsx</code></p>`,
      CODE(`import { notFound } from 'next/navigation';

const titles = new Map([
  ['notebook', 'Notebook'],
  ['pencil', 'Pencil'],
]);

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const title = titles.get(slug);
  if (!title) notFound();

  return <h1>{title}</h1>;
}`, 'jsx'),
    ],
  },
  {
    id: 'nextjs-doc-groups', title: "Route groups and shared folders",
    body: [
      `<p>Parentheses organize related route files without adding a URL segment. Keep two route groups from defining the same public URL. Here the marketing layout wraps <code>/about</code>, while dashboard pages continue to use their own nested layout.</p>`,
      `<p><code>app/(marketing)/layout.jsx</code></p>`,
      CODE(`export default function MarketingLayout({ children }) {
  return (
    <section>
      <header>Marketing pages</header>
      {children}
    </section>
  );
}`, 'jsx'),
      `<p><code>app/(marketing)/about/page.jsx</code></p>`,
      CODE(`export default function AboutPage() {
  return <main><h1>About the project</h1></main>;
}`, 'jsx'),
    ],
  },
  {
    id: 'nextjs-doc-navigation', title: "Link and client-side navigation",
    body: [
      `<p>Use <code>Link</code> for navigation between routes in the same application. It supports prefetching in production and lets the App Router reuse shared layouts. Use a button for an operation that changes state. Visit <code>/navigation</code> after adding the dashboard example.</p>`,
      `<p><code>app/navigation/page.jsx</code></p>`,
      CODE(`import Link from 'next/link';

export default function NavigationPage() {
  return (
    <main>
      <h1>Navigation practice</h1>
      <Link href="/dashboard/reports">Open dashboard reports</Link>
    </main>
  );
}`, 'jsx'),
    ],
  },
  {
    id: 'nextjs-doc-boundaries', title: "Loading and error boundaries",
    body: [
      `<p><code>loading.jsx</code> supplies fallback UI while a segment suspends. <code>error.jsx</code> is a Client Component that handles rendering errors in the segment's children. A <code>retry()</code> callback can refetch and render those children. Visit <code>/load-demo</code> for a loading state or <code>/load-demo?fail=1</code> for a simulated error.</p>`,
      `<p><code>app/load-demo/loading.jsx</code></p>`,
      CODE(`export default function Loading() {
  return <p role="status">Loading the reading list…</p>;
}`, 'jsx'),
      `<p><code>app/load-demo/error.jsx</code></p>`,
      CODE(`'use client';

export default function ErrorBoundary({ retry }) {
  return (
    <section>
      <h2>The reading list could not be loaded</h2>
      <button type="button" onClick={() => retry()}>Try again</button>
    </section>
  );
}`, 'jsx'),
      `<p><code>app/load-demo/page.jsx</code></p>`,
      CODE(`import { connection } from 'next/server';

export default async function ReadingListPage({ searchParams }) {
  await connection();
  await new Promise(resolve => setTimeout(resolve, 300));
  if ((await searchParams).fail === '1') throw new Error('Simulated reading list failure');
  return <h1>Reading list ready</h1>;
}`, 'jsx'),
    ],
  },
]);

addDocs('nextjs', "Rendering and data access", [
  {
    id: 'nextjs-doc-components', title: "Server and Client Components",
    body: [
      `<p>App Router pages and layouts are Server Components by default. Use them to read server-side data and keep server logic out of the client bundle. Put <code>'use client'</code> at the boundary that needs state, effects or browser APIs. Pass serializable props across that boundary. Visit <code>/counter-demo</code>. <a href="https://nextjs.org/docs/app/getting-started/server-and-client-components">Server and Client Components guide</a>.</p>`,
      `<p><code>app/counter-demo/counter.jsx</code></p>`,
      CODE(`'use client';

import { useState } from 'react';

export default function Counter({ initialCount }) {
  const [count, setCount] = useState(initialCount);
  return (
    <button type="button" onClick={() => setCount(current => current + 1)}>
      Count: {count}
    </button>
  );
}`, 'jsx'),
      `<p><code>app/counter-demo/page.jsx</code></p>`,
      CODE(`import Counter from './counter';

export default function CounterPage() {
  return (
    <main>
      <h1>Interactive counter</h1>
      <Counter initialCount={2} />
    </main>
  );
}`, 'jsx'),
    ],
  },
  {
    id: 'nextjs-doc-server-data', title: "Read directly from the server data source",
    body: [
      `<p>A Server Component can call a data-access module directly. Share that module with route handlers when needed. Select only the fields the component renders and pass a minimal data transfer object to Client Components. This sample reads a local server fixture at render time. Visit <code>/server-data</code>.</p>`,
      `<p><code>lib/catalog.js</code></p>`,
      CODE(`const books = [
  { id: 'atlas', title: 'Atlas', internalCode: 'catalog-001' },
  { id: 'guide', title: 'Field Guide', internalCode: 'catalog-002' },
];

export function listBookSummaries() {
  return books.map(({ id, title }) => ({ id, title }));
}`, 'javascript'),
      `<p><code>app/server-data/page.jsx</code></p>`,
      CODE(`import { listBookSummaries } from '../../lib/catalog';

export default function ServerDataPage() {
  const books = listBookSummaries();

  return (
    <main>
      <h1>Public reading list</h1>
      <ul>{books.map(book => <li key={book.id}>{book.title}</li>)}</ul>
    </main>
  );
}`, 'jsx'),
    ],
  },
  {
    id: 'nextjs-doc-streaming', title: "Parallel data reads and streaming",
    body: [
      `<p>Start independent reads together when both are needed. Wrap a slow section with <code>Suspense</code> to give it a fallback while nearby content renders. This example waits for a request and simulates two independent reads. Visit <code>/streaming</code>.</p>`,
      `<p><code>app/streaming/page.jsx</code></p>`,
      CODE(`import { Suspense } from 'react';
import { connection } from 'next/server';

async function readLabel(value, delayMs) {
  await new Promise(resolve => setTimeout(resolve, delayMs));
  return value;
}

async function Summary() {
  await connection();
  const [catalog, stock] = await Promise.all([
    readLabel('Atlas', 150),
    readLabel('In stock', 250),
  ]);

  return <p>{catalog}: {stock}</p>;
}

export default function StreamingPage() {
  return (
    <main>
      <h1>Catalogue summary</h1>
      <Suspense fallback={<p role="status">Checking the catalogue…</p>}>
        <Summary />
      </Suspense>
    </main>
  );
}`, 'jsx'),
    ],
  },
  {
    id: 'nextjs-doc-static-params', title: "Prerender known dynamic routes",
    body: [
      `<p><code>generateStaticParams</code> supplies parameter values at build time. In this guide's default rendering model, <code>dynamicParams = false</code> makes unlisted values return 404. Use it for a finite route list with a build or update process that matches how often the list changes.</p>`,
      `<p><code>app/guides/[slug]/page.jsx</code></p>`,
      CODE(`import { notFound } from 'next/navigation';

const guides = new Map([
  ['routing', 'Guide to routing'],
  ['rendering', 'Guide to rendering'],
]);

export const dynamicParams = false;

export function generateStaticParams() {
  return Array.from(guides.keys(), slug => ({ slug }));
}

export default async function GuidePage({ params }) {
  const { slug } = await params;
  const title = guides.get(slug);
  if (!title) notFound();

  return <h1>{title}</h1>;
}`, 'jsx'),
    ],
  },
  {
    id: 'nextjs-doc-search', title: "Search params and shareable filters",
    body: [
      `<p>A page's <code>searchParams</code> is a promise in Next.js 16. Read it on the server for request-specific filtering. An ordinary GET form keeps the selected query in the URL so it can be shared or restored. Decide how to handle missing and repeated values. Visit <code>/search-demo?q=atlas</code>.</p>`,
      `<p><code>app/search-demo/page.jsx</code></p>`,
      CODE(`const titles = ['City Atlas', 'Field Guide', 'Travel Notebook'];

export default async function SearchPage({ searchParams }) {
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.trim() ?? '';
  const results = titles.filter(title => title.toLowerCase().includes(query.toLowerCase()));

  return (
    <main>
      <h1>Search books</h1>
      <form action="/search-demo">
        <label htmlFor="query">Title</label>
        <input id="query" name="q" defaultValue={query} />
        <button type="submit">Search</button>
      </form>
      {results.length === 0
        ? <p>No matches</p>
        : <ul>{results.map(title => <li key={title}>{title}</li>)}</ul>}
    </main>
  );
}`, 'jsx'),
    ],
  },
  {
    id: 'nextjs-doc-metadata', title: "Page metadata and previews",
    body: [
      `<p>Set shared metadata in the root layout and export page-level fields for unique titles and descriptions. Use <code>generateMetadata</code> when the metadata comes from route data. Both metadata exports run on the server. This page sets a title and an Open Graph preview without relying on an external asset.</p>`,
      `<p><code>app/meta-demo/page.jsx</code></p>`,
      CODE(`export const metadata = {
  title: 'Reading List',
  description: 'A short list of books for the weekend.',
  openGraph: {
    title: 'Reading List',
    description: 'Find your next weekend read.',
  },
};

export default function MetadataPage() {
  return <h1>Weekend reading list</h1>;
}`, 'jsx'),
    ],
  },
]);
