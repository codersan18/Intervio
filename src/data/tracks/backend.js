// Backend technologies
addTrack({
  id: 'java', name: 'Java', category: 'backend', icon: 'Jv', color: '#f89820', roleId: 'java',
  blurb: 'The enterprise workhorse: OOP, collections, exceptions and concurrency on the JVM.',
  lessons: [
    {
      id: 'java-basics', title: 'Classes, objects & the JVM',
      body: `<p>Java is statically typed and object-oriented. Code lives in <b>classes</b>; the <code>main</code> method is the entry point. Source is compiled to <b>bytecode</b> that runs on the <b>JVM</b>, which is why Java is "write once, run anywhere".</p>
<ul><li>Primitive types (<code>int</code>, <code>double</code>, <code>boolean</code>) vs reference types (objects). Primitives are compared with <code>==</code>; objects with <code>.equals()</code>.</li>
<li><code>String</code> is immutable; build strings in loops with <code>StringBuilder</code>.</li>
<li>Modern Java has <code>record</code> for compact data carriers with final components and <code>var</code> for local type inference.</li></ul>`,
      codeLang: 'java',
      code: `record Employee(String name, double salary) {}

public class Main {
    public static void main(String[] args) {
        var team = java.util.List.of(new Employee("Ada", 120000), new Employee("Alan", 95000));
        double total = 0;
        for (Employee e : team) total += e.salary();
        System.out.println("Payroll: " + total);

        String a = new String("hi"), b = new String("hi");
        System.out.println(a == b);       // false: different objects
        System.out.println(a.equals(b));  // true: same content
    }
}`,
      quiz: [
        Q('How should you compare two String values for equal content?', ['a == b', 'a.equals(b)', 'a.compareTo(b) == 1', 'a === b'], 1, '== compares references; equals compares content.'),
        Q('What does the JVM execute?', ['Java source files', 'Bytecode (.class files)', 'Machine code only', 'JavaScript'], 1, 'javac compiles to bytecode; the JVM interprets/JIT-compiles it.'),
        Q('What is a Java record?', ['A database row', 'A data carrier with final components and generated accessors, equals and hashCode', 'A logging API', 'A mutable map'], 1, 'Records (Java 16+) remove boilerplate for data carriers.'),
      ],
    },
    {
      id: 'java-collections', title: 'Collections & streams',
      body: `<p>The Collections Framework provides <code>List</code> (<code>ArrayList</code>, <code>LinkedList</code>), <code>Set</code> (<code>HashSet</code>, <code>TreeSet</code>), <code>Map</code> (<code>HashMap</code>, <code>TreeMap</code>) and <code>Queue</code>/<code>Deque</code>.</p>
<p>The <b>Stream API</b> processes collections declaratively: <code>filter</code>, <code>map</code>, <code>sorted</code>, <code>collect</code>. Streams are lazy and don’t modify the source.</p>`,
      codeLang: 'java',
      code: `List<String> names = List.of("ada", "alan", "grace", "linus");

List<String> result = names.stream()
    .filter(n -> n.length() > 3)
    .map(String::toUpperCase)
    .sorted()
    .toList();               // [ALAN, GRACE, LINUS]

Map<Integer, List<String>> byLength = names.stream()
    .collect(Collectors.groupingBy(String::length));`,
      quiz: [
        Q('Which collection gives average O(1) lookup by key?', ['ArrayList', 'TreeMap', 'HashMap', 'LinkedList'], 2, 'HashMap is a hash table; TreeMap is O(log n) but sorted.'),
        Q('Which keeps elements sorted?', ['HashSet', 'TreeSet', 'ArrayList', 'HashMap'], 1, 'TreeSet is backed by a red-black tree.'),
        Q('Do stream operations modify the original list?', ['Yes', 'No — they produce new results', 'Only map()', 'Only sorted()'], 1, 'Streams are a pipeline over the source, not a mutation of it.'),
      ],
    },
    {
      id: 'java-concurrency', title: 'Exceptions & concurrency',
      body: `<p><b>Checked</b> exceptions (e.g. <code>IOException</code>) must be caught or declared; <b>unchecked</b> ones extend <code>RuntimeException</code>. Use try-with-resources to close files and connections automatically.</p>
<p>For concurrency, prefer <code>ExecutorService</code> and <code>CompletableFuture</code> over raw threads. Protect shared mutable state with <code>synchronized</code>, locks, atomic classes or concurrent collections. Java 21 adds <b>virtual threads</b> — very cheap threads for I/O-heavy servers.</p>`,
      codeLang: 'java',
      code: `try (var reader = Files.newBufferedReader(Path.of("data.txt"))) {
    System.out.println(reader.readLine());
} catch (IOException e) {
    log.error("Could not read file", e);
}

try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
    var futures = urls.stream().map(u -> executor.submit(() -> fetch(u))).toList();
}`,
      quiz: [
        Q('What does try-with-resources guarantee?', ['No exceptions', 'Resources implementing AutoCloseable are closed automatically', 'Faster I/O', 'Retries'], 1, 'close() is called even if an exception is thrown.'),
        Q('Which is thread-safe for concurrent puts and gets?', ['HashMap', 'ConcurrentHashMap', 'TreeMap', 'ArrayList'], 1, 'ConcurrentHashMap supports concurrent access without global locking.'),
        Q('What are virtual threads best for?', ['CPU-heavy math', 'Huge numbers of concurrent blocking I/O tasks', 'GPU work', 'Replacing processes'], 1, 'They make thread-per-request servers scale cheaply.'),
      ],
    },
  ],
});

