// JavaScript documentation, part 2: strings, numbers, arrays, dates, math and control flow.
addDocs('javascript', 'JS Strings & Numbers', [
  {
    id: 'strings', title: 'JS Strings',
    body: [
      `<p>A string is text in single quotes, double quotes or backticks. Strings are <b>immutable</b>: string methods always return a new string.</p>`,
      TRY(`
const single = 'Hello';
const double = "World";
const template = \`\${single}, \${double}!\`;
console.log(template, template.length);
console.log("It's fine", 'He said "hi"', "Line1\\nLine2");
console.log(template[0], template.at(-1));`),
      `<h2>Escape characters</h2>
<table><tr><th>Code</th><th>Result</th></tr>
<tr><td><code>\\'</code> <code>\\"</code></td><td>Quote characters</td></tr>
<tr><td><code>\\\\</code></td><td>Backslash</td></tr>
<tr><td><code>\\n</code> <code>\\t</code></td><td>New line, tab</td></tr>
<tr><td><code>\\u00e9</code></td><td>A Unicode character (é)</td></tr></table>
<h2>Comparing strings</h2>
<p><code>===</code> compares exactly. <code>a.localeCompare(b)</code> compares for sorting in a language-aware way. To compare case-insensitively, lower-case both sides first.</p>
<div class="note">Don't create strings with <code>new String("x")</code>. That makes an object, so <code>new String("x") === "x"</code> is false.</div>`,
    ],
  },
  {
    id: 'string-methods', title: 'JS String Methods',
    body: [
      `<table><tr><th>Method</th><th>Does</th></tr>
<tr><td><code>length</code></td><td>Number of UTF-16 code units</td></tr>
<tr><td><code>at(i)</code>, <code>charAt(i)</code>, <code>[i]</code></td><td>The character at position <code>i</code> (<code>at</code> supports negative indexes)</td></tr>
<tr><td><code>slice(start, end)</code></td><td>Extracts a part (negative indexes count from the end)</td></tr>
<tr><td><code>substring(start, end)</code></td><td>Like slice, but negative values become 0</td></tr>
<tr><td><code>toUpperCase()</code>, <code>toLowerCase()</code></td><td>Changes case</td></tr>
<tr><td><code>concat()</code>, <code>+</code></td><td>Joins strings</td></tr>
<tr><td><code>trim()</code>, <code>trimStart()</code>, <code>trimEnd()</code></td><td>Removes whitespace</td></tr>
<tr><td><code>padStart(n, c)</code>, <code>padEnd(n, c)</code></td><td>Pads to length <code>n</code></td></tr>
<tr><td><code>repeat(n)</code></td><td>Repeats the string</td></tr>
<tr><td><code>replace(a, b)</code>, <code>replaceAll(a, b)</code></td><td>Replaces the first / every match</td></tr>
<tr><td><code>split(sep)</code></td><td>Splits into an array</td></tr></table>`,
      TRY(`
const text = "  JavaScript is fun  ";
const t = text.trim();
console.log(t.slice(0, 10), "|", t.slice(-3), "|", t.substring(4, 10));
console.log(t.toUpperCase(), t.toLowerCase());
console.log("5".padStart(3, "0"), "ab".repeat(3));
console.log("a-b-c".replace("-", "+"), "a-b-c".replaceAll("-", "+"));
console.log("red,green,blue".split(","), "hello".split(""));
console.log([..."héllo"].reverse().join(""));`),
    ],
  },
  {
    id: 'string-search', title: 'JS String Search',
    body: [
      `<table><tr><th>Method</th><th>Returns</th></tr>
<tr><td><code>indexOf(s)</code>, <code>lastIndexOf(s)</code></td><td>The first / last position, or -1</td></tr>
<tr><td><code>search(regex)</code></td><td>The position of the first regex match, or -1</td></tr>
<tr><td><code>match(regex)</code></td><td>The match details, or every match with the <code>g</code> flag</td></tr>
<tr><td><code>matchAll(regex)</code></td><td>An iterator of all matches with their groups</td></tr>
<tr><td><code>includes(s)</code></td><td><code>true</code>/<code>false</code></td></tr>
<tr><td><code>startsWith(s)</code>, <code>endsWith(s)</code></td><td><code>true</code>/<code>false</code></td></tr></table>`,
      TRY(`
const s = "Please locate where 'locate' occurs!";
console.log(s.indexOf("locate"), s.lastIndexOf("locate"), s.indexOf("missing"));
console.log(s.includes("where"), s.startsWith("Please"), s.endsWith("!"));
console.log(s.search(/where/));
console.log("rain in Spain".match(/ain/g));
for (const m of "a1 b22 c333".matchAll(/([a-z])(\\d+)/g)) console.log(m[1], m[2]);`),
    ],
  },
  {
    id: 'string-templates', title: 'JS String Templates',
    body: [
      `<p><b>Template literals</b> use backticks (<code>\`</code>). They support <b>interpolation</b> with <code>\${expression}</code>, real line breaks, and both kinds of quotes without escaping.</p>`,
      TRY(`
const name = "Ada";
const price = 10, vat = 0.25;
console.log(\`Hello \${name}! Total: \${(price * (1 + vat)).toFixed(2)}\`);
console.log(\`Multi-line
text keeps its line breaks\`);

const items = ["Desk", "Lamp"];
const html = \`<ul>\${items.map(i => \`<li>\${i}</li>\`).join("")}</ul>\`;
console.log(html);`),
      `<h2>Tagged templates</h2>
<p>A function placed before the template receives the string parts and the values separately. Libraries use this for safe HTML, SQL and styled-components.</p>`,
      TRY(`
function highlight(strings, ...values) {
  return strings.reduce((out, str, i) => out + str + (i < values.length ? "[" + values[i] + "]" : ""), "");
}
const user = "Ada", count = 3;
console.log(highlight\`\${user} has \${count} new messages\`);`),
    ],
  },
  {
    id: 'numbers', title: 'JS Numbers',
    body: [
      `<p>JavaScript has a single number type: 64-bit floating point (IEEE 754). Integers are exact up to 2<sup>53</sup> − 1 (<code>Number.MAX_SAFE_INTEGER</code>).</p>`,
      TRY(`
console.log(3.14, 34, 123e5, 123e-5, 1_000_000);
console.log(0.1 + 0.2, (0.1 * 10 + 0.2 * 10) / 10);   // floating point, and a workaround
console.log(10 + 20 + "30", "10" + 20 + 30);          // left to right: number then string
console.log("100" / "10", "100" * "2", "100" - "1");  // numeric strings are converted
console.log(100 / "Apple", typeof NaN, NaN + 5);
console.log(2 / 0, -2 / 0, typeof Infinity);
console.log(0xff, 0b1010, 0o17, (255).toString(16));`),
      `<div class="note">For money, calculate in whole cents (integers) or use <code>Intl.NumberFormat</code> for display. Never compare floats with <code>===</code>; use <code>Math.abs(a - b) &lt; Number.EPSILON</code>.</div>`,
    ],
  },
  {
    id: 'bigint', title: 'JS BigInt',
    body: [
      `<p><code>BigInt</code> stores integers of any size. Create one by adding <code>n</code> to an integer, or with <code>BigInt()</code>.</p>`,
      TRY(`
const big = 9007199254740993n;
console.log(big, typeof big);
console.log(2n ** 100n);
console.log(BigInt("123456789012345678901234567890") * 2n);
console.log(7n / 2n);                         // integer division: truncates
console.log(9007199254740993 === 9007199254740992);   // plain numbers lose precision
try { console.log(1n + 1); } catch (e) { console.log(e.name, "- cannot mix BigInt and Number"); }
console.log(Number(10n) + 1, 10n > 5);`),
      `<p>Use BigInt for large IDs, cryptography and exact big-integer maths. It can't be used with <code>Math</code> functions, and <code>JSON.stringify</code> throws on it.</p>`,
    ],
  },
  {
    id: 'number-methods', title: 'JS Number Methods',
    body: [
      `<table><tr><th>Method</th><th>Does</th></tr>
<tr><td><code>toString(radix)</code></td><td>Converts to a string in base 2–36</td></tr>
<tr><td><code>toFixed(d)</code></td><td>A string with <code>d</code> decimals (rounded)</td></tr>
<tr><td><code>toPrecision(p)</code></td><td>A string with <code>p</code> significant digits</td></tr>
<tr><td><code>toExponential(d)</code></td><td>Exponential notation</td></tr>
<tr><td><code>toLocaleString(locale)</code></td><td>Locale formatting (1,234.5 or 1.234,5)</td></tr>
<tr><td><code>Number(x)</code></td><td>Converts any value to a number</td></tr>
<tr><td><code>parseInt(s, radix)</code>, <code>parseFloat(s)</code></td><td>Parses the start of a string</td></tr>
<tr><td><code>Number.isInteger</code>, <code>isSafeInteger</code>, <code>isFinite</code>, <code>isNaN</code></td><td>Checks without converting</td></tr></table>`,
      TRY(`
const n = 1234.5678;
console.log(n.toFixed(2), n.toPrecision(3), n.toExponential(1), (255).toString(2));
console.log(n.toLocaleString("en-US"), n.toLocaleString("de-DE"));
console.log(Number("42"), Number("4 2"), Number(""), Number(true), Number(new Date(0)));
console.log(parseInt("42px"), parseInt("ff", 16), parseFloat("3.5kg"));
console.log(Number.isInteger(5.0), Number.isInteger(5.1), Number.isNaN("abc"), isNaN("abc"));`),
    ],
  },
  {
    id: 'number-properties', title: 'JS Number Properties',
    body: [
      `<table><tr><th>Property</th><th>Value</th></tr>
<tr><td><code>Number.EPSILON</code></td><td>The smallest difference between 1 and the next number (≈ 2.2e-16)</td></tr>
<tr><td><code>Number.MAX_SAFE_INTEGER</code></td><td>9007199254740991 (2<sup>53</sup> − 1)</td></tr>
<tr><td><code>Number.MIN_SAFE_INTEGER</code></td><td>-9007199254740991</td></tr>
<tr><td><code>Number.MAX_VALUE</code></td><td>The largest number (≈ 1.8e308)</td></tr>
<tr><td><code>Number.MIN_VALUE</code></td><td>The smallest positive number (≈ 5e-324)</td></tr>
<tr><td><code>Number.POSITIVE_INFINITY</code> / <code>NEGATIVE_INFINITY</code></td><td><code>Infinity</code> / <code>-Infinity</code></td></tr>
<tr><td><code>Number.NaN</code></td><td>"Not a Number"</td></tr></table>`,
      TRY(`
console.log(Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER + 2);
console.log(Number.MAX_VALUE * 2, Number.EPSILON);
const almostEqual = (a, b) => Math.abs(a - b) < Number.EPSILON;
console.log(0.1 + 0.2 === 0.3, almostEqual(0.1 + 0.2, 0.3));`),
    ],
  },
]);

