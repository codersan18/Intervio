// JavaScript documentation, part 4: versions, functions, classes, async, DOM, BOM, Web APIs and references.
addDocs('javascript', 'JS Versions', [
  {
    id: 'versions', title: 'JS Versions (ES5 → ES2025)',
    body: [
      `<p>JavaScript is standardised as <b>ECMAScript</b> by the TC39 committee. Since 2015 there has been a new edition every year.</p>
<table><tr><th>Version</th><th>Main features</th></tr>
<tr><td>ES5 (2009)</td><td>Strict mode, JSON, <code>Array.forEach/map/filter/reduce</code>, <code>Object.keys</code>, getters/setters</td></tr>
<tr><td>ES6 / ES2015</td><td><code>let</code>/<code>const</code>, arrow functions, classes, template literals, destructuring, default/rest/spread, modules, Promise, Map/Set/WeakMap, Symbol, iterators, generators, <code>for…of</code>, Proxy/Reflect</td></tr>
<tr><td>ES2016</td><td><code>**</code>, <code>Array.includes</code></td></tr>
<tr><td>ES2017</td><td><code>async</code>/<code>await</code>, <code>Object.entries/values</code>, <code>padStart/padEnd</code></td></tr>
<tr><td>ES2018</td><td>Object rest/spread, <code>for await</code>, <code>Promise.finally</code>, regex named groups and lookbehind</td></tr>
<tr><td>ES2019</td><td><code>flat</code>/<code>flatMap</code>, <code>Object.fromEntries</code>, <code>trimStart/trimEnd</code>, optional catch binding</td></tr>
<tr><td>ES2020</td><td><code>?.</code>, <code>??</code>, BigInt, <code>Promise.allSettled</code>, <code>globalThis</code>, dynamic <code>import()</code>, <code>matchAll</code></td></tr>
<tr><td>ES2021</td><td><code>||= &amp;&amp;= ??=</code>, <code>replaceAll</code>, <code>Promise.any</code>, numeric separators, WeakRef</td></tr>
<tr><td>ES2022</td><td>Class fields, <code>#private</code>, static blocks, top-level <code>await</code>, <code>.at()</code>, <code>Object.hasOwn</code>, <code>error.cause</code></td></tr>
<tr><td>ES2023</td><td><code>toSorted/toReversed/toSpliced/with</code>, <code>findLast/findLastIndex</code></td></tr>
<tr><td>ES2024</td><td><code>Object.groupBy/Map.groupBy</code>, <code>Promise.withResolvers</code>, <code>Array.fromAsync</code>, regex <code>v</code> flag</td></tr>
<tr><td>ES2025</td><td>Set methods (<code>union</code>, <code>intersection</code>…), iterator helpers, <code>Promise.try</code>, <code>RegExp.escape</code>, JSON modules</td></tr></table>`,
      TRY(`
const data = [5, 1, 4];
console.log(data.toSorted(), data.at(-1), data.findLast(n => n > 1));   // ES2022–2023
const cfg = {};
cfg.port ??= 8080;                                                      // ES2021
console.log(cfg, Object.hasOwn(cfg, "port"), "a-b".replaceAll("-", "+"));
console.log(10n ** 20n, globalThis !== undefined);                      // ES2020`),
    ],
  },
]);

