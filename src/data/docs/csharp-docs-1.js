// C# examples for the .NET 10 SDK. See the first page for run instructions.
addDocs('csharp', "C# language fundamentals", [
  {
    id: 'csharp-doc-start', title: "The .NET SDK and your first C# program",
    body: [
      `<p>The .NET SDK builds and runs projects. The runtime executes managed code and provides services such as garbage collection. With the .NET 10 SDK, save a console example as <code>Program.cs</code> in an empty folder and run <code>dotnet run --file Program.cs -p:PublishAot=false</code>. The option keeps these examples on the managed runtime. Top-level statements become the program entry point. <a href="https://learn.microsoft.com/dotnet/core/sdk/file-based-apps">Microsoft Learn explains file-based apps</a>.</p>`,
      CODE(`Console.WriteLine("Hello, C# and .NET!");`, 'csharp'),
    ],
  },
  {
    id: 'csharp-doc-types', title: "Value types, reference types and var",
    body: [
      `<p>Assignments copy a value. For a struct, the value is the struct's data. For a class variable, the value is a reference to an object, so two variables can alias the same object. <code>var</code> infers a static type from the initializer.</p>`,
      CODE(`var count = 3;
var countCopy = count;
countCopy++;
var names = new List<string> { "Ada" };
var alias = names;
alias.Add("Grace");

Console.WriteLine($"{count}, {countCopy}, {names.Count}");`, 'csharp'),
    ],
  },
  {
    id: 'csharp-doc-nullability', title: "Nullable values and nullable references",
    body: [
      `<p><code>int?</code> can represent an integer or a missing value. With nullable analysis enabled, <code>string?</code> marks a reference that may be null. The compiler tracks possible nulls and warns about unsafe dereferences. The runtime can still receive null from external or unchecked code.</p>`,
      CODE(`#nullable enable
string? nickname = null;
int? score = 12;

Console.WriteLine(nickname?.Trim() ?? "Guest");
Console.WriteLine(score.GetValueOrDefault());`, 'csharp'),
    ],
  },
  {
    id: 'csharp-doc-numbers', title: "Numeric types, decimal and checked arithmetic",
    body: [
      `<p>Integer division truncates toward zero. A <code>decimal</code> literal uses the <code>m</code> suffix and is useful for base-10 values such as prices. Choose a rounding policy when the application requires one. Use <code>checked</code> where integral overflow should raise an exception.</p>`,
      CODE(`using System.Globalization;

var total = 19.95m * 2;
Console.WriteLine(total.ToString("0.00", CultureInfo.InvariantCulture));
Console.WriteLine(7 / 2);

int limit = int.MaxValue;
try
{
    Console.WriteLine(checked(limit + 1));
}
catch (OverflowException)
{
    Console.WriteLine("Overflow detected");
}`, 'csharp'),
    ],
  },
  {
    id: 'csharp-doc-patterns', title: "Control flow and switch expressions",
    body: [
      `<p>A switch expression matches patterns in order and returns a value. Put specific cases first and use a discard arm when every remaining input has a default result. A guard can add a condition to a pattern.</p>`,
      CODE(`static string Describe(int score) => score switch
{
    < 0 or > 100 => "Invalid",
    >= 90 => "Excellent",
    >= 60 => "Passed",
    _ => "Try again"
};

foreach (var score in new[] { 94, 60, -1 })
{
    Console.WriteLine(Describe(score));
}`, 'csharp'),
    ],
  },
  {
    id: 'csharp-doc-methods', title: "Methods, parameters and out values",
    body: [
      `<p>Parameters receive copies of their arguments by default, including copies of object references. An <code>out</code> parameter lets a method assign a caller variable. The Try pattern uses a Boolean to signal whether the output is usable.</p>`,
      CODE(`foreach (var input in new[] { "42", "no score" })
{
    if (int.TryParse(input, out var score))
        Console.WriteLine(score + 1);
    else
        Console.WriteLine("Invalid score");
}`, 'csharp'),
    ],
  },
]);

