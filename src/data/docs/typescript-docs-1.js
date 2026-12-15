// TypeScript documentation, part 1: the basics.
// Every TRY example is type-checked in strict mode and run by `npm test`.
// Lines marked "// @ts-expect-error" must produce a type error, so the checker proves the error is real.
addDocs('typescript', 'TS Tutorial', [
  {
    id: 'ts-home', title: 'TS Home',
    body: [
      `<p><b>TypeScript</b> is JavaScript with <b>static types</b>. You write normal JavaScript, add type annotations, and the TypeScript compiler checks your code <i>before</i> it runs. The types are then removed, so the result is plain JavaScript that runs anywhere.</p>
<p>This documentation teaches TypeScript from A to Z. Every page has examples you can <b>edit and run</b>. Lines marked <code>// @ts-expect-error</code> show code that TypeScript rejects; the comment explains the error.</p>`,
      TRY(`
function greet(name: string): string {
  return "Hello, " + name + "!";
}
console.log(greet("TypeScript"));

const scores: number[] = [90, 85, 77];
console.log(scores.map(s => s + 5));

// @ts-expect-error: Argument of type 'number' is not assignable to parameter of type 'string'
greet(42);`),
      `<div class="note">The editor here removes the types and runs the JavaScript, the same way TypeScript works in real projects. It doesn't show type errors while you type. Use VS Code or the TypeScript Playground for live error checking.</div>`,
    ],
  },
  {
    id: 'ts-intro', title: 'TS Introduction',
    body: [
      `<h2>Why TypeScript?</h2>
<p>JavaScript is dynamically typed: a variable can hold anything, and mistakes such as calling a method on <code>undefined</code> or passing the wrong argument only show up when the code runs, sometimes in production. TypeScript finds them while you write.</p>
<ul><li><b>Fewer bugs</b>: typos, wrong arguments and missing null checks are caught at compile time.</li>
<li><b>Better tools</b>: autocompletion, go-to-definition and safe automatic renames.</li>
<li><b>Documentation in the code</b>: function signatures tell you what to pass and what you get back.</li>
<li><b>Safe refactoring</b> in large codebases: change a type and the compiler lists every place to update.</li></ul>
<h2>How it works</h2>
<p>TypeScript is a <b>superset</b> of JavaScript: every valid JavaScript program is valid TypeScript. The compiler (<code>tsc</code>) checks the types and outputs JavaScript. Types have <b>no runtime cost</b> and don't exist at runtime.</p>`,
      TRY(`
// Plain JavaScript is valid TypeScript
const user = { name: "Ada", age: 36 };
console.log(user.name.toUpperCase());

// TypeScript infers that user.age is a number:
// @ts-expect-error: Property 'toUpperCase' does not exist on type 'number'
user.age.toUpperCase;
console.log(typeof user.age);`),
      `<p>Developed by Microsoft (2012) and open source, TypeScript is used by Angular (required), and by most React, Vue, Next.js and Node.js projects.</p>`,
    ],
  },
  {
    id: 'ts-get-started', title: 'TS Get Started',
    body: [
      `<h2>Install and compile</h2>`,
      CODE(`
npm install --save-dev typescript   # add the compiler to a project
npx tsc --init                      # create tsconfig.json
npx tsc                             # compile the project to JavaScript
npx tsc --noEmit                    # only type-check (common in CI)
npx tsc --watch                     # recompile on every change`, 'shell'),
      `<h2>Running TypeScript directly</h2>
<ul><li><b>Node.js 22.18+ / 23.6+</b> runs <code>.ts</code> files directly by stripping types: <code>node app.ts</code>.</li>
<li><code>npx tsx app.ts</code> runs TypeScript instantly (popular for scripts and development).</li>
<li><b>Deno</b> and <b>Bun</b> run TypeScript natively.</li>
<li>Frameworks (Vite, Next.js, Angular CLI, NestJS) compile TypeScript for you.</li></ul>
<h2>A first file</h2>`,
      CODE(`
// hello.ts
const message: string = "Hello, TypeScript";
console.log(message);

// After "npx tsc hello.ts" you get hello.js:
const message = "Hello, TypeScript";
console.log(message);`, 'ts'),
    ],
  },
]);

