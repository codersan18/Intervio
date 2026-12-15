// React documentation, part 2: React 19 features, patterns, ecosystem, best practices and reference.
addDocs('react', 'React 19 Features', [
  {
    id: 'react-actions', title: 'React Actions & useActionState',
    body: [
      `<p>React 19 lets a <code>&lt;form&gt;</code>'s <code>action</code> prop be a <b>function</b>. React calls it with the form's <code>FormData</code> when the form is submitted, runs it in a transition, and resets uncontrolled fields when it succeeds. Async functions used this way are called <b>Actions</b>.</p>
<p><code>const [state, formAction, isPending] = useActionState(action, initialState)</code> wraps an action and keeps its result (for example an error message) plus a pending flag. The action receives <code>(previousState, formData)</code>.</p>`,
      TRY(`
import { useActionState } from 'react';

const wait = (ms) => new Promise(r => setTimeout(r, ms));

async function subscribe(prevState, formData) {
  const email = formData.get('email');
  await wait(800);                                   // pretend to call an API
  if (!String(email).includes('@')) return { error: 'Please enter a valid email.', count: prevState.count };
  return { message: 'Subscribed ' + email + '!', count: prevState.count + 1 };
}

export default function App() {
  const [state, formAction, isPending] = useActionState(subscribe, { count: 0 });
  return (
    <form action={formAction}>
      <input name="email" placeholder="you@example.com" />{' '}
      <button disabled={isPending}>{isPending ? 'Subscribing…' : 'Subscribe'}</button>
      {state.error && <p style={{ color: '#ff8080' }}>{state.error}</p>}
      {state.message && <p>{state.message}</p>}
      <p><small>Successful sign-ups: {state.count}</small></p>
    </form>
  );
}`),
      `<p>With a framework such as Next.js, the action can be a <b>Server Function</b> (<code>'use server'</code>) that runs on the server, and the form works even before JavaScript loads.</p>`,
    ],
  },
  {
    id: 'react-useformstatus', title: 'React useFormStatus',
    body: [
      `<p><code>useFormStatus()</code> (from <code>react-dom</code>) gives a component the status of the <b>parent</b> <code>&lt;form&gt;</code>'s action: <code>{ pending, data, method, action }</code>. It's perfect for a reusable submit button that disables itself, without passing props down. It must be called from a component rendered <b>inside</b> the form.</p>`,
      TRY(`
import { useFormStatus } from 'react-dom';
import { useState } from 'react';

function SubmitButton({ children }) {
  const { pending, data } = useFormStatus();
  return (
    <button disabled={pending}>
      {pending ? 'Saving ' + data.get('title') + '…' : children}
    </button>
  );
}

export default function App() {
  const [posts, setPosts] = useState([]);
  async function save(formData) {
    await new Promise(r => setTimeout(r, 1000));
    setPosts(p => [...p, formData.get('title')]);
  }
  return (
    <form action={save}>
      <input name="title" placeholder="Post title" required />{' '}
      <SubmitButton>Publish</SubmitButton>
      <ul>{posts.map((p, i) => <li key={i}>{p}</li>)}</ul>
    </form>
  );
}`),
    ],
  },
  {
    id: 'react-useoptimistic', title: 'React useOptimistic',
    body: [
      `<p><code>const [optimistic, addOptimistic] = useOptimistic(state, updateFn)</code> shows the <b>expected result immediately</b> while an async action is still running (a sent message, a "like"), then switches back to the real state when the action finishes. If the request fails, the optimistic value simply disappears.</p>`,
      TRY(`
import { useOptimistic, useState, startTransition } from 'react';

async function sendToServer(text) {
  await new Promise(r => setTimeout(r, 1200));
  if (text.toLowerCase().includes('fail')) throw new Error('Server rejected the message');
  return text;
}

export default function App() {
  const [messages, setMessages] = useState(['Hi there!']);
  const [error, setError] = useState('');
  const [optimistic, addOptimistic] = useOptimistic(messages, (current, text) => [...current, text + ' (sending…)']);

  async function send(formData) {
    const text = formData.get('text');
    addOptimistic(text);                        // shows instantly
    try {
      const saved = await sendToServer(text);
      startTransition(() => setMessages(m => [...m, saved]));
      setError('');
    } catch (e) {
      setError(e.message);                       // optimistic message disappears
    }
  }

  return (
    <form action={send}>
      <ul>{optimistic.map((m, i) => <li key={i}>{m}</li>)}</ul>
      <input name="text" placeholder="Type 'fail' to see a rollback" />{' '}
      <button>Send</button>
      {error && <p style={{ color: '#ff8080' }}>{error}</p>}
    </form>
  );
}`),
    ],
  },
  {
    id: 'react-use', title: 'React use()',
    body: [
      `<p><code>use(resource)</code> reads a <b>promise</b> or a <b>context</b>. Unlike other hooks, it can be called inside conditions and loops.</p>
<ul><li>With a promise, the component <b>suspends</b> until it resolves: the nearest <code>&lt;Suspense fallback&gt;</code> shows meanwhile, and the nearest error boundary handles a rejection.</li>
<li>Create the promise outside the component (or receive it from a parent or a data library). A promise created during render would be new on every render.</li></ul>`,
      TRY(`
import { use, Suspense, useState, createContext } from 'react';

const cache = new Map();
function fetchUser(id) {                 // cached so every render gets the same promise
  if (!cache.has(id)) {
    cache.set(id, new Promise(resolve => setTimeout(() => resolve({ id, name: ['Ada', 'Grace', 'Linus'][id - 1] }), 1000)));
  }
  return cache.get(id);
}

const LocaleContext = createContext('en-GB');

function User({ userPromise, showDate }) {
  const user = use(userPromise);            // suspends until resolved
  let date = null;
  if (showDate) {
    const locale = use(LocaleContext);      // allowed inside a condition
    date = new Date(2026, 11, 15).toLocaleDateString(locale);
  }
  return <p>👤 {user.name} {date && '· ' + date}</p>;
}

export default function App() {
  const [id, setId] = useState(1);
  return (
    <div>
      {[1, 2, 3].map(n => <button key={n} onClick={() => setId(n)}>User {n}</button>)}
      <Suspense fallback={<p>Loading user…</p>}>
        <User userPromise={fetchUser(id)} showDate />
      </Suspense>
    </div>
  );
}`),
    ],
  },
  {
    id: 'react-19-changes', title: 'React 19: ref as a Prop, Metadata & More',
    body: [
      `<ul><li><b><code>ref</code> is a normal prop</b> for function components: <code>function Input({ ref }) {…}</code>. <code>forwardRef</code> is no longer needed (and will be deprecated).</li>
<li><b>Ref cleanup</b>: a ref callback can return a cleanup function.</li>
<li><b><code>&lt;Context&gt;</code> as a provider</b> instead of <code>&lt;Context.Provider&gt;</code>.</li>
<li><b>Document metadata</b>: <code>&lt;title&gt;</code>, <code>&lt;meta&gt;</code> and <code>&lt;link&gt;</code> rendered anywhere are moved into <code>&lt;head&gt;</code>.</li>
<li>Stylesheets with <code>precedence</code>, async scripts, and resource preloading APIs (<code>preload</code>, <code>preinit</code>).</li>
<li>Better hydration error messages, and errors reported once (<code>onCaughtError</code>, <code>onUncaughtError</code> on <code>createRoot</code>).</li>
<li>Removed: <code>propTypes</code> and <code>defaultProps</code> for function components, string refs, legacy context, <code>ReactDOM.render</code> (use <code>createRoot</code>).</li>
<li>19.1–19.2: Owner stacks for debugging, <code>&lt;Activity&gt;</code> to hide UI while keeping its state, <code>useEffectEvent</code>, and <code>cacheSignal</code> for Server Components.</li></ul>`,
      TRY(`
import { useCallback, useState } from 'react';

function TextInput({ label, ref }) {                 // no forwardRef needed
  return <label>{label} <input ref={ref} /></label>;
}

export default function App() {
  const [log, setLog] = useState([]);
  const [show, setShow] = useState(true);
  // A stable ref callback: an inline one would be detached and re-attached on every render
  const inputRef = useCallback((node) => {
    setLog(l => [...l, 'ref attached']);
    return () => setLog(l => [...l, 'ref cleanup']);   // React 19 ref cleanup
  }, []);
  return (
    <div>
      <title>Metadata from a component</title>
      {show && (
        <TextInput label="Name:" ref={inputRef} />
      )}{' '}
      <button onClick={() => setShow(!show)}>{show ? 'Remove' : 'Add'} input</button>
      <ul>{log.map((l, i) => <li key={i}>{l}</li>)}</ul>
    </div>
  );
}`),
    ],
  },
]);

