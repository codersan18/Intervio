// JavaScript documentation, part 3: collections, types, errors, scope and good practice.
addDocs('javascript', 'JS Collections', [
  {
    id: 'iterables', title: 'JS Iterables',
    body: [
      `<p>An <b>iterable</b> is an object you can loop over with <code>for…of</code>. Arrays, strings, Maps, Sets, <code>arguments</code>, NodeLists and generators are iterable. Plain objects are not.</p>
<p>An object is iterable if it has a <code>[Symbol.iterator]()</code> method that returns an <b>iterator</b>: an object with a <code>next()</code> method returning <code>{ value, done }</code>.</p>`,
      TRY(`
const it = ["a", "b"][Symbol.iterator]();
console.log(it.next(), it.next(), it.next());

// A custom iterable
const countdown = {
  from: 3,
  [Symbol.iterator]() {
    let n = this.from;
    return { next: () => (n >= 0 ? { value: n--, done: false } : { value: undefined, done: true }) };
  },
};
console.log([...countdown]);
for (const n of countdown) console.log(n);

// The same with a generator
const range = { *[Symbol.iterator]() { for (let i = 1; i <= 3; i++) yield i * 10; } };
console.log(Array.from(range));`),
      `<p>Iterables work with <code>for…of</code>, spread <code>[...x]</code>, destructuring, <code>Array.from</code>, <code>new Map(x)</code>, <code>new Set(x)</code>, <code>Promise.all(x)</code> and <code>yield*</code>.</p>`,
    ],
  },
  {
    id: 'sets', title: 'JS Sets',
    body: [
      `<p>A <code>Set</code> stores <b>unique</b> values of any type, in insertion order.</p>
<table><tr><th>Member</th><th>Does</th></tr>
<tr><td><code>new Set(iterable)</code></td><td>Creates a set</td></tr>
<tr><td><code>add(v)</code>, <code>delete(v)</code>, <code>clear()</code></td><td>Changes the set</td></tr>
<tr><td><code>has(v)</code></td><td>Checks membership: O(1), fast</td></tr>
<tr><td><code>size</code></td><td>The number of values</td></tr>
<tr><td><code>forEach</code>, <code>values()</code>, <code>keys()</code>, <code>entries()</code></td><td>Iterate</td></tr>
<tr><td><code>union</code>, <code>intersection</code>, <code>difference</code>, <code>symmetricDifference</code>, <code>isSubsetOf</code>, <code>isSupersetOf</code>, <code>isDisjointFrom</code></td><td>Set maths (ES2025)</td></tr></table>`,
      TRY(`
const letters = new Set(["a", "b", "a", "c"]);
letters.add("d").add("a");
console.log(letters.size, letters.has("b"), [...letters]);
letters.delete("b");
for (const l of letters) console.log(l);

// Remove duplicates from an array
console.log([...new Set([3, 1, 3, 2, 1])]);

// Set operations that work everywhere
const a = new Set([1, 2, 3]), b = new Set([2, 3, 4]);
console.log([...a].filter(x => b.has(x)), [...new Set([...a, ...b])], [...a].filter(x => !b.has(x)));`),
      `<p>Objects are compared by reference: two different <code>{ id: 1 }</code> objects are both kept. <code>WeakSet</code> holds objects weakly (good for "already processed" flags).</p>`,
    ],
  },
  {
    id: 'maps', title: 'JS Maps',
    body: [
      `<p>A <code>Map</code> holds key–value pairs where <b>keys can be any type</b> (objects, functions, numbers), keeps insertion order, and has a <code>size</code>.</p>
<table><tr><th>Member</th><th>Does</th></tr>
<tr><td><code>new Map([[k, v], …])</code></td><td>Creates a map</td></tr>
<tr><td><code>set(k, v)</code>, <code>get(k)</code>, <code>has(k)</code>, <code>delete(k)</code>, <code>clear()</code></td><td>Basic operations</td></tr>
<tr><td><code>size</code></td><td>The number of entries</td></tr>
<tr><td><code>keys()</code>, <code>values()</code>, <code>entries()</code>, <code>forEach</code></td><td>Iterate in insertion order</td></tr>
<tr><td><code>Map.groupBy(items, fn)</code></td><td>Groups items (ES2024)</td></tr></table>`,
      TRY(`
const stock = new Map([["apples", 500], ["bananas", 300]]);
stock.set("oranges", 200).set("apples", 450);
console.log(stock.get("apples"), stock.has("kiwi"), stock.size);
for (const [fruit, qty] of stock) console.log(fruit, qty);

// Counting words
const counts = new Map();
for (const w of "to be or not to be".split(" ")) counts.set(w, (counts.get(w) ?? 0) + 1);
console.log(counts, Object.fromEntries(counts));

// Object keys
const meta = new Map();
const el = { id: "button" };
meta.set(el, { clicks: 3 });
console.log(meta.get(el));`),
      `<h2>Map vs Object</h2>
<table><tr><th></th><th>Map</th><th>Object</th></tr>
<tr><td>Key types</td><td>Any value</td><td>Strings and symbols</td></tr>
<tr><td>Size</td><td><code>map.size</code></td><td><code>Object.keys(o).length</code></td></tr>
<tr><td>Iteration</td><td>Directly iterable</td><td>Needs <code>Object.entries</code></td></tr>
<tr><td>Frequent adds and removes</td><td>Optimised for it</td><td>Slower</td></tr>
<tr><td>JSON</td><td>Not directly</td><td>Yes</td></tr></table>`,
    ],
  },
]);