addTrack({
  id: 'spring-boot', name: 'Spring Boot', category: 'backend', icon: 'Sp', color: '#6db33f',
  blurb: 'The most popular Java framework for REST APIs and microservices.',
  lessons: [
    {
      id: 'spring-di', title: 'Spring Boot, beans & dependency injection',
      body: `<p>Spring Boot builds production-ready Spring apps with <b>auto-configuration</b> (sensible defaults based on dependencies on the classpath) and an embedded server.</p>
<p>The Spring <b>IoC container</b> creates and wires <b>beans</b>. Annotate classes with <code>@Component</code>, <code>@Service</code>, <code>@Repository</code> or <code>@RestController</code>; dependencies are injected — prefer <b>constructor injection</b> (immutable, easy to test).</p>
<p>Configuration lives in <code>application.yml</code>/<code>.properties</code>, with <b>profiles</b> (dev, prod) for environment-specific values.</p>`,
      codeLang: 'java',
      code: `@SpringBootApplication
public class ShopApplication {
    public static void main(String[] args) { SpringApplication.run(ShopApplication.class, args); }
}

@Service
public class OrderService {
    private final OrderRepository orders;
    public OrderService(OrderRepository orders) { this.orders = orders; } // constructor injection
    public Order place(Order o) { return orders.save(o); }
}`,
      quiz: [
        Q('What is auto-configuration?', ['Automatic code generation', 'Spring Boot configuring beans automatically based on classpath and properties', 'A deployment tool', 'A testing library'], 1, 'Adding spring-boot-starter-web, for example, configures Tomcat and Spring MVC.'),
        Q('Which injection style is recommended?', ['Field injection with @Autowired', 'Constructor injection', 'Setter injection always', 'Static fields'], 1, 'Constructor injection allows final fields and simple unit tests.'),
        Q('What is a Spring bean?', ['A JSON file', 'An object created and managed by the Spring container', 'A database table', 'A thread'], 1, 'The container controls its lifecycle and dependencies.'),
      ],
    },
    {
      id: 'spring-rest', title: 'REST controllers & validation',
      body: `<p><code>@RestController</code> classes map HTTP requests to methods with <code>@GetMapping</code>, <code>@PostMapping</code>, etc. Use <code>@PathVariable</code>, <code>@RequestParam</code> and <code>@RequestBody</code> for inputs.</p>
<p>Validate input with Bean Validation (<code>@Valid</code>, <code>@NotBlank</code>, <code>@Email</code>) and handle errors centrally with <code>@RestControllerAdvice</code>. Return proper status codes with <code>ResponseEntity</code>.</p>`,
      codeLang: 'java',
      code: `@RestController
@RequestMapping("/api/users")
public class UserController {
    private final UserService users;
    public UserController(UserService users) { this.users = users; }

    @GetMapping("/{id}")
    public UserDto get(@PathVariable long id) { return users.find(id); }

    @PostMapping
    public ResponseEntity<UserDto> create(@Valid @RequestBody CreateUser req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(users.create(req));
    }
}
record CreateUser(@NotBlank String name, @Email String email) {}`,
      quiz: [
        Q('Which annotation binds the JSON request body to an object?', ['@PathVariable', '@RequestBody', '@RequestParam', '@Body'], 1, 'Jackson deserialises the body into the parameter type.'),
        Q('Where do you centralise exception-to-HTTP-response mapping?', ['In every controller method', '@RestControllerAdvice with @ExceptionHandler', 'In application.yml', 'In the repository'], 1, 'One place for consistent error responses.'),
        Q('Which status code fits a successful creation?', ['200', '201', '204', '302'], 1, '201 Created, ideally with a Location header.'),
      ],
    },
    {
      id: 'spring-data', title: 'Spring Data JPA & transactions',
      body: `<p><b>Spring Data JPA</b> generates repository implementations from interfaces: <code>findByEmail(String email)</code> becomes a query automatically. Entities are classes annotated with <code>@Entity</code>.</p>
<p><code>@Transactional</code> wraps a method in a database transaction (commit on success, rollback on runtime exceptions).</p>
<p>Watch for the <b>N+1 query problem</b> with lazy relationships — fix it with fetch joins or entity graphs.</p>`,
      codeLang: 'java',
      code: `@Entity
public class Customer {
    @Id @GeneratedValue Long id;
    String email;
    @OneToMany(mappedBy = "customer") List<Order> orders;
}

public interface CustomerRepository extends JpaRepository<Customer, Long> {
    Optional<Customer> findByEmail(String email);
    @Query("select c from Customer c join fetch c.orders where c.id = :id")
    Optional<Customer> findWithOrders(Long id);
}`,
      quiz: [
        Q('What is the N+1 query problem?', ['Too many indexes', 'Loading a list then running one extra query per item for a relationship', 'A failed migration', 'A pagination bug'], 1, 'Fetch joins or entity graphs load the relationship in one query.'),
        Q('By default, @Transactional rolls back on…', ['Any exception', 'Unchecked (runtime) exceptions', 'Checked exceptions only', 'Nothing'], 1, 'Checked exceptions commit unless rollbackFor is configured.'),
        Q('How does Spring Data create findByEmail?', ['You must write SQL', 'It derives the query from the method name', 'It calls a stored procedure', 'It scans all rows in Java'], 1, 'Query derivation parses the method name.'),
      ],
    },
  ],
  interview: {
    topics: 'Spring Boot auto-configuration and starters, IoC and dependency injection, bean scopes, REST controllers, validation and exception handling, Spring Data JPA, transactions, Spring Security (JWT/OAuth2), profiles and configuration, Actuator, testing, and microservices with Spring Cloud',
    questions: [
      IQ('What is the difference between Spring and Spring Boot?', 'auto-config|autoconfig;starter;embedded|tomcat|server;convention|boilerplate', 'Spring is the core framework (DI, MVC, data). Spring Boot adds auto-configuration, starter dependencies, an embedded server and production features (Actuator) so apps run with minimal configuration.'),
      IQ('Explain dependency injection and bean scopes in Spring.', 'ioc|container;inject|constructor;singleton;prototype|request|session', 'The IoC container creates beans and injects their dependencies (constructor injection preferred). Default scope is singleton; others include prototype (new each time), request and session for web apps.'),
      IQ('How does @Transactional work?', 'proxy|aop;commit;rollback;runtime|unchecked;self-invocation|same class', 'Spring wraps the bean in a proxy that begins a transaction, commits on success and rolls back on runtime exceptions. Calls from within the same class bypass the proxy, so the annotation has no effect there.'),
      IQ('How would you secure a Spring Boot REST API?', 'spring security;jwt|token|oauth;filter;password|bcrypt;https|cors|role', 'Use Spring Security with stateless JWT or OAuth2 resource server, hash passwords with BCrypt, role-based authorisation (@PreAuthorize), HTTPS, CORS configuration, input validation and rate limiting.'),
      IQ('What is the N+1 problem in JPA and how do you fix it?', 'lazy;one query per|extra quer|n\\+1;fetch join|entity graph|batch', 'Loading N parents then lazily loading each child collection triggers N extra queries. Fix with JOIN FETCH, @EntityGraph, batch fetching or DTO projections.'),
      IQ('How do you handle exceptions globally in Spring Boot?', 'controlleradvice|restcontrolleradvice;exceptionhandler;status|responseentity;problem', 'Use @RestControllerAdvice with @ExceptionHandler methods to map exceptions to consistent HTTP responses (e.g. RFC 7807 ProblemDetail) and correct status codes.'),
    ],
  },
});