addDocs('javascript', 'JS Functions', [
  {
    id: 'function-definitions', title: 'Function Definitions',
    body: [
      `<table><tr><th>Form</th><th>Syntax</th><th>Hoisted?</th></tr>
<tr><td>Declaration</td><td><code>function add(a, b) { return a + b; }</code></td><td>Yes</td></tr>
<tr><td>Expression</td><td><code>const add = function (a, b) { … };</code></td><td>No</td></tr>
<tr><td>Arrow</td><td><code>const add = (a, b) =&gt; a + b;</code></td><td>No</td></tr>
<tr><td>Method</td><td><code>{ add(a, b) { … } }</code></td><td>-</td></tr>
<tr><td>Generator</td><td><code>function* ids() { yield 1; }</code></td><td>Yes</td></tr>
<tr><td>Async</td><td><code>async function load() { … }</code></td><td>Yes</td></tr>
<tr><td>Constructor</td><td><code>new Function("a", "b", "return a + b")</code></td><td>Avoid: works like eval</td></tr></table>`,
      TRY(`
function declared(a, b) { return a + b; }
const expressed = function named(a) { return a * 2; };   // the name is only visible inside
const arrow = a => a ** 2;
console.log(declared(1, 2), expressed(5), arrow(3), expressed.name);

// IIFE: an immediately invoked function expression
const counter = (function () {
  let count = 0;
  return { inc: () => ++count };
})();
console.log(counter.inc(), counter.inc());

console.log(typeof declared, declared.length);   // functions are objects; length = number of parameters`),
    ],
  },
  {
    id: 'function-parameters', title: 'Function Parameters',
    body: [
      `<p>JavaScript doesn't check the number or types of arguments. Missing ones are <code>undefined</code>; extra ones are ignored (but available via rest parameters or <code>arguments</code>).</p>`,
      TRY(`
function greet(name = "guest", greeting = "Hello") {   // default parameters
  return greeting + ", " + name;
}
console.log(greet(), greet("Ada"), greet(undefined, "Hi"));

function sum(...numbers) {                              // rest parameters: a real array
  return numbers.reduce((a, b) => a + b, 0);
}
console.log(sum(1, 2, 3, 4));

function oldStyle() { return arguments.length; }        // array-like, not in arrow functions
console.log(oldStyle("a", "b"));

function update(user, { notify = false, reason } = {}) { // options object
  return user + (notify ? " notified" : "") + (reason ? " (" + reason + ")" : "");
}
console.log(update("ada", { notify: true }));

function change(obj, num) { obj.x = 99; num = 99; }    // objects by reference, primitives by value
const o = { x: 1 }; let n = 1;
change(o, n);
console.log(o.x, n);`),
    ],
  },
  {
    id: 'function-invocation', title: 'Function Invocation',
    body: [
      `<p>A function runs when it is invoked: as a plain function, as a method, as a constructor with <code>new</code>, or indirectly with <code>call</code>/<code>apply</code>. Each kind of call sets <code>this</code> differently.</p>`,
      TRY(`
function whoAmI() { return this?.label ?? "no this"; }
const obj = { label: "object", whoAmI };
console.log(obj.whoAmI());              // as a method
console.log(whoAmI.call({ label: "call" }));

function Point(x, y) { this.x = x; this.y = y; }
const p = new Point(1, 2);             // as a constructor
console.log(p);

const callbacks = [1, 2, 3].map(function (n) { return n * 2; });   // as a callback
console.log(callbacks);

(function () { console.log("IIFE runs immediately"); })();`),
    ],
  },
  {
    id: 'call-apply-bind', title: 'Function call(), apply() & bind()',
    body: [
      `<table><tr><th>Method</th><th>Calls now?</th><th>Arguments</th></tr>
<tr><td><code>fn.call(thisArg, a, b)</code></td><td>Yes</td><td>One by one</td></tr>
<tr><td><code>fn.apply(thisArg, [a, b])</code></td><td>Yes</td><td>As an array</td></tr>
<tr><td><code>fn.bind(thisArg, a)</code></td><td>No: returns a new function</td><td>Pre-filled (partial application)</td></tr></table>`,
      TRY(`
const person = { fullName(city, country) { return this.first + " " + this.last + ", " + city + ", " + country; } };
const john = { first: "John", last: "Doe" };
console.log(person.fullName.call(john, "Oslo", "Norway"));
console.log(person.fullName.apply(john, ["Oslo", "Norway"]));

const johnInOslo = person.fullName.bind(john, "Oslo");
console.log(johnInOslo("Norway"));

console.log(Math.max.apply(null, [3, 9, 2]), Math.max(...[3, 9, 2]));

const multiply = (a, b) => a * b;
const double = multiply.bind(null, 2);
console.log(double(21));`),
    ],
  },
  {
    id: 'closures', title: 'Function Closures',
    body: [
      `<p>A <b>closure</b> is a function that remembers the variables of the scope where it was created, even after that scope has finished running. Closures give you private state, factories and memoisation.</p>`,
      TRY(`
function makeCounter() {
  let count = 0;                       // private: only reachable through the closure
  return {
    increment: () => ++count,
    reset: () => { count = 0; },
    get value() { return count; },
  };
}
const c1 = makeCounter(), c2 = makeCounter();
c1.increment(); c1.increment(); c2.increment();
console.log(c1.value, c2.value);       // each closure has its own count

const makeMultiplier = factor => n => n * factor;
const triple = makeMultiplier(3);
console.log(triple(5));

function memoize(fn) {
  const cache = new Map();
  return n => cache.has(n) ? cache.get(n) : (cache.set(n, fn(n)), cache.get(n));
}
const slowSquare = n => { console.log("computing", n); return n * n; };
const fast = memoize(slowSquare);
console.log(fast(9), fast(9));`),
    ],
  },
]);

addDocs('javascript', 'JS Classes', [
  {
    id: 'classes', title: 'JS Classes',
    body: [
      `<p>A class is a template for creating objects (ES6). It's syntax on top of prototypes.</p>`,
      TRY(`
class Car {
  constructor(brand, year) {          // runs on new Car(...)
    this.brand = brand;
    this.year = year;
  }
  age(now = 2026) {                  // methods are shared through the prototype
    return now - this.year;
  }
  get label() {                       // getter
    return this.brand + " (" + this.year + ")";
  }
  set label(value) {                  // setter
    [this.brand] = value.split(" ");
  }
}
const car = new Car("Ford", 2014);
console.log(car.age(), car.label);
car.label = "Volvo 2020";
console.log(car.brand, typeof Car, car instanceof Car);`),
      `<ul><li>Class bodies run in strict mode.</li>
<li>Classes aren't hoisted like functions, and must be called with <code>new</code>.</li>
<li>Class fields: <code>count = 0;</code> creates a property on every instance.</li></ul>`,
    ],
  },
  {
    id: 'class-inheritance', title: 'Class Inheritance',
    body: [
      `<p><code>extends</code> creates a child class. In the child constructor, call <code>super()</code> before using <code>this</code>; <code>super.method()</code> calls the parent's version.</p>`,
      TRY(`
class Animal {
  constructor(name) { this.name = name; }
  speak() { return this.name + " makes a sound"; }
}
class Dog extends Animal {
  constructor(name, breed) {
    super(name);
    this.breed = breed;
  }
  speak() { return super.speak() + " — Woof!"; }    // override
}
const rex = new Dog("Rex", "Beagle");
console.log(rex.speak(), rex instanceof Dog, rex instanceof Animal);
console.log(Object.getPrototypeOf(Dog.prototype) === Animal.prototype);

class HttpError extends Error {                       // extending built-ins
  constructor(status, message) { super(message); this.name = "HttpError"; this.status = status; }
}
const e = new HttpError(404, "Not found");
console.log(e.name, e.status, e.message, e instanceof Error);`),
    ],
  },
  {
    id: 'class-static', title: 'Class Static & Private',
    body: [
      `<p><code>static</code> members belong to the class itself, not to instances. <code>#private</code> fields and methods can only be used inside the class body.</p>`,
      TRY(`
class Account {
  static #count = 0;                  // private static
  static bank = "JS Bank";            // public static
  #balance = 0;                       // private instance field

  constructor(owner) { this.owner = owner; Account.#count++; }
  deposit(amount) { this.#validate(amount); this.#balance += amount; return this; }
  #validate(amount) { if (amount <= 0) throw new RangeError("Amount must be positive"); }
  get balance() { return this.#balance; }
  static get count() { return Account.#count; }
  static from(json) { return new Account(JSON.parse(json).owner); }   // static factory
}
const acc = new Account("Ada").deposit(50).deposit(25);
console.log(acc.balance, Account.count, Account.bank);
console.log(Account.from('{"owner":"Linus"}').owner, Account.count);
console.log(Object.keys(acc));        // private fields are invisible
try { acc.deposit(-1); } catch (e) { console.log(e.message); }`),
    ],
  },
]);

