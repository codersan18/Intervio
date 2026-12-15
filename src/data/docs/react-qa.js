// React interview questions with model answers.
(() => {
const B = 'Beginner', I = 'Intermediate', A = 'Advanced';

addQA('react', 'Fundamentals', [
  QA(B, 'What is React, and why is it popular?',
    `<p>A JavaScript library for building user interfaces from reusable <b>components</b>. You describe the UI for the current state (declarative), and React updates the DOM efficiently when state changes. It's popular for its simple mental model (UI = f(state)), component reuse, one-way data flow, a huge ecosystem (Next.js, React Native, TanStack Query), strong tooling and job market.</p>`),
  QA(B, 'What is JSX?',
    `<p>A syntax extension that lets you write HTML-like markup in JavaScript. A compiler (Babel, TypeScript, SWC, esbuild) turns it into <code>React.createElement</code> / <code>jsx()</code> calls that produce plain objects (React elements). Differences from HTML: <code>className</code>, <code>htmlFor</code>, camelCase events and attributes, <code>style</code> as an object, every tag closed, one root element, and <code>{}</code> for JavaScript expressions. JSX escapes values, which helps prevent XSS.</p>`),
  QA(B, 'What is the difference between props and state?',
    `<p><b>Props</b> are inputs passed from a parent; they're read-only for the component that receives them. <b>State</b> is data owned and managed by the component itself (<code>useState</code>/<code>useReducer</code>); changing it triggers a re-render. A parent's state often becomes a child's props.</p>`),
  QA(B, 'What is the virtual DOM?',
    `<p>A lightweight JavaScript representation of the UI (the tree of React elements). On each update React builds a new tree, compares it with the previous one (<b>reconciliation/diffing</b>), and applies only the necessary changes to the real DOM. The benefit is mostly the declarative programming model with reasonably efficient updates, not that the virtual DOM is "faster than the DOM".</p>`),
  QA(B, 'Why do lists need keys, and why are indexes bad keys?',
    `<p>Keys tell React which item is which between renders, so it can reuse DOM nodes and keep each item's state when the list changes. They must be unique among siblings and stable. Index keys break when items are inserted, removed or reordered: state and DOM (like input text or focus) stay with the position instead of the item. Random keys are worse: everything remounts on every render.</p>`),
  QA(B, 'What are fragments?',
    `<p><code>&lt;&gt;…&lt;/&gt;</code> or <code>&lt;Fragment&gt;</code> group several elements without adding an extra DOM node. Use <code>&lt;Fragment key={…}&gt;</code> when you need a key, for example in a list of <code>&lt;dt&gt;</code>/<code>&lt;dd&gt;</code> pairs.</p>`),
  QA(B, 'How do you render something conditionally?',
    `<p>With plain JavaScript: an <code>if</code> and early return, the ternary <code>cond ? a : b</code>, or <code>cond &amp;&amp; a</code>. Returning <code>null</code> renders nothing. Beware <code>{count &amp;&amp; &lt;X /&gt;}</code>: it renders <code>0</code> when count is 0; use <code>count &gt; 0 &amp;&amp;</code>.</p>`),
  QA(B, 'What are controlled and uncontrolled components?',
    `<p>A <b>controlled</b> input's value comes from React state (<code>value</code> + <code>onChange</code>), so React is the source of truth: easy validation and formatting. An <b>uncontrolled</b> input keeps its value in the DOM (<code>defaultValue</code>); you read it with a ref or <code>FormData</code> when needed. React 19 form Actions work naturally with uncontrolled inputs.</p>`),
  QA(B, 'How does one-way data flow work, and how does a child update a parent?',
    `<p>Data flows down from parents to children through props. To change parent data, the parent passes a <b>callback</b> prop (<code>onChange</code>, <code>onSelect</code>) and the child calls it. When siblings need the same data, lift the state up to their common parent.</p>`),
  QA(I, 'What is the difference between a React element and a component?',
    `<p>A <b>component</b> is a function (or class) that returns UI. An <b>element</b> is the plain, immutable object describing what to render, created by JSX: <code>{ type: Button, props: { … } }</code>. <code>&lt;Button /&gt;</code> creates an element; React calls the component when it renders that element.</p>`),
]);

addQA('react', 'Hooks', [
  QA(B, 'What are hooks, and what are the rules of hooks?',
    `<p>Functions starting with <code>use</code> that let function components use state, effects, context, refs and more. Rules: call them only at the <b>top level</b> (not in conditions, loops, nested functions or after an early return), and only from <b>components or custom hooks</b>. React relies on the call order to match each hook with its stored state. (<code>use()</code> is the exception: it may be called conditionally.)</p>`),
  QA(B, 'Why doesn\'t state update immediately after calling setState?',
    `<p>Setting state <b>schedules</b> a re-render; the current render's variables are a snapshot and don't change. React also batches several updates into one render. Read the new value in the next render, or compute it locally. When the new value depends on the old one, use the updater form <code>setCount(c =&gt; c + 1)</code>.</p>`,
    `function handleClick() {
  setCount(count + 1);
  console.log(count);           // still the old value
  setCount(c => c + 1);         // correct when chaining updates
}`),
  QA(I, 'Explain useEffect and its dependency array.',
    `<p><code>useEffect(setup, deps)</code> runs after the component renders and synchronises it with an external system. With <code>[a, b]</code> it re-runs when a dependency changes (compared with <code>Object.is</code>); with <code>[]</code> it runs once after mount; without the array it runs after every render. The setup can return a <b>cleanup</b> function, run before the next execution and on unmount. Every reactive value used inside must be listed as a dependency.</p>`),
  QA(I, 'How do you replicate componentDidMount, componentDidUpdate and componentWillUnmount with hooks?',
    `<p>Mount: <code>useEffect(() =&gt; {…}, [])</code>. Update: <code>useEffect(() =&gt; {…}, [dep])</code> (runs on mount too; skip the first run with a ref if needed). Unmount: return a cleanup from an effect with <code>[]</code>. But think in terms of synchronisation ("keep this subscribed to roomId") rather than lifecycle events.</p>`),
  QA(I, 'What is the difference between useMemo and useCallback?',
    `<p><code>useMemo(() =&gt; compute(), deps)</code> caches a <b>value</b>; <code>useCallback(fn, deps)</code> caches a <b>function</b> (it's <code>useMemo(() =&gt; fn, deps)</code>). Use them for expensive calculations and to keep references stable for <code>memo</code> children or effect dependencies. Overusing them adds complexity without benefit; the React Compiler can insert memoisation automatically.</p>`),
  QA(I, 'What is the difference between useRef and useState?',
    `<p>Both persist across renders. Updating state triggers a re-render and the value is a snapshot per render; changing <code>ref.current</code> does <b>not</b> re-render and is mutable. Use refs for DOM nodes, timer ids, previous values and other data that doesn't affect the output; don't read refs during rendering.</p>`),
  QA(I, 'When would you use useReducer instead of useState?',
    `<p>When state has several related values, the next state depends on the previous one in complex ways, or many events update it. A reducer centralises the logic in a pure, testable function, and components just dispatch actions describing what happened. <code>dispatch</code> is stable, so it's easy to pass down (often with context).</p>`),
  QA(I, 'What is a custom hook? Give an example.',
    `<p>A function named <code>useSomething</code> that uses other hooks to share <b>stateful logic</b> between components; each caller gets its own independent state.</p>`,
    `function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    const saved = localStorage.getItem(key);
    return saved !== null ? JSON.parse(saved) : initial;
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue];
}`),
  QA(I, 'What is the difference between useEffect and useLayoutEffect?',
    `<p><code>useEffect</code> runs after the browser paints, so it doesn't block the screen. <code>useLayoutEffect</code> runs synchronously after DOM changes but <b>before paint</b>; use it to measure the DOM and update layout without a visible flicker (tooltips, positioning). It can hurt performance, so it's the exception.</p>`),
  QA(I, 'What is a stale closure in React, and how do you fix it?',
    `<p>A function (an effect, interval or handler) created in an earlier render keeps reading that render's state and props. Example: <code>setInterval(() =&gt; setCount(count + 1), 1000)</code> in an effect with <code>[]</code> always uses <code>count = 0</code>. Fixes: the updater form (<code>setCount(c =&gt; c + 1)</code>), correct dependencies, a ref holding the latest value, or <code>useEffectEvent</code>.</p>`),
  QA(A, 'Why does my effect run twice in development?',
    `<p>React <b>Strict Mode</b> mounts, unmounts and remounts components once in development to reveal effects without proper cleanup (leaked subscriptions, duplicate connections). It doesn't happen in production. The fix is to write the cleanup so that setup → cleanup → setup behaves like a single setup, not to remove Strict Mode.</p>`),
  QA(A, 'How do you avoid race conditions when fetching data in an effect?',
    `<p>When a dependency changes quickly, older requests can resolve after newer ones and overwrite the result. In the cleanup, abort the request with an <code>AbortController</code> or set an <code>ignore</code> flag and skip the state update. Better still, use a data library (TanStack Query, SWR) or framework loaders that handle caching and races.</p>`,
    `useEffect(() => {
  let ignore = false;
  fetchUser(id).then(user => { if (!ignore) setUser(user); });
  return () => { ignore = true; };
}, [id]);`),
]);

addQA('react', 'Rendering & performance', [
  QA(I, 'What causes a component to re-render?',
    `<p>Its state changes, its parent re-renders (by default all children re-render, whatever their props), or a context it reads changes. Changing props alone isn't a separate trigger: props change because the parent re-rendered. Re-rendering means calling the component again; the DOM is only touched where the output differs.</p>`),
  QA(I, 'Explain reconciliation and how React decides to keep or reset state.',
    `<p>React compares the new element tree with the previous one. If an element at the same position has the <b>same type</b> (and key), React keeps the component instance and its state and updates props. If the type or key differs, it unmounts the old subtree (losing state) and mounts a new one. That's why you can reset a component by changing its <code>key</code>, and why defining components inside other components resets their state on every render.</p>`),
  QA(I, 'What does React.memo do, and when does it fail to help?',
    `<p><code>memo(Component)</code> skips re-rendering when the props are shallowly equal to the previous ones. It doesn't help when you pass new objects, arrays or functions on each render (wrap them in <code>useMemo</code>/<code>useCallback</code>), when the component reads a changing context, or when its own state changes. Use it for components that render often with the same props and are expensive.</p>`),
  QA(I, 'How would you optimise a slow React application?',
    `<p>Profile first (React DevTools Profiler). Then: move state down or pass content as <code>children</code> to limit re-renders; memoise expensive components and values; virtualise long lists; code-split with <code>lazy</code> and routes; use transitions or deferred values for heavy updates; debounce input; split contexts or use selector-based stores; optimise images and bundle size; and use server rendering or Server Components to ship less JavaScript.</p>`),
  QA(A, 'What is React Fiber?',
    `<p>The reconciliation engine introduced in React 16. Each component instance is a "fiber" node in a linked tree, and rendering work is split into small units that can be paused, prioritised, resumed or discarded. This made concurrent features (transitions, Suspense, time-slicing) possible. Work happens in two phases: <b>render</b> (interruptible, pure) and <b>commit</b> (synchronous DOM updates and effects).</p>`),
  QA(A, 'What is concurrent rendering? What do useTransition and useDeferredValue do?',
    `<p>Since React 18, React can prepare several versions of the UI and interrupt non-urgent rendering to handle urgent updates such as typing. <code>startTransition</code> marks state updates as non-urgent (with <code>isPending</code> for feedback); <code>useDeferredValue</code> gives a lagging copy of a value so expensive parts can render it later. Both keep the interface responsive during heavy re-renders.</p>`),
  QA(I, 'What is automatic batching?',
    `<p>React groups several state updates into one re-render. Since React 18 this happens everywhere: in event handlers, promises, timeouts and native event handlers (before 18, only in React event handlers). Use <code>flushSync</code> in the rare case you need the DOM to update immediately.</p>`),
  QA(A, 'What is the React Compiler?',
    `<p>A build-time compiler (stable since 2025) that analyses components and hooks and automatically adds memoisation, so you rarely need <code>useMemo</code>, <code>useCallback</code> or <code>memo</code> by hand. It relies on your code following the rules of React (pure rendering, no mutation of props and state).</p>`),
]);

addQA('react', 'Patterns & architecture', [
  QA(I, 'What is prop drilling, and how do you avoid it?',
    `<p>Passing props through many intermediate components that don't use them. Solutions: component composition (pass JSX as <code>children</code> so intermediate layers don't need the data), Context for app-wide values, or a state library (Zustand, Redux) for complex shared state.</p>`),
  QA(I, 'When should you use Context, and what are its drawbacks?',
    `<p>For values many components need and that change infrequently: theme, current user, locale, feature flags, dependency injection. Drawbacks: every consumer re-renders when the value changes (no built-in selectors), and overuse hides data flow. Memoise provider values, split contexts, and use a store library for frequently changing state.</p>`),
  QA(I, 'What are error boundaries?',
    `<p>Class components that implement <code>static getDerivedStateFromError</code> (render a fallback) and/or <code>componentDidCatch</code> (log the error). They catch errors thrown while rendering, in lifecycle methods and constructors of their children, so one broken widget doesn't blank the whole app. They don't catch errors in event handlers, async code or server rendering. <code>react-error-boundary</code> provides a reusable one.</p>`),
  QA(I, 'What are portals used for?',
    `<p><code>createPortal(children, domNode)</code> renders children into another DOM node (usually <code>document.body</code>) while keeping them in the React tree, so context and event bubbling still work. Used for modals, tooltips, toasts and dropdowns that must escape <code>overflow: hidden</code> or stacking contexts.</p>`),
  QA(I, 'What are higher-order components and render props? Are they still used?',
    `<p>A HOC is a function that takes a component and returns an enhanced one (<code>withRouter(Component)</code>); a render prop is a function prop that returns JSX using data from the component. Both were ways to share logic before hooks. Custom hooks have replaced most uses, but you'll still meet them in older code and some libraries.</p>`),
  QA(I, 'How do you manage state in a large React application?',
    `<p>Classify it: local UI state in components; shared state lifted or put in context; <b>server state</b> in a data-fetching library (TanStack Query, SWR) with caching; complex client state in a store (Zustand, Redux Toolkit); URL state (filters, pagination) in search params; form state in a form library. Avoid putting server data in a global store by hand.</p>`),
  QA(I, 'What is code splitting, and how do you do it in React?',
    `<p>Splitting the JavaScript bundle so users download only what they need. <code>const Page = lazy(() =&gt; import('./Page'))</code> with <code>&lt;Suspense fallback&gt;</code> loads a component on first render. Split by route first; frameworks such as Next.js do it automatically per page.</p>`),
  QA(A, 'How would you design a reusable, accessible modal component?',
    `<p>Render through a portal; use <code>role="dialog"</code>, <code>aria-modal</code> and <code>aria-labelledby</code>; move focus into the modal on open, trap Tab inside it and restore focus on close; close on Escape and backdrop click; prevent background scrolling; make it controlled (<code>open</code>, <code>onClose</code>) and composable (<code>children</code>, header/footer slots). The native <code>&lt;dialog&gt;</code> element with <code>showModal()</code> handles much of this.</p>`),
]);

addQA('react', 'React 19, SSR & ecosystem', [
  QA(I, 'What is new in React 19?',
    `<p>Actions (async functions in transitions and as form <code>action</code>s), <code>useActionState</code>, <code>useFormStatus</code>, <code>useOptimistic</code>, the <code>use</code> API for promises and context, <code>ref</code> as a regular prop (no <code>forwardRef</code>), ref cleanup functions, <code>&lt;Context&gt;</code> as a provider, document metadata (<code>&lt;title&gt;</code>, <code>&lt;meta&gt;</code>) from components, stylesheet and resource loading APIs, stable Server Components and Server Functions, and better error reporting. Legacy APIs like <code>ReactDOM.render</code>, string refs and function <code>propTypes</code>/<code>defaultProps</code> were removed.</p>`),
  QA(I, 'What is the difference between CSR, SSR, SSG and ISR?',
    `<p><b>CSR</b>: the browser downloads JavaScript and renders everything (slower first paint, weaker SEO). <b>SSR</b>: HTML is rendered on the server for each request, then <b>hydrated</b> in the browser. <b>SSG</b>: HTML generated at build time (fastest, for content that rarely changes). <b>ISR</b>: static pages regenerated in the background after a time or on demand. Next.js supports all of these, plus streaming with Suspense.</p>`),
  QA(I, 'What is hydration, and what causes hydration errors?',
    `<p>Hydration attaches React's event handlers and state to server-rendered HTML instead of recreating it. If the client's first render produces different markup from the server's (dates, random values, <code>window</code> checks, invalid HTML nesting, browser extensions), React reports a mismatch and may re-render on the client. Keep the first render deterministic and move browser-only values into effects.</p>`),
  QA(A, 'What are React Server Components, and how are they different from SSR?',
    `<p>Server Components run only on the server: they can be async, read data sources directly and send <b>no JavaScript</b> for themselves to the client; their output is streamed as a serialised tree. They can't use state, effects or browser APIs; interactive parts are Client Components marked <code>'use client'</code>. SSR, in contrast, renders <i>all</i> components (including client ones) to HTML for the first load, and their JavaScript still ships and hydrates. RSC and SSR are complementary and used together in Next.js.</p>`),
  QA(I, 'How do you test React components?',
    `<p>With React Testing Library and Vitest/Jest: render the component, find elements the way users do (<code>getByRole</code>, <code>getByLabelText</code>), simulate interactions with <code>user-event</code>, and assert on visible output; use <code>findBy*</code> for async UI and MSW to mock the network. Test custom hooks with <code>renderHook</code>. Add end-to-end tests with Playwright or Cypress for critical flows.</p>`),
  QA(B, 'What is the difference between React and React Native?',
    `<p>Both use the same React core (components, hooks, state). React DOM renders to the browser's HTML DOM; React Native renders to native mobile views (<code>&lt;View&gt;</code>, <code>&lt;Text&gt;</code>) on iOS and Android, with its own styling system and APIs.</p>`),
  QA(B, 'Why would you use Next.js instead of plain React?',
    `<p>React is a UI library; Next.js is a framework built on it that adds file-based routing, server rendering, static generation, Server Components and Server Functions, API routes, image and font optimisation, and bundling with sensible defaults. It improves SEO and first-load performance and removes much configuration work.</p>`),
]);

addQA('react', 'Output & tricky questions', [
  QA(I, 'What does the count show after one click?\nconst [count, setCount] = useState(0);\nfunction handleClick() {\n  setCount(count + 1);\n  setCount(count + 1);\n  setCount(count + 1);\n}',
    `<p><b>1</b>. All three calls use the same <code>count</code> from this render (0), so each sets 1. With <code>setCount(c =&gt; c + 1)</code> three times, the result would be 3.</p>`),
  QA(I, 'What does this render when count is 0?\nreturn <div>{count && <p>New messages</p>}</div>;',
    `<p>It renders <code>&lt;div&gt;0&lt;/div&gt;</code>. <code>0 &amp;&amp; …</code> evaluates to <code>0</code>, and React renders numbers. Use <code>count &gt; 0 &amp;&amp; …</code> or a ternary.</p>`),
  QA(I, 'Why doesn\'t this update the list?\nfunction add() {\n  items.push(\'new\');\n  setItems(items);\n}',
    `<p>The array is mutated and the same reference is passed back, so <code>Object.is(old, new)</code> is true and React bails out of the update. Create a new array: <code>setItems([...items, 'new'])</code> or <code>setItems(prev =&gt; [...prev, 'new'])</code>.</p>`),
  QA(A, 'What is wrong with this code?\nuseEffect(() => {\n  setData(process(data));\n}, [data]);',
    `<p>An <b>infinite loop</b>: the effect sets <code>data</code>, which changes the dependency, which runs the effect again. Derived values should be calculated during render (<code>const processed = useMemo(() =&gt; process(data), [data])</code>), not stored with an effect.</p>`),
  QA(I, 'Why does the input lose focus on every keystroke?\nfunction Form() {\n  const [text, setText] = useState(\'\');\n  function Field() {\n    return <input value={text} onChange={e => setText(e.target.value)} />;\n  }\n  return <Field />;\n}',
    `<p><code>Field</code> is defined inside <code>Form</code>, so every render creates a <b>new component type</b>. React sees a different type, unmounts the old input and mounts a new one, which loses focus. Define components at the top level and pass data as props.</p>`),
  QA(A, 'In what order are these logged on mount?\nfunction App() {\n  console.log(\'render\');\n  useLayoutEffect(() => console.log(\'layout effect\'));\n  useEffect(() => console.log(\'effect\'));\n  return <div ref={() => console.log(\'ref\')} />;\n}',
    `<p><code>render</code>, <code>ref</code>, <code>layout effect</code>, <code>effect</code>. Rendering happens first; during the commit React attaches refs and runs layout effects before the browser paints; normal effects run after paint. (In Strict Mode development, you'll see extra logs from the double render and effect re-run.)</p>`),
]);

addQA('react', 'Coding questions', [
  QA(B, 'Build a counter with increment, decrement and reset, where the count can\'t go below zero.',
    `<p>Use state with the updater form and derive the disabled state.</p>`,
    `function Counter() {
  const [count, setCount] = useState(0);
  return (
    <div>
      <button onClick={() => setCount(c => Math.max(0, c - 1))} disabled={count === 0}>−</button>
      <span> {count} </span>
      <button onClick={() => setCount(c => c + 1)}>+</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </div>
  );
}`),
  QA(I, 'Write a useFetch hook that handles loading, errors and stale requests.',
    `<p>Store status in state, abort the previous request in the cleanup, and ignore abort errors.</p>`,
    `function useFetch(url) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  useEffect(() => {
    const controller = new AbortController();
    setState(s => ({ ...s, loading: true, error: null }));
    fetch(url, { signal: controller.signal })
      .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(data => setState({ data, error: null, loading: false }))
      .catch(error => { if (error.name !== 'AbortError') setState({ data: null, error, loading: false }); });
    return () => controller.abort();
  }, [url]);
  return state;
}`),
  QA(I, 'Implement a search box that filters a list and debounces the input.',
    `<p>Keep the input value in state, debounce it with an effect and a timeout, and filter during render.</p>`,
    `function Search({ items }) {
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  useEffect(() => {
    const id = setTimeout(() => setDebounced(query), 300);
    return () => clearTimeout(id);
  }, [query]);
  const results = items.filter(i => i.toLowerCase().includes(debounced.toLowerCase()));
  return (
    <>
      <input value={query} onChange={e => setQuery(e.target.value)} />
      <ul>{results.map(r => <li key={r}>{r}</li>)}</ul>
    </>
  );
}`),
  QA(I, 'Build a todo list with add, toggle and delete.',
    `<p>Store an array of objects with ids; always update immutably.</p>`,
    `function Todos() {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState('');
  function add(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setTodos([...todos, { id: crypto.randomUUID(), text, done: false }]);
    setText('');
  }
  const toggle = id => setTodos(todos.map(t => t.id === id ? { ...t, done: !t.done } : t));
  const remove = id => setTodos(todos.filter(t => t.id !== id));
  return (
    <form onSubmit={add}>
      <input value={text} onChange={e => setText(e.target.value)} />
      <ul>
        {todos.map(t => (
          <li key={t.id}>
            <input type="checkbox" checked={t.done} onChange={() => toggle(t.id)} />
            {t.text} <button type="button" onClick={() => remove(t.id)}>✕</button>
          </li>
        ))}
      </ul>
    </form>
  );
}`),
  QA(A, 'Implement infinite scrolling for a list.',
    `<p>Observe a sentinel element at the end of the list with <code>IntersectionObserver</code> and load the next page when it becomes visible. (For very long lists, combine with virtualisation.)</p>`,
    `function Feed() {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const sentinel = useRef(null);

  useEffect(() => {
    let ignore = false;
    fetchPage(page).then(({ data, more }) => {
      if (!ignore) { setItems(prev => [...prev, ...data]); setHasMore(more); }
    });
    return () => { ignore = true; };
  }, [page]);

  useEffect(() => {
    if (!hasMore) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setPage(p => p + 1);
    });
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [hasMore]);

  return (
    <ul>
      {items.map(i => <li key={i.id}>{i.title}</li>)}
      <li ref={sentinel}>{hasMore ? 'Loading…' : 'No more items'}</li>
    </ul>
  );
}`),
]);
})();
