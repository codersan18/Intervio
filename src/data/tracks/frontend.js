// Frontend technologies
addTrack({
  id: 'html', name: 'HTML', category: 'frontend', icon: 'HTML', color: '#e34f26',
  blurb: 'The structure of every web page: semantic elements, forms and accessibility.',
  lessons: [
    {
      id: 'html-structure', title: 'Document structure & semantic HTML',
      body: `<p>An HTML document is a tree of elements. Every page has <code>&lt;!DOCTYPE html&gt;</code>, then <code>&lt;html&gt;</code> containing <code>&lt;head&gt;</code> (metadata, title, styles) and <code>&lt;body&gt;</code> (visible content).</p>
<p><b>Semantic elements</b> describe meaning, not looks: <code>header</code>, <code>nav</code>, <code>main</code>, <code>section</code>, <code>article</code>, <code>aside</code>, <code>footer</code>. Screen readers, search engines and other developers all rely on them. Use <code>div</code>/<code>span</code> only when no semantic element fits.</p>
<p>Use one <code>h1</code> per page and keep heading levels in order (<code>h2</code> under <code>h1</code>, and so on).</p>`,
      codeLang: 'html',
      code: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My Blog</title>
</head>
<body>
  <header><nav><a href="/">Home</a></nav></header>
  <main>
    <article>
      <h1>Learning HTML</h1>
      <p>Semantic markup helps everyone.</p>
    </article>
  </main>
  <footer>&copy; 2026</footer>
</body>
</html>`,
      quiz: [
        Q('Which element should wrap the primary, unique content of a page?', ['<div id="content">', '<main>', '<section>', '<body>'], 1, '<main> marks the dominant content; there should be only one visible <main> per page.'),
        Q('Why prefer <button> over a clickable <div>?', ['It looks nicer by default', 'It is keyboard-focusable and announced as a button to assistive tech', 'It loads faster', 'Divs cannot have click handlers'], 1, 'Native elements bring focus, keyboard activation and correct roles for free.'),
        Q('What does the viewport meta tag do?', ['Sets the page title', 'Makes the layout scale correctly on mobile devices', 'Loads CSS', 'Enables JavaScript'], 1, 'width=device-width makes the page use the device width instead of a zoomed-out desktop width.'),
      ],
    },
    {
      id: 'html-forms', title: 'Forms & inputs',
      body: `<p>Forms collect user input. Each input needs a <code>&lt;label&gt;</code> (linked with <code>for</code>/<code>id</code>, or by wrapping) so it is accessible and clickable.</p>
<ul><li>Pick the right <code>type</code>: <code>email</code>, <code>password</code>, <code>number</code>, <code>date</code>, <code>checkbox</code>, <code>radio</code>.</li>
<li>Built-in validation: <code>required</code>, <code>minlength</code>, <code>pattern</code>, <code>min</code>/<code>max</code>. Always validate again on the server.</li>
<li><code>name</code> is the key sent to the server; <code>method="post"</code> sends data in the request body.</li></ul>`,
      codeLang: 'html',
      code: `<form action="/signup" method="post">
  <label for="email">Email</label>
  <input id="email" name="email" type="email" required>

  <label>
    <input type="checkbox" name="terms" required> I accept the terms
  </label>

  <button type="submit">Create account</button>
</form>`,
      quiz: [
        Q('Which attribute decides the key a field is submitted under?', ['id', 'name', 'for', 'value'], 1, 'The form data uses name=value pairs.'),
        Q('Is HTML validation (required, pattern) enough to trust user input?', ['Yes', 'No — it can be bypassed, so the server must validate too', 'Only for emails', 'Only with HTTPS'], 1, 'Anyone can send requests directly; client validation is for user experience only.'),
        Q('How do you associate a label with an input?', ['label.for matches input.id, or wrap the input in the label', 'Put them in the same div', 'Use the same class', 'Use aria-hidden'], 0, 'This makes the label clickable and announced by screen readers.'),
      ],
    },
    {
      id: 'html-a11y', title: 'Accessibility & SEO basics',
      body: `<p><b>Accessibility (a11y)</b> means everyone can use your site, including people using screen readers or keyboards.</p>
<ul><li>Give images meaningful <code>alt</code> text (empty <code>alt=""</code> for decorative ones).</li>
<li>Everything clickable must be reachable with <kbd>Tab</kbd> and visible when focused.</li>
<li>Use ARIA (<code>aria-label</code>, <code>role</code>) only when native HTML can't express it — "no ARIA is better than bad ARIA".</li>
<li>Keep enough colour contrast (WCAG AA: 4.5:1 for normal text).</li></ul>
<p><b>SEO</b> benefits from the same things: semantic headings, descriptive <code>title</code> and <code>meta description</code>, real links (<code>&lt;a href&gt;</code>).</p>`,
      codeLang: 'html',
      code: `<img src="chart.png" alt="Sales grew 40% from Q1 to Q4">
<img src="divider.svg" alt="">
<button aria-label="Close dialog">✕</button>`,
      quiz: [
        Q('What alt text should a purely decorative image have?', ['alt="image"', 'No alt attribute', 'alt="" (empty)', 'alt="decorative"'], 2, 'Empty alt tells screen readers to skip it; a missing alt makes them read the file name.'),
        Q('When should you add ARIA attributes?', ['On every element', 'When native HTML cannot convey the meaning', 'Only on divs', 'Never'], 1, 'Native semantics come first; ARIA fills gaps such as an icon-only button label.'),
        Q('Which WCAG contrast ratio is required for normal body text at level AA?', ['2:1', '3:1', '4.5:1', '7:1'], 2, '4.5:1 for normal text, 3:1 for large text.'),
      ],
    },
  ],
  interview: {
    topics: 'semantic HTML, forms and validation, accessibility (alt text, keyboard, ARIA, contrast), SEO basics, the DOM, script loading (async/defer), and HTML5 APIs',
    questions: [
      IQ('What is semantic HTML and why does it matter?', 'meaning|semantic;screen reader|assistive|accessib;seo|search;header|nav|main|article', 'Semantic HTML uses elements that describe meaning (header, nav, main, article, button). It improves accessibility for assistive technology, SEO, and maintainability.'),
      IQ('What is the difference between async and defer on a script tag?', 'download|parallel|fetch;execute|run;order;parse|html', 'Both download the script in parallel with parsing. async runs it as soon as it downloads (order not guaranteed, may interrupt parsing); defer runs scripts in order after the HTML is parsed, before DOMContentLoaded.'),
      IQ('How would you make a website accessible to keyboard and screen-reader users?', 'keyboard|tab|focus;alt;label;aria;contrast|semantic', 'Use semantic/native elements, label every form control, give images alt text, keep a logical focus order with visible focus styles, use ARIA only when needed, ensure colour contrast and test with a screen reader.'),
      IQ('What is the difference between block and inline elements?', 'new line|full width|block;inline;width|height;span|div', 'Block elements (div, p) start on a new line and take the full width; inline elements (span, a) flow within text and ignore width/height. inline-block flows inline but accepts dimensions.'),
      IQ('What is the difference between localStorage, sessionStorage and cookies?', 'localstorage|persist;session|tab;cookie|server|request;size|4kb|5mb', 'localStorage persists until cleared (~5 MB); sessionStorage lasts for the tab session; cookies are small (~4 KB), can expire, and are sent to the server with every request (useful for sessions, with HttpOnly/Secure flags).'),
      IQ('What is the DOM?', 'document object model;tree|node;javascript|api;manipulat|update', 'The Document Object Model is the browser’s tree representation of the page; JavaScript uses the DOM API to read and change elements, attributes and styles.'),
    ],
  },
});

addTrack({
  id: 'css', name: 'CSS', category: 'frontend', icon: 'CSS', color: '#2965f1',
  blurb: 'Style and lay out pages: the cascade, box model, Flexbox, Grid and responsive design.',
  lessons: [
    {
      id: 'css-cascade', title: 'Selectors, specificity & the box model',
      body: `<p>CSS rules have a <b>selector</b> and <b>declarations</b>. When rules conflict, the browser uses the <b>cascade</b>: importance → specificity → source order.</p>
<p><b>Specificity</b> (high to low): inline styles &gt; IDs &gt; classes/attributes/pseudo-classes &gt; elements. Prefer classes and keep specificity low.</p>
<p>Every element is a <b>box</b>: content → padding → border → margin. With <code>box-sizing: border-box</code>, width includes padding and border — most projects set it globally.</p>`,
      codeLang: 'css',
      code: `*, *::before, *::after { box-sizing: border-box; }

.card {               /* specificity 0-1-0 */
  padding: 16px;
  border: 1px solid #ddd;
  margin-bottom: 12px;
}
#hero .card { }       /* 1-1-0 — wins over .card */`,
      quiz: [
        Q('Which selector has the highest specificity?', ['.btn.primary', '#submit', 'button:hover', 'nav a'], 1, 'An ID selector (1-0-0) beats any number of classes (0-n-0).'),
        Q('With box-sizing: border-box, a 200px-wide element with 20px padding is how wide on screen?', ['240px', '200px', '220px', '160px'], 1, 'Padding and border are included inside the declared width.'),
        Q('Which is NOT part of the box model?', ['margin', 'padding', 'border', 'z-index'], 3, 'z-index controls stacking order, not box size.'),
      ],
    },
    {
      id: 'css-layout', title: 'Flexbox & Grid',
      body: `<p><b>Flexbox</b> is one-dimensional: it lays items along a row or column. Key properties: <code>display:flex</code>, <code>justify-content</code> (main axis), <code>align-items</code> (cross axis), <code>gap</code>, <code>flex: 1</code>.</p>
<p><b>Grid</b> is two-dimensional: rows and columns together. <code>grid-template-columns: repeat(3, 1fr)</code> creates three equal columns.</p>
<p>Rule of thumb: Flexbox for components (nav bars, toolbars), Grid for page layouts and card grids.</p>`,
      codeLang: 'css',
      code: `.toolbar { display: flex; justify-content: space-between; align-items: center; gap: 8px; }

.gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}`,
      quiz: [
        Q('How do you centre a child both horizontally and vertically with Flexbox?', ['text-align:center', 'display:flex; justify-content:center; align-items:center', 'margin:auto only', 'float:center'], 1, 'justify-content handles the main axis, align-items the cross axis.'),
        Q('What does 1fr mean in Grid?', ['1 pixel', 'One fraction of the remaining free space', '1% width', 'One row'], 1, 'fr distributes leftover space proportionally.'),
        Q('Which is best for a two-dimensional page layout?', ['Flexbox', 'Grid', 'Floats', 'Tables'], 1, 'Grid controls rows and columns together.'),
      ],
    },
    {
      id: 'css-responsive', title: 'Responsive design',
      body: `<p>Responsive pages adapt to any screen size.</p>
<ul><li><b>Mobile-first</b>: write base styles for small screens, add <code>@media (min-width: …)</code> for larger ones.</li>
<li>Use relative units: <code>rem</code> (root font size), <code>%</code>, <code>vw/vh</code>, and <code>clamp()</code> for fluid type.</li>
<li>Make images flexible: <code>max-width: 100%; height: auto;</code></li>
<li>Container queries (<code>@container</code>) let components respond to their own width.</li></ul>`,
      codeLang: 'css',
      code: `.grid { display: grid; gap: 1rem; }
@media (min-width: 768px) {
  .grid { grid-template-columns: 1fr 1fr; }
}
h1 { font-size: clamp(1.5rem, 4vw, 3rem); }
img { max-width: 100%; height: auto; }`,
      quiz: [
        Q('In a mobile-first approach, media queries usually use…', ['max-width', 'min-width', 'orientation only', 'print'], 1, 'Base styles target mobile; min-width queries add rules as screens get larger.'),
        Q('What is 1rem?', ['The parent’s font size', 'The root (html) font size', '1% of viewport width', '16px always'], 1, 'rem is relative to the root font size (16px by default, but user-adjustable).'),
        Q('What do container queries respond to?', ['The viewport width', 'The size of a containing element', 'The device type', 'Dark mode'], 1, 'They let a component adapt to the space it is given, wherever it is placed.'),
      ],
    },
  ],
  interview: {
    topics: 'the cascade and specificity, box model, positioning, Flexbox, Grid, responsive design, units, CSS performance, preprocessors and CSS-in-JS / utility CSS',
    questions: [
      IQ('Explain CSS specificity.', 'inline;id;class;element|tag;order|last', 'When rules conflict, the more specific selector wins: inline styles > IDs > classes/attributes/pseudo-classes > elements. Ties go to the rule declared last; !important overrides normal rules.'),
      IQ('Explain the CSS box model and box-sizing.', 'content;padding;border;margin;border-box', 'Every element is content + padding + border + margin. content-box (default) sets width on content only; border-box includes padding and border in the width, which makes layout easier.'),
      IQ('What is the difference between position relative, absolute, fixed and sticky?', 'relative;absolute|ancestor;fixed|viewport;sticky|scroll', 'relative offsets from its normal spot; absolute is positioned against the nearest positioned ancestor and leaves the flow; fixed is relative to the viewport; sticky acts relative until a scroll threshold then sticks.'),
      IQ('When would you use Flexbox versus Grid?', 'one-dimension|one dimension|single axis;two-dimension|two dimension|rows and columns;component;layout', 'Flexbox for one-dimensional alignment of items in a row or column (components); Grid for two-dimensional layouts with rows and columns (page structure, card grids). They combine well.'),
      IQ('How do you build a responsive website?', 'media quer;mobile-first|mobile first;relative|rem|%;flex|grid;image', 'Mobile-first base styles, media/container queries for breakpoints, fluid units (rem, %, clamp), flexible Flexbox/Grid layouts and responsive images (max-width, srcset).'),
      IQ('What causes layout reflow and how do you avoid performance problems in CSS?', 'reflow|layout;repaint;transform|opacity;animation', 'Changing geometry (width, top, adding nodes) triggers layout and repaint. Animate transform and opacity (composited), avoid layout thrashing (batch reads/writes), and keep selectors simple.'),
    ],
  },
});