addTrack({
  id: 'nodejs', name: 'Node.js', category: 'backend', icon: 'Nd', color: '#5fa04e', docsLang: 'node',
  blurb: 'JavaScript on the server: the event loop, modules, Express APIs and streams.',
  lessons: [
    {
      id: 'node-runtime', title: 'The Node.js runtime & event loop',
      body: `<p>Node.js runs JavaScript outside the browser on Chrome’s V8 engine. It uses a <b>single-threaded event loop</b> with <b>non-blocking I/O</b>: while waiting for disk or network, it handles other requests. libuv’s thread pool does file system and crypto work in the background.</p>
<p>This makes Node great for I/O-heavy APIs, but CPU-heavy work blocks the loop — move it to <code>worker_threads</code> or another service.</p>
<p>Modules: modern projects use ES modules (<code>import</code>/<code>export</code>, <code>"type": "module"</code>); older ones use CommonJS (<code>require</code>).</p>`,
      codeLang: 'js',
      code: `import { readFile } from 'node:fs/promises';

console.log('1. start');
const data = await readFile('config.json', 'utf8');  // non-blocking
console.log('2. read', data.length, 'bytes');

// BAD: blocks every other request for seconds
// while (Date.now() < end) {}`,
      quiz: [
        Q('Why is Node.js good for I/O-heavy servers?', ['It is multi-threaded by default', 'Non-blocking I/O lets one thread serve many concurrent requests', 'It compiles to C', 'It has no garbage collector'], 1, 'The event loop keeps working while I/O is pending.'),
        Q('What happens if a request handler runs a long CPU loop?', ['Nothing', 'It blocks the event loop so all other requests wait', 'Node spawns a thread automatically', 'It is moved to the GPU'], 1, 'Offload CPU work to worker threads or separate services.'),
        Q('Which module system uses import/export?', ['CommonJS', 'ES modules', 'AMD', 'UMD'], 1, 'ESM is the standard; CommonJS uses require/module.exports.'),
      ],
    },
    {
      id: 'node-express', title: 'Building REST APIs with Express',
      body: `<p><b>Express</b> is the classic minimal web framework (Fastify and NestJS are popular alternatives). Requests flow through a chain of <b>middleware</b> functions <code>(req, res, next)</code> — for parsing JSON, auth, logging — before reaching a route handler.</p>
<p>Always validate input, return proper status codes and have an error-handling middleware with four arguments <code>(err, req, res, next)</code>.</p>`,
      codeLang: 'js',
      code: `import express from 'express';
const app = express();
app.use(express.json());

const auth = (req, res, next) => req.headers.authorization ? next() : res.status(401).json({ error: 'Unauthorized' });

app.get('/api/todos/:id', auth, async (req, res, next) => {
  try {
    const todo = await db.todos.find(req.params.id);
    if (!todo) return res.status(404).json({ error: 'Not found' });
    res.json(todo);
  } catch (err) { next(err); }
});

app.use((err, req, res, next) => res.status(500).json({ error: 'Internal error' }));
app.listen(3000);`,
      quiz: [
        Q('What does calling next() in middleware do?', ['Ends the response', 'Passes control to the next middleware/handler', 'Restarts the server', 'Retries the request'], 1, 'Without next() or a response, the request hangs.'),
        Q('How does Express recognise error-handling middleware?', ['Its name', 'It takes four arguments (err, req, res, next)', 'It is registered first', 'It returns a promise'], 1, 'The arity tells Express it handles errors.'),
        Q('Which status code for a missing resource?', ['400', '401', '404', '500'], 2, '404 Not Found.'),
      ],
    },
    {
      id: 'node-production', title: 'Streams, config & production readiness',
      body: `<p><b>Streams</b> process data piece by piece (files, HTTP bodies) instead of loading it all into memory — use <code>pipeline()</code> to connect them and handle errors.</p>
<p>Production checklist: configuration from environment variables (never commit secrets), structured logging, graceful shutdown on <code>SIGTERM</code>, a process manager or containers, run multiple instances (cluster or orchestration) to use all CPU cores, and keep dependencies updated (<code>npm audit</code>).</p>`,
      codeLang: 'js',
      code: `import { pipeline } from 'node:stream/promises';
import { createReadStream, createWriteStream } from 'node:fs';
import { createGzip } from 'node:zlib';

await pipeline(createReadStream('big.log'), createGzip(), createWriteStream('big.log.gz'));

const server = app.listen(process.env.PORT ?? 3000);
process.on('SIGTERM', () => server.close(() => process.exit(0)));`,
      quiz: [
        Q('Why use streams for a 5 GB file?', ['They are encrypted', 'They process chunks with constant memory instead of loading 5 GB', 'They are synchronous', 'They compress automatically'], 1, 'Streams keep memory usage low and start output sooner.'),
        Q('Where should database passwords come from?', ['Hard-coded constants', 'Environment variables or a secrets manager', 'package.json', 'The client'], 1, 'Keep secrets out of source control.'),
        Q('How do you use all CPU cores with Node?', ['It happens automatically', 'Run multiple processes (cluster/PM2/containers) behind a load balancer', 'Use more async/await', 'Increase heap size'], 1, 'One Node process uses one main thread.'),
      ],
    },
  ],
  interview: {
    topics: 'the Node.js event loop and libuv, non-blocking I/O, async patterns (callbacks, promises, async/await), Express/NestJS middleware, error handling, streams and buffers, worker threads and clustering, security (input validation, rate limiting, secrets), and performance',
    questions: [
      IQ('Explain the Node.js event loop.', 'single thread|single-thread;non-blocking|asynchronous;libuv;phase|timer|poll|callback;microtask', 'Node runs JS on one thread. Async I/O is delegated to the OS or libuv’s thread pool; when it completes, callbacks are queued. The event loop cycles through phases (timers, poll, check, close), running process.nextTick and promise microtasks between them.'),
      IQ('How do you handle CPU-intensive tasks in Node.js?', 'worker thread|worker_threads;block;child process|cluster;queue|offload', 'Don’t run them on the main thread. Use worker_threads, child processes, or offload to a job queue/separate service, and scale with clustering or multiple instances.'),
      IQ('What is middleware in Express?', 'req;res;next;chain|order;auth|logging|pars', 'Functions with (req, res, next) that run in order for matching requests to parse bodies, authenticate, log, etc. They either end the response or call next(); error middleware takes four arguments.'),
      IQ('What is the difference between process.nextTick, setImmediate and setTimeout?', 'nexttick|before;setimmediate|check;settimeout|timer;microtask', 'process.nextTick callbacks run immediately after the current operation, before promise microtasks and I/O; setTimeout(fn, 0) runs in the timers phase; setImmediate runs in the check phase after I/O callbacks.'),
      IQ('How do you secure a Node.js API?', 'validat;helmet|header;rate limit;secret|env;sql injection|parameter|sanitiz;dependenc|audit', 'Validate and sanitise input, use parameterised queries, set security headers (helmet), rate-limit, authenticate properly (hashed passwords, JWT/sessions), keep secrets in env/secret stores, use HTTPS and audit dependencies.'),
      IQ('What are streams in Node.js and when would you use them?', 'chunk|piece;memory;readable|writable|transform|duplex;pipe|pipeline|backpressure', 'Streams handle data in chunks (readable, writable, duplex, transform), keeping memory low for large files or network data. pipeline() connects them and manages backpressure and errors.'),
    ],
  },
});

