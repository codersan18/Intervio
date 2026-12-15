// React documentation, part 1: tutorial and hooks.
// Runnable examples define a component called App; the preview renders it live (React 19).
addDocs('react', 'React Tutorial', [
  {
    id: 'react-home', title: 'React Home',
    body: [
      `<p><b>React</b> is a JavaScript library for building user interfaces out of <b>components</b>: small, reusable functions that return what should appear on screen. It's the most widely used UI library, created at Meta, and powers web apps (with frameworks such as Next.js or Vite) and mobile apps (React Native).</p>
<p>This documentation covers React from A to Z: JSX, components, props, state, every hook, forms and React 19 Actions, patterns, performance, the ecosystem and interview topics. Every example below is editable: change the code and press <b>Run</b> (or Ctrl+Enter) to see the result.</p>`,
      TRY(`
import { useState } from 'react';

export default function App() {
  const [count, setCount] = useState(0);
  return (
    <div>
      <h2>Hello, React!</h2>
      <p>You clicked {count} times.</p>
      <button onClick={() => setCount(count + 1)}>Click me</button>
    </div>
  );
}`),
      `<div class="note">The examples run in a sandboxed frame that downloads React the first time, so an internet connection is needed.</div>`,
    ],
  },
  {
    id: 'react-intro', title: 'React Introduction',
    body: [
      `<p>Instead of changing the page step by step ("find this element, change its text"), you <b>describe what the UI should look like for the current data</b>, and React updates the page for you when the data changes. This is called <b>declarative</b> UI.</p>
<ul><li><b>Components</b>: the UI is a tree of reusable functions (<code>&lt;App&gt;</code> → <code>&lt;Header&gt;</code>, <code>&lt;ProductList&gt;</code> → <code>&lt;ProductCard&gt;</code>).</li>
<li><b>Props</b> pass data down from parent to child; <b>state</b> is data a component remembers and changes.</li>
<li><b>One-way data flow</b>: data flows down, events flow up through callback props.</li>
<li><b>Virtual DOM and reconciliation</b>: when state changes, React re-runs your components, compares the new result with the previous one and applies only the differences to the real DOM.</li></ul>`,
      TRY(`
function Greeting({ name }) {
  return <p>Welcome back, <b>{name}</b>!</p>;
}

export default function App() {
  const users = ['Ada', 'Linus', 'Grace'];
  return (
    <div>
      <h3>Declarative UI</h3>
      {users.map(user => <Greeting key={user} name={user} />)}
    </div>
  );
}`),
    ],
  },
  {
    id: 'react-get-started', title: 'React Get Started',
    body: [
      `<p>To build a real app, start from a framework or build tool. The React team recommends a framework such as <b>Next.js</b> or <b>React Router</b> for full apps; <b>Vite</b> is the standard choice for a plain client-side app.</p>`,
      CODE(`
npm create vite@latest my-app -- --template react      # or react-ts for TypeScript
cd my-app
npm install
npm run dev                                             # starts a dev server with hot reload

npx create-next-app@latest my-next-app                 # Next.js (server rendering, routing, API routes)`, 'shell'),
      `<p>The entry file mounts the root component into an HTML element:</p>`,
      CODE(`
// src/main.jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);`, 'jsx'),
      `<p>Install the <b>React Developer Tools</b> browser extension to inspect components, props, state and renders.</p>`,
    ],
  },
  {
    id: 'react-jsx', title: 'React JSX',
    body: [
      `<p><b>JSX</b> is HTML-like syntax inside JavaScript. A compiler turns <code>&lt;h1 className="title"&gt;Hi&lt;/h1&gt;</code> into <code>React.createElement('h1', { className: 'title' }, 'Hi')</code>. Rules:</p>
<ul><li>Return <b>one root element</b>; wrap siblings in a <b>Fragment</b> <code>&lt;&gt;…&lt;/&gt;</code>.</li>
<li><b>Close every tag</b>: <code>&lt;img /&gt;</code>, <code>&lt;br /&gt;</code>, <code>&lt;input /&gt;</code>.</li>
<li>Attributes are <b>camelCase</b>: <code>className</code>, <code>htmlFor</code>, <code>onClick</code>, <code>tabIndex</code>; <code>style</code> takes an object.</li>
<li><b>Curly braces</b> embed any JavaScript expression: <code>{user.name}</code>, <code>{2 + 2}</code>, <code>{format(date)}</code>, but not statements (<code>if</code>, <code>for</code>).</li>
<li><code>true</code>, <code>false</code>, <code>null</code> and <code>undefined</code> render nothing; <code>0</code> renders "0".</li>
<li>Text is escaped automatically, which protects against XSS.</li></ul>`,
      TRY(`
const user = { name: 'Ada Lovelace', avatar: 'AL', online: true };

export default function App() {
  const today = new Date(2026, 11, 15).toDateString();
  return (
    <>
      <h3 className="title" style={{ color: '#a99dff', marginBottom: 4 }}>
        {user.name.toUpperCase()}
      </h3>
      <label htmlFor="note">Note for {today}:</label>{' '}
      <input id="note" placeholder="Type here" />
      <p>{user.online ? '🟢 Online' : '⚪ Offline'} · {2 * 21} messages</p>
      <p>{'<b>escaped</b>'} {null} {false} {undefined}</p>
    </>
  );
}`),
    ],
  },
  {
    id: 'react-components', title: 'React Components',
    body: [
      `<p>A component is a JavaScript function that returns JSX. Its name <b>must start with a capital letter</b> (<code>&lt;Card /&gt;</code> is a component, <code>&lt;card /&gt;</code> is an HTML tag). Components can be nested and reused; keep each one focused on one job.</p>
<p>Components should be <b>pure</b> while rendering: the same props and state always produce the same JSX, without changing outside variables. Side effects belong in event handlers or effects.</p>`,
      TRY(`
function Avatar({ initials }) {
  return <span style={{ background: '#7c6cff', borderRadius: '50%', padding: '6px 9px' }}>{initials}</span>;
}

function ProfileCard({ name, role }) {
  const initials = name.split(' ').map(part => part[0]).join('');
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 8 }}>
      <Avatar initials={initials} />
      <div><b>{name}</b><br /><small>{role}</small></div>
    </div>
  );
}

export default function App() {
  return (
    <section>
      <ProfileCard name="Ada Lovelace" role="Engineer" />
      <ProfileCard name="Grace Hopper" role="Admiral" />
    </section>
  );
}`),
      `<p>Each component usually lives in its own file and is exported: <code>export default function ProfileCard() {…}</code>, then <code>import ProfileCard from './ProfileCard'</code>. Older code uses <b>class components</b> (<code>class App extends React.Component</code> with <code>render()</code>); new code uses function components and hooks.</p>`,
    ],
  },
  {
    id: 'react-props', title: 'React Props',
    body: [
      `<p><b>Props</b> are the inputs of a component, passed like HTML attributes. They can be any value: strings, numbers, objects, arrays, functions, even JSX. Props are <b>read-only</b>: a component must never change its own props.</p>`,
      TRY(`
function Button({ label, variant = 'primary', disabled = false, onClick }) {   // defaults
  const styles = { primary: '#7c6cff', danger: '#e5484d' };
  return (
    <button style={{ background: styles[variant] }} disabled={disabled} onClick={onClick}>
      {label}
    </button>
  );
}

function Product({ product: { name, price, tags } }) {   // destructure nested props
  return <li>{name}: £{price.toFixed(2)} [{tags.join(', ')}]</li>;
}

export default function App() {
  const product = { name: 'Keyboard', price: 49.5, tags: ['usb', 'mechanical'] };
  const shared = { variant: 'danger', label: 'Delete' };
  return (
    <div>
      <ul><Product product={product} /></ul>
      <Button label="Save" onClick={() => alert('Saved')} />{' '}
      <Button {...shared} />{' '}
      <Button label="Disabled" disabled />
    </div>
  );
}`),
      `<p>A prop written without a value (<code>disabled</code>) means <code>true</code>. <code>{...obj}</code> spreads an object as props.</p>`,
    ],
  },
  {
    id: 'react-children', title: 'React Children & Composition',
    body: [
      `<p>Whatever you put between a component's tags arrives as the special <code>children</code> prop. This lets you build wrapper components (cards, layouts, modals) that don't need to know what's inside them: React favours <b>composition over inheritance</b>.</p>`,
      TRY(`
function Card({ title, footer, children }) {
  return (
    <div style={{ border: '1px solid #3a4259', borderRadius: 10, padding: 12, marginBottom: 10 }}>
      <h4 style={{ margin: '0 0 6px' }}>{title}</h4>
      {children}
      {footer && <div style={{ marginTop: 8, opacity: 0.7 }}>{footer}</div>}
    </div>
  );
}

function Layout({ sidebar, children }) {        // "slots": JSX passed through props
  return <div style={{ display: 'flex', gap: 12 }}><aside>{sidebar}</aside><main>{children}</main></div>;
}

export default function App() {
  return (
    <Layout sidebar={<b>Menu</b>}>
      <Card title="Welcome" footer={<small>Updated today</small>}>
        <p>Any content can go inside a card.</p>
      </Card>
      <Card title="Stats"><ul><li>3 projects</li><li>12 tasks</li></ul></Card>
    </Layout>
  );
}`),
    ],
  },
  {
    id: 'react-events', title: 'React Events',
    body: [
      `<p>Event handlers are props such as <code>onClick</code>, <code>onChange</code>, <code>onSubmit</code>, <code>onKeyDown</code>, <code>onMouseEnter</code>. Pass a <b>function</b>, don't call it: <code>onClick={handleClick}</code> or <code>onClick={() =&gt; remove(id)}</code>, not <code>onClick={handleClick()}</code>.</p>
<p>Handlers receive a <b>synthetic event</b> that works the same in every browser, with <code>e.target</code>, <code>e.preventDefault()</code> and <code>e.stopPropagation()</code>. Events bubble up through parent components.</p>`,
      TRY(`
import { useState } from 'react';

export default function App() {
  const [log, setLog] = useState([]);
  const add = (msg) => setLog(prev => [msg, ...prev].slice(0, 5));

  function handleKey(e) {
    if (e.key === 'Enter') add('Enter pressed with: ' + e.target.value);
  }

  return (
    <div onClick={() => add('div heard a click (bubbling)')}>
      <button onClick={() => add('button clicked')}>Click</button>{' '}
      <button onClick={(e) => { e.stopPropagation(); add('stopped: no bubbling'); }}>Stop propagation</button>{' '}
      <a href="https://react.dev" onClick={(e) => { e.preventDefault(); add('link blocked'); }}>Link</a>
      <p><input placeholder="Type and press Enter" onKeyDown={handleKey} onClick={(e) => e.stopPropagation()} /></p>
      <ul>{log.map((line, i) => <li key={i}>{line}</li>)}</ul>
    </div>
  );
}`),
    ],
  },
  {
    id: 'react-conditional', title: 'React Conditional Rendering',
    body: [
      `<p>Use ordinary JavaScript to decide what to render:</p>
<ul><li><code>if</code> with an early <code>return</code> for whole different outputs.</li>
<li>The ternary <code>cond ? &lt;A /&gt; : &lt;B /&gt;</code> inside JSX.</li>
<li><code>cond &amp;&amp; &lt;A /&gt;</code> to show something or nothing. Careful: <code>{count &amp;&amp; …}</code> renders <b>0</b> when count is 0; use <code>count &gt; 0 &amp;&amp;</code>.</li>
<li>Return <code>null</code> to render nothing.</li></ul>`,
      TRY(`
import { useState } from 'react';

function Status({ status }) {
  if (status === 'loading') return <p>Loading…</p>;
  if (status === 'error') return <p style={{ color: '#ff8080' }}>Something went wrong.</p>;
  return <p>✅ Loaded</p>;
}

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [messages, setMessages] = useState(0);
  return (
    <div>
      <h4>{loggedIn ? 'Welcome back!' : 'Please sign in'}</h4>
      <button onClick={() => setLoggedIn(!loggedIn)}>{loggedIn ? 'Sign out' : 'Sign in'}</button>{' '}
      <button onClick={() => setMessages(messages + 1)}>New message</button>
      {messages > 0 && <p>You have {messages} unread messages.</p>}
      {['loading', 'error', 'done'].map(s => <Status key={s} status={s} />)}
    </div>
  );
}`),
    ],
  },
  {
    id: 'react-lists', title: 'React Lists & Keys',
    body: [
      `<p>Render lists with <code>array.map()</code>, and filter or sort first with ordinary array methods. Every item needs a <b>key</b>: a string or number that is <b>unique among siblings and stable</b> between renders (usually an id from your data). Keys let React match items between renders, so it keeps the right state and DOM nodes when items are added, removed or reordered.</p>
<div class="note warn">Avoid array indexes as keys when the list can be reordered, filtered or have items inserted: the state of one item can end up attached to another.</div>`,
      TRY(`
import { useState } from 'react';

const initial = [
  { id: 'a1', title: 'Learn JSX', done: true },
  { id: 'b2', title: 'Learn hooks', done: false },
  { id: 'c3', title: 'Build a project', done: false },
];

export default function App() {
  const [todos, setTodos] = useState(initial);
  const [showDone, setShowDone] = useState(true);
  const visible = showDone ? todos : todos.filter(t => !t.done);

  const toggle = (id) => setTodos(todos.map(t => t.id === id ? { ...t, done: !t.done } : t));
  const reverse = () => setTodos([...todos].reverse());

  return (
    <div>
      <button onClick={reverse}>Reverse</button>{' '}
      <label><input type="checkbox" checked={showDone} onChange={e => setShowDone(e.target.checked)} /> Show done</label>
      <ul>
        {visible.map(todo => (
          <li key={todo.id}>
            <label>
              <input type="checkbox" checked={todo.done} onChange={() => toggle(todo.id)} />{' '}
              <span style={{ textDecoration: todo.done ? 'line-through' : 'none' }}>{todo.title}</span>
            </label>
          </li>
        ))}
      </ul>
      <p>{todos.filter(t => t.done).length} of {todos.length} done</p>
    </div>
  );
}`),
    ],
  },
  {
    id: 'react-forms', title: 'React Forms',
    body: [
      `<p>In a <b>controlled</b> input, React state is the single source of truth: <code>value={state}</code> plus <code>onChange</code> to update it. This makes validation, formatting and conditional fields easy. Checkboxes use <code>checked</code>; selects and textareas use <code>value</code> too.</p>`,
      TRY(`
import { useState } from 'react';

export default function App() {
  const [form, setForm] = useState({ name: '', email: '', role: 'dev', bio: '', terms: false });
  const [submitted, setSubmitted] = useState(null);

  function update(e) {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  }

  const emailError = form.email && !form.email.includes('@') ? 'Enter a valid email' : '';
  const canSubmit = form.name.trim() && form.email && !emailError && form.terms;

  function handleSubmit(e) {
    e.preventDefault();                 // stop the browser from reloading the page
    setSubmitted(form);
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 8, maxWidth: 320 }}>
      <input name="name" placeholder="Name" value={form.name} onChange={update} />
      <input name="email" placeholder="Email" value={form.email} onChange={update} />
      {emailError && <small style={{ color: '#ff8080' }}>{emailError}</small>}
      <select name="role" value={form.role} onChange={update}>
        <option value="dev">Developer</option>
        <option value="design">Designer</option>
      </select>
      <textarea name="bio" placeholder="Bio" value={form.bio} onChange={update} />
      <label><input type="checkbox" name="terms" checked={form.terms} onChange={update} /> I accept the terms</label>
      <button disabled={!canSubmit}>Submit</button>
      {submitted && <code>{JSON.stringify(submitted)}</code>}
    </form>
  );
}`),
      `<p>Big forms often use a library such as <b>React Hook Form</b> (with <b>Zod</b> for validation), or React 19 <a data-page="react-actions">form Actions</a>.</p>`,
    ],
  },
  {
    id: 'react-styling', title: 'React Styling',
    body: [
      `<table><tr><th>Approach</th><th>How</th></tr>
<tr><td>Plain CSS</td><td><code>import './App.css'</code> and <code>className="card"</code></td></tr>
<tr><td>CSS Modules</td><td><code>import styles from './Card.module.css'</code> → <code>className={styles.card}</code>, class names are scoped to the file</td></tr>
<tr><td>Inline styles</td><td><code>style={{ fontSize: 14, marginTop: '1rem' }}</code>: an object, camelCase properties, numbers mean px</td></tr>
<tr><td>Tailwind CSS</td><td>Utility classes: <code>className="p-4 rounded-lg bg-slate-800"</code></td></tr>
<tr><td>CSS-in-JS</td><td>styled-components, Emotion: styles written in JavaScript</td></tr></table>`,
      TRY(`
import { useState } from 'react';

const base = { padding: '6px 14px', borderRadius: 8, border: '1px solid #3a4259', cursor: 'pointer' };

export default function App() {
  const [active, setActive] = useState('Home');
  const tabs = ['Home', 'Profile', 'Settings'];
  return (
    <nav style={{ display: 'flex', gap: 8 }}>
      {tabs.map(tab => (
        <button
          key={tab}
          className={tab === active ? 'tab active' : 'tab'}
          style={{ ...base, background: tab === active ? '#7c6cff' : 'transparent', fontWeight: tab === active ? 700 : 400 }}
          onClick={() => setActive(tab)}
        >
          {tab}
        </button>
      ))}
    </nav>
  );
}`),
      `<p>To combine class names conditionally, people use a tiny helper such as <code>clsx</code>: <code>className={clsx('tab', isActive &amp;&amp; 'active')}</code>.</p>`,
    ],
  },
]);