addTrack({
  id: 'typescript', name: 'TypeScript', category: 'frontend', icon: 'TS', color: '#3178c6', lang: 'ts',
  blurb: 'JavaScript with static types — used by most modern frontend and Node.js codebases.',
  lessons: [
    {
      id: 'ts-types', title: 'Types, interfaces & type inference',
      body: `<p>TypeScript adds types to JavaScript and checks them before your code runs. Types are erased at build time — the browser still runs plain JavaScript.</p>
<ul><li>Primitives: <code>string</code>, <code>number</code>, <code>boolean</code>; arrays <code>number[]</code>; unions <code>"admin" | "user"</code>.</li>
<li><code>interface</code> and <code>type</code> describe object shapes. Optional fields use <code>?</code>.</li>
<li>TypeScript <b>infers</b> types from values, so you rarely annotate local variables.</li></ul>
<p>Here, code runs after the types are stripped, so exercises check what your program prints.</p>`,
      code: `interface User {
  name: string;
  age: number;
  role?: "admin" | "user";
}

function describe(u: User): string {
  return \`\${u.name} (\${u.age}) - \${u.role ?? "user"}\`;
}

const users: User[] = [{ name: "Ada", age: 36, role: "admin" }, { name: "Linus", age: 28 }];
users.forEach(u => console.log(describe(u)));`,
      exercise: {
        task: 'Define an interface <code>Product</code> with <code>name: string</code> and <code>price: number</code>. Write <code>total(items: Product[]): number</code> that sums the prices, then print the total of the given cart.',
        starter: `// your interface and function here

const cart = [{ name: "Book", price: 12 }, { name: "Pen", price: 3 }, { name: "Bag", price: 25 }];
console.log(total(cart));
`,
        solution: `interface Product {
  name: string;
  price: number;
}

function total(items: Product[]): number {
  return items.reduce((sum, p) => sum + p.price, 0);
}

const cart = [{ name: "Book", price: 12 }, { name: "Pen", price: 3 }, { name: "Bag", price: 25 }];
console.log(total(cart));`,
        expected: '40',
      },
    },
    {
      id: 'ts-generics', title: 'Generics & utility types',
      body: `<p><b>Generics</b> let a function or type work with many types while keeping type safety: <code>function first&lt;T&gt;(arr: T[]): T | undefined</code>.</p>
<p>Built-in <b>utility types</b> transform types: <code>Partial&lt;T&gt;</code> (all optional), <code>Pick&lt;T, K&gt;</code>, <code>Omit&lt;T, K&gt;</code>, <code>Record&lt;K, V&gt;</code>, <code>Readonly&lt;T&gt;</code>.</p>`,
      code: `function last<T>(items: T[]): T | undefined {
  return items[items.length - 1];
}
interface Todo { id: number; title: string; done: boolean; }
type TodoUpdate = Partial<Omit<Todo, "id">>;

const update: TodoUpdate = { done: true };
console.log(last([1, 2, 3]), last(["a", "b"]), update);`,
      exercise: {
        task: 'Write a generic function <code>groupBy&lt;T&gt;(items: T[], key: (item: T) =&gt; string): Record&lt;string, T[]&gt;</code>. Print the result of grouping the words by their first letter.',
        starter: `function groupBy<T>(items: T[], key: (item: T) => string): Record<string, T[]> {
  // your code here
}

console.log(groupBy(["apple", "avocado", "banana", "cherry", "blueberry"], w => w[0]));
`,
        solution: `function groupBy<T>(items: T[], key: (item: T) => string): Record<string, T[]> {
  const out: Record<string, T[]> = {};
  for (const item of items) {
    const k = key(item);
    (out[k] ||= []).push(item);
  }
  return out;
}

console.log(groupBy(["apple", "avocado", "banana", "cherry", "blueberry"], w => w[0]));`,
        expected: '{"a":["apple","avocado"],"b":["banana","blueberry"],"c":["cherry"]}',
      },
    },
    {
      id: 'ts-narrowing', title: 'Union types & narrowing',
      body: `<p>A <b>union</b> value can be one of several types. TypeScript <b>narrows</b> it when you check it: <code>typeof</code>, <code>in</code>, <code>instanceof</code>, or a shared literal field (a <b>discriminated union</b>).</p>
<p>A <code>switch</code> over the discriminant with a <code>never</code> check makes the compiler warn you when a new case is added but not handled.</p>`,
      code: `type Shape =
  | { kind: "circle"; radius: number }
  | { kind: "rect"; width: number; height: number };

function area(s: Shape): number {
  switch (s.kind) {
    case "circle": return Math.PI * s.radius ** 2;
    case "rect": return s.width * s.height;
  }
}
console.log(area({ kind: "rect", width: 3, height: 4 }));`,
      exercise: {
        task: 'Write <code>formatId(id: string | number): string</code>: numbers are zero-padded to 5 digits (<code>42 → "00042"</code>), strings are upper-cased. Print both examples.',
        starter: `function formatId(id: string | number): string {
  // your code here
}

console.log(formatId(42));
console.log(formatId("ab-7"));
`,
        solution: `function formatId(id: string | number): string {
  if (typeof id === "number") return String(id).padStart(5, "0");
  return id.toUpperCase();
}

console.log(formatId(42));
console.log(formatId("ab-7"));`,
        expected: '00042\nAB-7',
      },
    },
  ],
  interview: {
    topics: 'TypeScript types vs interfaces, generics, unions and narrowing, utility types, any vs unknown vs never, strict mode, type declarations, and typing React components or APIs',
    questions: [
      IQ('What is the difference between interface and type in TypeScript?', 'extend|extends;merge|declaration merging;union;object', 'Both describe object shapes. Interfaces can be extended and merged (declaration merging); type aliases can also express unions, intersections, tuples and mapped types. Teams usually pick one style for objects.'),
      IQ('What is the difference between any, unknown and never?', 'any|disables|unsafe;unknown|narrow|check;never|impossible|unreachable', 'any turns off type checking; unknown accepts any value but must be narrowed before use (safe); never represents values that cannot exist, e.g. a function that always throws or an exhaustive switch default.'),
      IQ('What are generics and why use them?', 'reusable|reuse;type parameter|<t>;type safe|safety;function|class', 'Generics are type parameters that make functions, classes and types reusable across types while keeping type safety, e.g. Array<T>, Promise<T>, or function identity<T>(x: T): T.'),
      IQ('Explain type narrowing.', 'typeof;instanceof;in;discriminat|kind|literal;union', 'Narrowing refines a union type inside a branch using typeof, instanceof, the in operator, equality checks or a discriminant field, so TypeScript knows the exact type there.'),
      IQ('Name some utility types and what they do.', 'partial;pick;omit;record;readonly|required', 'Partial makes all fields optional, Required the opposite, Pick/Omit select or remove keys, Record<K,V> builds a map type, Readonly prevents reassignment, ReturnType extracts a function’s return type.'),
      IQ('Does TypeScript make code faster or safer at runtime?', 'compile|build;erased|removed;runtime|validat;javascript', 'No — types are erased at compile time and the output is plain JavaScript. It catches mistakes during development; data from outside (APIs, user input) still needs runtime validation (e.g. with zod).'),
    ],
  },
});

