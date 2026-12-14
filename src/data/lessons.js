// Learning tracks. Each lesson: concept text, a runnable example, and an exercise checked by its printed output.
// `solution` is used by "Show solution" and by scripts/validate-content.js to prove `expected` is correct.
window.TRACKS = [
  {
    id: 'javascript',
    name: 'JavaScript',
    lang: 'js',
    color: '#f7df1e',
    blurb: 'The language of the web — used for frontend, backend (Node.js) and most interview rounds.',
    lessons: [
      {
        id: 'js-variables',
        title: 'Variables & Types',
        minutes: 6,
        body: `
<p>Declare values with <code>const</code> (cannot be reassigned) and <code>let</code> (can be reassigned). Avoid the old <code>var</code>.</p>
<p>JavaScript's primitive types are <code>string</code>, <code>number</code>, <code>boolean</code>, <code>null</code>, <code>undefined</code>, <code>bigint</code> and <code>symbol</code>. Everything else is an <b>object</b> (arrays and functions included).</p>
<ul>
<li><code>typeof</code> tells you a value's type. Note the classic gotcha: <code>typeof null === "object"</code>.</li>
<li>Use <code>===</code> (strict equality). <code>==</code> converts types first, so <code>0 == ""</code> is <code>true</code>.</li>
</ul>`,
        code: `const name = "Ada";
let age = 36;
age = age + 1;

console.log(name, age);
console.log(typeof name, typeof age, typeof true);
console.log(typeof null, typeof undefined, typeof [1, 2]);
console.log(0 == "", 0 === "");`,
        exercise: {
          task: 'Create a <code>const</code> called <code>language</code> set to <code>"JavaScript"</code> and a <code>let</code> called <code>year</code> set to <code>1995</code>. Print them on one line with <code>console.log(language, year)</code>.',
          starter: `// your code here
`,
          solution: `const language = "JavaScript";
let year = 1995;
console.log(language, year);`,
          expected: 'JavaScript 1995',
        },
      },
      {
        id: 'js-control',
        title: 'Conditions & Loops',
        minutes: 7,
        body: `
<p>Branch with <code>if / else if / else</code>, or the ternary <code>cond ? a : b</code> for short expressions.</p>
<p>Loop with <code>for</code>, <code>while</code>, <code>for...of</code> (values of an array/string) and <code>for...in</code> (keys of an object). <code>break</code> exits a loop, <code>continue</code> skips to the next iteration.</p>
<p>Falsy values: <code>false, 0, "", null, undefined, NaN</code>. Everything else is truthy.</p>`,
        code: `for (let i = 1; i <= 5; i++) {
  if (i % 2 === 0) console.log(i, "is even");
  else console.log(i, "is odd");
}

for (const ch of "hey") console.log(ch);

let n = 3;
while (n > 0) { console.log("countdown", n); n--; }`,
        exercise: {
          task: 'Classic FizzBuzz for 1..15: print <code>Fizz</code> for multiples of 3, <code>Buzz</code> for multiples of 5, <code>FizzBuzz</code> for both, otherwise the number. One value per line.',
          starter: `for (let i = 1; i <= 15; i++) {
  // your code here
}
`,
          solution: `for (let i = 1; i <= 15; i++) {
  if (i % 15 === 0) console.log("FizzBuzz");
  else if (i % 3 === 0) console.log("Fizz");
  else if (i % 5 === 0) console.log("Buzz");
  else console.log(i);
}`,
          expected: '1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz',
        },
      },
      {
        id: 'js-functions',
        title: 'Functions & Arrow Functions',
        minutes: 7,
        body: `
<p>Functions are values: you can store them in variables, pass them as arguments and return them.</p>
<ul>
<li>Declaration: <code>function add(a, b) { return a + b; }</code> — hoisted, callable before its line.</li>
<li>Arrow: <code>const add = (a, b) =&gt; a + b;</code> — concise, and does not have its own <code>this</code>.</li>
<li>Default parameters: <code>function greet(name = "friend")</code>. Rest parameters: <code>function sum(...nums)</code>.</li>
</ul>`,
        code: `function greet(name = "friend") {
  return "Hello, " + name + "!";
}
const square = x => x * x;
const sum = (...nums) => nums.reduce((a, b) => a + b, 0);

console.log(greet(), greet("Grace"));
console.log(square(7));
console.log(sum(1, 2, 3, 4));`,
        exercise: {
          task: 'Write an arrow function <code>max3(a, b, c)</code> that returns the largest of three numbers <i>without</i> using <code>Math.max</code>. Then print <code>max3(4, 9, 2)</code> and <code>max3(-1, -5, -3)</code> on separate lines.',
          starter: `const max3 = (a, b, c) => {
  // your code here
};

console.log(max3(4, 9, 2));
console.log(max3(-1, -5, -3));
`,
          solution: `const max3 = (a, b, c) => {
  let m = a;
  if (b > m) m = b;
  if (c > m) m = c;
  return m;
};

console.log(max3(4, 9, 2));
console.log(max3(-1, -5, -3));`,
          expected: '9\n-1',
        },
      },
      {
        id: 'js-arrays',
        title: 'Arrays & map / filter / reduce',
        minutes: 8,
        body: `
<p>Arrays are ordered lists. Key methods interviewers expect you to know:</p>
<ul>
<li><code>push/pop</code> (end), <code>unshift/shift</code> (start), <code>slice</code> (copy part), <code>splice</code> (mutate), <code>includes</code>, <code>indexOf</code>.</li>
<li><code>map</code> transforms each item, <code>filter</code> keeps items that pass a test, <code>reduce</code> folds the array into a single value.</li>
<li><code>sort</code> sorts <b>as strings</b> by default — pass a comparator for numbers: <code>arr.sort((a, b) =&gt; a - b)</code>.</li>
</ul>`,
        code: `const nums = [5, 1, 10, 3];
console.log(nums.map(n => n * 2));
console.log(nums.filter(n => n > 2));
console.log(nums.reduce((total, n) => total + n, 0));
console.log([...nums].sort());            // string sort!
console.log([...nums].sort((a, b) => a - b));`,
        exercise: {
          task: 'Given <code>scores = [72, 95, 40, 88, 61]</code>, print the scores that are 60 or above, each increased by 5 (as an array), and then the sum of those new scores.',
          starter: `const scores = [72, 95, 40, 88, 61];
// your code here
`,
          solution: `const scores = [72, 95, 40, 88, 61];
const curved = scores.filter(s => s >= 60).map(s => s + 5);
console.log(curved);
console.log(curved.reduce((a, b) => a + b, 0));`,
          expected: '[77,100,93,66]\n336',
        },
      },
      {
        id: 'js-objects',
        title: 'Objects & Destructuring',
        minutes: 7,
        body: `
<p>Objects store key–value pairs. Access with <code>obj.key</code> or <code>obj["key"]</code>.</p>
<ul>
<li>Destructuring: <code>const { name, age } = user;</code> and <code>const [first, second] = arr;</code></li>
<li>Spread copies: <code>const copy = { ...user, age: 40 };</code> (shallow copy!)</li>
<li>Iterate with <code>Object.keys</code>, <code>Object.values</code>, <code>Object.entries</code>.</li>
</ul>`,
        code: `const user = { name: "Linus", lang: "C", years: 33 };
const { name, ...rest } = user;
console.log(name, rest);

const updated = { ...user, lang: "Rust" };
console.log(user.lang, updated.lang);

for (const [key, value] of Object.entries(user)) {
  console.log(key + " -> " + value);
}`,
        exercise: {
          task: 'Count how many times each word appears in <code>words</code> using an object, then print the object.',
          starter: `const words = ["apple", "pear", "apple", "fig", "pear", "apple"];
const counts = {};
// your code here
console.log(counts);
`,
          solution: `const words = ["apple", "pear", "apple", "fig", "pear", "apple"];
const counts = {};
for (const w of words) counts[w] = (counts[w] || 0) + 1;
console.log(counts);`,
          expected: '{"apple":3,"pear":2,"fig":1}',
        },
      },
      {
        id: 'js-strings',
        title: 'Strings & Template Literals',
        minutes: 6,
        body: `
<p>Strings are immutable. Common methods: <code>length</code>, <code>toUpperCase</code>, <code>trim</code>, <code>split</code>, <code>slice</code>, <code>replaceAll</code>, <code>includes</code>, <code>startsWith</code>.</p>
<p>Template literals use backticks and <code>\${expression}</code> for interpolation, and can span lines.</p>
<p>Reversing a string: <code>s.split("").reverse().join("")</code>.</p>`,
        code: `const s = "  Hello Interview  ";
const clean = s.trim();
console.log(clean.toUpperCase());
console.log(clean.split(" "));
console.log(clean.split("").reverse().join(""));
const role = "frontend";
console.log(\`Preparing for a \${role} role, \${clean.length} chars\`);`,
        exercise: {
          task: 'Write <code>capitalize(sentence)</code> that upper-cases the first letter of every word. Print <code>capitalize("practice makes perfect")</code>.',
          starter: `function capitalize(sentence) {
  // your code here
}
console.log(capitalize("practice makes perfect"));
`,
          solution: `function capitalize(sentence) {
  return sentence.split(" ").map(w => w[0].toUpperCase() + w.slice(1)).join(" ");
}
console.log(capitalize("practice makes perfect"));`,
          expected: 'Practice Makes Perfect',
        },
      },
      {
        id: 'js-closures',
        title: 'Scope & Closures',
        minutes: 8,
        body: `
<p>A <b>closure</b> is a function that remembers the variables from the scope where it was created, even after that scope has finished. It is one of the most-asked JavaScript interview topics.</p>
<p>Uses: private state, factories, memoization, event handlers. <code>let</code> and <code>const</code> are block-scoped; <code>var</code> is function-scoped (which is why old loops with <code>var</code> and <code>setTimeout</code> printed the same number).</p>`,
        code: `function makeCounter() {
  let count = 0;              // private
  return {
    inc: () => ++count,
    get: () => count,
  };
}
const c = makeCounter();
c.inc(); c.inc();
console.log(c.get());

const c2 = makeCounter();
console.log(c2.get());       // separate state`,
        exercise: {
          task: 'Write <code>makeMultiplier(factor)</code> that returns a function multiplying its argument by <code>factor</code>. Print <code>double(5)</code> and <code>triple(5)</code>.',
          starter: `function makeMultiplier(factor) {
  // your code here
}
const double = makeMultiplier(2);
const triple = makeMultiplier(3);
console.log(double(5));
console.log(triple(5));
`,
          solution: `function makeMultiplier(factor) {
  return x => x * factor;
}
const double = makeMultiplier(2);
const triple = makeMultiplier(3);
console.log(double(5));
console.log(triple(5));`,
          expected: '10\n15',
        },
      },
      {
        id: 'js-classes',
        title: 'Classes & this',
        minutes: 7,
        body: `
<p>Classes are syntax over JavaScript's prototype system. Use <code>constructor</code> for setup, <code>extends</code> to inherit and <code>super</code> to call the parent.</p>
<p><code>this</code> depends on <i>how</i> a function is called. Arrow functions capture <code>this</code> from their surrounding scope instead.</p>`,
        code: `class Animal {
  constructor(name) { this.name = name; }
  speak() { return this.name + " makes a sound"; }
}
class Dog extends Animal {
  speak() { return this.name + " barks"; }
}
const pets = [new Animal("Generic"), new Dog("Rex")];
for (const p of pets) console.log(p.speak());
console.log(pets[1] instanceof Animal);`,
        exercise: {
          task: 'Create a class <code>Stack</code> with <code>push(x)</code>, <code>pop()</code>, <code>peek()</code> and a <code>size</code> getter. Run the given code.',
          starter: `class Stack {
  // your code here
}
const s = new Stack();
s.push(1); s.push(2); s.push(3);
console.log(s.pop());
console.log(s.peek());
console.log(s.size);
`,
          solution: `class Stack {
  constructor() { this.items = []; }
  push(x) { this.items.push(x); }
  pop() { return this.items.pop(); }
  peek() { return this.items[this.items.length - 1]; }
  get size() { return this.items.length; }
}
const s = new Stack();
s.push(1); s.push(2); s.push(3);
console.log(s.pop());
console.log(s.peek());
console.log(s.size);`,
          expected: '3\n2\n2',
        },
      },
      {
        id: 'js-async',
        title: 'Promises & async/await',
        minutes: 9,
        body: `
<p>JavaScript is single-threaded and uses an <b>event loop</b>. Slow work (network, timers) is asynchronous.</p>
<ul>
<li>A <code>Promise</code> represents a future value: pending → fulfilled or rejected.</li>
<li><code>async</code> functions always return a promise; <code>await</code> pauses until a promise settles.</li>
<li><code>Promise.all</code> runs tasks in parallel and waits for all of them.</li>
<li>Order: synchronous code → microtasks (promise callbacks) → macrotasks (<code>setTimeout</code>).</li>
</ul>`,
        code: `console.log("1: sync");
setTimeout(() => console.log("4: timeout"), 0);
Promise.resolve().then(() => console.log("3: microtask"));
console.log("2: sync");

const wait = (ms, v) => new Promise(r => setTimeout(() => r(v), ms));
const results = await Promise.all([wait(50, "a"), wait(10, "b")]);
console.log(results);`,
        exercise: {
          task: 'Write an <code>async</code> function <code>loadUser(id)</code> that waits 20&nbsp;ms (use the provided <code>wait</code>) then returns <code>{ id, name: "user" + id }</code>. Await users 1 and 2 in parallel and print their names.',
          starter: `const wait = ms => new Promise(r => setTimeout(r, ms));

async function loadUser(id) {
  // your code here
}

const users = await Promise.all([loadUser(1), loadUser(2)]);
console.log(users.map(u => u.name));
`,
          solution: `const wait = ms => new Promise(r => setTimeout(r, ms));

async function loadUser(id) {
  await wait(20);
  return { id, name: "user" + id };
}

const users = await Promise.all([loadUser(1), loadUser(2)]);
console.log(users.map(u => u.name));`,
          expected: '["user1","user2"]',
        },
      },
    ],
  },
  {
    id: 'python',
    name: 'Python',
    lang: 'py',
    color: '#4b8bbe',
    blurb: 'Readable and concise — the most popular choice for coding interviews, data and backend roles.',
    lessons: [
      {
        id: 'py-basics',
        title: 'Variables & Types',
        minutes: 6,
        body: `
<p>Python is dynamically typed: just assign. Core types: <code>int</code>, <code>float</code>, <code>str</code>, <code>bool</code>, <code>None</code>, and collections <code>list</code>, <code>tuple</code>, <code>dict</code>, <code>set</code>.</p>
<ul>
<li><code>type(x)</code> shows the type; <code>int("5")</code>, <code>str(5)</code> convert.</li>
<li><code>//</code> is integer division, <code>%</code> remainder, <code>**</code> power.</li>
<li>Indentation defines blocks — use 4 spaces.</li>
</ul>`,
        code: `name = "Guido"
year = 1991
pi = 3.14159

print(name, year, round(pi, 2))
print(type(name).__name__, type(year).__name__, type(pi).__name__)
print(7 // 2, 7 % 2, 2 ** 10)
print(int("42") + 1, str(42) + "!")`,
        exercise: {
          task: 'Given <code>minutes = 135</code>, print the hours and remaining minutes as <code>2h 15m</code> using <code>//</code> and <code>%</code>.',
          starter: `minutes = 135
# your code here
`,
          solution: `minutes = 135
print(f"{minutes // 60}h {minutes % 60}m")`,
          expected: '2h 15m',
        },
      },
      {
        id: 'py-control',
        title: 'Conditions & Loops',
        minutes: 7,
        body: `
<p>Use <code>if / elif / else</code>. Loops: <code>for x in iterable</code> and <code>while cond</code>.</p>
<ul>
<li><code>range(start, stop, step)</code> — stop is exclusive.</li>
<li><code>enumerate(items)</code> gives index and value; <code>zip(a, b)</code> pairs two lists.</li>
<li>Falsy: <code>False, 0, "", [], {}, None</code>.</li>
</ul>`,
        code: `for i in range(1, 6):
    label = "even" if i % 2 == 0 else "odd"
    print(i, label)

langs = ["python", "java", "go"]
for idx, lang in enumerate(langs):
    print(idx, lang)

for a, b in zip([1, 2, 3], ["x", "y", "z"]):
    print(a, b)`,
        exercise: {
          task: 'Print every number from 1 to 30 that is divisible by 4 or by 7, on one line separated by spaces.',
          starter: `result = []
# your code here
print(" ".join(str(n) for n in result))
`,
          solution: `result = []
for n in range(1, 31):
    if n % 4 == 0 or n % 7 == 0:
        result.append(n)
print(" ".join(str(n) for n in result))`,
          expected: '4 7 8 12 14 16 20 21 24 28',
        },
      },
      {
        id: 'py-functions',
        title: 'Functions',
        minutes: 7,
        body: `
<p>Define with <code>def</code>. Functions can have default values, keyword arguments, <code>*args</code> and <code>**kwargs</code>.</p>
<p><b>Gotcha:</b> never use a mutable default like <code>def f(items=[])</code> — the same list is shared between calls. Use <code>None</code> and create it inside.</p>
<p><code>lambda x: x * 2</code> creates a small anonymous function.</p>`,
        code: `def greet(name, greeting="Hello"):
    return f"{greeting}, {name}!"

def total(*nums):
    return sum(nums)

print(greet("Ada"))
print(greet("Alan", greeting="Hi"))
print(total(1, 2, 3, 4))

square = lambda x: x * x
print(list(map(square, [1, 2, 3])))`,
        exercise: {
          task: 'Write <code>is_prime(n)</code> and print the list of primes below 30.',
          starter: `def is_prime(n):
    # your code here
    pass

print([n for n in range(30) if is_prime(n)])
`,
          solution: `def is_prime(n):
    if n < 2:
        return False
    i = 2
    while i * i <= n:
        if n % i == 0:
            return False
        i += 1
    return True

print([n for n in range(30) if is_prime(n)])`,
          expected: '[2, 3, 5, 7, 11, 13, 17, 19, 23, 29]',
        },
      },
      {
        id: 'py-lists',
        title: 'Lists & Comprehensions',
        minutes: 8,
        body: `
<p>Lists are dynamic arrays. Slicing <code>a[start:stop:step]</code> copies part of a list; <code>a[::-1]</code> reverses.</p>
<p>List comprehensions are the Pythonic way to map and filter: <code>[x * 2 for x in nums if x &gt; 0]</code>.</p>
<p>Sorting: <code>sorted(a)</code> returns a new list; <code>a.sort()</code> sorts in place. Both accept <code>key=</code> and <code>reverse=True</code>.</p>`,
        code: `nums = [5, 3, 8, 1, 9, 2]
print(nums[1:4], nums[::-1])
print([n * n for n in nums if n % 2 == 1])
print(sorted(nums), sorted(nums, reverse=True))

words = ["banana", "kiwi", "apple"]
print(sorted(words, key=len))
matrix = [[r * 3 + c for c in range(3)] for r in range(3)]
print(matrix)`,
        exercise: {
          task: 'Flatten <code>nested = [[1, 2], [3], [4, 5, 6]]</code> into a single list with one comprehension, then print it and its reverse.',
          starter: `nested = [[1, 2], [3], [4, 5, 6]]
# your code here
`,
          solution: `nested = [[1, 2], [3], [4, 5, 6]]
flat = [x for row in nested for x in row]
print(flat)
print(flat[::-1])`,
          expected: '[1, 2, 3, 4, 5, 6]\n[6, 5, 4, 3, 2, 1]',
        },
      },
      {
        id: 'py-dicts',
        title: 'Dictionaries & Sets',
        minutes: 8,
        body: `
<p>A <code>dict</code> maps keys to values with O(1) average lookup — the workhorse of interview solutions.</p>
<ul>
<li><code>d.get(key, default)</code> avoids KeyError. Iterate with <code>d.items()</code>.</li>
<li><code>collections.Counter</code> counts items; <code>defaultdict(list)</code> groups items.</li>
<li>A <code>set</code> stores unique items: <code>a &amp; b</code> (intersection), <code>a | b</code> (union), <code>a - b</code> (difference).</li>
</ul>`,
        code: `from collections import Counter, defaultdict

ages = {"ana": 31, "ben": 25}
ages["cy"] = 40
print(ages.get("zoe", "unknown"))
for name, age in ages.items():
    print(name, age)

print(Counter("mississippi").most_common(2))

groups = defaultdict(list)
for w in ["eat", "tea", "tan", "ate"]:
    groups["".join(sorted(w))].append(w)
print(dict(groups))
print({1, 2, 3} & {2, 3, 4})`,
        exercise: {
          task: 'Using a dict, find the first character in <code>s = "swiss"</code> that does not repeat, and print it.',
          starter: `s = "swiss"
# your code here
`,
          solution: `s = "swiss"
counts = {}
for ch in s:
    counts[ch] = counts.get(ch, 0) + 1
for ch in s:
    if counts[ch] == 1:
        print(ch)
        break`,
          expected: 'w',
        },
      },
      {
        id: 'py-strings',
        title: 'Strings & f-strings',
        minutes: 6,
        body: `
<p>Strings are immutable sequences. Useful methods: <code>split</code>, <code>join</code>, <code>strip</code>, <code>lower</code>, <code>replace</code>, <code>startswith</code>, <code>isalnum</code>, <code>isdigit</code>.</p>
<p>f-strings format values inline: <code>f"{name} scored {score:.1f}%"</code>.</p>
<p>Building a string in a loop? Collect parts in a list and <code>"".join(parts)</code> — it is O(n) instead of O(n²).</p>`,
        code: `s = "  Data Structures & Algorithms  "
clean = s.strip()
print(clean.lower())
print(clean.split(" "))
print("-".join(["a", "b", "c"]))
score = 87.456
print(f"{clean[:4]} score: {score:.1f}%")
print("racecar" == "racecar"[::-1])`,
        exercise: {
          task: 'Write <code>is_palindrome(s)</code> that ignores case and non-alphanumeric characters. Print the result for <code>"A man, a plan, a canal: Panama"</code> and <code>"hello"</code>.',
          starter: `def is_palindrome(s):
    # your code here
    pass

print(is_palindrome("A man, a plan, a canal: Panama"))
print(is_palindrome("hello"))
`,
          solution: `def is_palindrome(s):
    cleaned = [c.lower() for c in s if c.isalnum()]
    return cleaned == cleaned[::-1]

print(is_palindrome("A man, a plan, a canal: Panama"))
print(is_palindrome("hello"))`,
          expected: 'True\nFalse',
        },
      },
      {
        id: 'py-classes',
        title: 'Classes & OOP',
        minutes: 8,
        body: `
<p>Define classes with <code>class</code>; <code>__init__</code> initialises instances and <code>self</code> refers to the instance.</p>
<ul>
<li>Inheritance: <code>class Dog(Animal)</code>; call the parent with <code>super().__init__(...)</code>.</li>
<li>Dunder methods customise behaviour: <code>__repr__</code>, <code>__eq__</code>, <code>__len__</code>, <code>__lt__</code>.</li>
<li><code>@dataclass</code> generates <code>__init__</code>, <code>__repr__</code> and <code>__eq__</code> for you.</li>
</ul>`,
        code: `from dataclasses import dataclass

class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        self.balance += amount
        return self

    def __repr__(self):
        return f"Account({self.owner}, {self.balance})"

print(Account("ana").deposit(50).deposit(25))

@dataclass
class Point:
    x: int
    y: int

print(Point(1, 2), Point(1, 2) == Point(1, 2))`,
        exercise: {
          task: 'Create a class <code>Queue</code> with <code>enqueue(x)</code>, <code>dequeue()</code> and <code>__len__</code> (use <code>collections.deque</code>). Run the given code.',
          starter: `from collections import deque

class Queue:
    # your code here
    pass

q = Queue()
q.enqueue("a"); q.enqueue("b"); q.enqueue("c")
print(q.dequeue())
print(len(q))
`,
          solution: `from collections import deque

class Queue:
    def __init__(self):
        self.items = deque()
    def enqueue(self, x):
        self.items.append(x)
    def dequeue(self):
        return self.items.popleft()
    def __len__(self):
        return len(self.items)

q = Queue()
q.enqueue("a"); q.enqueue("b"); q.enqueue("c")
print(q.dequeue())
print(len(q))`,
          expected: 'a\n2',
        },
      },
      {
        id: 'py-errors',
        title: 'Exceptions',
        minutes: 6,
        body: `
<p>Handle errors with <code>try / except / else / finally</code>. Catch specific exceptions (<code>ValueError</code>, <code>KeyError</code>…) rather than a bare <code>except</code>.</p>
<p>Raise your own with <code>raise ValueError("message")</code>, or define custom classes that inherit from <code>Exception</code>.</p>`,
        code: `def parse_age(text):
    try:
        age = int(text)
    except ValueError:
        return "not a number"
    else:
        if age < 0:
            raise ValueError("age cannot be negative")
        return age
    finally:
        print("parsed:", repr(text))

print(parse_age("42"))
print(parse_age("forty"))
try:
    parse_age("-3")
except ValueError as e:
    print("error:", e)`,
        exercise: {
          task: 'Write <code>safe_divide(a, b)</code> that returns <code>a / b</code>, or the string <code>"undefined"</code> when <code>b</code> is zero (catch <code>ZeroDivisionError</code>). Print <code>safe_divide(10, 4)</code> and <code>safe_divide(1, 0)</code>.',
          starter: `def safe_divide(a, b):
    # your code here
    pass

print(safe_divide(10, 4))
print(safe_divide(1, 0))
`,
          solution: `def safe_divide(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        return "undefined"

print(safe_divide(10, 4))
print(safe_divide(1, 0))`,
          expected: '2.5\nundefined',
        },
      },
    ],
  },
  {
    id: 'dsa',
    name: 'Data Structures & Algorithms',
    lang: 'js',
    color: '#a78bfa',
    blurb: 'The patterns behind most coding-interview questions, with runnable JavaScript examples.',
    lessons: [
      {
        id: 'dsa-bigo',
        title: 'Big-O Complexity',
        minutes: 8,
        body: `
<p>Big-O describes how time or memory grows as input size <i>n</i> grows. Interviewers always ask for it.</p>
<table class="mini">
<tr><td><code>O(1)</code></td><td>array index, hash lookup</td></tr>
<tr><td><code>O(log n)</code></td><td>binary search, balanced tree ops</td></tr>
<tr><td><code>O(n)</code></td><td>single loop over input</td></tr>
<tr><td><code>O(n log n)</code></td><td>efficient sorting</td></tr>
<tr><td><code>O(n²)</code></td><td>nested loops over input</td></tr>
<tr><td><code>O(2ⁿ)</code></td><td>naive recursion over subsets</td></tr>
</table>
<p>Drop constants and lower terms: <code>O(3n + 10)</code> → <code>O(n)</code>.</p>`,
        code: `function countOps(n) {
  let linear = 0, quadratic = 0;
  for (let i = 0; i < n; i++) linear++;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) quadratic++;
  return { n, linear, quadratic };
}
for (const n of [10, 100, 1000]) console.log(countOps(n));`,
        exercise: {
          task: 'A nested-loop duplicate check is O(n²) (shown in the comment). Implement <code>hasDuplicate</code> in O(n) using a <code>Set</code>. Keep the prints.',
          starter: `// O(n²) version for reference:
// for (let i = 0; i < arr.length; i++)
//   for (let j = i + 1; j < arr.length; j++)
//     if (arr[i] === arr[j]) return true;
// return false;

function hasDuplicate(arr) {
  // your O(n) code here
}
console.log(hasDuplicate([1, 2, 3, 1]));
console.log(hasDuplicate([1, 2, 3, 4]));
`,
          solution: `function hasDuplicate(arr) {
  const seen = new Set();
  for (const x of arr) {
    if (seen.has(x)) return true;
    seen.add(x);
  }
  return false;
}
console.log(hasDuplicate([1, 2, 3, 1]));
console.log(hasDuplicate([1, 2, 3, 4]));`,
          expected: 'true\nfalse',
        },
      },
      {
        id: 'dsa-hashmap',
        title: 'Hash Maps for Counting & Lookup',
        minutes: 8,
        body: `
<p>When a brute-force answer has nested loops, ask: <i>"can I remember what I have seen in a hash map?"</i> That trick turns many O(n²) problems into O(n).</p>
<p>Typical uses: frequency counts, "have I seen the complement?", grouping by key, caching results.</p>`,
        code: `// Two Sum in O(n): store value -> index as we go
function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}
console.log(twoSum([2, 7, 11, 15], 9));
console.log(twoSum([3, 2, 4], 6));`,
        exercise: {
          task: 'Write <code>isAnagram(a, b)</code> using a frequency map. Print the results for <code>("listen", "silent")</code> and <code>("rat", "car")</code>.',
          starter: `function isAnagram(a, b) {
  // your code here
}
console.log(isAnagram("listen", "silent"));
console.log(isAnagram("rat", "car"));
`,
          solution: `function isAnagram(a, b) {
  if (a.length !== b.length) return false;
  const freq = {};
  for (const c of a) freq[c] = (freq[c] || 0) + 1;
  for (const c of b) {
    if (!freq[c]) return false;
    freq[c]--;
  }
  return true;
}
console.log(isAnagram("listen", "silent"));
console.log(isAnagram("rat", "car"));`,
          expected: 'true\nfalse',
        },
      },
      {
        id: 'dsa-two-pointers',
        title: 'Two Pointers',
        minutes: 7,
        body: `
<p>Use two indices that move toward each other (or in the same direction) to scan a sorted array or a string in O(n) with O(1) extra memory.</p>
<p>Classic problems: palindrome check, pair with target sum in a sorted array, removing duplicates in place, merging two sorted arrays.</p>`,
        code: `function pairSumSorted(arr, target) {
  let lo = 0, hi = arr.length - 1;
  while (lo < hi) {
    const sum = arr[lo] + arr[hi];
    if (sum === target) return [arr[lo], arr[hi]];
    if (sum < target) lo++; else hi--;
  }
  return null;
}
console.log(pairSumSorted([1, 3, 4, 6, 8, 11], 10));
console.log(pairSumSorted([1, 2, 3], 100));`,
        exercise: {
          task: 'Write <code>reverseInPlace(arr)</code> that reverses an array in place using two pointers (no <code>.reverse()</code>) and returns it.',
          starter: `function reverseInPlace(arr) {
  // your code here
}
console.log(reverseInPlace([1, 2, 3, 4, 5]));
console.log(reverseInPlace(["a", "b"]));
`,
          solution: `function reverseInPlace(arr) {
  let i = 0, j = arr.length - 1;
  while (i < j) {
    [arr[i], arr[j]] = [arr[j], arr[i]];
    i++; j--;
  }
  return arr;
}
console.log(reverseInPlace([1, 2, 3, 4, 5]));
console.log(reverseInPlace(["a", "b"]));`,
          expected: '[5,4,3,2,1]\n["b","a"]',
        },
      },
      {
        id: 'dsa-sliding-window',
        title: 'Sliding Window',
        minutes: 8,
        body: `
<p>For problems about contiguous subarrays or substrings, keep a "window" [left, right] and slide it instead of recomputing from scratch.</p>
<ul>
<li><b>Fixed size</b>: add the new element, remove the one that fell out.</li>
<li><b>Variable size</b>: grow <code>right</code>; shrink <code>left</code> while the window is invalid.</li>
</ul>`,
        code: `// Longest substring without repeating characters
function longestUnique(s) {
  const last = new Map();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    if (last.has(s[right]) && last.get(s[right]) >= left) left = last.get(s[right]) + 1;
    last.set(s[right], right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}
console.log(longestUnique("abcabcbb"), longestUnique("bbbbb"), longestUnique("pwwkew"));`,
        exercise: {
          task: 'Write <code>maxSumWindow(arr, k)</code> returning the largest sum of any <code>k</code> consecutive elements, in O(n).',
          starter: `function maxSumWindow(arr, k) {
  // your code here
}
console.log(maxSumWindow([2, 1, 5, 1, 3, 2], 3));
console.log(maxSumWindow([4, -1, 2, 7], 2));
`,
          solution: `function maxSumWindow(arr, k) {
  let sum = 0;
  for (let i = 0; i < k; i++) sum += arr[i];
  let best = sum;
  for (let i = k; i < arr.length; i++) {
    sum += arr[i] - arr[i - k];
    best = Math.max(best, sum);
  }
  return best;
}
console.log(maxSumWindow([2, 1, 5, 1, 3, 2], 3));
console.log(maxSumWindow([4, -1, 2, 7], 2));`,
          expected: '9\n9',
        },
      },
      {
        id: 'dsa-stack',
        title: 'Stacks & Queues',
        minutes: 7,
        body: `
<p>A <b>stack</b> is last-in-first-out (LIFO): <code>push</code> / <code>pop</code>. Use it for matching brackets, undo, DFS, and "next greater element".</p>
<p>A <b>queue</b> is first-in-first-out (FIFO). Use it for BFS and scheduling. In JS an array with <code>shift</code> is O(n); for big queues keep a head index instead.</p>`,
        code: `function isBalanced(s) {
  const pairs = { ")": "(", "]": "[", "}": "{" };
  const stack = [];
  for (const ch of s) {
    if ("([{".includes(ch)) stack.push(ch);
    else if (ch in pairs) {
      if (stack.pop() !== pairs[ch]) return false;
    }
  }
  return stack.length === 0;
}
console.log(isBalanced("{[()()]}"), isBalanced("([)]"), isBalanced("(("));`,
        exercise: {
          task: 'Evaluate a Reverse Polish Notation expression with a stack. <code>evalRPN(["2","1","+","3","*"])</code> is (2+1)*3. Use integer division truncated toward zero for <code>/</code>.',
          starter: `function evalRPN(tokens) {
  // your code here
}
console.log(evalRPN(["2", "1", "+", "3", "*"]));
console.log(evalRPN(["4", "13", "5", "/", "+"]));
`,
          solution: `function evalRPN(tokens) {
  const st = [];
  for (const t of tokens) {
    if ("+-*/".includes(t)) {
      const b = st.pop(), a = st.pop();
      if (t === "+") st.push(a + b);
      else if (t === "-") st.push(a - b);
      else if (t === "*") st.push(a * b);
      else st.push(Math.trunc(a / b));
    } else st.push(Number(t));
  }
  return st.pop();
}
console.log(evalRPN(["2", "1", "+", "3", "*"]));
console.log(evalRPN(["4", "13", "5", "/", "+"]));`,
          expected: '9\n6',
        },
      },
      {
        id: 'dsa-binary-search',
        title: 'Binary Search',
        minutes: 7,
        body: `
<p>On sorted data, compare with the middle element and discard half each step: O(log n).</p>
<p>Watch the edge cases: loop condition (<code>lo &lt;= hi</code>), mid calculation, and whether to move to <code>mid</code> or <code>mid ± 1</code>. The same idea finds the first/last position of a value or the smallest answer that satisfies a condition.</p>`,
        code: `function binarySearch(arr, target) {
  let lo = 0, hi = arr.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) lo = mid + 1; else hi = mid - 1;
  }
  return -1;
}
const a = [1, 3, 5, 7, 9, 11];
console.log(binarySearch(a, 7), binarySearch(a, 4));`,
        exercise: {
          task: 'Write <code>intSqrt(n)</code> returning the floor of the square root of a non-negative integer using binary search (no <code>Math.sqrt</code>).',
          starter: `function intSqrt(n) {
  // your code here
}
console.log(intSqrt(16));
console.log(intSqrt(27));
console.log(intSqrt(0));
`,
          solution: `function intSqrt(n) {
  let lo = 0, hi = n, ans = 0;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (mid * mid <= n) { ans = mid; lo = mid + 1; }
    else hi = mid - 1;
  }
  return ans;
}
console.log(intSqrt(16));
console.log(intSqrt(27));
console.log(intSqrt(0));`,
          expected: '4\n5\n0',
        },
      },
      {
        id: 'dsa-recursion',
        title: 'Recursion & Memoization',
        minutes: 9,
        body: `
<p>A recursive function solves a problem by calling itself on smaller inputs. Always define the <b>base case</b> first.</p>
<p>If the same sub-problems repeat (like naive Fibonacci, O(2ⁿ)), cache them — <b>memoization</b> — to get O(n). That is the core idea of dynamic programming.</p>`,
        code: `function fibSlow(n) { return n < 2 ? n : fibSlow(n - 1) + fibSlow(n - 2); }

function fibFast(n, memo = new Map()) {
  if (n < 2) return n;
  if (memo.has(n)) return memo.get(n);
  const v = fibFast(n - 1, memo) + fibFast(n - 2, memo);
  memo.set(n, v);
  return v;
}
console.log(fibSlow(20), fibFast(20), fibFast(80));`,
        exercise: {
          task: 'Write a recursive <code>permutations(str)</code> that returns all orderings of the characters of a string with distinct characters. Print the result for <code>"abc"</code>.',
          starter: `function permutations(str) {
  // your code here
}
console.log(permutations("abc"));
`,
          solution: `function permutations(str) {
  if (str.length <= 1) return [str];
  const out = [];
  for (let i = 0; i < str.length; i++) {
    const rest = str.slice(0, i) + str.slice(i + 1);
    for (const p of permutations(rest)) out.push(str[i] + p);
  }
  return out;
}
console.log(permutations("abc"));`,
          expected: '["abc","acb","bac","bca","cab","cba"]',
        },
      },
    ],
  },
];
