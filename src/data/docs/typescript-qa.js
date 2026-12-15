// TypeScript interview questions with model answers.
(() => {
const B = 'Beginner', I = 'Intermediate', A = 'Advanced';

addQA('typescript', 'Basics', [
  QA(B, 'What is TypeScript, and why use it instead of JavaScript?',
    `<p>TypeScript is a typed superset of JavaScript made by Microsoft. You add type annotations; the compiler checks them and outputs plain JavaScript. Benefits: bugs caught before runtime, much better editor support (autocompletion, refactoring), types that document the code, and safer changes in large codebases. The cost is a build or type-check step and some learning.</p>`),
  QA(B, 'Do TypeScript types exist at runtime?',
    `<p>No. Types are <b>erased</b> during compilation; the output is plain JavaScript. So you can't check an interface at runtime, and a type assertion doesn't validate data. For runtime checks, use <code>typeof</code>/<code>instanceof</code>, type guards, or a schema library such as Zod. (Enums, classes and namespaces are the exceptions that produce runtime code.)</p>`),
  QA(B, 'What are the basic types in TypeScript?',
    `<p>Primitives: <code>string</code>, <code>number</code>, <code>boolean</code>, <code>bigint</code>, <code>symbol</code>, <code>null</code>, <code>undefined</code>. Plus <code>any</code>, <code>unknown</code>, <code>never</code>, <code>void</code>, <code>object</code>, arrays (<code>T[]</code>), tuples (<code>[A, B]</code>), literal types, unions, intersections, functions, enums and object types.</p>`),
  QA(B, 'What is type inference?',
    `<p>TypeScript works out types from values and usage without annotations: <code>let n = 5</code> is <code>number</code>, a function's return type comes from its <code>return</code> statements, and callback parameters get their types from context. Annotate parameters and public APIs; let inference handle local variables.</p>`),
  QA(B, 'What is the difference between any, unknown and never?',
    `<p><code>any</code> turns off checking: anything is allowed, which is unsafe. <code>unknown</code> accepts any value but must be narrowed before use, which makes it the safe choice for untyped data. <code>never</code> has no values: functions that always throw or loop forever, impossible branches, and exhaustiveness checks.</p>`),
  QA(B, 'What is the difference between void and undefined as a return type?',
    `<p><code>void</code> means "the return value should not be used". A callback typed <code>() =&gt; void</code> may still return something, and it's ignored. <code>undefined</code> means the function really returns <code>undefined</code>. Use <code>void</code> for functions with no meaningful result.</p>`),
  QA(B, 'What is a tuple?',
    `<p>A fixed-length array with a type for each position: <code>[string, number]</code>. Elements can be labelled (<code>[name: string, age: number]</code>), optional (<code>[number, number?]</code>) or rest elements (<code>[string, ...number[]]</code>). React's <code>useState</code> returns a tuple.</p>`),
  QA(B, 'What are union and intersection types?',
    `<p>A union <code>A | B</code> is a value of either type; only members common to both can be used until you narrow it. An intersection <code>A &amp; B</code> has all members of both types, which is used to combine object types.</p>`),
  QA(B, 'What are literal types?',
    `<p>Types for exact values: <code>"GET"</code>, <code>200</code>, <code>true</code>. Combined in unions they model fixed sets of options: <code>type Size = "sm" | "md" | "lg"</code>. <code>const</code> declarations and <code>as const</code> keep literal types instead of widening them to <code>string</code>.</p>`),
  QA(B, 'What does the strict option do?',
    `<p>It enables a group of checks: <code>noImplicitAny</code>, <code>strictNullChecks</code>, <code>strictFunctionTypes</code>, <code>strictBindCallApply</code>, <code>strictPropertyInitialization</code>, <code>noImplicitThis</code>, <code>useUnknownInCatchVariables</code> and <code>alwaysStrict</code>. It should be on in every new project; most of TypeScript's value comes from <code>strictNullChecks</code>.</p>`),
  QA(B, 'What is the difference between optional properties and properties that allow undefined?',
    `<p><code>name?: string</code> means the property may be missing (or undefined). <code>name: string | undefined</code> means the property must be present but can be undefined. With <code>exactOptionalPropertyTypes</code>, <code>?</code> no longer allows explicitly assigning <code>undefined</code>.</p>`),
]);

addQA('typescript', 'Interfaces, types & classes', [
  QA(B, 'What is the difference between an interface and a type alias?',
    `<p>Both can describe object shapes, and both can be extended. Differences: <code>type</code> can also name unions, tuples, primitives, mapped and conditional types. <code>interface</code> supports declaration merging (re-opening it to add members) and extends with <code>extends</code> (types use <code>&amp;</code>). Common convention: interfaces for object shapes and public APIs, types for everything else.</p>`),
  QA(I, 'What is declaration merging?',
    `<p>Several declarations with the same name are combined into one. Interfaces merge their members; namespaces merge with classes, functions and enums. It's used to extend library types (module augmentation), for example adding <code>user</code> to Express's <code>Request</code>, or adding properties to <code>Window</code>.</p>`),
  QA(B, 'What are access modifiers in TypeScript classes?',
    `<p><code>public</code> (default), <code>private</code> (only inside the class) and <code>protected</code> (the class and its subclasses). They're compile-time only. JavaScript's <code>#private</code> fields are enforced at runtime too. <code>readonly</code> prevents reassignment after construction.</p>`),
  QA(I, 'What are parameter properties?',
    `<p>A shorthand that declares and initialises a class property from a constructor parameter: <code>constructor(private readonly repo: UserRepo) {}</code>. Very common in Angular and NestJS for dependency injection. They aren't allowed with <code>erasableSyntaxOnly</code> (for Node's type stripping), because they generate code.</p>`),
  QA(I, 'What is the difference between an abstract class and an interface?',
    `<p>An interface is only a type: it has no implementation and disappears at runtime; a class can implement several. An abstract class is a real class that can't be instantiated, can contain shared implementation and state, can declare abstract members, and supports only single inheritance. Use interfaces for contracts and abstract classes for sharing a base implementation.</p>`),
  QA(I, 'What does implements do?',
    `<p><code>class Repo implements Storage</code> checks that the class has every member the interface requires. It doesn't change the class's type or add any code. Because TypeScript is structurally typed, any object with the right shape is still compatible with the interface, with or without <code>implements</code>.</p>`),
  QA(I, 'What is structural typing (duck typing)?',
    `<p>TypeScript compares types by their <b>shape</b>, not by their names. Any value with the required properties is assignable, even if it was never declared with that type. Java and C# use nominal typing instead. To get nominal-like types (for example to stop mixing <code>UserId</code> and <code>OrderId</code>), use <b>branded types</b>: <code>type UserId = string &amp; { readonly __brand: "UserId" }</code>.</p>`),
  QA(I, 'What are excess property checks?',
    `<p>When you assign an object <b>literal</b> directly to a typed variable or parameter, extra properties are reported as errors (often typos such as <code>colour</code> instead of <code>color</code>). If the object comes from a variable, extra properties are allowed because of structural typing.</p>`),
  QA(I, 'Should you use enums?',
    `<p>Enums generate runtime objects, numeric enums accept any number in older versions and map both ways, and <code>const enum</code> causes problems with isolated compilers. Many teams prefer union literal types (<code>"active" | "banned"</code>) or an <code>as const</code> object with a derived type. String enums are fine when the team likes them; Node's type stripping doesn't support enums at all.</p>`),
]);

addQA('typescript', 'Generics', [
  QA(B, 'What are generics, and why are they useful?',
    `<p>Type parameters (<code>&lt;T&gt;</code>) let one function, class or type work with many types while keeping the relationship between them. For example, <code>function first&lt;T&gt;(arr: T[]): T | undefined</code> returns the same type as the array's elements. Without generics you'd choose between <code>any</code> (unsafe) and duplicated code.</p>`),
  QA(I, 'How do generic constraints work?',
    `<p><code>T extends Something</code> limits which types can be used and lets you use their members: <code>function longest&lt;T extends { length: number }&gt;(a: T, b: T)</code>. A common pattern is <code>&lt;T, K extends keyof T&gt;(obj: T, key: K): T[K]</code> for a type-safe property getter.</p>`),
  QA(I, 'Implement a type-safe function that picks some properties from an object.',
    `<p>Use <code>keyof</code> and the built-in <code>Pick</code>:</p>`,
    `function pick<T extends object, K extends keyof T>(obj: T, keys: K[]): Pick<T, K> {
  const out = {} as Pick<T, K>;
  for (const k of keys) out[k] = obj[k];
  return out;
}
const p = pick({ id: 1, name: "Ada", age: 36 }, ["id", "name"]);   // { id: number; name: string }`),
  QA(I, 'What are default type parameters?',
    `<p><code>interface Response&lt;T = unknown&gt;</code> uses <code>unknown</code> when no type is given. Defaults make generic APIs easier to use, and are common in libraries (for example <code>useState&lt;S = undefined&gt;</code>, <code>EventEmitter&lt;Events = …&gt;</code>).</p>`),
  QA(A, 'What are const type parameters?',
    `<p>TypeScript 5.0 added <code>&lt;const T&gt;</code>: arguments are inferred as if they were written with <code>as const</code>, keeping literal and readonly tuple types. <code>routes(["/a", "/b"])</code> infers <code>readonly ["/a", "/b"]</code> instead of <code>string[]</code>.</p>`),
  QA(A, 'What is variance (covariance and contravariance)?',
    `<p>Variance describes how subtyping of the parts affects subtyping of the whole. Return types and readonly properties are <b>covariant</b> (a function returning <code>Dog</code> can be used where one returning <code>Animal</code> is expected). Parameters are <b>contravariant</b> under <code>strictFunctionTypes</code> (a handler accepting <code>Animal</code> can be used where one accepting <code>Dog</code> is expected, but not the other way round). Method parameters stay bivariant for compatibility. TS 4.7 added <code>in</code>/<code>out</code> annotations for type parameters.</p>`),
]);

addQA('typescript', 'Narrowing & type safety', [
  QA(B, 'What is type narrowing?',
    `<p>TypeScript follows control flow and refines a union to a more specific type inside a branch: <code>typeof</code>, <code>instanceof</code>, <code>in</code>, equality checks, truthiness, <code>Array.isArray</code>, discriminant properties, type predicates and assertion functions all narrow.</p>`),
  QA(I, 'What is a user-defined type guard?',
    `<p>A function whose return type is a <b>type predicate</b>, <code>value is Type</code>. When it returns <code>true</code>, the argument is narrowed in the calling code. Since TS 5.5 simple predicates are inferred automatically, for example in <code>arr.filter(x =&gt; x !== null)</code>.</p>`,
    `function isString(x: unknown): x is string {
  return typeof x === "string";
}`),
  QA(I, 'What is a discriminated union? How do you make a switch exhaustive?',
    `<p>A union of object types that share a literal property (<code>kind</code>, <code>type</code>, <code>status</code>). Checking that property narrows to one member. For exhaustiveness, assign the value to <code>never</code> in the <code>default</code> case: adding a new member without handling it becomes a compile error.</p>`,
    `function assertNever(x: never): never { throw new Error("Unexpected: " + JSON.stringify(x)); }
switch (shape.kind) {
  case "circle": return …;
  case "square": return …;
  default: return assertNever(shape);
}`),
  QA(I, 'What is the difference between a type assertion (as) and a type annotation?',
    `<p>An annotation (<code>const u: User = …</code>) is <b>checked</b>: the value must match. An assertion (<code>… as User</code>) <b>overrides</b> the compiler, which accepts it as long as the types overlap at all. It doesn't check or convert anything at runtime. Prefer annotations, <code>satisfies</code> and narrowing; use assertions sparingly.</p>`),
  QA(I, 'What does the satisfies operator do?',
    `<p><code>value satisfies Type</code> (TS 4.9) checks that a value matches a type <b>without changing</b> its inferred type. You get validation (wrong keys or values are errors) and keep the precise type (exact keys, literal values), which a normal annotation would widen.</p>`),
  QA(I, 'What does as const do?',
    `<p>It makes the literal deeply <code>readonly</code> and keeps the narrowest types: strings become literal types, and arrays become readonly tuples. It's used to derive union types from values: <code>const ROLES = ["user", "admin"] as const; type Role = typeof ROLES[number];</code></p>`),
  QA(I, 'What is the non-null assertion operator, and when is it dangerous?',
    `<p><code>value!</code> removes <code>null</code> and <code>undefined</code> from the type without any runtime check. If you're wrong, you get the same runtime crash as in JavaScript. Prefer optional chaining, <code>??</code> defaults, narrowing, or an assertion function that throws a clear error.</p>`),
  QA(A, 'How do you validate API data safely in TypeScript?',
    `<p>Treat external data as <code>unknown</code> and validate it at the boundary with a schema library such as <b>Zod</b>, Valibot or ArkType. The schema both checks at runtime and produces the static type, so the two can't drift apart. Don't write <code>await res.json() as User</code>, which checks nothing.</p>`,
    `import { z } from "zod";
const User = z.object({ id: z.number(), email: z.string().email() });
type User = z.infer<typeof User>;
const user: User = User.parse(await res.json());   // throws if invalid`),
  QA(A, 'What does noUncheckedIndexedAccess do?',
    `<p>It adds <code>undefined</code> to the result of index access on arrays and index signatures: <code>arr[0]</code> becomes <code>T | undefined</code>, so you must handle missing elements. It catches real bugs but adds some friction; it isn't part of <code>strict</code>.</p>`),
]);

addQA('typescript', 'Advanced types', [
  QA(I, 'What do keyof and typeof do in types?',
    `<p><code>keyof T</code> is the union of the property names of <code>T</code>. <code>typeof value</code> in a type position gives the type of a variable. Together they derive types from values: <code>keyof typeof config</code>. <code>T["key"]</code> is indexed access, giving the type of a property.</p>`),
  QA(I, 'Explain the most common utility types.',
    `<p><code>Partial</code> (all optional), <code>Required</code>, <code>Readonly</code>, <code>Pick</code>/<code>Omit</code> (select or remove properties), <code>Record&lt;K, V&gt;</code> (dictionaries), <code>Exclude</code>/<code>Extract</code> (filter unions), <code>NonNullable</code>, <code>ReturnType</code>/<code>Parameters</code> (from functions), <code>Awaited</code> (unwrap Promises), <code>InstanceType</code>.</p>`),
  QA(A, 'What are conditional types, and what does infer do?',
    `<p><code>T extends U ? X : Y</code> chooses a type based on assignability. <code>infer</code> declares a type variable inside the condition to capture part of the matched type. Conditional types distribute over unions when <code>T</code> is a bare type parameter; wrap it in <code>[T]</code> to stop that.</p>`,
    `type ElementOf<T> = T extends readonly (infer E)[] ? E : never;
type R = ElementOf<string[]>;     // string`),
  QA(A, 'What are mapped types? Implement Partial and Readonly yourself.',
    `<p>Mapped types loop over keys to build a new object type, optionally adding or removing modifiers (<code>+?</code>, <code>-?</code>, <code>readonly</code>, <code>-readonly</code>) and renaming keys with <code>as</code>.</p>`,
    `type MyPartial<T> = { [K in keyof T]?: T[K] };
type MyReadonly<T> = { readonly [K in keyof T]: T[K] };
type MyRequired<T> = { [K in keyof T]-?: T[K] };`),
  QA(A, 'Implement DeepPartial and DeepReadonly.',
    `<p>Recurse into object properties, and leave functions alone:</p>`,
    `type DeepPartial<T> = T extends (...args: any[]) => any ? T
  : T extends object ? { [K in keyof T]?: DeepPartial<T[K]> } : T;

type DeepReadonly<T> = T extends (...args: any[]) => any ? T
  : T extends object ? { readonly [K in keyof T]: DeepReadonly<T[K]> } : T;`),
  QA(A, 'Implement your own ReturnType and Awaited.',
    `<p>Both use <code>infer</code>. Awaited also recurses for nested Promises:</p>`,
    `type MyReturnType<F> = F extends (...args: any[]) => infer R ? R : never;
type MyAwaited<T> = T extends PromiseLike<infer V> ? MyAwaited<V> : T;`),
  QA(A, 'What are template literal types used for?',
    `<p>Building string types from other string types: <code>\`\${Method} \${Path}\`</code>, event names (<code>\`on\${Capitalize&lt;E&gt;}\`</code>), CSS units (<code>\`\${number}px\`</code>), and typed routes. Combined with <code>infer</code>, they can even parse strings at the type level, for example extracting <code>":id"</code> parameters from a route.</p>`),
  QA(A, 'What are function overloads, and when should you avoid them?',
    `<p>Several call signatures above one implementation, so that the return type depends on the arguments. Callers only see the overload signatures; the implementation must be compatible with all of them. Prefer unions or generics when they express the same thing, since overloads are verbose and the implementation isn't checked against each overload individually.</p>`),
  QA(A, 'What are branded (nominal) types?',
    `<p>A way to make structurally identical types incompatible, so a <code>UserId</code> can't be passed where an <code>OrderId</code> is expected, even though both are strings. Create values through a function that validates and brands them.</p>`,
    `type UserId = string & { readonly __brand: "UserId" };
const toUserId = (s: string) => s as UserId;`),
  QA(A, 'What does the using keyword do?',
    `<p><code>using</code> (TS 5.2, Explicit Resource Management) declares a resource that is disposed of automatically, by calling <code>[Symbol.dispose]()</code>, when the block ends, even if an error is thrown. <code>await using</code> calls <code>[Symbol.asyncDispose]()</code>. It's used for file handles, database connections and locks.</p>`),
]);

addQA('typescript', 'Tooling & projects', [
  QA(B, 'What is tsconfig.json, and which options matter most?',
    `<p>The project configuration. Key options: <code>strict</code>, <code>target</code> (output JavaScript version), <code>module</code>/<code>moduleResolution</code> (NodeNext for Node, Bundler for Vite and webpack), <code>lib</code>, <code>outDir</code>/<code>rootDir</code>, <code>declaration</code>, <code>paths</code>, <code>skipLibCheck</code>, <code>isolatedModules</code>, <code>noUncheckedIndexedAccess</code> and <code>verbatimModuleSyntax</code>.</p>`),
  QA(I, 'What are .d.ts files and DefinitelyTyped?',
    `<p>Declaration files contain only types; they describe JavaScript code. Libraries ship them (the <code>"types"</code> field), or the community provides them in DefinitelyTyped as <code>@types/*</code> packages. You write your own with <code>declare module</code> for untyped packages or asset imports, and <code>declare global</code> for globals.</p>`),
  QA(I, 'How do bundlers like Vite, esbuild and SWC handle TypeScript?',
    `<p>They only <b>strip types</b>, compiling each file separately, which is very fast, and they don't type-check. So run <code>tsc --noEmit</code> separately (in CI or the editor), and enable <code>isolatedModules</code> so you don't use features that need information from other files.</p>`),
  QA(I, 'What is the difference between import and import type?',
    `<p><code>import type { User }</code> imports only types, and is always removed from the output. This avoids accidental runtime imports and circular dependencies, and is required for type-only imports under <code>verbatimModuleSyntax</code>. You can also mark single names: <code>import { type User, createUser }</code>.</p>`),
  QA(I, 'How would you migrate a large JavaScript project to TypeScript?',
    `<p>Add a tsconfig with <code>allowJs</code>; convert files gradually, starting with shared utilities and data models; install <code>@types</code> packages; start with lenient settings, then enable <code>noImplicitAny</code> and <code>strictNullChecks</code> step by step; replace <code>any</code> with real types over time; and add <code>tsc --noEmit</code> to CI. JSDoc with <code>// @ts-check</code> is an option for code that must stay JavaScript.</p>`),
  QA(I, 'How do you type React components and hooks?',
    `<p>Type props with an interface (<code>children: React.ReactNode</code>, callbacks like <code>onSelect: (id: string) =&gt; void</code>). Let <code>useState</code> infer the type, or give it explicitly for unions: <code>useState&lt;User | null&gt;(null)</code>. Type events (<code>ChangeEvent&lt;HTMLInputElement&gt;</code>) and refs (<code>useRef&lt;HTMLDivElement&gt;(null)</code>). Extend native props with <code>React.ComponentProps&lt;"button"&gt;</code>.</p>`),
  QA(A, 'How do you type an API client so responses are typed per endpoint?',
    `<p>Map routes to their response types and use a generic key:</p>`,
    `interface Api {
  "/users": User[];
  "/users/me": User;
  "/orders": Order[];
}
async function get<P extends keyof Api>(path: P): Promise<Api[P]> {
  const res = await fetch(path);
  if (!res.ok) throw new Error(String(res.status));
  return res.json() as Promise<Api[P]>;   // validate with a schema in real code
}
const me = await get("/users/me");          // User`),
  QA(A, 'What is new in recent TypeScript versions?',
    `<p>5.0: standard decorators, <code>const</code> type parameters, <code>moduleResolution: bundler</code>. 5.2: <code>using</code> declarations. 5.4: <code>NoInfer</code>, better narrowing in closures. 5.5: inferred type predicates, isolated declarations. 5.8–5.9: <code>--erasableSyntaxOnly</code> for Node's built-in type stripping. TypeScript 7 rewrites the compiler in Go for roughly 10× faster builds.</p>`),
]);

addQA('typescript', 'Tricky questions', [
  QA(I, 'Why is this an error?\nconst user: { name: string } = { name: "Ada", age: 36 };',
    `<p>Excess property checking: an object <b>literal</b> assigned straight to a typed variable may not have extra properties (<code>age</code>). Assigned through another variable, it would be accepted, because of structural typing.</p>`),
  QA(I, 'Why is the type of x just string here?\nlet x = "hello";',
    `<p><b>Widening</b>: <code>let</code> variables can be reassigned, so the literal <code>"hello"</code> is widened to <code>string</code>. With <code>const x = "hello"</code> the type is the literal <code>"hello"</code>. <code>as const</code> stops widening for objects and arrays.</p>`),
  QA(A, 'Why does Object.keys(obj) return string[] and not (keyof T)[]?',
    `<p>Because of structural typing, an object can have <b>more</b> properties at runtime than its type lists, so promising <code>(keyof T)[]</code> would be unsafe. If you're sure, assert it (<code>Object.keys(obj) as (keyof T)[]</code>), or iterate over a known list of keys.</p>`),
  QA(A, 'What is the type of T in Box<string | number> if type Box<T> = T extends string ? "s" : "n"?',
    `<p><code>"s" | "n"</code>. Conditional types <b>distribute</b> over unions when they check a bare type parameter: each member is checked separately and the results are joined. To check the union as a whole, write <code>[T] extends [string] ? … : …</code>, which gives <code>"n"</code>.</p>`),
  QA(I, 'Why can you call arr.filter(Boolean) but still get (T | null)[]?',
    `<p><code>Boolean</code> isn't declared as a type predicate, so TypeScript doesn't narrow the result. Use <code>arr.filter((x): x is T =&gt; x != null)</code>, or since TS 5.5 <code>arr.filter(x =&gt; x != null)</code>, which TypeScript now infers as a predicate.</p>`),
  QA(I, 'Is TypeScript code with no type errors guaranteed to be free of type errors at runtime?',
    `<p>No. The type system is intentionally not fully sound. Unchecked data (<code>JSON.parse</code>, <code>any</code>), type assertions, the <code>!</code> operator, unchecked array indexes, method parameter bivariance and bugs in declaration files can all let wrong types through. Validate data at the boundaries and avoid escape hatches.</p>`),
]);
})();