addDocs('react', 'React Patterns', [
  {
    id: 'react-lifting-state', title: 'React Lifting State Up',
    body: [
      `<p>When two components need the same data, move the state to their <b>closest common parent</b> and pass it down as props, together with callbacks to change it. The parent becomes the single source of truth; the children become "controlled" by it.</p>`,
      TRY(`
import { useState } from 'react';

function TemperatureInput({ scale, value, onChange }) {
  return (
    <p>
      <label>{scale === 'c' ? 'Celsius' : 'Fahrenheit'}: </label>
      <input value={value} onChange={e => onChange(e.target.value)} />
    </p>
  );
}

const toC = (f) => ((f - 32) * 5) / 9;
const toF = (c) => (c * 9) / 5 + 32;
const convert = (value, fn) => (value === '' || isNaN(value) ? '' : String(Math.round(fn(Number(value)) * 10) / 10));

export default function App() {
  const [temp, setTemp] = useState({ value: '100', scale: 'c' });   // lifted state
  const celsius = temp.scale === 'c' ? temp.value : convert(temp.value, toC);
  const fahrenheit = temp.scale === 'f' ? temp.value : convert(temp.value, toF);
  return (
    <div>
      <TemperatureInput scale="c" value={celsius} onChange={v => setTemp({ value: v, scale: 'c' })} />
      <TemperatureInput scale="f" value={fahrenheit} onChange={v => setTemp({ value: v, scale: 'f' })} />
      <p>{Number(celsius) >= 100 ? '💧 Water boils.' : 'Water does not boil.'}</p>
    </div>
  );
}`),
    ],
  },
  {
    id: 'react-controlled-uncontrolled', title: 'React Controlled vs Uncontrolled',
    body: [
      `<table><tr><th></th><th>Controlled</th><th>Uncontrolled</th></tr>
<tr><td>Value lives in</td><td>React state (<code>value</code> + <code>onChange</code>)</td><td>The DOM (<code>defaultValue</code>, read with a ref or <code>FormData</code>)</td></tr>
<tr><td>Good for</td><td>Instant validation, formatting, dependent fields</td><td>Simple forms, file inputs, integrating non-React code, form Actions</td></tr>
<tr><td>Re-renders</td><td>On every keystroke</td><td>Only when you choose</td></tr></table>
<p>The same idea applies to your own components: a <code>&lt;Tabs&gt;</code> component can keep its own state (uncontrolled) or accept <code>activeTab</code> and <code>onChange</code> props (controlled). Don't switch an input between the two (<code>value</code> going from <code>undefined</code> to a string triggers a warning).</p>`,
      TRY(`
import { useRef, useState } from 'react';

export default function App() {
  const [controlled, setControlled] = useState('');
  const uncontrolledRef = useRef(null);
  const [result, setResult] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setResult('controlled=' + controlled + ', ref=' + uncontrolledRef.current.value + ', formData=' + data.get('city'));
  }

  return (
    <form onSubmit={handleSubmit}>
      <p><input value={controlled} onChange={e => setControlled(e.target.value.toUpperCase())} placeholder="Controlled (forced uppercase)" /></p>
      <p><input ref={uncontrolledRef} defaultValue="Uncontrolled" /></p>
      <p><input name="city" defaultValue="London" /></p>
      <button>Read values</button>
      <p>{result}</p>
    </form>
  );
}`),
    ],
  },
  {
    id: 'react-composition-patterns', title: 'React Composition Patterns',
    body: [
      `<ul><li><b>Container / presentational</b>: one component handles data, another only displays it.</li>
<li><b>Compound components</b>: components that work together and share implicit state through context (<code>&lt;Tabs&gt;&lt;Tabs.List&gt;…&lt;Tabs.Panel&gt;</code>), like <code>&lt;select&gt;</code> and <code>&lt;option&gt;</code>.</li>
<li><b>Render props</b>: a prop that is a function returning JSX, so the parent decides what to render with the child's data. Mostly replaced by custom hooks.</li>
<li><b>Higher-order components (HOC)</b>: a function that takes a component and returns an enhanced one (<code>withAuth(Page)</code>). Also mostly replaced by hooks.</li></ul>`,
      TRY(`
import { createContext, useContext, useState } from 'react';

// Compound components
const TabsContext = createContext(null);
function Tabs({ defaultTab, children }) {
  const [active, setActive] = useState(defaultTab);
  return <TabsContext value={{ active, setActive }}>{children}</TabsContext>;
}
function Tab({ id, children }) {
  const { active, setActive } = useContext(TabsContext);
  return <button onClick={() => setActive(id)} style={{ fontWeight: active === id ? 700 : 400 }}>{children}</button>;
}
function Panel({ id, children }) {
  const { active } = useContext(TabsContext);
  return active === id ? <div style={{ padding: 8 }}>{children}</div> : null;
}

// Render prop
function MouseTracker({ render }) {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  return <div onMouseMove={e => setPos({ x: e.clientX, y: e.clientY })} style={{ border: '1px dashed #666', padding: 10 }}>{render(pos)}</div>;
}

// Higher-order component
function withBorder(Component) {
  return function Bordered(props) {
    return <div style={{ border: '2px solid #7c6cff', padding: 6, marginTop: 8 }}><Component {...props} /></div>;
  };
}
const Hello = ({ name }) => <span>Hello {name}</span>;
const BorderedHello = withBorder(Hello);

export default function App() {
  return (
    <div>
      <Tabs defaultTab="a">
        <Tab id="a">Overview</Tab> <Tab id="b">Details</Tab>
        <Panel id="a">Overview content</Panel>
        <Panel id="b">Details content</Panel>
      </Tabs>
      <MouseTracker render={({ x, y }) => <span>Mouse at {x}, {y}</span>} />
      <BorderedHello name="HOC" />
    </div>
  );
}`),
    ],
  },
  {
    id: 'react-error-boundaries', title: 'React Error Boundaries',
    body: [
      `<p>If a component throws while rendering, React removes the whole tree, unless an <b>error boundary</b> catches it and shows a fallback. Error boundaries are still written as <b>class components</b> with <code>static getDerivedStateFromError</code> (to show the fallback) and <code>componentDidCatch</code> (to log). Most projects use the <code>react-error-boundary</code> package.</p>
<p>They don't catch errors in event handlers (use <code>try/catch</code> there), in async code outside rendering, or in the boundary itself.</p>`,
      TRY(`
import { Component, useState } from 'react';

class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    console.log('Logged to monitoring:', error.message);
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{ color: '#ff8080' }}>
          <p>Something went wrong: {this.state.error.message}</p>
          <button onClick={() => this.setState({ error: null })}>Try again</button>
        </div>
      );
    }
    return this.props.children;
  }
}

function BuggyCounter() {
  const [count, setCount] = useState(0);
  if (count === 3) throw new Error('Counter crashed at 3!');
  return <button onClick={() => setCount(count + 1)}>Count: {count} (crashes at 3)</button>;
}

export default function App() {
  return (
    <div>
      <ErrorBoundary><BuggyCounter /></ErrorBoundary>
      <p>This text stays visible because the error is contained.</p>
    </div>
  );
}`),
    ],
  },
  {
    id: 'react-portals', title: 'React Portals',
    body: [
      `<p><code>createPortal(children, domNode)</code> (from <code>react-dom</code>) renders children into a <b>different DOM node</b>, usually <code>document.body</code>, while keeping them in the same place in the React tree (context and event bubbling still work). Use it for modals, tooltips, toasts and dropdowns that must escape <code>overflow: hidden</code> or <code>z-index</code> stacking.</p>`,
      TRY(`
import { useState } from 'react';
import { createPortal } from 'react-dom';

function Modal({ onClose, children }) {
  return createPortal(
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.6)', display: 'grid', placeItems: 'center' }} onClick={onClose}>
      <div role="dialog" style={{ background: '#232838', padding: 20, borderRadius: 12 }} onClick={e => e.stopPropagation()}>
        {children}
        <p><button onClick={onClose}>Close</button></p>
      </div>
    </div>,
    document.body
  );
}

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ overflow: 'hidden', height: 80, border: '1px solid #3a4259', padding: 10 }} onClick={() => console.log('click bubbled to the parent')}>
      <button onClick={() => setOpen(true)}>Open modal</button>
      {open && <Modal onClose={() => setOpen(false)}><h3>Rendered into document.body</h3></Modal>}
    </div>
  );
}`),
    ],
  },
  {
    id: 'react-suspense-lazy', title: 'React Suspense & lazy',
    body: [
      `<p><code>&lt;Suspense fallback={…}&gt;</code> shows a fallback while something inside it is <b>not ready yet</b>: lazily loaded code, data read with <code>use()</code>, or data from a Suspense-enabled library (Next.js, TanStack Query, Relay).</p>
<p><code>const Chart = lazy(() =&gt; import('./Chart'))</code> splits a component into a separate bundle that is downloaded only when it's first rendered (<b>code splitting</b>), which keeps the initial page fast.</p>`,
      TRY(`
import { lazy, Suspense, useState } from 'react';

// In a real app: const Chart = lazy(() => import('./Chart.jsx'));
const Chart = lazy(() => new Promise(resolve => setTimeout(() => resolve({
  default: function Chart() {
    return <div>📊 {[40, 70, 30, 90].map((h, i) => <span key={i} style={{ display: 'inline-block', width: 20, height: h / 2, background: '#7c6cff', marginRight: 4 }} />)}</div>;
  },
}), 1200)));

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <div>
      <button onClick={() => setShow(true)}>Load chart</button>
      {show && (
        <Suspense fallback={<p>Loading chart code…</p>}>
          <Chart />
        </Suspense>
      )}
    </div>
  );
}`),
    ],
  },
  {
    id: 'react-memo', title: 'React memo',
    body: [
      `<p>By default, when a component re-renders, <b>all its children re-render too</b>. <code>memo(Component)</code> skips re-rendering a component when its props are the same as last time (shallow comparison with <code>Object.is</code>). It only helps if the props are really stable, so combine it with <code>useCallback</code>/<code>useMemo</code> for function and object props.</p>
<p>Often a better fix is structural: move state down into the component that needs it, or pass slow parts as <code>children</code> so they aren't re-created.</p>`,
      TRY(`
import { memo, useState } from 'react';

let renders = { plain: 0, memo: 0 };

function Plain({ label }) {
  renders.plain++;
  return <p>Plain child "{label}" rendered {renders.plain} times</p>;
}

const Memoised = memo(function Memoised({ label }) {
  renders.memo++;
  return <p>Memoised child "{label}" rendered {renders.memo} times</p>;
});

export default function App() {
  const [count, setCount] = useState(0);
  return (
    <div>
      <button onClick={() => setCount(count + 1)}>Re-render parent ({count})</button>
      <Plain label="hello" />
      <Memoised label="hello" />
    </div>
  );
}`),
    ],
  },
  {
    id: 'react-strict-mode', title: 'React Strict Mode',
    body: [
      `<p><code>&lt;StrictMode&gt;</code> enables extra checks <b>in development only</b>:</p>
<ul><li>Components render <b>twice</b> to find impure rendering (mutations, side effects during render).</li>
<li>Effects run <b>setup → cleanup → setup</b> once on mount to find missing cleanups.</li>
<li>Ref callbacks run twice too, and deprecated APIs produce warnings.</li></ul>
<p>So a <code>console.log</code> in an effect appearing twice in development is expected, not a bug. Production builds are not affected.</p>`,
      CODE(`
import { StrictMode, useEffect } from 'react';

function Chat({ roomId }) {
  useEffect(() => {
    const connection = connect(roomId);
    connection.open();
    return () => connection.close();   // without this, Strict Mode exposes a leaked connection
  }, [roomId]);
}

createRoot(root).render(<StrictMode><App /></StrictMode>);`, 'jsx'),
    ],
  },
]);