addTrack({
  id: 'react', name: 'React', category: 'frontend', icon: 'Re', color: '#61dafb', docsLang: 'jsx',
  blurb: 'The most widely used UI library: components, state, hooks and rendering.',
  lessons: [
    {
      id: 'react-components', title: 'Components, JSX & props',
      body: `<p>React apps are built from <b>components</b>: functions that return UI described in <b>JSX</b> (HTML-like syntax compiled to <code>React.createElement</code> calls).</p>
<ul><li><b>Props</b> are inputs passed from parent to child; they are read-only.</li>
<li>Lists need a stable, unique <code>key</code> per item so React can track them between renders.</li>
<li>Use <code>className</code> instead of <code>class</code>, and <code>{ }</code> to embed JavaScript expressions.</li></ul>`,
      codeLang: 'jsx',
      code: `function Greeting({ name }) {
  return <h2>Hello, {name}!</h2>;
}

function TeamList({ members }) {
  return (
    <ul>
      {members.map(m => <li key={m.id}>{m.name}</li>)}
    </ul>
  );
}

export default function App() {
  return <>
    <Greeting name="Ada" />
    <TeamList members={[{ id: 1, name: "Ada" }, { id: 2, name: "Linus" }]} />
  </>;
}`,
      quiz: [
        Q('Can a child component modify the props it receives?', ['Yes, directly', 'No — props are read-only; the parent passes new props or a callback', 'Only arrays', 'Only with useRef'], 1, 'Data flows down; to change it, the child calls a function passed from the parent.'),
        Q('Why do list items need a key?', ['For CSS styling', 'So React can identify items between renders and update them correctly', 'For SEO', 'It is optional and unused'], 1, 'Stable keys let reconciliation match, move and preserve state of the right items.'),
        Q('Is using the array index as key a good idea for lists that can be reordered?', ['Yes always', 'No — reordering makes keys point at the wrong items', 'Only with TypeScript', 'Only in production'], 1, 'Index keys break state and animations when items are inserted, removed or reordered.'),
      ],
    },
    {
      id: 'react-hooks', title: 'State & hooks: useState, useEffect',
      body: `<p><b>State</b> is data that changes over time. <code>useState</code> returns the current value and a setter; calling the setter re-renders the component.</p>
<p><code>useEffect</code> runs side effects (fetching, subscriptions, timers) <i>after</i> render. Its <b>dependency array</b> controls when it re-runs, and it can return a <b>cleanup</b> function.</p>
<p>Rules of hooks: call them at the top level of a component (not in loops/conditions), only from React functions.</p>`,
      codeLang: 'jsx',
      code: `function Users() {
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/users?q=" + query, { signal: controller.signal })
      .then(r => r.json()).then(setUsers);
    return () => controller.abort();   // cleanup when query changes
  }, [query]);

  return <>
    <input value={query} onChange={e => setQuery(e.target.value)} />
    {users.map(u => <p key={u.id}>{u.name}</p>)}
  </>;
}`,
      quiz: [
        Q('When does an effect with an empty dependency array [] run?', ['On every render', 'Once after the first render (mount)', 'Never', 'Before render'], 1, 'It runs after mount; its cleanup runs on unmount.'),
        Q('Why might setCount(count + 1) called twice in one handler only add 1?', ['A React bug', 'Both calls read the same count from that render; use setCount(c => c + 1)', 'useState is async in tests only', 'Because of keys'], 1, 'Functional updates use the latest queued state.'),
        Q('What is the cleanup function in useEffect for?', ['Clearing the console', 'Undoing the effect (unsubscribe, clear timers, abort requests) before re-run or unmount', 'Resetting state', 'Garbage collection'], 1, 'It prevents leaks and race conditions.'),
      ],
    },
    {
      id: 'react-performance', title: 'Rendering, memoization & state management',
      body: `<p>A component re-renders when its state or props change, or when its parent re-renders. Most re-renders are cheap; optimise only measured problems.</p>
<ul><li><code>useMemo</code> caches an expensive computed value; <code>useCallback</code> caches a function; <code>React.memo</code> skips re-rendering a child with unchanged props.</li>
<li>Lift state up to the closest common parent; use <b>Context</b> for app-wide values (theme, user) and libraries like Redux Toolkit, Zustand or TanStack Query for complex or server state.</li>
<li>Code-split with <code>React.lazy</code> + <code>Suspense</code>.</li></ul>`,
      codeLang: 'jsx',
      code: `const ThemeContext = createContext("light");

const Row = React.memo(function Row({ item, onSelect }) {
  return <li onClick={() => onSelect(item.id)}>{item.name}</li>;
});

function List({ items }) {
  const [selected, setSelected] = useState(null);
  const sorted = useMemo(() => [...items].sort((a, b) => a.name.localeCompare(b.name)), [items]);
  const onSelect = useCallback(id => setSelected(id), []);
  return <ul>{sorted.map(i => <Row key={i.id} item={i} onSelect={onSelect} />)}</ul>;
}`,
      quiz: [
        Q('What does React.memo do?', ['Caches API calls', 'Skips re-rendering a component when its props are shallowly equal', 'Stores state in localStorage', 'Memoizes CSS'], 1, 'It is a shallow props comparison before re-rendering.'),
        Q('Which hook is for caching a function reference between renders?', ['useMemo', 'useRef', 'useCallback', 'useEffect'], 2, 'useCallback(fn, deps) returns the same function while deps are unchanged.'),
        Q('What is Context best suited for?', ['Rapidly changing values like mouse position', 'Values many components need, like theme, locale or current user', 'Replacing all props', 'Server caching'], 1, 'Every consumer re-renders when the context value changes, so keep it for broad, slow-changing data.'),
      ],
    },
  ],
  interview: {
    topics: 'React components and JSX, props vs state, hooks (useState, useEffect, useMemo, useCallback, useRef, custom hooks), the virtual DOM and reconciliation, keys, controlled inputs, Context and state management, performance, and server components',
    questions: [
      IQ('What is the virtual DOM and how does reconciliation work?', 'virtual dom|in-memory|representation;diff|compare;update|patch|minimal;key', 'React builds a lightweight tree of elements on each render, diffs it against the previous one (reconciliation) and applies the minimal set of real DOM changes. Element type and keys guide which nodes are reused.'),
      IQ('What is the difference between props and state?', 'props|parent|read-only;state|internal|own;re-render|change', 'Props are inputs passed from a parent and are read-only in the child; state is data owned and changed by the component itself. Changing either triggers a re-render.'),
      IQ('Explain useEffect and its dependency array.', 'side effect|effect;after render;dependenc;cleanup', 'useEffect runs side effects after render. With no array it runs every render, with [] once on mount, with [a, b] when those values change. It can return a cleanup that runs before the next effect and on unmount.'),
      IQ('What are controlled and uncontrolled components?', 'controlled|state|value;uncontrolled|dom|ref;onchange', 'A controlled input’s value comes from React state and updates via onChange; an uncontrolled input keeps its own value in the DOM and you read it with a ref when needed.'),
      IQ('How do you optimise performance in a React app?', 'memo|usememo|usecallback;lazy|code split|splitting;key;profil|measure;virtualiz|list', 'Measure with the Profiler first, avoid unnecessary re-renders (React.memo, useMemo, useCallback, stable props), keep state close to where it is used, virtualise long lists, code-split with lazy/Suspense and optimise assets.'),
      IQ('When would you use Context versus a state management library?', 'context|theme|prop drilling;redux|zustand|library;server state|react query|tanstack;re-render', 'Context removes prop drilling for app-wide, rarely-changing values. For complex client state with many updates use Redux Toolkit/Zustand; for server data use TanStack Query, which handles caching and refetching.'),
    ],
  },
});