addDocs('javascript', 'JS Types & Syntax', [
  {
    id: 'typeof', title: 'JS typeof',
    body: [
      `<table><tr><th>Expression</th><th>typeof result</th></tr>
<tr><td><code>"text"</code></td><td>"string"</td></tr><tr><td><code>3.14</code>, <code>NaN</code></td><td>"number"</td></tr>
<tr><td><code>10n</code></td><td>"bigint"</td></tr><tr><td><code>true</code></td><td>"boolean"</td></tr>
<tr><td><code>undefined</code>, undeclared variable</td><td>"undefined"</td></tr><tr><td><code>Symbol()</code></td><td>"symbol"</td></tr>
<tr><td><code>function () {}</code>, <code>class {}</code></td><td>"function"</td></tr>
<tr><td><code>{}</code>, <code>[]</code>, <code>new Date()</code>, <code>null</code></td><td>"object"</td></tr></table>`,
      TRY(`
console.log(typeof "x", typeof 1, typeof NaN, typeof 1n, typeof false);
console.log(typeof undefined, typeof notDeclaredAnywhere, typeof Symbol());
console.log(typeof (() => {}), typeof class {}, typeof null, typeof [], typeof new Date());

// Better checks
console.log(Array.isArray([]), [] instanceof Array, new Date() instanceof Date);
console.log(Object.prototype.toString.call(null), Object.prototype.toString.call([]));
const isPlainObject = v => v !== null && typeof v === "object" && !Array.isArray(v);
console.log(isPlainObject({}), isPlainObject([]), isPlainObject(null));`),
    ],
  },
  {
    id: 'type-conversion', title: 'JS Type Conversion',
    body: [
      `<h2>Explicit conversion</h2>
<table><tr><th>To</th><th>How</th></tr>
<tr><td>Number</td><td><code>Number(x)</code>, <code>+x</code>, <code>parseInt(x, 10)</code>, <code>parseFloat(x)</code></td></tr>
<tr><td>String</td><td><code>String(x)</code>, <code>x.toString()</code>, <code>\`\${x}\`</code></td></tr>
<tr><td>Boolean</td><td><code>Boolean(x)</code>, <code>!!x</code></td></tr></table>`,
      TRY(`
console.log(Number("3.14"), Number(" 42 "), Number(""), Number("abc"), Number(null), Number(undefined));
console.log(Number(true), Number([]), Number([5]), Number([1, 2]), +"7");
console.log(String(123), String(null), String([1, 2]), String({}), (255).toString(2));
console.log(Boolean("false"), Boolean(0), !!"hi");`),
      `<h2>Automatic conversion</h2>
<p><code>+</code> with a string produces a string; the other arithmetic operators convert to numbers; <code>==</code> converts before comparing. Objects are converted with <code>valueOf()</code>/<code>toString()</code> (or <code>Symbol.toPrimitive</code>).</p>`,
      TRY(`
console.log("5" + 2, "5" - 2, "5" * "2", true + 1, [] + [], [] + {}, 1 + null, 1 + undefined);
console.log(1 == "1", 0 == "", 0 == "0", "" == "0", null == 0, null >= 0);`),
    ],
  },
  {
    id: 'destructuring', title: 'JS Destructuring',
    body: [
      `<p>Destructuring unpacks values from arrays, or properties from objects, into variables.</p>`,
      TRY(`
// Objects: by name, with renaming and defaults
const user = { name: "Ada", age: 36, address: { city: "London" } };
const { name, age: years, role = "user", address: { city } } = user;
console.log(name, years, role, city);

// Arrays: by position, skipping and rest
const [first, , third, ...rest] = [10, 20, 30, 40, 50];
console.log(first, third, rest);

// Swapping variables
let a = 1, b = 2;
[a, b] = [b, a];
console.log(a, b);

// In function parameters
function show({ title, tags = [] }) { return title + " (" + tags.length + " tags)"; }
console.log(show({ title: "Post" }));

// Remove a property immutably
const { password, ...safeUser } = { id: 1, password: "secret", email: "a@b.test" };
console.log(safeUser);

for (const [key, value] of Object.entries({ x: 1, y: 2 })) console.log(key, value);`),
    ],
  },
  {
    id: 'bitwise', title: 'JS Bitwise',
    body: [
      `<p>Bitwise operators work on 32-bit signed integers.</p>
<table><tr><th>Operator</th><th>Name</th><th>Example</th></tr>
<tr><td><code>&amp;</code></td><td>AND</td><td><code>5 &amp; 1</code> → 1</td></tr>
<tr><td><code>|</code></td><td>OR</td><td><code>5 | 1</code> → 5</td></tr>
<tr><td><code>^</code></td><td>XOR</td><td><code>5 ^ 1</code> → 4</td></tr>
<tr><td><code>~</code></td><td>NOT</td><td><code>~5</code> → -6</td></tr>
<tr><td><code>&lt;&lt;</code></td><td>Left shift</td><td><code>5 &lt;&lt; 1</code> → 10</td></tr>
<tr><td><code>&gt;&gt;</code></td><td>Signed right shift</td><td><code>-5 &gt;&gt; 1</code> → -3</td></tr>
<tr><td><code>&gt;&gt;&gt;</code></td><td>Unsigned right shift</td><td><code>-5 &gt;&gt;&gt; 1</code> → 2147483645</td></tr></table>`,
      TRY(`
console.log(5 & 1, 5 | 1, 5 ^ 1, ~5, 5 << 1, -5 >> 1, -5 >>> 1);
console.log((12).toString(2), parseInt("1100", 2));

// Flags in one number
const READ = 1, WRITE = 2, EXEC = 4;
let perms = READ | WRITE;
console.log(Boolean(perms & WRITE), Boolean(perms & EXEC));
perms &= ~WRITE;               // remove WRITE
console.log(perms);

const isEven = n => (n & 1) === 0;
console.log(isEven(10), isEven(7));`),
    ],
  },
  {
    id: 'regexp', title: 'JS RegExp',
    body: [
      `<p>A regular expression is a search pattern: <code>/pattern/flags</code>.</p>
<table><tr><th>Pattern</th><th>Matches</th></tr>
<tr><td><code>\\d</code> <code>\\w</code> <code>\\s</code></td><td>Digit, word character, whitespace (uppercase = NOT)</td></tr>
<tr><td><code>.</code></td><td>Any character except a newline</td></tr>
<tr><td><code>[abc]</code> <code>[^abc]</code> <code>[a-z]</code></td><td>Character sets</td></tr>
<tr><td><code>^</code> <code>$</code> <code>\\b</code></td><td>Start, end, word boundary</td></tr>
<tr><td><code>*</code> <code>+</code> <code>?</code> <code>{n,m}</code></td><td>Quantifiers (add <code>?</code> for lazy)</td></tr>
<tr><td><code>(x)</code> <code>(?&lt;name&gt;x)</code> <code>(?:x)</code></td><td>Capture, named group, non-capturing group</td></tr>
<tr><td><code>x|y</code></td><td>Either</td></tr>
<tr><td><code>x(?=y)</code> <code>x(?!y)</code> <code>(?&lt;=y)x</code></td><td>Lookahead / lookbehind</td></tr></table>
<p>Flags: <code>g</code> (global), <code>i</code> (ignore case), <code>m</code> (multiline), <code>s</code> (dotAll), <code>u</code>/<code>v</code> (Unicode), <code>y</code> (sticky), <code>d</code> (indices).</p>`,
      TRY(`
console.log(/^\\d{5}$/.test("12345"), /^\\d{5}$/.test("1234a"));
console.log("Is this all there is?".match(/is/gi));
console.log("2026-12-14".replace(/(\\d+)-(\\d+)-(\\d+)/, "$3/$2/$1"));
const m = "Price: 42 EUR".match(/(?<amount>\\d+) (?<cur>[A-Z]{3})/);
console.log(m.groups.amount, m.groups.cur);
console.log("a1b2c3".replace(/\\d/g, d => d * 2));
console.log("one, two;three".split(/[,;]\\s*/));
const email = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
console.log(email.test("ada@example.com"), email.test("bad@"));`),
    ],
  },
  {
    id: 'precedence', title: 'JS Operator Precedence',
    body: [
      `<p>Precedence decides which operator is applied first. From highest to lowest (simplified):</p>
<table><tr><th>Level</th><th>Operators</th></tr>
<tr><td>1</td><td><code>( )</code> grouping, <code>.</code> <code>?.</code> <code>[]</code> member access, <code>new</code>, <code>f()</code> call</td></tr>
<tr><td>2</td><td>Postfix <code>x++</code> <code>x--</code></td></tr>
<tr><td>3</td><td>Prefix <code>! ~ + - ++x --x typeof void delete await</code></td></tr>
<tr><td>4</td><td><code>**</code> (right to left)</td></tr>
<tr><td>5</td><td><code>* / %</code></td></tr>
<tr><td>6</td><td><code>+ -</code></td></tr>
<tr><td>7</td><td><code>&lt;&lt; &gt;&gt; &gt;&gt;&gt;</code></td></tr>
<tr><td>8</td><td><code>&lt; &lt;= &gt; &gt;= in instanceof</code></td></tr>
<tr><td>9</td><td><code>== != === !==</code></td></tr>
<tr><td>10</td><td><code>&amp;</code>, then <code>^</code>, then <code>|</code></td></tr>
<tr><td>11</td><td><code>&amp;&amp;</code>, then <code>||</code> and <code>??</code></td></tr>
<tr><td>12</td><td><code>? :</code>, assignment <code>= += …</code>, arrow <code>=&gt;</code>, <code>yield</code>, spread</td></tr>
<tr><td>13</td><td><code>,</code> comma</td></tr></table>`,
      TRY(`
console.log(2 + 3 * 4, (2 + 3) * 4, 2 ** 3 ** 2, -(2 ** 2));
console.log(true || false && false, (true || false) && false);
console.log(typeof 1 + 1, typeof (1 + 1));
console.log(1 < 2 < 3, 3 > 2 > 1);   // (3 > 2) is true, and true > 1 is false`),
    ],
  },
]);

