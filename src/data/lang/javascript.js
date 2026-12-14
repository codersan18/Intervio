// JavaScript: full course. Quizzes for the original lessons + new lessons.
addQuiz('js-variables', [
  Q('Which keyword declares a variable that cannot be reassigned?', ['let', 'var', 'const', 'static'], 2, 'const prevents reassignment (the object it points to can still be mutated).'),
  Q('What does this print?', ['object', 'null', 'undefined', 'TypeError'], 0, 'A historic quirk: typeof null is "object".', 'console.log(typeof null);'),
  Q('What is the result of 0 == "" and 0 === ""?', ['true, true', 'true, false', 'false, false', 'false, true'], 1, '== converts types first; === compares type and value.'),
  Q('Which of these is NOT a primitive type?', ['bigint', 'symbol', 'array', 'boolean'], 2, 'Arrays are objects.'),
]);
addQuiz('js-control', [
  Q('What does this print?', ['0 1 2', '1 2 3', '0 1 2 3', 'nothing'], 0, 'i starts at 0 and the loop stops before 3.', 'for (let i = 0; i < 3; i++) console.log(i);'),
  Q('Which values are falsy?', ['0, "", null, undefined, NaN, false', 'Only false and null', '[] and {}', '"0" and "false"'], 0, 'Empty arrays/objects and non-empty strings are truthy.'),
  Q('What does `break` do inside a loop?', ['Skips to the next iteration', 'Exits the loop immediately', 'Ends the program', 'Restarts the loop'], 1, 'continue skips to the next iteration; break exits.'),
  Q('What does this print?', ['adult', 'minor', 'undefined', 'Error'], 0, 'The ternary picks the first branch when the condition is true.', 'const age = 20;\nconsole.log(age >= 18 ? "adult" : "minor");'),
]);
addQuiz('js-functions', [
  Q('What does this print?', ['5', 'NaN', 'undefined', '"23"'], 0, 'A default parameter is used when the argument is missing.', 'const add = (a, b = 3) => a + b;\nconsole.log(add(2));'),
  Q('How do arrow functions differ from regular functions?', ['They are faster', 'They have no own `this` or `arguments`, and cannot be used with new', 'They cannot return values', 'They are always async'], 1, 'Arrow functions take `this` from the surrounding scope.'),
  Q('What does a function without a return statement return?', ['null', '0', 'undefined', 'An empty object'], 2, 'The implicit return value is undefined.'),
  Q('What does this print?', ['6', '[1,2,3]', '1', 'undefined'], 0, 'Rest parameters collect arguments into an array.', 'function sum(...nums) { return nums.reduce((a, b) => a + b, 0); }\nconsole.log(sum(1, 2, 3));'),
]);
addQuiz('js-arrays', [
  Q('What does this print?', ['[2,4,6]', '[1,2,3]', '6', '[2]'], 0, 'map transforms every element into a new array.', 'console.log([1, 2, 3].map(x => x * 2));'),
  Q('Which method returns the FIRST element that matches a condition?', ['filter', 'find', 'some', 'indexOf'], 1, 'find returns the element (or undefined); filter returns an array of all matches.'),
  Q('What does this print?', ['[1,10,2]', '[1,2,10]', '[10,2,1]', 'Error'], 0, 'Default sort compares strings, so "10" comes before "2". Use sort((a, b) => a - b).', 'console.log([10, 1, 2].sort());'),
  Q('Which of these methods mutates the original array?', ['map', 'slice', 'push', 'concat'], 2, 'push, pop, splice, sort and reverse change the array in place.'),
]);
addQuiz('js-objects', [
  Q('What does this print?', ['Ada 36', 'undefined undefined', 'name age', 'Error'], 0, 'Destructuring pulls properties into variables by name.', 'const { name, age } = { name: "Ada", age: 36 };\nconsole.log(name, age);'),
  Q('What does the spread copy { ...obj } create?', ['A deep copy', 'A shallow copy', 'A reference to the same object', 'A frozen object'], 1, 'Nested objects are still shared. Use structuredClone for a deep copy.'),
  Q('How do you safely read a.b.c when b may be missing?', ['a.b.c', 'a?.b?.c', 'a!.b!.c', 'a[b][c]'], 1, 'Optional chaining returns undefined instead of throwing.'),
  Q('What does this print?', ['["x","y"]', '[1,2]', '{"x":1,"y":2}', '2'], 0, 'Object.keys returns the property names.', 'console.log(Object.keys({ x: 1, y: 2 }));'),
]);
addQuiz('js-strings', [
  Q('What does this print?', ['JS', 'js', 'Js', 'undefined'], 0, 'toUpperCase returns a new upper-cased string.', 'console.log("js".toUpperCase());'),
  Q('Are JavaScript strings mutable?', ['Yes', 'No — string methods return new strings', 'Only with let', 'Only ASCII strings'], 1, 'Strings are immutable primitives.'),
  Q('What does this print?', ['["a","b","c"]', '"abc"', '["abc"]', '3'], 0, 'split("") splits into single characters.', 'console.log("abc".split(""));'),
  Q('Which method checks whether a string contains a substring?', ['has', 'includes', 'contains', 'find'], 1, '"hello".includes("ell") → true.'),
]);
addQuiz('js-closures', [
  Q('What does this print?', ['1 2', '1 1', '0 1', 'undefined'], 0, 'The inner function keeps access to count between calls — a closure.', 'function counter() { let count = 0; return () => ++count; }\nconst next = counter();\nconsole.log(next(), next());'),
  Q('What does this print?', ['3 3 3', '0 1 2', '0 0 0', 'undefined'], 0, 'var is function-scoped, so all callbacks share one i, which is 3 when they run. With let you get 0 1 2.', 'for (var i = 0; i < 3; i++) setTimeout(() => console.log(i));'),
  Q('What is a closure?', ['A function that closes the program', 'A function together with the variables of the scope where it was created', 'A private class', 'A finished promise'], 1, 'Closures power data privacy, factories and callbacks.'),
  Q('Which is a common use of closures?', ['Memory allocation', 'Private state such as counters or memoization caches', 'CSS styling', 'Type checking'], 1, 'The outer variables are reachable only through the returned functions.'),
]);
addQuiz('js-classes', [
  Q('What does `super(name)` do inside a subclass constructor?', ['Creates a global', 'Calls the parent class constructor', 'Copies the class', 'Nothing'], 1, 'It must be called before using `this` in a derived class.'),
  Q('What does this print?', ['Rex barks', 'Rex makes a sound', 'undefined', 'Error'], 0, 'The subclass method overrides the parent method.', 'class Animal { constructor(n) { this.name = n; } speak() { return this.name + " makes a sound"; } }\nclass Dog extends Animal { speak() { return this.name + " barks"; } }\nconsole.log(new Dog("Rex").speak());'),
  Q('How do you declare a truly private field?', ['_field', '#field', 'private field', 'static field'], 1, 'Fields starting with # cannot be accessed outside the class.'),
  Q('What is `this` inside a method called as obj.method()?', ['The global object', 'obj', 'The class', 'undefined always'], 1, '`this` is set by how a function is called.'),
]);
addQuiz('js-async', [
  Q('What does this print?', ['A C B', 'A B C', 'B A C', 'C A B'], 0, 'Synchronous code runs first; the promise callback runs afterwards as a microtask.', 'console.log("A");\nPromise.resolve().then(() => console.log("B"));\nconsole.log("C");'),
  Q('How do you run two independent async calls in parallel and wait for both?', ['await a(); await b();', 'await Promise.all([a(), b()])', 'a().b()', 'setTimeout'], 1, 'Promise.all starts both, then waits for both results.'),
  Q('What does an async function always return?', ['undefined', 'A Promise', 'A callback', 'The raw value'], 1, 'Returned values are wrapped in a resolved promise.'),
  Q('How do you handle errors with async/await?', ['.catch is impossible', 'try/catch around await', 'if (error)', 'They cannot fail'], 1, 'A rejected promise throws at the await, so try/catch works.'),
]);

