// TypeScript documentation, part 2: narrowing, advanced types, real projects and reference.
addDocs('typescript', 'TS Narrowing', [
  {
    id: 'ts-narrowing', title: 'TS Narrowing',
    body: [
      `<p><b>Narrowing</b> is how TypeScript works out a more specific type inside a code branch, by following your checks.</p>
<table><tr><th>Check</th><th>Narrows</th></tr>
<tr><td><code>typeof x === "string"</code></td><td>Primitives</td></tr>
<tr><td><code>x instanceof Date</code></td><td>Class instances</td></tr>
<tr><td><code>"swim" in animal</code></td><td>Objects with that property</td></tr>
<tr><td><code>x === null</code>, <code>if (x)</code>, <code>x ?? …</code></td><td>Removes null / undefined</td></tr>
<tr><td><code>Array.isArray(x)</code></td><td>Arrays</td></tr>
<tr><td><code>switch (x.kind)</code></td><td>Discriminated unions</td></tr>
<tr><td>Early <code>return</code> / <code>throw</code></td><td>The rest of the function</td></tr></table>`,
      TRY(`
function format(value: string | number | Date | string[] | null): string {
  if (value === null) return "(empty)";
  if (typeof value === "string") return value.trim();
  if (typeof value === "number") return value.toFixed(2);
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return value.join(", ");                    // only string[] is left
}
console.log(format("  hi  "), format(3.14159), format(new Date(0)), format(["a", "b"]), format(null));

type Fish = { swim: () => string };
type Bird = { fly: () => string };
function move(animal: Fish | Bird) {
  return "swim" in animal ? animal.swim() : animal.fly();
}
console.log(move({ swim: () => "swimming" }), move({ fly: () => "flying" }));`),
    ],
  },
  {
    id: 'ts-type-guards', title: 'TS Type Guards & Assertion Functions',
    body: [
      `<p>A <b>type guard</b> is a function returning <code>value is Type</code>. When it returns true, TypeScript narrows the value. An <b>assertion function</b> (<code>asserts value is Type</code>) throws if the check fails and narrows afterwards.</p>`,
      TRY(`
interface User { id: number; name: string }

function isUser(value: unknown): value is User {
  return typeof value === "object" && value !== null &&
    typeof (value as User).id === "number" && typeof (value as User).name === "string";
}

const data: unknown = JSON.parse('{"id": 1, "name": "Ada"}');
if (isUser(data)) console.log("Welcome,", data.name);

const mixed = [1, null, 2, undefined, 3];
const clean = mixed.filter((n): n is number => n != null);   // number[]
console.log(clean);

function assertDefined<T>(value: T, msg: string): asserts value is NonNullable<T> {
  if (value == null) throw new Error(msg);
}
const port: string | undefined = "8080";
assertDefined(port, "PORT is required");
console.log(Number(port) + 1);              // port is string here`),
      `<div class="note">For data from outside your program (APIs, forms, files), a validation library such as <b>Zod</b> or <b>Valibot</b> checks the data and produces the type in one step.</div>`,
    ],
  },
  {
    id: 'ts-discriminated-unions', title: 'TS Discriminated Unions',
    body: [
      `<p>A <b>discriminated union</b> is a union of object types that share a literal property (the <i>discriminant</i>, often <code>kind</code> or <code>type</code>). Checking it narrows to the right member. It's the standard way to model states, events and results.</p>`,
      TRY(`
type Shape =
  | { kind: "circle"; radius: number }
  | { kind: "square"; size: number }
  | { kind: "rect"; width: number; height: number };

function area(shape: Shape): number {
  switch (shape.kind) {
    case "circle": return Math.PI * shape.radius ** 2;
    case "square": return shape.size ** 2;
    case "rect": return shape.width * shape.height;
    default: {
      const unreachable: never = shape;      // exhaustiveness check
      return unreachable;
    }
  }
}
console.log(area({ kind: "circle", radius: 1 }).toFixed(2), area({ kind: "rect", width: 2, height: 3 }));

type RequestState<T> =
  | { status: "loading" }
  | { status: "error"; error: string }
  | { status: "success"; data: T };

function render(state: RequestState<string[]>) {
  if (state.status === "loading") return "Loading…";
  if (state.status === "error") return "Error: " + state.error;
  return state.data.join(", ");
}
console.log(render({ status: "success", data: ["a", "b"] }), render({ status: "error", error: "404" }));`),
      `<p>If you add a new shape and forget a <code>case</code>, the <code>never</code> assignment fails to compile, so the compiler points to every place you need to update.</p>`,
    ],
  },
]);