addDocs('javascript', 'JS Arrays', [
  {
    id: 'arrays', title: 'JS Arrays',
    body: [
      `<p>An array stores an ordered list of values in one variable. Indexes start at <b>0</b>.</p>`,
      TRY(`
const cars = ["Saab", "Volvo", "BMW"];
console.log(cars[0], cars.length, cars.at(-1));
cars[0] = "Opel";               // change
cars.push("Audi");              // add to the end
console.log(cars, cars.includes("BMW"));
for (const car of cars) console.log(car);
console.log(typeof cars, Array.isArray(cars));

const mixed = [1, "two", { three: 3 }, [4], () => 5];   // any type
console.log(mixed.length);`),
      `<h2>Arrays are objects</h2>
<p><code>typeof [] === "object"</code>, so use <code>Array.isArray()</code> to detect arrays. Use arrays for ordered lists (numeric indexes) and objects or Maps for named keys. JavaScript has no associative arrays: <code>arr["name"] = 1</code> adds a property, not an element.</p>
<h2>Creating arrays</h2>
<p>Prefer literals <code>[]</code>. <code>new Array(3)</code> creates 3 <i>empty slots</i>, and <code>new Array(3, 4)</code> creates <code>[3, 4]</code>, which is confusing. Use <code>Array.from({ length: 3 }, (_, i) =&gt; i)</code> or <code>Array(3).fill(0)</code>.</p>`,
    ],
  },
  {
    id: 'array-methods', title: 'JS Array Methods',
    body: [
      `<table><tr><th>Method</th><th>Does</th><th>Mutates?</th></tr>
<tr><td><code>push(x)</code> / <code>pop()</code></td><td>Adds / removes at the end</td><td>Yes</td></tr>
<tr><td><code>unshift(x)</code> / <code>shift()</code></td><td>Adds / removes at the start</td><td>Yes</td></tr>
<tr><td><code>splice(i, n, …items)</code></td><td>Removes and/or inserts at position <code>i</code></td><td>Yes</td></tr>
<tr><td><code>toSpliced(i, n, …items)</code></td><td>The same, as a copy (ES2023)</td><td>No</td></tr>
<tr><td><code>slice(start, end)</code></td><td>Copies a part</td><td>No</td></tr>
<tr><td><code>concat(…arrays)</code></td><td>Joins arrays</td><td>No</td></tr>
<tr><td><code>join(sep)</code></td><td>Joins into a string</td><td>No</td></tr>
<tr><td><code>flat(depth)</code> / <code>flatMap(fn)</code></td><td>Flattens nested arrays</td><td>No</td></tr>
<tr><td><code>with(i, value)</code></td><td>A copy with one element replaced (ES2023)</td><td>No</td></tr>
<tr><td><code>fill(v, start, end)</code></td><td>Fills with a value</td><td>Yes</td></tr>
<tr><td><code>copyWithin(target, start)</code></td><td>Copies part of the array onto itself</td><td>Yes</td></tr>
<tr><td><code>toString()</code></td><td>A comma-separated string</td><td>No</td></tr></table>`,
      TRY(`
const fruits = ["Banana", "Orange", "Apple"];
fruits.push("Mango");
const last = fruits.pop();
fruits.unshift("Lemon");
const first = fruits.shift();
console.log(fruits, last, first);

const removed = fruits.splice(1, 1, "Kiwi", "Plum");   // at index 1: remove 1, insert 2
console.log(removed, fruits);
console.log(fruits.slice(1, 3), fruits.join(" - "));
console.log([1, [2, [3, [4]]]].flat(Infinity), [[1, 2], [3]].concat([4]));
console.log([1, 2, 3].with(1, 20), [1, 2, 3].toSpliced(0, 1));`),
    ],
  },
  {
    id: 'array-search', title: 'JS Array Search',
    body: [
      `<table><tr><th>Method</th><th>Returns</th></tr>
<tr><td><code>indexOf(x)</code> / <code>lastIndexOf(x)</code></td><td>The position of <code>x</code> (using ===), or -1</td></tr>
<tr><td><code>includes(x)</code></td><td><code>true</code>/<code>false</code> (also finds <code>NaN</code>)</td></tr>
<tr><td><code>find(fn)</code> / <code>findLast(fn)</code></td><td>The first / last element that passes the test, or <code>undefined</code></td></tr>
<tr><td><code>findIndex(fn)</code> / <code>findLastIndex(fn)</code></td><td>Its position, or -1</td></tr>
<tr><td><code>some(fn)</code> / <code>every(fn)</code></td><td>Whether any / all elements pass</td></tr></table>`,
      TRY(`
const nums = [4, 9, 16, 25, 29, 9];
console.log(nums.indexOf(9), nums.lastIndexOf(9), nums.indexOf(100));
console.log(nums.includes(16), [NaN].includes(NaN), [NaN].indexOf(NaN));
console.log(nums.find(n => n > 18), nums.findIndex(n => n > 18));
console.log(nums.findLast(n => n < 20), nums.findLastIndex(n => n < 20));
console.log(nums.some(n => n > 28), nums.every(n => n > 3));

const users = [{ id: 1, name: "Ada" }, { id: 2, name: "Linus" }];
console.log(users.find(u => u.id === 2)?.name);`),
    ],
  },
  {
    id: 'array-sort', title: 'JS Array Sort',
    body: [
      `<p><code>sort()</code> sorts <b>in place</b> and, by default, compares elements as <b>strings</b>. <code>toSorted()</code> (ES2023) returns a sorted copy instead.</p>`,
      TRY(`
const fruits = ["Banana", "orange", "Apple", "Mango"];
console.log(fruits.toSorted(), fruits.toSorted((a, b) => a.localeCompare(b)));

const points = [40, 100, 1, 5, 25, 10];
console.log(points.toSorted());                  // wrong: string order
console.log(points.toSorted((a, b) => a - b));   // ascending numbers
console.log(points.toSorted((a, b) => b - a));   // descending
console.log(points.toReversed(), Math.max(...points), Math.min(...points));

const people = [{ name: "Ada", age: 36 }, { name: "Linus", age: 28 }, { name: "Grace", age: 36 }];
// By age, then name (sort is stable)
console.log(people.toSorted((a, b) => a.age - b.age || a.name.localeCompare(b.name)).map(p => p.name));`),
      `<h2>Shuffling correctly (Fisher–Yates)</h2>
<p><code>sort(() =&gt; Math.random() - 0.5)</code> is biased. Use the Fisher–Yates algorithm:</p>`,
      TRY(`
function shuffle(array) {
  const a = [...array];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
console.log(shuffle([1, 2, 3, 4, 5]));`),
    ],
  },
  {
    id: 'array-iteration', title: 'JS Array Iteration',
    body: [
      `<table><tr><th>Method</th><th>Returns</th></tr>
<tr><td><code>forEach(fn)</code></td><td><code>undefined</code>: just runs <code>fn</code> for each element</td></tr>
<tr><td><code>map(fn)</code></td><td>A new array of transformed elements</td></tr>
<tr><td><code>filter(fn)</code></td><td>A new array of the elements that pass</td></tr>
<tr><td><code>reduce(fn, init)</code> / <code>reduceRight</code></td><td>A single accumulated value</td></tr>
<tr><td><code>flatMap(fn)</code></td><td>Maps, then flattens one level</td></tr>
<tr><td><code>keys()</code> / <code>values()</code> / <code>entries()</code></td><td>Iterators</td></tr>
<tr><td><code>Array.from(iterable, fn)</code></td><td>An array built from anything iterable or array-like</td></tr></table>
<p>Callbacks receive <code>(element, index, array)</code>.</p>`,
      TRY(`
const nums = [1, 2, 3, 4, 5];
nums.forEach((n, i) => console.log(i, n));
console.log(nums.map(n => n * 2));
console.log(nums.filter(n => n % 2 === 0));
console.log(nums.reduce((sum, n) => sum + n, 0));
console.log(["a b", "c"].flatMap(s => s.split(" ")));
for (const [i, v] of ["x", "y"].entries()) console.log(i, v);
console.log(Array.from("abc", c => c.toUpperCase()));

// Chaining
const orders = [{ total: 50, paid: true }, { total: 20, paid: false }, { total: 70, paid: true }];
console.log(orders.filter(o => o.paid).map(o => o.total).reduce((a, b) => a + b, 0));`),
    ],
  },
  {
    id: 'array-const', title: 'JS Array Const',
    body: [
      `<p>Declaring an array with <code>const</code> means the <b>variable</b> can't be reassigned. The array's <b>contents</b> can still change.</p>`,
      TRY(`
const cars = ["Saab", "Volvo"];
cars[0] = "Toyota";
cars.push("Audi");
console.log(cars);
try { cars = ["BMW"]; } catch (e) { console.log(e.name); }

const frozen = Object.freeze([1, 2, 3]);
try { frozen.push(4); } catch (e) { console.log(e.name, "- frozen arrays cannot change"); }
console.log(frozen);`),
    ],
  },
]);