addDocs('csharp', "Types, design and resources", [
  {
    id: 'csharp-doc-classes', title: "Classes, properties and encapsulation",
    body: [
      `<p>Use a class to group state and behavior. A property can expose a value while restricting how callers change it. Validate any inputs that could break the object's invariants.</p>`,
      CODE(`var cart = new Cart();
cart.Add(3);
Console.WriteLine(cart.ItemCount);

sealed class Cart
{
    public int ItemCount { get; private set; }

    public void Add(int quantity)
    {
        if (quantity <= 0)
            throw new ArgumentOutOfRangeException(nameof(quantity));

        ItemCount = checked(ItemCount + quantity);
    }
}`, 'csharp'),
    ],
  },
  {
    id: 'csharp-doc-interfaces', title: "Interfaces and composition",
    body: [
      `<p>An interface defines a contract a caller can depend on. Constructor injection lets a caller supply an implementation, and composition combines behaviors through collaboration. This keeps replacements and tests local to the point where dependencies are chosen.</p>`,
      CODE(`var greeter = new Greeter(new FriendlyGreeting());
Console.WriteLine(greeter.For("Ada"));

interface IGreeting
{
    string Format(string name);
}

sealed class FriendlyGreeting : IGreeting
{
    public string Format(string name) => $"Hello, {name}!";
}

sealed class Greeter(IGreeting greeting)
{
    public string For(string name) => greeting.Format(name);
}`, 'csharp'),
    ],
  },
  {
    id: 'csharp-doc-records', title: "Records, value equality and with expressions",
    body: [
      `<p>Records generate equality that compares their components. A <code>with</code> expression creates a copy with named changes. A reference-valued component is copied as a reference, so sharing mutable components can affect both instances.</p>`,
      CODE(`var first = new Point(2, 3);
var second = new Point(2, 3);
var moved = first with { X = 5 };

Console.WriteLine(first == second);
Console.WriteLine($"{first.X} to {moved.X}");

record Point(int X, int Y);`, 'csharp'),
    ],
  },
  {
    id: 'csharp-doc-generics', title: "Generics and type constraints",
    body: [
      `<p>Generics preserve type information across reusable code. A constraint tells the compiler what operations are available on the type parameter. Choose the narrowest constraint that expresses what the method needs.</p>`,
      CODE(`Console.WriteLine(MaxOf(7, 3));
Console.WriteLine(MaxOf(2.5m, 1.0m).ToString(
    System.Globalization.CultureInfo.InvariantCulture));

static T MaxOf<T>(T first, T second) where T : IComparable<T>
{
    return first.CompareTo(second) >= 0 ? first : second;
}`, 'csharp'),
    ],
  },
  {
    id: 'csharp-doc-exceptions', title: "Exceptions and input validation",
    body: [
      `<p>Use a Try method for expected invalid input when the API provides one. Catch specific exceptions when you can recover or report the failure at a boundary. Inside a catch block, <code>throw;</code> rethrows the original exception while preserving its stack trace.</p>`,
      CODE(`try
{
    Console.WriteLine(RequireQuantity(0));
}
catch (ArgumentOutOfRangeException error)
{
    Console.WriteLine($"Invalid parameter: {error.ParamName}");
}

static int RequireQuantity(int quantity)
{
    if (quantity <= 0)
        throw new ArgumentOutOfRangeException(nameof(quantity));

    return quantity;
}`, 'csharp'),
    ],
  },
  {
    id: 'csharp-doc-disposal', title: "IDisposable, using and resource ownership",
    body: [
      `<p>Garbage collection reclaims managed memory. The <code>using</code> statement invokes <code>Dispose</code> on scope exit, including when an exception occurs. Use <code>await using</code> for a resource that implements <code>IAsyncDisposable</code> and needs asynchronous cleanup. Dispose resources your code owns.</p>`,
      CODE(`using (var buffer = new MemoryStream())
{
    buffer.WriteByte(42);
    buffer.Position = 0;
    Console.WriteLine(buffer.ReadByte());
}`, 'csharp'),
    ],
  },
]);
