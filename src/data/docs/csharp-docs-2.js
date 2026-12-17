// C# examples for the .NET 10 SDK. See the first page for run instructions.
addDocs('csharp', "Collections, LINQ and asynchronous work", [
  {
    id: 'csharp-doc-collections', title: "Lists, sets and dictionaries",
    body: [
      `<p>Use <code>List&lt;T&gt;</code> for an indexed sequence, <code>HashSet&lt;T&gt;</code> for unique membership and <code>Dictionary&lt;TKey,TValue&gt;</code> for key lookup. Choose an equality comparer that matches your domain and use <code>TryGetValue</code> when a key can be missing.</p>`,
      CODE(`var names = new List<string> { "Ada", "Grace", "Ada" };
var distinct = new HashSet<string>(names, StringComparer.Ordinal);
var scores = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase)
{
    ["Ada"] = 95
};

Console.WriteLine($"{names.Count} entries, {distinct.Count} unique");
Console.WriteLine(scores.TryGetValue("ada", out var score) ? score : 0);`, 'csharp'),
    ],
  },
  {
    id: 'csharp-doc-linq', title: "LINQ filtering, projection and materialization",
    body: [
      `<p>Operators such as <code>Where</code> and <code>Select</code> defer work until enumeration. <code>ToArray</code> materializes the query immediately. Enumerating a deferred query again can revisit the source and observe updates. Consider the cost of repeat enumeration.</p>`,
      CODE(`var scores = new List<int> { 60, 95, 78 };
var query = scores.Where(score => score >= 80).Select(score => score + 1);
var snapshot = query.ToArray();

scores.Add(80);
Console.WriteLine(string.Join(", ", snapshot));
Console.WriteLine(string.Join(", ", query));`, 'csharp'),
    ],
  },
  {
    id: 'csharp-doc-iterators', title: "Iterators and yield return",
    body: [
      `<p>An iterator with <code>yield return</code> computes items as the caller requests them, and enumeration can stop early. Code inside an iterator normally begins executing at the first move through the sequence, which can also defer validation and exceptions.</p>`,
      CODE(`foreach (var square in Squares().Take(3))
{
    Console.WriteLine(square);
}

static IEnumerable<int> Squares()
{
    for (var number = 1; number <= 10; number++)
        yield return number * number;
}`, 'csharp'),
    ],
  },
  {
    id: 'csharp-doc-async', title: "Tasks, async and await",
    body: [
      `<p>A <code>Task&lt;T&gt;</code> represents work whose result may arrive later. Awaiting an incomplete task lets the caller continue without blocking a thread. Start independent operations before awaiting them together. Use asynchronous APIs for I/O and let exceptions propagate to an appropriate caller.</p>`,
      CODE(`Task<int> first = FetchScoreAsync(12);
Task<int> second = FetchScoreAsync(30);
int[] scores = await Task.WhenAll(first, second);
Console.WriteLine(scores.Sum());

static async Task<int> FetchScoreAsync(int score)
{
    await Task.Delay(20);
    return score;
}`, 'csharp'),
    ],
  },
  {
    id: 'csharp-doc-cancellation', title: "Cooperative cancellation",
    body: [
      `<p>A <code>CancellationTokenSource</code> signals a request through its token. Pass the token to each operation that supports cancellation and check it inside long-running loops. A canceled operation may surface <code>OperationCanceledException</code> when awaited.</p>`,
      CODE(`using var source = new CancellationTokenSource();
source.Cancel();

try
{
    await Task.Delay(TimeSpan.FromSeconds(1), source.Token);
}
catch (OperationCanceledException) when (source.IsCancellationRequested)
{
    Console.WriteLine("Canceled");
}`, 'csharp'),
    ],
  },
  {
    id: 'csharp-doc-concurrency', title: "Shared state and atomic updates",
    body: [
      `<p>A counter increment reads, adds and writes. <code>Interlocked.Increment</code> performs this update atomically. Use a lock or redesign ownership when one invariant spans several values. Await task completion before reading the final result.</p>`,
      CODE(`int count = 0;
Task[] jobs = Enumerable.Range(0, 4).Select(_ => Task.Run(() =>
{
    for (var index = 0; index < 500; index++)
        Interlocked.Increment(ref count);
})).ToArray();

await Task.WhenAll(jobs);
Console.WriteLine(count);`, 'csharp'),
    ],
  },
]);