addDocs('javascript', 'JS Dates & Math', [
  {
    id: 'dates', title: 'JS Dates',
    body: [
      `<p>A <code>Date</code> represents one moment in time, stored as milliseconds since 1 January 1970 00:00 UTC.</p>
<table><tr><th>Constructor</th><th>Creates</th></tr>
<tr><td><code>new Date()</code></td><td>Now</td></tr>
<tr><td><code>new Date("2026-12-14T10:00:00Z")</code></td><td>From an ISO string</td></tr>
<tr><td><code>new Date(2026, 11, 14, 10, 30)</code></td><td>From local parts. <b>Months are 0-based</b> (11 = December).</td></tr>
<tr><td><code>new Date(milliseconds)</code></td><td>From a timestamp</td></tr>
<tr><td><code>Date.now()</code></td><td>The current timestamp as a number</td></tr></table>`,
      TRY(`
const d = new Date("2026-12-14T10:30:00Z");
console.log(d.toISOString());
console.log(d.getTime(), Date.UTC(2026, 11, 14, 10, 30));
console.log(new Date(0).toISOString());
const later = new Date(d.getTime() + 24 * 60 * 60 * 1000);   // plus one day
console.log(later.toISOString().slice(0, 10));
console.log(typeof Date.now());`),
    ],
  },
  {
    id: 'date-formats', title: 'JS Date Formats',
    body: [
      `<p><b>ISO 8601</b> (<code>YYYY-MM-DDTHH:mm:ss.sssZ</code>) is the only input format that works the same in every engine. A date-only ISO string is parsed as UTC; a date-time string without <code>Z</code> is parsed as local time.</p>
<table><tr><th>Output method</th><th>Example</th></tr>
<tr><td><code>toISOString()</code></td><td>2026-12-14T10:30:00.000Z</td></tr>
<tr><td><code>toDateString()</code></td><td>Mon Dec 14 2026</td></tr>
<tr><td><code>toLocaleDateString("en-GB")</code></td><td>14/12/2026</td></tr>
<tr><td><code>toLocaleString("en-US")</code></td><td>12/14/2026, 10:30:00 AM</td></tr>
<tr><td><code>Intl.DateTimeFormat</code></td><td>Full control of the format</td></tr></table>`,
      TRY(`
const d = new Date(Date.UTC(2026, 11, 14, 10, 30));
const opts = { timeZone: "UTC" };
console.log(d.toLocaleDateString("en-GB", opts), d.toLocaleDateString("en-US", opts), d.toLocaleDateString("de-DE", opts));
console.log(new Intl.DateTimeFormat("en-US", { dateStyle: "full", timeStyle: "short", timeZone: "UTC" }).format(d));
console.log(new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "long", timeZone: "UTC" }).format(d));
console.log(new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(-1, "day"));
console.log(Date.parse("2026-12-14"));`),
    ],
  },
  {
    id: 'date-methods', title: 'JS Date Get & Set Methods',
    body: [
      `<table><tr><th>Get method</th><th>Returns</th></tr>
<tr><td><code>getFullYear()</code></td><td>Year (2026)</td></tr>
<tr><td><code>getMonth()</code></td><td>Month 0–11</td></tr>
<tr><td><code>getDate()</code></td><td>Day of the month 1–31</td></tr>
<tr><td><code>getDay()</code></td><td>Weekday 0–6 (0 = Sunday)</td></tr>
<tr><td><code>getHours()</code>, <code>getMinutes()</code>, <code>getSeconds()</code>, <code>getMilliseconds()</code></td><td>Time parts</td></tr>
<tr><td><code>getTime()</code></td><td>Milliseconds since 1970</td></tr>
<tr><td><code>getTimezoneOffset()</code></td><td>Minutes between UTC and local time</td></tr></table>
<p>Each has a <code>getUTC…</code> version and a matching <code>set…</code>/<code>setUTC…</code> setter. Setters <b>change</b> the date and roll over overflowing values.</p>`,
      TRY(`
const d = new Date(Date.UTC(2026, 0, 31));
const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
console.log(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), days[d.getUTCDay()]);

d.setUTCDate(d.getUTCDate() + 1);      // add one day → 1 February
console.log(d.toISOString().slice(0, 10));
d.setUTCMonth(d.getUTCMonth() + 1);    // 1 March
console.log(d.toISOString().slice(0, 10));

const a = new Date("2026-01-01"), b = new Date("2026-12-25");
console.log("Days until Christmas:", (b - a) / 86_400_000);`),
    ],
  },
  {
    id: 'math', title: 'JS Math',
    body: [
      `<p>The <code>Math</code> object holds mathematical constants and functions. It isn't a constructor; just call <code>Math.round(x)</code>.</p>
<table><tr><th>Method</th><th>Returns</th></tr>
<tr><td><code>round(x)</code></td><td>The nearest integer (halves round up)</td></tr>
<tr><td><code>floor(x)</code> / <code>ceil(x)</code></td><td>Rounded down / up</td></tr>
<tr><td><code>trunc(x)</code></td><td>The integer part</td></tr>
<tr><td><code>sign(x)</code>, <code>abs(x)</code></td><td>-1/0/1, absolute value</td></tr>
<tr><td><code>pow(x, y)</code>, <code>sqrt(x)</code>, <code>cbrt(x)</code>, <code>hypot(…)</code></td><td>Powers and roots</td></tr>
<tr><td><code>min(…)</code>, <code>max(…)</code></td><td>Smallest / largest argument</td></tr>
<tr><td><code>random()</code></td><td>A random number from 0 (inclusive) to 1 (exclusive)</td></tr>
<tr><td><code>log(x)</code>, <code>log2</code>, <code>log10</code>, <code>exp(x)</code></td><td>Logarithms and exponentials</td></tr>
<tr><td><code>sin</code>, <code>cos</code>, <code>tan</code>, <code>atan2</code></td><td>Trigonometry (in radians)</td></tr></table>
<p>Constants: <code>Math.PI</code>, <code>Math.E</code>, <code>Math.SQRT2</code>, <code>Math.LN2</code>.</p>`,
      TRY(`
console.log(Math.round(4.5), Math.round(-4.5), Math.floor(4.7), Math.ceil(4.1), Math.trunc(-4.7));
console.log(Math.max(1, 9, 3), Math.min(...[4, 2, 8]), Math.abs(-7), Math.sign(-3));
console.log(Math.pow(2, 10), Math.sqrt(64), Math.cbrt(27), Math.hypot(3, 4));
console.log(Math.PI.toFixed(4), (Math.sin(Math.PI / 2)).toFixed(1));
const roundTo = (n, d) => Math.round(n * 10 ** d) / 10 ** d;
console.log(roundTo(3.14159, 2));`),
    ],
  },
  {
    id: 'random', title: 'JS Random',
    body: [
      `<p><code>Math.random()</code> returns a number from 0 up to, but not including, 1. Scale it to get integers in a range.</p>`,
      TRY(`
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
console.log(randomInt(1, 6), randomInt(1, 6), randomInt(1, 6));   // dice rolls

const pick = arr => arr[Math.floor(Math.random() * arr.length)];
console.log(pick(["rock", "paper", "scissors"]));

// Cryptographically secure values (for tokens, IDs, passwords)
const bytes = crypto.getRandomValues(new Uint32Array(1));
console.log(bytes[0] >= 0, crypto.randomUUID().length);`),
      `<div class="note warn"><code>Math.random</code> is <b>not secure</b>. Use <code>crypto.getRandomValues()</code> or <code>crypto.randomUUID()</code> for anything security-related.</div>`,
    ],
  },
]);