addDocs('typescript', 'TS Types', [
  {
    id: 'ts-simple-types', title: 'TS Simple Types',
    body: [
      `<p>The basic (primitive) types are the same as in JavaScript, written in lower case:</p>
<table><tr><th>Type</th><th>Values</th></tr>
<tr><td><code>string</code></td><td>Text: <code>"hello"</code></td></tr>
<tr><td><code>number</code></td><td>All numbers, integers and decimals: <code>42</code>, <code>3.14</code></td></tr>
<tr><td><code>boolean</code></td><td><code>true</code> / <code>false</code></td></tr>
<tr><td><code>bigint</code></td><td><code>100n</code></td></tr>
<tr><td><code>symbol</code></td><td><code>Symbol("id")</code></td></tr>
<tr><td><code>null</code> / <code>undefined</code></td><td>Each is its own type</td></tr></table>`,
      TRY(`
let firstName: string = "Dylan";
let age: number = 30;
let isActive: boolean = true;
let big: bigint = 9007199254740993n;
console.log(firstName, age, isActive, big);

// @ts-expect-error: Type 'string' is not assignable to type 'number'
age = "thirty";
console.log(typeof age);   // at runtime it changed, because types are removed. TypeScript stops this at compile time.`),
      `<div class="note warn">Don't use the wrapper types <code>String</code>, <code>Number</code> or <code>Boolean</code> (capital letters). Always use the lower-case primitive types.</div>`,
    ],
  },
  {
    id: 'ts-inference', title: 'TS Explicit Types & Inference',
    body: [
      `<p>You can write types <b>explicitly</b>, or let TypeScript <b>infer</b> them from the value. Inference is the preferred style for local variables; explicit types are best for function parameters, return types of exported functions, and public APIs.</p>`,
      TRY(`
let explicit: string = "typed by me";
let inferred = "typed by TypeScript";      // inferred as string
const literal = "fixed";                    // inferred as the literal type "fixed"
const nums = [1, 2, 3];                     // number[]
const user = { id: 1, name: "Ada" };        // { id: number; name: string }

// @ts-expect-error: Type 'number' is not assignable to type 'string'
inferred = 5;

function double(n: number) {                // return type inferred as number
  return n * 2;
}
console.log(explicit, inferred, literal, nums, user, double(4));`),
      `<h2>When inference is not enough</h2>
<p>An empty array or a variable declared without a value needs an annotation: <code>const ids: number[] = []</code>, <code>let result: string | undefined</code>.</p>`,
    ],
  },
  {
    id: 'ts-special-types', title: 'TS Special Types',
    body: [
      `<table><tr><th>Type</th><th>Meaning</th></tr>
<tr><td><code>any</code></td><td>Turns off type checking for the value. Anything goes. <b>Avoid it.</b></td></tr>
<tr><td><code>unknown</code></td><td>Any value, but you must check its type before using it. The safe alternative to <code>any</code>.</td></tr>
<tr><td><code>never</code></td><td>A value that can never exist: functions that always throw, impossible cases.</td></tr>
<tr><td><code>void</code></td><td>A function returns nothing useful.</td></tr>
<tr><td><code>object</code></td><td>Any non-primitive value.</td></tr></table>`,
      TRY(`
let loose: any = 4;
loose = "now a string";
console.log(loose.toFixed);     // no error from TypeScript (any), but it's undefined at runtime

let safe: unknown = JSON.parse('{"name":"Ada"}');
// @ts-expect-error: 'safe' is of type 'unknown'
safe.name;
if (typeof safe === "object" && safe !== null && "name" in safe) {
  console.log("Name:", safe.name);   // narrowed: now allowed
}

function fail(message: string): never {
  throw new Error(message);
}
function log(message: string): void {
  console.log(message);
}
log("void functions return nothing");
try { fail("never returns"); } catch (e) { console.log((e as Error).message); }`),
    ],
  },
  {
    id: 'ts-arrays', title: 'TS Arrays',
    body: [
      `<p>Write array types as <code>type[]</code> or <code>Array&lt;type&gt;</code>. Use <code>readonly</code> to prevent changes.</p>`,
      TRY(`
const names: string[] = ["Dylan", "Ada"];
const ids: Array<number> = [1, 2, 3];
names.push("Grace");
// @ts-expect-error: Argument of type 'number' is not assignable to parameter of type 'string'
names.push(3);

const mixed: (string | number)[] = [1, "two", 3];
const matrix: number[][] = [[1, 2], [3, 4]];

const frozen: readonly string[] = ["a", "b"];
// @ts-expect-error: Property 'push' does not exist on type 'readonly string[]'
frozen.push("c");

const lengths = names.map(n => n.length);   // inferred number[]
console.log(names, ids, mixed, matrix[1][0], lengths);`),
    ],
  },
  {
    id: 'ts-tuples', title: 'TS Tuples',
    body: [
      `<p>A <b>tuple</b> is an array with a fixed length and a known type at each position.</p>`,
      TRY(`
let point: [number, number] = [10, 20];
let entry: [id: number, name: string, active?: boolean] = [1, "Ada"];   // labelled, optional element

// @ts-expect-error: Type 'string' is not assignable to type 'number'
point = [10, "20"];

const [x, y] = point;                       // destructuring keeps the types
console.log(x + y, entry);

function useState<T>(initial: T): [T, (v: T) => void] {
  let value = initial;
  return [value, (v) => { value = v; }];
}
const [count, setCount] = useState(0);
setCount(5);
console.log(count);

const rgb = [255, 128, 0] as const;          // readonly [255, 128, 0]
console.log(rgb.length);`),
      `<div class="note">Use <code>readonly [number, number]</code> to stop <code>push</code> and changes. For more than 2–3 values, an object with named properties is usually clearer.</div>`,
    ],
  },
  {
    id: 'ts-object-types', title: 'TS Object Types',
    body: [
      `<p>Describe the shape of an object by listing its properties and their types. Use <code>?</code> for optional properties and <code>readonly</code> for properties that can't change.</p>`,
      TRY(`
const car: { type: string; model: string; year: number } = {
  type: "Toyota",
  model: "Corolla",
  year: 2009,
};

const person: { readonly id: number; name: string; email?: string } = { id: 1, name: "Ada" };
person.name = "Grace";
// @ts-expect-error: Cannot assign to 'id' because it is a read-only property
person.id = 2;
console.log(person.email ?? "no email");

// @ts-expect-error: Property 'year' is missing
const broken: { type: string; year: number } = { type: "Ford" };

// Index signature: any number of keys of one type
const scores: { [player: string]: number } = {};
scores.ada = 10;
scores.linus = 7;
console.log(car, person, scores);`),
    ],
  },
  {
    id: 'ts-enums', title: 'TS Enums',
    body: [
      `<p>An <code>enum</code> is a named set of constants. Unlike most TypeScript features, enums exist at runtime (they become objects).</p>`,
      TRY(`
enum Direction { Up, Down, Left, Right }          // numeric: 0, 1, 2, 3
enum Status { Active = "ACTIVE", Banned = "BANNED" } // string enum

let move: Direction = Direction.Left;
console.log(move, Direction[move]);                 // numeric enums map both ways
console.log(Status.Active);

function canLogIn(status: Status) {
  return status === Status.Active;
}
console.log(canLogIn(Status.Banned));`),
      `<h2>A common alternative: union types</h2>
<p>Many teams prefer a <b>union of string literals</b> with an <code>as const</code> object. It adds no runtime code (or only a plain object), works with plain strings from JSON, and is compatible with Node's type stripping, which doesn't support enums.</p>`,
      TRY(`
const STATUS = { Active: "ACTIVE", Banned: "BANNED" } as const;
type Status = typeof STATUS[keyof typeof STATUS];   // "ACTIVE" | "BANNED"

function label(s: Status) { return s === "ACTIVE" ? "✓ active" : "✗ banned"; }
console.log(label(STATUS.Active), label("BANNED"));
// @ts-expect-error: Argument of type '"DELETED"' is not assignable
label("DELETED");`),
    ],
  },
  {
    id: 'ts-aliases-interfaces', title: 'TS Type Aliases & Interfaces',
    body: [
      `<p>Give a type a name to reuse it. There are two ways: <code>type</code> aliases and <code>interface</code>s.</p>`,
      TRY(`
type ID = string | number;
type Point = { x: number; y: number };

interface User {
  id: ID;
  name: string;
  email?: string;
}
interface Admin extends User {          // interfaces extend other interfaces
  permissions: string[];
}
type Moderator = User & { area: string };   // types combine with & (intersection)

const admin: Admin = { id: 1, name: "Ada", permissions: ["all"] };
const mod: Moderator = { id: "m-2", name: "Linus", area: "forum" };
const origin: Point = { x: 0, y: 0 };
console.log(admin, mod, origin);`),
      `<h2>type vs interface</h2>
<table><tr><th></th><th><code>interface</code></th><th><code>type</code></th></tr>
<tr><td>Object shapes</td><td>Yes</td><td>Yes</td></tr>
<tr><td>Unions, tuples, primitives, mapped and conditional types</td><td>No</td><td>Yes</td></tr>
<tr><td>Extending</td><td><code>extends</code></td><td><code>&amp;</code></td></tr>
<tr><td>Declaration merging (re-opening)</td><td>Yes</td><td>No</td></tr></table>
<p>A common rule: use <code>interface</code> for object shapes and public APIs, and <code>type</code> for everything else. Be consistent within a project.</p>`,
    ],
  },
  {
    id: 'ts-union-types', title: 'TS Union & Literal Types',
    body: [
      `<p>A <b>union</b> (<code>A | B</code>) means a value can be one of several types. A <b>literal type</b> is one exact value: <code>"GET"</code>, <code>404</code>, <code>true</code>.</p>`,
      TRY(`
function printId(id: number | string) {
  if (typeof id === "string") {
    console.log("ID:", id.toUpperCase());     // here id is a string
  } else {
    console.log("ID:", id.toFixed(0));        // here id is a number
  }
}
printId(101);
printId("abc");

type Method = "GET" | "POST" | "PUT" | "DELETE";
type Size = "sm" | "md" | "lg";
function request(url: string, method: Method = "GET") { return method + " " + url; }
console.log(request("/users"), request("/users", "POST"));
// @ts-expect-error: Argument of type '"PATCH"' is not assignable to parameter of type 'Method'
request("/users", "PATCH");

const size: Size = "md";
console.log(size);`),
      `<p>With a union, you can only use members that exist on <b>every</b> type in the union, until you <b>narrow</b> it (see TS Narrowing).</p>`,
    ],
  },
  {
    id: 'ts-null', title: 'TS Null & Undefined',
    body: [
      `<p>With <code>strictNullChecks</code> (part of <code>strict</code>), <code>null</code> and <code>undefined</code> are separate types. A <code>string</code> can't be <code>null</code> unless you say so: <code>string | null</code>. This prevents the most common JavaScript runtime error.</p>`,
      TRY(`
function findUser(id: number): { name: string } | undefined {
  return id === 1 ? { name: "Ada" } : undefined;
}
const user = findUser(2);
function unsafe() {
  // @ts-expect-error: 'user' is possibly 'undefined' (this would crash at runtime)
  return user.name;
}

console.log(user?.name ?? "not found");      // optional chaining + nullish coalescing
if (user) console.log(user.name);            // narrowing

let middleName: string | null = null;
middleName = "Jane";
console.log(middleName.length);              // narrowed by the assignment

function len(s?: string) { return s?.length ?? 0; }   // optional parameter: string | undefined
console.log(len(), len("abc"));`),
    ],
  },
  {
    id: 'ts-casting', title: 'TS Casting (Type Assertions)',
    body: [
      `<p>A <b>type assertion</b> tells the compiler "trust me, this value is of this type". It doesn't convert or check anything at runtime, so use it only when you know more than the compiler.</p>`,
      TRY(`
const raw: unknown = "hello world";
const length = (raw as string).length;    // assertion with "as"
console.log(length);

// Common real use: DOM elements
// const input = document.getElementById("email") as HTMLInputElement;

// Assertions are checked for plausibility:
// @ts-expect-error: Conversion of type 'string' to type 'number' may be a mistake
const wrong = ("text" as number);

// The non-null assertion operator ! removes null/undefined
const map = new Map<string, number>([["a", 1]]);
const value = map.get("a")!;              // number, not number | undefined
console.log(value + 1);`),
      `<div class="note warn">Assertions hide mistakes. Prefer narrowing (<code>typeof</code>, <code>instanceof</code>, <code>in</code>), type guards, or validating data with a library such as Zod.</div>`,
    ],
  },
]);

