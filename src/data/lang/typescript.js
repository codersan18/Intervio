// TypeScript: full course.
addQuiz('ts-types', [
  Q('Is this a type error?', ['Yes — age must be a number', 'No', 'Only at runtime', 'Only in strict mode'], 0, 'The object literal does not match the User interface.', 'interface User { name: string; age: number }\nconst u: User = { name: "Ada", age: "36" };'),
  Q('What does `role?: string` mean in an interface?', ['role is required', 'role is optional (string | undefined)', 'role is private', 'role is readonly'], 1, 'The ? marks optional properties.'),
  Q('What type does TypeScript infer for `let x = 5`?', ['any', 'number', '5', 'unknown'], 1, 'With const x = 5 it infers the literal type 5.'),
  Q('What happens to types when TypeScript compiles?', ['They become runtime checks', 'They are erased — output is plain JavaScript', 'They become comments', 'They are sent to the browser'], 1, 'Validate external data at runtime yourself.'),
]);
addQuiz('ts-generics', [
  Q('What is T in function first<T>(arr: T[]): T?', ['A specific class', 'A type parameter filled in by the caller', 'A string literal', 'any'], 1, 'TypeScript infers T from the argument.'),
  Q('What is Partial<User>?', ['User with all properties optional', 'Half the properties', 'A readonly User', 'User without methods'], 0, 'Required<T> is the opposite.'),
  Q('Which utility type removes properties?', ['Pick', 'Omit', 'Record', 'Exclude'], 1, 'Omit<User, "password">.'),
  Q('How do you constrain T to objects with a length?', ['<T: length>', '<T extends { length: number }>', '<T implements length>', '<T = length>'], 1, 'extends adds a constraint.'),
]);
addQuiz('ts-narrowing', [
  Q('Inside `if (typeof x === "string")`, what is x?', ['string | number', 'string', 'unknown', 'never'], 1, 'typeof checks narrow the union.'),
  Q('What is a discriminated union?', ['A union of strings', 'Object types sharing a literal field (like kind) used to tell them apart', 'An enum', 'A class hierarchy'], 1, 'switch (s.kind) narrows each case.'),
  Q('Which operator narrows by checking a property exists?', ['typeof', 'in', 'keyof', 'as'], 1, '"swim" in animal.'),
  Q('Does this compile with strict null checks?', ['Yes', 'No — name may be undefined', 'Only with any', 'Only at runtime'], 1, 'Use name?.toUpperCase() or check first.', 'function f(name?: string) { return name.toUpperCase(); }'),
]);