addTrack({
  id: 'csharp', name: 'C# & .NET', category: 'backend', icon: 'C#', color: '#9b4f96',
  blurb: 'Microsoft’s modern platform: C#, LINQ, async/await and ASP.NET Core APIs.',
  lessons: [
    {
      id: 'cs-basics', title: 'C# fundamentals',
      body: `<p>C# is a statically typed, object-oriented language running on <b>.NET</b> (cross-platform). Key features:</p>
<ul><li><b>Value types</b> (<code>struct</code>, <code>int</code>) are copied; <b>reference types</b> (<code>class</code>) are shared by reference.</li>
<li><b>Properties</b> with get/set, <code>record</code> types for immutable data, <b>nullable reference types</b> (<code>string?</code>) to avoid null bugs.</li>
<li><b>Interfaces</b>, generics and pattern matching (<code>switch</code> expressions).</li></ul>`,
      codeLang: 'csharp',
      code: `public record Product(string Name, decimal Price);

public interface IDiscount { decimal Apply(decimal price); }

public class Percent(decimal pct) : IDiscount {
    public decimal Apply(decimal price) => price * (1 - pct / 100);
}

var p = new Product("Book", 20m);
IDiscount d = new Percent(10);
Console.WriteLine($"{p.Name}: {d.Apply(p.Price)}");   // Book: 18.0`,
      quiz: [
        Q('What happens when you assign a struct to another variable?', ['Both refer to the same object', 'The value is copied', 'It becomes null', 'Compile error'], 1, 'Structs are value types.'),
        Q('What does string? mean with nullable reference types enabled?', ['A regex', 'A string that may be null', 'An optional parameter', 'A char'], 1, 'The compiler warns when you dereference possibly-null values.'),
        Q('Which type is best for money values in C#?', ['float', 'double', 'decimal', 'int'], 2, 'decimal avoids binary floating-point rounding errors.'),
      ],
    },
    {
      id: 'cs-linq-async', title: 'LINQ & async/await',
      body: `<p><b>LINQ</b> queries collections and databases with methods like <code>Where</code>, <code>Select</code>, <code>OrderBy</code>, <code>GroupBy</code>. Queries are <b>deferred</b> — they run when enumerated (e.g. <code>ToList()</code>).</p>
<p><code>async</code>/<code>await</code> with <code>Task</code> keeps threads free during I/O. Avoid <code>.Result</code>/<code>.Wait()</code> (deadlocks, blocked threads) — be "async all the way".</p>`,
      codeLang: 'csharp',
      code: `var expensive = products
    .Where(p => p.Price > 100)
    .OrderByDescending(p => p.Price)
    .Select(p => p.Name)
    .ToList();

public async Task<User?> GetUserAsync(int id, CancellationToken ct)
{
    var response = await _http.GetAsync($"/users/{id}", ct);
    if (!response.IsSuccessStatusCode) return null;
    return await response.Content.ReadFromJsonAsync<User>(cancellationToken: ct);
}`,
      quiz: [
        Q('When does a LINQ query like Where(...).Select(...) execute?', ['Immediately', 'When it is enumerated (foreach, ToList, Count…)', 'At compile time', 'Never'], 1, 'Deferred execution.'),
        Q('Why avoid task.Result in ASP.NET code?', ['It is slower to type', 'It blocks a thread and can deadlock', 'It throws always', 'It is deprecated'], 1, 'Use await instead.'),
        Q('What is a CancellationToken for?', ['Security tokens', 'Cooperatively cancelling long-running async work', 'Rate limiting', 'Logging'], 1, 'Pass it down so work stops when the request is aborted.'),
      ],
    },
    {
      id: 'cs-aspnet', title: 'ASP.NET Core Web APIs & EF Core',
      body: `<p><b>ASP.NET Core</b> builds web APIs with controllers or <b>Minimal APIs</b>. It has built-in <b>dependency injection</b> with three lifetimes: <code>Singleton</code>, <code>Scoped</code> (per request) and <code>Transient</code>. Requests pass through a <b>middleware pipeline</b> (auth, routing, CORS).</p>
<p><b>Entity Framework Core</b> is the ORM: a <code>DbContext</code> with <code>DbSet&lt;T&gt;</code> tables, LINQ queries translated to SQL, and migrations to evolve the schema.</p>`,
      codeLang: 'csharp',
      code: `var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<ShopDb>(o => o.UseNpgsql(builder.Configuration.GetConnectionString("Db")));
builder.Services.AddScoped<IOrderService, OrderService>();
var app = builder.Build();

app.MapGet("/orders/{id:int}", async (int id, ShopDb db) =>
    await db.Orders.FindAsync(id) is { } order ? Results.Ok(order) : Results.NotFound());

app.Run();`,
      quiz: [
        Q('Which DI lifetime creates one instance per HTTP request?', ['Singleton', 'Scoped', 'Transient', 'Static'], 1, 'DbContext is typically scoped.'),
        Q('What does an EF Core migration do?', ['Moves servers', 'Applies versioned schema changes to the database', 'Backs up data', 'Caches queries'], 1, 'Migrations keep the database in sync with the model.'),
        Q('What are Minimal APIs?', ['APIs with no auth', 'Lightweight endpoint definitions without controllers', 'gRPC services', 'A testing tool'], 1, 'app.MapGet/MapPost define routes directly.'),
      ],
    },
  ],
  interview: {
    topics: 'C# value vs reference types, classes/structs/records, interfaces and generics, LINQ and deferred execution, async/await and Tasks, garbage collection and IDisposable, ASP.NET Core middleware and dependency injection lifetimes, Entity Framework Core, and Web API design',
    questions: [
      IQ('What is the difference between value types and reference types in C#?', 'stack|copy|copied;heap|reference;struct;class', 'Value types (structs, int, bool) hold their data and are copied on assignment; reference types (classes, strings, arrays) hold a reference to an object on the heap, so copies share the same object.'),
      IQ('Explain async/await in C#.', 'task;await|non-blocking;thread|free;deadlock|result|wait;i/o|io', 'async methods return Task/Task<T>; await yields the thread while I/O is pending and resumes when done, improving scalability. Avoid blocking with .Result/.Wait(), use ConfigureAwait in libraries and pass CancellationTokens.'),
      IQ('What are the dependency injection lifetimes in ASP.NET Core?', 'singleton;scoped|per request;transient|every time|each', 'Singleton: one instance for the app; Scoped: one per request (e.g. DbContext); Transient: a new instance every time it is requested. Don’t inject scoped services into singletons.'),
      IQ('What is deferred execution in LINQ?', 'deferred|lazy;enumerat|tolist|foreach;multiple|again|re-run', 'LINQ queries are not executed when defined but when enumerated (foreach, ToList, Count). Enumerating twice runs the query twice; call ToList to materialise once.'),
      IQ('How does garbage collection work in .NET and what is IDisposable for?', 'generation|gen 0|gen0;managed;dispose|using;unmanaged|file|connection', 'The GC frees unreachable managed objects using generations (0, 1, 2). IDisposable/using releases unmanaged resources (files, sockets, DB connections) deterministically instead of waiting for the GC.'),
      IQ('What is the middleware pipeline in ASP.NET Core?', 'pipeline|order;request|response;next;authentication|routing|cors', 'Each request passes through an ordered chain of middleware (exception handling, HTTPS, routing, CORS, authentication, authorization, endpoints). Each can act and call the next or short-circuit; order matters.'),
    ],
  },
});