addDocs('csharp', "Building and testing .NET applications", [
  {
    id: 'csharp-doc-configuration', title: "Configuration and typed values",
    body: [
      `<p>Treat environment settings as external inputs. Parse them, validate their range and make the fallback explicit. In a hosted app, the standard configuration system can combine settings files, environment variables and command-line arguments. Keep secrets outside source control.</p>`,
      CODE(`string? configuredLimit = "25";
int limit = int.TryParse(configuredLimit, out var value) && value is >= 1 and <= 100
    ? value
    : 10;

Console.WriteLine(limit);`, 'csharp'),
    ],
  },
  {
    id: 'csharp-doc-json', title: "JSON and typed data contracts",
    body: [
      `<p>Use <code>System.Text.Json</code> to serialize a known shape and deserialize to a typed object. Match the naming policy expected by the client and check for null or invalid content at input boundaries. Explicit contracts help separate API payloads from internal state.</p>`,
      CODE(`using System.Text.Json;

var options = new JsonSerializerOptions(JsonSerializerDefaults.Web);
var json = JsonSerializer.Serialize(new InventoryItem("Pencil", 4), options);
var item = JsonSerializer.Deserialize<InventoryItem>(json, options)
    ?? throw new InvalidOperationException("Expected an inventory item");

Console.WriteLine(json);
Console.WriteLine(item.Name);

record InventoryItem(string Name, int InStock);`, 'csharp'),
    ],
  },
  {
    id: 'csharp-doc-di', title: "Dependency injection and service lifetimes",
    body: [
      `<p>A transient service is created each time it is resolved. A scoped service is reused within its scope, which usually means one HTTP request in ASP.NET Core. A singleton is shared for the application's lifetime, so protect mutable state and keep scoped dependencies inside their scopes. <a href="https://learn.microsoft.com/dotnet/core/extensions/dependency-injection/service-lifetimes">Microsoft Learn documents each lifetime</a>.</p>`,
      CODE(`#:sdk Microsoft.NET.Sdk.Web
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddScoped<RequestContext>();
using var app = builder.Build();
using var firstScope = app.Services.CreateScope();
using var secondScope = app.Services.CreateScope();

var first = firstScope.ServiceProvider.GetRequiredService<RequestContext>();
var same = firstScope.ServiceProvider.GetRequiredService<RequestContext>();
var different = secondScope.ServiceProvider.GetRequiredService<RequestContext>();
Console.WriteLine(ReferenceEquals(first, same));
Console.WriteLine(ReferenceEquals(first, different));

sealed class RequestContext;`, 'csharp'),
    ],
  },
  {
    id: 'csharp-doc-minimal-api', title: "ASP.NET Core minimal APIs",
    body: [
      `<p>A minimal API maps an HTTP method and route to a handler. Use response status codes to distinguish a returned resource from a missing one. Save this example as <code>Program.cs</code> and run <code>dotnet run --file Program.cs -p:PublishAot=false -- --urls http://127.0.0.1:5051</code>. Open <a href="http://127.0.0.1:5051/items/1">the local endpoint</a> for a 200 response with JSON. <code>/items/2</code> returns 404. Stop the server with Ctrl+C.</p>`,
      CODE(`#:sdk Microsoft.NET.Sdk.Web
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.MapGet("/items/{id:int}", IResult (int id) =>
    id == 1 ? Results.Ok(new Item(1, "Pencil")) : Results.NotFound());

app.Run();

record Item(int Id, string Name);`, 'csharp'),
    ],
  },
  {
    id: 'csharp-doc-queries', title: "IEnumerable, IQueryable and query execution",
    body: [
      `<p><code>IEnumerable&lt;T&gt;</code> composes operations to run in .NET. <code>IQueryable&lt;T&gt;</code> can build an expression tree for a provider such as Entity Framework Core to translate. In a database query, project what you need and limit the result before materializing. This array-backed example illustrates the query shape using an in-memory provider.</p>`,
      CODE(`IQueryable<string> names = new[] { "Ada", "Grace", "Alan" }.AsQueryable();

string[] rows = names
    .Where(name => name.StartsWith("A"))
    .OrderBy(name => name)
    .Take(2)
    .ToArray();

Console.WriteLine(string.Join(", ", rows));`, 'csharp'),
    ],
  },
  {
    id: 'csharp-doc-testing', title: "Testing behavior and edge cases",
    body: [
      `<p>Call code with concrete inputs and compare observable outcomes. Include a normal case and values on either side of a boundary. This package-free example throws on failure. In a test project, use your framework's assertions and run the suite with <code>dotnet test</code>.</p>`,
      CODE(`foreach (var (subtotal, expected) in new[] { (49.99m, false), (50m, true), (75m, true) })
{
    bool actual = HasFreeShipping(subtotal);
    if (actual != expected)
        throw new InvalidOperationException($"Unexpected result for {subtotal}");
}

Console.WriteLine("Three checks passed");

static bool HasFreeShipping(decimal subtotal) => subtotal >= 50m;`, 'csharp'),
    ],
  },
]);