addDocs('typescript', 'TS Advanced Types', [
  {
    id: 'ts-template-literal-types', title: 'TS Template Literal Types',
    body: [
      `<p>Template literal types build string types from other string types, using the same syntax as JavaScript template strings.</p>`,
      TRY(`
type Color = "red" | "green";
type Shade = "light" | "dark";
type Theme = \`\${Shade}-\${Color}\`;              // "light-red" | "light-green" | "dark-red" | "dark-green"
const t: Theme = "dark-green";

type EventName<T extends string> = \`on\${Capitalize<T>}\`;
type Handlers = { [E in "click" | "focus" as EventName<E>]: () => void };   // { onClick; onFocus }
const handlers: Handlers = { onClick: () => {}, onFocus: () => {} };

type CssSize = \`\${number}px\` | \`\${number}%\`;
const width: CssSize = "100px";
// @ts-expect-error: Type '"100"' is not assignable to type 'CssSize'
const bad: CssSize = "100";

type Route = \`/users/\${number}\`;
const route: Route = "/users/42";
console.log(t, Object.keys(handlers), width, route);`),
      `<p>Built-in helpers: <code>Uppercase</code>, <code>Lowercase</code>, <code>Capitalize</code> and <code>Uncapitalize</code>.</p>`,
    ],
  },
  {
    id: 'ts-conditional-types', title: 'TS Conditional Types & infer',
    body: [
      `<p>A <b>conditional type</b> chooses a type based on a condition: <code>T extends U ? X : Y</code>. Inside the condition, <code>infer</code> captures part of a type. With a union, conditional types are applied to each member (they <i>distribute</i>).</p>`,
      TRY(`
type IsString<T> = T extends string ? "yes" : "no";
const a: IsString<"hi"> = "yes";
const b: IsString<42> = "no";

type ElementType<T> = T extends (infer U)[] ? U : T;
const e: ElementType<number[]> = 5;            // number

type UnwrapPromise<T> = T extends Promise<infer V> ? V : T;
const v: UnwrapPromise<Promise<{ ok: boolean }>> = { ok: true };

type FirstArg<F> = F extends (first: infer A, ...rest: any[]) => any ? A : never;
const f: FirstArg<(id: number, name: string) => void> = 7;

type NoNull<T> = T extends null | undefined ? never : T;   // distributes over the union
const n: NoNull<string | null | undefined> = "only string";

// Turn distribution off by wrapping both sides in []
type IsUnionArray<T> = [T] extends [any[]] ? true : false;
const flag: IsUnionArray<string[] | number[]> = true;
console.log(a, b, e, v, f, n, flag);`),
      `<p>Many built-in utility types are conditional types: <code>Exclude</code>, <code>Extract</code>, <code>NonNullable</code>, <code>ReturnType</code>, <code>Parameters</code> and <code>Awaited</code>.</p>`,
    ],
  },
  {
    id: 'ts-mapped-types', title: 'TS Mapped Types',
    body: [
      `<p>A <b>mapped type</b> creates a new object type by looping over keys: <code>{ [K in Keys]: Type }</code>. Modifiers <code>readonly</code> and <code>?</code> can be added or removed with <code>+</code>/<code>-</code>, and <code>as</code> renames keys.</p>`,
      TRY(`
interface User { id: number; name: string; email: string }

type MyPartial<T> = { [K in keyof T]?: T[K] };
type MyReadonly<T> = { readonly [K in keyof T]: T[K] };
type Mutable<T> = { -readonly [K in keyof T]: T[K] };
type Nullable<T> = { [K in keyof T]: T[K] | null };
type Getters<T> = { [K in keyof T as \`get\${Capitalize<string & K>}\`]: () => T[K] };
type OnlyStrings<T> = { [K in keyof T as T[K] extends string ? K : never]: T[K] };

const draft: MyPartial<User> = { name: "Ada" };
const nulls: Nullable<User> = { id: 1, name: null, email: null };
const getters: Getters<User> = { getId: () => 1, getName: () => "Ada", getEmail: () => "a@b.test" };
const strings: OnlyStrings<User> = { name: "Ada", email: "a@b.test" };   // no id
const frozen: MyReadonly<User> = { id: 1, name: "Ada", email: "x" };
const editable: Mutable<typeof frozen> = { ...frozen };
editable.name = "Grace";
console.log(draft, nulls, getters.getName(), strings, editable.name);`),
    ],
  },
  {
    id: 'ts-satisfies', title: 'TS satisfies & as const',
    body: [
      `<p><code>as const</code> makes a value deeply <code>readonly</code> with literal types. <code>satisfies</code> (TS 4.9) checks that a value matches a type <b>without</b> widening it, so you keep the precise inferred type.</p>`,
      TRY(`
const routes = {
  home: "/",
  user: "/users/:id",
} satisfies Record<string, string>;
console.log(routes.user.toUpperCase());   // values are checked as strings, and the exact keys are kept
// @ts-expect-error: Property 'about' does not exist
routes.about;

type Color = "red" | "green" | "blue";
const palette = {
  red: [255, 0, 0],
  green: "#00ff00",
} satisfies Partial<Record<Color, string | number[]>>;
console.log(palette.green.toUpperCase(), palette.red.length);   // each property keeps its own type

const config = { env: "prod", retries: 3, hosts: ["a", "b"] } as const;
// config.env has type "prod"; config.hosts is readonly ["a", "b"]
// @ts-expect-error: Cannot assign to 'retries' because it is a read-only property
config.retries = 5;
console.log(config.env, config.hosts.length);`),
      `<p>Compare: <code>const x: Record&lt;string, string&gt; = {…}</code> forgets the exact keys; <code>satisfies</code> keeps them.</p>`,
    ],
  },
  {
    id: 'ts-overloads', title: 'TS Function Overloads',
    body: [
      `<p><b>Overloads</b> give one function several call signatures. The implementation signature underneath must handle all of them, but isn't visible to callers.</p>`,
      TRY(`
function parse(input: string): number;
function parse(input: string[]): number[];
function parse(input: string | string[]): number | number[] {
  return Array.isArray(input) ? input.map(Number) : Number(input);
}
const one = parse("42");          // number
const many = parse(["1", "2"]);   // number[]
console.log(one + 1, many);

// Often a generic or a union is simpler than overloads:
function wrap<T>(value: T): T[] { return [value]; }
console.log(wrap("x"), wrap(1));`),
    ],
  },
  {
    id: 'ts-index-signatures', title: 'TS Index Signatures & Records',
    body: [
      `<p>Use an <b>index signature</b> or <code>Record</code> for objects used as dictionaries, where the keys aren't known ahead of time.</p>`,
      TRY(`
const stock: Record<string, number> = { apples: 5 };
stock.pears = 3;

interface Headers { [name: string]: string; "content-type": string }
const h: Headers = { "content-type": "application/json", accept: "*/*" };

// With noUncheckedIndexedAccess, dictionary lookups include undefined (recommended)
const price: number | undefined = stock["kiwis"];
console.log(price ?? "not in stock");

// A Map is often a better dictionary
const visits = new Map<string, number>();
visits.set("/home", (visits.get("/home") ?? 0) + 1);
console.log(stock, h, Object.fromEntries(visits));`),
    ],
  },
]);