addTrack({
  id: 'golang', name: 'Go', category: 'backend', icon: 'Go', color: '#00add8',
  blurb: 'Simple, fast and built for concurrency — popular for cloud services and tooling.',
  lessons: [
    {
      id: 'go-basics', title: 'Go basics: types, structs & errors',
      body: `<p>Go is a compiled, statically typed language designed for simplicity. There are no classes — you define <b>structs</b> and attach <b>methods</b>.</p>
<ul><li>Short declaration: <code>x := 10</code>. Exported names start with a capital letter.</li>
<li>Errors are values: functions return <code>(result, error)</code> and callers check <code>if err != nil</code>.</li>
<li><b>Slices</b> are dynamic views over arrays; <b>maps</b> are hash tables.</li>
<li><code>defer</code> schedules cleanup to run when the function returns.</li></ul>`,
      codeLang: 'go',
      code: `type Account struct {
    Owner   string
    Balance float64
}

func (a *Account) Withdraw(amount float64) error {
    if amount > a.Balance {
        return fmt.Errorf("insufficient funds: have %.2f, need %.2f", a.Balance, amount)
    }
    a.Balance -= amount
    return nil
}

func main() {
    acc := &Account{Owner: "Ada", Balance: 50}
    if err := acc.Withdraw(80); err != nil {
        fmt.Println("error:", err)
    }
}`,
      quiz: [
        Q('How does Go usually report errors?', ['Exceptions with try/catch', 'Returning an error value as the last result', 'Global error variable', 'Panics only'], 1, 'Explicit error returns; panic is for truly unrecoverable situations.'),
        Q('Why use a pointer receiver (a *Account)?', ['It is faster to type', 'So the method can modify the original struct', 'It makes the method private', 'Required for all methods'], 1, 'Value receivers get a copy.'),
        Q('When does a deferred call run?', ['Immediately', 'When the surrounding function returns', 'At program exit', 'After 1 second'], 1, 'Commonly used to close files and unlock mutexes.'),
      ],
    },
    {
      id: 'go-concurrency', title: 'Goroutines & channels',
      body: `<p>A <b>goroutine</b> is a very lightweight thread managed by the Go runtime: <code>go doWork()</code>. Thousands can run at once.</p>
<p><b>Channels</b> pass values between goroutines safely: "Don’t communicate by sharing memory; share memory by communicating." Use <code>sync.WaitGroup</code> to wait for goroutines, <code>sync.Mutex</code> for shared state, <code>select</code> to wait on several channels, and <code>context.Context</code> for cancellation and timeouts.</p>`,
      codeLang: 'go',
      code: `func fetchAll(urls []string) []int {
    results := make(chan int, len(urls))
    var wg sync.WaitGroup
    for _, u := range urls {
        wg.Add(1)
        go func(url string) {
            defer wg.Done()
            results <- fetchStatus(url)
        }(u)
    }
    wg.Wait()
    close(results)
    var out []int
    for code := range results { out = append(out, code) }
    return out
}`,
      quiz: [
        Q('What is a goroutine?', ['An OS process', 'A lightweight function execution scheduled by the Go runtime', 'A channel type', 'A compiler flag'], 1, 'Goroutines start with a few KB of stack and are multiplexed onto OS threads.'),
        Q('What does sync.WaitGroup do?', ['Locks a variable', 'Waits for a collection of goroutines to finish', 'Creates channels', 'Limits CPU'], 1, 'Add, Done and Wait.'),
        Q('What is context.Context commonly used for?', ['Storing global config', 'Carrying deadlines and cancellation across API boundaries', 'Logging only', 'Type assertions'], 1, 'Pass ctx as the first argument to request-scoped functions.'),
      ],
    },
    {
      id: 'go-web', title: 'HTTP services & interfaces',
      body: `<p>The standard library’s <code>net/http</code> is production-ready: handlers implement <code>ServeHTTP</code> or are plain functions. Go 1.22+ routing supports methods and path parameters.</p>
<p><b>Interfaces</b> are satisfied implicitly — any type with the right methods implements it. Keep interfaces small (like <code>io.Reader</code>) and define them where they are used; this makes testing with fakes easy.</p>`,
      codeLang: 'go',
      code: `type UserStore interface {
    Get(ctx context.Context, id string) (User, error)
}

func userHandler(store UserStore) http.HandlerFunc {
    return func(w http.ResponseWriter, r *http.Request) {
        u, err := store.Get(r.Context(), r.PathValue("id"))
        if err != nil { http.Error(w, "not found", http.StatusNotFound); return }
        json.NewEncoder(w).Encode(u)
    }
}

func main() {
    mux := http.NewServeMux()
    mux.HandleFunc("GET /users/{id}", userHandler(newPgStore()))
    http.ListenAndServe(":8080", mux)
}`,
      quiz: [
        Q('How does a Go type implement an interface?', ['With the implements keyword', 'Implicitly, by having all its methods', 'By embedding it', 'Via annotations'], 1, 'Structural typing — no declaration needed.'),
        Q('Why define small interfaces like UserStore?', ['Required by the compiler', 'Decouples code and allows easy test fakes', 'Faster execution', 'Needed for JSON'], 1, '"The bigger the interface, the weaker the abstraction."'),
        Q('What does r.Context() give you in a handler?', ['The request body', 'A context cancelled when the client disconnects or the request ends', 'Global settings', 'The response writer'], 1, 'Pass it to DB and HTTP calls.'),
      ],
    },
  ],
  interview: {
    topics: 'Go types, structs and methods, interfaces (implicit), error handling, slices and maps internals, goroutines, channels, select, sync primitives, context, the Go scheduler, garbage collection, and building HTTP services',
    questions: [
      IQ('What are goroutines and how do they differ from OS threads?', 'lightweight|cheap;runtime|scheduler;stack|kb;thousands|many;m:n|multiplex', 'Goroutines are functions run concurrently by the Go runtime scheduler, with small growable stacks (a few KB), multiplexed onto a few OS threads (M:N). They are far cheaper to create and switch than threads.'),
      IQ('Explain buffered and unbuffered channels.', 'unbuffered|synchron|block;buffered|capacity;send|receive', 'An unbuffered channel blocks the sender until a receiver is ready (synchronisation). A buffered channel has capacity; sends block only when it is full and receives block when it is empty.'),
      IQ('How does error handling work in Go?', 'error value|return;if err != nil|check;wrap|%w|errors.is;panic', 'Errors are values returned as the last result and checked explicitly. Wrap with fmt.Errorf("...: %w", err) and inspect with errors.Is/errors.As. panic/recover is reserved for unrecoverable bugs.'),
      IQ('How are interfaces implemented in Go?', 'implicit;method;small|io.reader;duck|structural', 'Implicitly: any type that has the interface’s methods satisfies it, without declaring so. Idiomatic Go uses small interfaces defined by the consumer.'),
      IQ('What is context.Context used for?', 'cancel;deadline|timeout;request-scoped|request;propagat', 'It carries cancellation signals, deadlines and request-scoped values across API boundaries and goroutines, so work stops when a request is cancelled or times out.'),
      IQ('How do you avoid race conditions in Go?', 'mutex|sync;channel;race detector|-race;atomic', 'Avoid shared mutable state or guard it with sync.Mutex/RWMutex or atomic operations, prefer communicating via channels, and run tests with the -race detector.'),
    ],
  },
});