addTrack({
  id: 'angular', name: 'Angular', category: 'frontend', icon: 'Ng', color: '#dd0031', docsLang: 'ng',
  blurb: 'A full framework for large enterprise apps: components, DI, RxJS and signals.',
  lessons: [
    {
      id: 'angular-components', title: 'Components, templates & data binding',
      body: `<p>An Angular app is a tree of <b>components</b>: a TypeScript class with the <code>@Component</code> decorator, an HTML template and styles. Modern Angular uses <b>standalone components</b>.</p>
<ul><li>Interpolation <code>{{ value }}</code>, property binding <code>[src]="url"</code>, event binding <code>(click)="save()"</code>, two-way binding <code>[(ngModel)]</code>.</li>
<li>Control flow: <code>@if</code>, <code>@for (item of items; track item.id)</code>.</li>
<li><code>input()</code> / <code>output()</code> pass data in and out of a component.</li></ul>`,
      codeLang: 'ts',
      code: `@Component({
  selector: 'app-todo-list',
  standalone: true,
  template: \`
    <h2>{{ title }}</h2>
    @for (todo of todos(); track todo.id) {
      <li (click)="toggle(todo)" [class.done]="todo.done">{{ todo.text }}</li>
    }
  \`,
})
export class TodoListComponent {
  title = 'My todos';
  todos = signal([{ id: 1, text: 'Learn Angular', done: false }]);
  toggle(t: Todo) { this.todos.update(list => list.map(x => x.id === t.id ? { ...x, done: !x.done } : x)); }
}`,
      quiz: [
        Q('Which syntax binds a DOM event to a method?', ['[click]="save()"', '(click)="save()"', '{{ save() }}', '*click="save()"'], 1, 'Parentheses are event binding, square brackets are property binding.'),
        Q('What does [(ngModel)] provide?', ['One-way binding', 'Two-way binding between input and property', 'Routing', 'Dependency injection'], 1, 'The "banana in a box" syntax combines property and event binding.'),
        Q('Why use track in @for?', ['For animations only', 'To identify items so Angular reuses DOM nodes efficiently', 'To sort items', 'It is required for strings'], 1, 'Like React keys, tracking avoids re-creating DOM for unchanged items.'),
      ],
    },
    {
      id: 'angular-di', title: 'Services & dependency injection',
      body: `<p>Logic shared across components (API calls, state) lives in <b>services</b>. Angular’s <b>dependency injection</b> (DI) creates and provides them.</p>
<p><code>@Injectable({ providedIn: 'root' })</code> makes a singleton available app-wide. Components get it via <code>inject(MyService)</code> or a constructor parameter. DI makes code testable because tests can provide fakes.</p>`,
      codeLang: 'ts',
      code: `@Injectable({ providedIn: 'root' })
export class UserService {
  private http = inject(HttpClient);
  getUsers() { return this.http.get<User[]>('/api/users'); }
}

@Component({ selector: 'app-users', standalone: true, template: '...' })
export class UsersComponent {
  private users = inject(UserService);
  users$ = this.users.getUsers();
}`,
      quiz: [
        Q("What does providedIn: 'root' mean?", ['The service is created per component', 'A single shared instance for the whole app', 'It is only for the root component', 'It disables DI'], 1, 'Root-provided services are app-wide singletons and tree-shakable.'),
        Q('Main benefit of dependency injection?', ['Faster rendering', 'Loose coupling and easy testing with mock dependencies', 'Smaller CSS', 'Better SEO'], 1, 'Classes ask for what they need instead of constructing it.'),
        Q('Where should HTTP calls usually live?', ['In templates', 'In services', 'In CSS', 'In index.html'], 1, 'Components stay focused on presentation.'),
      ],
    },
    {
      id: 'angular-rxjs', title: 'RxJS, signals & change detection',
      body: `<p><b>RxJS Observables</b> model streams of values over time (HTTP responses, user input). Operators like <code>map</code>, <code>filter</code>, <code>switchMap</code>, <code>debounceTime</code> transform them. The <code>async</code> pipe subscribes and unsubscribes automatically.</p>
<p><b>Signals</b> (<code>signal</code>, <code>computed</code>, <code>effect</code>) are Angular’s newer, simpler reactive state; they let Angular update only what changed. Change detection checks components for updates; <code>OnPush</code> limits checks to input changes and events.</p>`,
      codeLang: 'ts',
      code: `search = new FormControl('');
results$ = this.search.valueChanges.pipe(
  debounceTime(300),
  distinctUntilChanged(),
  switchMap(q => this.api.search(q ?? '')),   // cancels the previous request
);

count = signal(0);
double = computed(() => this.count() * 2);`,
      quiz: [
        Q('Why use switchMap for a search box?', ['It merges all results', 'It cancels the previous inner request when a new value arrives', 'It retries failed requests', 'It sorts results'], 1, 'Only the latest search matters, so older requests are cancelled.'),
        Q('What does the async pipe do?', ['Makes code run in a worker', 'Subscribes to an Observable in the template and unsubscribes on destroy', 'Delays rendering', 'Caches HTTP'], 1, 'It avoids manual subscriptions and memory leaks.'),
        Q('What is a computed signal?', ['A signal that calls an API', 'A read-only signal derived from other signals, recalculated when they change', 'A timer', 'A form control'], 1, 'computed() memoizes a derived value.'),
      ],
    },
  ],
  interview: {
    topics: 'Angular components and templates, data binding, standalone components, dependency injection and services, RxJS Observables and operators, signals, change detection (OnPush), routing and guards, forms (reactive vs template-driven), and lifecycle hooks',
    questions: [
      IQ('Explain dependency injection in Angular.', 'inject|constructor;service;provider|providedin;singleton|instance;test', 'Angular’s injector creates and supplies dependencies (usually services) to classes that request them via inject() or constructors. Providers decide scope (root singleton or per component). It decouples code and makes testing with mocks easy.'),
      IQ('What is the difference between an Observable and a Promise?', 'multiple|stream;single|one value;lazy;cancel|unsubscribe;operator', 'A Promise resolves once and starts immediately; an Observable can emit many values over time, is lazy (starts on subscribe), can be cancelled by unsubscribing and has rich operators.'),
      IQ('Explain switchMap, mergeMap and concatMap.', 'switchmap|cancel;mergemap|parallel|concurrent;concatmap|order|sequence', 'All map values to inner Observables. switchMap cancels the previous inner one (search), mergeMap runs them concurrently, concatMap queues them and runs in order.'),
      IQ('How does change detection work, and what does OnPush do?', 'change detection|zone|check;onpush;input|immutable;signal|event', 'Angular checks component bindings after async events. With OnPush a component is only checked when an input reference changes, an event happens in it, an async pipe emits or a signal it reads changes — fewer checks, better performance.'),
      IQ('Reactive forms versus template-driven forms?', 'reactive|formcontrol|formgroup;template|ngmodel;validat;test|scal', 'Reactive forms define the model in TypeScript (FormGroup/FormControl), are explicit, synchronous and easy to test — best for complex forms. Template-driven forms use ngModel in the template, simpler for small forms.'),
      IQ('Name Angular lifecycle hooks and when you use them.', 'ngoninit;ngonchanges;ngondestroy;ngafterviewinit', 'ngOnChanges when inputs change, ngOnInit for initialisation after inputs are set, ngAfterViewInit when the view/children are ready, ngOnDestroy to clean up subscriptions and timers.'),
    ],
  },
});