addDocs('typescript', 'TS Async & Errors', [
  {
    id: 'ts-async', title: 'TS Async & Promises',
    body: [
      `<p>An <code>async</code> function always returns <code>Promise&lt;T&gt;</code>. Annotate API results with a type, because <code>response.json()</code> returns <code>any</code>.</p>`,
      TRY(`
interface Todo { id: number; title: string; done: boolean }

const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

async function fetchTodos(): Promise<Todo[]> {
  await wait(10);   // pretend this is: const res = await fetch("/api/todos"); return res.json() as Promise<Todo[]>;
  return [{ id: 1, title: "Learn TypeScript", done: false }];
}

async function main() {
  const todos = await fetchTodos();            // Todo[]
  const titles = todos.map(t => t.title);
  const [a, b] = await Promise.all([fetchTodos(), wait(5).then(() => 42)]);   // [Todo[], number]
  console.log(titles, a.length, b);
}
main();

type Result = Awaited<ReturnType<typeof fetchTodos>>;   // Todo[]
const sample: Result = [];
console.log(sample.length);`),
    ],
  },
  {
    id: 'ts-errors', title: 'TS Error Handling',
    body: [
      `<p>In a <code>catch</code> block the error is <code>unknown</code> (with <code>strict</code>), because anything can be thrown. Narrow it before using it.</p>`,
      TRY(`
class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "HttpError";
  }
}

function risky(n: number) {
  if (n === 1) throw new HttpError(404, "Not found");
  if (n === 2) throw "a plain string";
  return "ok";
}

for (const n of [0, 1, 2]) {
  try {
    console.log(risky(n));
  } catch (err) {
    if (err instanceof HttpError) console.log(err.status, err.message);
    else if (err instanceof Error) console.log(err.message);
    else console.log("Unknown error:", String(err));
  }
}

// A Result type makes errors part of the signature
type Result<T, E = string> = { ok: true; value: T } | { ok: false; error: E };
function safeDivide(a: number, b: number): Result<number> {
  return b === 0 ? { ok: false, error: "division by zero" } : { ok: true, value: a / b };
}
const r = safeDivide(1, 0);
console.log(r.ok ? r.value : r.error);`),
    ],
  },
]);