addTrack({
  id: 'api-design', name: 'REST APIs & Microservices', category: 'backend', icon: 'API', color: '#14b8a6',
  blurb: 'Design clean HTTP APIs, authenticate users and split systems into services.',
  lessons: [
    {
      id: 'api-rest', title: 'REST API design',
      body: `<p>REST models your domain as <b>resources</b> with URLs and uses HTTP methods for actions:</p>
<table class="mini"><tr><td><code>GET /orders</code></td><td>list</td></tr><tr><td><code>GET /orders/42</code></td><td>read one</td></tr><tr><td><code>POST /orders</code></td><td>create → 201</td></tr><tr><td><code>PATCH /orders/42</code></td><td>partial update</td></tr><tr><td><code>DELETE /orders/42</code></td><td>delete → 204</td></tr></table>
<p>Use nouns not verbs, plural collections, consistent error bodies, pagination (<code>?limit=20&amp;cursor=…</code>), and versioning (<code>/v1/</code>). <b>Idempotent</b> methods (GET, PUT, DELETE) can be retried safely.</p>`,
      codeLang: 'http',
      code: `POST /v1/orders HTTP/1.1
Content-Type: application/json
Idempotency-Key: 7f1c…

{ "productId": "p_123", "quantity": 2 }

HTTP/1.1 201 Created
Location: /v1/orders/ord_981
{ "id": "ord_981", "status": "pending" }`,
      quiz: [
        Q('Which method is NOT idempotent?', ['GET', 'PUT', 'DELETE', 'POST'], 3, 'Repeating a POST may create duplicates — use idempotency keys.'),
        Q('Which status fits a validation error in the request body?', ['400 or 422', '200', '404', '503'], 0, 'Client errors are 4xx; 422 is common for semantic validation failures.'),
        Q('Best URL for a customer’s orders?', ['/getOrders?customer=5', '/customers/5/orders', '/orders/fetch/5', '/customer-orders-list'], 1, 'Nouns and hierarchy, not verbs.'),
      ],
    },
    {
      id: 'api-auth', title: 'Authentication & security',
      body: `<p><b>Authentication</b> = who you are; <b>authorisation</b> = what you may do.</p>
<ul><li><b>Sessions</b>: server stores session, browser holds an HttpOnly cookie — easy to revoke.</li>
<li><b>JWT</b>: signed token with claims; stateless, verify signature and expiry on each request; keep short-lived with refresh tokens.</li>
<li><b>OAuth 2.0 / OpenID Connect</b>: delegate login to an identity provider ("Sign in with Google").</li></ul>
<p>Also: HTTPS everywhere, hash passwords with bcrypt/argon2, rate limiting, CORS rules, input validation, and least privilege.</p>`,
      codeLang: 'http',
      code: `GET /v1/me HTTP/1.1
Authorization: Bearer eyJhbGciOiJSUzI1NiJ9.eyJzdWIiOiJ1XzQyIiwicm9sZSI6InVzZXIiLCJleHAiOjE3OTk5OTk5OTl9.<signature>

# 401 Unauthorized  → missing/invalid token (not authenticated)
# 403 Forbidden     → valid token, not allowed (not authorised)`,
      quiz: [
        Q('Difference between 401 and 403?', ['None', '401 = not authenticated, 403 = authenticated but not allowed', '401 = server error', '403 = not found'], 1, 'The names are confusing, but that is the convention.'),
        Q('Is data inside a JWT encrypted by default?', ['Yes', 'No — it is base64-encoded and signed, so anyone can read it', 'Only the header', 'Only in HTTPS'], 1, 'Never put secrets in a JWT payload.'),
        Q('How should passwords be stored?', ['Plain text', 'Encrypted with AES', 'Hashed with a slow algorithm like bcrypt or argon2', 'MD5 hash'], 2, 'Slow salted hashes resist brute force.'),
      ],
    },
    {
      id: 'api-microservices', title: 'Microservices & communication',
      body: `<p><b>Microservices</b> split a system into independently deployable services, each owning its data. Benefits: independent scaling and releases, team autonomy. Costs: network failures, distributed data, harder debugging — start with a well-structured monolith unless you need this.</p>
<ul><li>Sync communication: REST or <b>gRPC</b>. Async: message brokers (<b>Kafka</b>, RabbitMQ) and events.</li>
<li>An <b>API gateway</b> handles routing, auth and rate limiting at the edge.</li>
<li>Resilience: timeouts, retries with backoff, <b>circuit breakers</b>, idempotent consumers.</li>
<li>Distributed transactions: the <b>Saga</b> pattern with compensating actions.</li></ul>`,
      codeLang: 'text',
      code: `Client → API Gateway → Order Service ──(event: OrderPlaced)──► Kafka
                                                     ├─► Payment Service
                                                     └─► Inventory Service
If payment fails → PaymentFailed event → Order Service cancels order (saga compensation)`,
      quiz: [
        Q('Should microservices share one database?', ['Yes, always', 'No — each service should own its data', 'Only read replicas', 'Only in production'], 1, 'Shared databases couple services tightly.'),
        Q('What does a circuit breaker do?', ['Encrypts traffic', 'Stops calling a failing service for a while to let it recover and fail fast', 'Balances load', 'Logs requests'], 1, 'It prevents cascading failures.'),
        Q('How do you keep data consistent across services without a distributed transaction?', ['Two-phase commit everywhere', 'The Saga pattern with compensating actions', 'Ignore it', 'Shared tables'], 1, 'Sagas use local transactions plus events.'),
      ],
    },
  ],
  interview: {
    topics: 'REST principles and API design, HTTP methods and status codes, idempotency, pagination and versioning, authentication (sessions, JWT, OAuth2/OIDC), API security, GraphQL and gRPC, microservices vs monolith, messaging and event-driven design, resilience patterns, sagas and observability',
    questions: [
      IQ('What makes an API RESTful?', 'resource;stateless;http method|verb;uniform|status code;representation|json', 'Resources identified by URLs, a uniform interface via HTTP methods and status codes, stateless requests, cacheable responses and representations like JSON.'),
      IQ('What is idempotency and why does it matter?', 'same result|repeat|multiple times;retry;put|delete|get;post|idempotency key', 'An idempotent operation has the same effect no matter how many times it runs (GET, PUT, DELETE). It makes retries safe; for POST, clients send an Idempotency-Key so the server dedupes.'),
      IQ('Compare sessions and JWT for authentication.', 'session|server-side|cookie;jwt|token|stateless;revoke|expire;refresh', 'Sessions store state server-side and are easy to revoke; JWTs are stateless signed tokens that scale easily but are hard to revoke, so use short expiry with refresh tokens. Store tokens safely (HttpOnly cookies).'),
      IQ('Monolith versus microservices: when would you choose each?', 'monolith|simple|start;independent|deploy|scale;team;complex|network|distributed', 'Start with a modular monolith for simplicity and speed. Move to microservices when teams and scaling needs require independent deployment, accepting distributed-system complexity (network failures, data consistency, observability).'),
      IQ('How do services communicate, and when would you use messaging?', 'rest|grpc|synchronous;queue|kafka|rabbit|asynchronous;event;decoupl', 'Synchronous REST/gRPC for request-response; asynchronous messaging (Kafka, RabbitMQ) for events, decoupling, buffering load and reliability when the caller doesn’t need an immediate answer.'),
      IQ('How do you make a distributed system resilient?', 'timeout;retry|backoff;circuit breaker;idempoten;monitor|observab|tracing', 'Timeouts on every call, retries with exponential backoff and jitter, circuit breakers and bulkheads, idempotent handlers, graceful degradation, plus monitoring, logs and distributed tracing.'),
    ],
  },
});

