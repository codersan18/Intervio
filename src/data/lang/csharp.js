// C# & .NET: full course. Practice = code challenges (C# cannot run in this browser sandbox).
addQuiz('cs-basics', [
  Q('What does this print?', ['1', '2', '0', 'Compile error'], 0, 'Structs are value types — b is a copy, so changing it does not affect a.', 'struct P { public int X; }\nvar a = new P { X = 1 };\nvar b = a;\nb.X = 2;\nConsole.WriteLine(a.X);'),
  Q('What does this print?', ['2', '1', '0', 'Compile error'], 0, 'Classes are reference types — a and b point to the same object.', 'class P { public int X; }\nvar a = new P { X = 1 };\nvar b = a;\nb.X = 2;\nConsole.WriteLine(a.X);'),
  Q('What does this print?', ['3', '3.5', '4', '3.0'], 0, 'Integer division truncates.', 'int x = 7 / 2;\nConsole.WriteLine(x);'),
  Q('What does this print?', ['False', 'True', '0.3', 'Compile error'], 0, 'double uses binary floating point; use decimal for money (0.1m + 0.2m == 0.3m is True).', 'Console.WriteLine(0.1 + 0.2 == 0.3);'),
]);
addQuiz('cs-linq-async', [
  Q('What does this print?', ['3', '2', '4', '1'], 0, 'Deferred execution: the query runs when Count() is called, after 4 was added (2, 3, 4).', 'var nums = new List<int> { 1, 2, 3 };\nvar query = nums.Where(n => n > 1);\nnums.Add(4);\nConsole.WriteLine(query.Count());'),
  Q('What does this print?', ['4, 16', '2, 4', '1, 4, 9, 16', '16'], 0, 'Where keeps even numbers, Select squares them.', 'var r = new[] { 1, 2, 3, 4 }.Where(n => n % 2 == 0).Select(n => n * n);\nConsole.WriteLine(string.Join(", ", r));'),
  Q('Why is `async void` discouraged (except for event handlers)?', ['It is slower', 'Callers cannot await it and its exceptions crash the process', 'It does not compile', 'It blocks the thread'], 1, 'Return Task instead.'),
  Q('What does Task.WhenAll do?', ['Runs tasks one by one', 'Returns a task that completes when all given tasks complete', 'Cancels tasks', 'Returns the first finished task'], 1, 'Task.WhenAny returns the first.'),
]);
addQuiz('cs-aspnet', [
  Q('Why must you not inject a Scoped service (like DbContext) into a Singleton?', ['It does not compile', 'The singleton would hold one request’s instance forever (captive dependency)', 'It is slower', 'Singletons cannot have constructors'], 1, 'ASP.NET Core validates this in development.'),
  Q('What does app.UseAuthentication() before app.UseAuthorization() ensure?', ['Nothing', 'The user identity is established before authorization checks run', 'HTTPS', 'Logging'], 1, 'Middleware order matters.'),
  Q('Which EF Core method avoids change tracking for read-only queries?', ['AsNoTracking()', 'ToListAsync()', 'Include()', 'Find()'], 0, 'Faster and less memory for reads.'),
  Q('What does Include(o => o.Items) do in EF Core?', ['Adds items', 'Eager-loads the related collection in the same query', 'Creates an index', 'Validates items'], 1, 'Prevents N+1 queries.'),
]);