addDocs('typescript', 'TS Functions & Classes', [
  {
    id: 'ts-functions', title: 'TS Functions',
    body: [
      `<p>Type the parameters and, optionally, the return value. Parameters can be optional (<code>?</code>), have defaults, or collect the rest.</p>`,
      TRY(`
function add(a: number, b: number): number {
  return a + b;
}
const multiply = (a: number, b: number): number => a * b;

function greet(name: string, greeting?: string) {        // optional
  return (greeting ?? "Hello") + ", " + name;
}
function power(base: number, exp = 2) { return base ** exp; }   // default: type inferred
function sum(...nums: number[]) { return nums.reduce((a, b) => a + b, 0); }

console.log(add(2, 3), multiply(2, 3), greet("Ada"), greet("Ada", "Hi"), power(3), sum(1, 2, 3));

// Function types
type MathOp = (a: number, b: number) => number;
const ops: Record<string, MathOp> = { add, multiply, minus: (a, b) => a - b };
console.log(ops.minus(10, 4));

// @ts-expect-error: Expected 2 arguments, but got 1
add(1);`),
      `<h2>Typing objects as parameters</h2>`,
      TRY(`
function createUser({ name, role = "user" }: { name: string; role?: "user" | "admin" }) {
  return { name, role, createdAt: new Date(0).toISOString() };
}
console.log(createUser({ name: "Ada" }));
console.log(createUser({ name: "Grace", role: "admin" }));`),
    ],
  },
  {
    id: 'ts-classes', title: 'TS Classes',
    body: [
      `<p>TypeScript adds type annotations, <b>access modifiers</b> (<code>public</code>, <code>private</code>, <code>protected</code>), <code>readonly</code> properties, <b>parameter properties</b>, <code>abstract</code> classes and <code>implements</code> to JavaScript classes.</p>`,
      TRY(`
interface Shape {
  area(): number;
}

class Rectangle implements Shape {
  // Parameter properties: declare and assign in one step
  constructor(protected readonly width: number, protected readonly height: number) {}
  area(): number { return this.width * this.height; }
  toString() { return \`Rectangle(\${this.width}x\${this.height})\`; }
}

class Square extends Rectangle {
  constructor(side: number) { super(side, side); }
  override toString() { return \`Square(\${this.width})\`; }
}

class Account {
  private balance = 0;           // TypeScript-only privacy (compile time)
  #pin: string;                  // JavaScript private field (enforced at runtime)
  static count = 0;
  constructor(public owner: string, pin: string) { this.#pin = pin; Account.count++; }
  deposit(amount: number): this { this.balance += amount; return this; }
  get total() { return this.balance; }
}

const sq = new Square(4);
console.log(sq.area(), String(sq));
const acc = new Account("Ada", "1234").deposit(50).deposit(25);
console.log(acc.owner, acc.total, Account.count);
// @ts-expect-error: Property 'balance' is private and only accessible within class 'Account'
acc.balance;`),
      `<h2>Abstract classes</h2>`,
      TRY(`
abstract class Animal {
  constructor(public name: string) {}
  abstract sound(): string;                     // must be implemented by subclasses
  speak() { return \`\${this.name} says \${this.sound()}\`; }
}
class Dog extends Animal { sound() { return "Woof"; } }
console.log(new Dog("Rex").speak());
// @ts-expect-error: Cannot create an instance of an abstract class
new Animal("generic");`),
    ],
  },
]);

