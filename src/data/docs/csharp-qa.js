// C# and .NET interview questions with model answers.
(() => {
const B = 'Beginner', I = 'Intermediate', A = 'Advanced';

addQA('csharp', "C# language fundamentals", [
  QA(B, "How do C#, the .NET SDK and the .NET runtime fit together?",
    `<p>C# is the language. The SDK includes the compiler and CLI tools used to build the application. The runtime executes managed code and provides services such as garbage collection.</p>`),
  QA(B, "What happens when you assign a value type or a reference type?",
    `<p>Assignment copies a value. With a value type, that value contains the type’s data. With a reference type, the copied reference can point to the same object, so changes to that object may be visible through both variables.</p>`),
  QA(B, "Does var change how a variable is typed?",
    `<p>The compiler infers a static type from the initializer and then applies the usual type checks. For example, a variable inferred as an integer cannot later hold a string.</p>`),
  QA(I, "How does int? differ from string?",
    `<p>A nullable integer represents an int or an absent value through Nullable&lt;int&gt;. A nullable reference annotation describes intent to the compiler and drives flow analysis. The CLR can still receive a null reference at runtime.</p>`),
  QA(I, "When would you use decimal for a calculation?",
    `<p>Use decimal when finite base-10 fractions and application-specific rounding are important, as in many monetary calculations. Choose a rounding policy and account for the limits of precision and range.</p>`),
  QA(I, "When is an out parameter appropriate?",
    `<p>It lets a method assign a variable in the caller. The Try pattern commonly returns a Boolean indicating success and writes the parsed or retrieved value to an out parameter.</p>`),
  QA(A, "How can the order of switch-expression arms affect a match?",
    `<p>The expression uses the first arm whose pattern and guard match. Put narrow cases before broad ones. The compiler rejects unreachable patterns it can prove, and a discard arm can handle remaining inputs.</p>`),
]);

addQA('csharp', "Types, design and resources", [
  QA(B, "What does a property give you that a public field does not?",
    `<p>A property exposes accessor methods with field-like syntax. It can make writes private, compute values, or validate assignments while keeping the public member stable.</p>`),
  QA(B, "Why introduce an interface for an application dependency?",
    `<p>An interface expresses what the caller needs and lets callers supply different implementations. Keep the contract focused on behavior that implementations can substitute consistently.</p>`),
  QA(I, "What does a record with expression copy?",
    `<p>It makes a shallow copy and applies named changes. A mutable object stored in a reference-valued property may still be shared, so use immutable components or copy state when isolation matters.</p>`),
  QA(I, "Where should you catch an exception?",
    `<p>Catch it where you can recover, translate it to an appropriate outcome, or record useful context at an application boundary. Catch a specific exception type when the handling is specific.</p>`),
  QA(I, "What is the difference between throw; and throw error;?",
    `<p>Inside a catch, a bare rethrow preserves the original stack trace. Throwing the exception variable again resets the visible throw point, obscuring the original call path.</p>`),
  QA(A, "Why use using even though .NET has garbage collection?",
    `<p>Garbage collection reclaims managed memory when objects become unreachable. Using invokes Dispose on leaving the scope, giving resources such as streams a predictable cleanup point.</p>`),
  QA(A, "How do generic constraints improve an API?",
    `<p>They express which type arguments are valid and allow the implementation to use members guaranteed by the constraint. For example, an IComparable&lt;T&gt; constraint lets a generic method compare two values.</p>`),
]);

addQA('csharp', "Collections, LINQ and asynchronous work", [
  QA(B, "How do you choose among List, HashSet and Dictionary?",
    `<p>Choose List for an indexed sequence, HashSet for uniqueness and membership, and Dictionary for lookup by key. For sets and dictionaries, choose the equality comparer that reflects what counts as the same value.</p>`),
  QA(B, "What does await do when a task is incomplete?",
    `<p>It suspends the current async method and lets control return to the caller. The method resumes once the task completes. Await itself does not require a dedicated thread for the waiting period.</p>`),
  QA(I, "Why can a LINQ query return different results the second time you enumerate it?",
    `<p>Deferred operators evaluate against the source on enumeration. Changes to that source or side effects in the query can affect the next run. Materialize once if you need a snapshot of the results.</p>`),
  QA(I, "When should you use Task.WhenAll?",
    `<p>Use it when independent tasks can overlap and the caller needs to await their completion. Keep dependencies sequential, and limit concurrency if each task holds a scarce resource.</p>`),
  QA(I, "How should a cancellation token travel through an operation?",
    `<p>Pass the token from the caller to cancellable work, including downstream I/O and waits. Long CPU loops should check it periodically. Cancellation is cooperative and is reported when work observes the request.</p>`),
  QA(A, "When is Interlocked.Increment insufficient?",
    `<p>It protects a single numeric update. If another value must change together with the counter, protect the entire invariant with a lock or keep the related state under one owner.</p>`),
  QA(A, "What changes when an EF Core query moves from IQueryable to IEnumerable?",
    `<p>AsEnumerable changes how later query operators bind, so they execute in .NET on the results of the provider query. Keep supported filtering, projection and limits provider-side when that reduces database work or data transfer.</p>`),
]);

addQA('csharp', "Building and testing .NET applications", [
  QA(B, "What belongs in a JSON API contract?",
    `<p>Include the fields a client can depend on, with consistent naming, types and nullability. Map from internal state to a dedicated response shape and validate semantics after deserializing input.</p>`),
  QA(B, "How would you test a free-shipping threshold?",
    `<p>Test immediately below, exactly at, and above the threshold using exact decimal inputs. Compare the returned decision for each case to the business rule.</p>`),
  QA(I, "How do transient, scoped and singleton lifetimes differ?",
    `<p>Transient instances are created for each resolution. Scoped instances are shared inside one scope, often a request. Singleton instances are shared across scopes for the application's lifetime.</p>`),
  QA(I, "When should a resource endpoint return 404 instead of 200?",
    `<p>If the request is valid and identifies a specific resource that is absent, 404 communicates that outcome. A successful collection query with zero matches can return 200 and an empty collection.</p>`),
  QA(I, "How should an application handle malformed configuration?",
    `<p>Validate important settings when loading them or at startup. Report the setting involved without exposing its value if it is sensitive. Use a fallback only when the application defines a safe default.</p>`),
  QA(A, "Why can a singleton that captures a scoped service cause bugs?",
    `<p>It may keep a request-scoped object beyond the scope that owns it and share it across requests. Worker services that need scoped work can create a scope for each unit of work and dispose it after use.</p>`),
  QA(A, "When should an API test use real HTTP requests?",
    `<p>Use an integration test when behavior depends on routing, serialization, middleware, or dependency setup. Use focused unit tests for policy and calculations, and assert status and response shape through HTTP at the boundary.</p>`),
]);
})();