addDocs('javascript', 'JS Errors & Scope', [
  {
    id: 'errors', title: 'JS Errors',
    body: [
      `<p><code>try</code> runs code, <code>catch</code> handles an error, <code>finally</code> always runs, and <code>throw</code> creates your own error.</p>`,
      TRY(`
function divide(a, b) {
  if (b === 0) throw new RangeError("Cannot divide by zero");
  return a / b;
}
try {
  console.log(divide(10, 2));
  console.log(divide(1, 0));
} catch (err) {
  console.log(err.name + ": " + err.message);
} finally {
  console.log("done");
}

try { null.length; } catch (e) { console.log(e.name); }
try { undefinedFunction(); } catch (e) { console.log(e.name); }
try { JSON.parse("{bad"); } catch (e) { console.log(e.name); }`),
      `<h2>Error types</h2>
<table><tr><th>Name</th><th>Thrown when</th></tr>
<tr><td><code>ReferenceError</code></td><td>Using an undeclared variable</td></tr>
<tr><td><code>TypeError</code></td><td>A value isn't the expected type (calling a non-function, reading a property of null)</td></tr>
<tr><td><code>SyntaxError</code></td><td>Invalid code or JSON</td></tr>
<tr><td><code>RangeError</code></td><td>A number is out of range</td></tr>
<tr><td><code>URIError</code></td><td>Bad <code>encodeURI</code>/<code>decodeURI</code> input</td></tr>
<tr><td><code>AggregateError</code></td><td>Several errors at once (<code>Promise.any</code>)</td></tr></table>
<h2>Custom errors</h2>`,
      TRY(`
class ValidationError extends Error {
  constructor(field, message) {
    super(message);
    this.name = "ValidationError";
    this.field = field;
  }
}
try {
  throw new ValidationError("email", "Email is required");
} catch (e) {
  if (e instanceof ValidationError) console.log(e.field, "-", e.message);
  else throw e;
}
const wrapped = new Error("Could not save order", { cause: new Error("Disk full") });
console.log(wrapped.message, "<-", wrapped.cause.message);`),
    ],
  },
  {
    id: 'scope', title: 'JS Scope',
    body: [
      `<p>Scope determines where variables are visible.</p>
<table><tr><th>Scope</th><th>Created by</th></tr>
<tr><td>Global</td><td>Code outside any function or block</td></tr>
<tr><td>Module</td><td>The top level of an ES module file</td></tr>
<tr><td>Function</td><td>Every function (<code>var</code>, <code>let</code> and <code>const</code> inside it)</td></tr>
<tr><td>Block</td><td><code>{ }</code> blocks (<code>let</code>, <code>const</code>, <code>class</code> only)</td></tr></table>
<p>JavaScript uses <b>lexical scope</b>: inner functions can see the variables of the outer functions they are written inside. Lookups walk outward along the <b>scope chain</b>.</p>`,
      TRY(`
const app = "global";
function outer() {
  const level = "outer";
  function inner() {
    const level2 = "inner";
    return [app, level, level2].join(" > ");   // inner sees all enclosing scopes
  }
  return inner();
}
console.log(outer());

if (true) {
  var fnScoped = "var leaks out of blocks";
  let blockScoped = "let stays inside";
}
console.log(fnScoped, typeof blockScoped);

let shadow = "outer";
{ let shadow = "inner"; console.log(shadow); }
console.log(shadow);`),
      `<div class="note">Avoid global variables: they can clash with other scripts and are hard to track. Keep variables in the smallest scope that works.</div>`,
    ],
  },
  {
    id: 'hoisting', title: 'JS Hoisting',
    body: [
      `<p>Hoisting means declarations are processed before the code runs, as if they were moved to the top of their scope.</p>
<table><tr><th>Declaration</th><th>Hoisted?</th><th>Usable before the line?</th></tr>
<tr><td><code>function f() {}</code></td><td>Yes, with its body</td><td>Yes</td></tr>
<tr><td><code>var x</code></td><td>Yes, as <code>undefined</code></td><td>Yes (value <code>undefined</code>)</td></tr>
<tr><td><code>let</code> / <code>const</code> / <code>class</code></td><td>Yes, but uninitialised</td><td>No: ReferenceError (temporal dead zone)</td></tr>
<tr><td><code>const f = () =&gt; {}</code></td><td>Like <code>const</code></td><td>No</td></tr></table>`,
      TRY(`
console.log(sayHi());
function sayHi() { return "hi"; }

console.log(v);   // undefined
var v = 5;

try { console.log(l); } catch (e) { console.log(e.name, "(TDZ)"); }
let l = 5;

try { arrow(); } catch (e) { console.log(e.name); }
var arrow = () => "never reached";`),
      `<div class="note">Declare variables at the top of their scope, and use <code>const</code>/<code>let</code> so mistakes show up as errors.</div>`,
    ],
  },
  {
    id: 'strict-mode', title: 'JS Strict Mode',
    body: [
      `<p><code>"use strict";</code> at the top of a script or function turns on <b>strict mode</b>, which turns silent mistakes into errors. ES modules and class bodies are always strict.</p>
<ul><li>Assigning to an undeclared variable throws a ReferenceError (instead of creating a global).</li>
<li>Writing to read-only properties (frozen objects, getter-only properties) throws a TypeError.</li>
<li><code>this</code> is <code>undefined</code> in plain function calls (instead of the global object).</li>
<li>Duplicate parameter names, <code>with</code>, octal literals like <code>010</code>, and <code>delete</code> on plain variables are not allowed.</li>
<li>Words reserved for the future (<code>implements</code>, <code>package</code>, <code>private</code>…) can't be used as names.</li></ul>`,
      TRY(`
function strictDemo() {
  "use strict";
  try { undeclared = 1; } catch (e) { console.log("1:", e.name); }
  const frozen = Object.freeze({ a: 1 });
  try { frozen.a = 2; } catch (e) { console.log("2:", e.name); }
  function whoAmI() { return this; }
  console.log("3:", whoAmI());
}
strictDemo();`),
    ],
  },
  {
    id: 'this', title: 'JS this Keyword',
    body: [
      `<p><code>this</code> refers to an object, and <b>which</b> object depends on how the function is called:</p>
<table><tr><th>Call</th><th><code>this</code> is</th></tr>
<tr><td><code>obj.method()</code></td><td><code>obj</code></td></tr>
<tr><td><code>fn()</code> (plain call)</td><td><code>undefined</code> in strict mode, the global object otherwise</td></tr>
<tr><td><code>new Fn()</code></td><td>The new object</td></tr>
<tr><td><code>fn.call(o)</code> / <code>apply(o)</code> / <code>bind(o)</code></td><td><code>o</code></td></tr>
<tr><td>Arrow function</td><td>The <code>this</code> of the surrounding code (lexical)</td></tr>
<tr><td>DOM event listener (<code>function</code>)</td><td>The element</td></tr></table>`,
      TRY(`
const person = {
  name: "Ada",
  regular() { return this.name; },
  arrow: () => typeof this,                 // arrows don't get their own this
  later() { return [1].map(() => this.name); },
};
console.log(person.regular(), person.later());

const detached = person.regular;
try { console.log(detached.call({ name: "Grace" })); } catch (e) { console.log(e.name); }
const bound = person.regular.bind({ name: "Linus" });
console.log(bound());`),
      `<p>Methods passed as callbacks lose their <code>this</code>. Bind them, or wrap them in an arrow function.</p>`,
    ],
  },
  {
    id: 'arrow-functions', title: 'JS Arrow Functions',
    body: [
      `<p>Arrow functions (ES6) are a shorter syntax for function expressions.</p>`,
      TRY(`
const add = (a, b) => a + b;                  // implicit return
const square = n => n * n;                    // one parameter: parentheses optional
const greet = () => "Hello";                  // no parameters
const makeUser = (name) => ({ name, created: true });   // returning an object: wrap it in ()
const sum = (...nums) => {                    // block body needs an explicit return
  let total = 0;
  for (const n of nums) total += n;
  return total;
};
console.log(add(2, 3), square(4), greet(), makeUser("Ada"), sum(1, 2, 3));
console.log([1, 2, 3].map(n => n * 10));`),
      `<h2>Differences from regular functions</h2>
<ul><li>No own <code>this</code> (it is lexical), and no <code>arguments</code> object (use rest parameters).</li>
<li>Can't be used with <code>new</code>, and have no <code>prototype</code>.</li>
<li>Great for callbacks; not suited to object methods that need <code>this</code>, or to constructors.</li></ul>`,
    ],
  },
]);