addLessons('csharp', [
  {
    id: 'cs-oop', after: 'cs-basics', title: 'Classes, inheritance & interfaces',
    body: `<p>C# supports single class inheritance (<code>class Dog : Animal</code>) and many interfaces. A method must be marked <code>virtual</code> (or <code>abstract</code>) in the base class to be <code>override</code>-able — calls are then resolved at runtime (polymorphism).</p>
<ul><li><code>new</code> on a method <b>hides</b> the base method instead of overriding it — the version called depends on the variable’s declared type. Usually a mistake.</li>
<li><code>sealed</code> prevents further inheritance; <code>abstract</code> classes can’t be instantiated.</li>
<li>Access modifiers: <code>public</code>, <code>private</code> (default for members), <code>protected</code>, <code>internal</code> (same assembly).</li>
<li>Properties: <code>public string Name { get; init; }</code> — <code>init</code> allows setting only during construction.</li></ul>`,
    codeLang: 'csharp',
    code: `public interface IShape { double Area(); }

public abstract class Shape : IShape {
    public abstract double Area();
    public virtual string Describe() => $"{GetType().Name} with area {Area():0.0}";
}
public sealed class Circle(double r) : Shape {
    public override double Area() => Math.PI * r * r;
}
Shape s = new Circle(2);
Console.WriteLine(s.Describe());   // Circle with area 12.6`,
    quiz: [
      Q('What does this print?', ['B', 'A', 'AB', 'Compile error'], 0, 'virtual + override: the runtime type decides.', 'class A { public virtual string Name() => "A"; }\nclass B : A { public override string Name() => "B"; }\nA a = new B();\nConsole.WriteLine(a.Name());'),
      Q('What does this print?', ['A', 'B', 'AB', 'Compile error'], 0, '`new` hides the method; through an A reference, A’s version runs.', 'class A { public string Name() => "A"; }\nclass B : A { public new string Name() => "B"; }\nA a = new B();\nConsole.WriteLine(a.Name());'),
      Q('What is the default access level of a class member?', ['public', 'internal', 'private', 'protected'], 2, 'Top-level types default to internal.'),
      Q('What does `init` mean in `public string Name { get; init; }`?', ['The property is computed', 'It can only be set during object creation', 'It is static', 'It is lazy'], 1, 'Great for immutable objects.'),
      Q('Can a C# class inherit from two classes?', ['Yes', 'No — one base class, but many interfaces', 'Only abstract ones', 'Only sealed ones'], 1, 'Same as Java.'),
    ],
  },
  {
    id: 'cs-strings', after: 'cs-oop', title: 'Strings, interpolation & StringBuilder',
    body: `<p><code>string</code> is an immutable reference type, but <code>==</code> compares <b>content</b> (unlike Java). Methods like <code>ToUpper()</code>, <code>Replace()</code> and <code>Trim()</code> return new strings.</p>
<p>Interpolation: <code>$"Total: {price:C}"</code>; raw string literals: <code>"""…"""</code>; verbatim strings: <code>@"C:\\path"</code>.</p>
<p>Use <code>StringBuilder</code> for many concatenations, <code>string.Join</code> to combine collections, <code>string.IsNullOrWhiteSpace</code> for input checks, and <code>StringComparison.OrdinalIgnoreCase</code> for case-insensitive comparisons.</p>`,
    codeLang: 'csharp',
    code: `var name = "  Ada Lovelace ";
var clean = name.Trim();
Console.WriteLine($"{clean.ToUpper()} has {clean.Length} chars");

var sb = new StringBuilder();
foreach (var n in new[] { 1, 2, 3 }) sb.Append(n).Append(';');
Console.WriteLine(sb.ToString().TrimEnd(';'));
Console.WriteLine(string.Equals("abc", "ABC", StringComparison.OrdinalIgnoreCase));`,
    quiz: [
      Q('What does this print?', ['hi', 'HI', 'Hi', 'Compile error'], 0, 'Strings are immutable; the result of ToUpper() is discarded.', 'var s = "hi";\ns.ToUpper();\nConsole.WriteLine(s);'),
      Q('What does this print?', ['True', 'False', 'Compile error', 'Exception'], 0, 'In C#, == on strings compares content.', 'string a = "hello";\nstring b = new string("hello".ToCharArray());\nConsole.WriteLine(a == b);'),
      Q('What does this print?', ['1, 2, 3', '123', '[1,2,3]', '1 2 3'], 0, 'string.Join inserts the separator between items.', 'Console.WriteLine(string.Join(", ", new[] { 1, 2, 3 }));'),
      Q('What does this print?', ['3', '1 + 2', '{1 + 2}', '12'], 0, 'Interpolation evaluates the expression.', 'Console.WriteLine($"{1 + 2}");'),
      Q('What does this print?', ['none', 'null', '', 'NullReferenceException'], 0, '?? returns the right side when the left is null.', 'string? s = null;\nConsole.WriteLine(s ?? "none");'),
    ],
  },
  {
    id: 'cs-collections', after: 'cs-strings', title: 'Collections: List, Dictionary, HashSet',
    body: `<p>The workhorses in <code>System.Collections.Generic</code>:</p>
<ul><li><code>List&lt;T&gt;</code> — dynamic array: <code>Add</code>, <code>Remove</code>, index access O(1).</li>
<li><code>Dictionary&lt;K,V&gt;</code> — hash map with O(1) lookups. The indexer throws <code>KeyNotFoundException</code> for missing keys; use <code>TryGetValue</code> or <code>GetValueOrDefault</code>.</li>
<li><code>HashSet&lt;T&gt;</code> — unique items; <code>Queue&lt;T&gt;</code>, <code>Stack&lt;T&gt;</code>, <code>PriorityQueue&lt;T,P&gt;</code>, <code>SortedDictionary</code>.</li></ul>
<p>Don’t modify a collection while iterating it with <code>foreach</code> — it throws <code>InvalidOperationException</code>. Expose read-only views with <code>IReadOnlyList&lt;T&gt;</code>.</p>`,
    codeLang: 'csharp',
    code: `var stock = new Dictionary<string, int> { ["apple"] = 5, ["pear"] = 0 };
stock["kiwi"] = 3;
if (stock.TryGetValue("plum", out var n)) Console.WriteLine(n);
else Console.WriteLine("no plums");

var seen = new HashSet<int>();
foreach (var x in new[] { 3, 1, 3, 2 }) if (!seen.Add(x)) Console.WriteLine($"duplicate {x}");

var pq = new PriorityQueue<string, int>();
pq.Enqueue("low", 5); pq.Enqueue("urgent", 1);
Console.WriteLine(pq.Dequeue());   // urgent`,
    quiz: [
      Q('What happens here?', ['KeyNotFoundException', 'Prints 0', 'Prints null', 'Compile error'], 0, 'The indexer throws for missing keys; use TryGetValue.', 'var d = new Dictionary<string, int>();\nConsole.WriteLine(d["missing"]);'),
      Q('What does this print?', ['False', 'True', '2', 'Exception'], 0, 'HashSet.Add returns false when the item is already present.', 'var s = new HashSet<int> { 1, 2 };\nConsole.WriteLine(s.Add(2));'),
      Q('What happens here?', ['InvalidOperationException', 'The list becomes empty', 'Infinite loop', 'Nothing'], 0, 'Collections can’t be modified during foreach enumeration.', 'var list = new List<int> { 1, 2, 3 };\nforeach (var x in list) if (x == 2) list.Remove(x);'),
      Q('Which collection gives the smallest-priority item first?', ['Stack<T>', 'PriorityQueue<TElement, TPriority>', 'Queue<T>', 'SortedSet<T> only'], 1, 'It is a min-heap by priority.'),
      Q('What does this print?', ['3 2', '1 2', '3 1', '2 3'], 0, 'Stack is LIFO: Pop returns 3; then Peek shows 2.', 'var st = new Stack<int>();\nst.Push(1); st.Push(2); st.Push(3);\nConsole.WriteLine($"{st.Pop()} {st.Peek()}");'),
    ],
  },
  {
    id: 'cs-generics', after: 'cs-collections', title: 'Generics & constraints',
    body: `<p>Generic types and methods work with any type while staying type-safe: <code>class Repository&lt;T&gt;</code>, <code>T Max&lt;T&gt;(T a, T b)</code>.</p>
<p><b>Constraints</b> limit T: <code>where T : class</code>, <code>struct</code>, <code>new()</code> (has a parameterless constructor), <code>IComparable&lt;T&gt;</code>, or a base class.</p>
<p>Unlike Java, .NET generics are <b>reified</b>: the type exists at runtime (<code>typeof(T)</code> works, <code>List&lt;int&gt;</code> stores ints without boxing). Variance: <code>IEnumerable&lt;out T&gt;</code> is covariant, so an <code>IEnumerable&lt;string&gt;</code> can be used as <code>IEnumerable&lt;object&gt;</code>.</p>`,
    codeLang: 'csharp',
    code: `static T Max<T>(T a, T b) where T : IComparable<T> => a.CompareTo(b) >= 0 ? a : b;

class Cache<TKey, TValue> where TKey : notnull {
    private readonly Dictionary<TKey, TValue> _items = new();
    public TValue GetOrAdd(TKey key, Func<TKey, TValue> factory) =>
        _items.TryGetValue(key, out var v) ? v : (_items[key] = factory(key));
}
Console.WriteLine($"{Max(3, 9)} {Max("pear", "apple")} {typeof(List<int>).Name}");`,
    quiz: [
      Q('What does `where T : new()` require?', ['T is a new type', 'T has a public parameterless constructor', 'T is a class', 'T is not null'], 1, 'Lets you call new T().'),
      Q('What does this print?', ['Int32', 'T', 'Object', 'Compile error'], 0, 'Generics are reified in .NET — typeof(T) is the real type at runtime.', 'static string Name<T>() => typeof(T).Name;\nConsole.WriteLine(Name<int>());'),
      Q('Does List<int> box its values?', ['Yes', 'No — reified generics store ints directly', 'Only on 32-bit', 'Only when sorted'], 1, 'The old ArrayList boxed every value.'),
      Q('What does `out` in IEnumerable<out T> mean?', ['Output parameter', 'Covariance: IEnumerable<Derived> is usable as IEnumerable<Base>', 'Contravariance', 'Nullable'], 1, '`in` marks contravariance (e.g. Action<in T>).'),
      Q('Which constraint allows calling CompareTo on T?', ['where T : class', 'where T : IComparable<T>', 'where T : struct', 'where T : new()'], 1, 'Constraints unlock members of the constraint type.'),
    ],
  },
  {
    id: 'cs-delegates', after: 'cs-generics', title: 'Delegates, lambdas & events',
    body: `<p>A <b>delegate</b> is a type-safe function reference. The built-in ones cover most needs: <code>Func&lt;T, TResult&gt;</code> (returns a value), <code>Action&lt;T&gt;</code> (returns nothing), <code>Predicate&lt;T&gt;</code>.</p>
<p>Lambdas create them inline: <code>Func&lt;int, int&gt; square = x =&gt; x * x;</code>. Delegates are <b>multicast</b>: <code>+=</code> adds more methods to call.</p>
<p><b>Events</b> (<code>public event EventHandler&lt;T&gt;? Changed;</code>) are delegates that outsiders can only subscribe to (<code>+=</code>/<code>-=</code>), not invoke. Forgetting to unsubscribe is a common memory leak.</p>`,
    codeLang: 'csharp',
    code: `class Thermostat {
    public event EventHandler<int>? TemperatureChanged;
    private int _temp;
    public int Temp {
        get => _temp;
        set { _temp = value; TemperatureChanged?.Invoke(this, value); }
    }
}
var t = new Thermostat();
t.TemperatureChanged += (_, v) => Console.WriteLine($"Now {v}°C");
t.Temp = 21;

Func<int, int> twice = x => x * 2;
Func<int, int> plusOne = x => x + 1;
Console.WriteLine(plusOne(twice(5)));   // 11`,
    quiz: [
      Q('What does this print?', ['12', '1', '2', '21'], 0, 'Multicast delegates call every subscriber in order.', 'Action a = () => Console.Write("1");\na += () => Console.Write("2");\na();'),
      Q('What does this print?', ['333', '012', '000', '123'], 0, 'All lambdas capture the same loop variable i, which is 3 after the loop. (foreach creates a fresh variable each iteration; for does not.)', 'var actions = new List<Action>();\nfor (int i = 0; i < 3; i++) actions.Add(() => Console.Write(i));\nforeach (var a in actions) a();'),
      Q('Difference between Func and Action?', ['None', 'Func returns a value; Action returns void', 'Action is async', 'Func cannot take parameters'], 1, 'Func<int, string> takes an int and returns a string.'),
      Q('Why use `event` instead of a public delegate field?', ['Speed', 'Outside code can only subscribe/unsubscribe, not invoke or overwrite it', 'Events are async', 'Required for lambdas'], 1, 'Encapsulation.'),
      Q('What is a common cause of memory leaks with events?', ['Using lambdas', 'Long-lived publishers keeping short-lived subscribers alive because they never unsubscribe', 'Using EventHandler<T>', 'Invoking with ?.'], 1, 'Unsubscribe with -= or use weak events.'),
    ],
  },
  {
    id: 'cs-records-patterns', after: 'cs-delegates', title: 'Records, pattern matching & switch expressions',
    body: `<p><b>Records</b> are concise types with value-based equality, a readable <code>ToString()</code> and non-destructive mutation with <code>with</code>: <code>var p2 = p with { Age = 40 };</code>. <code>record struct</code> is the value-type version.</p>
<p><b>Pattern matching</b> works in <code>is</code> and <code>switch</code>: type patterns (<code>obj is string s</code>), property patterns (<code>{ Country: "DE" }</code>), relational patterns (<code>&lt; 0</code>), and logical patterns (<code>and</code>, <code>or</code>, <code>not</code>).</p>
<p><b>Switch expressions</b> return a value and must be exhaustive (use <code>_</code> as the default).</p>`,
    codeLang: 'csharp',
    code: `public record Order(string Country, decimal Total, bool Express);

static decimal Shipping(Order o) => o switch {
    { Total: >= 100 } => 0m,
    { Express: true } => 15m,
    { Country: "DE" or "AT" } => 4.99m,
    _ => 9.99m,
};
var o = new Order("DE", 40m, false);
Console.WriteLine(Shipping(o));                       // 4.99
Console.WriteLine(Shipping(o with { Total = 120m }));  // 0
Console.WriteLine(o);   // Order { Country = DE, Total = 40, Express = False }`,
    quiz: [
      Q('What does this print?', ['True', 'False', 'Compile error', 'Exception'], 0, 'Records compare by value.', 'record P(int X);\nConsole.WriteLine(new P(1) == new P(1));'),
      Q('What does this print?', ['pos', 'neg', 'zero', 'Compile error'], 0, 'Relational patterns are checked top to bottom.', 'int n = 5;\nvar s = n switch { < 0 => "neg", 0 => "zero", _ => "pos" };\nConsole.WriteLine(s);'),
      Q('What does this print?', ['1 5', '5 5', '1 1', 'Compile error'], 0, '`with` creates a copy with the changed property; the original is unchanged.', 'record P(int X);\nvar a = new P(1);\nvar b = a with { X = 5 };\nConsole.WriteLine($"{a.X} {b.X}");'),
      Q('What does `obj is string { Length: > 3 } s` test?', ['obj is any string', 'obj is a string longer than 3 characters, bound to s', 'obj equals "3"', 'Compile error'], 1, 'Type + property + relational patterns combined.'),
      Q('What is the main difference between record and record struct?', ['None', 'record is a reference type; record struct is a value type', 'record struct is immutable only', 'record cannot have methods'], 1, 'Both get value equality.'),
    ],
  },
  {
    id: 'cs-exceptions', after: 'cs-records-patterns', title: 'Exceptions, IDisposable & using',
    body: `<p>Catch specific exceptions first; use <b>exception filters</b> <code>catch (HttpRequestException e) when (e.StatusCode == 404)</code>. Rethrow with <code>throw;</code> (not <code>throw e;</code>) to keep the original stack trace.</p>
<p>Types holding unmanaged resources (files, sockets, DB connections) implement <code>IDisposable</code>. The <code>using</code> statement or declaration calls <code>Dispose()</code> automatically, even on exceptions; multiple usings are disposed in reverse order. Async resources implement <code>IAsyncDisposable</code> (<code>await using</code>).</p>`,
    codeLang: 'csharp',
    code: `static async Task<string> ReadConfig(string path) {
    try {
        using var reader = new StreamReader(path);   // disposed at end of scope
        return await reader.ReadToEndAsync();
    }
    catch (FileNotFoundException) {
        return "{}";                                   // sensible default
    }
    catch (IOException e) when (e.HResult == -2147024864) {
        throw new InvalidOperationException("Config file is locked", e);
    }
}`,
    quiz: [
      Q('What does this print?', ['CF', 'C', 'F', 'FC'], 0, 'catch runs, then finally.', 'try { throw new InvalidOperationException(); }\ncatch (Exception) { Console.Write("C"); }\nfinally { Console.Write("F"); }'),
      Q('What does this print?', ['xba', 'xab', 'abx', 'bax'], 0, 'The body runs first; nested usings dispose innermost first.', 'class R : IDisposable {\n    private readonly string n;\n    public R(string n) { this.n = n; }\n    public void Dispose() => Console.Write(n);\n}\nusing (var a = new R("a"))\nusing (var b = new R("b")) { Console.Write("x"); }'),
      Q('Difference between `throw;` and `throw e;` in a catch block?', ['None', '`throw;` keeps the original stack trace; `throw e;` resets it', '`throw e;` is faster', '`throw;` swallows the exception'], 1, 'Always use `throw;` to rethrow.'),
      Q('What does an exception filter `when (...)` do?', ['Logs exceptions', 'Only enters the catch block if the condition is true', 'Retries the code', 'Suppresses all exceptions'], 1, 'The stack is not unwound if the filter is false.'),
      Q('What does this print?', ['-2147483648', '2147483648', 'OverflowException', '0'], 0, 'Integer arithmetic is unchecked by default and wraps around. Use checked { } to throw instead.', 'int x = int.MaxValue;\nx++;\nConsole.WriteLine(x);'),
    ],
  },
  {
    id: 'cs-memory', after: 'cs-exceptions', title: 'Memory, boxing & performance',
    body: `<p>Value types (structs, <code>int</code>, <code>bool</code>) are stored inline — in locals on the stack or inside their containing object. Reference types live on the managed heap and are cleaned up by the <b>generational GC</b> (gen 0, 1, 2 plus the Large Object Heap for objects ≥ 85 KB).</p>
<p><b>Boxing</b> wraps a value type in a heap object when it is treated as <code>object</code> or an interface — avoid it in hot loops. <code>ref</code>/<code>out</code>/<code>in</code> pass by reference.</p>
<p>Performance tools: <code>Span&lt;T&gt;</code>/<code>Memory&lt;T&gt;</code> slice data without copying, <code>ArrayPool</code> reuses buffers, <code>StringBuilder</code>, <code>ValueTask</code>, and BenchmarkDotNet to measure.</p>`,
    codeLang: 'csharp',
    code: `static void Reset(ref int value) => value = 0;
int score = 42;
Reset(ref score);
Console.WriteLine(score);   // 0

ReadOnlySpan<char> date = "2026-12-14".AsSpan();
int year = int.Parse(date[..4]);     // no substring allocation
Console.WriteLine(year);

object boxed = 5;          // boxing: heap allocation
int unboxed = (int)boxed;  // unboxing`,
    quiz: [
      Q('What does this print?', ['5', '10', '0', 'Compile error'], 0, 'Without ref, the method gets a copy of the int.', 'static void Double(int x) { x *= 2; }\nint n = 5;\nDouble(n);\nConsole.WriteLine(n);'),
      Q('What does this print?', ['10', '5', '0', 'Compile error'], 0, 'ref passes the variable itself.', 'static void Double(ref int x) { x *= 2; }\nint n = 5;\nDouble(ref n);\nConsole.WriteLine(n);'),
      Q('What is boxing?', ['Encrypting data', 'Wrapping a value type in a heap-allocated object', 'Casting between classes', 'Compressing arrays'], 1, 'It costs an allocation and GC pressure.'),
      Q('What is Span<T> for?', ['Threading', 'A view over contiguous memory that lets you slice without copying', 'Logging', 'Serialization'], 1, 'Stack-only type for high-performance parsing.'),
      Q('Which objects go to the Large Object Heap?', ['All arrays', 'Objects of about 85 KB or more', 'Strings only', 'Static objects'], 1, 'LOH is collected with gen 2.'),
    ],
  },
  {
    id: 'cs-testing', title: 'Testing with xUnit & Moq',
    body: `<p><b>xUnit</b> is the most common .NET test framework: <code>[Fact]</code> for a single test, <code>[Theory]</code> + <code>[InlineData(...)]</code> for parameterized tests, <code>Assert.Equal</code>, <code>Assert.Throws&lt;T&gt;</code>. NUnit and MSTest are alternatives.</p>
<p><b>Moq</b> (or NSubstitute) creates fakes for interfaces: <code>mock.Setup(r =&gt; r.Get(1)).Returns(user)</code> and <code>mock.Verify(m =&gt; m.Send(It.IsAny&lt;Email&gt;()), Times.Once)</code>.</p>
<p>For ASP.NET Core, <code>WebApplicationFactory&lt;Program&gt;</code> runs the real app in memory for integration tests; Testcontainers provides real databases.</p>`,
    codeLang: 'csharp',
    code: `public class DiscountTests {
    [Theory]
    [InlineData(100, 10, 90)]
    [InlineData(50, 0, 50)]
    public void Applies_percentage(decimal price, decimal pct, decimal expected) =>
        Assert.Equal(expected, Discount.Apply(price, pct));

    [Fact]
    public void Sends_receipt_once() {
        var mailer = new Mock<IMailer>();
        new Checkout(mailer.Object).Complete(orderId: 7);
        mailer.Verify(m => m.SendReceipt(7), Times.Once);
    }
}`,
    quiz: [
      Q('Which xUnit attribute runs a test with several data sets?', ['[Fact]', '[Theory] with [InlineData]', '[TestCase]', '[DataRow] only'], 1, '[TestCase] is NUnit, [DataRow] is MSTest.'),
      Q('What does mock.Verify(..., Times.Once) check?', ['That a method returned a value', 'That a method was called exactly once', 'Code coverage', 'Timing'], 1, 'Interaction testing.'),
      Q('What is WebApplicationFactory used for?', ['Creating controllers', 'Running the ASP.NET Core app in memory for integration tests', 'Deploying apps', 'Mocking HttpClient'], 1, 'It hosts the app with a test server.'),
      Q('How do you assert that code throws?', ['Assert.Fails', 'Assert.Throws<ArgumentException>(() => ...)', 'try/catch with Assert.True(false)', 'Assert.Exception'], 1, 'There is also Assert.ThrowsAsync for async code.'),
    ],
  },
]);