addDocs('react', 'React Hooks', [
  {
    id: 'react-hooks-intro', title: 'React Hooks Introduction',
    body: [
      `<p><b>Hooks</b> are functions starting with <code>use</code> that let function components use React features: state, effects, context, refs and more. The two <b>rules of hooks</b>:</p>
<ol><li><b>Only call hooks at the top level</b> of a component or custom hook: never inside conditions, loops, nested functions or after an early return. React identifies each hook by its call order, which must be the same on every render.</li>
<li><b>Only call hooks from React functions</b>: components and custom hooks, not regular functions or classes.</li></ol>
<p>The linter plugin <code>eslint-plugin-react-hooks</code> enforces these rules and checks effect dependencies.</p>
<table><tr><th>Hook</th><th>Use it for</th></tr>
<tr><td><code>useState</code>, <code>useReducer</code></td><td>Component state</td></tr>
<tr><td><code>useEffect</code>, <code>useLayoutEffect</code></td><td>Syncing with things outside React</td></tr>
<tr><td><code>useRef</code></td><td>DOM nodes and mutable values that don't trigger renders</td></tr>
<tr><td><code>useContext</code>, <code>use</code></td><td>Reading context (and promises)</td></tr>
<tr><td><code>useMemo</code>, <code>useCallback</code></td><td>Caching values and functions</td></tr>
<tr><td><code>useTransition</code>, <code>useDeferredValue</code></td><td>Keeping the UI responsive</td></tr>
<tr><td><code>useActionState</code>, <code>useFormStatus</code>, <code>useOptimistic</code></td><td>Forms and Actions (React 19)</td></tr>
<tr><td><code>useId</code>, <code>useSyncExternalStore</code>, <code>useImperativeHandle</code></td><td>Special cases</td></tr></table>`,
      CODE(`
function Profile({ user }) {
  if (!user) return null;                 // early return...
  const [open, setOpen] = useState(false); // ❌ ...so this hook is sometimes skipped
}

function Profile({ user }) {
  const [open, setOpen] = useState(false); // ✅ hooks first, conditions after
  if (!user) return null;
}`, 'jsx'),
    ],
  },
  {
    id: 'react-usestate', title: 'React useState',
    body: [
      `<p><code>const [value, setValue] = useState(initial)</code> gives a component memory. Calling the setter <b>schedules a re-render</b> with the new value. Key points:</p>
<ul><li>State updates are applied on the <b>next render</b>: inside the same handler, <code>count</code> still has the old value.</li>
<li>Use the <b>updater function</b> <code>setCount(c =&gt; c + 1)</code> when the new state depends on the previous one.</li>
<li><b>Never mutate</b> objects or arrays in state: create new ones (<code>{...obj, x}</code>, <code>[...arr, item]</code>, <code>map</code>, <code>filter</code>). React compares with <code>Object.is</code>, so a mutated object looks unchanged.</li>
<li>Pass a function for expensive initial values: <code>useState(() =&gt; loadFromStorage())</code> runs only once.</li>
<li>React <b>batches</b> several updates in one event into a single render.</li></ul>`,
      TRY(`
import { useState } from 'react';

export default function App() {
  const [count, setCount] = useState(0);
  const [user, setUser] = useState({ name: 'Ada', tags: ['math'] });

  function addThreeWrong() {
    setCount(count + 1); setCount(count + 1); setCount(count + 1);   // all use the same old count
  }
  function addThree() {
    setCount(c => c + 1); setCount(c => c + 1); setCount(c => c + 1); // each gets the latest value
  }
  function addTag() {
    setUser(prev => ({ ...prev, tags: [...prev.tags, 'tag' + prev.tags.length] }));  // new objects
  }

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={addThreeWrong}>+3 (wrong: adds 1)</button>{' '}
      <button onClick={addThree}>+3 (updater)</button>{' '}
      <button onClick={() => setCount(0)}>Reset</button>
      <p>{user.name}: {user.tags.join(', ')}</p>
      <button onClick={addTag}>Add tag</button>{' '}
      <button onClick={() => setUser({ ...user, name: user.name === 'Ada' ? 'Grace' : 'Ada' })}>Rename</button>
    </div>
  );
}`),
    ],
  },
  {
    id: 'react-useeffect', title: 'React useEffect',
    body: [
      `<p><code>useEffect(setup, dependencies)</code> <b>synchronises a component with something outside React</b>: a timer, a subscription, a WebSocket, the document title, a non-React widget, or fetching data. It runs <b>after</b> the render is shown on screen.</p>
<table><tr><th>Dependencies</th><th>The effect runs</th></tr>
<tr><td><code>[a, b]</code></td><td>After the first render and whenever <code>a</code> or <code>b</code> changes</td></tr>
<tr><td><code>[]</code></td><td>Once, after the first render (on mount)</td></tr>
<tr><td>omitted</td><td>After every render</td></tr></table>
<p>Return a <b>cleanup function</b> to undo the effect (clear the timer, unsubscribe). React runs it before the effect runs again and when the component unmounts. In development, Strict Mode runs setup → cleanup → setup once on mount to reveal missing cleanups.</p>`,
      TRY(`
import { useState, useEffect } from 'react';

function Clock() {
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    console.log('clock started');
    return () => { clearInterval(id); console.log('clock stopped'); };   // cleanup
  }, []);
  return <p>⏰ {time.toLocaleTimeString()}</p>;
}

export default function App() {
  const [show, setShow] = useState(true);
  const [name, setName] = useState('React');

  useEffect(() => {
    document.title = 'Hello ' + name;            // re-runs only when name changes
  }, [name]);

  return (
    <div>
      <button onClick={() => setShow(!show)}>{show ? 'Unmount' : 'Mount'} clock</button>
      {show && <Clock />}
      <input value={name} onChange={e => setName(e.target.value)} />
    </div>
  );
}`),
      `<div class="note warn"><b>You might not need an effect.</b> Don't use effects to compute values from props or state (calculate them during render), or to respond to a user event (do it in the event handler). Effects are for synchronising with external systems.</div>`,
    ],
  },
  {
    id: 'react-useref', title: 'React useRef',
    body: [
      `<p><code>useRef(initial)</code> returns an object <code>{ current }</code> that persists between renders. Changing <code>ref.current</code> <b>does not</b> cause a re-render. Two uses:</p>
<ul><li><b>Accessing DOM nodes</b>: <code>&lt;input ref={inputRef} /&gt;</code>, then <code>inputRef.current.focus()</code>.</li>
<li><b>Storing mutable values</b> that don't affect what's shown: timer ids, previous values, "is mounted" flags.</li></ul>
<p>Don't read or write <code>ref.current</code> during rendering (except to initialise it): use it in effects and event handlers.</p>`,
      TRY(`
import { useRef, useState } from 'react';

export default function App() {
  const inputRef = useRef(null);
  const intervalRef = useRef(null);
  const clicksRef = useRef(0);                   // changes don't re-render
  const [seconds, setSeconds] = useState(0);

  function start() {
    if (intervalRef.current) return;
    intervalRef.current = setInterval(() => setSeconds(s => s + 1), 1000);
  }
  function stop() {
    clearInterval(intervalRef.current);
    intervalRef.current = null;
  }

  return (
    <div>
      <input ref={inputRef} placeholder="Click the button to focus me" />{' '}
      <button onClick={() => inputRef.current.focus()}>Focus input</button>
      <p>Stopwatch: {seconds}s</p>
      <button onClick={start}>Start</button>{' '}
      <button onClick={stop}>Stop</button>{' '}
      <button onClick={() => { clicksRef.current++; console.log('silent clicks:', clicksRef.current); }}>
        Count silently
      </button>
    </div>
  );
}`),
    ],
  },
  {
    id: 'react-usecontext', title: 'React useContext',
    body: [
      `<p><b>Context</b> passes data deep into the tree without threading props through every level ("prop drilling"). Typical uses: theme, current user, language, a store. Steps: <code>createContext(default)</code>, wrap a subtree in a provider (<code>&lt;ThemeContext value={…}&gt;</code> in React 19, <code>&lt;ThemeContext.Provider&gt;</code> before), and read it with <code>useContext(ThemeContext)</code>.</p>
<p>Every component that reads a context re-renders when its value changes, so keep values stable (memoise objects) and split unrelated contexts.</p>`,
      TRY(`
import { createContext, useContext, useState } from 'react';

const ThemeContext = createContext('light');
const UserContext = createContext(null);

function Toolbar() {                       // doesn't need to pass anything down
  return <div><ThemedButton /> <Greeting /></div>;
}

function ThemedButton() {
  const { theme, toggle } = useContext(ThemeContext);
  const dark = theme === 'dark';
  return (
    <button onClick={toggle} style={{ background: dark ? '#111' : '#eee', color: dark ? '#eee' : '#111' }}>
      Theme: {theme}
    </button>
  );
}

function Greeting() {
  const user = useContext(UserContext);
  return <span>{user ? 'Hi ' + user.name : 'Not signed in'}</span>;
}

export default function App() {
  const [theme, setTheme] = useState('dark');
  const toggle = () => setTheme(t => (t === 'dark' ? 'light' : 'dark'));
  return (
    <ThemeContext value={{ theme, toggle }}>
      <UserContext value={{ name: 'Ada' }}>
        <Toolbar />
      </UserContext>
    </ThemeContext>
  );
}`),
    ],
  },
  {
    id: 'react-usereducer', title: 'React useReducer',
    body: [
      `<p><code>const [state, dispatch] = useReducer(reducer, initialState)</code> moves state logic into a pure <b>reducer</b> function <code>(state, action) =&gt; newState</code>. Components describe <i>what happened</i> (<code>dispatch({ type: 'added', text })</code>) and the reducer decides how state changes. Prefer it over <code>useState</code> when state has several related fields or many ways to change. It's the same pattern Redux uses.</p>`,
      TRY(`
import { useReducer, useState } from 'react';

function cartReducer(state, action) {
  switch (action.type) {
    case 'add': {
      const existing = state.items.find(i => i.id === action.item.id);
      const items = existing
        ? state.items.map(i => i.id === action.item.id ? { ...i, qty: i.qty + 1 } : i)
        : [...state.items, { ...action.item, qty: 1 }];
      return { ...state, items };
    }
    case 'remove':
      return { ...state, items: state.items.filter(i => i.id !== action.id) };
    case 'coupon':
      return { ...state, discount: action.code === 'SAVE10' ? 0.1 : 0 };
    default:
      throw new Error('Unknown action: ' + action.type);
  }
}

const products = [{ id: 1, name: 'Book', price: 12 }, { id: 2, name: 'Pen', price: 2 }];

export default function App() {
  const [cart, dispatch] = useReducer(cartReducer, { items: [], discount: 0 });
  const [code, setCode] = useState('');
  const subtotal = cart.items.reduce((sum, i) => sum + i.price * i.qty, 0);
  return (
    <div>
      {products.map(p => <button key={p.id} onClick={() => dispatch({ type: 'add', item: p })}>Add {p.name}</button>)}
      <ul>
        {cart.items.map(i => (
          <li key={i.id}>{i.name} × {i.qty} <button onClick={() => dispatch({ type: 'remove', id: i.id })}>✕</button></li>
        ))}
      </ul>
      <input placeholder="Try SAVE10" value={code} onChange={e => setCode(e.target.value)} />{' '}
      <button onClick={() => dispatch({ type: 'coupon', code })}>Apply</button>
      <p>Total: £{(subtotal * (1 - cart.discount)).toFixed(2)}</p>
    </div>
  );
}`),
    ],
  },
  {
    id: 'react-usememo', title: 'React useMemo',
    body: [
      `<p><code>useMemo(() =&gt; compute(a, b), [a, b])</code> <b>caches a calculated value</b> and only recalculates it when a dependency changes. Use it for expensive calculations, or to keep an object/array reference stable when it's passed to a memoised child or used as an effect dependency. Don't wrap everything: memoisation has a cost too. (The React Compiler can add memoisation automatically.)</p>`,
      TRY(`
import { useMemo, useState } from 'react';

const numbers = Array.from({ length: 20000 }, (_, i) => (i * 7919) % 10007);

function slowFilter(list, min) {
  console.log('filtering...');               // watch how often this runs
  return list.filter(n => n >= min).sort((a, b) => a - b);
}

export default function App() {
  const [min, setMin] = useState(9990);
  const [dark, setDark] = useState(false);
  const result = useMemo(() => slowFilter(numbers, min), [min]);   // not recomputed on theme change
  return (
    <div style={{ background: dark ? '#000' : 'transparent', padding: 8 }}>
      <label>Minimum: <input type="number" value={min} onChange={e => setMin(Number(e.target.value))} /></label>{' '}
      <button onClick={() => setDark(!dark)}>Toggle theme</button>
      <p>{result.length} numbers: {result.slice(0, 10).join(', ')}</p>
    </div>
  );
}`),
    ],
  },
  {
    id: 'react-usecallback', title: 'React useCallback',
    body: [
      `<p><code>useCallback(fn, deps)</code> returns the <b>same function object</b> between renders until a dependency changes. A new function is created on every render otherwise, which breaks <code>React.memo</code> on children that receive it and re-triggers effects that depend on it. <code>useCallback(fn, deps)</code> is equivalent to <code>useMemo(() =&gt; fn, deps)</code>.</p>`,
      TRY(`
import { memo, useCallback, useState } from 'react';

const Row = memo(function Row({ item, onRemove }) {
  console.log('render row', item);
  return <li>{item} <button onClick={() => onRemove(item)}>✕</button></li>;
});

export default function App() {
  const [items, setItems] = useState(['apple', 'banana', 'cherry']);
  const [count, setCount] = useState(0);

  const remove = useCallback((item) => {
    setItems(prev => prev.filter(i => i !== item));    // updater: no dependency on items
  }, []);

  return (
    <div>
      <button onClick={() => setCount(count + 1)}>Unrelated state: {count}</button>
      <p>Clicking it doesn't re-render the rows (see the console).</p>
      <ul>{items.map(i => <Row key={i} item={i} onRemove={remove} />)}</ul>
    </div>
  );
}`),
    ],
  },
  {
    id: 'react-custom-hooks', title: 'React Custom Hooks',
    body: [
      `<p>A <b>custom hook</b> is a function whose name starts with <code>use</code> and that calls other hooks. It lets components <b>share stateful logic</b> (not state itself: each component calling the hook gets its own state). Examples: <code>useLocalStorage</code>, <code>useFetch</code>, <code>useDebounce</code>, <code>useOnlineStatus</code>, <code>useMediaQuery</code>.</p>`,
      TRY(`
import { useEffect, useState } from 'react';

function useToggle(initial = false) {
  const [on, setOn] = useState(initial);
  const toggle = () => setOn(v => !v);
  return [on, toggle];
}

function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

function useWindowWidth() {
  const [width, setWidth] = useState(() => (typeof window === 'undefined' ? 0 : window.innerWidth));
  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return width;
}

export default function App() {
  const [query, setQuery] = useState('');
  const search = useDebounce(query);
  const [details, toggleDetails] = useToggle();
  const width = useWindowWidth();
  return (
    <div>
      <input placeholder="Type fast…" value={query} onChange={e => setQuery(e.target.value)} />
      <p>Searching for: <b>{search}</b> (updates after you stop typing)</p>
      <button onClick={toggleDetails}>{details ? 'Hide' : 'Show'} details</button>
      {details && <p>Frame width: {width}px</p>}
    </div>
  );
}`),
    ],
  },
  {
    id: 'react-more-hooks', title: 'React useId, useLayoutEffect & useImperativeHandle',
    body: [
      `<ul><li><code>useId()</code> generates a unique, stable id that also matches between server and client rendering: use it to link labels and inputs (<code>htmlFor</code>, <code>aria-describedby</code>), not for list keys.</li>
<li><code>useLayoutEffect</code> is like <code>useEffect</code> but runs <b>before the browser paints</b>. Use it to measure layout (sizes, positions) and adjust before the user sees a flicker. It blocks painting, so prefer <code>useEffect</code> otherwise.</li>
<li><code>useImperativeHandle(ref, () =&gt; ({ focus, clear }))</code> customises what a parent receives through a ref: expose a small API instead of the whole DOM node.</li>
<li><code>useDebugValue</code> shows a label for a custom hook in React DevTools.</li></ul>`,
      TRY(`
import { useId, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';

function Field({ label, hint }) {
  const id = useId();
  return (
    <p>
      <label htmlFor={id}>{label}</label>{' '}
      <input id={id} aria-describedby={id + '-hint'} />{' '}
      <small id={id + '-hint'}>{hint}</small>
    </p>
  );
}

function FancyInput({ ref }) {                        // React 19: ref is a normal prop
  const inner = useRef(null);
  useImperativeHandle(ref, () => ({
    focus: () => inner.current.focus(),
    clear: () => { inner.current.value = ''; },
  }), []);
  return <input ref={inner} placeholder="Fancy input" />;
}

function Measured() {
  const box = useRef(null);
  const [height, setHeight] = useState(0);
  useLayoutEffect(() => { setHeight(box.current.getBoundingClientRect().height); }, []);
  return <div ref={box} style={{ padding: 10, border: '1px dashed #666' }}>This box is {height}px tall.</div>;
}

export default function App() {
  const fancy = useRef(null);
  return (
    <div>
      <Field label="Email" hint="We never share it" />
      <Field label="Phone" hint="Optional" />
      <FancyInput ref={fancy} />{' '}
      <button onClick={() => fancy.current.focus()}>Focus</button>{' '}
      <button onClick={() => fancy.current.clear()}>Clear</button>
      <Measured />
    </div>
  );
}`),
    ],
  },
  {
    id: 'react-transitions', title: 'React useTransition & useDeferredValue',
    body: [
      `<p>React can treat some updates as <b>non-urgent</b> so typing and clicking stay responsive while expensive re-renders happen in the background (concurrent rendering).</p>
<ul><li><code>const [isPending, startTransition] = useTransition()</code>: wrap a state update in <code>startTransition(() =&gt; …)</code> to mark it as a transition. It can be interrupted by urgent updates, and <code>isPending</code> lets you show a hint. In React 19 the function can be async (an Action).</li>
<li><code>const deferred = useDeferredValue(value)</code>: a copy of a value that "lags behind" during heavy renders. Render the slow part from the deferred value.</li></ul>`,
      TRY(`
import { memo, useDeferredValue, useState, useTransition } from 'react';

const SlowList = memo(function SlowList({ text }) {
  const items = [];
  for (let i = 0; i < 200; i++) {
    const start = performance.now();
    while (performance.now() - start < 0.5) {}   // simulate a slow component
    items.push(<li key={i}>{text} #{i}</li>);
  }
  return <ul style={{ maxHeight: 120, overflow: 'auto' }}>{items}</ul>;
});

export default function App() {
  const [text, setText] = useState('');
  const deferredText = useDeferredValue(text);
  const [tab, setTab] = useState('about');
  const [isPending, startTransition] = useTransition();
  return (
    <div>
      <input value={text} onChange={e => setText(e.target.value)} placeholder="Typing stays smooth" />
      {text !== deferredText && <small> updating…</small>}
      <SlowList text={deferredText} />
      {['about', 'posts'].map(t => (
        <button key={t} onClick={() => startTransition(() => setTab(t))}>{t}</button>
      ))}
      <span>{isPending ? ' loading tab…' : ' tab: ' + tab}</span>
    </div>
  );
}`),
    ],
  },
  {
    id: 'react-usesyncexternalstore', title: 'React useSyncExternalStore',
    body: [
      `<p><code>useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot?)</code> subscribes a component to a store that lives <b>outside React</b>: a state library, browser APIs (online status, media queries), or your own store. It's how libraries such as Redux and Zustand connect to React safely under concurrent rendering. <code>getSnapshot</code> must return the same value if nothing changed.</p>`,
      TRY(`
import { useSyncExternalStore } from 'react';

// A tiny store outside React
function createStore(initial) {
  let state = initial;
  const listeners = new Set();
  return {
    get: () => state,
    set: (update) => { state = { ...state, ...update }; listeners.forEach(l => l()); },
    subscribe: (listener) => { listeners.add(listener); return () => listeners.delete(listener); },
  };
}
const store = createStore({ count: 0 });

function useStore(selector) {
  return useSyncExternalStore(store.subscribe, () => selector(store.get()), () => selector(store.get()));
}

function useOnline() {
  return useSyncExternalStore(
    (cb) => { addEventListener('online', cb); addEventListener('offline', cb); return () => { removeEventListener('online', cb); removeEventListener('offline', cb); }; },
    () => navigator.onLine,
    () => true,                                      // value used for server rendering
  );
}

function Counter() {
  const count = useStore(s => s.count);
  return <button onClick={() => store.set({ count: count + 1 })}>Shared count: {count}</button>;
}

export default function App() {
  const online = useOnline();
  return (
    <div>
      <Counter /> <Counter />
      <p>Both buttons read the same external store. Network: {online ? 'online' : 'offline'}</p>
    </div>
  );
}`),
    ],
  },
]);