addDocs('javascript', 'JS Modules & JSON', [
  {
    id: 'modules', title: 'JS Modules',
    body: [
      `<p>Modules split code into files. Each module has its own scope and shares values with <code>export</code> and <code>import</code>.</p>`,
      CODE(`
// math.js
export const PI = 3.14159;
export function area(r) { return PI * r * r; }
export default function round(n) { return Math.round(n * 100) / 100; }

// main.js
import round, { area, PI as pi } from "./math.js";
import * as math from "./math.js";
console.log(round(area(2)), pi, math.PI);

// Load on demand (code splitting)
const { renderChart } = await import("./chart.js");`, 'js'),
      `<ul><li>In the browser: <code>&lt;script type="module" src="main.js"&gt;&lt;/script&gt;</code>. In Node.js: <code>"type": "module"</code> in package.json, or <code>.mjs</code> files.</li>
<li>Modules run once (cached), are deferred and strict, and allow top-level <code>await</code>.</li>
<li>Imports are live, read-only bindings, and must be at the top level (use <code>import()</code> for dynamic loading).</li>
<li>CommonJS (older Node): <code>const x = require("./x")</code> and <code>module.exports = …</code>.</li></ul>`,
    ],
  },
  {
    id: 'json', title: 'JS JSON',
    body: [
      `<p><b>JSON</b> (JavaScript Object Notation) is a text format for storing and exchanging data. Keys must be double-quoted strings; the allowed values are strings, numbers, booleans, <code>null</code>, arrays and objects.</p>`,
      TRY(`
const text = '{"name":"Ada","skills":["math","poetry"],"active":true}';
const obj = JSON.parse(text);              // JSON text → JavaScript value
console.log(obj.name, obj.skills[1]);

const back = JSON.stringify(obj);          // JavaScript value → JSON text
console.log(back);
console.log(JSON.stringify({ a: 1, b: [1, 2] }, null, 2));
console.log(JSON.stringify({ when: new Date(0), skip: undefined, fn() {} }));
console.log(JSON.stringify(obj, ["name"]));          // a replacer array keeps only these keys

try { JSON.parse("{'single': 'quotes'}"); } catch (e) { console.log(e.name); }
const revived = JSON.parse('{"d":"2026-12-14T00:00:00.000Z"}', (k, v) => k === "d" ? new Date(v) : v);
console.log(revived.d instanceof Date);`),
      `<p>Undefined values, functions and symbols are dropped; dates become strings; circular references and BigInt throw an error.</p>`,
    ],
  },
]);

