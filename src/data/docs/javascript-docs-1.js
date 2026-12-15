// JavaScript documentation, part 1: the basics. Every TRY example is executed by `npm test`.
addDocs('javascript', 'JS Tutorial', [
  {
    id: 'home', title: 'JS Home',
    body: [
      `<p><b>JavaScript</b> is the programming language of the web. It is used by almost every website, and it also runs on servers (Node.js), in mobile and desktop apps, and in the cloud.</p>
<p>This documentation teaches JavaScript from A to Z. Read it in order, or jump to any topic with the search box. Every page has examples you can <b>edit and run</b> right here.</p>
<h2>Why learn JavaScript?</h2>
<ul><li>It's the only language that runs natively in every web browser.</li>
<li>With Node.js you can use the same language for back-end APIs, tools and scripts.</li>
<li>It's one of the most requested skills in job listings, and frameworks such as React, Angular, Vue and Next.js are all built on it.</li></ul>
<h2>Your first example</h2>
<p>Press <b>Run</b>. Then change the text and run it again.</p>`,
      TRY(`
console.log("Hello, World!");
console.log(5 + 6);`),
      `<h2>What JavaScript can do</h2>
<ul><li>Change HTML content, attributes and styles (the DOM).</li>
<li>React to user events: clicks, typing, scrolling.</li>
<li>Fetch data from servers without reloading the page.</li>
<li>Store data in the browser, draw graphics, play media, and run background tasks.</li></ul>
<div class="note">JavaScript and Java are completely different languages. The name was a marketing decision in 1995.</div>`,
    ],
  },
  {
    id: 'where-to', title: 'JS Where To',
    body: [
      `<p>In HTML, JavaScript code goes inside a <code>&lt;script&gt;</code> element, or in an external <code>.js</code> file.</p>
<h2>Inline script</h2>`,
      CODE(`
<!DOCTYPE html>
<html>
<body>
  <h1 id="title">Hello</h1>
  <script>
    document.getElementById("title").textContent = "Hello from JavaScript!";
  </script>
</body>
</html>`, 'html'),
      `<h2>External script</h2>
<p>External files keep HTML and JavaScript separate, can be cached by the browser, and can be shared by many pages.</p>`,
      CODE(`
<script src="app.js" defer></script>
<script type="module" src="main.js"></script>`, 'html'),
      `<h2>Where to place scripts</h2>
<table><tr><th>Option</th><th>Behaviour</th></tr>
<tr><td><code>&lt;script&gt;</code> in <code>&lt;head&gt;</code></td><td>Blocks HTML parsing until the script has downloaded and run.</td></tr>
<tr><td><code>&lt;script&gt;</code> at the end of <code>&lt;body&gt;</code></td><td>The page is parsed first; the classic approach.</td></tr>
<tr><td><code>defer</code></td><td>Downloads in parallel and runs after parsing, in document order. <b>Recommended.</b></td></tr>
<tr><td><code>async</code></td><td>Downloads in parallel and runs as soon as it's ready, in any order. Good for independent scripts such as analytics.</td></tr>
<tr><td><code>type="module"</code></td><td>ES module: deferred by default, strict mode, and supports <code>import</code>/<code>export</code>.</td></tr></table>`,
    ],
  },
  {
    id: 'output', title: 'JS Output',
    body: [
      `<p>JavaScript can "display" data in several ways:</p>
<table><tr><th>Method</th><th>Where it shows</th></tr>
<tr><td><code>console.log()</code></td><td>The browser console (DevTools, F12): the main debugging tool.</td></tr>
<tr><td><code>element.textContent</code> / <code>innerHTML</code></td><td>Inside an HTML element.</td></tr>
<tr><td><code>alert()</code></td><td>A blocking pop-up box.</td></tr>
<tr><td><code>document.write()</code></td><td>Writes into the document while it loads (avoid; after loading it wipes the page).</td></tr></table>
<h2>The console</h2>`,
      TRY(`
console.log("Text", 42, true);
console.log({ name: "Ada", age: 36 });
console.log([1, 2, 3]);
console.warn("A warning");
console.error("An error");`),
      `<h2>Writing into HTML</h2>`,
      CODE(`
document.getElementById("result").textContent = "Total: " + (5 + 6);
document.getElementById("box").innerHTML = "<b>Bold</b> text";   // parses HTML: never use with user input`, 'js'),
      `<div class="note">Use <code>textContent</code> for plain text. Only use <code>innerHTML</code> with HTML you control, because user input there leads to XSS attacks.</div>`,
    ],
  },
  {
    id: 'statements', title: 'JS Statements',
    body: [
      `<p>A JavaScript program is a list of <b>statements</b> that run one by one, in order. Statements are made of values, operators, expressions, keywords and comments.</p>`,
      TRY(`
let x, y, z;   // Statement 1
x = 5;         // Statement 2
y = 6;         // Statement 3
z = x + y;     // Statement 4
console.log("z is " + z);`),
      `<h2>Semicolons</h2>
<p>Semicolons separate statements. They're optional thanks to <i>automatic semicolon insertion</i>, but most style guides use them. Never break a line right after <code>return</code>.</p>
<h2>White space and line length</h2>
<p>JavaScript ignores extra spaces. Add spaces around operators (<code>x = y + z</code>) for readability, and keep lines under about 80–100 characters.</p>
<h2>Code blocks</h2>
<p>Statements can be grouped in <code>{ }</code> blocks, for example in functions, <code>if</code> statements and loops.</p>
<h2>Keywords</h2>
<table><tr><th>Keyword</th><th>Meaning</th></tr>
<tr><td><code>let</code> / <code>const</code> / <code>var</code></td><td>Declare a variable</td></tr>
<tr><td><code>if … else</code></td><td>Run code if a condition is true</td></tr>
<tr><td><code>switch</code></td><td>Run code depending on different cases</td></tr>
<tr><td><code>for</code> / <code>while</code></td><td>Loop</td></tr>
<tr><td><code>function</code> / <code>return</code></td><td>Declare a function / exit it with a value</td></tr>
<tr><td><code>try … catch</code></td><td>Handle errors</td></tr>
<tr><td><code>class</code> / <code>new</code></td><td>Declare a class / create an object</td></tr></table>`,
    ],
  },
  {
    id: 'syntax', title: 'JS Syntax',
    body: [
      `<p>Syntax is the set of rules for how programs are written.</p>
<h2>Values</h2>
<p>There are fixed values (<b>literals</b>), such as <code>10.5</code>, <code>"John"</code> and <code>true</code>, and variable values (<b>variables</b>), which store data.</p>
<h2>Operators and expressions</h2>
<p>Operators compute values: <code>(5 + 6) * 10</code>. An <b>expression</b> is any combination of values, variables and operators that produces a value.</p>`,
      TRY(`
const price = 4.5;
const quantity = 3;
const total = price * quantity;          // an expression
console.log("Total: " + total);
console.log("Ada" + " " + "Lovelace");   // + also joins strings`),
      `<h2>Identifiers (names)</h2>
<ul><li>Must start with a letter, <code>$</code> or <code>_</code>; then letters, digits, <code>$</code> or <code>_</code>.</li>
<li>JavaScript is <b>case-sensitive</b>: <code>lastName</code> and <code>lastname</code> are different variables.</li>
<li>Conventions: <code>camelCase</code> for variables and functions, <code>PascalCase</code> for classes, <code>UPPER_SNAKE_CASE</code> for constants.</li>
<li>Reserved words such as <code>class</code> and <code>return</code> can't be used as names.</li></ul>
<h2>Character set</h2>
<p>JavaScript source code and strings use Unicode, so <code>const café = "☕"</code> is valid.</p>`,
    ],
  },
  {
    id: 'comments', title: 'JS Comments',
    body: [
      `<p>Comments explain code and are ignored when the code runs.</p>`,
      TRY(`
// A single-line comment
let x = 5;      // a comment at the end of a line

/*
  A multi-line comment.
  Useful for longer explanations.
*/
// console.log("this line is disabled");
console.log(x);`),
      `<h2>JSDoc</h2>
<p><code>/** … */</code> comments document functions; editors show them as tooltips and type hints:</p>`,
      CODE(`
/**
 * Returns the area of a rectangle.
 * @param {number} width
 * @param {number} height
 * @returns {number}
 */
function area(width, height) {
  return width * height;
}`, 'js'),
      `<div class="note">Good comments explain <i>why</i>; the code itself shows <i>what</i>. Delete commented-out code instead of keeping it; Git remembers it.</div>`,
    ],
  },
  {
    id: 'variables', title: 'JS Variables',
    body: [
      `<p>Variables are containers for storing data. There are 4 ways to create one:</p>
<table><tr><th>Way</th><th>When to use</th></tr>
<tr><td><code>const</code></td><td><b>Default choice.</b> The variable can't be reassigned.</td></tr>
<tr><td><code>let</code></td><td>When the value will change (counters, accumulators).</td></tr>
<tr><td><code>var</code></td><td>Old (before 2015). Function-scoped; avoid it in new code.</td></tr>
<tr><td>Nothing (<code>x = 5</code>)</td><td>Creates an accidental global. An error in strict mode. Never do this.</td></tr></table>`,
      TRY(`
const firstName = "Ada";
let age = 36;
age = age + 1;                      // let can be reassigned
let city;                           // declared, value is undefined
console.log(firstName, age, city);

let a = 1, b = 2, c = a + b;        // several in one statement
console.log(c);`),
      `<h2>Values and types</h2>
<p>A variable can hold any type: numbers, strings, booleans, objects, arrays, functions… JavaScript is <b>dynamically typed</b>: the type belongs to the value, not to the variable.</p>
<h2>Naming</h2>
<p>Use descriptive names: <code>totalPrice</code> rather than <code>tp</code>. Names can contain <code>$</code> and <code>_</code> (<code>$button</code> and <code>_private</code> are common conventions).</p>`,
    ],
  },
  {
    id: 'let', title: 'JS Let',
    body: [
      `<p><code>let</code> was introduced in ES6 (2015). Variables declared with <code>let</code>:</p>
<ul><li>have <b>block scope</b> (they only exist inside the <code>{ }</code> where they're declared),</li>
<li>can't be <b>redeclared</b> in the same scope,</li>
<li>must be declared <b>before use</b> (the temporal dead zone).</li></ul>`,
      TRY(`
let x = 10;
{
  let x = 2;              // a different variable, only inside this block
  console.log("inside:", x);
}
console.log("outside:", x);

for (let i = 0; i < 3; i++) {}
console.log(typeof i);    // i does not exist out here`),
      `<h2>let vs var</h2>
<table><tr><th></th><th>let</th><th>var</th></tr>
<tr><td>Scope</td><td>Block</td><td>Function</td></tr>
<tr><td>Redeclare</td><td>No</td><td>Yes</td></tr>
<tr><td>Hoisted</td><td>Yes, but not initialised (TDZ)</td><td>Yes, initialised to <code>undefined</code></td></tr>
<tr><td>Adds a property to <code>window</code></td><td>No</td><td>Yes (at the top level of a script)</td></tr></table>`,
    ],
  },
  {
    id: 'const', title: 'JS Const',
    body: [
      `<p><code>const</code> declares a variable that can't be <b>reassigned</b>. It must be given a value when it's declared, and it has block scope like <code>let</code>.</p>`,
      TRY(`
const PI = 3.14159;
try {
  PI = 3;                         // TypeError: assignment to constant
} catch (e) {
  console.log(e.name + ": " + e.message);
}

// The binding is constant, not the value:
const cars = ["Saab", "Volvo"];
cars.push("BMW");                 // allowed: the array itself is changed
cars[0] = "Toyota";
console.log(cars);

const person = { name: "Ada" };
person.name = "Grace";            // allowed
console.log(person);`),
      `<div class="note">Use <code>const</code> by default, and <code>let</code> only when you need to reassign. To make an object truly read-only, use <code>Object.freeze(obj)</code> (which is shallow).</div>`,
    ],
  },
  {
    id: 'operators', title: 'JS Operators',
    body: [
      `<p>Operators perform operations on values (operands).</p>
<table><tr><th>Type</th><th>Operators</th></tr>
<tr><td>Arithmetic</td><td><code>+ - * ** / % ++ --</code></td></tr>
<tr><td>Assignment</td><td><code>= += -= *= /= %= **= &amp;&amp;= ||= ??=</code></td></tr>
<tr><td>Comparison</td><td><code>== === != !== &gt; &lt; &gt;= &lt;=</code></td></tr>
<tr><td>Logical</td><td><code>&amp;&amp; || ! ??</code></td></tr>
<tr><td>String</td><td><code>+ +=</code> (concatenation)</td></tr>
<tr><td>Conditional</td><td><code>condition ? a : b</code></td></tr>
<tr><td>Type</td><td><code>typeof instanceof in</code></td></tr>
<tr><td>Bitwise</td><td><code>&amp; | ^ ~ &lt;&lt; &gt;&gt; &gt;&gt;&gt;</code></td></tr>
<tr><td>Other</td><td><code>?.</code> (optional chaining), <code>...</code> (spread), <code>delete</code>, <code>void</code>, <code>,</code></td></tr></table>`,
      TRY(`
let a = 10, b = 3;
console.log(a + b, a - b, a * b, a / b, a % b, a ** b);
console.log(a > b, a === 10, a !== b);
console.log(a > 5 && b > 5, a > 5 || b > 5, !(a > 5));
console.log(a > b ? "a is bigger" : "b is bigger");
console.log("Java" + "Script", "5" + 5, 5 + 5);`),
    ],
  },
  {
    id: 'arithmetic', title: 'JS Arithmetic',
    body: [
      `<table><tr><th>Operator</th><th>Description</th><th>Example</th></tr>
<tr><td><code>+</code></td><td>Addition</td><td><code>5 + 2</code> → 7</td></tr>
<tr><td><code>-</code></td><td>Subtraction</td><td><code>5 - 2</code> → 3</td></tr>
<tr><td><code>*</code></td><td>Multiplication</td><td><code>5 * 2</code> → 10</td></tr>
<tr><td><code>**</code></td><td>Exponentiation (ES2016)</td><td><code>5 ** 2</code> → 25</td></tr>
<tr><td><code>/</code></td><td>Division</td><td><code>5 / 2</code> → 2.5</td></tr>
<tr><td><code>%</code></td><td>Remainder (modulus)</td><td><code>5 % 2</code> → 1</td></tr>
<tr><td><code>++</code> / <code>--</code></td><td>Increment / decrement</td><td><code>x++</code></td></tr></table>`,
      TRY(`
let x = 5;
console.log(x++);   // 5: postfix returns the old value
console.log(x);     // 6
console.log(++x);   // 7: prefix returns the new value

console.log(10 % 3, -10 % 3);   // the remainder keeps the sign of the left operand
console.log(2 + 3 * 4, (2 + 3) * 4);
console.log(0.1 + 0.2);         // floating-point rounding
console.log(7 / 0, 0 / 0);`),
      `<h2>Operator precedence</h2>
<p><code>**</code> runs first, then <code>* / %</code>, then <code>+ -</code>. Operators with equal precedence run left to right (except <code>**</code>, which runs right to left: <code>2 ** 3 ** 2</code> = 2 ** 9 = 512). Use parentheses to make the order explicit.</p>`,
    ],
  },
  {
    id: 'assignment', title: 'JS Assignment',
    body: [
      `<table><tr><th>Operator</th><th>Example</th><th>Same as</th></tr>
<tr><td><code>=</code></td><td><code>x = y</code></td><td><code>x = y</code></td></tr>
<tr><td><code>+=</code></td><td><code>x += y</code></td><td><code>x = x + y</code></td></tr>
<tr><td><code>-=</code> <code>*=</code> <code>/=</code> <code>%=</code> <code>**=</code></td><td><code>x *= y</code></td><td><code>x = x * y</code></td></tr>
<tr><td><code>&amp;&amp;=</code></td><td><code>x &amp;&amp;= y</code></td><td><code>x &amp;&amp; (x = y)</code></td></tr>
<tr><td><code>||=</code></td><td><code>x ||= y</code></td><td><code>x || (x = y)</code></td></tr>
<tr><td><code>??=</code></td><td><code>x ??= y</code></td><td><code>x ?? (x = y)</code></td></tr></table>`,
      TRY(`
let total = 100;
total += 50;
total *= 2;
total -= 25;
console.log(total);

let greeting = "Hello";
greeting += ", World";
console.log(greeting);

const options = { retries: 0, name: "" };
options.retries ||= 3;      // 0 is falsy → replaced
options.name ??= "guest";   // "" is not null/undefined → kept
options.timeout ??= 5000;   // missing → set
console.log(options);`),
    ],
  },
  {
    id: 'data-types', title: 'JS Data Types',
    body: [
      `<p>JavaScript has 8 data types. Seven are <b>primitives</b> (immutable values) and one is <b>object</b>.</p>
<table><tr><th>Type</th><th>Example</th></tr>
<tr><td>String</td><td><code>"Hello"</code>, <code>'Hi'</code>, <code>\`Hey\`</code></td></tr>
<tr><td>Number</td><td><code>42</code>, <code>3.14</code>, <code>NaN</code>, <code>Infinity</code></td></tr>
<tr><td>BigInt</td><td><code>12345678901234567890n</code></td></tr>
<tr><td>Boolean</td><td><code>true</code>, <code>false</code></td></tr>
<tr><td>Undefined</td><td><code>undefined</code> (declared but no value)</td></tr>
<tr><td>Null</td><td><code>null</code> (intentionally "no value")</td></tr>
<tr><td>Symbol</td><td><code>Symbol("id")</code> (unique key)</td></tr>
<tr><td>Object</td><td><code>{}</code>, <code>[]</code>, functions, dates, maps…</td></tr></table>`,
      TRY(`
console.log(typeof "Ada", typeof 42, typeof 10n, typeof true);
console.log(typeof undefined, typeof Symbol("x"));
console.log(typeof { a: 1 }, typeof [1, 2], typeof function () {});
console.log(typeof null);            // "object": a famous historical bug
console.log(Array.isArray([1, 2]));  // the right way to detect arrays

let value = 5;      // dynamic typing: one variable, many types
value = "five";
console.log(typeof value);`),
      `<h2>Primitives vs objects</h2>
<p>Primitives are copied <b>by value</b>; objects are shared <b>by reference</b>. Assigning an object to another variable doesn't copy it; both variables point to the same object.</p>`,
      TRY(`
let a = 1;
let b = a;
b = 2;
console.log(a);       // 1: primitives are copied

const o1 = { n: 1 };
const o2 = o1;
o2.n = 2;
console.log(o1.n);    // 2: same object`),
    ],
  },
  {
    id: 'functions', title: 'JS Functions',
    body: [
      `<p>A function is a reusable block of code that performs a task. It runs when it is <b>called</b> (invoked).</p>`,
      TRY(`
function toCelsius(fahrenheit) {
  return (5 / 9) * (fahrenheit - 32);
}
console.log(toCelsius(77));
console.log(toCelsius);         // without (), you get the function itself

const square = function (n) { return n * n; };   // function expression
const cube = n => n ** 3;                         // arrow function
console.log(square(4), cube(3));`),
      `<h2>Parameters and arguments</h2>
<p><b>Parameters</b> are the names in the definition; <b>arguments</b> are the values passed in. Missing arguments are <code>undefined</code>; default values fix that: <code>function greet(name = "guest")</code>.</p>
<h2>return</h2>
<p><code>return</code> stops the function and gives a value back. A function without <code>return</code> returns <code>undefined</code>.</p>
<h2>Local variables</h2>
<p>Variables declared inside a function are local: they only exist while the function runs, so different functions can use the same names.</p>
<h2>Functions are values</h2>
<p>Functions can be stored in variables, passed as arguments (callbacks) and returned from other functions.</p>`,
      TRY(`
function greet(name = "guest") {
  return "Hello, " + name + "!";
}
console.log(greet("Ada"), greet());

function applyTwice(fn, value) {
  return fn(fn(value));
}
console.log(applyTwice(x => x * 3, 2));`),
    ],
  },
  {
    id: 'objects', title: 'JS Objects',
    body: [
      `<p>An object is a collection of named values called <b>properties</b>. Properties whose values are functions are called <b>methods</b>.</p>`,
      TRY(`
const car = {
  brand: "Fiat",
  model: "500",
  year: 2024,
  start() {
    return this.brand + " " + this.model + " started";
  },
};
console.log(car.brand, car["model"]);
console.log(car.start());
car.color = "white";          // add a property
delete car.year;              // remove a property
console.log(car);`),
      `<h2>Creating objects</h2>
<ul><li>Object literal <code>{ … }</code>: the most common way.</li>
<li><code>new Object()</code> or a constructor function / class with <code>new</code>.</li>
<li><code>Object.create(proto)</code>, which sets the prototype.</li></ul>
<h2>Objects are mutable and referenced</h2>
<p><code>const</code> objects can still change. Copy them with <code>{ ...obj }</code> (shallow) or <code>structuredClone(obj)</code> (deep).</p>
<h2>Shorthand syntax</h2>`,
      TRY(`
const name = "Ada", age = 36;
const key = "role";
const user = { name, age, [key]: "admin", greet() { return "Hi " + this.name; } };
console.log(user, user.greet());`),
    ],
  },
  {
    id: 'object-properties', title: 'JS Object Properties',
    body: [
      `<p>Access properties with <b>dot notation</b> (<code>obj.name</code>) or <b>bracket notation</b> (<code>obj["name"]</code>, required for dynamic keys or keys with spaces).</p>`,
      TRY(`
const person = { firstName: "John", "last name": "Doe", age: 50 };
const field = "age";
console.log(person.firstName, person["last name"], person[field]);

person.nationality = "English";      // add
person.age = 51;                     // change
delete person.nationality;           // delete
console.log("age" in person, "salary" in person);
console.log(person.salary);          // missing → undefined
console.log(person.address?.city);   // optional chaining avoids errors`),
      `<h2>Nested objects and looping</h2>`,
      TRY(`
const company = {
  name: "Acme",
  ceo: { name: "Ada", contact: { email: "ada@acme.test" } },
};
console.log(company.ceo.contact.email);

for (const key in company.ceo) console.log(key);
for (const [key, value] of Object.entries({ a: 1, b: 2 })) console.log(key, value);`),
    ],
  },
  {
    id: 'object-methods', title: 'JS Object Methods',
    body: [
      `<p>A method is a function stored as an object property. Inside a method, <code>this</code> refers to the object the method was called on.</p>`,
      TRY(`
const person = {
  firstName: "John",
  lastName: "Doe",
  fullName() {
    return this.firstName + " " + this.lastName;
  },
};
console.log(person.fullName());

person.initials = function () {
  return this.firstName[0] + this.lastName[0];
};
console.log(person.initials());`),
      `<h2>Built-in Object methods</h2>
<table><tr><th>Method</th><th>Returns</th></tr>
<tr><td><code>Object.keys(o)</code></td><td>An array of the property names</td></tr>
<tr><td><code>Object.values(o)</code></td><td>An array of the values</td></tr>
<tr><td><code>Object.entries(o)</code></td><td>An array of <code>[key, value]</code> pairs</td></tr>
<tr><td><code>Object.fromEntries(arr)</code></td><td>An object built from pairs</td></tr>
<tr><td><code>Object.assign(t, …s)</code></td><td>Copies properties into <code>t</code></td></tr>
<tr><td><code>Object.freeze(o)</code> / <code>isFrozen</code></td><td>Makes <code>o</code> read-only</td></tr>
<tr><td><code>Object.hasOwn(o, k)</code></td><td>Whether <code>o</code> has its own property <code>k</code></td></tr>
<tr><td><code>Object.groupBy(items, fn)</code></td><td>Groups items into an object (ES2024)</td></tr></table>`,
      TRY(`
const prices = { apple: 1.2, bread: 2.5 };
console.log(Object.keys(prices), Object.values(prices), Object.entries(prices));
const doubled = Object.fromEntries(Object.entries(prices).map(([k, v]) => [k, v * 2]));
console.log(doubled);`),
    ],
  },
  {
    id: 'object-display', title: 'JS Object Display',
    body: [
      `<p>Printing an object in HTML (or concatenating it with a string) shows <code>[object Object]</code>. To display it properly:</p>`,
      TRY(`
const person = { name: "John", age: 30, city: "New York" };
console.log("" + person);                         // [object Object]
console.log(person.name + ", " + person.age);     // pick properties
console.log(Object.values(person).join(" | "));   // Object.values
console.log(JSON.stringify(person));              // JSON
console.log(JSON.stringify(person, null, 2));     // pretty JSON

let text = "";
for (const key in person) text += key + "=" + person[key] + "; ";
console.log(text);`),
      `<div class="note">In DevTools, <code>console.log(obj)</code> shows an expandable live view, and <code>console.table(arrayOfObjects)</code> shows a table.</div>`,
    ],
  },
  {
    id: 'object-constructors', title: 'JS Object Constructors',
    body: [
      `<p>To create many objects of the same type, use a <b>constructor function</b> (or a class, which is the modern syntax for the same thing). Constructor names start with a capital letter and are called with <code>new</code>.</p>`,
      TRY(`
function Person(first, last, age) {
  this.firstName = first;
  this.lastName = last;
  this.age = age;
}
// Methods go on the prototype, so all instances share one copy
Person.prototype.fullName = function () {
  return this.firstName + " " + this.lastName;
};

const father = new Person("John", "Doe", 50);
const mother = new Person("Sally", "Rally", 48);
console.log(father.fullName(), mother.age);
console.log(father instanceof Person);`),
      `<h2>What <code>new</code> does</h2>
<ol><li>Creates a new empty object.</li><li>Links it to <code>Person.prototype</code>.</li><li>Runs the function with <code>this</code> = the new object.</li><li>Returns the object (unless the function returns another object).</li></ol>
<h2>Built-in constructors</h2>
<p><code>new Date()</code>, <code>new Map()</code>, <code>new Set()</code>, <code>new Error()</code>, <code>new RegExp()</code>, <code>new Promise()</code>. Don't use <code>new String()</code>, <code>new Number()</code> or <code>new Boolean()</code>: they create confusing wrapper objects. Use the literals <code>""</code>, <code>0</code> and <code>false</code> instead.</p>`,
    ],
  },
  {
    id: 'events', title: 'JS Events',
    body: [
      `<p>Events are things that happen in the browser: a click, a key press, a page finishing loading… JavaScript can react to them.</p>`,
      CODE(`
<button id="buy">Buy</button>
<script>
  const button = document.getElementById("buy");
  button.addEventListener("click", (event) => {
    console.log("Clicked!", event.target);
  });
</script>`, 'html'),
      `<h2>Common HTML events</h2>
<table><tr><th>Event</th><th>Fires when</th></tr>
<tr><td><code>click</code> / <code>dblclick</code></td><td>The element is clicked / double-clicked</td></tr>
<tr><td><code>input</code> / <code>change</code></td><td>A field's value changes (on every keystroke / when it is committed)</td></tr>
<tr><td><code>submit</code></td><td>A form is submitted</td></tr>
<tr><td><code>keydown</code> / <code>keyup</code></td><td>A key is pressed / released</td></tr>
<tr><td><code>mouseover</code> / <code>mouseout</code></td><td>The pointer enters / leaves the element</td></tr>
<tr><td><code>focus</code> / <code>blur</code></td><td>The element gains / loses focus</td></tr>
<tr><td><code>load</code> / <code>DOMContentLoaded</code></td><td>The page has fully loaded / the HTML is parsed</td></tr>
<tr><td><code>scroll</code> / <code>resize</code></td><td>The page scrolls / the window resizes</td></tr></table>
<p>Prefer <code>addEventListener</code> over HTML attributes like <code>onclick="…"</code>. See <b>DOM Events</b> for bubbling and delegation.</p>
<p>Events also exist outside the DOM: <code>EventTarget</code> works in any JavaScript environment.</p>`,
      TRY(`
const shop = new EventTarget();
shop.addEventListener("sale", (e) => console.log("Sale!", e.detail));
shop.dispatchEvent(new CustomEvent("sale", { detail: { item: "Desk", price: 99 } }));`),
    ],
  },
]);