addDocs('javascript', 'JS Async', [
  {
    id: 'callbacks', title: 'JS Callbacks',
    body: [
      `<p>A <b>callback</b> is a function passed to another function to be called later: when a task completes, for each item, or when an event happens.</p>`,
      TRY(`
function calculate(a, b, onDone) {
  const result = a + b;
  onDone(result);
}
calculate(5, 5, result => console.log("Result:", result));

[3, 1, 2].sort((a, b) => a - b).forEach(n => console.log(n));

// Asynchronous callback
setTimeout(() => console.log("1 second later (well, 100 ms here)"), 100);
console.log("this prints first");`),
      `<h2>Callback hell</h2>
<p>Nesting many asynchronous callbacks produces deeply indented, hard-to-handle code. <b>Promises</b> and <b>async/await</b> solve this.</p>`,
      CODE(`
getUser(id, (err, user) => {
  if (err) return handle(err);
  getOrders(user, (err, orders) => {
    if (err) return handle(err);
    getInvoice(orders[0], (err, invoice) => { /* ...and deeper */ });
  });
});`, 'js'),
    ],
  },
  {
    id: 'asynchronous', title: 'JS Asynchronous',
    body: [
      `<p>JavaScript runs on one thread. Slow operations (timers, network, files) run in the background, and their callbacks are queued to run later by the <b>event loop</b>.</p>
<table><tr><th>Function</th><th>Does</th></tr>
<tr><td><code>setTimeout(fn, ms)</code></td><td>Runs <code>fn</code> once after at least <code>ms</code></td></tr>
<tr><td><code>setInterval(fn, ms)</code></td><td>Runs <code>fn</code> repeatedly</td></tr>
<tr><td><code>clearTimeout(id)</code> / <code>clearInterval(id)</code></td><td>Cancels it</td></tr>
<tr><td><code>queueMicrotask(fn)</code></td><td>Runs <code>fn</code> after the current code, before timers</td></tr></table>`,
      TRY(`
console.log("1. synchronous");
setTimeout(() => console.log("4. timeout (macrotask)"), 0);
Promise.resolve().then(() => console.log("3. promise (microtask)"));
console.log("2. synchronous");

const id = setTimeout(() => console.log("never"), 50);
clearTimeout(id);
setTimeout(() => console.log("5. after 20 ms"), 20);`),
      `<p>The order is always: all synchronous code first, then <b>all</b> microtasks (promise callbacks, <code>await</code> continuations), then one macrotask (a timer or event), then microtasks again, and so on.</p>`,
    ],
  },
  {
    id: 'promises', title: 'JS Promises',
    body: [
      `<p>A <b>Promise</b> represents a value that will be available later. It is <i>pending</i> at first, then <i>fulfilled</i> with a value or <i>rejected</i> with an error.</p>`,
      TRY(`
const wait = (ms, value, fail = false) =>
  new Promise((resolve, reject) => setTimeout(() => (fail ? reject(new Error(value)) : resolve(value)), ms));

wait(30, "data")
  .then(v => { console.log("got", v); return v.toUpperCase(); })   // chain: return a value or a promise
  .then(v => console.log("then", v))
  .catch(err => console.log("error", err.message))                   // handles any earlier rejection
  .finally(() => console.log("finally"));

Promise.all([wait(10, "a"), wait(20, "b")]).then(v => console.log("all:", v));
Promise.allSettled([wait(10, "ok"), wait(15, "bad", true)]).then(r => console.log("allSettled:", r.map(x => x.status)));
Promise.race([wait(40, "slow"), wait(5, "fast")]).then(v => console.log("race:", v));
Promise.any([wait(5, "x", true), wait(25, "y")]).then(v => console.log("any:", v));`),
      `<table><tr><th>Method</th><th>Resolves when</th></tr>
<tr><td><code>Promise.all</code></td><td>All fulfil (rejects on the first rejection)</td></tr>
<tr><td><code>Promise.allSettled</code></td><td>All settle (never rejects)</td></tr>
<tr><td><code>Promise.race</code></td><td>The first one settles</td></tr>
<tr><td><code>Promise.any</code></td><td>The first one fulfils (AggregateError if all reject)</td></tr></table>`,
    ],
  },
  {
    id: 'async-await', title: 'JS Async/Await',
    body: [
      `<p><code>async</code> functions always return a promise. Inside them, <code>await</code> pauses until a promise settles, so asynchronous code reads like synchronous code. Handle errors with <code>try/catch</code>.</p>`,
      TRY(`
const delay = (ms, v) => new Promise(r => setTimeout(() => r(v), ms));
async function getUser(id) {
  await delay(10);
  if (id < 0) throw new Error("Invalid id");
  return { id, name: "User " + id };
}

async function main() {
  try {
    const user = await getUser(1);
    console.log(user.name);

    // Sequential: about 20 ms
    const a = await getUser(2), b = await getUser(3);
    // Parallel: about 10 ms
    const [c, d] = await Promise.all([getUser(4), getUser(5)]);
    console.log(a.id, b.id, c.id, d.id);

    await getUser(-1);
  } catch (err) {
    console.log("Caught:", err.message);
  }
}
await main();
console.log(getUser(1) instanceof Promise);`),
      `<div class="note">Top-level <code>await</code> works in ES modules (and in this editor). Don't use <code>await</code> inside <code>forEach</code>; use <code>for…of</code> (sequential) or <code>Promise.all</code> with <code>map</code> (parallel).</div>`,
    ],
  },
]);