addDocs('javascript', 'JS Best Practices', [
  {
    id: 'debugging', title: 'JS Debugging',
    body: [
      `<p>Open the browser DevTools with <b>F12</b> (or Ctrl+Shift+I / Cmd+Option+I).</p>
<ul><li><b>Console</b>: logs, errors, and a place to try code. Click an error to jump to the line that caused it.</li>
<li><b>Sources</b>: set <b>breakpoints</b> (click a line number), then step over, into and out of calls; watch expressions; inspect the call stack and scope. Conditional breakpoints and logpoints log without changing the code.</li>
<li>The <code>debugger;</code> statement pauses execution there whenever DevTools is open.</li>
<li><b>Network</b> shows requests, responses and timing. <b>Performance</b> and <b>Memory</b> profile your code.</li></ul>`,
      TRY(`
const users = [{ name: "Ada", age: 36 }, { name: "Linus", age: 28 }];
console.table(users);
console.group("Totals");
console.log("users:", users.length);
console.groupEnd();
console.time("loop");
let s = 0; for (let i = 0; i < 1e5; i++) s += i;
console.timeEnd("loop");
console.assert(s > 0, "sum should be positive");
console.count("clicked"); console.count("clicked");`),
    ],
  },
  {
    id: 'style-guide', title: 'JS Style Guide',
    body: [
      `<p>Consistent style makes code easier to read. Most teams enforce it automatically with <b>Prettier</b> (formatting) and <b>ESLint</b> (code quality).</p>
<ul><li><b>Names</b>: camelCase for variables and functions (<code>totalPrice</code>), PascalCase for classes and components (<code>ShoppingCart</code>), UPPER_SNAKE for constants (<code>MAX_RETRIES</code>), booleans like questions (<code>isActive</code>, <code>hasAccess</code>).</li>
<li><b>Spacing</b>: spaces around operators and after commas; 2-space indentation; one statement per line.</li>
<li><b>Quotes</b>: pick one (double or single) and use template literals for interpolation.</li>
<li><b>Semicolons</b>: be consistent (most style guides use them).</li>
<li><b>Functions</b>: small and single-purpose; early returns instead of deep nesting.</li>
<li><b>Files</b>: one module per concern; lower-case or kebab-case file names (<code>user-service.js</code>).</li></ul>`,
      CODE(`
// Bad
var x=function(a,b){if(a){return b}else{return null}}

// Good
const pickIfEnabled = (enabled, value) => (enabled ? value : null);`, 'js'),
    ],
  },
  {
    id: 'best-practices', title: 'JS Best Practices',
    body: [
      `<ul><li>Use <code>const</code> by default and <code>let</code> when needed. Never use <code>var</code> or undeclared variables.</li>
<li>Always use <code>===</code> and <code>!==</code>.</li>
<li>Avoid globals: use modules and closures.</li>
<li>Prefer literals: <code>{}</code>, <code>[]</code>, <code>""</code> rather than <code>new Object()</code>, <code>new Array()</code>, <code>new String()</code>.</li>
<li>Give parameters defaults, and validate input at the boundaries of your code.</li>
<li>Use <code>?.</code> and <code>??</code> for missing data instead of long <code>&amp;&amp;</code> chains.</li>
<li>Don't mutate shared state: use spread, <code>map</code>, <code>filter</code> and <code>toSorted</code>.</li>
<li>Handle errors: wrap <code>await</code> in try/catch, and never leave a <code>catch</code> block empty.</li>
<li>Never use <code>eval</code>, and never put user input into <code>innerHTML</code>.</li>
<li>Write small, pure, testable functions, and add tests (Vitest/Jest).</li>
<li>Use TypeScript or JSDoc types for larger projects.</li>
<li>Comment the <i>why</i>, not the <i>what</i>.</li></ul>`,
      TRY(`
// Defaults + destructuring + nullish coalescing
function createUser({ name, role = "user", tags = [] } = {}) {
  if (!name) throw new TypeError("name is required");
  return { name: name.trim(), role, tags: [...tags] };
}
console.log(createUser({ name: " Ada " }));
const config = { timeout: 0 };
console.log(config.timeout ?? 5000, config.retries ?? 3);`),
    ],
  },
  {
    id: 'mistakes', title: 'JS Common Mistakes',
    body: [
      `<ul><li>Using <code>=</code> instead of <code>===</code> in a condition: <code>if (x = 10)</code> assigns, and is always truthy.</li>
<li>Expecting loose comparison to be strict: <code>0 == ""</code> is true.</li>
<li>Adding numbers and strings by accident: <code>"5" + 2</code> is <code>"52"</code>.</li>
<li>Floating-point maths: <code>0.1 + 0.2 !== 0.3</code>.</li>
<li>Breaking a line after <code>return</code>, so it returns <code>undefined</code>.</li>
<li>Comparing objects or arrays with <code>===</code>, which compares references.</li>
<li>Using <code>sort()</code> on numbers without a comparator.</li>
<li>Forgetting <code>await</code> (you get a Promise instead of the value), or using <code>forEach</code> with async callbacks.</li>
<li>Losing <code>this</code> when passing methods as callbacks.</li>
<li>Mutating arrays and objects that are still in use elsewhere.</li>
<li>Expecting <code>typeof null</code> to be <code>"null"</code>.</li></ul>`,
      TRY(`
let x = 0;
if (x = 10) console.log("assigned, not compared! x =", x);
console.log("5" + 2, "5" - 2, 0.1 + 0.2 === 0.3);
console.log([1, 2] === [1, 2], [10, 9, 1].sort());
function broken() {
  return
    "never returned";
}
console.log(broken());
const getValue = async () => 42;
console.log(getValue() instanceof Promise, "← forgot await");`),
    ],
  },
  {
    id: 'performance', title: 'JS Performance',
    body: [
      `<ul><li><b>Measure first</b> with <code>performance.now()</code>, <code>console.time</code> and the DevTools Performance panel.</li>
<li>Choose the right data structure: <code>Set.has</code>/<code>Map.get</code> are O(1), while <code>array.includes</code>/<code>find</code> are O(n).</li>
<li>Avoid repeated work inside loops: cache lengths and lookups, and move invariant code out.</li>
<li>Batch DOM changes (a <code>DocumentFragment</code>, or one <code>innerHTML</code> update), and avoid reading layout (<code>offsetHeight</code>) between writes.</li>
<li>Debounce or throttle scroll, resize and input handlers; use <code>requestAnimationFrame</code> for animation.</li>
<li>Load less: code splitting, <code>defer</code>, lazy-loaded images, and tree shaking.</li>
<li>Move heavy computation to a Web Worker.</li>
<li>Avoid memory leaks: remove listeners, clear intervals, and limit caches.</li></ul>`,
      TRY(`
const ids = Array.from({ length: 20000 }, (_, i) => i);
const lookups = Array.from({ length: 2000 }, (_, i) => i * 7);

let t = performance.now();
let found = lookups.filter(x => ids.includes(x)).length;
console.log("array.includes:", found, (performance.now() - t).toFixed(1) + " ms");

t = performance.now();
const idSet = new Set(ids);
found = lookups.filter(x => idSet.has(x)).length;
console.log("set.has:      ", found, (performance.now() - t).toFixed(1) + " ms");`),
    ],
  },
  {
    id: 'reserved-words', title: 'JS Reserved Words',
    body: [
      `<p>These words can't be used as variable, function or class names:</p>
<p><code>break case catch class const continue debugger default delete do else enum export extends false finally for function if import in instanceof new null return super switch this throw true try typeof var void while with</code></p>
<p>Also reserved in strict mode or in some contexts: <code>let static yield await implements interface package private protected public arguments eval</code>.</p>
<p>Avoid using built-in names for your own variables: <code>Array Date Math Number Object String JSON Map Set Promise Symbol name length undefined NaN Infinity</code>, and browser globals such as <code>window document location history navigator alert</code>.</p>`,
      TRY(`
try {
  new Function("let class = 1;");
} catch (e) {
  console.log(e.name, "- 'class' is reserved");
}
const obj = { class: "ok as a property name", default: true };   // allowed as property names
console.log(obj.class, obj.default);`),
    ],
  },
]);