addDocs('typescript', 'TS in Projects', [
  {
    id: 'ts-modules', title: 'TS Modules & Namespaces',
    body: [
      `<p>TypeScript uses standard ES modules. Use <code>import type</code> for imports that are only types: they're removed from the output completely.</p>`,
      CODE(`
// user.ts
export interface User { id: number; name: string }
export function createUser(name: string): User { return { id: Date.now(), name }; }
export default class UserService { /* … */ }

// app.ts
import UserService, { createUser } from "./user.js";   // ".js" even for .ts files with NodeNext
import type { User } from "./user.js";                // type-only import
const u: User = createUser("Ada");`, 'ts'),
      `<h2>Namespaces</h2>
<p><code>namespace</code> is an older way to group code. Today, use ES modules instead. Namespaces are mostly seen in older declaration files.</p>`,
      CODE(`
namespace Geometry {
  export const PI = 3.14;
  export function area(r: number) { return PI * r * r; }
}
Geometry.area(2);`, 'ts'),
    ],
  },
  {
    id: 'ts-declaration-files', title: 'TS Declaration Files (.d.ts)',
    body: [
      `<p>A <code>.d.ts</code> file contains <b>only types</b>. It describes JavaScript code (libraries, globals, assets) so TypeScript can check how you use it.</p>
<ul><li>Many packages ship their own types (in <code>package.json</code>: <code>"types"</code>).</li>
<li>Community types live in <b>DefinitelyTyped</b>: <code>npm install -D @types/node @types/express</code>.</li>
<li>Generate declarations from your own TypeScript with <code>"declaration": true</code>.</li></ul>`,
      CODE(`
// types/globals.d.ts
declare const __APP_VERSION__: string;          // a global injected by the bundler

declare module "*.svg" {                        // importing non-code files
  const url: string;
  export default url;
}

declare module "legacy-lib" {                   // an untyped JavaScript package
  export function slugify(text: string): string;
}

// Extending a library's types (module augmentation)
import "express";
declare module "express" {
  interface Request { user?: { id: string } }
}

declare global {                                // adding to the global scope from a module
  interface Window { analytics?: { track(event: string): void } }
}`, 'ts'),
    ],
  },
  {
    id: 'ts-config', title: 'TS Configuration (tsconfig.json)',
    body: [
      `<p><code>tsconfig.json</code> marks the project root and holds the compiler options.</p>`,
      CODE(`
{
  "compilerOptions": {
    "target": "ES2022",                  // JavaScript version to output
    "module": "NodeNext",                // module system (ESNext + "moduleResolution": "Bundler" for Vite/webpack)
    "lib": ["ES2023", "DOM"],            // built-in type definitions
    "strict": true,                      // all strict checks: always turn this on
    "noUncheckedIndexedAccess": true,    // arr[i] and dict[key] may be undefined
    "exactOptionalPropertyTypes": true,
    "noImplicitOverride": true,
    "outDir": "dist",
    "rootDir": "src",
    "declaration": true,                 // emit .d.ts files (for libraries)
    "sourceMap": true,
    "esModuleInterop": true,
    "skipLibCheck": true,                // skip type-checking node_modules declarations
    "isolatedModules": true,             // each file can be compiled alone (needed by esbuild, SWC, Babel)
    "verbatimModuleSyntax": true,        // keep import/export exactly as written
    "paths": { "@/*": ["./src/*"] }      // import aliases
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist"]
}`, 'json'),
    ],
  },
  {
    id: 'ts-strict', title: 'TS Strict Mode',
    body: [
      `<p><code>"strict": true</code> turns on a family of checks. New projects should always use it.</p>
<table><tr><th>Option</th><th>Effect</th></tr>
<tr><td><code>noImplicitAny</code></td><td>Error when a type can't be inferred and would silently be <code>any</code></td></tr>
<tr><td><code>strictNullChecks</code></td><td><code>null</code>/<code>undefined</code> must be handled explicitly</td></tr>
<tr><td><code>strictFunctionTypes</code></td><td>Function parameters are checked contravariantly</td></tr>
<tr><td><code>strictBindCallApply</code></td><td>Checks the arguments of <code>bind</code>, <code>call</code>, <code>apply</code></td></tr>
<tr><td><code>strictPropertyInitialization</code></td><td>Class properties must be set in the constructor</td></tr>
<tr><td><code>noImplicitThis</code></td><td>Error when <code>this</code> would be <code>any</code></td></tr>
<tr><td><code>useUnknownInCatchVariables</code></td><td>Catch variables are <code>unknown</code></td></tr>
<tr><td><code>alwaysStrict</code></td><td>Emits <code>"use strict"</code></td></tr></table>`,
      TRY(`
class Profile {
  name: string;
  // @ts-expect-error: Property 'bio' has no initializer and is not definitely assigned in the constructor
  bio: string;
  nickname?: string;          // optional: fine
  constructor(name: string) { this.name = name; }
}
console.log(new Profile("Ada").name);

// @ts-expect-error: Parameter 'x' implicitly has an 'any' type
function noType(x) { return x; }
console.log(noType(1));`),
    ],
  },
  {
    id: 'ts-decorators', title: 'TS Decorators',
    body: [
      `<p><b>Decorators</b> are functions written as <code>@name</code> that wrap or annotate classes and class members. TypeScript 5 supports the standard ECMAScript decorators. Angular and NestJS use the older "experimental" decorators (<code>"experimentalDecorators": true</code>).</p>`,
      CODE(`
// Standard decorator (TypeScript 5+)
function logged<This, Args extends unknown[], R>(
  target: (this: This, ...args: Args) => R,
  context: ClassMethodDecoratorContext<This, (this: This, ...args: Args) => R>,
) {
  return function (this: This, ...args: Args): R {
    console.log(\`Calling \${String(context.name)}\`, args);
    return target.call(this, ...args);
  };
}

class Calculator {
  @logged
  add(a: number, b: number) { return a + b; }
}
new Calculator().add(2, 3);   // logs: Calling add [2, 3]

// Angular (experimental decorators)
@Component({ selector: "app-root", template: "<h1>{{ title }}</h1>" })
export class AppComponent { title = "Hello"; }`, 'ts'),
    ],
  },
  {
    id: 'ts-react', title: 'TS with React',
    body: [
      `<p>Type component props with an interface or type, and let hooks infer as much as possible.</p>`,
      CODE(`
import { useState, type ReactNode, type ChangeEvent } from "react";

interface ButtonProps {
  variant?: "primary" | "ghost";
  onClick: () => void;
  children: ReactNode;
}
export function Button({ variant = "primary", onClick, children }: ButtonProps) {
  return <button className={variant} onClick={onClick}>{children}</button>;
}

interface User { id: number; name: string }
export function UserSearch({ users }: { users: User[] }) {
  const [query, setQuery] = useState("");                 // string (inferred)
  const [selected, setSelected] = useState<User | null>(null);
  const onChange = (e: ChangeEvent<HTMLInputElement>) => setQuery(e.target.value);
  const results = users.filter(u => u.name.toLowerCase().includes(query.toLowerCase()));
  return (
    <>
      <input value={query} onChange={onChange} />
      {results.map(u => <p key={u.id} onClick={() => setSelected(u)}>{u.name}</p>)}
      {selected && <b>{selected.name}</b>}
    </>
  );
}

// Extending native element props
type InputProps = React.ComponentProps<"input"> & { label: string };`, 'tsx'),
    ],
  },
  {
    id: 'ts-node', title: 'TS with Node.js & Express',
    body: [
      `<p>Install the Node types (<code>npm i -D @types/node</code>) and type your request handlers.</p>`,
      CODE(`
import express, { type Request, type Response, type NextFunction } from "express";

interface CreateUserBody { name: string; email: string }
interface UserParams { id: string }

const app = express();
app.use(express.json());

app.get("/users/:id", (req: Request<UserParams>, res: Response) => {
  const id = Number(req.params.id);
  res.json({ id });
});

app.post("/users", (req: Request<{}, {}, CreateUserBody>, res: Response) => {
  const { name, email } = req.body;   // typed (but validate it at runtime, e.g. with Zod)
  res.status(201).json({ name, email });
});

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  res.status(500).json({ error: err.message });
});

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => console.log(\`Listening on \${port}\`));`, 'ts'),
    ],
  },
  {
    id: 'ts-migrating', title: 'Migrating from JavaScript',
    body: [
      `<ol><li>Add <code>tsconfig.json</code> with <code>"allowJs": true</code> and <code>"checkJs": false</code>, so TypeScript and JavaScript files work side by side.</li>
<li>Rename files from <code>.js</code> to <code>.ts</code> one at a time, starting with the leaves (utilities, models).</li>
<li>Add types to function parameters and shared data models first. Install <code>@types/*</code> packages.</li>
<li>Start with <code>"strict": false</code> if needed, then enable strict checks one by one (<code>noImplicitAny</code>, then <code>strictNullChecks</code>).</li>
<li>Replace <code>any</code> step by step; use <code>unknown</code> for data you haven't validated yet.</li>
<li>Run <code>tsc --noEmit</code> in CI so new type errors can't be merged.</li></ol>
<p>You can also type-check plain JavaScript with JSDoc comments and <code>// @ts-check</code> at the top of a file.</p>`,
      CODE(`
// @ts-check
/** @param {number} price @param {number} [tax] @returns {number} */
function total(price, tax = 0.2) { return price * (1 + tax); }
total("10");   // error: Argument of type 'string' is not assignable to parameter of type 'number'`, 'js'),
    ],
  },
]);