addDocs('javascript', 'JS HTML DOM', [
  {
    id: 'dom-intro', title: 'DOM Intro',
    body: [
      `<p>When a page loads, the browser builds the <b>Document Object Model</b> (DOM): a tree of objects representing the HTML. JavaScript can read and change every part of it: elements, attributes, text and styles, and it can react to events.</p>`,
      CODE(`
<html>
  <head><title>My page</title></head>
  <body>
    <h1>Title</h1>
    <ul id="list"><li>One</li></ul>
  </body>
</html>

document                       // the root
document.documentElement       // <html>
document.body                  // <body>
document.title                 // "My page"`, 'html'),
      `<p>Each part of the tree is a <b>node</b>: element nodes, text nodes, comment nodes. Elements have <b>properties</b> (values you can read and set, like <code>id</code> and <code>value</code>) and <b>methods</b> (actions such as <code>append()</code> and <code>remove()</code>).</p>
<div class="note">The DOM exists only in browsers. The examples in this section run in a real page, not in this editor (which runs in a Web Worker).</div>`,
    ],
  },
  {
    id: 'dom-methods', title: 'DOM Finding Elements',
    body: [
      `<table><tr><th>Method</th><th>Returns</th></tr>
<tr><td><code>document.getElementById("id")</code></td><td>One element, or <code>null</code></td></tr>
<tr><td><code>document.querySelector("css selector")</code></td><td>The first match, or <code>null</code></td></tr>
<tr><td><code>document.querySelectorAll("selector")</code></td><td>A static NodeList (has <code>forEach</code>)</td></tr>
<tr><td><code>getElementsByClassName</code>, <code>getElementsByTagName</code></td><td>A live HTMLCollection</td></tr>
<tr><td><code>el.closest("selector")</code></td><td>The nearest matching ancestor (or the element itself)</td></tr>
<tr><td><code>el.matches("selector")</code></td><td><code>true</code>/<code>false</code></td></tr></table>`,
      CODE(`
const title = document.getElementById("title");
const firstButton = document.querySelector(".toolbar button.primary");
const items = document.querySelectorAll("#list li");
items.forEach(li => console.log(li.textContent));
const card = event.target.closest(".card");
const inputs = form.querySelectorAll("input[required]");   // search inside an element`, 'js'),
    ],
  },
  {
    id: 'dom-html', title: 'DOM Changing HTML',
    body: [
      `<table><tr><th>Property / method</th><th>Does</th></tr>
<tr><td><code>el.textContent = "…"</code></td><td>Sets plain text (safe)</td></tr>
<tr><td><code>el.innerHTML = "…"</code></td><td>Sets HTML (only with trusted content)</td></tr>
<tr><td><code>el.setAttribute(name, v)</code> / <code>getAttribute</code> / <code>removeAttribute</code></td><td>Work with attributes</td></tr>
<tr><td><code>el.id</code>, <code>el.src</code>, <code>el.href</code>, <code>el.value</code>, <code>el.disabled</code></td><td>Common properties</td></tr>
<tr><td><code>el.dataset.userId</code></td><td>Reads <code>data-user-id</code></td></tr>
<tr><td><code>document.createElement(tag)</code></td><td>Creates a new element</td></tr>
<tr><td><code>parent.append(…)</code> / <code>prepend</code> / <code>el.before</code> / <code>after</code></td><td>Inserts elements</td></tr>
<tr><td><code>el.remove()</code>, <code>el.replaceWith(other)</code></td><td>Removes / replaces</td></tr>
<tr><td><code>el.insertAdjacentHTML("beforeend", html)</code></td><td>Inserts HTML at a position</td></tr></table>`,
      CODE(`
const list = document.querySelector("#todo");
const li = document.createElement("li");
li.textContent = "Learn the DOM";
li.dataset.id = "42";
li.classList.add("todo-item");
list.append(li);

document.querySelector("#logo").setAttribute("alt", "Company logo");
document.querySelector("#old").remove();

// Many elements at once: build a fragment, insert once
const frag = document.createDocumentFragment();
for (const name of ["Ada", "Grace"]) {
  const item = document.createElement("li");
  item.textContent = name;
  frag.append(item);
}
list.append(frag);`, 'js'),
    ],
  },
  {
    id: 'dom-css', title: 'DOM Changing CSS',
    body: [
      `<p>Prefer toggling <b>classes</b> (styling stays in CSS). Use <code>style</code> for dynamic values.</p>`,
      CODE(`
const box = document.querySelector(".box");
box.classList.add("active");
box.classList.remove("hidden");
box.classList.toggle("open");               // add or remove
box.classList.contains("active");           // true
box.classList.replace("old", "new");

box.style.backgroundColor = "tomato";       // camelCase property names
box.style.setProperty("--progress", "40%"); // CSS custom property
box.style.display = "none";                 // hide (or use the hidden attribute)

getComputedStyle(box).width;                // the final computed value`, 'js'),
    ],
  },
  {
    id: 'dom-events', title: 'DOM Events & Listeners',
    body: [
      `<p><code>el.addEventListener(type, handler, options)</code> attaches a handler. You can add several handlers for the same event, and remove one with <code>removeEventListener</code> (it needs the same function reference).</p>
<ul><li><b>Bubbling</b>: events travel up from the target to its ancestors. Capturing goes the other way (<code>{ capture: true }</code>).</li>
<li><code>event.target</code> is the element that was clicked; <code>event.currentTarget</code> is the element with the listener.</li>
<li><code>event.preventDefault()</code> stops the default action; <code>event.stopPropagation()</code> stops bubbling.</li>
<li>Options: <code>{ once: true }</code>, <code>{ passive: true }</code> (for scroll and touch handlers), <code>{ signal }</code>.</li></ul>`,
      CODE(`
// Event delegation: one listener on the parent handles all children
document.querySelector("#list").addEventListener("click", (e) => {
  const item = e.target.closest("li");
  if (item) item.classList.toggle("done");
});

// Keyboard
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeDialog();
  if ((e.ctrlKey || e.metaKey) && e.key === "s") { e.preventDefault(); save(); }
});

// Remove listeners together with an AbortController
const controller = new AbortController();
window.addEventListener("resize", onResize, { signal: controller.signal });
controller.abort();   // removes it`, 'js'),
    ],
  },
  {
    id: 'dom-forms', title: 'DOM Forms',
    body: [
      `<p>Read field values with <code>input.value</code> (always a string; use <code>valueAsNumber</code> for numbers), <code>checkbox.checked</code> and <code>select.value</code>. Handle the form's <code>submit</code> event and call <code>preventDefault()</code> to process it in JavaScript.</p>`,
      CODE(`
<form id="signup" novalidate>
  <input name="email" type="email" required>
  <input name="age" type="number" min="18">
  <button>Sign up</button>
</form>
<script>
  const form = document.querySelector("#signup");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {            // HTML5 constraint validation
      form.reportValidity();
      return;
    }
    const data = Object.fromEntries(new FormData(form));   // { email, age }
    console.log(data);
  });
  form.email.addEventListener("input", (e) => {
    e.target.setCustomValidity(e.target.value.endsWith(".test") ? "Use a real domain" : "");
  });
</script>`, 'html'),
      `<div class="note">Client-side validation improves the user experience, but always validate again on the server.</div>`,
    ],
  },
  {
    id: 'dom-navigation', title: 'DOM Navigation & Nodes',
    body: [
      `<table><tr><th>Property</th><th>Gives</th></tr>
<tr><td><code>parentElement</code> / <code>parentNode</code></td><td>The parent</td></tr>
<tr><td><code>children</code> (elements) / <code>childNodes</code> (all nodes, including text)</td><td>The children</td></tr>
<tr><td><code>firstElementChild</code> / <code>lastElementChild</code></td><td>The first / last child element</td></tr>
<tr><td><code>nextElementSibling</code> / <code>previousElementSibling</code></td><td>The neighbours</td></tr>
<tr><td><code>nodeType</code> / <code>nodeName</code></td><td>1 = element, 3 = text; the tag name</td></tr></table>
<h2>NodeList vs HTMLCollection</h2>
<p><code>querySelectorAll</code> returns a <b>static NodeList</b> (a snapshot, with <code>forEach</code>). <code>children</code> and <code>getElementsBy…</code> return a <b>live HTMLCollection</b> that updates automatically. Convert either to an array with <code>[...list]</code> or <code>Array.from(list)</code>.</p>`,
      CODE(`
const item = document.querySelector("li.active");
item.parentElement.classList.add("has-active");
item.nextElementSibling?.classList.add("next");
const allItems = [...item.parentElement.children];
const index = allItems.indexOf(item);`, 'js'),
    ],
  },
  {
    id: 'dom-animations', title: 'DOM Animations',
    body: [
      `<p>Prefer CSS transitions and animations, toggled with classes. For JavaScript-driven animation, use <code>requestAnimationFrame</code> (in sync with the screen refresh) or the Web Animations API.</p>`,
      CODE(`
const ball = document.querySelector(".ball");
let start;
function step(time) {
  start ??= time;
  const progress = Math.min((time - start) / 1000, 1);   // 0 → 1 over one second
  ball.style.transform = \`translateX(\${progress * 300}px)\`;
  if (progress < 1) requestAnimationFrame(step);
}
requestAnimationFrame(step);

// Web Animations API
ball.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: "ease-out" });

// Respect the user's motion preference
if (matchMedia("(prefers-reduced-motion: reduce)").matches) { /* skip animations */ }`, 'js'),
    ],
  },
]);