addLessons('javascript', [
  {
    id: 'js-errors', title: 'Errors & try/catch',
    body: `<p>Errors stop normal flow. Catch them with <code>try { … } catch (err) { … } finally { … }</code>. <code>finally</code> always runs — use it for cleanup.</p>
<ul><li>Throw your own: <code>throw new Error("message")</code>. Always throw <code>Error</code> objects (they carry a stack trace), not strings.</li>
<li>Built-in types: <code>TypeError</code>, <code>RangeError</code>, <code>SyntaxError</code>, <code>ReferenceError</code>.</li>
<li>Custom errors extend <code>Error</code> so callers can check <code>err instanceof ValidationError</code>.</li></ul>`,
    code: `class ValidationError extends Error {
  constructor(message) { super(message); this.name = "ValidationError"; }
}
function parseAge(text) {
  const n = Number(text);
  if (!Number.isInteger(n) || n < 0) throw new ValidationError("Invalid age: " + text);
  return n;
}
try {
  console.log(parseAge("42"));
  console.log(parseAge("abc"));
} catch (err) {
  console.log(err.name, "-", err.message);
} finally {
  console.log("done");
}`,
    exercise: EX('Write <code>safeDivide(a, b)</code> that throws <code>new Error("Division by zero")</code> when <code>b</code> is 0 and otherwise returns <code>a / b</code>. Then call it inside try/catch for <code>(10, 2)</code> and <code>(1, 0)</code>, printing the result or <code>"Error: " + err.message</code>.',
      `function safeDivide(a, b) {
  // your code here
}

for (const [a, b] of [[10, 2], [1, 0]]) {
  // try/catch here
}
`,
      `function safeDivide(a, b) {
  if (b === 0) throw new Error("Division by zero");
  return a / b;
}

for (const [a, b] of [[10, 2], [1, 0]]) {
  try {
    console.log(safeDivide(a, b));
  } catch (err) {
    console.log("Error: " + err.message);
  }
}`, '5\nError: Division by zero'),
    quiz: [
      Q('When does a finally block run?', ['Only on success', 'Only on error', 'Always, after try/catch', 'Never if there is a return'], 2, 'Even a return inside try still runs finally first.'),
      Q('What does this print?', ['RangeError', 'Error', 'TypeError', 'nothing'], 0, 'toFixed throws a RangeError for digits outside 0–100.', 'try { (1).toFixed(500); } catch (e) { console.log(e.name); }'),
      Q('Why throw Error objects instead of strings?', ['Strings are not allowed', 'Error objects include a stack trace and a name', 'It is faster', 'Strings cannot be caught'], 1, 'Stack traces make debugging possible.'),
      Q('How do you check the kind of a caught error?', ['typeof err', 'err instanceof ValidationError', 'err == "ValidationError"', 'err.type()'], 1, 'instanceof works with custom error classes.'),
    ],
  },
  {
    id: 'js-map-set', title: 'Map, Set & iteration',
    body: `<p><b>Map</b> stores key → value pairs where keys can be any type and insertion order is kept. Use it instead of plain objects for dynamic lookups and counting: <code>get</code>, <code>set</code>, <code>has</code>, <code>delete</code>, <code>size</code>.</p>
<p><b>Set</b> stores unique values: <code>new Set(array)</code> removes duplicates, <code>has</code> is O(1).</p>
<p>Iterate with <code>for (const [key, value] of map)</code>, <code>map.keys()</code>, <code>map.values()</code>, and convert with <code>[...set]</code> or <code>Object.fromEntries(map)</code>.</p>`,
    code: `const counts = new Map();
for (const word of "the cat and the hat".split(" ")) {
  counts.set(word, (counts.get(word) || 0) + 1);
}
for (const [word, n] of counts) console.log(word, n);

const unique = [...new Set([3, 1, 3, 2, 1])];
console.log(unique);`,
    exercise: EX('Write <code>firstRepeated(arr)</code> that returns the first value that appears a second time while scanning left to right (or <code>null</code> if none). Use a <code>Set</code>. Print the results for the two arrays.',
      `function firstRepeated(arr) {
  // your code here
}

console.log(firstRepeated([2, 5, 1, 5, 2]));
console.log(firstRepeated([1, 2, 3]));
`,
      `function firstRepeated(arr) {
  const seen = new Set();
  for (const x of arr) {
    if (seen.has(x)) return x;
    seen.add(x);
  }
  return null;
}

console.log(firstRepeated([2, 5, 1, 5, 2]));
console.log(firstRepeated([1, 2, 3]));`, '5\nnull'),
    quiz: [
      Q('What does this print?', ['3', '5', '2', '4'], 0, 'A Set keeps only unique values: 1, 2, 3.', 'console.log(new Set([1, 2, 2, 3, 3]).size);'),
      Q('Why use a Map instead of an object for counting?', ['Maps are always smaller', 'Any key type, guaranteed order, size property, no prototype keys', 'Objects cannot store numbers', 'Maps are immutable'], 1, 'Plain objects inherit keys like "constructor" and convert keys to strings.'),
      Q('What is the average time complexity of Set.has?', ['O(n)', 'O(log n)', 'O(1)', 'O(n²)'], 2, 'Sets are hash-based.'),
      Q('What does this print?', ['["a",1]', 'a', '1', '{"a":1}'], 0, 'Iterating a Map gives [key, value] pairs.', 'const m = new Map([["a", 1]]);\nfor (const e of m) console.log(e);'),
    ],
  },
  {
    id: 'js-prototypes', title: 'Prototypes & inheritance',
    body: `<p>Every object has a hidden link to a <b>prototype</b> object. When you read a property that the object doesn't have, JavaScript looks it up the <b>prototype chain</b>.</p>
<p>Classes are syntax on top of prototypes: methods defined in a class live once on <code>ClassName.prototype</code> and are shared by all instances.</p>
<ul><li><code>Object.create(proto)</code> makes an object whose prototype is <code>proto</code>.</li>
<li><code>Object.getPrototypeOf(obj)</code> reads the link; <code>obj.hasOwnProperty("x")</code> checks only the object itself.</li></ul>`,
    code: `const animal = { describe() { return this.name + " says " + this.sound; } };
const cat = Object.create(animal);
cat.name = "Tom"; cat.sound = "meow";
console.log(cat.describe());
console.log(Object.getPrototypeOf(cat) === animal);
console.log(cat.hasOwnProperty("describe"));

class Point { constructor(x) { this.x = x; } double() { return this.x * 2; } }
console.log(new Point(1).double === new Point(2).double);  // shared method`,
    exercise: EX('Create an object <code>shape</code> with a method <code>area()</code> that returns <code>this.w * this.h</code>. Use <code>Object.create(shape)</code> to make <code>rect</code> with <code>w = 3</code> and <code>h = 4</code>. Print <code>rect.area()</code> and whether <code>rect</code> has its own <code>area</code> property.',
      `const shape = {
  // your method here
};

// create rect here
`,
      `const shape = {
  area() { return this.w * this.h; },
};

const rect = Object.create(shape);
rect.w = 3;
rect.h = 4;
console.log(rect.area());
console.log(rect.hasOwnProperty("area"));`, '12\nfalse'),
    quiz: [
      Q('Where do methods defined in a class body live?', ['On every instance', 'On ClassName.prototype, shared by instances', 'In a global table', 'In the constructor only'], 1, 'One copy saves memory.'),
      Q('What does this print?', ['base', 'undefined', 'Error', 'child'], 0, 'The property is found on the prototype.', 'const base = { kind: "base" };\nconst child = Object.create(base);\nconsole.log(child.kind);'),
      Q('What is at the end of most prototype chains?', ['Function.prototype', 'Object.prototype, then null', 'Array.prototype', 'window'], 1, 'Object.prototype’s prototype is null.'),
      Q('What does hasOwnProperty check?', ['The whole prototype chain', 'Only the object’s own properties', 'Only methods', 'Only frozen properties'], 1, 'Use `in` to include inherited properties.'),
    ],
  },
  {
    id: 'js-event-loop', title: 'The event loop: microtasks & timers',
    body: `<p>JavaScript runs on one thread. The order of execution is:</p>
<ol><li>All <b>synchronous</b> code on the call stack.</li>
<li>Then every queued <b>microtask</b> (promise <code>.then</code> callbacks, <code>await</code> continuations, <code>queueMicrotask</code>).</li>
<li>Then one <b>macrotask</b> (a <code>setTimeout</code> callback, an event), then microtasks again, and so on.</li></ol>
<p>So <code>setTimeout(fn, 0)</code> always runs <i>after</i> already-resolved promises. This is one of the most common interview questions.</p>`,
    code: `console.log("1 sync");
setTimeout(() => console.log("4 timeout"), 0);
Promise.resolve().then(() => console.log("3 microtask"));
console.log("2 sync");`,
    exercise: EX('Add exactly one <code>setTimeout</code> and one <code>Promise.resolve().then(...)</code> call (do not reorder the existing lines) so the program prints <code>start</code>, <code>end</code>, <code>promise</code>, <code>timeout</code> on separate lines.',
      `console.log("start");
// add a timer that logs "timeout" and a promise callback that logs "promise"
console.log("end");
`,
      `console.log("start");
setTimeout(() => console.log("timeout"), 0);
Promise.resolve().then(() => console.log("promise"));
console.log("end");`, 'start\nend\npromise\ntimeout'),
    quiz: [
      Q('What does this print?', ['a d c b', 'a b c d', 'a c d b', 'a d b c'], 0, 'Sync (a, d) → microtask (c) → timer (b).', 'console.log("a");\nsetTimeout(() => console.log("b"));\nPromise.resolve().then(() => console.log("c"));\nconsole.log("d");'),
      Q('Which of these is a microtask?', ['setTimeout callback', 'A promise .then callback', 'A click event', 'setInterval callback'], 1, 'Promise reactions and queueMicrotask are microtasks.'),
      Q('What happens if a synchronous loop runs for 5 seconds?', ['Timers still fire on time', 'The page/thread is blocked; nothing else runs', 'It runs in parallel', 'The browser splits it'], 1, 'Long synchronous work blocks the event loop.'),
      Q('What does this print?', ['1 2', '2 1', '1', '2'], 0, 'Code after await runs as a microtask, after the current sync code — but here "1" is logged before await.', 'async function f() { console.log(1); await null; console.log(2); }\nf();'),
    ],
  },
  {
    id: 'js-dom', title: 'The DOM & events (browser)',
    body: `<p>In the browser, JavaScript changes the page through the <b>DOM</b>. (The exercise editor here runs in a sandbox without a page, so this lesson is a code-reading lesson.)</p>
<ul><li>Find elements: <code>document.querySelector(".btn")</code>, <code>querySelectorAll</code>.</li>
<li>Change them: <code>el.textContent</code>, <code>el.classList.add("on")</code>, <code>el.setAttribute</code>. Avoid <code>innerHTML</code> with user input (XSS).</li>
<li>React to users: <code>el.addEventListener("click", handler)</code>. Events <b>bubble</b> up to parents, so one listener on a parent can handle many children (<b>event delegation</b>).</li>
<li><code>event.preventDefault()</code> stops default behaviour (e.g. form submit); <code>event.stopPropagation()</code> stops bubbling.</li></ul>`,
    code: `<ul id="todos"><li data-id="1">Learn DOM</li><li data-id="2">Practise</li></ul>
<script>
  // Event delegation: one listener for every <li>, even ones added later
  document.querySelector("#todos").addEventListener("click", (e) => {
    const item = e.target.closest("li");
    if (!item) return;
    item.classList.toggle("done");
    console.log("toggled", item.dataset.id);
  });
</script>`,
    quiz: [
      Q('What is event delegation?', ['Assigning events to a server', 'Handling events of many children with one listener on a parent, using bubbling', 'Calling events in parallel', 'Removing listeners'], 1, 'It is efficient and works for elements added later.'),
      Q('Why is el.innerHTML = userInput dangerous?', ['It is slow', 'It can execute injected HTML/scripts (XSS)', 'It deletes the element', 'It only works once'], 1, 'Use textContent for plain text.'),
      Q('Which call stops a form from reloading the page on submit?', ['e.stopPropagation()', 'e.preventDefault()', 'return true', 'e.stop()'], 1, 'preventDefault cancels the default action.'),
      Q('In this click handler, what does e.target refer to?', ['Always the <ul>', 'The element that was actually clicked', 'The document', 'The handler function'], 1, 'e.currentTarget is the element the listener is attached to (the <ul>).', 'ul.addEventListener("click", (e) => console.log(e.target));'),
      Q('Which method returns ALL matching elements?', ['querySelector', 'querySelectorAll', 'getElementById', 'closest'], 1, 'It returns a static NodeList.'),
    ],
  },
]);
