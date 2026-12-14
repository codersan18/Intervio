// JavaScript A–Z, part 2: OOP, advanced language features, async, the browser and professional practice.
addLessons('javascript', [
  {
    id: 'js-class-features', minutes: 9, title: 'Classes in depth: private fields, static members & inheritance',
    body: `<p>Classes are syntax on top of prototypes, but modern classes have features that plain functions don't.</p>
<h4>Members</h4>
<ul><li><b>Public fields</b> <code>count = 0;</code> are created on every instance before the constructor body runs.</li>
<li><b>Private fields and methods</b> <code>#balance</code> and <code>#validate()</code> are truly private: accessing them from outside is a SyntaxError. Check whether an object has one with <code>#balance in obj</code>.</li>
<li><b>Static</b> members belong to the class itself (<code>static create()</code>, <code>static count = 0</code>, <code>static { … }</code> initialisation blocks). They suit factories and shared counters.</li>
<li><b>Accessors</b> <code>get total()</code> and <code>set total(v)</code> look like properties but run code, which is useful for validation and computed values.</li></ul>
<h4>Inheritance</h4>
<ul><li><code>class Admin extends User</code>. In a subclass constructor, call <code>super(...)</code> <b>before</b> using <code>this</code>.</li>
<li>Override a method by redefining it, and call the parent version with <code>super.method()</code>. You can also extend built-ins: <code>class HttpError extends Error</code>.</li>
<li><code>instanceof</code> walks the prototype chain. JavaScript has no multiple inheritance; use <b>composition</b> or mixins (<code>const Serializable = Base =&gt; class extends Base { … }</code>).</li></ul>
<h4>Good to know</h4>
<p>Class bodies are always in strict mode. Classes aren't hoisted like functions (they're in the TDZ until declared). <code>typeof SomeClass</code> is <code>"function"</code>, and a class can't be called without <code>new</code>. JavaScript has no <code>abstract</code> keyword; throw in the base method, or check <code>new.target</code> in the constructor.</p>`,
    code: `class Shape {
  static #created = 0;
  constructor(name) {
    if (new.target === Shape) throw new TypeError("Shape is abstract");
    this.name = name;
    Shape.#created++;
  }
  area() { throw new Error("not implemented"); }
  toString() { return this.name + " (" + this.area().toFixed(1) + ")"; }
  static get created() { return Shape.#created; }
}
class Circle extends Shape {
  #r;
  constructor(r) { super("circle"); this.#r = r; }
  area() { return Math.PI * this.#r ** 2; }
}
console.log(String(new Circle(2)), Shape.created);
try { new Shape("x"); } catch (e) { console.log(e.message); }`,
    exercise: EX('Complete <code>BankAccount</code>: a private <code>#balance</code> starting at 0; <code>deposit(amount)</code> and <code>withdraw(amount)</code>, both returning <code>this</code> so calls can be chained; <code>withdraw</code> throws <code>new Error("Insufficient funds")</code> if the amount is larger than the balance; a getter <code>balance</code>; and a static <code>count</code> of created accounts.',
      `class BankAccount {
  // your code here
  constructor(owner) {
    this.owner = owner;
  }
}

const a = new BankAccount("Ada");
a.deposit(100).withdraw(30);
console.log(a.owner, a.balance);
try { a.withdraw(500); } catch (e) { console.log(e.message); }
new BankAccount("Linus");
console.log(BankAccount.count, Object.keys(a));
`,
      `class BankAccount {
  static count = 0;
  #balance = 0;
  constructor(owner) {
    this.owner = owner;
    BankAccount.count++;
  }
  deposit(amount) {
    this.#balance += amount;
    return this;
  }
  withdraw(amount) {
    if (amount > this.#balance) throw new Error("Insufficient funds");
    this.#balance -= amount;
    return this;
  }
  get balance() { return this.#balance; }
}

const a = new BankAccount("Ada");
a.deposit(100).withdraw(30);
console.log(a.owner, a.balance);
try { a.withdraw(500); } catch (e) { console.log(e.message); }
new BankAccount("Linus");
console.log(BankAccount.count, Object.keys(a));`, 'Ada 70\nInsufficient funds\n2 ["owner"]'),
    quiz: [
      Q('What does this print?', ['true false', 'true true', 'false false', 'SyntaxError'], 0, '`#x in obj` checks whether the object has that private field.', 'class A {\n  #x = 1;\n  static has(o) { return #x in o; }\n}\nconsole.log(A.has(new A()), A.has({}));'),
      Q('What does this print?', ['2', '0', '1', 'undefined'], 0, 'Static fields live on the class and are shared.', 'class A {\n  static n = 0;\n  constructor() { A.n++; }\n}\nnew A(); new A();\nconsole.log(A.n);'),
      Q('What does this print?', ['... woof', 'woof', '...', 'TypeError'], 0, 'super.speak() calls the parent implementation.', 'class Animal { speak() { return "..."; } }\nclass Dog extends Animal {\n  speak() { return super.speak() + " woof"; }\n}\nconsole.log(new Dog().speak());'),
      Q('What does this print?', ['function', 'class', 'object', 'undefined'], 0, 'Classes are special functions.', 'console.log(typeof class {});'),
      Q('What must a subclass constructor do before using `this`?', ['Nothing', 'Call super(...)', 'Call this.init()', 'Return an object'], 1, 'Otherwise a ReferenceError is thrown.'),
    ],
  },
  {
    id: 'js-iterators', minutes: 8, title: 'Symbols & the iteration protocol',
    body: `<h4>Symbols</h4>
<ul><li><code>Symbol("desc")</code> creates a <b>unique</b> value; two symbols with the same description are different.</li>
<li>Used as property keys, symbols never clash with string keys, and they are skipped by <code>Object.keys</code>, <code>for…in</code> and <code>JSON.stringify</code>. Read them with <code>Object.getOwnPropertySymbols</code>.</li>
<li><code>Symbol.for("app.id")</code> uses a global registry, so the same key gives the same symbol everywhere.</li>
<li><b>Well-known symbols</b> customise language behaviour: <code>Symbol.iterator</code> (for…of), <code>Symbol.asyncIterator</code> (for await), <code>Symbol.toPrimitive</code> (type conversion), <code>Symbol.hasInstance</code> (instanceof) and <code>Symbol.toStringTag</code>.</li></ul>
<h4>The iteration protocol</h4>
<ul><li>An <b>iterator</b> is an object with a <code>next()</code> method that returns <code>{ value, done }</code>.</li>
<li>An <b>iterable</b> is an object with a <code>[Symbol.iterator]()</code> method that returns an iterator.</li>
<li>Built-in iterables: arrays, strings (by code point), Map, Set, <code>arguments</code>, NodeList and generators. Plain objects are <b>not</b> iterable; use <code>Object.entries(obj)</code>.</li>
<li>Anything iterable works with <code>for…of</code>, spread <code>[...x]</code>, destructuring, <code>Array.from</code>, <code>new Map(x)</code>, <code>Promise.all</code> and <code>yield*</code>.</li>
<li>Iterators are <b>lazy</b>: values are produced on demand, so a sequence can even be infinite. Modern engines add iterator helpers such as <code>iterator.map().filter().take(5).toArray()</code>.</li></ul>`,
    code: `const id = Symbol("id");
const user = { name: "Ada", [id]: 42 };
console.log(Object.keys(user), user[id], JSON.stringify(user));

const it = "hi!"[Symbol.iterator]();
console.log(it.next(), it.next(), it.next(), it.next());

const money = {
  amount: 9.5,
  [Symbol.toPrimitive](hint) { return hint === "number" ? this.amount : "$" + this.amount.toFixed(2); },
};
console.log(+money, String(money));`,
    exercise: EX('Make <code>Range</code> iterable by adding a <code>[Symbol.iterator]()</code> method that returns an iterator object with <code>next()</code>. It should yield <code>start</code>, <code>start + step</code> … up to and including <code>end</code>.',
      `class Range {
  constructor(start, end, step = 1) {
    this.start = start;
    this.end = end;
    this.step = step;
  }
  // add [Symbol.iterator]() here
}

const r = new Range(1, 10, 3);
console.log([...r]);
let sum = 0;
for (const n of r) sum += n;
console.log(sum);
`,
      `class Range {
  constructor(start, end, step = 1) {
    this.start = start;
    this.end = end;
    this.step = step;
  }
  [Symbol.iterator]() {
    let current = this.start;
    const { end, step } = this;
    return {
      next() {
        if (current > end) return { value: undefined, done: true };
        const value = current;
        current += step;
        return { value, done: false };
      },
    };
  }
}

const r = new Range(1, 10, 3);
console.log([...r]);
let sum = 0;
for (const n of r) sum += n;
console.log(sum);`, '[1,4,7,10]\n22'),
    quiz: [
      Q('What does this print?', ['false true', 'true true', 'false false', 'true false'], 0, 'Every Symbol() is unique; Symbol.for shares symbols through a registry.', 'console.log(Symbol("id") === Symbol("id"), Symbol.for("id") === Symbol.for("id"));'),
      Q('What does this print?', ['["visible"] {"visible":2}', '["visible","secret"] {"visible":2}', '[] {}', '["visible"] {"visible":2,"secret":1}'], 0, 'Symbol keys are skipped by Object.keys and JSON.stringify.', 'const s = Symbol("secret");\nconst o = { [s]: 1, visible: 2 };\nconsole.log(Object.keys(o), JSON.stringify(o));'),
      Q('What does this print?', ['{"value":20,"done":false} {"done":true}', '{"value":10,"done":false} {"value":20,"done":false}', '20 undefined', '{"value":20,"done":true} {"done":true}'], 0, 'The first next() returned 10; after 20 the iterator is done (value undefined is dropped by JSON).', 'const it = [10, 20][Symbol.iterator]();\nit.next();\nconsole.log(it.next(), it.next());'),
      Q('What makes an object iterable?', ['Having a length property', 'A [Symbol.iterator]() method that returns an iterator', 'Extending Array', 'Having a next() method only'], 1, 'next() belongs to the iterator; [Symbol.iterator] belongs to the iterable.'),
      Q('Which of these is NOT iterable by default?', ['A string', 'A Map', 'A plain object {}', 'A Set'], 2, 'Use Object.keys/values/entries to iterate an object.'),
    ],
  },
  {
    id: 'js-generators', minutes: 8, title: 'Generators & lazy sequences',
    body: `<p>A <b>generator function</b> (<code>function*</code>) can pause and resume. Calling it does not run the body; it returns a <b>generator object</b>, which is both an iterator and an iterable.</p>
<ul><li><code>yield value</code> pauses and hands out a value. <code>gen.next()</code> resumes until the next <code>yield</code>.</li>
<li><code>return x</code> finishes with <code>{ value: x, done: true }</code>. That value is <i>not</i> included by <code>for…of</code> or spread.</li>
<li><code>gen.next(input)</code> sends a value back in as the result of the paused <code>yield</code>. <code>gen.return()</code> and <code>gen.throw(err)</code> stop the generator from outside, and <code>finally</code> blocks still run.</li>
<li><code>yield* otherIterable</code> delegates to another generator or iterable.</li>
<li>Generators make <b>lazy</b> and <b>infinite</b> sequences easy: values are computed only when asked for.</li></ul>
<h4>Async generators</h4>
<p><code>async function*</code> can <code>await</code> inside and <code>yield</code> values over time; consume them with <code>for await (const item of gen())</code>. They're a great fit for paginated APIs and streams (Node streams and <code>ReadableStream</code> are async iterables).</p>
<p>Typical uses: ID generators, pagination, tree traversal, pipelines that process large data step by step, and making classes iterable (<code>*[Symbol.iterator]() { … }</code>).</p>`,
    code: `function* idGenerator(prefix) {
  let n = 1;
  while (true) yield prefix + "-" + n++;
}
const ids = idGenerator("order");
console.log(ids.next().value, ids.next().value);

function* walk(tree) {
  yield tree.name;
  for (const child of tree.children ?? []) yield* walk(child);
}
const tree = { name: "root", children: [{ name: "a", children: [{ name: "a1" }] }, { name: "b" }] };
console.log([...walk(tree)]);

async function* pages() {
  for (let page = 1; page <= 3; page++) yield ["item" + page];   // imagine await fetch(...)
}
for await (const items of pages()) console.log(items);`,
    exercise: EX('Write an infinite generator <code>fibonacci()</code> (0, 1, 1, 2, 3 …) and a generator <code>take(iterable, n)</code> that yields only the first <code>n</code> values. The program should print the first 8 Fibonacci numbers.',
      `function* fibonacci() {
  // your code here
}
function* take(iterable, n) {
  // your code here
}

console.log([...take(fibonacci(), 8)]);
`,
      `function* fibonacci() {
  let [a, b] = [0, 1];
  while (true) {
    yield a;
    [a, b] = [b, a + b];
  }
}
function* take(iterable, n) {
  if (n <= 0) return;
  for (const value of iterable) {
    yield value;
    if (--n === 0) return;
  }
}

console.log([...take(fibonacci(), 8)]);`, '[0,1,1,2,3,5,8,13]'),
    quiz: [
      Q('What does this print?', ['[1,2]', '[1,2,3]', '[3]', '[]'], 0, 'The return value is not part of iteration.', 'function* g() { yield 1; yield 2; return 3; }\nconsole.log([...g()]);'),
      Q('What does this print?', ['got 42', 'got undefined', 'got 1', 'nothing'], 0, 'The value passed to the second next() becomes the result of the paused yield.', 'function* g() {\n  const x = yield 1;\n  console.log("got", x);\n}\nconst it = g();\nit.next();\nit.next(42);'),
      Q('What does this print?', ['[1,"a","b"]', '[1,{}]', '[1,"ab"]', '[1]'], 0, 'yield* delegates to the inner generator.', 'function* inner() { yield "a"; yield "b"; }\nfunction* outer() { yield 1; yield* inner(); }\nconsole.log([...outer()]);'),
      Q('What does this print?', ['3', '0', '12', 'TypeError'], 0, 'for await consumes an async generator.', 'async function* nums() { yield 1; yield 2; }\nlet sum = 0;\nfor await (const n of nums()) sum += n;\nconsole.log(sum);'),
      Q('What is the main advantage of generators for large or infinite data?', ['They are faster than loops', 'Lazy evaluation: values are computed only when requested', 'They run in parallel', 'They use less syntax'], 1, 'Only what you consume is computed.'),
    ],
  },
  {
    id: 'js-proxy-reflect', minutes: 7, title: 'Proxy & Reflect (metaprogramming)',
    body: `<p>A <b>Proxy</b> wraps an object and intercepts operations on it through <b>traps</b>: <code>new Proxy(target, handler)</code>.</p>
<ul><li>Common traps: <code>get</code>, <code>set</code>, <code>has</code> (the <code>in</code> operator), <code>deleteProperty</code>, <code>ownKeys</code>, <code>apply</code> (function calls) and <code>construct</code> (<code>new</code>).</li>
<li>A <code>set</code> trap must return <code>true</code> for success; in strict mode, returning <code>false</code> throws a TypeError.</li>
<li><b>Reflect</b> has one method per trap (<code>Reflect.get</code>, <code>Reflect.set</code>, <code>Reflect.has</code> …) that performs the default behaviour. Calling it from your trap keeps the normal semantics.</li></ul>
<h4>Use cases</h4>
<ul><li>Validation and type checks on assignment.</li>
<li>Default values for missing properties, and negative array indexes.</li>
<li>Logging, tracing and access control.</li>
<li><b>Reactivity</b>: Vue 3 and MobX track reads and writes through proxies and re-render when data changes.</li>
<li>Mocks in tests, and API clients like <code>api.users.get()</code> built dynamically.</li></ul>
<p>Downsides: proxies are slower than plain objects, harder to debug, and the identity of a proxy differs from its target (<code>proxy !== target</code>). Private class fields don't work through a proxy.</p>`,
    code: `const negativeIndex = arr => new Proxy(arr, {
  get(target, key, receiver) {
    const i = Number(key);
    if (Number.isInteger(i) && i < 0) key = String(target.length + i);
    return Reflect.get(target, key, receiver);
  },
});
const letters = negativeIndex(["a", "b", "c"]);
console.log(letters[-1], letters[0], letters.length);

const reactive = (obj, onChange) => new Proxy(obj, {
  set(target, key, value) {
    const old = target[key];
    const ok = Reflect.set(target, key, value);
    if (old !== value) onChange(key, old, value);
    return ok;
  },
});
const state = reactive({ count: 0 }, (k, a, b) => console.log(k, a, "→", b));
state.count++;
state.count = 1;   // unchanged: no log`,
    exercise: EX('Write <code>withDefault(obj, fallback)</code>, which returns a Proxy that gives <code>fallback</code> for missing properties. Then make <code>person</code> a Proxy whose <code>set</code> trap throws <code>new TypeError("age must be a number")</code> when <code>age</code> is set to a non-number, and otherwise stores the value with <code>Reflect.set</code>.',
      `function withDefault(obj, fallback) {
  // your code here
}
const person = {}; // make this a validating Proxy

const scores = withDefault({ ada: 10 }, 0);
console.log(scores.ada, scores.linus);
person.age = 36;
try { person.age = "old"; } catch (e) { console.log(e.message); }
console.log(person.age);
`,
      `function withDefault(obj, fallback) {
  return new Proxy(obj, {
    get: (target, key) => (key in target ? target[key] : fallback),
  });
}
const person = new Proxy({}, {
  set(target, key, value) {
    if (key === "age" && typeof value !== "number") throw new TypeError("age must be a number");
    return Reflect.set(target, key, value);
  },
});

const scores = withDefault({ ada: 10 }, 0);
console.log(scores.ada, scores.linus);
person.age = 36;
try { person.age = "old"; } catch (e) { console.log(e.message); }
console.log(person.age);`, '10 0\nage must be a number\n36'),
    quiz: [
      Q('What does this print?', ['HELLO', 'hello', 'undefined', 'TypeError'], 0, 'The get trap receives the property name and returns whatever it likes.', 'const p = new Proxy({}, { get: (t, k) => k.toUpperCase() });\nconsole.log(p.hello);'),
      Q('What does this print?', ['["a","b"]', '["a"]', '[]', '["b"]'], 0, 'Every property read goes through the get trap, even for missing properties.', 'const log = [];\nconst p = new Proxy({ a: 1 }, {\n  get(t, k) { log.push(k); return Reflect.get(t, k); },\n});\np.a; p.b;\nconsole.log(log);'),
      Q('Which framework uses Proxy for its reactivity system?', ['Vue 3', 'jQuery', 'Express', 'Lodash'], 0, 'Vue 2 used Object.defineProperty getters/setters instead.'),
      Q('What is Reflect for?', ['Reflecting arrays', 'Calling the default behaviour of each operation, matching the Proxy traps', 'Deep cloning', 'Type checking'], 1, 'Reflect.set(target, key, value) performs a normal assignment.'),
    ],
  },
  {
    id: 'js-modules', minutes: 8, title: 'Modules: import, export & bundling',
    body: `<p>Modules split code into files with their own scope. <b>ES modules</b> (ESM) are the standard and work in browsers and Node.js.</p>
<h4>Exporting</h4>
<ul><li>Named exports: <code>export const PI = 3.14;</code>, <code>export function area() {}</code>, or <code>export { a, b as beta };</code>. A module can have many.</li>
<li>Default export: <code>export default class Cart {}</code>, at most one per module. Many teams prefer named exports because they keep names consistent and work better with refactoring tools.</li>
<li>Re-exporting: <code>export * from "./math.js"</code> and <code>export { x } from "./x.js"</code> build "barrel" files.</li></ul>
<h4>Importing</h4>
<ul><li><code>import Cart, { PI, area as getArea } from "./shop.js";</code> and <code>import * as math from "./math.js";</code></li>
<li>Imports are <b>hoisted</b> and <b>read-only live bindings</b>: you see the exporting module's current value, but can't reassign it.</li>
<li><b>Dynamic import</b> <code>const mod = await import("./chart.js")</code> loads code on demand (code splitting, lazy routes).</li>
<li>Module code runs <b>once</b> (it's cached), is always strict mode, and its top-level variables are not global. <b>Top-level await</b> is allowed.</li></ul>
<h4>In the browser and in Node</h4>
<ul><li>Browser: <code>&lt;script type="module" src="app.js"&gt;</code> (deferred by default), or an import map to map bare names like <code>"lodash"</code> to URLs.</li>
<li>Node: ESM when the file ends in <code>.mjs</code> or <code>package.json</code> has <code>"type": "module"</code>. Older code uses <b>CommonJS</b> (<code>require()</code> / <code>module.exports</code>), which is synchronous, dynamic and copies values.</li>
<li><b>Bundlers</b> (Vite, webpack, esbuild, Rollup) combine modules for production, remove unused exports (<b>tree shaking</b>, which needs static ESM imports) and split code into chunks.</li>
<li>Circular imports are possible but fragile: a binding may still be in the TDZ when it is first used.</li></ul>`,
    code: `// math.js
export const PI = 3.14159;
export function circleArea(r) { return PI * r * r; }
export default function round(n, d = 2) { return Math.round(n * 10 ** d) / 10 ** d; }

// app.js
import round, { circleArea } from "./math.js";
console.log(round(circleArea(2)));

// load a heavy module only when needed
button.addEventListener("click", async () => {
  const { renderChart } = await import("./chart.js");
  renderChart(data);
});`,
    quiz: [
      Q('How many default exports can a module have?', ['Unlimited', 'One at most', 'Exactly one', 'None'], 1, 'Named exports are unlimited.'),
      Q('Which syntax imports a default export and a named export together?', ['import { Cart, PI } from "./shop.js"', 'import Cart, { PI } from "./shop.js"', 'import * Cart, PI from "./shop.js"', 'require("./shop.js").Cart'], 1, 'The default import comes first, outside the braces.'),
      Q('What does dynamic import() return?', ['The module synchronously', 'A promise for the module namespace object', 'A string', 'A worker'], 1, 'Use it for code splitting and lazy loading.'),
      Q('Why does tree shaking work better with ES modules than with CommonJS?', ['ESM is newer', 'ESM imports and exports are static, so unused exports can be detected at build time', 'CommonJS is slower', 'ESM has no default exports'], 1, 'require() can be called dynamically, which bundlers cannot analyse reliably.'),
      Q('How do you enable ES modules in a Node.js project?', ['Add "type": "module" to package.json (or use .mjs files)', 'npm install esm-loader is required', 'Rename files to .esm', 'It is impossible'], 0, 'Then import/export works natively.'),
      Q('What are imported bindings in ES modules?', ['Copies of the values', 'Read-only live bindings to the exporting module’s variables', 'Global variables', 'Writable references'], 1, 'If the exporter updates the variable, importers see the new value.'),
    ],
  },
  {
    id: 'js-promise-patterns', minutes: 10, title: 'Promise combinators, cancellation & error handling',
    body: `<h4>Promise basics recap</h4>
<p>A promise is <i>pending</i>, then <i>fulfilled</i> or <i>rejected</i> (settled exactly once). <code>.then</code> returns a <b>new</b> promise, so chains pass values (and errors) along. A <code>throw</code> inside <code>.then</code> becomes a rejection, and <code>.catch</code> handles every earlier error in the chain. <code>.finally</code> runs either way.</p>
<h4>The combinators</h4>
<ul><li><code>Promise.all(ps)</code>: all values in order; <b>rejects as soon as one rejects</b> (fail-fast).</li>
<li><code>Promise.allSettled(ps)</code>: waits for everything; gives <code>{ status: "fulfilled", value }</code> or <code>{ status: "rejected", reason }</code> for each.</li>
<li><code>Promise.race(ps)</code>: settles like the first promise to settle (useful for timeouts).</li>
<li><code>Promise.any(ps)</code>: the first <i>fulfilled</i> value; rejects with an <code>AggregateError</code> only if all reject.</li>
<li><code>Promise.withResolvers()</code> (ES2024) returns <code>{ promise, resolve, reject }</code>.</li></ul>
<h4>Parallel vs sequential</h4>
<p><code>await a(); await b();</code> runs one after the other. Start both first and then await (<code>await Promise.all([a(), b()])</code>) to run them in parallel. For many tasks, limit concurrency (a worker pool, or the p-limit package) instead of firing thousands of requests at once.</p>
<h4>Robust async code</h4>
<ul><li><b>Timeouts</b>: race against a timer, or use <code>AbortSignal.timeout(ms)</code> with fetch.</li>
<li><b>Cancellation</b>: <code>const controller = new AbortController(); fetch(url, { signal: controller.signal }); controller.abort();</code></li>
<li><b>Retry</b> with exponential backoff (100 ms, 200 ms, 400 ms…) for flaky network calls.</li>
<li>Always handle rejections. An <b>unhandled rejection</b> is logged in browsers and crashes Node.js by default. Don't forget <code>await</code> (or <code>return</code>) inside <code>try</code>, or the catch won't see the error.</li></ul>`,
    code: `const sleep = ms => new Promise(r => setTimeout(r, ms));

async function retry(fn, attempts = 3, delay = 10) {
  for (let i = 1; ; i++) {
    try {
      return await fn(i);
    } catch (err) {
      if (i >= attempts) throw err;
      console.log("attempt", i, "failed:", err.message);
      await sleep(delay * 2 ** (i - 1));
    }
  }
}
const flaky = async attempt => {
  if (attempt < 3) throw new Error("network");
  return "data";
};
console.log(await retry(flaky));`,
    exercise: EX('Implement <code>withTimeout(promise, ms)</code>, which rejects with <code>new Error("Timeout")</code> if the promise doesn’t settle within <code>ms</code> (use <code>Promise.race</code>). The program then runs two tasks with <code>Promise.allSettled</code> and one <code>Promise.all</code>.',
      `const delay = (ms, value) => new Promise(resolve => setTimeout(() => resolve(value), ms));

function withTimeout(promise, ms) {
  // your code here
  return promise;
}

const results = await Promise.allSettled([withTimeout(delay(10, "fast"), 50), withTimeout(delay(100, "slow"), 50)]);
console.log(results.map(r => r.status === "fulfilled" ? r.value : r.reason.message));
console.log(await Promise.all([delay(5, 1), delay(1, 2), 3]));
`,
      `const delay = (ms, value) => new Promise(resolve => setTimeout(() => resolve(value), ms));

function withTimeout(promise, ms) {
  const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout")), ms));
  return Promise.race([promise, timeout]);
}

const results = await Promise.allSettled([withTimeout(delay(10, "fast"), 50), withTimeout(delay(100, "slow"), 50)]);
console.log(results.map(r => r.status === "fulfilled" ? r.value : r.reason.message));
console.log(await Promise.all([delay(5, 1), delay(1, 2), 3]));`, '["fast","Timeout"]\n[1,2,3]'),
    quiz: [
      Q('What does this print?', ['["fulfilled","rejected"]', '[1,"x"]', 'Error: x', '["fulfilled","fulfilled"]'], 0, 'allSettled never rejects; it reports each outcome.', 'const r = await Promise.allSettled([Promise.resolve(1), Promise.reject(new Error("x"))]);\nconsole.log(r.map(x => x.status));'),
      Q('What does this print?', ['boom', '[1,"boom"]', '1', 'nothing'], 0, 'Promise.all rejects as soon as one promise rejects.', 'try {\n  await Promise.all([Promise.resolve(1), Promise.reject(new Error("boom"))]);\n} catch (e) {\n  console.log(e.message);\n}'),
      Q('What does this print?', ['2', '1', 'AggregateError', '[1,2]'], 0, 'Promise.any resolves with the first fulfilled value.', 'console.log(await Promise.any([Promise.reject(1), Promise.resolve(2)]));'),
      Q('What does this print?', ['["sync","then"]', '["then","sync"]', '["sync"]', '["then"]'], 0, '.then callbacks always run asynchronously, after the current synchronous code.', 'const order = [];\nconst p = Promise.resolve().then(() => order.push("then"));\norder.push("sync");\nawait p;\nconsole.log(order);'),
      Q('How do you run two independent requests in parallel?', ['await a(); await b();', 'await Promise.all([a(), b()])', 'a().then(b)', 'for await (const x of [a, b])'], 1, 'Both start immediately; the await waits for both.'),
      Q('What is AbortController used for?', ['Stopping the event loop', 'Cancelling fetch requests and other abortable async work', 'Catching errors', 'Throttling'], 1, 'Pass controller.signal to fetch, then call controller.abort().'),
    ],
  },
  {
    id: 'js-events', exampleRuns: false, minutes: 8, title: 'Events in depth: propagation, delegation & custom events',
    body: `<h4>Listening</h4>
<p><code>el.addEventListener(type, handler, options)</code>. The options are <code>{ once: true }</code> (auto-remove after the first call), <code>{ passive: true }</code> (promises not to call <code>preventDefault</code>, which makes scrolling smoother), <code>{ capture: true }</code> and <code>{ signal }</code> (remove the listener with an AbortController). <code>removeEventListener</code> needs the <b>same function reference</b>, so anonymous functions can't be removed.</p>
<h4>The event object</h4>
<ul><li><code>event.target</code> is the element that started the event; <code>event.currentTarget</code> is the element whose listener is running.</li>
<li><code>event.preventDefault()</code> cancels the browser's default action (following a link, submitting a form). <code>event.stopPropagation()</code> stops the event travelling further.</li>
<li>Common types: <code>click</code>, <code>input</code>/<code>change</code>, <code>submit</code>, <code>keydown</code> (<code>event.key</code>), <code>pointerdown</code>/<code>pointermove</code>, <code>focus</code>/<code>blur</code> (these two don't bubble; <code>focusin</code>/<code>focusout</code> do), <code>scroll</code>, <code>resize</code>, <code>DOMContentLoaded</code>, <code>load</code>.</li></ul>
<h4>Propagation</h4>
<p>Events travel in three phases: <b>capture</b> (window down to the target), <b>target</b>, then <b>bubble</b> (back up to window). Listeners run in the bubble phase by default.</p>
<h4>Event delegation</h4>
<p>Attach <b>one</b> listener to a parent and check <code>event.target.closest(".item")</code>. This works for items added later and uses less memory than one listener per item.</p>
<h4>Custom events</h4>
<p><code>el.dispatchEvent(new CustomEvent("cart:add", { detail: { id }, bubbles: true }))</code>. <code>EventTarget</code> also works outside the DOM (in workers and Node.js) as a lightweight event bus.</p>`,
    code: `// Event delegation: one listener for every current and future <li>
document.querySelector("#todo-list").addEventListener("click", (event) => {
  const item = event.target.closest("li");
  if (!item) return;
  if (event.target.matches(".delete")) item.remove();
  else item.classList.toggle("done");
});

// Cancel the default form submission and handle it in JavaScript
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  console.log(data);
});`,
    exercise: EX('Build a tiny event bus with <code>EventTarget</code>. Add listener A, which pushes <code>"A:" + e.detail.id</code> into <code>log</code> every time, and listener B, which pushes <code>"B:" + e.detail.id</code> only <b>once</b> (use the <code>once</code> option). Then dispatch two <code>CustomEvent("order")</code> events with ids 1 and 2.',
      `const bus = new EventTarget();
const log = [];
// add the listeners and dispatch the events here

console.log(log);
`,
      `const bus = new EventTarget();
const log = [];
bus.addEventListener("order", e => log.push("A:" + e.detail.id));
bus.addEventListener("order", e => log.push("B:" + e.detail.id), { once: true });
bus.dispatchEvent(new CustomEvent("order", { detail: { id: 1 } }));
bus.dispatchEvent(new CustomEvent("order", { detail: { id: 2 } }));
console.log(log);`, '["A:1","B:1","A:2"]'),
    quiz: [
      Q('What is the difference between event.target and event.currentTarget?', ['None', 'target is where the event started; currentTarget is the element whose listener is running', 'currentTarget is always window', 'target is the parent'], 1, 'They differ when the event bubbled up from a child.'),
      Q('In what order do the event phases happen?', ['Bubble, target, capture', 'Capture, target, bubble', 'Target, bubble, capture', 'Only bubble'], 1, 'Listeners default to the bubble phase.'),
      Q('What is event delegation?', ['Passing events to a worker', 'One listener on a parent that handles events from its children through bubbling', 'Copying events', 'Throttling events'], 1, 'It also covers elements added later.'),
      Q('Why can’t you remove this listener?', ['removeEventListener does not exist', 'Two separate anonymous functions are different references', 'Click events cannot be removed', 'It needs { once: true }'], 1, 'Keep a reference to the function, or use an AbortController signal.', 'btn.addEventListener("click", () => save());\nbtn.removeEventListener("click", () => save());'),
      Q('What does preventDefault() do on a submit event?', ['Stops bubbling', 'Stops the browser from submitting the form and reloading the page', 'Removes the form', 'Validates the form'], 1, 'stopPropagation is the one that stops bubbling.'),
    ],
  },
  {
    id: 'js-fetch', exampleRuns: false, minutes: 8, title: 'fetch, HTTP & working with APIs',
    body: `<p><code>fetch(url, options)</code> sends HTTP requests and returns a promise for a <code>Response</code>.</p>
<h4>Making requests</h4>
<ul><li>GET is the default. For other methods: <code>fetch(url, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: JSON.stringify(data) })</code>.</li>
<li>Read the body once, with <code>response.json()</code>, <code>.text()</code>, <code>.blob()</code> or <code>.formData()</code>. Each returns a promise.</li>
<li><b>fetch only rejects on network failure.</b> HTTP errors such as 404 or 500 still resolve, so always check <code>response.ok</code> (status 200–299) or <code>response.status</code>.</li>
<li><code>credentials: "include"</code> sends cookies cross-origin. <code>signal</code> enables cancellation and timeouts (<code>AbortSignal.timeout(5000)</code>).</li>
<li>Uploads: pass a <code>FormData</code> body; the browser then sets the multipart Content-Type itself.</li></ul>
<h4>URLs and query strings</h4>
<p>Never glue query strings together by hand. Use <code>new URL(path, base)</code> and <code>url.searchParams.set("q", text)</code>, which handle encoding correctly. <code>URLSearchParams</code> also parses existing query strings.</p>
<h4>CORS</h4>
<p>Browsers block cross-origin responses unless the server allows them with <code>Access-Control-Allow-Origin</code>. Non-simple requests (JSON bodies, custom headers) send an <b>OPTIONS preflight</b> first. CORS is enforced by the browser and is configured on the server, not in fetch.</p>
<h4>Status codes to know</h4>
<p>200 OK, 201 Created, 204 No Content, 301/302 redirects, 304 Not Modified, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 409 Conflict, 422 Unprocessable, 429 Too Many Requests, 500 Internal Server Error, 503 Service Unavailable.</p>`,
    code: `async function api(path, { method = "GET", body, timeout = 8000 } = {}) {
  const res = await fetch(new URL(path, "https://api.example.com"), {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(timeout),
  });
  if (!res.ok) throw new Error("HTTP " + res.status + " for " + path);
  return res.status === 204 ? null : res.json();
}

const users = await api("/users?active=true");
const created = await api("/users", { method: "POST", body: { name: "Ada" } });`,
    exercise: EX('Write <code>buildUrl(base, params)</code>, which returns the URL string with every entry of <code>params</code> added as a query parameter (use <code>URL</code> and <code>searchParams</code>, so values are encoded). Then print the value of <code>sort</code> from the query string <code>"page=2&amp;sort=price"</code> using <code>URLSearchParams</code>.',
      `function buildUrl(base, params) {
  // your code here
}

console.log(buildUrl("https://api.example.com/search", { q: "js books", page: 2 }));
// print the sort value from "page=2&sort=price"
`,
      `function buildUrl(base, params) {
  const url = new URL(base);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  return url.toString();
}

console.log(buildUrl("https://api.example.com/search", { q: "js books", page: 2 }));
console.log(new URLSearchParams("page=2&sort=price").get("sort"));`, 'https://api.example.com/search?q=js+books&page=2\nprice'),
    quiz: [
      Q('Does fetch reject when the server responds with 404?', ['Yes', 'No — it resolves; check response.ok', 'Only for GET', 'Only in Node.js'], 1, 'It only rejects on network errors or aborts.'),
      Q('What does this print?', ['shop.example 2', 'https://shop.example 2', 'shop.example page=2', 'items 2'], 0, 'URL parses every part of the address for you.', 'const u = new URL("https://shop.example/items?page=2&sort=price");\nconsole.log(u.hostname, u.searchParams.get("page"));'),
      Q('Which header tells the server the request body is JSON?', ['Accept: application/json', 'Content-Type: application/json', 'Body-Type: json', 'X-JSON: true'], 1, 'Accept says which response format you want.'),
      Q('Who enforces CORS?', ['The server', 'The browser, based on the response headers the server sends', 'fetch options', 'DNS'], 1, 'Server-to-server requests are not affected by CORS.'),
      Q('Which status code means "too many requests"?', ['403', '409', '429', '503'], 2, 'Respect the Retry-After header.'),
    ],
  },
  {
    id: 'js-browser-apis', minutes: 8, title: 'Browser APIs: storage, timers, observers & workers',
    body: `<h4>Storage</h4>
<ul><li><code>localStorage</code> (kept until cleared) and <code>sessionStorage</code> (per tab): synchronous, strings only (use <code>JSON.stringify</code>), about 5 MB per origin, and readable by any script on the page, so <b>never store tokens or secrets there</b>.</li>
<li><b>Cookies</b> are sent with every request. Set them on the server with <code>HttpOnly</code> (not readable from JavaScript), <code>Secure</code> and <code>SameSite</code>.</li>
<li><b>IndexedDB</b>: an asynchronous, transactional database for large structured data and offline apps (often used through a wrapper like idb). The <b>Cache API</b> stores HTTP responses for service workers and PWAs.</li></ul>
<h4>Timers and rendering</h4>
<ul><li><code>setTimeout</code>/<code>clearTimeout</code> and <code>setInterval</code>/<code>clearInterval</code>. The delay is a minimum, not a guarantee, and timers are throttled in background tabs.</li>
<li><code>requestAnimationFrame(cb)</code> runs just before the next repaint. Use it for animations, not setInterval.</li>
<li><code>requestIdleCallback</code> runs low-priority work when the browser is idle.</li></ul>
<h4>Observers</h4>
<p><code>IntersectionObserver</code> (lazy-loading and infinite scroll: is the element visible?), <code>ResizeObserver</code> (element size changes), <code>MutationObserver</code> (DOM changes) and <code>PerformanceObserver</code>. They are far more efficient than polling in scroll handlers.</p>
<h4>Running work in parallel</h4>
<p><b>Web Workers</b> run scripts on a background thread and talk to the page with <code>postMessage</code>; they have no DOM access. <b>Service workers</b> sit between the page and the network for offline support, caching and push notifications. (This app runs your code in a Web Worker.)</p>
<h4>More APIs</h4>
<p>History API (<code>pushState</code>, used by SPA routers), Clipboard, Geolocation and Notifications (all need permission), <code>matchMedia</code> (responsive JavaScript and dark mode), <code>crypto.randomUUID()</code>, <code>navigator.onLine</code>, Broadcast Channel, WebSockets and Server-Sent Events for real-time data.</p>`,
    code: `// Save and restore settings
const saved = JSON.parse(localStorage.getItem("settings") ?? "{}");
localStorage.setItem("settings", JSON.stringify({ ...saved, theme: "dark" }));

// Lazy-load images when they scroll into view
const io = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.src = entry.target.dataset.src;
    io.unobserve(entry.target);
  }
}, { rootMargin: "200px" });
document.querySelectorAll("img[data-src]").forEach(img => io.observe(img));

// Heavy work off the main thread
const worker = new Worker("prime-worker.js");
worker.postMessage({ upTo: 1e7 });
worker.onmessage = (e) => console.log("primes:", e.data.count);`,
    quiz: [
      Q('Why shouldn’t you store auth tokens in localStorage?', ['It is too small', 'Any script on the page (for example via XSS) can read it', 'It expires after a day', 'It only stores numbers'], 1, 'Prefer HttpOnly, Secure, SameSite cookies.'),
      Q('What does localStorage store?', ['Any JavaScript value', 'Strings only', 'Only JSON objects', 'Binary data'], 1, 'Serialise with JSON.stringify and read back with JSON.parse.'),
      Q('Which API efficiently detects when an element becomes visible?', ['MutationObserver', 'IntersectionObserver', 'scroll events plus getBoundingClientRect in a loop', 'ResizeObserver'], 1, 'It is the basis of lazy-loading and infinite scroll.'),
      Q('What is requestAnimationFrame for?', ['Network requests', 'Running animation updates right before the browser repaints', 'Background threads', 'Delaying by exactly 16 ms'], 1, 'It also pauses in background tabs.'),
      Q('What can’t a Web Worker do?', ['Run CPU-heavy code', 'Use fetch', 'Access the DOM directly', 'Receive messages'], 2, 'Workers communicate with the page through postMessage.'),
    ],
  },
  {
    id: 'js-memory', minutes: 8, title: 'Memory management, garbage collection & performance',
    body: `<h4>How memory works</h4>
<ul><li>Primitives and references to the current function's values live on the <b>stack</b>; objects, arrays and closures live on the <b>heap</b>.</li>
<li>The <b>garbage collector</b> frees objects that are no longer <b>reachable</b> from roots such as globals, the current call stack and active closures. V8 uses a generational mark-and-sweep collector: most objects die young and are collected cheaply.</li>
<li>You never free memory manually; you just stop referencing it.</li></ul>
<h4>Common memory leaks</h4>
<ul><li>Forgotten <code>setInterval</code> timers and event listeners on long-lived objects (window, document, a global event bus).</li>
<li>Caches and Maps that only grow. Accidental globals (sloppy mode).</li>
<li>Closures holding large data they no longer need. Detached DOM nodes still referenced from JavaScript.</li>
<li>In SPAs: subscriptions not cleaned up when a component unmounts (React effect cleanup, Angular <code>ngOnDestroy</code>).</li></ul>
<h4>Weak references</h4>
<p><code>WeakMap</code>/<code>WeakSet</code> hold their object keys <b>weakly</b>: if nothing else references the key, the entry disappears. They are perfect for metadata and caches attached to objects. They are not iterable and have no <code>size</code>. <code>WeakRef</code> and <code>FinalizationRegistry</code> exist for advanced cases.</p>
<h4>Performance basics</h4>
<ul><li>Measure first: <code>performance.now()</code>, <code>console.time</code>, and the DevTools Performance and Memory panels (take heap snapshots and compare).</li>
<li>Choose the right data structure: <code>Set.has</code> is O(1) where <code>array.includes</code> is O(n). <code>shift</code>/<code>unshift</code> are O(n).</li>
<li>Avoid layout thrashing (reading <code>offsetHeight</code> after every DOM write); batch DOM changes; debounce and throttle frequent events; virtualise long lists.</li>
<li>Keep object shapes consistent (V8 hidden classes) and avoid <code>delete</code> in hot code.</li>
<li>Web performance: load less JavaScript (code splitting), defer scripts, lazy-load images, and watch Core Web Vitals (LCP, INP, CLS).</li></ul>`,
    code: `// Leak: the interval keeps the big array reachable forever
function startPolling() {
  const bigData = new Array(1e6).fill("x");
  const id = setInterval(() => console.log(bigData.length), 1000);
  return () => clearInterval(id);   // fix: return a cleanup function and call it
}

// WeakMap: metadata disappears together with the object
const clicks = new WeakMap();
function trackClick(element) {
  clicks.set(element, (clicks.get(element) ?? 0) + 1);
}

const t0 = performance.now();
const set = new Set(Array.from({ length: 100000 }, (_, i) => i));
console.log(set.has(99999), (performance.now() - t0).toFixed(1) + " ms");`,
    exercise: EX('Use a <code>WeakMap</code> to count how many times each object was tracked: <code>track(obj)</code> increments that object’s count and returns it. The program should print <code>3 true false</code>.',
      `const meta = new WeakMap();
function track(obj) {
  // your code here
}

const user = { name: "Ada" };
track(user);
track(user);
console.log(track(user), meta.has(user), meta.has({ name: "Ada" }));
`,
      `const meta = new WeakMap();
function track(obj) {
  meta.set(obj, (meta.get(obj) || 0) + 1);
  return meta.get(obj);
}

const user = { name: "Ada" };
track(user);
track(user);
console.log(track(user), meta.has(user), meta.has({ name: "Ada" }));`, '3 true false'),
    quiz: [
      Q('When can an object be garbage collected?', ['After 1 minute', 'When it is no longer reachable from any root', 'When you call delete on it', 'Only when the page reloads'], 1, 'Reachability is what matters, not age.'),
      Q('What does this print?', ['undefined', 'number', '0', 'TypeError'], 0, 'WeakMaps have no size because their entries can vanish at any time.', 'console.log(typeof new WeakMap().size);'),
      Q('Which of these is a classic memory leak?', ['Using const', 'A setInterval that is never cleared and references large data', 'Using Map', 'Calling a function recursively once'], 1, 'Always clear timers and remove listeners when done.'),
      Q('Why is array.shift() slow on a huge array?', ['It sorts the array', 'Every remaining element has to move one index down: O(n)', 'It copies the array twice', 'It is not slow'], 1, 'Use an index pointer or a real queue for large data.'),
      Q('Which tool helps find memory leaks?', ['console.log', 'DevTools Memory panel heap snapshots', 'ESLint', 'Prettier'], 1, 'Compare snapshots before and after an action.'),
    ],
  },
  {
    id: 'js-security', minutes: 8, title: 'Security: XSS, injection & safe JavaScript',
    body: `<h4>Cross-site scripting (XSS)</h4>
<p>XSS happens when attacker-controlled text is executed as code in your page. It's the most common front-end vulnerability.</p>
<ul><li>Never put untrusted data into <code>innerHTML</code>, <code>outerHTML</code>, <code>document.write</code>, <code>eval</code>, <code>new Function</code>, <code>setTimeout("string")</code> or <code>href="javascript:…"</code>.</li>
<li>Use <code>textContent</code> or a framework's default escaping (React and Angular escape output unless you use <code>dangerouslySetInnerHTML</code>/<code>bypassSecurityTrust…</code>).</li>
<li>If you really must render HTML, sanitise it with DOMPurify. Add a <b>Content Security Policy</b> (CSP) header as a second line of defence.</li></ul>
<h4>Other threats</h4>
<ul><li><b>CSRF</b>: another site triggers requests that carry your cookies. Defend with <code>SameSite</code> cookies, CSRF tokens and checking <code>Origin</code>.</li>
<li><b>Prototype pollution</b>: merging untrusted JSON with keys like <code>__proto__</code> or <code>constructor</code> can change <code>Object.prototype</code> for the whole app. Skip those keys, use <code>Object.create(null)</code> dictionaries or <code>Map</code>, and validate input with a schema.</li>
<li><b>ReDoS</b>: badly written regular expressions can freeze the thread on crafted input.</li>
<li><b>Open redirects</b>, and <code>target="_blank"</code> without <code>rel="noopener"</code> on old browsers.</li></ul>
<h4>Good habits</h4>
<ul><li>Anything shipped to the browser is public: <b>never put secrets or API keys in front-end code</b>. Keep them on a server or proxy.</li>
<li>Validate on the server; client-side validation is only for user experience.</li>
<li>Use <code>crypto.getRandomValues</code>/<code>crypto.randomUUID</code> for anything security-related, never <code>Math.random</code>.</li>
<li>Supply chain: commit lockfiles, run <code>npm audit</code>, review new dependencies, and pin versions in CI.</li>
<li>Serve over HTTPS and set security headers (CSP, HSTS, X-Content-Type-Options).</li></ul>`,
    code: `const comment = '<img src=x onerror="alert(document.cookie)">';

// Dangerous: the browser parses the text as HTML and runs onerror
// commentBox.innerHTML = comment;

// Safe: rendered as plain text
// commentBox.textContent = comment;

// Safe dictionary for untrusted keys
const counts = Object.create(null);
for (const key of ["__proto__", "constructor", "ok"]) counts[key] = (counts[key] ?? 0) + 1;
console.log(Object.keys(counts), ({}).ok);

console.log(crypto.randomUUID().length);   // 36`,
    exercise: EX('Write <code>escapeHtml(s)</code>, which replaces <code>&amp;</code>, <code>&lt;</code>, <code>&gt;</code>, <code>"</code> and <code>\'</code> with <code>&amp;amp;</code>, <code>&amp;lt;</code>, <code>&amp;gt;</code>, <code>&amp;quot;</code> and <code>&amp;#39;</code>. Replace <code>&amp;</code> first!',
      `function escapeHtml(s) {
  // your code here
  return s;
}

console.log(escapeHtml('<img src=x onerror="alert(1)">'));
console.log(escapeHtml("Tom & Jerry's"));
`,
      `function escapeHtml(s) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

console.log(escapeHtml('<img src=x onerror="alert(1)">'));
console.log(escapeHtml("Tom & Jerry's"));`, '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;\nTom &amp; Jerry&#39;s'),
    quiz: [
      Q('What does this print?', ['true', 'undefined', 'false', 'TypeError'], 0, 'The naive merge walks into __proto__ and writes onto Object.prototype, so every object now has isAdmin.', 'function merge(target, source) {\n  for (const key in source) {\n    if (typeof source[key] === "object") merge(target[key] ??= {}, source[key]);\n    else target[key] = source[key];\n  }\n  return target;\n}\nmerge({}, JSON.parse(\'{"__proto__": {"isAdmin": true}}\'));\nconsole.log({}.isAdmin);'),
      Q('Which is the safe way to show user input in the DOM?', ['el.innerHTML = input', 'el.textContent = input', 'document.write(input)', 'eval(input)'], 1, 'textContent never parses HTML.'),
      Q('Where should a third-party API secret key live?', ['In a JavaScript constant', 'In localStorage', 'On a server, never in front-end code', 'In an HTML comment'], 2, 'Everything sent to the browser can be read by users.'),
      Q('What does a Content Security Policy do?', ['Encrypts traffic', 'Restricts which scripts and resources the page may load or run', 'Validates forms', 'Blocks cookies'], 1, 'It limits the damage of XSS.'),
      Q('Which should you use to generate a session ID or token in the browser?', ['Math.random()', 'Date.now()', 'crypto.getRandomValues() / crypto.randomUUID()', 'performance.now()'], 2, 'Math.random is predictable.'),
    ],
  },
  {
    id: 'js-testing', exampleRuns: false, minutes: 8, title: 'Testing & debugging JavaScript',
    body: `<h4>Debugging</h4>
<ul><li>Console tools: <code>console.table(rows)</code>, <code>console.group</code>, <code>console.time</code>/<code>timeEnd</code>, <code>console.assert(cond, msg)</code>, <code>console.trace()</code>, <code>console.dir</code>.</li>
<li>Pause execution with a <b>breakpoint</b> in DevTools Sources (or the <code>debugger;</code> statement). Then step over, into and out of calls, inspect scope and the call stack, and use conditional breakpoints and logpoints.</li>
<li><b>Source maps</b> map bundled or minified code back to your original files. Read stack traces from the top: the first line of your own code is usually where to look.</li></ul>
<h4>Automated tests</h4>
<ul><li><b>Unit tests</b> (Vitest, Jest): <code>describe</code>/<code>it</code>/<code>expect</code>. <code>toBe</code> compares with <code>Object.is</code> (identity); <code>toEqual</code> compares structure (deep equality).</li>
<li><b>Mocks and spies</b>: <code>vi.fn()</code>/<code>jest.fn()</code> record calls (<code>toHaveBeenCalledWith</code>). Mock modules and network calls (for example with MSW). <b>Fake timers</b> (<code>vi.useFakeTimers()</code>) test debounce code instantly.</li>
<li><b>Async tests</b>: <code>await</code> the promise, or use <code>await expect(p).rejects.toThrow()</code>.</li>
<li><b>Component tests</b>: Testing Library queries the UI the way users see it (<code>getByRole</code>). <b>End-to-end tests</b>: Playwright or Cypress drive a real browser.</li>
<li>Follow the <b>testing pyramid</b> (many unit tests, fewer integration tests, a few E2E tests) and Arrange–Act–Assert. Measure coverage, but don't chase 100%.</li></ul>
<h4>Code quality</h4>
<p>ESLint finds bugs and bad patterns; Prettier formats code; TypeScript catches type errors before running; Husky and lint-staged run checks before each commit; CI runs everything on every push.</p>`,
    code: `// sum.test.js (Vitest)
import { describe, it, expect, vi } from "vitest";
import { sum, debounce } from "./utils.js";

describe("sum", () => {
  it("adds numbers", () => {
    expect(sum(2, 3)).toBe(5);
  });
});

describe("debounce", () => {
  it("calls once after the wait", () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    const d = debounce(fn, 100);
    d(1); d(2); d(3);
    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith(3);
  });
});`,
    exercise: EX('Build a mini test framework. <code>expect(actual)</code> returns an object with <code>toBe(expected)</code> (compares with <code>Object.is</code>) and <code>toEqual(expected)</code> (compares <code>JSON.stringify</code> output). Both throw <code>new Error("Expected " + JSON.stringify(expected) + " but got " + JSON.stringify(actual))</code> on failure. <code>test(name, fn)</code> prints <code>"✓ " + name</code>, or <code>"✗ " + name + ": " + message</code>.',
      `function expect(actual) {
  // your code here
}
function test(name, fn) {
  // your code here
}

const sum = (a, b) => a + b;
test("adds numbers", () => expect(sum(2, 3)).toBe(5));
test("copies arrays", () => expect([1, 2].concat(3)).toEqual([1, 2, 3]));
test("objects are not identical", () => expect({ a: 1 }).toBe({ a: 1 }));
`,
      `function expect(actual) {
  const fail = (expected) => {
    throw new Error("Expected " + JSON.stringify(expected) + " but got " + JSON.stringify(actual));
  };
  return {
    toBe(expected) { if (!Object.is(actual, expected)) fail(expected); },
    toEqual(expected) { if (JSON.stringify(actual) !== JSON.stringify(expected)) fail(expected); },
  };
}
function test(name, fn) {
  try {
    fn();
    console.log("✓ " + name);
  } catch (e) {
    console.log("✗ " + name + ": " + e.message);
  }
}

const sum = (a, b) => a + b;
test("adds numbers", () => expect(sum(2, 3)).toBe(5));
test("copies arrays", () => expect([1, 2].concat(3)).toEqual([1, 2, 3]));
test("objects are not identical", () => expect({ a: 1 }).toBe({ a: 1 }));`, '✓ adds numbers\n✓ copies arrays\n✗ objects are not identical: Expected {"a":1} but got {"a":1}'),
    quiz: [
      Q('In Jest/Vitest, when does expect({ a: 1 }).toBe({ a: 1 }) pass?', ['Always', 'Never — toBe checks identity; use toEqual for structure', 'Only in strict mode', 'Only for frozen objects'], 1, 'toEqual compares deeply.'),
      Q('What does the debugger; statement do?', ['Logs the stack', 'Pauses execution there when DevTools are open', 'Throws an error', 'Disables optimisations permanently'], 1, 'It acts like a breakpoint written in code.'),
      Q('How do you test debounced code without waiting in real time?', ['Use setTimeout with 0', 'Use fake timers (vi.useFakeTimers / jest.useFakeTimers)', 'Skip the test', 'Increase the test timeout'], 1, 'advanceTimersByTime moves the clock instantly.'),
      Q('Which tools run end-to-end tests in a real browser?', ['ESLint and Prettier', 'Playwright and Cypress', 'Babel and SWC', 'npm and yarn'], 1, 'E2E tests cover full user flows.'),
      Q('What does vi.fn() / jest.fn() create?', ['A real HTTP server', 'A mock function that records its calls', 'A worker', 'A snapshot'], 1, 'Assert with toHaveBeenCalledWith.'),
    ],
  },
  {
    id: 'js-patterns', minutes: 9, title: 'Design patterns in JavaScript',
    body: `<p>Patterns are proven solutions to recurring design problems. In JavaScript, many of them are just functions and objects.</p>
<ul><li><b>Module pattern</b>: hide private state, either in an IIFE/closure (before ES modules) or as module-level variables that you don't export.</li>
<li><b>Singleton</b>: one shared instance (a config, a logger, a DB connection). ES modules are cached, so an exported instance is already a singleton.</li>
<li><b>Factory</b>: a function that creates objects (<code>createUser(data)</code>), hiding which class or shape is used.</li>
<li><b>Observer / pub-sub</b>: subscribers register callbacks and a subject notifies them. This is the idea behind DOM events, EventEmitter, RxJS and state stores.</li>
<li><b>Strategy</b>: swap algorithms through an object of functions (<code>const pricing = { regular, student, vip }</code>) instead of long if/else chains.</li>
<li><b>Decorator / higher-order function</b>: wrap a function or component to add behaviour (logging, caching, retry, auth).</li>
<li><b>Adapter</b>: give a third-party API the interface your code expects. <b>Facade</b>: one simple function in front of a complex subsystem.</li>
<li><b>Middleware chain</b>: each step gets <code>(req, next)</code> and decides whether to continue (Express, Koa, Redux).</li>
<li><b>Dependency injection</b>: pass dependencies in (<code>createService({ db, logger })</code>) so they are easy to replace in tests.</li>
<li><b>State machine</b>: explicit states and transitions (loading → success/error) instead of a pile of booleans.</li></ul>
<p>Use a pattern when it removes real complexity, not just to have one. Simple code beats clever code.</p>`,
    code: `// Strategy
const pricing = {
  regular: p => p,
  student: p => p * 0.8,
  vip: p => Math.max(p - 20, 0),
};
const finalPrice = (price, type) => (pricing[type] ?? pricing.regular)(price);
console.log(finalPrice(100, "student"), finalPrice(100, "vip"), finalPrice(100, "unknown"));

// Factory + dependency injection
function createUserService({ db, logger }) {
  return {
    async register(name) {
      const user = { id: db.length + 1, name };
      db.push(user);
      logger("registered " + name);
      return user;
    },
  };
}
const service = createUserService({ db: [], logger: console.log });
console.log(await service.register("Ada"));`,
    exercise: EX('Complete the middleware app: <code>use(fn)</code> adds a middleware, and <code>handle(req)</code> runs them in order. Each middleware receives <code>(req, next)</code> and the next one only runs when <code>next()</code> is called. Code after <code>next()</code> runs once the later middlewares finish (like Express/Koa).',
      `function createApp() {
  const stack = [];
  return {
    use(fn) { stack.push(fn); },
    handle(req) {
      // your code here
      return req;
    },
  };
}

const app = createApp();
app.use((req, next) => { req.log.push("auth"); next(); });
app.use((req, next) => { req.log.push("parse"); next(); req.log.push("after"); });
app.use((req) => { req.log.push("route"); });
console.log(app.handle({ log: [] }).log);
`,
      `function createApp() {
  const stack = [];
  return {
    use(fn) { stack.push(fn); },
    handle(req) {
      let i = 0;
      const next = () => {
        const fn = stack[i++];
        if (fn) fn(req, next);
      };
      next();
      return req;
    },
  };
}

const app = createApp();
app.use((req, next) => { req.log.push("auth"); next(); });
app.use((req, next) => { req.log.push("parse"); next(); req.log.push("after"); });
app.use((req) => { req.log.push("route"); });
console.log(app.handle({ log: [] }).log);`, '["auth","parse","route","after"]'),
    quiz: [
      Q('What does this print?', ['A 1 B 1', 'A 1 B 1 A 2 B 2', 'A 1', 'nothing'], 0, 'Only "save" has subscribers; emitting "load" does nothing.', 'const listeners = {};\nconst on = (e, fn) => (listeners[e] ||= []).push(fn);\nconst emit = (e, d) => (listeners[e] || []).forEach(fn => fn(d));\non("save", d => console.log("A", d));\non("save", d => console.log("B", d));\nemit("save", 1);\nemit("load", 2);'),
      Q('What does this print?', ['true', 'false', 'undefined', 'TypeError'], 0, 'The closure creates the instance once and returns it every time.', 'const Config = (() => {\n  let instance;\n  return { get() { return instance ??= { created: 1 }; } };\n})();\nconsole.log(Config.get() === Config.get());'),
      Q('Which pattern replaces a long if/else on a "type" with an object of interchangeable functions?', ['Singleton', 'Strategy', 'Adapter', 'Facade'], 1, 'Each strategy implements the same interface.'),
      Q('Why use dependency injection?', ['It is faster', 'Dependencies can be swapped, for example with fakes in tests', 'It removes the need for modules', 'It is required by Node.js'], 1, 'It decouples code from concrete implementations.'),
      Q('Which pattern do DOM events and EventEmitter implement?', ['Observer (pub/sub)', 'Factory', 'Singleton', 'Builder'], 0, 'Subscribers react to notifications.'),
    ],
  },
  {
    id: 'js-modern', exampleRuns: false, minutes: 9, title: 'Modern JavaScript: ES2015 → ES2025 at a glance',
    body: `<p>JavaScript has had a new edition every year since 2015. This is the map of what arrived when, which interviewers like to ask about.</p>
<ul><li><b>ES2015 (ES6)</b>: <code>let</code>/<code>const</code>, arrow functions, classes, template literals, destructuring, default/rest/spread parameters, modules, Promise, Map/Set/WeakMap, Symbol, iterators and generators, <code>for…of</code>, Proxy/Reflect.</li>
<li><b>ES2016</b>: <code>**</code>, <code>Array.prototype.includes</code>. <b>ES2017</b>: <code>async</code>/<code>await</code>, <code>Object.entries</code>/<code>values</code>, <code>padStart</code>/<code>padEnd</code>.</li>
<li><b>ES2018</b>: object rest/spread, async iteration (<code>for await</code>), <code>Promise.finally</code>, regex named groups and lookbehind. <b>ES2019</b>: <code>flat</code>/<code>flatMap</code>, <code>Object.fromEntries</code>, <code>trimStart</code>, optional <code>catch</code> binding.</li>
<li><b>ES2020</b>: optional chaining <code>?.</code>, nullish coalescing <code>??</code>, BigInt, <code>Promise.allSettled</code>, <code>globalThis</code>, dynamic <code>import()</code>, <code>matchAll</code>.</li>
<li><b>ES2021</b>: <code>||=</code>, <code>&amp;&amp;=</code>, <code>??=</code>, <code>replaceAll</code>, <code>Promise.any</code>, numeric separators, WeakRef.</li>
<li><b>ES2022</b>: public and <code>#private</code> class fields, static blocks, top-level <code>await</code>, <code>.at()</code>, <code>Object.hasOwn</code>, <code>error.cause</code>.</li>
<li><b>ES2023</b>: <code>toSorted</code>/<code>toReversed</code>/<code>toSpliced</code>/<code>with</code>, <code>findLast</code>/<code>findLastIndex</code>. <b>ES2024</b>: <code>Object.groupBy</code>/<code>Map.groupBy</code>, <code>Promise.withResolvers</code>, <code>Array.fromAsync</code>, the regex <code>v</code> flag.</li>
<li><b>ES2025</b>: Set methods (<code>union</code>, <code>intersection</code>, <code>difference</code>, <code>isSubsetOf</code>…), iterator helpers (<code>.map().filter().take()</code> on any iterator), <code>Promise.try</code>, <code>RegExp.escape</code>, JSON modules / import attributes.</li>
<li><b>Coming next</b>: Temporal (a modern date/time API), decorators, explicit resource management (<code>using</code>).</li></ul>
<p>Check support on caniuse.com or the MDN compatibility tables. Transpilers (Babel, TypeScript, esbuild) and polyfills (core-js) let you use new syntax with older targets.</p>`,
    code: `const people = [
  { name: "Ada", team: "core" },
  { name: "Linus", team: "infra" },
  { name: "Grace", team: "core" },
];
// ES2024 (Chrome 117+, Node 21+)
console.log(Object.groupBy(people, p => p.team));
// ES2025 (Chrome 122+, Node 22+)
const a = new Set([1, 2, 3]), b = new Set([2, 3, 4]);
console.log([...a.intersection(b)], [...a.union(b)]);
// ES2023
console.log([3, 1, 2].toSorted(), [1, 2, 3].with(0, 9), [1, 5, 8].findLast(n => n < 6));`,
    exercise: EX('Using modern features, print three lines: (1) the last user’s name (<code>at</code>), the admin names, and a slug of <code>title</code> (lower case, spaces replaced with <code>-</code> using <code>replaceAll</code>); (2) <code>config</code> after <code>retries ||= 3</code> and <code>timeout ??= 5000</code>, a sorted copy of <code>nums</code> (<code>toSorted</code>), and <code>Object.hasOwn(config, "timeout")</code>; (3) <code>err.message + " &lt;- " + err.cause.message</code> for an error created with <code>{ cause }</code>.',
      `const users = [
  { name: "Ada", role: "admin" },
  { name: "Linus", role: "dev" },
  { name: "Grace", role: "admin" },
];
const title = "Modern JavaScript Rocks";
const config = { retries: 0 };
const nums = [3, 1, 2];
// your code here
`,
      `const users = [
  { name: "Ada", role: "admin" },
  { name: "Linus", role: "dev" },
  { name: "Grace", role: "admin" },
];
const title = "Modern JavaScript Rocks";
const config = { retries: 0 };
const nums = [3, 1, 2];

const admins = users.filter(u => u.role === "admin").map(u => u.name);
console.log(users.at(-1).name, admins, title.toLowerCase().replaceAll(" ", "-"));
config.retries ||= 3;
config.timeout ??= 5000;
console.log(config, nums.toSorted((x, y) => x - y), Object.hasOwn(config, "timeout"));
const err = new Error("Save failed", { cause: new Error("Disk full") });
console.log(err.message + " <- " + err.cause.message);`, 'Grace ["Ada","Grace"] modern-javascript-rocks\n{"retries":3,"timeout":5000} [1,2,3] true\nSave failed <- Disk full'),
    quiz: [
      Q('What does this print?', ['a+b+c', 'a+b-c', 'a-b-c', '+'], 0, 'replaceAll (ES2021) replaces every occurrence.', 'console.log("a-b-c".replaceAll("-", "+"));'),
      Q('What does this print?', ['[1,9,3]', '[9,2,3]', '[1,2,9]', '[1,2,3]'], 0, 'with(index, value) returns a copy with one element replaced.', 'console.log([1, 2, 3].with(1, 9));'),
      Q('What does this print?', ['8', '12', '5', 'undefined'], 0, 'findLast searches from the end.', 'console.log([5, 12, 8].findLast(n => n < 10));'),
      Q('Which version introduced optional chaining (?.) and nullish coalescing (??)?', ['ES2015', 'ES2018', 'ES2020', 'ES2023'], 2, 'Together with BigInt and Promise.allSettled.'),
      Q('Which version introduced async/await?', ['ES2015', 'ES2017', 'ES2019', 'ES2021'], 1, 'Promises came in ES2015; async/await built on them in ES2017.'),
      Q('How can you use new syntax while supporting older browsers?', ['You cannot', 'Transpile (Babel/TypeScript/esbuild) and add polyfills (core-js)', 'Use "use strict"', 'Minify the code'], 1, 'Build tools handle this automatically based on your browserslist.'),
    ],
  },
]);