addDocs('react', 'React Ecosystem', [
  {
    id: 'react-data-fetching', title: 'React Data Fetching',
    body: [
      `<p>Options, from simplest to most capable:</p>
<ul><li><b><code>useEffect</code> + <code>fetch</code></b>: fine for learning; you must handle loading, errors, race conditions (ignore or abort stale requests) and cleanup yourself.</li>
<li><b>TanStack Query</b> or <b>SWR</b>: caching, deduplication, background refresh, retries, pagination. The standard choice in client apps.</li>
<li><b>Framework data loading</b>: Next.js Server Components (<code>await</code> data on the server), React Router loaders.</li></ul>`,
      TRY(`
import { useEffect, useState } from 'react';

// Fake API so the example works offline
function fakeFetch(id, { signal }) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => (id === 4 ? reject(new Error('Post not found')) : resolve({ id, title: 'Post number ' + id })), 300 + Math.random() * 900);
    signal.addEventListener('abort', () => { clearTimeout(timer); reject(new DOMException('Aborted', 'AbortError')); });
  });
}

function usePost(id) {
  const [state, setState] = useState({ status: 'loading', data: null, error: null });
  useEffect(() => {
    const controller = new AbortController();
    setState({ status: 'loading', data: null, error: null });
    fakeFetch(id, { signal: controller.signal })
      .then(data => setState({ status: 'success', data, error: null }))
      .catch(error => { if (error.name !== 'AbortError') setState({ status: 'error', data: null, error }); });
    return () => controller.abort();      // cancels the old request: no race condition
  }, [id]);
  return state;
}

export default function App() {
  const [id, setId] = useState(1);
  const { status, data, error } = usePost(id);
  return (
    <div>
      {[1, 2, 3, 4].map(n => <button key={n} onClick={() => setId(n)}>Post {n}</button>)}
      {status === 'loading' && <p>Loading…</p>}
      {status === 'error' && <p style={{ color: '#ff8080' }}>Error: {error.message}</p>}
      {status === 'success' && <p>✅ {data.title}</p>}
    </div>
  );
}`),
      CODE(`
// TanStack Query
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

function Todos() {
  const queryClient = useQueryClient();
  const { data, isPending, error } = useQuery({
    queryKey: ['todos'],
    queryFn: () => fetch('/api/todos').then(r => r.json()),
  });
  const addTodo = useMutation({
    mutationFn: (title) => fetch('/api/todos', { method: 'POST', body: JSON.stringify({ title }) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['todos'] }),
  });
  if (isPending) return <p>Loading…</p>;
  if (error) return <p>{error.message}</p>;
  return <ul>{data.map(t => <li key={t.id}>{t.title}</li>)}</ul>;
}`, 'jsx'),
    ],
  },
  {
    id: 'react-router', title: 'React Router',
    body: [
      `<p><b>React Router</b> maps URLs to components in a single-page app: the browser URL changes without a full page reload. Key pieces: routes with dynamic segments (<code>/users/:id</code>), nested routes with <code>&lt;Outlet /&gt;</code>, <code>&lt;Link&gt;</code>/<code>&lt;NavLink&gt;</code>, and the hooks <code>useParams</code>, <code>useNavigate</code>, <code>useSearchParams</code> and <code>useLocation</code>. Next.js uses file-based routing instead.</p>`,
      CODE(`
import { BrowserRouter, Routes, Route, Link, NavLink, Outlet, useParams, useNavigate } from 'react-router';

function Layout() {
  return (
    <>
      <nav><NavLink to="/">Home</NavLink> <NavLink to="/users">Users</NavLink></nav>
      <Outlet />                       {/* child route renders here */}
    </>
  );
}

function User() {
  const { id } = useParams();
  const navigate = useNavigate();
  return <><h2>User {id}</h2><button onClick={() => navigate('/users')}>Back</button></>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<h1>Home</h1>} />
          <Route path="users" element={<Users />} />
          <Route path="users/:id" element={<User />} />
          <Route path="*" element={<h1>404 Not found</h1>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}`, 'jsx'),
      `<p>The preview frame here has no address bar, but the core idea, choosing a component from a path, is easy to see:</p>`,
      TRY(`
import { useState } from 'react';

const routes = {
  '/': () => <h3>Home</h3>,
  '/about': () => <h3>About us</h3>,
  '/users/:id': ({ id }) => <h3>User profile #{id}</h3>,
};

function match(path) {
  for (const [pattern, View] of Object.entries(routes)) {
    const names = [];
    const regex = new RegExp('^' + pattern.replace(/:(\\w+)/g, (_, n) => { names.push(n); return '([^/]+)'; }) + '$');
    const m = path.match(regex);
    if (m) return <View {...Object.fromEntries(names.map((n, i) => [n, m[i + 1]]))} />;
  }
  return <h3>404 Not found</h3>;
}

export default function App() {
  const [path, setPath] = useState('/');
  return (
    <div>
      {['/', '/about', '/users/42', '/nope'].map(p => <button key={p} onClick={() => setPath(p)}>{p}</button>)}
      <p><code>{path}</code></p>
      {match(path)}
    </div>
  );
}`),
    ],
  },
  {
    id: 'react-state-management', title: 'React State Management',
    body: [
      `<table><tr><th>Kind of state</th><th>Where to keep it</th></tr>
<tr><td>Local UI state (open, input text)</td><td><code>useState</code> / <code>useReducer</code> in the component</td></tr>
<tr><td>Shared by a few components</td><td>Lift it to the common parent</td></tr>
<tr><td>App-wide, rarely changing (theme, user, locale)</td><td>Context</td></tr>
<tr><td>Server data (lists, details)</td><td>TanStack Query, SWR, or the framework's data loading: not a global store</td></tr>
<tr><td>Complex, frequently changing client state</td><td><b>Zustand</b>, <b>Redux Toolkit</b>, Jotai</td></tr>
<tr><td>URL state (filters, page, tab)</td><td>Search params (<code>useSearchParams</code>)</td></tr></table>`,
      CODE(`
// Zustand: a small store with hooks
import { create } from 'zustand';
const useCart = create((set) => ({
  items: [],
  add: (item) => set((s) => ({ items: [...s.items, item] })),
  clear: () => set({ items: [] }),
}));
function CartCount() {
  const count = useCart((s) => s.items.length);     // re-renders only when this changes
  return <span>{count}</span>;
}

// Redux Toolkit
import { createSlice, configureStore } from '@reduxjs/toolkit';
import { Provider, useSelector, useDispatch } from 'react-redux';
const counter = createSlice({
  name: 'counter',
  initialState: { value: 0 },
  reducers: { increment: (state) => { state.value += 1; } },   // Immer allows "mutating" syntax
});
const store = configureStore({ reducer: { counter: counter.reducer } });
function Counter() {
  const value = useSelector((s) => s.counter.value);
  const dispatch = useDispatch();
  return <button onClick={() => dispatch(counter.actions.increment())}>{value}</button>;
}`, 'jsx'),
      TRY(`
import { createContext, useContext, useReducer } from 'react';

// Context + reducer: a small "store" without any library
const TodoContext = createContext(null);

function reducer(todos, action) {
  if (action.type === 'add') return [...todos, { id: Date.now(), text: action.text }];
  if (action.type === 'remove') return todos.filter(t => t.id !== action.id);
  return todos;
}

function TodoProvider({ children }) {
  const [todos, dispatch] = useReducer(reducer, [{ id: 1, text: 'Read the docs' }]);
  return <TodoContext value={{ todos, dispatch }}>{children}</TodoContext>;
}
const useTodos = () => useContext(TodoContext);

function AddTodo() {
  const { dispatch } = useTodos();
  return <button onClick={() => dispatch({ type: 'add', text: 'Task ' + Math.floor(Math.random() * 100) })}>Add task</button>;
}
function TodoList() {
  const { todos, dispatch } = useTodos();
  return <ul>{todos.map(t => <li key={t.id}>{t.text} <button onClick={() => dispatch({ type: 'remove', id: t.id })}>✕</button></li>)}</ul>;
}
function Counter() {
  return <p>{useTodos().todos.length} tasks</p>;
}

export default function App() {
  return <TodoProvider><AddTodo /><TodoList /><Counter /></TodoProvider>;
}`),
    ],
  },
  {
    id: 'react-typescript', title: 'React with TypeScript',
    body: [
      `<p>Most React projects use TypeScript (<code>.tsx</code> files). Type props with an interface or type, and let inference handle most hooks.</p>`,
      CODE(`
import { useState, type ReactNode, type ComponentProps } from 'react';

type ButtonProps = {
  variant?: 'primary' | 'danger';
  children: ReactNode;                          // anything renderable
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
} & Omit<ComponentProps<'button'>, 'onClick'>;  // plus all normal <button> props

export function Button({ variant = 'primary', children, ...rest }: ButtonProps) {
  return <button className={variant} {...rest}>{children}</button>;
}

interface User { id: number; name: string }

function UserList({ users, onSelect }: { users: User[]; onSelect: (u: User) => void }) {
  const [selected, setSelected] = useState<User | null>(null);   // explicit when it starts as null
  const inputRef = useRef<HTMLInputElement>(null);
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => console.log(e.target.value);
  return <ul>{users.map(u => <li key={u.id} onClick={() => { setSelected(u); onSelect(u); }}>{u.name}</li>)}</ul>;
}

// Generic component
function List<T>({ items, render }: { items: T[]; render: (item: T) => ReactNode }) {
  return <ul>{items.map((item, i) => <li key={i}>{render(item)}</li>)}</ul>;
}`, 'tsx'),
    ],
  },
  {
    id: 'react-testing', title: 'React Testing',
    body: [
      `<p>The standard setup is <b>Vitest</b> (or Jest) with <b>React Testing Library</b>, which tests components the way users use them: find elements by role, label or text, interact, and check what's on screen. Use <b>Playwright</b> or <b>Cypress</b> for end-to-end tests and <b>MSW</b> to mock network requests.</p>`,
      CODE(`
// Counter.test.jsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import Counter from './Counter';

test('increments when the button is clicked', async () => {
  const user = userEvent.setup();
  render(<Counter />);
  expect(screen.getByText('Count: 0')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /increment/i }));
  expect(screen.getByText('Count: 1')).toBeInTheDocument();
});

test('shows data after loading', async () => {
  render(<UserProfile id={1} />);
  expect(screen.getByText(/loading/i)).toBeInTheDocument();
  expect(await screen.findByRole('heading', { name: 'Ada' })).toBeInTheDocument();   // findBy waits
});

// Custom hooks
import { renderHook, act } from '@testing-library/react';
test('useToggle', () => {
  const { result } = renderHook(() => useToggle());
  act(() => result.current[1]());
  expect(result.current[0]).toBe(true);
});`, 'jsx'),
      `<p>Prefer queries in this order: <code>getByRole</code>, <code>getByLabelText</code>, <code>getByText</code>, and <code>getByTestId</code> only as a last resort. Test behaviour, not implementation details such as state variables.</p>`,
    ],
  },
  {
    id: 'react-server-components', title: 'React Server Components & Next.js',
    body: [
      `<p><b>React Server Components</b> (RSC) run <b>only on the server</b> (or at build time): they can be <code>async</code>, read databases and files directly, keep secrets, and send <b>no JavaScript</b> to the browser. Components that need state, effects or event handlers are <b>Client Components</b>, marked with <code>'use client'</code> at the top of the file. Frameworks such as <b>Next.js</b> (App Router) implement RSC.</p>
<ul><li>Server Components can render Client Components (and pass them serialisable props or Server Components as <code>children</code>).</li>
<li><code>'use server'</code> marks <b>Server Functions</b> that client code can call, for example as a form action.</li>
<li>Rendering modes: SSR (on each request), SSG (at build time), ISR (rebuilt periodically), streaming with Suspense.</li></ul>`,
      CODE(`
// app/products/page.jsx (Server Component: async, runs on the server)
import { db } from '@/lib/db';
import AddToCart from './AddToCart';

export default async function ProductsPage() {
  const products = await db.product.findMany();            // direct database access
  return (
    <ul>
      {products.map(p => (
        <li key={p.id}>{p.name} <AddToCart productId={p.id} /></li>
      ))}
    </ul>
  );
}

// app/products/AddToCart.jsx (Client Component: interactive)
'use client';
import { useState } from 'react';
import { addToCart } from './actions';

export default function AddToCart({ productId }) {
  const [added, setAdded] = useState(false);
  return <button onClick={async () => { await addToCart(productId); setAdded(true); }}>{added ? 'Added' : 'Add'}</button>;
}

// app/products/actions.js (Server Function)
'use server';
export async function addToCart(productId) {
  await db.cart.add(productId);
}`, 'jsx'),
    ],
  },
]);

