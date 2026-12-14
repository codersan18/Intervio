// JavaScript A–Z, part 1: language basics, text, control flow, functions and data.
// The chapter order of the whole course is set in javascript-outline.js.
addLessons('javascript', [
  {
    id: 'js-intro', minutes: 8, title: 'Introduction: what JavaScript is and how it runs',
    body: `<p><b>JavaScript</b> is the programming language of the web. Brendan Eich created it in 1995. Today it runs in every browser, on servers (<b>Node.js</b>, Deno, Bun), in mobile and desktop apps (React Native, Electron) and even in databases and edge functions.</p>
<h4>The language standard</h4>
<ul><li>The official standard is called <b>ECMAScript</b>. The <b>TC39</b> committee maintains it and ships a new version every year (ES2015, ES2016 … ES2025).</li>
<li>ES2015 (also called "ES6") was the big modernisation: <code>let</code>/<code>const</code>, arrow functions, classes, modules and promises.</li></ul>
<h4>How it runs</h4>
<ul><li>A JavaScript <b>engine</b> parses your code and compiles it just in time (JIT) to machine code. Engines: <b>V8</b> (Chrome, Edge, Node.js), SpiderMonkey (Firefox), JavaScriptCore (Safari, Bun).</li>
<li>JavaScript is <b>single-threaded</b>. One call stack runs your code, and slow work (network, timers) is handled asynchronously through the <b>event loop</b>.</li>
<li>It is <b>dynamically typed</b> (variables have no fixed type) and <b>multi-paradigm</b>: you can write procedural, object-oriented and functional code.</li>
<li>The <b>host environment</b> adds APIs on top of the language. The browser adds <code>document</code>, <code>fetch</code> and <code>localStorage</code>; Node.js adds <code>fs</code>, <code>http</code> and <code>process</code>.</li></ul>
<h4>Syntax basics</h4>
<ul><li>A program is a list of <b>statements</b>. Semicolons are optional because of <i>automatic semicolon insertion</i> (ASI), but ASI has traps: never put a line break right after <code>return</code>.</li>
<li>Comments: <code>// one line</code> and <code>/* several lines */</code>. JavaScript is <b>case-sensitive</b>: <code>name</code> and <code>Name</code> are different.</li>
<li>Identifiers can contain letters, digits, <code>_</code> and <code>$</code>, but cannot start with a digit. The convention is camelCase for variables and functions, PascalCase for classes, and UPPER_CASE for constants.</li>
<li><code>"use strict"</code> enables strict mode, which turns silent mistakes into errors. ES modules and classes are always strict.</li>
<li><code>console.log()</code> prints values. Its siblings are <code>console.error</code>, <code>console.table</code> and <code>console.time</code>.</li></ul>`,
    code: `// A tiny program
const language = "JavaScript";
const year = 1995;
console.log(language + " was created in " + year);
console.log("It is " + (2026 - year) + " years old");

/* Expressions produce values */
console.log(typeof language, typeof year, 10 > 5);`,
    exercise: EX('Print three lines: the text <code>Hello, JavaScript!</code>, then the result of <code>2 + 3</code>, then the type of the string <code>"x"</code> (use <code>typeof</code>).',
      `// your code here
`,
      `console.log("Hello, JavaScript!");
console.log(2 + 3);
console.log(typeof "x");`, 'Hello, JavaScript!\n5\nstring'),
    quiz: [
      Q('Who maintains the JavaScript (ECMAScript) standard?', ['Google', 'Mozilla', 'The TC39 committee of Ecma International', 'The W3C'], 2, 'TC39 includes browser vendors and companies; proposals go through stages 0–4.'),
      Q('What does this print?', ['number string', 'number number', 'string string', 'int string'], 0, 'typeof reports the type of the value.', 'console.log(typeof 42, typeof "42");'),
      Q('Which engine powers Chrome and Node.js?', ['SpiderMonkey', 'V8', 'Chakra', 'JavaScriptCore'], 1, 'V8 compiles JavaScript to machine code just in time.'),
      Q('What does this print?', ['undefined', '{"ok":true}', 'true', 'SyntaxError'], 0, 'ASI inserts a semicolon right after `return`, so the function returns undefined.', 'function f() {\n  return\n  { ok: true };\n}\nconsole.log(f());'),
      Q('What does this print?', ['ReferenceError', '1', 'undefined', 'TypeError'], 0, 'In strict mode, assigning to an undeclared variable throws instead of creating a global.', '"use strict";\ntry { undeclaredVar = 1; } catch (e) { console.log(e.name); }'),
    ],
  },
  {
    id: 'js-operators', minutes: 8, title: 'Operators & expressions',
    body: `<p>Operators combine values into new values.</p>
<h4>Arithmetic and assignment</h4>
<ul><li><code>+ - * / %</code> (remainder) and <code>**</code> (power). <code>+</code> concatenates if either side is a string.</li>
<li><code>++</code>/<code>--</code>: the prefix form (<code>++x</code>) returns the new value; the postfix form (<code>x++</code>) returns the old one.</li>
<li>Compound assignment: <code>+= -= *= /= %= **=</code>. Logical assignment: <code>a ||= b</code>, <code>a &amp;&amp;= b</code>, <code>a ??= b</code>.</li></ul>
<h4>Comparison and logic</h4>
<ul><li><code>=== !==</code> (strict, no type conversion: always prefer these), <code>== !=</code> (loose), <code>&lt; &gt; &lt;= &gt;=</code>.</li>
<li><code>&amp;&amp;</code>, <code>||</code> and <code>!</code> work with truthy/falsy values. <code>&amp;&amp;</code> and <code>||</code> <b>short-circuit</b> and return one of their operands, not necessarily a boolean: <code>name || "Guest"</code>.</li>
<li><b>Nullish coalescing</b> <code>a ?? b</code> uses <code>b</code> only if <code>a</code> is <code>null</code> or <code>undefined</code>, so <code>0</code> and <code>""</code> are kept.</li>
<li><b>Optional chaining</b> <code>user?.address?.city</code>, <code>fn?.()</code> and <code>arr?.[0]</code> return <code>undefined</code> instead of throwing when something is missing.</li>
<li>Conditional (ternary): <code>cond ? a : b</code>.</li></ul>
<h4>Other operators</h4>
<p><code>typeof</code>, <code>instanceof</code>, <code>in</code> (<code>"key" in obj</code>), <code>delete obj.key</code>, <code>void</code>, the comma operator, spread <code>...</code>, and the bitwise operators <code>&amp; | ^ ~ &lt;&lt; &gt;&gt; &gt;&gt;&gt;</code>.</p>
<h4>Precedence</h4>
<p><code>**</code> binds tighter than <code>* /</code>, which bind tighter than <code>+ -</code>, then comparison, then <code>&amp;&amp;</code>, then <code>|| ??</code>, then <code>?:</code> and assignment. You cannot mix <code>??</code> with <code>||</code> or <code>&amp;&amp;</code> without parentheses. When in doubt, add parentheses.</p>`,
    code: `const user = { name: "Ada", settings: null };
console.log(user.settings?.theme ?? "light");   // light
console.log(0 || 10, 0 ?? 10);                  // 10 0
console.log("3" + 4, "3" * 4);                  // 34 12
let visits;
visits ??= 1;      // assign only if null/undefined
visits += 1;
console.log(visits, visits > 1 ? "returning" : "new");`,
    exercise: EX('Using <code>user</code> and <code>count</code>, print five lines: <code>user.settings?.theme ?? "light"</code>, <code>count || 10</code>, <code>count ?? 10</code>, <code>2 ** 10</code> and <code>7 % 3</code>.',
      `const user = { name: "Ada", settings: null };
const count = 0;
// print the five expressions
`,
      `const user = { name: "Ada", settings: null };
const count = 0;
console.log(user.settings?.theme ?? "light");
console.log(count || 10);
console.log(count ?? 10);
console.log(2 ** 10);
console.log(7 % 3);`, 'light\n10\n0\n1024\n1'),
    quiz: [
      Q('What does this print?', ['default 0', '0 default', 'default default', '0 0'], 0, '|| skips every falsy value; ?? only skips null and undefined.', 'console.log(0 || "default", 0 ?? "default");'),
      Q('What does this print?', ['53 2', '8 2', '53 NaN', '8 53'], 0, '+ concatenates when one side is a string; - always converts to numbers.', 'console.log("5" + 3, "5" - 3);'),
      Q('What does this print?', ['undefined', 'TypeError', 'null', '{}'], 0, 'Optional chaining stops at the missing property and returns undefined.', 'const o = {};\nconsole.log(o.a?.b);'),
      Q('What does this print?', ['12', '11', '10', '13'], 0, 'x++ returns 5 (then x is 6); ++x makes x 7 and returns 7. So 5 + 7 = 12.', 'let x = 5;\nconsole.log(x++ + ++x);'),
      Q('What does this print?', ['4', '9', 'null', 'true'], 0, '??= assigns 4 because a is null; ||= does nothing because 4 is truthy.', 'let a = null;\na ??= 4;\na ||= 9;\nconsole.log(a);'),
    ],
  },
  {
    id: 'js-coercion', minutes: 8, title: 'Type conversion, truthiness & equality',
    body: `<p>JavaScript converts types automatically (<b>coercion</b>). Knowing the rules avoids a whole class of bugs, and interviewers love asking about them.</p>
<h4>Explicit conversion</h4>
<ul><li><code>Number("42")</code> → 42, <code>Number("42px")</code> → <code>NaN</code>, <code>Number("")</code> → 0, <code>Number(null)</code> → 0, <code>Number(undefined)</code> → <code>NaN</code>.</li>
<li><code>parseInt("42px")</code> → 42 (reads until the first invalid character). Always pass a radix: <code>parseInt(s, 10)</code>. <code>parseFloat("3.5kg")</code> → 3.5.</li>
<li><code>String(x)</code>, a template literal, or <code>x.toString()</code>. <code>Boolean(x)</code> or <code>!!x</code>.</li></ul>
<h4>Truthy and falsy</h4>
<p>There are exactly 8 <b>falsy</b> values: <code>false</code>, <code>0</code>, <code>-0</code>, <code>0n</code>, <code>""</code>, <code>null</code>, <code>undefined</code> and <code>NaN</code>. Everything else is truthy, including <code>"0"</code>, <code>"false"</code>, <code>[]</code> and <code>{}</code>.</p>
<h4>Equality</h4>
<ul><li><code>===</code> compares without conversion. <code>==</code> converts first: <code>null == undefined</code> is true, and <code>"1" == 1</code> is true.</li>
<li><code>NaN</code> is not equal to anything, itself included. Use <code>Number.isNaN(x)</code>; the global <code>isNaN("abc")</code> converts first and returns true.</li>
<li><code>Object.is(a, b)</code> is like <code>===</code>, but <code>Object.is(NaN, NaN)</code> is true and <code>Object.is(0, -0)</code> is false.</li>
<li>Objects (including arrays and functions) are compared <b>by reference</b>: <code>{} === {}</code> is false.</li></ul>
<h4>Implicit conversion with operators</h4>
<p><code>+</code> prefers strings; <code>- * / %</code> and comparisons prefer numbers. Objects are converted with <code>valueOf()</code>/<code>toString()</code>, which is why <code>[] + []</code> is <code>""</code> and <code>[1, 2] + ""</code> is <code>"1,2"</code>.</p>`,
    code: `console.log(Number("42"), Number("42px"), parseInt("42px", 10));
console.log(Boolean("0"), Boolean(""), Boolean([]));
console.log(1 == "1", 1 === "1", null == undefined);
console.log(NaN === NaN, Number.isNaN(NaN), Object.is(NaN, NaN));
console.log([1, 2] + "", [] + 1);`,
    exercise: EX('Remove all falsy values from <code>values</code> with <code>filter(Boolean)</code> and print the resulting array. Then, on one line, print <code>Number("42px")</code> and <code>parseInt("42px", 10)</code>.',
      `const values = [0, "a", "", null, 42, NaN, [], "0"];
// your code here
`,
      `const values = [0, "a", "", null, 42, NaN, [], "0"];
console.log(values.filter(Boolean));
console.log(Number("42px"), parseInt("42px", 10));`, '["a",42,[],"0"]\nNaN 42'),
    quiz: [
      Q('What does this print?', ['false true', 'true true', 'false false', 'true false'], 0, 'NaN is never === to anything; Object.is treats it as equal to itself.', 'console.log(NaN === NaN, Object.is(NaN, NaN));'),
      Q('What does this print?', ['true false', 'false false', 'false true', 'true true'], 0, 'Any non-empty string is truthy, even "0".', 'console.log(Boolean("0"), Boolean(""));'),
      Q('What does this print?', ['true false', 'false false', 'true true', 'false true'], 0, 'null and undefined are loosely equal to each other only.', 'console.log(null == undefined, null === undefined);'),
      Q('What does this print?', ['true', 'false', 'TypeError', 'undefined'], 0, '[] becomes "" and then 0; false becomes 0, so 0 == 0.', 'console.log([] == false);'),
      Q('What does this print?', ['false', 'true', 'undefined', 'SyntaxError'], 0, 'Two different objects are never the same reference.', 'console.log({} === {});'),
    ],
  },
  {
    id: 'js-numbers-math', minutes: 8, title: 'Numbers, Math & BigInt',
    body: `<p>All JavaScript numbers are 64-bit floating point (IEEE 754). There is no separate integer type; for really big integers, use <b>BigInt</b>.</p>
<h4>Precision</h4>
<ul><li><code>0.1 + 0.2</code> is <code>0.30000000000000004</code>. Compare floats with a tolerance (<code>Math.abs(a - b) &lt; Number.EPSILON</code>). Store money in whole cents.</li>
<li>Integers are exact up to <code>Number.MAX_SAFE_INTEGER</code> (2<sup>53</sup> − 1); check with <code>Number.isSafeInteger()</code>.</li>
<li>Special values: <code>Infinity</code>, <code>-Infinity</code>, <code>NaN</code> ("not a number", the result of invalid math such as <code>0 / 0</code>) and <code>-0</code>.</li></ul>
<h4>Formatting and parsing</h4>
<ul><li><code>n.toFixed(2)</code> returns a <b>string</b> with 2 decimals. <code>n.toString(2)</code> converts to binary (any radix 2–36). <code>parseInt("ff", 16)</code> → 255.</li>
<li><code>Number.isInteger</code>, <code>Number.isFinite</code> and <code>Number.isNaN</code> don't coerce their argument (unlike the global versions).</li>
<li>Numeric separators make big literals readable: <code>1_000_000</code>. Hex <code>0xff</code>, binary <code>0b1010</code>, octal <code>0o17</code>, exponent <code>1e6</code>.</li>
<li><code>new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(1234.5)</code> → "$1,234.50".</li></ul>
<h4>Math</h4>
<p><code>Math.round</code> (halves round up, toward +∞), <code>floor</code>, <code>ceil</code>, <code>trunc</code>, <code>abs</code>, <code>sign</code>, <code>min</code>/<code>max</code> (use <code>Math.max(...arr)</code> for arrays), <code>pow</code>, <code>sqrt</code>, <code>cbrt</code>, <code>hypot</code>, <code>log</code>/<code>log10</code>/<code>log2</code>, the trig functions, and <code>Math.PI</code>. A random integer from min to max: <code>Math.floor(Math.random() * (max - min + 1)) + min</code>. <code>Math.random</code> is not secure; use <code>crypto.getRandomValues</code> for anything security-related.</p>
<h4>BigInt</h4>
<p>Write a BigInt with a trailing <code>n</code> (<code>9007199254740993n</code>) or create one with <code>BigInt("…")</code>. You can't mix BigInt and Number in arithmetic (that throws a TypeError), and BigInt division truncates.</p>`,
    code: `console.log(0.1 + 0.2, (0.1 + 0.2).toFixed(2));
console.log(Math.round(2.5), Math.floor(-2.5), Math.trunc(-2.5));
console.log(Math.max(...[3, 9, 4]), Number.MAX_SAFE_INTEGER);
console.log((255).toString(2), parseInt("ff", 16));
console.log(2n ** 64n, 7n / 2n);
const priceCents = 1999;
console.log("$" + (priceCents / 100).toFixed(2));`,
    exercise: EX('Write <code>average(nums)</code>, which returns the average rounded to <b>one</b> decimal (as a number). Print <code>average([1, 2, 3, 4])</code> and <code>average([10, 20, 25])</code>, then on one line print <code>(255).toString(16)</code> and <code>parseInt("ff", 16)</code>.',
      `function average(nums) {
  // your code here
}

console.log(average([1, 2, 3, 4]));
console.log(average([10, 20, 25]));
// print (255).toString(16) and parseInt("ff", 16)
`,
      `function average(nums) {
  const sum = nums.reduce((a, b) => a + b, 0);
  return Math.round((sum / nums.length) * 10) / 10;
}

console.log(average([1, 2, 3, 4]));
console.log(average([10, 20, 25]));
console.log((255).toString(16), parseInt("ff", 16));`, '2.5\n18.3\nff 255'),
    quiz: [
      Q('What does this print?', ['false', 'true', '0.3', 'NaN'], 0, 'Binary floating point cannot represent 0.1 or 0.2 exactly.', 'console.log(0.1 + 0.2 === 0.3);'),
      Q('What does this print?', ['-2 -2', '-3 -2', '-3 -3', '-2 -3'], 0, 'Math.round rounds halves toward +Infinity (-2.5 → -2); trunc drops the fraction.', 'console.log(Math.round(-2.5), Math.trunc(-2.5));'),
      Q('What does this print?', ['string', 'number', 'float', 'object'], 0, 'toFixed returns a formatted string.', 'console.log(typeof (1.5).toFixed(1));'),
      Q('What does this print?', ['true', 'false', 'RangeError', 'NaN'], 0, 'Above 2^53, doubles can no longer represent every integer.', 'console.log(2 ** 53 === 2 ** 53 + 1);'),
      Q('What does this print?', ['100n', '100', 'TypeError', '20n'], 0, 'BigInt arithmetic stays BigInt.', 'console.log(10n ** 2n);'),
      Q('What does this print?', ['Infinity -Infinity', 'NaN NaN', 'Error', '0 0'], 0, 'Dividing a non-zero number by zero gives ±Infinity; 0 / 0 is NaN.', 'console.log(1 / 0, -1 / 0);'),
    ],
  },
  {
    id: 'js-regex', minutes: 10, title: 'Regular expressions',
    body: `<p>A <b>regular expression</b> describes a text pattern. Write it as a literal <code>/pattern/flags</code>, or build it with <code>new RegExp("pattern", "flags")</code> when the pattern is dynamic (escape the user input first).</p>
<h4>Building blocks</h4>
<ul><li>Character classes: <code>\\d</code> digit, <code>\\w</code> word character, <code>\\s</code> whitespace (uppercase versions mean "not"), <code>.</code> any character, <code>[abc]</code>, <code>[a-z]</code>, <code>[^0-9]</code>.</li>
<li>Quantifiers: <code>*</code> (0+), <code>+</code> (1+), <code>?</code> (0 or 1), <code>{3}</code>, <code>{2,5}</code>. Quantifiers are <b>greedy</b>; add <code>?</code> for lazy (<code>.+?</code>).</li>
<li>Anchors: <code>^</code> start, <code>$</code> end, <code>\\b</code> word boundary.</li>
<li>Groups: <code>( )</code> captures, <code>(?:)</code> groups without capturing, <code>(?&lt;year&gt;\\d{4})</code> is a named group, <code>a|b</code> is alternation, <code>\\1</code> is a back-reference.</li>
<li>Lookaround: <code>(?=…)</code> and <code>(?!…)</code> look ahead; <code>(?&lt;=…)</code> and <code>(?&lt;!…)</code> look behind.</li>
<li>Flags: <code>g</code> global, <code>i</code> ignore case, <code>m</code> multiline, <code>s</code> lets <code>.</code> match newlines, <code>u</code>/<code>v</code> Unicode, <code>y</code> sticky, <code>d</code> match indices.</li></ul>
<h4>Methods</h4>
<ul><li><code>re.test(str)</code> → boolean. <code>str.match(re)</code> → first match with its groups, or every match with <code>g</code>. <code>str.matchAll(re)</code> → an iterator of matches with groups (needs <code>g</code>).</li>
<li><code>str.replace(re, "$2-$1")</code>, or with a function <code>(match, g1, g2) =&gt; …</code>; <code>replaceAll</code>; <code>str.split(/[,;]\\s*/)</code>; <code>str.search(re)</code>; <code>re.exec(str)</code>.</li>
<li>Gotcha: a regex with <code>g</code> or <code>y</code> keeps <code>lastIndex</code> state between <code>test</code>/<code>exec</code> calls.</li>
<li>Avoid nested quantifiers like <code>(a+)+</code> on user input; they can cause catastrophic backtracking (ReDoS).</li></ul>`,
    code: `const text = "Order #123 shipped 2026-12-14, order #456 pending";
console.log(text.match(/#\\d+/g));
const m = text.match(/(?<y>\\d{4})-(?<mo>\\d{2})-(?<d>\\d{2})/);
console.log(m.groups.y, m.groups.d);
console.log("hello world".replace(/\\b\\w/g, c => c.toUpperCase()));
for (const match of text.matchAll(/#(\\d+) (\\w+)/g)) console.log(match[1], match[2]);`,
    exercise: EX('Print the array of all phone numbers (format <code>ddd-dddd</code>) in <code>text</code> using <code>match</code> with a global regex. Then convert <code>date</code> from <code>YYYY-MM-DD</code> to <code>DD.MM.YYYY</code> with <code>replace</code> and print it.',
      `const text = "Call 555-1234 or 555-9876 today";
const date = "2026-12-14";
// your code here
`,
      `const text = "Call 555-1234 or 555-9876 today";
const date = "2026-12-14";
console.log(text.match(/\\d{3}-\\d{4}/g));
console.log(date.replace(/(\\d{4})-(\\d{2})-(\\d{2})/, "$3.$2.$1"));`, '["555-1234","555-9876"]\n14.12.2026'),
    quiz: [
      Q('What does this print?', ['false', 'true', '123', 'null'], 0, '^ and $ anchor the whole string, so the trailing "a" fails the match.', 'console.log(/^\\d+$/.test("123a"));'),
      Q('What does this print?', ['["a","b","c"]', '["a-b","c"]', '["a","b_c"]', '["a-b_c"]'], 0, 'The character class [-_] matches either separator.', 'console.log("a-b_c".split(/[-_]/));'),
      Q('What does this print?', ['14/12/2026', '2026/12/14', '$3/$2/$1', '12/14/2026'], 0, '$1, $2 and $3 refer to the capture groups.', 'console.log("2026-12-14".replace(/(\\d+)-(\\d+)-(\\d+)/, "$3/$2/$1"));'),
      Q('What does this print?', ['true false', 'true true', 'false false', 'false true'], 0, 'With the g flag, the first test moves lastIndex to 1, so the second test starts after the "a".', 'const re = /a/g;\nconsole.log(re.test("a"), re.test("a"));'),
      Q('What does this print?', ['<b>x</b>', '<b>', 'x', 'null'], 0, '.+ is greedy and matches as much as possible; .+? would stop at the first >.', 'console.log("<b>x</b>".match(/<.+>/)[0]);'),
    ],
  },
  {
    id: 'js-dates', minutes: 8, title: 'Dates, times & Intl',
    body: `<p>A <code>Date</code> stores a single moment as <b>milliseconds since 1 January 1970 UTC</b> (the Unix epoch). It is displayed in the user's local time zone unless you use the UTC methods.</p>
<h4>Creating dates</h4>
<ul><li><code>new Date()</code> is now; <code>Date.now()</code> gives the current milliseconds. <code>new Date("2026-12-14T10:30:00Z")</code> parses ISO 8601 (the only format guaranteed everywhere; a date-only string is treated as UTC).</li>
<li><code>new Date(2026, 0, 15)</code> uses <b>0-based months</b> (0 = January) in local time. <code>Date.UTC(2026, 0, 15)</code> returns UTC milliseconds.</li></ul>
<h4>Reading and changing</h4>
<ul><li>Getters: <code>getFullYear</code>, <code>getMonth</code> (0–11), <code>getDate</code> (day of month), <code>getDay</code> (0 = Sunday), <code>getHours</code>, plus <code>getUTC…</code> versions. <code>getTime()</code> gives milliseconds.</li>
<li>Setters (<code>setDate</code>, <code>setMonth</code> …) <b>mutate</b> the date and roll over overflow: 31 January + 1 month = 3 March in non-leap years.</li>
<li>Date arithmetic: subtract dates to get milliseconds (<code>(b - a) / 86_400_000</code> days). Add days with <code>setDate(getDate() + n)</code>.</li>
<li>Send and store dates as ISO strings in UTC: <code>date.toISOString()</code>. Convert to local time only for display.</li></ul>
<h4>Formatting with Intl</h4>
<ul><li><code>new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(d)</code>, or <code>d.toLocaleDateString("de-DE")</code>.</li>
<li><code>Intl.RelativeTimeFormat</code> ("3 days ago"), <code>Intl.NumberFormat</code> (currency, percent, compact "1.2K"), <code>Intl.PluralRules</code> and <code>Intl.Collator</code> for locale-aware sorting.</li>
<li>The new <b>Temporal</b> API (immutable dates, time zones and durations) is replacing <code>Date</code> in modern runtimes. Until then, libraries such as date-fns or Day.js help.</li></ul>`,
    code: `const launch = new Date("2026-12-14T09:00:00Z");
console.log(launch.toISOString(), launch.getUTCDay());   // 1 = Monday
const deadline = new Date(launch);
deadline.setUTCDate(deadline.getUTCDate() + 30);
console.log(deadline.toISOString().slice(0, 10));
console.log(new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(launch));
console.log(new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(-1, "day"));`,
    exercise: EX('Write <code>daysBetween(a, b)</code> for two ISO date strings, returning the whole number of days between them. Print <code>daysBetween("2026-01-01", "2026-03-01")</code>, then the ISO date (first 10 characters) of <code>Date.UTC(2026, 11, 14)</code>, then <code>1234.5</code> formatted as US dollars with <code>Intl.NumberFormat</code>.',
      `function daysBetween(a, b) {
  // your code here
}

console.log(daysBetween("2026-01-01", "2026-03-01"));
// print the other two values
`,
      `function daysBetween(a, b) {
  return Math.round((new Date(b) - new Date(a)) / 86_400_000);
}

console.log(daysBetween("2026-01-01", "2026-03-01"));
console.log(new Date(Date.UTC(2026, 11, 14)).toISOString().slice(0, 10));
console.log(new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(1234.5));`, '59\n2026-12-14\n$1,234.50'),
    quiz: [
      Q('What does this print?', ['0', '1', '12', '31'], 0, 'Months are 0-based: January is 0.', 'console.log(new Date(Date.UTC(2026, 0, 31)).getUTCMonth());'),
      Q('What does this print?', ['2026-03-03', '2026-02-28', '2026-02-31', 'Invalid Date'], 0, '31 February does not exist, so the date rolls over 3 days into March.', 'const d = new Date(Date.UTC(2026, 0, 31));\nd.setUTCMonth(1);\nconsole.log(d.toISOString().slice(0, 10));'),
      Q('What does Date.now() return?', ['A Date object', 'Milliseconds since 1 Jan 1970 UTC', 'Seconds since 1970', 'An ISO string'], 1, 'Divide by 1000 for Unix seconds.'),
      Q('What is the best way to send a date to an API?', ['toLocaleString()', 'An ISO 8601 UTC string via toISOString()', 'getTime() / 1000 always', 'Date.toString()'], 1, 'ISO strings are unambiguous and sort correctly.'),
      Q('Which built-in API formats dates and numbers for a locale?', ['Intl', 'Locale', 'Format', 'Temporal.format'], 0, 'Intl.DateTimeFormat, Intl.NumberFormat, Intl.RelativeTimeFormat…'),
    ],
  },
  {
    id: 'js-loops', minutes: 7, title: 'Loops in depth: for…of, for…in & switch',
    body: `<h4>Which loop to use</h4>
<ul><li><code>for (let i = 0; i &lt; n; i++)</code>: when you need the index or a custom step.</li>
<li><code>for (const value of iterable)</code>: iterates the <b>values</b> of arrays, strings, Maps, Sets and generators. This is the default choice.</li>
<li><code>for (const key in object)</code>: iterates <b>enumerable property keys</b> (as strings), <i>including inherited ones</i>. Don't use it on arrays; for objects prefer <code>Object.keys/entries</code>.</li>
<li><code>while (cond)</code> and <code>do { … } while (cond)</code> (runs at least once).</li>
<li><code>array.forEach(fn)</code>: you can't <code>break</code> out of it, and it ignores the promises an async callback returns. Use <code>for…of</code> for async work.</li></ul>
<h4>Controlling loops</h4>
<p><code>break</code> leaves the loop and <code>continue</code> skips to the next iteration. A <b>label</b> (<code>outer: for (…)</code> … <code>break outer;</code>) breaks out of nested loops.</p>
<h4>switch</h4>
<ul><li><code>switch</code> compares with <b>strict equality</b> (<code>===</code>).</li>
<li>Cases <b>fall through</b> unless you <code>break</code> or <code>return</code>. Group cases by stacking them: <code>case "sat": case "sun": …</code>.</li>
<li><code>switch (true) { case score &gt;= 90: … }</code> is a common way to test ranges. For simple mappings, an object lookup is often cleaner: <code>({ a: 1, b: 2 })[key] ?? 0</code>.</li></ul>`,
    code: `const scores = { ada: 95, linus: 72 };
for (const [name, score] of Object.entries(scores)) console.log(name, score);

outer: for (let i = 0; i < 3; i++) {
  for (let j = 0; j < 3; j++) {
    if (i * j === 2) { console.log("found", i, j); break outer; }
  }
}
let n = 0;
do { n++; } while (n < 0);
console.log(n);   // 1: do…while runs at least once`,
    exercise: EX('For each score, print its grade using a <code>switch (true)</code>: <code>A</code> for 90+, <code>B</code> for 80+, <code>C</code> for 70+, otherwise <code>F</code>.',
      `const scores = [95, 82, 71, 50];
for (const score of scores) {
  // your switch here
}
`,
      `const scores = [95, 82, 71, 50];
for (const score of scores) {
  switch (true) {
    case score >= 90: console.log("A"); break;
    case score >= 80: console.log("B"); break;
    case score >= 70: console.log("C"); break;
    default: console.log("F");
  }
}`, 'A\nB\nC\nF'),
    quiz: [
      Q('What does this print?', ['string string', 'number number', 'a b', '0 1'], 0, 'for…in yields property keys, and keys are always strings.', 'for (const i in ["a", "b"]) console.log(typeof i);'),
      Q('What does this print?', ['[1,2]', '[1,2,4]', '[1,2,3]', '[]'], 0, 'break leaves the loop at 3.', 'const r = [];\nfor (const x of [1, 2, 3, 4]) {\n  if (x === 3) break;\n  r.push(x);\n}\nconsole.log(r);'),
      Q('What does this print?', ['two three', 'two', 'one two three', 'three'], 0, 'Without break, execution falls through to the next case.', 'switch (2) {\n  case 1: console.log("one");\n  case 2: console.log("two");\n  case 3: console.log("three");\n}'),
      Q('What does this print?', ['default', 'number', 'number default', 'TypeError'], 0, 'switch uses ===, so the string "1" does not match the number 1.', 'switch ("1") {\n  case 1: console.log("number"); break;\n  default: console.log("default");\n}'),
      Q('How do you stop iterating early?', ['return inside forEach', 'Use for…of (or some/every/find) and break', 'throw is the only way', 'forEach supports break'], 1, 'forEach always visits every element.'),
    ],
  },
  {
    id: 'js-hoisting', minutes: 8, title: 'Hoisting, scope chain & the temporal dead zone',
    body: `<p>Before running code, the engine creates an <b>execution context</b> and registers every declaration in its scope. This is called <b>hoisting</b>.</p>
<h4>What gets hoisted, and how</h4>
<ul><li><b>Function declarations</b> are hoisted completely: you can call them before the line where they're written.</li>
<li><b><code>var</code></b> is hoisted and initialised to <code>undefined</code>. It is <i>function-scoped</i>: it ignores blocks such as <code>if</code> and <code>for</code>.</li>
<li><b><code>let</code>, <code>const</code> and <code>class</code></b> are hoisted but <i>not initialised</i>. Accessing them before their declaration throws a <code>ReferenceError</code>; the gap is called the <b>temporal dead zone (TDZ)</b>. They are <i>block-scoped</i>.</li>
<li><b>Function expressions and arrow functions</b> follow the rules of the variable that holds them (<code>var f = …</code> is <code>undefined</code> until assigned).</li></ul>
<h4>Scope</h4>
<ul><li>JavaScript uses <b>lexical scope</b>: where a function is <i>written</i> decides which variables it can see. When a name is looked up, the engine walks the <b>scope chain</b> outward until it reaches the global scope.</li>
<li>Kinds of scope: global, module, function and block. An inner variable with the same name <b>shadows</b> the outer one.</li>
<li>Top-level <code>var</code> and function declarations in classic scripts become properties of the global object (<code>globalThis</code>); <code>let</code>/<code>const</code> don't.</li>
<li>The classic loop bug: <code>var i</code> is shared by every iteration, so callbacks all see the last value. <code>let</code> creates a fresh binding for each iteration.</li></ul>`,
    code: `console.log(hoisted());          // works: declarations are hoisted
function hoisted() { return "hello"; }

console.log(typeof later);        // undefined: var is hoisted as undefined
var later = 1;

try { console.log(blocked); } catch (e) { console.log(e.name); }   // TDZ
let blocked = 2;

if (true) { var leaks = "var"; let stays = "let"; }
console.log(leaks, typeof stays);`,
    exercise: EX('This loop prints <code>3</code> three times because <code>var</code> is shared by all callbacks. Fix it so it prints <code>0</code>, <code>1</code>, <code>2</code>.',
      `for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0);
}
`,
      `for (let i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0);
}`, '0\n1\n2'),
    quiz: [
      Q('What does this print?', ['undefined', 'ReferenceError', '1', 'null'], 0, 'var is hoisted and initialised to undefined.', 'console.log(a);\nvar a = 1;'),
      Q('What does this print?', ['ReferenceError', 'undefined', '1', 'TypeError'], 0, 'let is in the temporal dead zone until its declaration runs.', 'try {\n  console.log(b);\n  let b = 1;\n} catch (e) {\n  console.log(e.name);\n}'),
      Q('What does this print?', ['9', 'ReferenceError', 'undefined', 'TypeError'], 0, 'Function declarations are hoisted with their body.', 'console.log(sq(3));\nfunction sq(n) { return n * n; }'),
      Q('What does this print?', ['TypeError', 'ReferenceError', 'undefined', 'nothing'], 0, 'f exists (var, undefined) but is not a function yet.', 'try { f(); } catch (e) { console.log(e.name); }\nvar f = function () {};'),
      Q('What does this print?', ['1', '2', 'undefined', 'SyntaxError'], 0, 'The inner let x only exists inside its block.', 'let x = 1;\n{\n  let x = 2;\n}\nconsole.log(x);'),
    ],
  },
  {
    id: 'js-this', minutes: 9, title: 'this, call, apply & bind',
    body: `<p><code>this</code> is decided by <b>how a function is called</b>, not where it is written. Arrow functions are the exception.</p>
<h4>The binding rules, in order of priority</h4>
<ol><li><b>new binding</b>: <code>new Fn()</code> sets <code>this</code> to the newly created object.</li>
<li><b>Explicit binding</b>: <code>fn.call(obj, a, b)</code> and <code>fn.apply(obj, [a, b])</code> call the function with <code>this = obj</code>. <code>fn.bind(obj)</code> returns a <i>new</i> function whose <code>this</code> is permanently <code>obj</code>; a later <code>call</code> can't change it.</li>
<li><b>Implicit binding</b>: <code>obj.method()</code> sets <code>this</code> to the object before the dot.</li>
<li><b>Default binding</b>: a plain call <code>fn()</code> gets <code>undefined</code> in strict mode (classes and modules are always strict), or <code>globalThis</code> in sloppy mode.</li></ol>
<h4>Arrow functions</h4>
<p>Arrow functions have <b>no own <code>this</code></b>; they use the <code>this</code> of the surrounding scope (lexical this), and <code>call</code>/<code>bind</code> can't change it. That makes them perfect for callbacks inside methods, and wrong as object methods that need <code>this</code>.</p>
<h4>Losing this</h4>
<p>Passing a method as a callback (<code>setTimeout(obj.method)</code>, <code>button.onclick = obj.method</code>, <code>const f = obj.method</code>) detaches it from its object. Fix it with <code>obj.method.bind(obj)</code>, a wrapper arrow function <code>() =&gt; obj.method()</code>, or an arrow-function class field <code>handle = () =&gt; { … }</code>.</p>
<p>In DOM event listeners declared with <code>function</code>, <code>this</code> is the element (<code>event.currentTarget</code>).</p>`,
    code: `const team = {
  name: "Core",
  members: ["Ada", "Linus"],
  list() {
    // arrow callback keeps this === team
    return this.members.map(m => m + " @ " + this.name);
  },
};
console.log(team.list());

function introduce(greeting, punct) { return greeting + ", I am " + this.name + punct; }
console.log(introduce.call({ name: "Grace" }, "Hi", "!"));
console.log(introduce.apply({ name: "Alan" }, ["Hello", "."]));
const introLinus = introduce.bind({ name: "Linus" }, "Hey");
console.log(introLinus("?"));`,
    exercise: EX('<code>counter.inc</code> loses <code>this</code> when it is stored in a variable. Create <code>boundInc</code> with <code>bind</code>, call it twice and print <code>counter.count</code>. Then use <code>call</code> to run <code>greet</code> with <code>{ name: "Ada" }</code> as <code>this</code> and <code>"Hello"</code> as its argument, and print the result.',
      `const counter = {
  count: 0,
  inc() { this.count++; return this.count; },
};
function greet(greeting) { return greeting + ", " + this.name; }

// your code here
`,
      `const counter = {
  count: 0,
  inc() { this.count++; return this.count; },
};
function greet(greeting) { return greeting + ", " + this.name; }

const boundInc = counter.inc.bind(counter);
boundInc();
boundInc();
console.log(counter.count);
console.log(greet.call({ name: "Ada" }, "Hello"));`, '2\nHello, Ada'),
    quiz: [
      Q('What does this print?', ['[2,3]', '[NaN,NaN]', 'TypeError', '[1,2]'], 0, 'The arrow function uses the this of f, which is o.', 'const o = {\n  n: 1,\n  f() { return [1, 2].map(x => x + this.n); },\n};\nconsole.log(o.f());'),
      Q('What does this print?', ['7 8', 'undefined undefined', '7 undefined', 'TypeError'], 0, 'call takes arguments one by one, apply takes an array; both set this.', 'function show() { return this.v; }\nconsole.log(show.call({ v: 7 }), show.apply({ v: 8 }));'),
      Q('What does this print?', ['1', '2', 'undefined', 'TypeError'], 0, 'A bound function ignores a later call’s this.', 'const bound = function () { return this.v; }.bind({ v: 1 });\nconsole.log(bound.call({ v: 2 }));'),
      Q('What is the difference between call and apply?', ['None', 'call takes arguments individually; apply takes them as an array', 'apply returns a new function', 'call is only for classes'], 1, 'bind is the one that returns a new function.'),
      Q('What is `this` inside an arrow function?', ['The object the arrow is a property of', 'The this of the enclosing scope at definition time', 'Always undefined', 'The global object'], 1, 'Arrows capture this lexically.'),
    ],
  },
  {
    id: 'js-higher-order', minutes: 9, title: 'Higher-order functions, currying & composition',
    body: `<p>Functions are <b>first-class values</b>: you can store them in variables, pass them as arguments and return them. A <b>higher-order function</b> takes or returns a function (<code>map</code>, <code>filter</code>, <code>setTimeout</code>, <code>addEventListener</code>).</p>
<h4>Functional programming ideas</h4>
<ul><li><b>Pure function</b>: the same input always gives the same output, with no side effects (no mutation, I/O or globals). Pure functions are easy to test and to cache.</li>
<li><b>Immutability</b>: create new values instead of changing old ones (spread, <code>map</code>, <code>toSorted</code>).</li>
<li><b>Currying</b>: <code>add(a)(b)</code> instead of <code>add(a, b)</code>. <b>Partial application</b> fixes some arguments: <code>const double = multiply.bind(null, 2)</code>.</li>
<li><b>Composition</b>: <code>pipe(f, g, h)(x)</code> = <code>h(g(f(x)))</code>; <code>compose</code> runs right to left.</li></ul>
<h4>Useful higher-order utilities (popular interview tasks)</h4>
<ul><li><b>memoize</b>: caches results per argument, which speeds up expensive pure functions.</li>
<li><b>once</b>: runs a function only the first time it is called.</li>
<li><b>debounce</b>: waits until calls stop for <i>n</i> ms (search-as-you-type). <b>throttle</b>: runs at most once every <i>n</i> ms (scroll and resize handlers).</li>
<li>Callbacks were the original async pattern; deeply nested callbacks ("callback hell") led to promises.</li></ul>`,
    code: `const multiply = (a, b) => a * b;
const curry = fn => a => b => fn(a, b);
const triple = curry(multiply)(3);
console.log([1, 2, 3].map(triple));

function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}
const save = debounce(text => console.log("saved:", text), 20);
save("H"); save("He"); save("Hello");   // only the last call runs`,
    exercise: EX('Implement <code>pipe(...fns)</code>, which returns a function that passes a value through every function from left to right, and <code>memoize(fn)</code> for one-argument functions. The program should print <code>12</code> and then <code>16 16 1</code> (the slow function only ran once).',
      `function pipe(...fns) {
  // your code here
}
function memoize(fn) {
  // your code here
}

let calls = 0;
const slowSquare = n => { calls++; return n * n; };
const fastSquare = memoize(slowSquare);
console.log(pipe(x => x + 1, x => x * 2)(5));
console.log(fastSquare(4), fastSquare(4), calls);
`,
      `function pipe(...fns) {
  return x => fns.reduce((value, f) => f(value), x);
}
function memoize(fn) {
  const cache = new Map();
  return n => {
    if (!cache.has(n)) cache.set(n, fn(n));
    return cache.get(n);
  };
}

let calls = 0;
const slowSquare = n => { calls++; return n * n; };
const fastSquare = memoize(slowSquare);
console.log(pipe(x => x + 1, x => x * 2)(5));
console.log(fastSquare(4), fastSquare(4), calls);`, '12\n16 16 1'),
    quiz: [
      Q('What does this print?', ['5', '23', 'NaN', '[Function anonymous]'], 0, 'add(2) returns a function that adds 2.', 'const add = a => b => a + b;\nconsole.log(add(2)(3));'),
      Q('What does this print?', ['1', '3', '0', '2'], 0, 'once only runs the wrapped function on the first call.', 'let n = 0;\nconst once = fn => {\n  let done = false;\n  return () => { if (!done) { done = true; fn(); } };\n};\nconst inc = once(() => n++);\ninc(); inc(); inc();\nconsole.log(n);'),
      Q('What makes a function pure?', ['It is short', 'Same input → same output and no side effects', 'It uses arrow syntax', 'It has no parameters'], 1, 'Pure functions are predictable and cacheable.'),
      Q('What does debounce do?', ['Runs a function at most once per interval', 'Delays a function until calls have stopped for a given time', 'Runs a function twice', 'Cancels promises'], 1, 'Throttle is the "at most once per interval" one.'),
      Q('What does this print?', ['["1","2","3"]', '[1,2,3]', '["1,2,3"]', 'TypeError'], 0, 'String is a function, so it can be passed to map directly.', 'console.log([1, 2, 3].map(String));'),
    ],
  },
  {
    id: 'js-array-methods', minutes: 10, title: 'Array methods: the complete toolkit',
    body: `<h4>Create</h4>
<p><code>[1, 2]</code>, <code>Array.from({ length: 3 }, (_, i) =&gt; i)</code>, <code>Array.from("abc")</code>, <code>Array.of(7)</code>, <code>new Array(3).fill(0)</code>, <code>[...iterable]</code>. Check with <code>Array.isArray(x)</code>.</p>
<h4>Find and test</h4>
<p><code>includes</code>, <code>indexOf</code>/<code>lastIndexOf</code>, <code>find</code>/<code>findIndex</code>, <code>findLast</code>/<code>findLastIndex</code>, <code>some</code> (any match), <code>every</code> (all match; <code>true</code> for an empty array), <code>at(-1)</code> (negative index).</p>
<h4>Transform (new array, original unchanged)</h4>
<p><code>map</code>, <code>filter</code>, <code>reduce</code>/<code>reduceRight</code>, <code>flat(depth)</code>, <code>flatMap</code>, <code>slice(start, end)</code>, <code>concat</code>, <code>join</code>, and the ES2023 copies: <code>toSorted</code>, <code>toReversed</code>, <code>toSpliced</code>, <code>with(index, value)</code>. Group with <code>Object.groupBy(items, fn)</code> (ES2024).</p>
<h4>Mutating methods (change the array in place)</h4>
<p><code>push</code>/<code>pop</code> (end), <code>unshift</code>/<code>shift</code> (start, O(n)), <code>splice(start, deleteCount, ...items)</code>, <code>sort</code>, <code>reverse</code>, <code>fill</code>, <code>copyWithin</code>. Avoid mutating shared state (for example React state); use the copying versions instead.</p>
<h4>Sorting gotchas</h4>
<ul><li>The default <code>sort()</code> compares values as <b>strings</b>: <code>[10, 9, 1].sort()</code> → <code>[1, 10, 9]</code>. Always pass a comparator for numbers: <code>(a, b) =&gt; a - b</code>.</li>
<li>Sort objects with <code>(a, b) =&gt; a.price - b.price</code>, and strings with <code>a.localeCompare(b)</code>. Sorting is stable, so for multi-key sorts chain them: <code>(a, b) =&gt; a.x - b.x || a.y - b.y</code>.</li></ul>
<h4>Iterating</h4>
<p><code>forEach</code>, <code>keys()</code>, <code>values()</code>, <code>entries()</code> (<code>for (const [i, v] of arr.entries())</code>). Array-likes such as <code>arguments</code> and NodeLists can be converted with <code>Array.from</code>.</p>`,
    code: `const products = [
  { name: "Desk", price: 120, tags: ["office"] },
  { name: "Lamp", price: 35, tags: ["office", "light"] },
  { name: "Plant", price: 15, tags: ["decor"] },
];
console.log(products.toSorted((a, b) => a.price - b.price).map(p => p.name));
console.log(products.flatMap(p => p.tags));
console.log(products.findLast(p => p.price > 20).name, products.every(p => p.price > 10));
const byRange = products.reduce((acc, p) => {
  const key = p.price >= 50 ? "premium" : "budget";
  (acc[key] ||= []).push(p.name);
  return acc;
}, {});
console.log(byRange);`,
    exercise: EX('Using <code>orders</code>, print four lines: the sorted list of unique customer names; the total of all of Ada’s orders; whether <b>some</b> order is above 150; and the <code>id</code> of the first order under 50.',
      `const orders = [
  { id: 1, customer: "Ada", total: 120 },
  { id: 2, customer: "Linus", total: 80 },
  { id: 3, customer: "Ada", total: 45 },
  { id: 4, customer: "Grace", total: 200 },
];
// your code here
`,
      `const orders = [
  { id: 1, customer: "Ada", total: 120 },
  { id: 2, customer: "Linus", total: 80 },
  { id: 3, customer: "Ada", total: 45 },
  { id: 4, customer: "Grace", total: 200 },
];
console.log([...new Set(orders.map(o => o.customer))].sort());
console.log(orders.filter(o => o.customer === "Ada").reduce((sum, o) => sum + o.total, 0));
console.log(orders.some(o => o.total > 150));
console.log(orders.find(o => o.total < 50).id);`, '["Ada","Grace","Linus"]\n165\ntrue\n3'),
    quiz: [
      Q('What does this print?', ['[1,10,9]', '[1,9,10]', '[10,9,1]', '[9,10,1]'], 0, 'Without a comparator, sort compares the values as strings.', 'console.log([10, 9, 1].sort());'),
      Q('What does this print?', ['[3,1,2] [1,2,3]', '[1,2,3] [1,2,3]', '[3,1,2] [3,1,2]', 'TypeError'], 0, 'toSorted returns a sorted copy and leaves the original alone.', 'const a = [3, 1, 2];\nconst b = a.toSorted();\nconsole.log(a, b);'),
      Q('What does this print?', ['[1,2,3,[4]]', '[1,2,3,4]', '[1,[2,[3,[4]]]]', '[1,2,[3,[4]]]'], 0, 'flat(2) flattens two levels.', 'console.log([1, [2, [3, [4]]]].flat(2));'),
      Q('What does this print?', ['[2,3] [1,4,5]', '[1,4,5] [2,3]', '[2,3] [1,2,3,4,5]', '[2] [1,3,4,5]'], 0, 'splice removes items in place and returns them.', 'const arr = [1, 2, 3, 4, 5];\nconst removed = arr.splice(1, 2);\nconsole.log(removed, arr);'),
      Q('What does this print?', ['true false', 'false false', 'false true', 'true true'], 0, 'every is vacuously true for an empty array; some is false.', 'console.log([].every(x => x > 5), [].some(x => x > 5));'),
      Q('What does this print?', ['3', '1', 'undefined', '-1'], 0, 'at(-1) returns the last element.', 'console.log([1, 2, 3].at(-1));'),
    ],
  },
  {
    id: 'js-object-methods', minutes: 9, title: 'Object methods, getters/setters & property descriptors',
    body: `<h4>Object literal features</h4>
<p>Shorthand properties (<code>{ name, age }</code>), shorthand methods (<code>greet() {}</code>), computed keys (<code>{ [key]: value }</code>), spread (<code>{ ...defaults, ...options }</code>), and <code>get</code>/<code>set</code> accessors that run code when a property is read or written.</p>
<h4>The Object toolbox</h4>
<ul><li><code>Object.keys</code>, <code>values</code> and <code>entries</code> return own enumerable string keys. <code>Object.fromEntries(entries)</code> builds an object back, so <code>fromEntries(entries(o).map(…))</code> is the way to "map over an object".</li>
<li><code>Object.assign(target, ...sources)</code> copies properties (shallow). <code>Object.create(proto)</code> makes an object with a given prototype (<code>Object.create(null)</code> gives a bare dictionary).</li>
<li><code>Object.hasOwn(o, "k")</code> checks own properties only; the <code>in</code> operator also checks the prototype chain.</li>
<li>Locking: <code>Object.freeze</code> (no changes at all), <code>Object.seal</code> (existing properties can change, none can be added or removed), <code>Object.preventExtensions</code>. All three are <b>shallow</b>. Failed writes are silently ignored outside strict mode and throw in strict mode.</li>
<li><code>delete o.key</code> removes a property. Optional chaining <code>o?.a?.b</code> reads safely.</li></ul>
<h4>Property descriptors</h4>
<p>Every property has attributes: <code>value</code>, <code>writable</code>, <code>enumerable</code> and <code>configurable</code> (or <code>get</code>/<code>set</code> instead of value/writable). Define them with <code>Object.defineProperty(o, "id", { value: 1, enumerable: false })</code>, and inspect them with <code>Object.getOwnPropertyDescriptor</code>. Non-enumerable properties are hidden from <code>keys</code>, <code>for…in</code>, <code>JSON.stringify</code> and spread.</p>
<h4>Key order</h4>
<p>Integer-like keys come first in ascending order, then string keys in insertion order, then symbols.</p>`,
    code: `const defaults = { theme: "light", fontSize: 14 };
const options = { fontSize: 16 };
const settings = { ...defaults, ...options };
console.log(settings);

const user = {
  first: "Ada", last: "Lovelace",
  get full() { return this.first + " " + this.last; },
  set full(v) { [this.first, this.last] = v.split(" "); },
};
user.full = "Grace Hopper";
console.log(user.first, user.full);

const doubled = Object.fromEntries(Object.entries({ a: 1, b: 2 }).map(([k, v]) => [k, v * 2]));
console.log(doubled, Object.hasOwn(doubled, "a"), "toString" in doubled);`,
    exercise: EX('Print a new object with every price in <code>prices</code> increased by 10% and rounded to 2 decimals (use <code>Object.entries</code> and <code>Object.fromEntries</code>). Then add a getter <code>fahrenheit</code> to <code>temp</code> that returns <code>celsius * 9 / 5 + 32</code>, and print <code>temp.fahrenheit</code>.',
      `const prices = { apple: 1.2, bread: 2.5, milk: 0.99 };
const temp = {
  celsius: 20,
  // add the getter here
};
// your code here
`,
      `const prices = { apple: 1.2, bread: 2.5, milk: 0.99 };
const temp = {
  celsius: 20,
  get fahrenheit() { return this.celsius * 9 / 5 + 32; },
};
console.log(Object.fromEntries(Object.entries(prices).map(([k, v]) => [k, Math.round(v * 1.1 * 100) / 100])));
console.log(temp.fahrenheit);`, '{"apple":1.32,"bread":2.75,"milk":1.09}\n68'),
    quiz: [
      Q('What does this print?', ['1', '2', 'TypeError', 'undefined'], 0, 'Writes to a frozen object are ignored (and throw in strict mode).', 'const o = Object.freeze({ a: 1 });\no.a = 2;\nconsole.log(o.a);'),
      Q('What does this print?', ['["1","2","b","a"]', '["b","2","a","1"]', '["b","a","1","2"]', '["1","b","2","a"]'], 0, 'Integer-like keys come first in ascending order, then strings in insertion order.', 'const o = { b: 1, 2: "x", a: 2, 1: "y" };\nconsole.log(Object.keys(o));'),
      Q('What does this print?', ['0 1', '1 1', '0 undefined', '1 undefined'], 0, 'Non-enumerable properties are hidden from Object.keys but still readable.', 'const o = {};\nObject.defineProperty(o, "hidden", { value: 1, enumerable: false });\nconsole.log(Object.keys(o).length, o.hidden);'),
      Q('What does this print?', ['{"color":"red"}', '{"key":"red"}', '{"[key]":"red"}', 'SyntaxError'], 0, 'Computed keys use the value of the expression.', 'const key = "color";\nconsole.log({ [key]: "red" });'),
      Q('What does this print?', ['true false', 'true true', 'false false', 'false true'], 0, '`in` checks the prototype chain; Object.hasOwn does not.', 'const o = Object.create({ inherited: 1 });\nconsole.log("inherited" in o, Object.hasOwn(o, "inherited"));'),
    ],
  },
  {
    id: 'js-copying', minutes: 7, title: 'Spread, rest & copying: shallow vs deep',
    body: `<h4>Spread and rest share one syntax: <code>...</code></h4>
<ul><li><b>Spread</b> expands: <code>[...a, ...b]</code>, <code>{ ...obj, extra: 1 }</code>, <code>Math.max(...nums)</code>. Later properties override earlier ones.</li>
<li><b>Rest</b> collects: <code>function sum(...nums)</code> (a real array, unlike the old <code>arguments</code>), <code>const [first, ...others] = arr</code>, <code>const { password, ...publicUser } = user</code> (a handy way to drop a key).</li></ul>
<h4>Shallow copies</h4>
<p>Spread, <code>Object.assign</code>, <code>slice</code>, <code>Array.from</code> and <code>concat</code> copy only the <b>top level</b>. Nested objects and arrays are still <b>shared by reference</b>, so changing <code>copy.address.city</code> also changes the original.</p>
<h4>Deep copies</h4>
<ul><li><code>structuredClone(value)</code> is the built-in deep copy. It handles nested objects, arrays, Dates, Maps, Sets and circular references, but not functions, DOM nodes or class prototypes.</li>
<li><code>JSON.parse(JSON.stringify(x))</code> is the old trick. It loses <code>undefined</code>, functions, <code>Infinity</code>/<code>NaN</code> (they become <code>null</code>), Dates (they become strings), Maps and Sets.</li></ul>
<h4>Immutable updates</h4>
<p>In React and Redux style code, state is updated by copying the changed path: <code>{ ...state, user: { ...state.user, name } }</code>, together with <code>map</code>/<code>filter</code>/<code>toSorted</code> for arrays. Comparing by reference (<code>prev !== next</code>) then tells you something changed.</p>`,
    code: `const original = { name: "Ada", address: { city: "London" }, tags: ["math"] };
const shallow = { ...original };
shallow.address.city = "Paris";            // shared nested object!
console.log(original.address.city);

const deep = structuredClone(original);
deep.tags.push("poetry");
console.log(original.tags, deep.tags);

const { name, ...rest } = original;
console.log(name, Object.keys(rest));
const sum = (...nums) => nums.reduce((a, b) => a + b, 0);
console.log(sum(...[1, 2, 3], 4));`,
    exercise: EX('Create <code>next</code> from <code>state</code> where the user’s name is <code>"Grace"</code> and the tags array also contains <code>"editor"</code>, <b>without changing</b> <code>state</code>. Use spread, not <code>structuredClone</code>.',
      `const state = { user: { name: "Ada", tags: ["admin"] }, theme: "dark" };
const next = state; // fix: build a new object instead
console.log(state.user.name, state.user.tags.length, next.user.name, next.user.tags);
`,
      `const state = { user: { name: "Ada", tags: ["admin"] }, theme: "dark" };
const next = { ...state, user: { ...state.user, name: "Grace", tags: [...state.user.tags, "editor"] } };
console.log(state.user.name, state.user.tags.length, next.user.name, next.user.tags);`, 'Ada 1 Grace ["admin","editor"]'),
    quiz: [
      Q('What does this print?', ['2', '1', 'undefined', 'TypeError'], 0, 'Spread is shallow: b.x is the same object as a.x.', 'const a = { x: { y: 1 } };\nconst b = { ...a };\nb.x.y = 2;\nconsole.log(a.x.y);'),
      Q('What does this print?', ['1', '2', 'undefined', 'TypeError'], 0, 'structuredClone makes a deep copy.', 'const a = { x: { y: 1 } };\nconst b = structuredClone(a);\nb.x.y = 2;\nconsole.log(a.x.y);'),
      Q('What does this print?', ['{"a":1,"b":3}', '{"a":1,"b":2}', '{"b":3}', '{"a":1,"b":2,"b":3}'], 0, 'Later spreads override earlier keys.', 'console.log({ ...{ a: 1, b: 2 }, ...{ b: 3 } });'),
      Q('What does this print?', ['1 [2,3]', '1 2', '[1] [2,3]', '1 [3]'], 0, 'The rest element collects the remaining items into an array.', 'const [first, ...rest] = [1, 2, 3];\nconsole.log(first, rest);'),
      Q('What does this print?', ['{"n":1}', '{"d":null,"n":1}', '{"d":undefined,"n":1}', '{}'], 0, 'JSON drops properties whose value is undefined.', 'console.log(JSON.parse(JSON.stringify({ d: undefined, n: 1 })));'),
    ],
  },
  {
    id: 'js-json', minutes: 7, title: 'JSON: parse, stringify & data exchange',
    body: `<p><b>JSON</b> (JavaScript Object Notation) is the text format APIs use to exchange data. It looks like JavaScript but is stricter.</p>
<h4>JSON rules</h4>
<ul><li>Keys and strings use <b>double quotes</b>. No trailing commas, no comments.</li>
<li>Allowed values: objects, arrays, strings, numbers, <code>true</code>, <code>false</code> and <code>null</code>. There is no <code>undefined</code>, function, Date, Map, <code>NaN</code> or <code>Infinity</code>.</li></ul>
<h4>JSON.stringify(value, replacer, space)</h4>
<ul><li>Properties that are <code>undefined</code>, functions or symbols are <b>skipped</b>; inside arrays they become <code>null</code>. <code>NaN</code>/<code>Infinity</code> become <code>null</code>, and Dates become ISO strings (through their <code>toJSON</code> method).</li>
<li>The <code>replacer</code> can be an array of keys to keep, or a function <code>(key, value) =&gt; newValue</code>. <code>space</code> (for example <code>2</code>) pretty-prints.</li>
<li>Give a class a <code>toJSON()</code> method to control how it is serialised. Circular references throw a <code>TypeError</code>, and BigInt throws too.</li></ul>
<h4>JSON.parse(text, reviver)</h4>
<ul><li>Invalid JSON throws a <code>SyntaxError</code>, so always wrap untrusted input in <code>try/catch</code>.</li>
<li>A <code>reviver</code> <code>(key, value) =&gt; …</code> can turn date strings back into <code>Date</code> objects.</li>
<li>Numbers beyond 2<sup>53</sup> lose precision. APIs often send big IDs as strings for that reason.</li></ul>
<p>With <code>fetch</code>, use <code>await response.json()</code> to parse, and <code>body: JSON.stringify(data)</code> plus the header <code>"Content-Type": "application/json"</code> to send.</p>`,
    code: `const order = { id: 7, items: ["pen"], placed: new Date(Date.UTC(2026, 11, 14)), secret: undefined };
const text = JSON.stringify(order);
console.log(text);
const back = JSON.parse(text, (key, value) => key === "placed" ? new Date(value) : value);
console.log(back.placed instanceof Date, back.placed.getUTCFullYear());
console.log(JSON.stringify({ a: 1, b: [1, 2] }, null, 2));`,
    exercise: EX('Parse <code>raw</code> and print the name and the number of skills on one line. Then print <code>JSON.stringify</code> of the parsed object keeping only the <code>name</code> and <code>skills</code> keys (replacer array). Finally write <code>safeParse(text)</code>, which returns <code>null</code> for invalid JSON, and print <code>safeParse("{bad}")</code>.',
      `const raw = '{"name":"Ada","born":"1815-12-10","skills":["math","poetry"]}';
function safeParse(text) {
  // your code here
}
// your code here
`,
      `const raw = '{"name":"Ada","born":"1815-12-10","skills":["math","poetry"]}';
function safeParse(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
const person = JSON.parse(raw);
console.log(person.name, person.skills.length);
console.log(JSON.stringify(person, ["name", "skills"]));
console.log(safeParse("{bad}"));`, 'Ada 2\n{"name":"Ada","skills":["math","poetry"]}\nnull'),
    quiz: [
      Q('What does this print?', ['[null,null]', '[]', '[undefined,null]', 'TypeError'], 0, 'Inside arrays, undefined and functions become null.', 'console.log(JSON.stringify([undefined, () => 1]));'),
      Q('What does this print?', ['SyntaxError', '{"a":1}', 'TypeError', 'undefined'], 0, 'JSON requires double quotes.', 'try {\n  JSON.parse("{\'a\': 1}");\n} catch (e) {\n  console.log(e.name);\n}'),
      Q('What does this print?', ['string', 'object', 'number', 'undefined'], 0, 'Dates are serialised as ISO strings and are not revived automatically.', 'const copy = JSON.parse(JSON.stringify({ d: new Date(0) }));\nconsole.log(typeof copy.d);'),
      Q('Which of these is valid JSON?', ["{'a': 1}", '{"a": 1,}', '{"a": 1}', '{a: 1}'], 2, 'Double-quoted keys and no trailing comma.'),
      Q('What happens when you JSON.stringify an object with a circular reference?', ['It prints [Circular]', 'It throws a TypeError', 'It returns null', 'It loops forever'], 1, 'Use a replacer or a library to handle cycles.'),
    ],
  },
]);