addDocs('javascript', 'JS Browser BOM', [
  {
    id: 'bom-window', title: 'Window, Screen & Navigator',
    body: [
      `<p>The <b>Browser Object Model</b> gives access to the browser itself. <code>window</code> is the global object in browsers (<code>globalThis</code> works everywhere).</p>
<table><tr><th>Property</th><th>Gives</th></tr>
<tr><td><code>window.innerWidth</code> / <code>innerHeight</code></td><td>The viewport size</td></tr>
<tr><td><code>screen.width</code> / <code>availWidth</code></td><td>The screen size</td></tr>
<tr><td><code>navigator.language</code>, <code>userAgent</code>, <code>onLine</code></td><td>Browser information</td></tr>
<tr><td><code>navigator.clipboard</code>, <code>geolocation</code>, <code>share</code></td><td>Device APIs</td></tr>
<tr><td><code>window.matchMedia(query)</code></td><td>Media queries in JavaScript</td></tr>
<tr><td><code>window.open()</code>, <code>scrollTo()</code></td><td>Window actions</td></tr></table>`,
      CODE(`
console.log(innerWidth, innerHeight, screen.width, navigator.language);
const dark = matchMedia("(prefers-color-scheme: dark)").matches;
window.scrollTo({ top: 0, behavior: "smooth" });
await navigator.clipboard.writeText("Copied!");`, 'js'),
    ],
  },
  {
    id: 'bom-location', title: 'Location & History',
    body: [
      `<table><tr><th>Member</th><th>Does</th></tr>
<tr><td><code>location.href</code></td><td>The full URL (assign to it to navigate)</td></tr>
<tr><td><code>location.pathname</code>, <code>search</code>, <code>hash</code>, <code>origin</code></td><td>Parts of the URL</td></tr>
<tr><td><code>location.reload()</code>, <code>location.replace(url)</code></td><td>Reload / navigate without adding a history entry</td></tr>
<tr><td><code>history.back()</code>, <code>forward()</code>, <code>go(n)</code></td><td>Move through history</td></tr>
<tr><td><code>history.pushState(state, "", url)</code></td><td>Change the URL without reloading (SPA routing)</td></tr>
<tr><td><code>popstate</code> event</td><td>Fires on the back/forward buttons</td></tr></table>`,
      CODE(`
const params = new URLSearchParams(location.search);   // ?page=2&sort=price
const page = Number(params.get("page") ?? 1);

history.pushState({ page: 3 }, "", "?page=3");
window.addEventListener("popstate", (e) => render(e.state?.page ?? 1));`, 'js'),
    ],
  },
  {
    id: 'bom-popups', title: 'Popup Boxes',
    body: [
      `<table><tr><th>Function</th><th>Shows</th><th>Returns</th></tr>
<tr><td><code>alert("msg")</code></td><td>A message with OK</td><td><code>undefined</code></td></tr>
<tr><td><code>confirm("msg")</code></td><td>OK / Cancel</td><td><code>true</code>/<code>false</code></td></tr>
<tr><td><code>prompt("msg", default)</code></td><td>A text input</td><td>A string, or <code>null</code></td></tr></table>`,
      CODE(`
if (confirm("Delete this file?")) deleteFile();
const name = prompt("Your name?", "guest");`, 'js'),
      `<p>These block the whole page and can't be styled. Real apps use a custom dialog, such as the HTML <code>&lt;dialog&gt;</code> element with <code>dialog.showModal()</code>.</p>`,
    ],
  },
  {
    id: 'bom-timing', title: 'Timing Events',
    body: [
      `<p><code>setTimeout(fn, ms)</code> runs once; <code>setInterval(fn, ms)</code> repeats. Both return an ID for <code>clearTimeout</code>/<code>clearInterval</code>. The delay is a minimum, and browsers throttle timers in background tabs.</p>`,
      CODE(`
const timer = setInterval(() => {
  clock.textContent = new Date().toLocaleTimeString();
}, 1000);
stopButton.onclick = () => clearInterval(timer);

// A safer repeating loop: the next run is scheduled only after the previous one finishes
async function poll() {
  await refresh();
  setTimeout(poll, 5000);
}`, 'js'),
      TRY(`
let ticks = 0;
function tick() {
  ticks++;
  console.log("tick", ticks);
  if (ticks < 3) setTimeout(tick, 10);
}
tick();`),
    ],
  },
  {
    id: 'bom-cookies', title: 'JS Cookies',
    body: [
      `<p>Cookies are small strings stored by the browser and sent to the server with every request to that site. They suit sessions and settings that the server needs to see.</p>`,
      CODE(`
document.cookie = "theme=dark; max-age=31536000; path=/; SameSite=Lax; Secure";
document.cookie;   // "theme=dark; other=value"  (all visible cookies, as one string)

const getCookie = (name) =>
  document.cookie.split("; ").find(c => c.startsWith(name + "="))?.split("=")[1];

document.cookie = "theme=; max-age=0; path=/";   // delete`, 'js'),
      `<table><tr><th>Attribute</th><th>Meaning</th></tr>
<tr><td><code>max-age</code> / <code>expires</code></td><td>Lifetime (otherwise the cookie lasts for the session only)</td></tr>
<tr><td><code>Secure</code></td><td>Sent over HTTPS only</td></tr>
<tr><td><code>HttpOnly</code></td><td>Not readable from JavaScript (server-set only). Use it for session tokens.</td></tr>
<tr><td><code>SameSite=Lax|Strict|None</code></td><td>Protects against CSRF</td></tr></table>`,
    ],
  },
]);