addDocs('react', 'React Internals & Best Practices', [
  {
    id: 'react-rendering', title: 'How React Renders',
    body: [
      `<ol><li><b>Trigger</b>: the initial render, or a state update (<code>setState</code>, a context change, a parent re-rendering).</li>
<li><b>Render</b>: React calls your components to get the new JSX (React elements, the "virtual DOM"). This must be pure and can be paused, restarted or thrown away in concurrent rendering.</li>
<li><b>Reconciliation</b>: React diffs the new tree against the previous one. Different element types → the old subtree is destroyed and rebuilt (state lost). Same type → props are updated and children compared. In lists, <b>keys</b> identify items.</li>
<li><b>Commit</b>: React applies the minimal DOM changes, runs ref callbacks and layout effects, the browser paints, then normal effects run.</li></ol>
<p><b>Fiber</b> is React's internal data structure for this work: each component instance is a fiber node, which lets React split rendering into units, prioritise urgent updates and resume later. State is attached to a component's <b>position in the tree</b>, which is why keys and element types decide whether state is kept.</p>`,
      TRY(`
import { useState } from 'react';

function Counter({ label }) {
  const [n, setN] = useState(0);
  return <p>{label}: <button onClick={() => setN(n + 1)}>{n}</button></p>;
}

export default function App() {
  const [swap, setSwap] = useState(false);
  const [person, setPerson] = useState('Ada');
  return (
    <div>
      <p>Click the counters, then try the buttons below.</p>
      {swap ? <Counter label="Same position (state kept)" /> : <Counter label="Same position (state kept) " />}
      {swap ? <div><Counter label="Wrapped in a div (state reset)" /></div> : <Counter label="Not wrapped" />}
      <Counter key={person} label={'Keyed by ' + person + ' (resets on change)'} />
      <button onClick={() => setSwap(!swap)}>Toggle structure</button>{' '}
      <button onClick={() => setPerson(person === 'Ada' ? 'Grace' : 'Ada')}>Change key</button>
    </div>
  );
}`),
    ],
  },
  {
    id: 'react-performance', title: 'React Performance',
    body: [
      `<ul><li><b>Measure first</b> with the React DevTools Profiler and the browser's Performance panel.</li>
<li><b>Keep state close</b> to where it's used, so fewer components re-render.</li>
<li>Avoid creating components inside components (they remount every render).</li>
<li><code>memo</code>, <code>useMemo</code> and <code>useCallback</code> for expensive or frequently re-rendered parts, or let the <b>React Compiler</b> memoise automatically.</li>
<li><b>Virtualise</b> long lists (TanStack Virtual, react-window): only render visible rows.</li>
<li><b>Code-split</b> with <code>lazy</code> and route-based splitting; lazy-load images.</li>
<li><code>useTransition</code>/<code>useDeferredValue</code> for heavy updates; debounce input-driven work.</li>
<li>Split contexts and memoise their values; use selector-based stores for frequently changing state.</li>
<li>Server rendering / Server Components to send less JavaScript.</li></ul>`,
      TRY(`
import { useState } from 'react';

let headerRenders = 0;
function ExpensiveHeader() {
  headerRenders++;
  return <h4>Expensive header (rendered {headerRenders}×)</h4>;
}

// ❌ Before: typing re-renders ExpensiveHeader because the state lives in the parent
// ✅ After: the state lives in a small component of its own
function SearchBox() {
  const [query, setQuery] = useState('');
  return <p><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Type here" /> {query.length} chars</p>;
}

export default function App() {
  return (
    <div>
      <ExpensiveHeader />
      <SearchBox />
      <p>Typing doesn't re-render the header: state was moved down.</p>
    </div>
  );
}`),
    ],
  },
  {
    id: 'react-best-practices', title: 'React Best Practices',
    body: [
      `<ul><li>Keep components <b>small and pure</b>; one component per file for anything reusable.</li>
<li><b>Derive, don't duplicate</b>: compute values from props and state during render instead of syncing them into extra state with effects.</li>
<li>Keep state minimal and normalised; store ids, not copies of objects.</li>
<li>Use <b>stable, unique keys</b> from your data.</li>
<li>Put side effects in event handlers first; use effects only to synchronise with external systems, and always clean them up.</li>
<li>Use custom hooks to share logic; name them <code>useSomething</code>.</li>
<li>Use TypeScript, ESLint (<code>eslint-plugin-react-hooks</code>) and Prettier.</li>
<li>Accessibility: semantic HTML (<code>button</code>, not clickable <code>div</code>s), labels for inputs, alt text, keyboard support, focus management in modals.</li>
<li>Handle loading, empty and error states for every data request.</li>
<li>Choose a framework (Next.js, React Router) or Vite rather than hand-rolling tooling.</li></ul>`,
      TRY(`
import { useState } from 'react';

const products = [
  { id: 1, name: 'Laptop', price: 999, category: 'tech' },
  { id: 2, name: 'Desk', price: 250, category: 'home' },
  { id: 3, name: 'Phone', price: 699, category: 'tech' },
];

export default function App() {
  const [category, setCategory] = useState('all');
  const [maxPrice, setMaxPrice] = useState(1000);

  // ✅ derived during render: no extra state, no effect
  const visible = products.filter(p => (category === 'all' || p.category === category) && p.price <= maxPrice);
  const total = visible.reduce((sum, p) => sum + p.price, 0);

  return (
    <div>
      <label>Category{' '}
        <select value={category} onChange={e => setCategory(e.target.value)}>
          <option value="all">All</option><option value="tech">Tech</option><option value="home">Home</option>
        </select>
      </label>{' '}
      <label>Max £{maxPrice} <input type="range" min="0" max="1000" step="50" value={maxPrice} onChange={e => setMaxPrice(Number(e.target.value))} /></label>
      {visible.length === 0 ? <p>No products match.</p> : (
        <ul>{visible.map(p => <li key={p.id}>{p.name}: £{p.price}</li>)}</ul>
      )}
      <p>Total: £{total}</p>
    </div>
  );
}`),
    ],
  },
  {
    id: 'react-mistakes', title: 'React Common Mistakes',
    body: [
      `<ul><li><b>Mutating state</b> (<code>items.push(x); setItems(items)</code>): React sees the same array and may not re-render.</li>
<li><b>Stale closures</b>: a timer or effect keeps reading old state; use the updater form or correct dependencies.</li>
<li><b>Missing or wrong effect dependencies</b>, or objects/functions in dependencies that change every render → infinite loops.</li>
<li><b>Calling a handler instead of passing it</b>: <code>onClick={save()}</code>.</li>
<li><b><code>{count &amp;&amp; …}</code></b> rendering a stray <code>0</code>.</li>
<li><b>Index keys</b> on dynamic lists, or random keys (<code>Math.random()</code>) that remount everything.</li>
<li><b>Defining a component inside another component</b>: its state resets on every render.</li>
<li><b>Expecting state to update immediately</b> after calling the setter.</li>
<li>Fetching in effects without handling race conditions or cleanup.</li></ul>`,
      TRY(`
import { useEffect, useState } from 'react';

export default function App() {
  const [items, setItems] = useState(['a']);
  const [seconds, setSeconds] = useState(0);
  const [count] = useState(0);

  useEffect(() => {
    // ❌ setSeconds(seconds + 1) here would always use 0 (stale closure with [] dependencies)
    const id = setInterval(() => setSeconds(s => s + 1), 1000);   // ✅ updater form
    return () => clearInterval(id);
  }, []);

  function addWrong() {
    items.push('x');                    // ❌ mutation: same array, no re-render
    setItems(items);
  }
  function addRight() {
    setItems([...items, 'y']);          // ✅ new array
  }

  return (
    <div>
      <p>Timer: {seconds}s</p>
      <p>Items: {items.join(', ')}</p>
      <button onClick={addWrong}>Add (mutating: nothing happens)</button>{' '}
      <button onClick={addRight}>Add (correct)</button>
      <p>Wrong: [{count && 'You have messages'}] · Right: [{count > 0 && 'You have messages'}]</p>
    </div>
  );
}`),
    ],
  },
  {
    id: 'react-versions', title: 'React Versions',
    body: [
      `<table><tr><th>Version</th><th>Main features</th></tr>
<tr><td>0.14 / 15 (2015–16)</td><td>Function components, separate <code>react-dom</code> package</td></tr>
<tr><td>16 (2017)</td><td>Fiber architecture, fragments, portals, error boundaries; 16.3 new Context API; <b>16.8 Hooks</b></td></tr>
<tr><td>17 (2020)</td><td>No new features: gradual upgrades, new JSX transform (no need to import React)</td></tr>
<tr><td>18 (2022)</td><td>Concurrent rendering, <code>createRoot</code>, automatic batching, transitions, Suspense on the server, <code>useId</code>, <code>useSyncExternalStore</code></td></tr>
<tr><td>19 (2024)</td><td>Actions, <code>useActionState</code>, <code>useFormStatus</code>, <code>useOptimistic</code>, <code>use</code>, ref as a prop, document metadata, Server Components and Server Functions stable</td></tr>
<tr><td>19.1–19.2 (2025)</td><td>Owner stacks, <code>&lt;Activity&gt;</code>, <code>useEffectEvent</code>, partial pre-rendering APIs; React Compiler 1.0 released</td></tr></table>`,
      TRY(`
import { version } from 'react';

export default function App() {
  return <p>This preview runs React <b>{version}</b>.</p>;
}`),
    ],
  },
]);

