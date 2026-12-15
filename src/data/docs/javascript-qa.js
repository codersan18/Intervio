// JavaScript interview questions with model answers.
(() => {
const B = 'Beginner', I = 'Intermediate', A = 'Advanced';

addQA('javascript', 'Basics & data types', [
  QA(B, 'What is JavaScript, and where does it run?',
    `<p>A high-level, dynamically typed, single-threaded language with first-class functions and prototype-based objects, standardised as ECMAScript. It runs in browsers (V8, SpiderMonkey, JavaScriptCore), on servers (Node.js, Deno, Bun), and in edge functions, mobile apps (React Native) and desktop apps (Electron).</p>`),
  QA(B, 'What are the data types in JavaScript?',
    `<p>Seven primitives: <code>string</code>, <code>number</code>, <code>bigint</code>, <code>boolean</code>, <code>undefined</code>, <code>null</code> and <code>symbol</code>. Plus <code>object</code>, which includes arrays, functions, dates, maps and so on. Primitives are immutable and compared by value; objects are compared by reference.</p>`),
  QA(B, 'What is the difference between null and undefined?',
    `<p><code>undefined</code> means a value was never assigned: an uninitialised variable, a missing property or argument, or a function without <code>return</code>. <code>null</code> is an intentional "no value" set by the programmer. <code>null == undefined</code> is true, <code>null === undefined</code> is false, and <code>typeof null</code> is <code>"object"</code> (a historical bug).</p>`),
  QA(B, 'What is the difference between var, let and const?',
    `<p><code>var</code> is function-scoped, hoisted with the value <code>undefined</code>, and can be redeclared. <code>let</code> and <code>const</code> are block-scoped, live in the temporal dead zone until their declaration, and can't be redeclared. <code>const</code> also can't be reassigned, although objects it points to can still be mutated. Use <code>const</code> by default and <code>let</code> when you must reassign.</p>`),
  QA(B, 'What is the difference between == and ===?',
    `<p><code>===</code> (strict equality) compares value and type without conversion. <code>==</code> converts types first using complicated rules (<code>0 == ""</code>, <code>"1" == 1</code> and <code>null == undefined</code> are all true). Always use <code>===</code>, except perhaps <code>x == null</code> to check for both null and undefined.</p>`),
  QA(B, 'Which values are falsy?',
    `<p><code>false</code>, <code>0</code>, <code>-0</code>, <code>0n</code>, <code>""</code>, <code>null</code>, <code>undefined</code> and <code>NaN</code>. Everything else is truthy, including <code>"0"</code>, <code>"false"</code>, <code>[]</code> and <code>{}</code>.</p>`),
  QA(B, 'What is NaN, and how do you check for it?',
    `<p>"Not a Number": the result of invalid numeric operations such as <code>0/0</code> or <code>Number("abc")</code>. Its type is <code>"number"</code>, and it is the only value not equal to itself. Use <code>Number.isNaN(x)</code> (which doesn't convert its argument, unlike the global <code>isNaN</code>) or <code>Object.is(x, NaN)</code>.</p>`),
  QA(B, 'Why does 0.1 + 0.2 not equal 0.3?',
    `<p>Numbers are IEEE-754 binary floating point, and 0.1 and 0.2 can't be represented exactly, so the sum is 0.30000000000000004. Compare with a tolerance (<code>Math.abs(a - b) &lt; Number.EPSILON</code>), round for display with <code>toFixed</code>, and calculate money in integer cents.</p>`),
  QA(I, 'Explain type coercion with some tricky examples.',
    `<p>Coercion is automatic type conversion. <code>+</code> with any string concatenates; other arithmetic operators convert to numbers. Objects are converted via <code>Symbol.toPrimitive</code>, then <code>valueOf</code>, then <code>toString</code>.</p>`,
    `"5" + 2        // "52"
"5" - 2        // 3
[] + []        // ""
[] + {}        // "[object Object]"
true + 1       // 2
null + 1       // 1
undefined + 1  // NaN
[] == false    // true  ([] → "" → 0)`),
  QA(I, 'What is the difference between primitive and reference values?',
    `<p>Primitives are stored and copied by value, so changing a copy doesn't affect the original. Objects are accessed by reference: assigning or passing an object copies the reference, so both variables point to the same object. JavaScript always passes arguments by value, but for objects that value is a reference.</p>`),
  QA(I, 'How do you check the type of a value reliably?',
    `<p><code>typeof</code> works for primitives and functions, but gives <code>"object"</code> for <code>null</code> and arrays. Use <code>Array.isArray()</code>, <code>x === null</code>, <code>instanceof</code> for classes (it fails across realms such as iframes), or <code>Object.prototype.toString.call(x)</code> → <code>"[object Date]"</code>.</p>`),
  QA(B, 'What is the difference between the ?? and || operators?',
    `<p><code>a || b</code> returns <code>b</code> when <code>a</code> is any falsy value; <code>a ?? b</code> returns <code>b</code> only when <code>a</code> is <code>null</code> or <code>undefined</code>. So <code>0 || 10</code> is 10, but <code>0 ?? 10</code> is 0. Use <code>??</code> for defaults when 0, "" or false are valid values.</p>`),
  QA(B, 'What is optional chaining?',
    `<p><code>a?.b</code> returns <code>undefined</code> instead of throwing when <code>a</code> is null or undefined. It also works for calls (<code>fn?.()</code>) and indexing (<code>arr?.[0]</code>). It short-circuits the rest of the chain. Combine it with <code>??</code>: <code>user?.address?.city ?? "Unknown"</code>.</p>`),
  QA(I, 'What are Symbols used for?',
    `<p>Symbols are unique, immutable primitive values used as property keys that can't clash with other keys and don't show up in <code>for…in</code>, <code>Object.keys</code> or JSON. Well-known symbols customise language behaviour: <code>Symbol.iterator</code> (iteration), <code>Symbol.toPrimitive</code>, <code>Symbol.asyncIterator</code>, <code>Symbol.hasInstance</code>. <code>Symbol.for(key)</code> uses a global registry.</p>`),
  QA(I, 'When would you use BigInt?',
    `<p>For integers beyond <code>Number.MAX_SAFE_INTEGER</code> (2<sup>53</sup> − 1), such as 64-bit database IDs, cryptography or exact factorials. Write it as <code>123n</code> or <code>BigInt("…")</code>. It can't be mixed with numbers without explicit conversion, doesn't work with <code>Math</code>, and isn't supported by <code>JSON.stringify</code>.</p>`),
]);

addQA('javascript', 'Functions, scope & closures', [
  QA(B, 'What is the difference between a function declaration and a function expression?',
    `<p>A declaration (<code>function f() {}</code>) is hoisted with its body, so it can be called before it appears in the code. An expression (<code>const f = function () {}</code>) creates the function when that line runs, and follows the hoisting rules of its variable. Named function expressions are useful for recursion and stack traces.</p>`),
  QA(B, 'How are arrow functions different from regular functions?',
    `<p>They have shorter syntax and an implicit return, no own <code>this</code> (they inherit it lexically), no <code>arguments</code>, no <code>prototype</code>, and they can't be used with <code>new</code>. They're ideal for callbacks; don't use them for object methods that rely on <code>this</code>, or as constructors.</p>`),
  QA(B, 'What is scope, and what is the scope chain?',
    `<p>Scope is the region where a variable is accessible: global, module, function or block. When a variable is used, the engine looks in the current scope, then in each enclosing scope outwards until the global scope. That is the scope chain. JavaScript uses lexical scope: it is decided by where code is <i>written</i>, not where it's called.</p>`),
  QA(B, 'What is hoisting?',
    `<p>Declarations are registered before the code runs. Function declarations are fully hoisted; <code>var</code> is hoisted and initialised to <code>undefined</code>; <code>let</code>, <code>const</code> and <code>class</code> are hoisted but uninitialised, so accessing them before the declaration throws a ReferenceError (the temporal dead zone).</p>`),
  QA(I, 'What is a closure? Give a practical example.',
    `<p>A closure is a function together with the lexical environment it was created in. The function keeps access to the outer variables after the outer function has returned. Uses: private state, factories, memoisation, partial application, and event handlers that remember data.</p>`,
    `function createCounter() {
  let count = 0;            // private
  return () => ++count;
}
const next = createCounter();
next(); next();             // 2`),
  QA(I, 'What does this print, and why?\nfor (var i = 0; i < 3; i++) setTimeout(() => console.log(i));',
    `<p>It prints <code>3 3 3</code>. <code>var</code> creates a single function-scoped <code>i</code>, and the callbacks run after the loop has finished, when <code>i</code> is 3. With <code>let</code>, each iteration gets a new binding, so it prints <code>0 1 2</code>. The old fix was an IIFE that captured the value.</p>`),
  QA(I, 'What is the temporal dead zone?',
    `<p>The period between the start of a scope and the line where a <code>let</code>, <code>const</code> or <code>class</code> is declared. Accessing the variable during that time throws a ReferenceError, even though the name is already known to the engine (it was hoisted). It turns use-before-declaration bugs into visible errors.</p>`),
  QA(I, 'What are higher-order functions?',
    `<p>Functions that take functions as arguments or return functions. Examples: <code>map</code>, <code>filter</code>, <code>reduce</code>, <code>setTimeout</code>, <code>addEventListener</code>, and your own <code>debounce</code>, <code>memoize</code> and <code>compose</code>. They're possible because functions are first-class values.</p>`),
  QA(I, 'What is currying?',
    `<p>Turning a function of several arguments into a chain of functions that each take one argument: <code>add(a)(b)(c)</code>. It enables partial application and reuse.</p>`,
    `const curry = fn => function curried(...args) {
  return args.length >= fn.length ? fn(...args) : (...more) => curried(...args, ...more);
};
const add3 = curry((a, b, c) => a + b + c);
add3(1)(2)(3); add3(1, 2)(3);   // 6`),
  QA(I, 'What is an IIFE, and why was it used?',
    `<p>An Immediately Invoked Function Expression: <code>(function () { … })()</code>. It creates a private scope so variables don't leak into globals. That was the module pattern before ES modules, and also captured loop values for <code>var</code>. Today modules and block scope cover most uses.</p>`),
  QA(I, 'What is the difference between call, apply and bind?',
    `<p>All three set <code>this</code>. <code>call(thisArg, a, b)</code> invokes immediately with arguments listed one by one; <code>apply(thisArg, [a, b])</code> invokes with an array of arguments; <code>bind(thisArg, a)</code> returns a new function with <code>this</code> (and optionally some arguments) fixed permanently.</p>`),
  QA(A, 'Implement debounce and throttle.',
    `<p><b>Debounce</b> runs the function only after calls have stopped for <code>ms</code> (search inputs, resize). <b>Throttle</b> runs it at most once every <code>ms</code> (scroll, mousemove).</p>`,
    `function debounce(fn, ms) {
  let t;
  return function (...args) {
    clearTimeout(t);
    t = setTimeout(() => fn.apply(this, args), ms);
  };
}
function throttle(fn, ms) {
  let last = 0;
  return function (...args) {
    const now = Date.now();
    if (now - last >= ms) { last = now; fn.apply(this, args); }
  };
}`),
  QA(A, 'Implement memoize. What are its limits?',
    `<p>Cache results by argument key. Limits: it only suits pure functions; it needs a key strategy for complex arguments (JSON keys are slow and ambiguous for some values); and an unbounded cache can leak memory, so use an LRU cache or a <code>WeakMap</code> for object keys.</p>`,
    `function memoize(fn) {
  const cache = new Map();
  return (...args) => {
    const key = JSON.stringify(args);
    if (!cache.has(key)) cache.set(key, fn(...args));
    return cache.get(key);
  };
}`),
  QA(A, 'What is a pure function, and why does it matter?',
    `<p>A function that always returns the same output for the same input and has no side effects (no mutation, no I/O, no shared state). Pure functions are predictable, easy to test, safe to memoise and run in parallel, and are the basis of React rendering and Redux reducers.</p>`),
]);

addQA('javascript', 'this, objects & prototypes', [
  QA(B, 'How is the value of this determined?',
    `<p>By how a function is <b>called</b>: method call <code>obj.f()</code> → <code>obj</code>; plain call → <code>undefined</code> (strict mode) or the global object; <code>new</code> → the new instance; <code>call</code>/<code>apply</code>/<code>bind</code> → the given object; arrow functions → the <code>this</code> of the enclosing scope; DOM listener (regular function) → the element.</p>`),
  QA(I, 'Why does this become undefined when a method is passed as a callback?',
    `<p>Passing <code>obj.method</code> passes only the function. When it is later called as a plain function, <code>this</code> is no longer <code>obj</code>. Fix it with <code>obj.method.bind(obj)</code>, an arrow wrapper <code>() =&gt; obj.method()</code>, or class fields that use arrow functions.</p>`),
  QA(I, 'What is prototypal inheritance?',
    `<p>Every object has an internal link (<code>[[Prototype]]</code>) to another object. When a property is missing, the lookup continues along this <b>prototype chain</b> until it reaches <code>null</code>. Methods defined on <code>Constructor.prototype</code> are shared by all instances. Classes are syntax on top of this mechanism.</p>`),
  QA(I, 'What is the difference between __proto__, prototype and Object.getPrototypeOf?',
    `<p><code>Fn.prototype</code> is a property of constructor functions: the object that becomes the prototype of instances created with <code>new Fn()</code>. <code>obj.__proto__</code> (legacy) and <code>Object.getPrototypeOf(obj)</code> (standard) return an object's actual prototype. So <code>Object.getPrototypeOf(new Fn()) === Fn.prototype</code>.</p>`),
  QA(I, 'What does the new keyword do?',
    `<p>It (1) creates an empty object, (2) sets its prototype to <code>Fn.prototype</code>, (3) calls <code>Fn</code> with <code>this</code> set to the object, and (4) returns the object, unless <code>Fn</code> explicitly returns another object.</p>`,
    `function myNew(Fn, ...args) {
  const obj = Object.create(Fn.prototype);
  const result = Fn.apply(obj, args);
  return result !== null && typeof result === "object" ? result : obj;
}`),
  QA(B, 'How do you copy an object? What is the difference between a shallow and a deep copy?',
    `<p>A shallow copy (<code>{ ...obj }</code>, <code>Object.assign</code>, <code>arr.slice()</code>) copies only the top level, so nested objects are still shared. A deep copy duplicates everything: use <code>structuredClone(obj)</code> (handles dates, maps and cycles, but not functions). <code>JSON.parse(JSON.stringify(obj))</code> loses dates, undefined and functions.</p>`),
  QA(I, 'What is the difference between Object.freeze, Object.seal and preventExtensions?',
    `<p><code>preventExtensions</code>: no new properties. <code>seal</code>: also no deleting, and properties become non-configurable, but values can still change. <code>freeze</code>: also no changes to values. All three are <b>shallow</b>. In strict mode, breaking the rules throws a TypeError; otherwise the change is silently ignored.</p>`),
  QA(I, 'How do you check if an object has a property?',
    `<p><code>Object.hasOwn(obj, "key")</code> (or the older <code>obj.hasOwnProperty</code>) checks own properties; <code>"key" in obj</code> also checks the prototype chain; <code>obj.key !== undefined</code> fails when the value really is undefined.</p>`),
  QA(A, 'What are property descriptors and getters/setters?',
    `<p>Every property has a descriptor: <code>value</code>, <code>writable</code>, <code>enumerable</code> and <code>configurable</code>, or <code>get</code>/<code>set</code> for accessor properties. Define them with <code>Object.defineProperty</code>. Getters and setters compute values and validate assignments; this is how Vue 2 implemented reactivity.</p>`),
  QA(B, 'How do you loop over an object?',
    `<p><code>for (const [k, v] of Object.entries(obj))</code> is the clearest. <code>Object.keys</code> and <code>Object.values</code> give keys or values. <code>for…in</code> also iterates over inherited enumerable properties. Plain objects aren't iterable with <code>for…of</code> directly.</p>`),
  QA(I, 'How do Map and Object differ? When would you use a WeakMap?',
    `<p>Maps accept any key type, keep insertion order, have <code>size</code>, are directly iterable and are faster for frequent adds and removes; objects suit fixed records and JSON. A <code>WeakMap</code> holds object keys weakly: an entry disappears when its key is garbage-collected. That makes it ideal for private data or caches attached to objects you don't own (such as DOM nodes).</p>`),
]);

addQA('javascript', 'Classes & OOP', [
  QA(B, 'What are classes in JavaScript?',
    `<p>Syntax (ES6) for constructor functions and prototypes: <code>constructor</code>, methods on the prototype, <code>extends</code>/<code>super</code>, <code>static</code> members, getters and setters, public and <code>#private</code> fields. Class bodies are strict mode, classes aren't hoisted like functions, and they must be called with <code>new</code>.</p>`),
  QA(I, 'How do private fields work, and how did people make things private before them?',
    `<p><code>#field</code> is enforced by the language: it can only be accessed inside the class body, and <code>obj.#field</code> elsewhere is a syntax error. Before that, people used naming conventions (<code>_field</code>), closures (variables in the constructor scope) and WeakMaps keyed by the instance.</p>`),
  QA(I, 'Why must you call super() before using this in a subclass constructor?',
    `<p>In a derived class, the parent constructor creates and initialises the object. Until <code>super()</code> runs, <code>this</code> doesn't exist, so using it throws a ReferenceError. <code>super.method()</code> calls the parent's version of a method.</p>`),
  QA(I, 'What is the difference between composition and inheritance?',
    `<p>Inheritance ("is-a") shares behaviour through a class hierarchy, which can become rigid and deep. Composition ("has-a") builds objects from smaller pieces or functions (mixins, hooks, dependency injection). "Prefer composition over inheritance" keeps code flexible; React moved from class components to hooks for this reason.</p>`),
  QA(A, 'Explain SOLID briefly in a JavaScript context.',
    `<p><b>S</b>ingle responsibility: one reason to change per module. <b>O</b>pen/closed: extend through composition or plugins, not by editing. <b>L</b>iskov substitution: subclasses must keep the parent's contract. <b>I</b>nterface segregation: small, focused interfaces and props. <b>D</b>ependency inversion: depend on abstractions; inject dependencies (for example, pass a <code>fetch</code> function) so code can be tested.</p>`),
]);

addQA('javascript', 'Arrays & strings', [
  QA(B, 'What is the difference between map, filter, reduce and forEach?',
    `<p><code>map</code> returns a new array of transformed elements (same length). <code>filter</code> returns a new array of the elements that pass a test. <code>reduce</code> folds the array into a single value. <code>forEach</code> only runs side effects and returns <code>undefined</code>; it can't be stopped early or chained.</p>`),
  QA(B, 'Which array methods mutate the original array?',
    `<p><code>push</code>, <code>pop</code>, <code>shift</code>, <code>unshift</code>, <code>splice</code>, <code>sort</code>, <code>reverse</code>, <code>fill</code> and <code>copyWithin</code>. Non-mutating alternatives: <code>toSorted</code>, <code>toReversed</code>, <code>toSpliced</code>, <code>with</code>, <code>slice</code>, <code>concat</code>, spread.</p>`),
  QA(B, 'Why does [10, 9, 1].sort() return [1, 10, 9]?',
    `<p>By default, <code>sort</code> converts elements to strings and compares them in UTF-16 order, so "10" comes before "9". Pass a comparator: <code>arr.sort((a, b) =&gt; a - b)</code>.</p>`),
  QA(B, 'How do you remove duplicates from an array?',
    `<p><code>[...new Set(arr)]</code> for primitives. For objects, deduplicate by a key: <code>[...new Map(arr.map(o =&gt; [o.id, o])).values()]</code>, or use <code>filter</code> with a <code>Set</code> of seen keys.</p>`),
  QA(B, 'What is the difference between slice and splice?',
    `<p><code>slice(start, end)</code> returns a copy of a portion and doesn't change the array. <code>splice(start, deleteCount, ...items)</code> changes the array in place, removing and/or inserting elements, and returns the removed elements. <code>toSpliced</code> is the non-mutating version.</p>`),
  QA(I, 'Implement your own Array.prototype.map and reduce.',
    `<p>Shows you understand callbacks, <code>this</code> and initial values:</p>`,
    `Array.prototype.myMap = function (fn, thisArg) {
  const out = [];
  for (let i = 0; i < this.length; i++) if (i in this) out[i] = fn.call(thisArg, this[i], i, this);
  return out;
};
Array.prototype.myReduce = function (fn, init) {
  let i = 0, acc = init;
  if (arguments.length < 2) { if (!this.length) throw new TypeError("Empty array"); acc = this[i++]; }
  for (; i < this.length; i++) acc = fn(acc, this[i], i, this);
  return acc;
};`),
  QA(I, 'How do you flatten a nested array?',
    `<p><code>arr.flat(Infinity)</code>. Recursive version: <code>const flat = a =&gt; a.reduce((r, x) =&gt; r.concat(Array.isArray(x) ? flat(x) : x), [])</code>. For very deep nesting, use an iterative version with a stack to avoid stack overflow.</p>`),
  QA(I, 'How do you group array items by a property?',
    `<p>ES2024: <code>Object.groupBy(items, i =&gt; i.category)</code> or <code>Map.groupBy</code>. Before that: <code>reduce((acc, i) =&gt; ((acc[i.category] ||= []).push(i), acc), {})</code>.</p>`),
  QA(B, 'How do you reverse a string? What about emoji?',
    `<p><code>str.split("").reverse().join("")</code> breaks characters made of two UTF-16 units, such as emoji. <code>[...str].reverse().join("")</code> splits by code point, which handles most emoji (but not combined sequences like family emoji; <code>Intl.Segmenter</code> handles those).</p>`),
  QA(I, 'Are strings mutable in JavaScript?',
    `<p>No. Strings are immutable primitives. <code>str[0] = "X"</code> has no effect (and throws in strict mode), and every method returns a new string. For heavy string building, collect parts in an array and <code>join</code> them, or use template literals.</p>`),
  QA(I, 'What are array-like objects, and how do you convert them?',
    `<p>Objects with a <code>length</code> and indexed elements but without array methods: <code>arguments</code>, NodeLists, HTMLCollections, strings. Convert with <code>Array.from(x)</code> or <code>[...x]</code> (spread requires an iterable).</p>`),
]);

addQA('javascript', 'Asynchronous JavaScript', [
  QA(B, 'Is JavaScript single-threaded? How does it handle asynchronous work?',
    `<p>Your code runs on one thread with one call stack. Slow operations (timers, network, file I/O) are handled by the host (browser or Node) in the background. When they finish, their callbacks are queued, and the <b>event loop</b> runs them when the call stack is empty. Web Workers and worker threads provide real parallelism.</p>`),
  QA(I, 'Explain the event loop, macrotasks and microtasks.',
    `<p>The loop: run the current script until the stack is empty → run <b>all</b> microtasks (promise callbacks, <code>await</code> continuations, <code>queueMicrotask</code>, MutationObserver) → render if needed → take <b>one</b> macrotask (timers, I/O, UI events, <code>MessageChannel</code>) → repeat. That's why promise callbacks always run before a <code>setTimeout(…, 0)</code> callback.</p>`,
    `console.log(1);
setTimeout(() => console.log(4));
Promise.resolve().then(() => console.log(3));
console.log(2);
// 1 2 3 4`),
  QA(B, 'What is a Promise, and what states can it be in?',
    `<p>An object representing the eventual result of an asynchronous operation. It is <b>pending</b>, then either <b>fulfilled</b> with a value or <b>rejected</b> with a reason, and once settled it never changes. Consume it with <code>then</code>/<code>catch</code>/<code>finally</code>, or with <code>await</code>. Each <code>then</code> returns a new promise, which allows chaining.</p>`),
  QA(B, 'What is callback hell, and how do you avoid it?',
    `<p>Deeply nested callbacks for sequential asynchronous steps, which are hard to read and to handle errors in. Avoid it with promises (flat chains), async/await, named functions and smaller modules.</p>`),
  QA(I, 'Compare Promise.all, allSettled, race and any.',
    `<p><code>all</code>: fulfils with every value, or rejects on the first rejection (fail fast). <code>allSettled</code>: waits for all of them and gives a <code>{status, value|reason}</code> for each; it never rejects. <code>race</code>: settles like the first one to settle (often used for timeouts). <code>any</code>: fulfils with the first fulfilment, and rejects with an AggregateError only if all reject.</p>`),
  QA(I, 'How does async/await work, and how do you handle errors with it?',
    `<p><code>async</code> functions always return a promise. <code>await</code> pauses the function (without blocking the thread) until the promise settles, then resumes as a microtask. Handle errors with <code>try/catch</code> around the <code>await</code>, or with <code>.catch()</code> on the returned promise.</p>`),
  QA(I, 'How do you run async operations in parallel instead of one after another?',
    `<p>Start them all before awaiting: <code>const [a, b] = await Promise.all([getA(), getB()])</code>. Awaiting inside a <code>for</code> loop runs them sequentially. <code>forEach</code> with an async callback doesn't wait at all. Limit concurrency with a pool, or a library such as p-limit, for large batches.</p>`),
  QA(A, 'Implement a simplified Promise.all.',
    `<p>Track the results by index and count completions; reject on the first error:</p>`,
    `function promiseAll(items) {
  return new Promise((resolve, reject) => {
    const results = [];
    let done = 0;
    const list = [...items];
    if (!list.length) return resolve(results);
    list.forEach((item, i) => {
      Promise.resolve(item).then(value => {
        results[i] = value;
        if (++done === list.length) resolve(results);
      }, reject);
    });
  });
}`),
  QA(A, 'How do you add a timeout to, or cancel, an async operation?',
    `<p>Race it against a timer: <code>Promise.race([work, new Promise((_, rej) =&gt; setTimeout(() =&gt; rej(new Error("Timeout")), ms))])</code>. For real cancellation, use an <code>AbortController</code>: pass <code>signal</code> to <code>fetch</code> (or check <code>signal.aborted</code> in your own code) and call <code>controller.abort()</code>. <code>AbortSignal.timeout(ms)</code> combines both.</p>`),
  QA(A, 'How would you implement retry with exponential backoff?',
    `<p>Retry failed calls a limited number of times, doubling the delay each time and adding random jitter, and only for errors that are worth retrying (network errors, 429, 5xx):</p>`,
    `async function retry(fn, { retries = 3, base = 200 } = {}) {
  for (let attempt = 0; ; attempt++) {
    try { return await fn(); }
    catch (err) {
      if (attempt >= retries) throw err;
      const delay = base * 2 ** attempt + Math.random() * 100;
      await new Promise(r => setTimeout(r, delay));
    }
  }
}`),
  QA(A, 'What happens to an unhandled promise rejection?',
    `<p>Browsers fire an <code>unhandledrejection</code> event and log an error. Node.js (since v15) crashes the process by default. Always end chains with <code>.catch</code>, await inside try/catch, and add a global handler for logging.</p>`),
  QA(A, 'What are generators and async iterators used for?',
    `<p>Generators (<code>function*</code>) can pause at <code>yield</code> and resume later. They give lazy sequences, custom iterables and infinite streams. Async generators combined with <code>for await…of</code> consume streams of asynchronous data such as paginated APIs, Node streams and <code>ReadableStream</code>s, one item at a time.</p>`),
]);

addQA('javascript', 'DOM & browser', [
  QA(B, 'What is the DOM?',
    `<p>The Document Object Model: the browser's tree of objects representing the HTML page. JavaScript uses its API (<code>querySelector</code>, <code>createElement</code>, <code>addEventListener</code>, and so on) to read and change the page. It is part of the browser, not of the JavaScript language.</p>`),
  QA(B, 'What is the difference between textContent, innerText and innerHTML?',
    `<p><code>innerHTML</code> reads and writes HTML markup (an XSS risk with untrusted input). <code>textContent</code> reads and writes raw text, including hidden elements, and is fast and safe. <code>innerText</code> returns the text as rendered (respecting CSS, so hidden text is excluded) and triggers layout.</p>`),
  QA(I, 'Explain event bubbling, capturing and delegation.',
    `<p>Events travel down from <code>window</code> to the target (capturing), then back up (bubbling). Listeners run in the bubbling phase by default. <b>Delegation</b> means attaching one listener to a common parent and using <code>event.target.closest(selector)</code> to handle children. It uses less memory and works for elements added later.</p>`),
  QA(I, 'What is the difference between preventDefault and stopPropagation?',
    `<p><code>preventDefault()</code> cancels the browser's default action (following a link, submitting a form) but the event still bubbles. <code>stopPropagation()</code> stops the event travelling to other elements but doesn't prevent the default action. <code>stopImmediatePropagation()</code> also skips the remaining listeners on the same element.</p>`),
  QA(I, 'Compare localStorage, sessionStorage and cookies.',
    `<p><b>localStorage</b>: about 5 MB, kept until cleared, not sent to the server. <b>sessionStorage</b>: the same, but per tab, and cleared when the tab closes. <b>Cookies</b>: about 4 KB, sent with every request, with expiry, <code>HttpOnly</code>, <code>Secure</code> and <code>SameSite</code> options. Store authentication tokens in HttpOnly cookies, not in web storage that any script can read.</p>`),
  QA(I, 'What do the defer and async attributes on script tags do?',
    `<p>Both download the script without blocking HTML parsing. <code>defer</code> runs scripts after parsing, in document order, before <code>DOMContentLoaded</code>. <code>async</code> runs each script as soon as it has downloaded, in any order. Module scripts are deferred by default.</p>`),
  QA(I, 'What is the difference between DOMContentLoaded and load?',
    `<p><code>DOMContentLoaded</code> fires when the HTML is parsed and deferred scripts have run (images may still be loading). <code>load</code> fires when everything, including images, stylesheets and iframes, has loaded.</p>`),
  QA(A, 'What are reflow (layout) and repaint, and how do you avoid layout thrashing?',
    `<p>Reflow recalculates the geometry of elements; repaint redraws pixels. Reading layout properties (<code>offsetHeight</code>, <code>getBoundingClientRect</code>) right after writing styles forces a synchronous reflow. Batch reads before writes, change classes instead of many inline styles, animate <code>transform</code>/<code>opacity</code>, and use <code>requestAnimationFrame</code>.</p>`),
  QA(A, 'What are CORS and the same-origin policy?',
    `<p>The same-origin policy stops scripts from reading responses from a different origin (scheme + host + port). CORS lets a server opt in with headers such as <code>Access-Control-Allow-Origin</code>. "Non-simple" requests (custom headers, JSON bodies, PUT/DELETE) send an OPTIONS <b>preflight</b> first. CORS is enforced by the browser, not the server.</p>`),
  QA(I, 'How do you make an HTTP request and handle errors with fetch?',
    `<p><code>fetch</code> returns a promise that rejects only on network failure. HTTP 404 and 500 responses still resolve, so check <code>response.ok</code>:</p>`,
    `async function getJSON(url) {
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
  return res.json();
}`),
]);

addQA('javascript', 'Modules, tooling & ecosystem', [
  QA(B, 'What is the difference between ES modules and CommonJS?',
    `<p><b>ESM</b> (<code>import</code>/<code>export</code>) is standard, statically analysable (so tree shaking works), loaded asynchronously, has live bindings, allows top-level await and is strict by default. <b>CommonJS</b> (<code>require</code>/<code>module.exports</code>) is Node's original system: synchronous, dynamic, and exports copies of values.</p>`),
  QA(I, 'What do bundlers like Vite, webpack and esbuild do?',
    `<p>They resolve imports and combine modules into optimised files: minifying, tree shaking unused code, splitting code into lazily loaded chunks, transforming TypeScript, JSX and modern syntax, handling CSS and assets, and running a dev server with hot module replacement. Vite uses native ESM in development and Rollup/Rolldown for production builds.</p>`),
  QA(I, 'What is tree shaking?',
    `<p>Removing exports that are never imported from the final bundle. It relies on the static structure of ES modules. Side effects at module level can stop it, which is why packages declare <code>"sideEffects": false</code>.</p>`),
  QA(I, 'What is the difference between dependencies and devDependencies? What is a lockfile?',
    `<p><code>dependencies</code> are needed at runtime; <code>devDependencies</code> only for building and testing. The lockfile (<code>package-lock.json</code>, <code>pnpm-lock.yaml</code>) records the exact resolved versions so every install is identical. Use <code>npm ci</code> in CI. Semver: <code>^1.2.3</code> allows minor and patch updates; <code>~1.2.3</code> allows patch updates only.</p>`),
  QA(B, 'Why use TypeScript?',
    `<p>Static types catch mistakes before runtime, give better autocompletion and refactoring, document intent, and make large codebases safer to change. Types are removed at compile time, so there's no runtime cost.</p>`),
]);

addQA('javascript', 'Performance, memory & security', [
  QA(I, 'How does garbage collection work in JavaScript?',
    `<p>Engines use <b>mark-and-sweep</b>: starting from roots (globals, the call stack, closures), every reachable object is marked, and unreachable objects are freed. V8 is generational: short-lived objects are collected quickly in the young generation. You can't free memory manually; you can only remove references.</p>`),
  QA(I, 'What causes memory leaks in JavaScript apps?',
    `<p>References that are kept but no longer needed: forgotten event listeners and intervals, unbounded caches and global arrays, detached DOM nodes still referenced from JavaScript, closures that hold large objects, and subscriptions that are never unsubscribed (for example in a React effect without cleanup). Find them with heap snapshots in DevTools.</p>`),
  QA(I, 'What is XSS, and how do you prevent it?',
    `<p>Cross-site scripting: an attacker's script runs on your page, usually by injecting HTML through user input. Prevent it by inserting text with <code>textContent</code> (not <code>innerHTML</code>), escaping or sanitising HTML (DOMPurify), relying on framework escaping, setting a Content-Security-Policy, keeping tokens in HttpOnly cookies, and never using <code>eval</code> on input.</p>`),
  QA(I, 'What is CSRF, and how is it prevented?',
    `<p>Cross-site request forgery: another site makes the user's browser send an authenticated request (cookies are attached automatically). Prevent it with <code>SameSite</code> cookies (Lax or Strict), CSRF tokens, checking <code>Origin</code>/<code>Referer</code>, and not using GET for actions that change state.</p>`),
  QA(A, 'What is prototype pollution?',
    `<p>Merging untrusted JSON into objects lets an attacker set <code>__proto__</code> or <code>constructor.prototype</code> properties, which then appear on <b>every</b> object, for example <code>isAdmin: true</code>. Prevent it by rejecting those keys during merges, using <code>Object.create(null)</code> or Maps for dictionaries, validating input against a schema, and keeping libraries such as lodash up to date.</p>`),
  QA(A, 'How do you improve the performance of a slow page?',
    `<p>Measure first (Lighthouse, Core Web Vitals: LCP, INP, CLS; the Performance panel). Then: ship less JavaScript (code splitting, tree shaking, lazy loading), defer non-critical scripts, optimise images, cache with a CDN, avoid long tasks (break them up, or move them to Web Workers), debounce handlers, virtualise long lists, memoise expensive renders, and avoid layout thrashing.</p>`),
]);

addQA('javascript', 'Output & tricky questions', [
  QA(I, 'What does this print?\nconsole.log(typeof typeof 1);',
    `<p><code>"string"</code>. <code>typeof 1</code> is the string <code>"number"</code>, and the <code>typeof</code> of any string is <code>"string"</code>.</p>`),
  QA(I, 'What does this print?\nconsole.log([1, 2, 3] + [4, 5]);',
    `<p><code>"1,2,34,5"</code>. Arrays are converted to strings (<code>"1,2,3"</code> and <code>"4,5"</code>) and then concatenated.</p>`),
  QA(I, 'What does this print?\nconst a = {}; const b = { key: "b" }; const c = { key: "c" };\na[b] = 123; a[c] = 456;\nconsole.log(a[b]);',
    `<p><code>456</code>. Object keys are converted to strings, and both objects become <code>"[object Object]"</code>, so the second assignment overwrites the first. Use a <code>Map</code> for object keys.</p>`),
  QA(I, 'What does this print?\nconsole.log(1 < 2 < 3, 3 > 2 > 1);',
    `<p><code>true false</code>. Comparisons run left to right: <code>1 &lt; 2</code> is true, and <code>true &lt; 3</code> means <code>1 &lt; 3</code>, which is true. Then <code>3 &gt; 2</code> is true, and <code>true &gt; 1</code> means <code>1 &gt; 1</code>, which is false.</p>`),
  QA(A, 'What is the output order?\nasync function f() { console.log("A"); await null; console.log("B"); }\nf(); console.log("C");',
    `<p><code>A C B</code>. An async function runs synchronously until its first <code>await</code>. The code after the <code>await</code> continues as a microtask, after the current synchronous code (<code>C</code>) has finished.</p>`),
  QA(I, 'What does this return?\nfunction f() {\n  return\n  { ok: true };\n}',
    `<p><code>undefined</code>. Automatic semicolon insertion adds a semicolon after <code>return</code> when a line break follows it. Put the opening brace on the same line as <code>return</code>.</p>`),
  QA(A, 'Why is [] == ![] true?',
    `<p><code>![]</code> is <code>false</code> (arrays are truthy). Then <code>[] == false</code>: the boolean becomes 0, and the array becomes <code>""</code> and then 0. So <code>0 == 0</code> is true. It's a good argument for always using <code>===</code>.</p>`),
  QA(I, 'What does this print?\nlet x = 1;\n{ console.log(x); let x = 2; }',
    `<p>It throws a <code>ReferenceError</code>. The inner <code>let x</code> is hoisted to the top of the block, so <code>x</code> inside the block refers to that variable, which is still in its temporal dead zone when it's logged.</p>`),
]);

addQA('javascript', 'Coding questions', [
  QA(I, 'Write a function that deep-compares two values.',
    `<p>Handle primitives, arrays and plain objects recursively; compare key counts; treat <code>NaN</code> as equal to itself with <code>Object.is</code>.</p>`,
    `function deepEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || !a || !b) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  return ka.length === kb.length && ka.every(k => deepEqual(a[k], b[k]));
}`),
  QA(I, 'Implement a simple event emitter (on, off, emit, once).',
    `<p>A Map from event names to Sets of listeners:</p>`,
    `class Emitter {
  #events = new Map();
  on(name, fn) { (this.#events.get(name) ?? this.#events.set(name, new Set()).get(name)).add(fn); return () => this.off(name, fn); }
  off(name, fn) { this.#events.get(name)?.delete(fn); }
  once(name, fn) { const off = this.on(name, (...a) => { off(); fn(...a); }); return off; }
  emit(name, ...args) { for (const fn of [...(this.#events.get(name) ?? [])]) fn(...args); }
}`),
  QA(A, 'Implement a deep clone that handles circular references.',
    `<p>Keep a WeakMap of objects already copied, so cycles reuse the copy. (In practice, use <code>structuredClone</code>.)</p>`,
    `function deepClone(value, seen = new WeakMap()) {
  if (value === null || typeof value !== "object") return value;
  if (seen.has(value)) return seen.get(value);
  if (value instanceof Date) return new Date(value);
  if (value instanceof Map) { const m = new Map(); seen.set(value, m); value.forEach((v, k) => m.set(k, deepClone(v, seen))); return m; }
  const copy = Array.isArray(value) ? [] : Object.create(Object.getPrototypeOf(value));
  seen.set(value, copy);
  for (const key of Reflect.ownKeys(value)) copy[key] = deepClone(value[key], seen);
  return copy;
}`),
  QA(I, 'Write a function to check if two strings are anagrams.',
    `<p>Count the characters in one string and subtract with the other: O(n). Sorting both strings is simpler but O(n log n).</p>`,
    `function isAnagram(a, b) {
  if (a.length !== b.length) return false;
  const counts = new Map();
  for (const ch of a) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  for (const ch of b) {
    if (!counts.get(ch)) return false;
    counts.set(ch, counts.get(ch) - 1);
  }
  return true;
}`),
  QA(A, 'Implement an LRU cache with O(1) get and put.',
    `<p>A <code>Map</code> keeps insertion order: on access, delete the key and set it again to move it to the end; when over capacity, evict the first key.</p>`,
    `class LRU {
  constructor(capacity) { this.capacity = capacity; this.map = new Map(); }
  get(key) {
    if (!this.map.has(key)) return -1;
    const v = this.map.get(key);
    this.map.delete(key); this.map.set(key, v);
    return v;
  }
  put(key, value) {
    this.map.delete(key);
    this.map.set(key, value);
    if (this.map.size > this.capacity) this.map.delete(this.map.keys().next().value);
  }
}`),
  QA(A, 'Implement a function that limits how many promises run at once.',
    `<p>Start up to <code>limit</code> workers; each worker takes the next task until none are left.</p>`,
    `async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}`),
  QA(I, 'Write a function to get a nested value by path, such as get(obj, "a.b[0].c").',
    `<p>Turn the brackets into dots, split, and walk with optional chaining:</p>`,
    `function get(obj, path, fallback) {
  const keys = path.replace(/\\[(\\w+)\\]/g, ".$1").split(".").filter(Boolean);
  let cur = obj;
  for (const k of keys) cur = cur?.[k];
  return cur === undefined ? fallback : cur;
}`),
]);
})();