addDocs('javascript', 'JS Web APIs', [
  {
    id: 'web-storage', title: 'Web Storage API',
    body: [
      `<p><code>localStorage</code> keeps data until it's cleared; <code>sessionStorage</code> keeps it until the tab closes. Both store <b>strings only</b> (about 5 MB per origin), and both are synchronous.</p>`,
      CODE(`
localStorage.setItem("settings", JSON.stringify({ theme: "dark", fontSize: 16 }));
const settings = JSON.parse(localStorage.getItem("settings") ?? "{}");
localStorage.removeItem("settings");
localStorage.clear();

// React to changes made in other tabs
window.addEventListener("storage", (e) => console.log(e.key, e.newValue));`, 'js'),
      `<div class="note warn">Never store passwords or tokens in localStorage: any script on the page (for example via XSS) can read it. For large or structured data, use IndexedDB.</div>`,
    ],
  },
  {
    id: 'fetch-api', title: 'Fetch API',
    body: [
      `<p><code>fetch()</code> makes HTTP requests and returns a promise for the response. It only rejects on network errors, so check <code>response.ok</code> yourself.</p>`,
      CODE(`
// GET
const res = await fetch("https://api.example.com/users?page=1");
if (!res.ok) throw new Error("HTTP " + res.status);
const users = await res.json();

// POST JSON
const created = await fetch("/api/users", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ name: "Ada" }),
}).then(r => r.json());

// Timeout / cancel
const r2 = await fetch(url, { signal: AbortSignal.timeout(5000) });`, 'js'),
      TRY(`
// Build URLs safely with URL and URLSearchParams
const url = new URL("https://api.example.com/search");
url.searchParams.set("q", "javascript books");
url.searchParams.set("page", 2);
console.log(url.toString());
console.log(new URLSearchParams("a=1&b=two").get("b"));`),
    ],
  },
  {
    id: 'web-workers', title: 'Web Workers API',
    body: [
      `<p>A Web Worker runs JavaScript on a <b>background thread</b>, so heavy work doesn't freeze the page. Workers can't touch the DOM; they communicate through messages.</p>`,
      CODE(`
// main.js
const worker = new Worker("worker.js");
worker.postMessage({ numbers: [1, 2, 3] });
worker.onmessage = (e) => console.log("sum:", e.data);
worker.onerror = (e) => console.error(e.message);

// worker.js
self.onmessage = (e) => {
  const sum = e.data.numbers.reduce((a, b) => a + b, 0);
  self.postMessage(sum);
};`, 'js'),
      `<p>The code editor in this app runs your code in a Web Worker, which is why it can stop endless loops without freezing the page.</p>`,
    ],
  },
  {
    id: 'web-apis-more', title: 'More Web APIs',
    body: [
      `<table><tr><th>API</th><th>Use</th></tr>
<tr><td>Geolocation</td><td><code>navigator.geolocation.getCurrentPosition(ok, fail)</code> (asks permission)</td></tr>
<tr><td>Clipboard</td><td><code>navigator.clipboard.writeText(text)</code></td></tr>
<tr><td>Notifications</td><td><code>Notification.requestPermission()</code>, <code>new Notification(title)</code></td></tr>
<tr><td>IntersectionObserver</td><td>Detects when elements become visible (lazy loading, infinite scroll)</td></tr>
<tr><td>ResizeObserver / MutationObserver</td><td>Element size changes / DOM changes</td></tr>
<tr><td>IndexedDB</td><td>A large client-side database</td></tr>
<tr><td>Service Worker</td><td>Offline support, caching, push notifications (PWAs)</td></tr>
<tr><td>WebSocket / EventSource</td><td>Real-time, two-way / server-push data</td></tr>
<tr><td>Canvas / WebGL / WebGPU</td><td>2D and 3D graphics</td></tr>
<tr><td>Web Audio, MediaDevices</td><td>Sound, camera and microphone</td></tr>
<tr><td>Intl</td><td>Formatting dates, numbers and plurals for each locale</td></tr></table>`,
      TRY(`
console.log(new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(1234.5));
console.log(new Intl.NumberFormat("en", { notation: "compact" }).format(1250000));
console.log(new Intl.PluralRules("en").select(1), new Intl.PluralRules("en").select(2));
console.log(new Intl.ListFormat("en", { type: "conjunction" }).format(["Ada", "Grace", "Linus"]));`),
    ],
  },
]);