addLessons('typescript', [
  {
    id: 'ts-functions', title: 'Typing functions',
    body: `<p>Annotate parameters and return types: <code>function area(w: number, h: number): number</code>. Optional parameters use <code>?</code>, defaults use <code>=</code>, rest parameters use <code>...nums: number[]</code>.</p>
<p>Function <b>types</b> describe callbacks: <code>type Predicate = (n: number) =&gt; boolean</code>. Return <code>void</code> when nothing is returned.</p>
<p><b>Overloads</b> declare several call signatures for one implementation.</p>`,
    code: `type Op = (a: number, b: number) => number;
const ops: Record<string, Op> = { add: (a, b) => a + b, mul: (a, b) => a * b };

function greet(name: string, greeting = "Hello", punct?: string): string {
  return greeting + ", " + name + (punct ?? "!");
}
console.log(ops.add(2, 3), ops.mul(2, 3));
console.log(greet("Ada"), greet("Linus", "Hi", "."));`,
    exercise: EX('Write <code>applyAll(n: number, fns: Array&lt;(x: number) =&gt; number&gt;): number</code> that passes <code>n</code> through every function in order. Print the result for <code>n = 3</code> with "add 1", "double", "square".',
      `function applyAll(n: number, fns: Array<(x: number) => number>): number {
  // your code here
}

console.log(applyAll(3, [x => x + 1, x => x * 2, x => x * x]));
`,
      `function applyAll(n: number, fns: Array<(x: number) => number>): number {
  return fns.reduce((acc, fn) => fn(acc), n);
}

console.log(applyAll(3, [x => x + 1, x => x * 2, x => x * x]));`, '64'),
    quiz: [
      Q('What does `: void` mean as a return type?', ['Returns null', 'The function returns no meaningful value', 'Returns undefined only in strict', 'Never returns'], 1, 'never means it never returns (throws or loops forever).'),
      Q('How do you type a callback that takes a string and returns nothing?', ['(s: string) => void', 'function(string)', 'Callback<string>', 'string => null'], 0, 'Arrow-style function types.'),
      Q('Is this call allowed?', ['Yes', 'No — 2 arguments expected', 'Only with any', 'Only at runtime'], 1, 'Missing required parameter.', 'function area(w: number, h: number) { return w * h; }\narea(5);'),
      Q('What type is `nums` in function sum(...nums: number[])?', ['number', 'number[]', 'any[]', 'arguments'], 1, 'Rest parameters are arrays.'),
    ],
  },
  {
    id: 'ts-classes', title: 'Classes, access modifiers & interfaces',
    body: `<p>TypeScript classes add <code>public</code> (default), <code>private</code>, <code>protected</code> and <code>readonly</code> modifiers. <b>Parameter properties</b> declare and assign fields in one go: <code>constructor(private name: string) {}</code>.</p>
<p>A class can <code>implements</code> an interface (a contract it must fulfil). <code>abstract</code> classes can't be instantiated and may declare abstract methods subclasses must implement.</p>
<p>Note: <code>private</code> is checked only at compile time; JavaScript <code>#private</code> fields are private at runtime too.</p>`,
    code: `interface Shape { area(): number; }

abstract class Base implements Shape {
  constructor(public readonly name: string) {}
  abstract area(): number;
  describe(): string { return this.name + ": " + this.area().toFixed(1); }
}
class Circle extends Base {
  constructor(private r: number) { super("circle"); }
  area() { return Math.PI * this.r ** 2; }
}
console.log(new Circle(2).describe());`,
    exercise: EX('Create a class <code>Account</code> with a <code>private balance</code> (start 0), <code>deposit(amount: number): void</code>, <code>withdraw(amount: number): boolean</code> (returns false and changes nothing if funds are insufficient) and <code>getBalance(): number</code>. Run the given calls.',
      `// your class here

const acc = new Account();
acc.deposit(100);
console.log(acc.withdraw(30), acc.withdraw(100), acc.getBalance());
`,
      `class Account {
  private balance = 0;
  deposit(amount: number): void { this.balance += amount; }
  withdraw(amount: number): boolean {
    if (amount > this.balance) return false;
    this.balance -= amount;
    return true;
  }
  getBalance(): number { return this.balance; }
}

const acc = new Account();
acc.deposit(100);
console.log(acc.withdraw(30), acc.withdraw(100), acc.getBalance());`, 'true false 70'),
    quiz: [
      Q('What does `constructor(private name: string) {}` do?', ['Nothing', 'Declares a private field name and assigns the argument to it', 'Makes the class private', 'Creates a getter'], 1, 'Parameter properties save boilerplate.'),
      Q('Can you write new Base() for an abstract class Base?', ['Yes', 'No', 'Only with no arguments', 'Only in tests'], 1, 'Abstract classes must be extended.'),
      Q('Is a TypeScript private field hidden at runtime?', ['Yes', 'No — it is a compile-time check; use #field for runtime privacy', 'Only in Node', 'Only when frozen'], 1, 'The emitted JavaScript is an ordinary property.'),
      Q('Does this compile?', ['Yes', 'No — id is readonly', 'Only outside the class', 'Only with let'], 1, 'readonly fields can only be set in the declaration or constructor.', 'class User { readonly id = 1; }\nconst u = new User();\nu.id = 2;'),
    ],
  },
  {
    id: 'ts-literal-types', title: 'Literal types, enums & as const',
    body: `<p><b>Literal types</b> restrict a value to exact options: <code>type Status = "active" | "suspended" | "deleted"</code>. Most teams prefer these string unions over <code>enum</code> because they have no runtime cost.</p>
<p><code>as const</code> makes a value deeply readonly with literal types, so you can derive a union from data: <code>const ROLES = ["admin", "user"] as const; type Role = typeof ROLES[number];</code></p>
<p><code>enum</code> creates a real runtime object; numeric enums are auto-numbered from 0.</p>`,
    code: `const ROLES = ["admin", "editor", "viewer"] as const;
type Role = typeof ROLES[number];   // "admin" | "editor" | "viewer"

function canEdit(role: Role): boolean {
  return role === "admin" || role === "editor";
}
enum Direction { Up, Down }
console.log(ROLES.map(canEdit), Direction.Down, Direction[0]);`,
    exercise: EX('Define <code>type Level = "debug" | "info" | "error"</code> and a <code>const WEIGHT: Record&lt;Level, number&gt;</code> of 0, 1, 2. Write <code>shouldLog(level: Level, min: Level): boolean</code> and print the results for the three calls.',
      `// your types and function here

console.log(shouldLog("error", "info"), shouldLog("debug", "info"), shouldLog("info", "info"));
`,
      `type Level = "debug" | "info" | "error";
const WEIGHT: Record<Level, number> = { debug: 0, info: 1, error: 2 };

function shouldLog(level: Level, min: Level): boolean {
  return WEIGHT[level] >= WEIGHT[min];
}

console.log(shouldLog("error", "info"), shouldLog("debug", "info"), shouldLog("info", "info"));`, 'true false true'),
    quiz: [
      Q('Does this compile?', ['Yes', 'No — "pending" is not assignable to Status', 'Only at runtime', 'Only with enums'], 1, 'Literal unions catch typos.', 'type Status = "active" | "deleted";\nconst s: Status = "pending";'),
      Q('What does `as const` do to an array literal?', ['Copies it', 'Makes it readonly with literal element types', 'Converts it to an enum', 'Freezes it at runtime'], 1, 'It is compile-time only (no Object.freeze).'),
      Q('What is Direction.Up in `enum Direction { Up, Down }`?', ['"Up"', '0', '1', 'undefined'], 1, 'Numeric enums start at 0.'),
      Q('Why do many teams prefer string unions to enums?', ['Enums are deprecated', 'Unions add no runtime code and work naturally with JSON strings', 'Unions are faster at runtime', 'Enums cannot be exported'], 1, 'Both are valid; unions are simpler.'),
    ],
  },
  {
    id: 'ts-mapped-types', title: 'keyof, indexed & mapped types',
    body: `<p><code>keyof T</code> is the union of T’s property names. <b>Indexed access</b> <code>T["name"]</code> is the type of one property. Together they type-check generic property access: <code>function get&lt;T, K extends keyof T&gt;(obj: T, key: K): T[K]</code>.</p>
<p><b>Mapped types</b> transform every property: <code>{ [K in keyof T]: T[K] | null }</code>. That is how <code>Partial</code>, <code>Readonly</code> and <code>Record</code> are built. <b>Conditional types</b> (<code>T extends string ? "s" : "n"</code>) choose types based on other types.</p>`,
    code: `interface User { id: number; name: string; email: string }

function pluck<T, K extends keyof T>(items: T[], key: K): T[K][] {
  return items.map(i => i[key]);
}
type Nullable<T> = { [K in keyof T]: T[K] | null };
const draft: Nullable<User> = { id: 1, name: null, email: null };

const users: User[] = [{ id: 1, name: "Ada", email: "a@x.io" }, { id: 2, name: "Alan", email: "t@x.io" }];
console.log(pluck(users, "name"), draft.name);`,
    exercise: EX('Write <code>pick&lt;T, K extends keyof T&gt;(obj: T, keys: K[]): Pick&lt;T, K&gt;</code> that returns a new object with only those keys. Print the result for the given product.',
      `function pick<T, K extends keyof T>(obj: T, keys: K[]): Pick<T, K> {
  // your code here
}

const product = { id: 7, title: "Desk", price: 120, stock: 3 };
console.log(pick(product, ["title", "price"]));
`,
      `function pick<T, K extends keyof T>(obj: T, keys: K[]): Pick<T, K> {
  const out = {} as Pick<T, K>;
  for (const k of keys) out[k] = obj[k];
  return out;
}

const product = { id: 7, title: "Desk", price: 120, stock: 3 };
console.log(pick(product, ["title", "price"]));`, '{"title":"Desk","price":120}'),
    quiz: [
      Q('For interface P { x: number; y: string }, what is keyof P?', ['"x" | "y"', 'number | string', 'string', 'P[]'], 0, 'keyof gives property names.'),
      Q('What is P["y"] for the same interface?', ['"y"', 'string', 'number', 'keyof P'], 1, 'Indexed access types read a property type.'),
      Q('What does { [K in keyof T]?: T[K] } produce?', ['Required<T>', 'Partial<T>', 'Readonly<T>', 'Record<K, T>'], 1, 'That is exactly how Partial is defined.'),
      Q('Does get(user, "phone") compile when get uses K extends keyof User and User has no phone?', ['Yes', 'No', 'Only at runtime', 'Only with as'], 1, 'The constraint rejects unknown keys.'),
    ],
  },
  {
    id: 'ts-async', title: 'Async code & typing API data',
    body: `<p>An <code>async</code> function returning a <code>User</code> has the type <code>Promise&lt;User&gt;</code>. <code>Awaited&lt;T&gt;</code> unwraps promise types.</p>
<p>Data from <code>fetch</code> is untyped (<code>any</code>/<code>unknown</code>) — casting it with <code>as User</code> does <b>not</b> check anything. Validate at the boundary (manually or with a library like zod) and then let types flow through your code.</p>
<p>Prefer <code>unknown</code> over <code>any</code>: <code>unknown</code> forces you to narrow before use.</p>`,
    code: `interface User { id: number; name: string }

function isUser(x: unknown): x is User {
  return typeof x === "object" && x !== null &&
    typeof (x as any).id === "number" && typeof (x as any).name === "string";
}
async function loadUser(raw: unknown): Promise<User> {
  await new Promise(r => setTimeout(r, 10));   // pretend network
  if (!isUser(raw)) throw new Error("Invalid user payload");
  return raw;
}
loadUser({ id: 1, name: "Ada" }).then(u => console.log(u.name));
loadUser({ id: "1" }).catch(e => console.log(e.message));`,
    exercise: EX('Write <code>async function totalPrice(ids: number[], getPrice: (id: number) =&gt; Promise&lt;number&gt;): Promise&lt;number&gt;</code> that fetches all prices <b>in parallel</b> and returns their sum. Print the total for ids 1–3.',
      `async function totalPrice(ids: number[], getPrice: (id: number) => Promise<number>): Promise<number> {
  // your code here
}

const prices: Record<number, number> = { 1: 10, 2: 25, 3: 7 };
const getPrice = (id: number) => new Promise<number>(r => setTimeout(() => r(prices[id]), 10));
totalPrice([1, 2, 3], getPrice).then(t => console.log(t));
`,
      `async function totalPrice(ids: number[], getPrice: (id: number) => Promise<number>): Promise<number> {
  const all = await Promise.all(ids.map(getPrice));
  return all.reduce((a, b) => a + b, 0);
}

const prices: Record<number, number> = { 1: 10, 2: 25, 3: 7 };
const getPrice = (id: number) => new Promise<number>(r => setTimeout(() => r(prices[id]), 10));
totalPrice([1, 2, 3], getPrice).then(t => console.log(t));`, '42'),
    quiz: [
      Q('What is the return type of `async function f() { return 5; }`?', ['number', 'Promise<number>', 'Promise<void>', 'any'], 1, 'async always wraps the result in a Promise.'),
      Q('Does `const u = await res.json() as User` validate the data?', ['Yes', 'No — it is just an assertion; the data could be anything', 'Only in strict mode', 'Only for arrays'], 1, 'Validate at runtime.'),
      Q('What does a type guard `x is User` do?', ['Throws when x is not a User', 'Tells TypeScript x is a User when the function returns true', 'Converts x', 'Nothing at compile time'], 1, 'User-defined type guards narrow types.'),
      Q('Why prefer unknown over any?', ['unknown is faster', 'unknown forces checks before use; any disables type checking', 'any is deprecated', 'They are the same'], 1, 'unknown is the type-safe top type.'),
    ],
  },
  {
    id: 'ts-tooling', title: 'tsconfig, strict mode & tooling',
    body: `<p><code>tsconfig.json</code> configures the compiler. Important options:</p>
<ul><li><code>"strict": true</code> — turns on <code>strictNullChecks</code>, <code>noImplicitAny</code> and more. Always use it for new projects.</li>
<li><code>target</code> (output JavaScript version), <code>module</code>/<code>moduleResolution</code>, <code>outDir</code>, <code>paths</code> for import aliases.</li>
<li><code>noUncheckedIndexedAccess</code> makes <code>arr[i]</code> possibly <code>undefined</code>.</li></ul>
<p>Type-only declarations for JavaScript libraries come from <code>@types/…</code> packages. Bundlers (Vite, esbuild) often strip types without checking them, so run <code>tsc --noEmit</code> in CI.</p>`,
    code: `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "outDir": "dist",
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["src"]
}`,
    quiz: [
      Q('What does "strict": true enable?', ['Faster builds', 'A group of stricter checks including strictNullChecks and noImplicitAny', 'Minification', 'ES modules'], 1, 'Recommended for all new code.'),
      Q('Where do types for a plain JavaScript library usually come from?', ['They are not possible', '@types/<library> packages (DefinitelyTyped) or the library itself', 'tsconfig only', 'The browser'], 1, 'Many modern libraries ship their own .d.ts files.'),
      Q('Why run tsc --noEmit in CI when using Vite or esbuild?', ['To minify', 'Those tools strip types without type-checking', 'To deploy', 'To install types'], 1, 'Type errors would otherwise slip through.'),
      Q('With noUncheckedIndexedAccess, what is the type of arr[0] for arr: string[]?', ['string', 'string | undefined', 'never', 'any'], 1, 'Indexing may go out of range.'),
    ],
  },
]);