addTrack({
  id: 'nextjs', name: 'Next.js', category: 'frontend', icon: 'Nx', color: '#9ca3af',
  blurb: 'The React framework for production: routing, server rendering and server components.',
  lessons: [
    {
      id: 'next-routing', title: 'App Router & file-based routing',
      body: `<p>Next.js maps folders in <code>app/</code> to URLs. A <code>page.tsx</code> file makes a route public; <code>layout.tsx</code> wraps child routes and persists between navigations.</p>
<ul><li>Dynamic segments: <code>app/blog/[slug]/page.tsx</code> → <code>/blog/hello</code>.</li>
<li>Special files: <code>loading.tsx</code> (Suspense fallback), <code>error.tsx</code> (error boundary), <code>not-found.tsx</code>.</li>
<li><code>&lt;Link&gt;</code> does client-side navigation with prefetching.</li></ul>`,
      codeLang: 'tsx',
      code: `// app/blog/[slug]/page.tsx
export default async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost(slug);
  return <article><h1>{post.title}</h1><p>{post.body}</p></article>;
}

// app/layout.tsx
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><Nav />{children}</body></html>;
}`,
      quiz: [
        Q('Which file makes a folder a publicly accessible route?', ['index.html', 'page.tsx', 'route.json', 'layout.tsx'], 1, 'Only folders with a page (or route handler) become URLs.'),
        Q('What URL does app/shop/[id]/page.tsx serve?', ['/shop', '/shop/[id] literally', '/shop/123 (any id)', '/id'], 2, 'Square brackets create a dynamic segment.'),
        Q('What is layout.tsx for?', ['Global CSS only', 'UI shared by child routes that keeps state across navigation', 'API routes', 'Tests'], 1, 'Layouts wrap pages and do not re-mount when you navigate between children.'),
      ],
    },
    {
      id: 'next-rendering', title: 'Server components & rendering strategies',
      body: `<p>In the App Router, pages and layouts are <b>React Server Components</b> by default. They run on the server, can fetch data directly, and keep their component code out of the browser bundle. Add <code>'use client'</code> at the top of a file for interactivity such as state, effects and event handlers.</p>
<p>Rendering strategies include <b>static</b> rendering ahead of time, <b>dynamic</b> rendering per request, and <b>incremental revalidation</b>, where a request after the revalidation interval can trigger regeneration. Choose per route based on data freshness.</p>`,
      codeLang: 'tsx',
      code: `// Server component: fetches on the server, cached and revalidated hourly
export default async function Products() {
  const res = await fetch('https://api.example.com/products', { next: { revalidate: 3600 } });
  const products = await res.json();
  return <ProductGrid products={products} />;
}

// components/LikeButton.tsx
'use client';
export function LikeButton() {
  const [liked, setLiked] = useState(false);
  return <button onClick={() => setLiked(!liked)}>{liked ? '♥' : '♡'}</button>;
}`,
      quiz: [
        Q("What does 'use client' do?", ['Runs the component only on the server', 'Marks a component (and its imports) to also run in the browser so it can be interactive', 'Disables SSR entirely', 'Enables API routes'], 1, 'Client components can use state, effects and event handlers.'),
        Q('Can a server component use useState?', ['Yes', 'No — it has no client-side interactivity', 'Only with TypeScript', 'Only in layouts'], 1, 'Hooks with state/effects require a client component.'),
        Q('Which strategy fits a product page that changes a few times a day?', ['Fully dynamic on every request', 'Static with time-based revalidation (ISR)', 'Client-only rendering', 'No caching ever'], 1, 'Revalidation keeps it fast while refreshing periodically.'),
      ],
    },
    {
      id: 'next-data', title: 'Route handlers, server actions & deployment',
      body: `<p><b>Route handlers</b> (<code>app/api/.../route.ts</code>) define HTTP endpoints with <code>GET</code>/<code>POST</code> functions. <b>Server Actions</b> (<code>'use server'</code>) let forms call server functions directly without writing an API.</p>
<p><b>Proxy</b> is the name for the request interception convention in Next.js 16. Use it for redirects and rewrites with narrow matchers, and enforce data access in server code. Deploy runtime features to a Node.js server or compatible hosting adapter. Keep private environment variables out of client bundles and responses.</p>`,
      codeLang: 'tsx',
      code: `// app/api/health/route.ts
export async function GET() {
  return Response.json({ ok: true });
}

// app/todos/actions.ts
'use server';
export async function addTodo(formData: FormData) {
  await db.todo.create({ data: { title: String(formData.get('title')) } });
  revalidatePath('/todos');
}`,
      quiz: [
        Q('Where do you put a GET endpoint at /api/health?', ['pages/health.js', 'app/api/health/route.ts', 'app/health/page.tsx', 'public/api/health'], 1, 'route.ts files export HTTP method handlers.'),
        Q('Which env variables are exposed to the browser?', ['All of them', 'Only those prefixed NEXT_PUBLIC_', 'None', 'Only in development'], 1, 'Everything else stays server-side — never put secrets in NEXT_PUBLIC_ vars.'),
        Q('What are Server Actions?', ['Browser extensions', 'Server functions called directly from components/forms', 'Cron jobs', 'CSS modules'], 1, "Marked with 'use server', they run on the server and can revalidate cached pages."),
      ],
    },
  ],
  interview: {
    topics: 'Next.js App Router and file-based routing, layouts, server and client components, rendering strategies, data fetching and caching, route handlers and server actions, Proxy, SEO and metadata, image optimisation, and deployment',
    questions: [
      IQ('What is the difference between SSR, SSG and ISR?', 'ssr|request|server-side;ssg|build|static;isr|revalidat;fresh|stale', 'SSR renders on every request (fresh, slower); SSG renders at build time (fast, can be stale); ISR serves static pages and regenerates them in the background after a revalidate interval.'),
      IQ('What are React Server Components and how do they differ from client components?', 'server;no javascript|bundle|smaller;fetch|data|database;use client|interactiv', 'Server components run only on the server, can access data directly and ship no JS to the browser. Client components (use client) hydrate in the browser and can use state, effects and events. Server components can render client components, not the other way via import.'),
      IQ('Why choose Next.js over a plain React single-page app?', 'seo;server render|ssr|performance;routing;api|full-stack|backend', 'It adds server rendering and static generation (better SEO and first load), file-based routing, built-in API routes/server actions, image and font optimisation and production defaults.'),
      IQ('How does caching and revalidation work for fetch in Next.js?', 'cache;revalidate;tag|path;no-store|dynamic', 'Server fetches can be cached; next.revalidate sets a time-based refresh, cache: no-store makes it dynamic, and revalidatePath/revalidateTag invalidate cached data on demand after mutations.'),
      IQ('What is Proxy used for in Next.js 16?', 'proxy|middleware;request|before;redirect|rewrite;matcher|header', 'Proxy runs before a matching request reaches its route and can redirect, rewrite or set headers. Use narrow matchers, and enforce access to sensitive resources in the relevant server code.'),
      IQ('How do you handle SEO in Next.js?', 'metadata|generatemetadata;title|description;sitemap|robots;server render|ssr|static', 'Use the Metadata API (static metadata or generateMetadata) for titles, descriptions and Open Graph tags, render content on the server, add sitemap.ts and robots.ts, and use semantic HTML and optimised images.'),
    ],
  },
});