addTrack({
  id: 'system-design', name: 'System Design', category: 'backend', icon: 'SD', color: '#f472b6',
  blurb: 'Design scalable systems: the framework, building blocks and trade-offs interviewers expect.',
  lessons: [
    {
      id: 'sd-framework', title: 'How to approach a system design interview',
      body: `<p>Follow a structure (about 45 minutes):</p>
<ol><li><b>Clarify requirements</b>: functional (what it does) and non-functional (scale, latency, availability, consistency).</li>
<li><b>Estimate</b>: users, requests per second, storage, bandwidth.</li>
<li><b>API & data model</b>: key endpoints and entities.</li>
<li><b>High-level design</b>: clients, load balancer, services, databases, caches, queues.</li>
<li><b>Deep dive</b>: the hardest parts, bottlenecks and trade-offs.</li>
<li><b>Wrap up</b>: failure modes, monitoring, how it would evolve.</li></ol>
<p>Talk through trade-offs out loud — there is no single right answer.</p>`,
      codeLang: 'text',
      code: `Back-of-envelope: 10M daily users × 20 requests/day = 200M req/day
200M / 86,400 s ≈ 2,300 req/s average → plan ~5x peak ≈ 12,000 req/s
Each request writes 1 KB → 200 GB/day → ~73 TB/year`,
      quiz: [
        Q('What should you do first in a system design interview?', ['Draw the database schema', 'Clarify functional and non-functional requirements', 'Pick Kubernetes', 'Write code'], 1, 'Scope determines every later decision.'),
        Q('Roughly how many seconds are in a day (for estimates)?', ['10,000', '~86,400 (≈100k)', '1,000,000', '3,600'], 1, 'Rounding to 100k keeps mental math easy.'),
        Q('Why plan for peak, not average, traffic?', ['Averages are illegal', 'Load is uneven; peaks can be several times the average', 'It is cheaper', 'Interviewers ignore it'], 1, 'Capacity must survive the busiest moments.'),
      ],
    },
    {
      id: 'sd-building-blocks', title: 'Building blocks: load balancers, caches, queues, CDNs',
      body: `<ul><li><b>Load balancer</b>: spreads traffic over stateless app servers; enables horizontal scaling and health checks.</li>
<li><b>Cache</b> (Redis): serves hot data from memory. Patterns: cache-aside, write-through. Hard part: invalidation and stampedes.</li>
<li><b>CDN</b>: caches static files and media near users.</li>
<li><b>Message queue</b> (Kafka, SQS): decouples producers and consumers, absorbs spikes, enables async work.</li>
<li><b>Rate limiter</b>: token bucket or sliding window protects services.</li>
<li><b>Object storage</b> (S3): cheap durable storage for files.</li></ul>`,
      codeLang: 'text',
      code: `Users → CDN (static)
      → Load Balancer → App servers (stateless, autoscaled)
                         ├─ Redis cache (hot reads)
                         ├─ Primary DB (+ read replicas)
                         └─ Queue → Workers (emails, thumbnails)`,
      quiz: [
        Q('Why keep app servers stateless?', ['They use less CPU', 'Any server can handle any request, so you can add/remove servers freely', 'Required by HTTP', 'For SEO'], 1, 'Store sessions in a shared store or tokens.'),
        Q('What does cache-aside mean?', ['The DB updates the cache', 'The app checks the cache, and on a miss reads the DB and fills the cache', 'Cache everything at startup', 'Never expire'], 1, 'Also called lazy loading.'),
        Q('Why put a queue between the API and image processing?', ['To make it synchronous', 'To absorb spikes and process work asynchronously and reliably', 'To encrypt images', 'To reduce storage'], 1, 'The API responds fast; workers scale independently.'),
      ],
    },
    {
      id: 'sd-scaling-data', title: 'Scaling data: replication, sharding & CAP',
      body: `<ul><li><b>Vertical scaling</b> (bigger machine) is simple but limited; <b>horizontal</b> (more machines) scales further.</li>
<li><b>Replication</b>: read replicas scale reads and add redundancy; replicas may lag (eventual consistency).</li>
<li><b>Sharding</b>: split data across databases by a key (user id, region). Choose keys that spread load evenly; consistent hashing eases rebalancing.</li>
<li><b>CAP theorem</b>: during a network partition you must choose consistency or availability.</li>
<li>Pick storage by access pattern: relational for transactions, key-value for simple lookups, document for flexible records, wide-column for huge write volumes, search engines for full-text.</li></ul>`,
      codeLang: 'text',
      code: `shard = hash(user_id) % 4
user 1001 → shard 1   user 2042 → shard 2
Problem: changing 4 → 5 shards moves most keys
Consistent hashing: only ~1/N of keys move when adding a node`,
      quiz: [
        Q('What do read replicas improve?', ['Write throughput', 'Read throughput and availability', 'Schema design', 'Security'], 1, 'Writes still go to the primary.'),
        Q('What does CAP say about network partitions?', ['They never happen', 'You must trade consistency against availability during a partition', 'You get all three', 'Only latency matters'], 1, 'Partition tolerance is not optional in distributed systems.'),
        Q('Why use consistent hashing?', ['Encryption', 'To minimise data movement when nodes are added or removed', 'Faster joins', 'Compression'], 1, 'Only neighbouring key ranges move.'),
      ],
    },
  ],
  interview: {
    topics: 'system design: requirements gathering, capacity estimation, API and data modelling, load balancing, caching, CDNs, databases (SQL vs NoSQL), replication and sharding, consistency models and CAP, message queues, rate limiting, availability and fault tolerance. Ask the candidate to design real systems such as a URL shortener, news feed, chat app or ride-sharing service, and probe trade-offs',
    questions: [
      IQ('Design a URL shortener. Walk me through your approach.', 'requirement|clarif;base62|hash|id;database|key-value|store;redirect|301|302;cache;scale|replica', 'Clarify scale; generate unique short keys (base62 of a counter or hash with collision checks); store key→URL in a key-value store; redirect with 301/302; cache hot keys; scale reads with replicas/CDN; track analytics asynchronously.'),
      IQ('How would you design a rate limiter?', 'token bucket|leaky|sliding window|fixed window;redis|counter;per user|ip|key;429', 'Use token bucket or sliding-window counters keyed by user/IP/API key, stored in Redis for a distributed limiter, return 429 with Retry-After, and apply at the gateway.'),
      IQ('When would you choose SQL versus NoSQL?', 'acid|transaction;relation|join|schema;scale|horizontal;flexib|document|key-value;access pattern', 'SQL for relational data with transactions and complex queries; NoSQL for massive scale, flexible schemas or simple key-based access patterns. Decide from access patterns and consistency needs.'),
      IQ('Explain caching strategies and their pitfalls.', 'cache-aside|write-through|write-back;invalidat|ttl;stale|consisten;stampede|thundering', 'Cache-aside, write-through and write-back trade freshness and complexity. Pitfalls: invalidation, stale data, cache stampedes (use locks/jittered TTLs), and memory limits (eviction policies like LRU).'),
      IQ('How do you design for high availability?', 'redundan|replica;load balanc;failover;multi|region|zone;health check|monitor', 'Remove single points of failure with redundancy across zones/regions, load balancers with health checks, database replication and automatic failover, graceful degradation, and monitoring with alerting.'),
      IQ('Design the backend of a chat application.', 'websocket|long poll|real-time;message|store;queue|pub/sub|pubsub;presence|online;scale|shard|partition', 'Clients keep WebSocket connections to gateway servers; messages are persisted (partitioned by conversation), fanned out via pub/sub to recipients’ connections, with offline delivery via push notifications, presence tracking and read receipts.'),
    ],
  },
});
