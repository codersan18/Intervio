// Each problem has a compile-only type contract and tests that run the emitted JavaScript.
(() => {
  const test = (label, args, expected) => ({ label, args, expected });
  const checks = `
type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends
                  (<T>() => T extends B ? 1 : 2) ? true : false;
type Expect<T extends true> = T;
`;

  function exercise(id, title, difficulty, tags, fnName, instructions, hint, starter, solution, contract, tests) {
    return {
      id: 'typescript-' + id, title, difficulty, tags, fnName, hint, tests,
      description: '<p>Complete and export <code>' + fnName + '</code>.</p><p>' + instructions + '</p>',
      fixture: JSON.stringify({ arguments: tests[0].args, expected: tests[0].expected }, null, 2),
      starter: { typescript: starter.trim() }, solution: { typescript: solution.trim() },
      contract: `import { ${fnName} } from './solution';\n` + checks + contract,
    };
  }

  const quantity = 'export function formatQuantity(count: number | null | undefined, unit: string): string';
  const delivery = `
type DeliveryUpdate =
  | { status: "queued"; position: number }
  | { status: "shipped"; tracking: string }
  | { status: "delayed"; reason: string };

export function describeDelivery(update: DeliveryUpdate): string`;
  const pluck = 'export function pluck<T, K extends keyof T>(rows: readonly T[], key: K): T[K][]';
  const ticket = `
type Ticket = { id: string; title: string; priority: 1 | 2 | 3 };

export function isTicket(value: unknown): value is Ticket`;
  const setting = `
type Settings = { retries: number; notifications: boolean; theme: "light" | "dark" };
type Change = {
  [Key in keyof Settings]: readonly [Key, Settings[Key]]
}[keyof Settings];

export function describeSetting(change: Change): string`;
  const normalizer = `
export function normalizeInput(value: string): string;
export function normalizeInput(value: number): number;
export function normalizeInput(value: string | number): string | number`;

  const problems = [
    exercise('nullish-quantity', 'Format a nullable quantity', 'Easy', ['Union types', 'Strict null checks'],
      'formatQuantity',
      'Accept a numeric count, <code>null</code>, or <code>undefined</code>. Return <code>Unavailable</code> for either missing value. Otherwise return the count, a space, and the unit. Keep zero as a valid quantity. The function always returns a string.',
      'Use explicit nullish checks or a nullish coalescing expression so zero remains a valid value.',
      quantity + ` {
  return "Unavailable";
}`, quantity + ` {
  return count === null || count === undefined ? "Unavailable" : count + " " + unit;
}`, `
const zero = formatQuantity(0, "kg");
const missing = formatQuantity(undefined, "kg");
const empty = formatQuantity(null, "kg");
type Output = Expect<Equal<typeof zero | typeof missing | typeof empty, string>>;
// @ts-expect-error A string is not a numeric count
formatQuantity("0", "kg");
// @ts-expect-error The unit must be a string
formatQuantity(0, 12);
`, [
        test('Preserves a zero count', [0, 'kg'], '0 kg'),
        test('Formats a positive fractional count', [2.5, 'L'], '2.5 L'),
        test('Uses the fallback for null', [null, 'kg'], 'Unavailable'),
        test('Keeps negative quantities', [-2, 'kg'], '-2 kg'),
      ]),
    exercise('delivery-updates', 'Describe a delivery update', 'Easy', ['Discriminated unions', 'Narrowing'],
      'describeDelivery',
      'Use the status to narrow the update. For queued updates return <code>Queued #</code> followed by the position. For shipped updates return <code>Tracking </code> followed by the tracking code. For delayed updates return <code>Delayed: </code> followed by the reason. Each status must require its own field.',
      'Switch on the status so TypeScript can narrow which fields are available in each branch.',
      delivery + ` {
  return update.status;
}`, delivery + ` {
  switch (update.status) {
    case "queued": return "Queued #" + update.position;
    case "shipped": return "Tracking " + update.tracking;
    case "delayed": return "Delayed: " + update.reason;
  }
}`, `
const queued = describeDelivery({ status: "queued", position: 2 });
const shipped = describeDelivery({ status: "shipped", tracking: "PK-2" });
const delayed = describeDelivery({ status: "delayed", reason: "weather" });
type Output = Expect<Equal<typeof queued | typeof shipped | typeof delayed, string>>;
// @ts-expect-error Shipped updates require a tracking code
describeDelivery({ status: "shipped" });
// @ts-expect-error Queued positions must be numeric
describeDelivery({ status: "queued", position: "2" });
// @ts-expect-error Unknown statuses are invalid
describeDelivery({ status: "received" });
`, [
        test('Formats a queued update', [{ status: 'queued', position: 4 }], 'Queued #4'),
        test('Formats a shipped update', [{ status: 'shipped', tracking: 'PK-2' }], 'Tracking PK-2'),
        test('Formats a delayed update', [{ status: 'delayed', reason: 'weather' }], 'Delayed: weather'),
      ]),
    exercise('pluck-fields', 'Extract a property from every row', 'Medium', ['Generics', 'keyof'],
      'pluck',
      'Return the value at <code>key</code> from each row in input order. Accept readonly arrays and require a key that exists on the row type. The returned array must retain the selected property type, including literal types.',
      'Constrain the key with keyof T. The selected property type is T[K].',
      pluck + ` {
  return [];
}`, pluck + ` {
  return rows.map(row => row[key]);
}`, `
const ids = pluck([{ id: 1, name: "Ada" }] as const, "id");
const names = pluck([{ name: "Ada" }, { name: "Lin" }] as const, "name");
const mixed = pluck([{ name: Math.random() ? "Ada" : undefined }] as const, "name");
type Ids = Expect<Equal<typeof ids, 1[]>>;
type Names = Expect<Equal<typeof names, ("Ada" | "Lin")[]>>;
type Mixed = Expect<Equal<typeof mixed, ("Ada" | undefined)[]>>;
// @ts-expect-error The key must exist on the row type
pluck([{ id: 1 }], "missing");
`, [
        test('Keeps input order and duplicate values', [[{ id: 3 }, { id: 1 }, { id: 3 }], 'id'], [3, 1, 3]),
        test('Extracts a different property from the same shape', [[{ id: 3, active: false }, { id: 1, active: true }], 'active'], [false, true]),
        test('Returns an empty array for no rows', [[], 'name'], []),
      ]),
    exercise('ticket-guard', 'Narrow unknown input with a type guard', 'Medium', ['unknown', 'Type predicates'],
      'isTicket',
      'Accept unknown input and return a type predicate for tickets. A valid ticket is a non-null object other than an array. It has a string <code>id</code>, a nonblank string <code>title</code>, and numeric <code>priority</code> of 1, 2, or 3. Whitespace-only titles are invalid. Extra fields are allowed.',
      'Narrow the value to an object, check for each property, then check the property values before returning.',
      ticket + ` {
  return false;
}`, ticket + ` {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    && "id" in value && typeof value.id === "string"
    && "title" in value && typeof value.title === "string" && value.title.trim().length > 0
    && "priority" in value && (value.priority === 1 || value.priority === 2 || value.priority === 3);
}`, `
declare const incoming: unknown[];
const tickets = incoming.filter(isTicket);
type Filtered = Expect<Equal<typeof tickets, { id: string; title: string; priority: 1 | 2 | 3 }[]>>;
`, [
        test('Accepts a valid ticket with an extra field', [{ id: 'T1', title: 'Login', priority: 2, region: 'west' }], true),
        test('Accepts the highest valid priority', [{ id: 'T2', title: 'Search', priority: 3 }], true),
        test('Rejects a title containing only whitespace', [{ id: 'T3', title: ' \t ', priority: 1 }], false),
        test('Rejects a string priority', [{ id: 'T4', title: 'Billing', priority: '1' }], false),
        test('Rejects a priority outside the allowed range', [{ id: 'T5', title: 'Billing', priority: 4 }], false),
        test('Rejects a missing ID', [{ title: 'Billing', priority: 1 }], false),
        test('Rejects null', [null], false),
        test('Rejects an array', [['T1', 'Login', 1]], false),
      ]),
    exercise('setting-changes', 'Keep setting keys and values paired', 'Hard', ['Mapped types', 'Tuples'],
      'describeSetting',
      'Accept a readonly key/value pair for a setting. <code>retries</code> accepts a number, <code>notifications</code> accepts a boolean, and <code>theme</code> accepts <code>light</code> or <code>dark</code>. Return the key and value joined by <code>=</code>. Reject mismatched pairs at compile time.',
      'Map each settings key to its own tuple type, then index the mapped type by all the keys to form a union.',
      setting + ` {
  return change[0];
}`, setting + ` {
  const [key, value] = change;
  return key + "=" + value;
}`, `
const retries = describeSetting(["retries", 0] as const);
const notifications = describeSetting(["notifications", false] as const);
const theme = describeSetting(["theme", "dark"] as const);
type Output = Expect<Equal<typeof retries | typeof notifications | typeof theme, string>>;
// @ts-expect-error Retries require numbers
describeSetting(["retries", false]);
// @ts-expect-error Notifications require booleans
describeSetting(["notifications", 1]);
// @ts-expect-error Theme values are limited to light and dark
describeSetting(["theme", "auto"]);
// @ts-expect-error Unrecognized settings are invalid
describeSetting(["language", "en"]);
`, [
        test('Preserves a zero retry count', [['retries', 0]], 'retries=0'),
        test('Formats a disabled setting', [['notifications', false]], 'notifications=false'),
        test('Formats an enabled setting', [['notifications', true]], 'notifications=true'),
        test('Formats the selected theme', [['theme', 'dark']], 'theme=dark'),
      ]),
    exercise('normalize-overloads', 'Preserve return types with overloads', 'Medium', ['Overloads', 'Return types'],
      'normalizeInput',
      'A string input returns the trimmed string. A number input returns a number rounded with <code>Math.round</code>. Each caller should see the corresponding return type without having to narrow it.',
      'Give string and number callers separate overload signatures. The implementation can accept a union and narrow with typeof.',
      normalizer + ` {
  return value;
}`, normalizer + ` {
  return typeof value === "string" ? value.trim() : Math.round(value);
}`, `
const text = normalizeInput("  text ");
const count = normalizeInput(2.4);
type Text = Expect<Equal<typeof text, string>>;
type Count = Expect<Equal<typeof count, number>>;
// @ts-expect-error Booleans are not valid inputs
normalizeInput(true);
// @ts-expect-error Null is not valid input
normalizeInput(null);
`, [
        test('Trims only surrounding whitespace', ['   New  York \t'], 'New  York'),
        test('Keeps a numeric-looking input as text', [' 42 '], '42'),
        test('Rounds a positive number', [2.7], 3),
        test('Rounds a negative number', [-2.7], -3),
      ]),
  ];

  window.TypeScriptPractice = { problems };
})();