addDocs('javascript', 'JS Logic & Loops', [
  {
    id: 'booleans', title: 'JS Booleans',
    body: [
      `<p>A boolean is <code>true</code> or <code>false</code>. Comparisons and conditions produce booleans.</p>
<p>Every value is either <b>truthy</b> or <b>falsy</b> when used as a condition. The falsy values are <code>false</code>, <code>0</code>, <code>-0</code>, <code>0n</code>, <code>""</code>, <code>null</code>, <code>undefined</code> and <code>NaN</code>. Everything else is truthy, including <code>"0"</code>, <code>"false"</code>, <code>[]</code> and <code>{}</code>.</p>`,
      TRY(`
console.log(10 > 9, Boolean(10 > 9));
console.log(Boolean(0), Boolean(""), Boolean(null), Boolean(NaN));
console.log(Boolean("0"), Boolean("false"), Boolean([]), Boolean({}));
console.log(!!"text", !0);
const items = [];
if (items.length) console.log("has items"); else console.log("empty list");`),
    ],
  },
  {
    id: 'comparisons', title: 'JS Comparisons',
    body: [
      `<table><tr><th>Operator</th><th>Meaning</th></tr>
<tr><td><code>===</code> / <code>!==</code></td><td>Equal / not equal in value <b>and</b> type (always prefer these)</td></tr>
<tr><td><code>==</code> / <code>!=</code></td><td>Equal / not equal after type conversion</td></tr>
<tr><td><code>&gt; &lt; &gt;= &lt;=</code></td><td>Greater / less than</td></tr>
<tr><td><code>&amp;&amp;</code>, <code>||</code>, <code>!</code></td><td>Logical and, or, not (short-circuiting)</td></tr>
<tr><td><code>??</code></td><td>Nullish coalescing: the right side only if the left is <code>null</code>/<code>undefined</code></td></tr>
<tr><td><code>?.</code></td><td>Optional chaining</td></tr>
<tr><td><code>c ? a : b</code></td><td>Conditional (ternary)</td></tr></table>`,
      TRY(`
console.log(5 == "5", 5 === "5", null == undefined, null === undefined);
console.log("2" > "12", 2 > "12", "apple" < "banana");   // strings compare character by character
console.log(0 || "default", 0 ?? "default", "" || "empty", null ?? "none");
const user = { profile: null };
console.log(user.profile?.email ?? "no email");
const age = 20;
console.log(age >= 18 ? "adult" : "minor");
console.log(NaN === NaN, Object.is(NaN, NaN));`),
    ],
  },
  {
    id: 'if-else', title: 'JS If Else',
    body: [
      `<p>Use <code>if</code> to run code when a condition is true, <code>else</code> when it is false, and <code>else if</code> to test more conditions.</p>`,
      TRY(`
function greeting(hour) {
  if (hour < 12) {
    return "Good morning";
  } else if (hour < 18) {
    return "Good afternoon";
  } else {
    return "Good evening";
  }
}
console.log(greeting(9), greeting(14), greeting(21));

// Guard clauses keep code flat
function price(user, amount) {
  if (!user) return "login required";
  if (amount <= 0) return "invalid amount";
  return user.vip ? amount * 0.9 : amount;
}
console.log(price(null, 10), price({ vip: true }, 100));`),
    ],
  },
  {
    id: 'switch', title: 'JS Switch',
    body: [
      `<p><code>switch</code> compares one value against several cases using <b>strict equality</b>. Without <code>break</code>, execution <b>falls through</b> to the next case.</p>`,
      TRY(`
function dayName(day) {
  switch (day) {
    case 0: return "Sunday";
    case 6: return "Saturday";
    case 1: case 2: case 3: case 4: case 5:
      return "Weekday";
    default:
      return "Invalid day";
  }
}
console.log(dayName(0), dayName(3), dayName(9), dayName("0"));

// Ranges with switch (true)
const score = 82;
switch (true) {
  case score >= 90: console.log("A"); break;
  case score >= 80: console.log("B"); break;
  default: console.log("C or lower");
}

// Often an object lookup is simpler
const colors = { red: "#f00", green: "#0f0" };
console.log(colors.green ?? "#000");`),
    ],
  },
  {
    id: 'loop-for', title: 'JS For Loop',
    body: [
      `<p>The <code>for</code> loop has three parts: <code>for (initialisation; condition; update)</code>.</p>`,
      TRY(`
for (let i = 0; i < 5; i++) {
  console.log("Number " + i);
}

const cars = ["BMW", "Volvo", "Ford"];
for (let i = cars.length - 1; i >= 0; i--) console.log(cars[i]);   // backwards

for (let i = 0, j = 10; i < j; i += 3, j -= 3) console.log(i, j);   // two counters`),
      `<p>Use <code>let</code> (not <code>var</code>) for the counter, so every iteration has its own binding. That matters when callbacks capture it.</p>`,
    ],
  },
  {
    id: 'loop-for-in', title: 'JS For In',
    body: [
      `<p><code>for…in</code> loops over the <b>enumerable property keys</b> of an object, including inherited ones.</p>`,
      TRY(`
const person = { fname: "John", lname: "Doe", age: 25 };
for (const key in person) console.log(key, "=", person[key]);

// Avoid for...in on arrays: keys are strings, and order and extra properties can surprise you
const arr = [10, 20];
for (const i in arr) console.log(typeof i, i);`),
      `<div class="note">For objects, <code>Object.keys</code>/<code>entries</code> with <code>for…of</code> is usually clearer. For arrays, use <code>for…of</code> or array methods.</div>`,
    ],
  },
  {
    id: 'loop-for-of', title: 'JS For Of',
    body: [
      `<p><code>for…of</code> loops over the <b>values</b> of any iterable: arrays, strings, Maps, Sets, NodeLists, generators…</p>`,
      TRY(`
for (const fruit of ["apple", "pear"]) console.log(fruit);
for (const ch of "Hi!") console.log(ch);
for (const [key, value] of new Map([["a", 1], ["b", 2]])) console.log(key, value);
for (const [i, v] of ["x", "y"].entries()) console.log(i, v);
for (const n of new Set([1, 1, 2])) console.log(n);
for (const [k, v] of Object.entries({ id: 7 })) console.log(k, v);`),
    ],
  },
  {
    id: 'loop-while', title: 'JS While Loop',
    body: [
      `<p><code>while</code> repeats as long as its condition is true. <code>do…while</code> checks the condition <i>after</i> running, so the body always runs at least once.</p>`,
      TRY(`
let i = 0;
while (i < 3) {
  console.log("while", i);
  i++;
}

let tries = 0;
do {
  tries++;
} while (tries < 0);
console.log("do...while ran", tries, "time(s)");

// Typical use: loop until a condition changes
let n = 27, steps = 0;
while (n !== 1) { n = n % 2 ? 3 * n + 1 : n / 2; steps++; }
console.log("Collatz steps:", steps);`),
      `<div class="note warn">Make sure the condition eventually becomes false, or the loop never ends and the page freezes.</div>`,
    ],
  },
  {
    id: 'break', title: 'JS Break & Continue',
    body: [
      `<p><code>break</code> leaves the loop (or <code>switch</code>). <code>continue</code> skips to the next iteration. <b>Labels</b> let you break out of outer loops.</p>`,
      TRY(`
for (let i = 0; i < 10; i++) {
  if (i === 3) continue;      // skip 3
  if (i === 6) break;         // stop at 6
  console.log(i);
}

outer: for (let a = 1; a <= 3; a++) {
  for (let b = 1; b <= 3; b++) {
    if (a * b === 4) {
      console.log("found", a, b);
      break outer;
    }
  }
}`),
      `<p>You can't <code>break</code> out of <code>forEach</code>. Use <code>for…of</code>, or <code>some</code>/<code>find</code>, which stop early.</p>`,
    ],
  },
]);