addDocs('javascript', 'JS References', [
  {
    id: 'ref-string', title: 'String Reference',
    body: [
      `<table><tr><th>Member</th><th>Description</th></tr>
<tr><td><code>length</code></td><td>The length of the string</td></tr>
<tr><td><code>at()</code> <code>charAt()</code> <code>charCodeAt()</code> <code>codePointAt()</code></td><td>Character / code at an index</td></tr>
<tr><td><code>concat()</code></td><td>Joins strings</td></tr>
<tr><td><code>endsWith()</code> <code>startsWith()</code> <code>includes()</code></td><td>Tests the content</td></tr>
<tr><td><code>indexOf()</code> <code>lastIndexOf()</code> <code>search()</code></td><td>Finds a position</td></tr>
<tr><td><code>match()</code> <code>matchAll()</code></td><td>Regex matches</td></tr>
<tr><td><code>localeCompare()</code></td><td>Locale-aware comparison</td></tr>
<tr><td><code>normalize()</code></td><td>Unicode normalisation</td></tr>
<tr><td><code>padStart()</code> <code>padEnd()</code></td><td>Pads to a length</td></tr>
<tr><td><code>repeat()</code></td><td>Repeats</td></tr>
<tr><td><code>replace()</code> <code>replaceAll()</code></td><td>Replaces text</td></tr>
<tr><td><code>slice()</code> <code>substring()</code></td><td>Extracts a part</td></tr>
<tr><td><code>split()</code></td><td>Splits into an array</td></tr>
<tr><td><code>toLowerCase()</code> <code>toUpperCase()</code> <code>toLocaleUpperCase()</code></td><td>Changes case</td></tr>
<tr><td><code>trim()</code> <code>trimStart()</code> <code>trimEnd()</code></td><td>Removes whitespace</td></tr>
<tr><td><code>String.raw\`\`</code> <code>String.fromCharCode()</code></td><td>Static helpers</td></tr></table>`,
    ],
  },
  {
    id: 'ref-array', title: 'Array Reference',
    body: [
      `<table><tr><th>Member</th><th>Description</th></tr>
<tr><td><code>Array.from()</code> <code>Array.of()</code> <code>Array.isArray()</code> <code>Array.fromAsync()</code></td><td>Static helpers</td></tr>
<tr><td><code>length</code></td><td>The number of elements (writable)</td></tr>
<tr><td><code>at()</code></td><td>The element at an index (negative counts from the end)</td></tr>
<tr><td><code>concat()</code> <code>join()</code> <code>toString()</code></td><td>Combine</td></tr>
<tr><td><code>copyWithin()</code> <code>fill()</code></td><td>Fill / copy within (mutating)</td></tr>
<tr><td><code>entries()</code> <code>keys()</code> <code>values()</code></td><td>Iterators</td></tr>
<tr><td><code>every()</code> <code>some()</code></td><td>Test all / any</td></tr>
<tr><td><code>filter()</code> <code>map()</code> <code>flat()</code> <code>flatMap()</code> <code>forEach()</code></td><td>Iterate and transform</td></tr>
<tr><td><code>find()</code> <code>findIndex()</code> <code>findLast()</code> <code>findLastIndex()</code></td><td>Search with a test</td></tr>
<tr><td><code>includes()</code> <code>indexOf()</code> <code>lastIndexOf()</code></td><td>Search for a value</td></tr>
<tr><td><code>pop()</code> <code>push()</code> <code>shift()</code> <code>unshift()</code></td><td>Add / remove at the ends (mutating)</td></tr>
<tr><td><code>reduce()</code> <code>reduceRight()</code></td><td>Reduce to one value</td></tr>
<tr><td><code>reverse()</code> <code>sort()</code> <code>splice()</code></td><td>Mutating reorder / edit</td></tr>
<tr><td><code>toReversed()</code> <code>toSorted()</code> <code>toSpliced()</code> <code>with()</code></td><td>Copying versions (ES2023)</td></tr>
<tr><td><code>slice()</code></td><td>Copy a part</td></tr></table>`,
    ],
  },
  {
    id: 'ref-object', title: 'Object & Global Reference',
    body: [
      `<h2>Object static methods</h2>
<table><tr><th>Method</th><th>Description</th></tr>
<tr><td><code>Object.assign()</code></td><td>Copy properties</td></tr>
<tr><td><code>Object.create()</code></td><td>Create an object with a given prototype</td></tr>
<tr><td><code>Object.defineProperty()</code> / <code>defineProperties()</code></td><td>Define properties with descriptors</td></tr>
<tr><td><code>Object.entries()</code> <code>keys()</code> <code>values()</code> <code>fromEntries()</code></td><td>Convert to and from arrays</td></tr>
<tr><td><code>Object.freeze()</code> <code>seal()</code> <code>preventExtensions()</code> + <code>isFrozen()</code>…</td><td>Lock objects</td></tr>
<tr><td><code>Object.getPrototypeOf()</code> / <code>setPrototypeOf()</code></td><td>The prototype</td></tr>
<tr><td><code>Object.getOwnPropertyNames()</code> / <code>getOwnPropertySymbols()</code> / <code>getOwnPropertyDescriptor()</code></td><td>Inspect properties</td></tr>
<tr><td><code>Object.groupBy()</code> <code>Object.hasOwn()</code> <code>Object.is()</code></td><td>Group, own-property check, SameValue comparison</td></tr></table>
<h2>Global functions</h2>
<table><tr><th>Function</th><th>Description</th></tr>
<tr><td><code>parseInt()</code> <code>parseFloat()</code> <code>isNaN()</code> <code>isFinite()</code></td><td>Number helpers (prefer the <code>Number.</code> versions)</td></tr>
<tr><td><code>encodeURIComponent()</code> <code>decodeURIComponent()</code> <code>encodeURI()</code></td><td>URL encoding</td></tr>
<tr><td><code>structuredClone()</code></td><td>Deep copy</td></tr>
<tr><td><code>setTimeout()</code> <code>setInterval()</code> <code>queueMicrotask()</code></td><td>Scheduling</td></tr>
<tr><td><code>JSON.parse()</code> <code>JSON.stringify()</code></td><td>JSON</td></tr>
<tr><td><code>globalThis</code></td><td>The global object in any environment</td></tr></table>`,
      TRY(`
console.log(encodeURIComponent("a b&c=d"), decodeURIComponent("a%20b"));
const deep = structuredClone({ d: new Date(0), list: [1, { x: 2 }] });
console.log(deep.d instanceof Date, deep.list[1].x);
console.log(Object.is(0, -0), Object.getOwnPropertyNames(Math).includes("PI"));`),
    ],
  },
]);