addDocs('typescript', 'TS Generics', [
  {
    id: 'ts-generics', title: 'TS Generics',
    body: [
      `<p><b>Generics</b> are type parameters: they let a function, class or type work with many types while keeping the link between input and output types.</p>`,
      TRY(`
function first<T>(items: T[]): T | undefined {
  return items[0];
}
const n = first([1, 2, 3]);          // T inferred as number
const s = first(["a", "b"]);         // T inferred as string
console.log(n, s);

function pair<K, V>(key: K, value: V): [K, V] { return [key, value]; }
console.log(pair("age", 36));

// Generic interface and class
interface ApiResponse<T> { data: T; error: string | null }
const res: ApiResponse<{ id: number }[]> = { data: [{ id: 1 }], error: null };

class Stack<T> {
  private items: T[] = [];
  push(item: T) { this.items.push(item); return this; }
  pop(): T | undefined { return this.items.pop(); }
  get size() { return this.items.length; }
}
const stack = new Stack<string>().push("a").push("b");
// @ts-expect-error: Argument of type 'number' is not assignable to parameter of type 'string'
stack.push(3);
console.log(res.data[0].id, stack.pop(), stack.size);`),
      `<h2>Constraints and defaults</h2>`,
      TRY(`
function longest<T extends { length: number }>(a: T, b: T): T {   // constraint
  return a.length >= b.length ? a : b;
}
console.log(longest("apple", "fig"), longest([1, 2], [1, 2, 3]));
// @ts-expect-error: number has no 'length' property
longest(10, 20);

function getProp<T, K extends keyof T>(obj: T, key: K): T[K] {     // keyof constraint
  return obj[key];
}
const user = { name: "Ada", age: 36 };
const age = getProp(user, "age");     // number
console.log(age);
// @ts-expect-error: '"email"' is not assignable to '"name" | "age"'
getProp(user, "email");

interface Box<T = string> { value: T }   // default type parameter
const b: Box = { value: "default is string" };
console.log(b.value);`),
    ],
  },
  {
    id: 'ts-utility-types', title: 'TS Utility Types',
    body: [
      `<p>TypeScript has built-in generic types that transform other types.</p>
<table><tr><th>Utility</th><th>Result</th></tr>
<tr><td><code>Partial&lt;T&gt;</code></td><td>All properties optional</td></tr>
<tr><td><code>Required&lt;T&gt;</code></td><td>All properties required</td></tr>
<tr><td><code>Readonly&lt;T&gt;</code></td><td>All properties read-only</td></tr>
<tr><td><code>Pick&lt;T, K&gt;</code> / <code>Omit&lt;T, K&gt;</code></td><td>Keep / remove some properties</td></tr>
<tr><td><code>Record&lt;K, V&gt;</code></td><td>An object type with keys <code>K</code> and values <code>V</code></td></tr>
<tr><td><code>Exclude&lt;U, X&gt;</code> / <code>Extract&lt;U, X&gt;</code></td><td>Remove / keep union members</td></tr>
<tr><td><code>NonNullable&lt;T&gt;</code></td><td>Removes <code>null</code> and <code>undefined</code></td></tr>
<tr><td><code>ReturnType&lt;F&gt;</code> / <code>Parameters&lt;F&gt;</code></td><td>A function's return / parameter types</td></tr>
<tr><td><code>Awaited&lt;T&gt;</code></td><td>The resolved type of a Promise</td></tr>
<tr><td><code>InstanceType&lt;C&gt;</code></td><td>The instance type of a class</td></tr></table>`,
      TRY(`
interface User { id: number; name: string; email: string; role: "user" | "admin" }

type UserUpdate = Partial<Omit<User, "id">>;         // everything except id, all optional
function updateUser(id: number, changes: UserUpdate) { return { id, ...changes }; }
console.log(updateUser(1, { name: "Ada L." }));

type UserPreview = Pick<User, "id" | "name">;
const preview: UserPreview = { id: 1, name: "Ada" };

const byRole: Record<User["role"], number> = { user: 10, admin: 2 };
type Lowercase3 = Exclude<"a" | "b" | "c", "c">;        // "a" | "b"
const letter: Lowercase3 = "a";

function makeUser() { return { id: 1, name: "Ada", tags: ["x"] }; }
type Made = ReturnType<typeof makeUser>;                // { id: number; name: string; tags: string[] }
const m: Made = makeUser();

type Data = Awaited<Promise<string[]>>;                   // string[]
const d: Data = ["ok"];

const config: Readonly<{ port: number }> = { port: 8080 };
// @ts-expect-error: Cannot assign to 'port' because it is a read-only property
config.port = 1;
console.log(preview, byRole, letter, m.tags, d);`),
    ],
  },
  {
    id: 'ts-keyof', title: 'TS keyof, typeof & Indexed Access',
    body: [
      `<table><tr><th>Operator</th><th>Gives</th></tr>
<tr><td><code>keyof T</code></td><td>A union of the property names of <code>T</code></td></tr>
<tr><td><code>typeof value</code> (in a type position)</td><td>The type of a variable</td></tr>
<tr><td><code>T["prop"]</code></td><td>The type of one property (indexed access)</td></tr>
<tr><td><code>T[number]</code></td><td>The element type of an array or tuple</td></tr></table>`,
      TRY(`
const defaults = { theme: "dark", fontSize: 14, autosave: true };
type Settings = typeof defaults;                 // { theme: string; fontSize: number; autosave: boolean }
type SettingKey = keyof Settings;                // "theme" | "fontSize" | "autosave"
type FontSize = Settings["fontSize"];            // number

function setSetting<K extends SettingKey>(key: K, value: Settings[K]) {
  return { ...defaults, [key]: value };
}
console.log(setSetting("fontSize", 18));
// @ts-expect-error: Argument of type 'string' is not assignable to parameter of type 'number'
setSetting("fontSize", "large");

const ROLES = ["user", "editor", "admin"] as const;
type Role = typeof ROLES[number];                // "user" | "editor" | "admin"
const r: Role = "editor";
const size: FontSize = 12;
console.log(r, size);`),
    ],
  },
]);