addDocs('react', 'React References', [
  {
    id: 'react-ref-hooks', title: 'Hooks Reference',
    body: [
      `<table><tr><th>Hook</th><th>Signature</th><th>Returns</th></tr>
<tr><td><code>useState</code></td><td><code>useState(initial | () =&gt; initial)</code></td><td><code>[state, setState]</code></td></tr>
<tr><td><code>useReducer</code></td><td><code>useReducer(reducer, initialArg, init?)</code></td><td><code>[state, dispatch]</code></td></tr>
<tr><td><code>useEffect</code></td><td><code>useEffect(setup, deps?)</code></td><td>nothing; setup may return a cleanup</td></tr>
<tr><td><code>useLayoutEffect</code></td><td>Same as useEffect, runs before paint</td><td>nothing</td></tr>
<tr><td><code>useRef</code></td><td><code>useRef(initial)</code></td><td><code>{ current }</code></td></tr>
<tr><td><code>useContext</code></td><td><code>useContext(Context)</code></td><td>the context value</td></tr>
<tr><td><code>useMemo</code></td><td><code>useMemo(() =&gt; value, deps)</code></td><td>the cached value</td></tr>
<tr><td><code>useCallback</code></td><td><code>useCallback(fn, deps)</code></td><td>the cached function</td></tr>
<tr><td><code>useTransition</code></td><td><code>useTransition()</code></td><td><code>[isPending, startTransition]</code></td></tr>
<tr><td><code>useDeferredValue</code></td><td><code>useDeferredValue(value, initial?)</code></td><td>the deferred value</td></tr>
<tr><td><code>useId</code></td><td><code>useId()</code></td><td>a unique string id</td></tr>
<tr><td><code>useImperativeHandle</code></td><td><code>useImperativeHandle(ref, () =&gt; handle, deps?)</code></td><td>nothing</td></tr>
<tr><td><code>useSyncExternalStore</code></td><td><code>(subscribe, getSnapshot, getServerSnapshot?)</code></td><td>the store snapshot</td></tr>
<tr><td><code>useActionState</code></td><td><code>useActionState(action, initialState)</code></td><td><code>[state, formAction, isPending]</code></td></tr>
<tr><td><code>useFormStatus</code> (react-dom)</td><td><code>useFormStatus()</code></td><td><code>{ pending, data, method, action }</code></td></tr>
<tr><td><code>useOptimistic</code></td><td><code>useOptimistic(state, updateFn?)</code></td><td><code>[optimisticState, addOptimistic]</code></td></tr>
<tr><td><code>use</code></td><td><code>use(promise | context)</code></td><td>the resolved value / context value</td></tr>
<tr><td><code>useEffectEvent</code></td><td><code>useEffectEvent(fn)</code></td><td>a non-reactive event function for effects</td></tr></table>`,
      TRY(`
import * as React from 'react';

export default function App() {
  const hooks = Object.keys(React).filter(k => k.startsWith('use')).sort();
  return <p>{hooks.length} hooks exported by React: {hooks.join(', ')}</p>;
}`),
    ],
  },
  {
    id: 'react-ref-apis', title: 'Components & APIs Reference',
    body: [
      `<table><tr><th>API</th><th>Package</th><th>Does</th></tr>
<tr><td><code>&lt;Fragment&gt;</code> / <code>&lt;&gt;</code></td><td>react</td><td>Groups children without a DOM element (use <code>Fragment</code> to give it a <code>key</code>)</td></tr>
<tr><td><code>&lt;Suspense&gt;</code></td><td>react</td><td>Fallback while children load</td></tr>
<tr><td><code>&lt;StrictMode&gt;</code>, <code>&lt;Profiler&gt;</code></td><td>react</td><td>Development checks, render timing</td></tr>
<tr><td><code>&lt;Activity&gt;</code></td><td>react</td><td>Hide part of the UI while keeping its state</td></tr>
<tr><td><code>createContext</code>, <code>memo</code>, <code>lazy</code>, <code>forwardRef</code>, <code>startTransition</code>, <code>cache</code></td><td>react</td><td>Context, memoised components, code splitting, refs (legacy), transitions, server caching</td></tr>
<tr><td><code>createElement</code>, <code>cloneElement</code>, <code>isValidElement</code>, <code>Children</code></td><td>react</td><td>Lower-level element APIs (rarely needed)</td></tr>
<tr><td><code>createRoot(el).render(&lt;App /&gt;)</code>, <code>hydrateRoot</code></td><td>react-dom/client</td><td>Mount a client app / hydrate server HTML</td></tr>
<tr><td><code>createPortal</code>, <code>flushSync</code>, <code>preload</code>, <code>preinit</code></td><td>react-dom</td><td>Portals, synchronous updates, resource hints</td></tr>
<tr><td><code>renderToString</code>, <code>renderToPipeableStream</code>, <code>renderToReadableStream</code>, <code>prerender</code></td><td>react-dom/server, react-dom/static</td><td>Server rendering and static generation</td></tr></table>
<h2>Common DOM props and events</h2>
<p><code>className</code>, <code>style</code>, <code>htmlFor</code>, <code>tabIndex</code>, <code>aria-*</code>, <code>data-*</code>, <code>value</code>/<code>defaultValue</code>, <code>checked</code>/<code>defaultChecked</code>, <code>dangerouslySetInnerHTML</code>, <code>ref</code>, <code>key</code>. Events: <code>onClick</code>, <code>onChange</code>, <code>onInput</code>, <code>onSubmit</code>, <code>onFocus</code>/<code>onBlur</code>, <code>onKeyDown</code>/<code>onKeyUp</code>, <code>onMouseEnter</code>/<code>onMouseLeave</code>, <code>onPointerDown</code>, <code>onScroll</code>, <code>onDragStart</code>/<code>onDrop</code>; add <code>Capture</code> (<code>onClickCapture</code>) for the capture phase.</p>`,
      TRY(`
import { Children, Fragment, cloneElement, isValidElement } from 'react';

function List({ children }) {
  return (
    <ol>
      {Children.map(children, (child, i) =>
        isValidElement(child) ? cloneElement(child, { style: { fontWeight: i === 0 ? 700 : 400 } }) : child
      )}
    </ol>
  );
}

const glossary = [{ term: 'JSX', def: 'HTML-like syntax' }, { term: 'Hook', def: 'A use* function' }];

export default function App() {
  return (
    <div>
      <List><li>First (bold via cloneElement)</li><li>Second</li><li>Third</li></List>
      <dl>
        {glossary.map(g => (
          <Fragment key={g.term}><dt><b>{g.term}</b></dt><dd>{g.def}</dd></Fragment>
        ))}
      </dl>
      <div dangerouslySetInnerHTML={{ __html: '<i>Raw HTML: only with trusted content!</i>' }} />
    </div>
  );
}`),
    ],
  },
]);