addDocs('typescript', 'TS Best Practices', [
  {
    id: 'ts-best-practices', title: 'TS Best Practices',
    body: [
      `<ul><li>Turn on <code>strict</code> (and <code>noUncheckedIndexedAccess</code>).</li>
<li>Avoid <code>any</code>. Use <code>unknown</code> and narrow, or a generic.</li>
<li>Let TypeScript infer local variables; annotate function parameters, public return types and exported APIs.</li>
<li>Model states with discriminated unions instead of many optional flags, and use <code>never</code> for exhaustive checks.</li>
<li>Prefer union literal types (or <code>as const</code> objects) to enums in most code.</li>
<li>Validate external data at the boundary (Zod, Valibot), then trust the types inside.</li>
<li>Avoid type assertions (<code>as</code>) and the non-null <code>!</code> operator, except where you really know better.</li>
<li>Derive types instead of repeating them: <code>typeof</code>, <code>keyof</code>, <code>ReturnType</code>, <code>Pick</code>, <code>Omit</code>.</li>
<li>Use <code>readonly</code> for data that shouldn't change, and <code>import type</code> for type-only imports.</li>
<li>Keep types simple: a readable type is better than a clever one.</li></ul>`,
      TRY(`
// Derive types from a single source of truth
const PLANS = { free: { price: 0, seats: 1 }, team: { price: 12, seats: 10 } } as const;
type Plan = keyof typeof PLANS;                         // "free" | "team"
type PlanInfo = (typeof PLANS)[Plan];

function seatsFor(plan: Plan): number { return PLANS[plan].seats; }
const info: PlanInfo = PLANS.team;
console.log(seatsFor("team"), info.price);`),
    ],
  },
  {
    id: 'ts-mistakes', title: 'TS Common Mistakes',
    body: [
      `<ul><li><b>Thinking types exist at runtime</b>: you can't check <code>if (x instanceof MyInterface)</code>. Interfaces disappear when compiled.</li>
<li><b>Trusting <code>as</code> casts</b> for API data: <code>await res.json() as User</code> checks nothing.</li>
<li><b>Using <code>any</code></b> to silence errors, which spreads through the code.</li>
<li><b>Using <code>Object</code>, <code>{}</code>, <code>Function</code> or <code>String</code></b> as types. Use <code>object</code>, <code>Record&lt;string, unknown&gt;</code>, a specific function type, or <code>string</code>.</li>
<li><b>Forgetting that <code>?</code> adds <code>undefined</code></b>.</li>
<li><b>Overusing enums and namespaces</b> instead of unions and modules.</li>
<li><b>Over-engineering types</b> that nobody can read.</li></ul>`,
      TRY(`
interface Cat { meow(): string }
const pet: unknown = { meow: () => "Meow" };

// No runtime interfaces: check the shape instead
function isCat(x: unknown): x is Cat {
  return typeof x === "object" && x !== null && typeof (x as Cat).meow === "function";
}
console.log(isCat(pet) ? pet.meow() : "not a cat");

// An "as" cast does not convert anything
const fromApi: unknown = { id: "42" };
const user = fromApi as { id: number };
console.log(typeof user.id, "← still a string at runtime!");`),
    ],
  },
  {
    id: 'ts-versions', title: 'TS Versions',
    body: [
      `<table><tr><th>Version</th><th>Notable features</th></tr>
<tr><td>2.0–2.8</td><td><code>strictNullChecks</code>, <code>never</code>, <code>keyof</code>, mapped types, conditional types and <code>infer</code></td></tr>
<tr><td>3.0–3.8</td><td><code>unknown</code>, tuples in rest parameters, <code>as const</code>, optional chaining and <code>??</code>, assertion functions, <code>import type</code>, <code>#private</code> fields</td></tr>
<tr><td>4.0–4.1</td><td>Variadic and labelled tuple types, template literal types, key remapping with <code>as</code></td></tr>
<tr><td>4.4–4.9</td><td><code>useUnknownInCatchVariables</code>, <code>exactOptionalPropertyTypes</code>, <code>Awaited</code>, <code>satisfies</code>, <code>override</code></td></tr>
<tr><td>5.0</td><td>Standard decorators, <code>const</code> type parameters, <code>--moduleResolution bundler</code>, <code>verbatimModuleSyntax</code></td></tr>
<tr><td>5.2–5.4</td><td><code>using</code> declarations (explicit resource management), <code>NoInfer</code>, better narrowing in closures</td></tr>
<tr><td>5.5–5.9</td><td>Inferred type predicates, isolated declarations, <code>--erasableSyntaxOnly</code> (for Node's type stripping), faster builds</td></tr>
<tr><td>7.0 (preview)</td><td>The compiler ported to Go ("Project Corsa"): about 10× faster type-checking</td></tr></table>`,
      TRY(`
// TS 5.5: inferred type predicates. filter() now narrows without an explicit "n is number"
const values = [1, null, 2, undefined, 3].filter(n => n != null);   // number[]
console.log(values.map(n => n * 10));

// TS 5.0: const type parameters keep literal types
function routes<const T extends readonly string[]>(paths: T) { return paths; }
const r = routes(["/home", "/about"]);   // readonly ["/home", "/about"]
console.log(r[1]);`),
    ],
  },
]);

addDocs('typescript', 'TS References', [
  {
    id: 'ts-ref-types', title: 'Type Syntax Reference',
    body: [
      `<table><tr><th>Syntax</th><th>Meaning</th></tr>
<tr><td><code>let x: T</code></td><td>Annotation</td></tr>
<tr><td><code>A | B</code> / <code>A &amp; B</code></td><td>Union / intersection</td></tr>
<tr><td><code>"a" | "b"</code></td><td>Literal union</td></tr>
<tr><td><code>T[]</code>, <code>[A, B]</code>, <code>readonly T[]</code></td><td>Array, tuple, read-only array</td></tr>
<tr><td><code>{ a: T; b?: U; readonly c: V }</code></td><td>Object type</td></tr>
<tr><td><code>{ [key: string]: T }</code></td><td>Index signature</td></tr>
<tr><td><code>(a: A) =&gt; R</code></td><td>Function type</td></tr>
<tr><td><code>new (...args: any[]) =&gt; T</code></td><td>Constructor type</td></tr>
<tr><td><code>&lt;T&gt;</code>, <code>&lt;T extends U = D&gt;</code></td><td>Generic, with constraint and default</td></tr>
<tr><td><code>keyof T</code>, <code>typeof x</code>, <code>T[K]</code></td><td>Keys, type of a value, indexed access</td></tr>
<tr><td><code>T extends U ? X : Y</code>, <code>infer</code></td><td>Conditional type</td></tr>
<tr><td><code>{ [K in keyof T]: … }</code></td><td>Mapped type</td></tr>
<tr><td><code>\`prefix-\${T}\`</code></td><td>Template literal type</td></tr>
<tr><td><code>x as T</code>, <code>x!</code>, <code>x satisfies T</code></td><td>Assertion, non-null assertion, satisfies</td></tr>
<tr><td><code>value is T</code>, <code>asserts value is T</code></td><td>Type predicate, assertion function</td></tr></table>`,
    ],
  },
  {
    id: 'ts-ref-utility', title: 'Utility Types Reference',
    body: [
      `<table><tr><th>Type</th><th>Description</th></tr>
<tr><td><code>Partial&lt;T&gt;</code>, <code>Required&lt;T&gt;</code>, <code>Readonly&lt;T&gt;</code></td><td>Change property modifiers</td></tr>
<tr><td><code>Pick&lt;T, K&gt;</code>, <code>Omit&lt;T, K&gt;</code></td><td>Select or drop properties</td></tr>
<tr><td><code>Record&lt;K, V&gt;</code></td><td>Dictionary type</td></tr>
<tr><td><code>Exclude&lt;U, E&gt;</code>, <code>Extract&lt;U, E&gt;</code>, <code>NonNullable&lt;T&gt;</code></td><td>Filter unions</td></tr>
<tr><td><code>ReturnType&lt;F&gt;</code>, <code>Parameters&lt;F&gt;</code></td><td>Function types</td></tr>
<tr><td><code>ConstructorParameters&lt;C&gt;</code>, <code>InstanceType&lt;C&gt;</code></td><td>Class types</td></tr>
<tr><td><code>Awaited&lt;T&gt;</code></td><td>Unwraps Promises</td></tr>
<tr><td><code>ThisParameterType&lt;F&gt;</code>, <code>OmitThisParameter&lt;F&gt;</code>, <code>ThisType&lt;T&gt;</code></td><td>Work with <code>this</code></td></tr>
<tr><td><code>NoInfer&lt;T&gt;</code></td><td>Blocks inference from a position (TS 5.4)</td></tr>
<tr><td><code>Uppercase</code>, <code>Lowercase</code>, <code>Capitalize</code>, <code>Uncapitalize</code></td><td>String literal types</td></tr></table>`,
      TRY(`
class Point { constructor(public x: number, public y: number) {} }
type Args = ConstructorParameters<typeof Point>;   // [x: number, y: number]
type P = InstanceType<typeof Point>;               // Point
const args: Args = [1, 2];
const p: P = new Point(...args);

function greet(name: string, excited: boolean) { return name + (excited ? "!" : "."); }
type GreetParams = Parameters<typeof greet>;      // [name: string, excited: boolean]
const call: GreetParams = ["Ada", true];
console.log(p, greet(...call));`),
    ],
  },
]);
