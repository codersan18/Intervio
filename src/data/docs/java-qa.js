// Java interview questions with model answers.
(() => {
const B = 'Beginner', I = 'Intermediate', A = 'Advanced';

addQA('java', "Java language fundamentals", [
  QA(B, "How do the JDK and JVM differ?",
    `<p>The JDK provides development tools, including javac, along with a runtime. The JVM loads and executes bytecode. It can interpret code or compile frequently used code to machine instructions.</p>`),
  QA(B, "How do == and equals differ for Strings?",
    `<p>For references, == checks whether both operands refer to the same object. String.equals compares contents. Objects.equals can compare values when either input might be null.</p>`),
  QA(B, "Why use StringBuilder when assembling text in a loop?",
    `<p>StringBuilder can append into a mutable buffer and produce an immutable String at the end. Repeated concatenation can create intermediate strings as the result grows.</p>`),
  QA(I, "Does Java pass objects by reference?",
    `<p>Java always passes values. When that value is an object reference, the receiver gets a copy that points at the same object. Mutating the object may be visible to the caller, while reassigning the parameter is local.</p>`),
  QA(I, "Does var make Java dynamically typed?",
    `<p>The compiler infers the local variable’s static type from the initializer. The same compile-time type checks still apply.</p>`),
  QA(I, "How do overloading and overriding differ?",
    `<p>Overloading declares methods with the same name and different parameter lists. The compiler selects the overload. Overriding supplies a subtype implementation for an inherited instance method, selected at runtime.</p>`),
  QA(A, "Why might averaging two integers produce an unexpected result?",
    `<p>If both operands of division are integral, Java performs integer division before any later assignment. Cast an operand before dividing to select floating-point division, or choose BigDecimal with a rounding policy for exact decimal work.</p>`),
]);

addQA('java', "Object design and exceptions", [
  QA(B, "What does encapsulation achieve?",
    `<p>It controls access to state through a defined API. Constructors and methods can enforce the rules that keep an object valid.</p>`),
  QA(B, "How do an interface and abstract class differ?",
    `<p>An interface describes a contract and can supply default methods. An abstract class can also define instance fields and constructors. A class can implement several interfaces and extend at most one class.</p>`),
  QA(I, "When would you favor composition over inheritance?",
    `<p>Favor composition when a type uses a collaborator and does not need to satisfy a subtype contract. Delegation can make the behavior replaceable and reduce coupling between types.</p>`),
  QA(I, "Are Java records deeply immutable?",
    `<p>Record component fields are final, but their values can reference mutable objects. Make defensive copies when stable contents are required, and consider whether elements of a copied collection are mutable as well.</p>`),
  QA(I, "What is the difference between checked and unchecked exceptions?",
    `<p>Checked exceptions must be caught or declared. Subtypes of RuntimeException and Error are unchecked. Catch exceptions where you can recover, provide context, or translate them into an appropriate boundary error.</p>`),
  QA(A, "What happens if a try-with-resources body and close both throw?",
    `<p>The body exception is normally the primary exception. Exceptions from closing resources are recorded as suppressed exceptions. Resources are closed in reverse declaration order.</p>`),
  QA(A, "When is a sealed hierarchy a useful design choice?",
    `<p>Use it for a deliberately limited set of variants, such as a result type owned by one application or library. It makes the allowed direct subtypes explicit and supports exhaustive use where the language and context allow it.</p>`),
]);

addQA('java', "Collections, generics and streams", [
  QA(B, "When would you use a List, a Set or a Map?",
    `<p>Use a List for an ordered collection that can contain duplicates, a Set for unique elements and a Map for matching keys to associated values. Choose an implementation based on ordering, performance and concurrency needs.</p>`),
  QA(B, "What contract do equals and hashCode share?",
    `<p>Equal objects must produce the same hash code. Different objects may produce the same hash code. Maintain stability in equality-related fields for objects used as hash keys.</p>`),
  QA(I, "What is the difference between HashMap and TreeMap?",
    `<p>HashMap uses hashing and offers expected fast key lookup under suitable hashing. TreeMap keeps keys in sorted order and provides logarithmic lookup and updates. Choose based on whether you need ordering and range queries.</p>`),
  QA(I, "What does PECS mean for generic wildcards?",
    `<p>Producer extends, consumer super. Use an extends wildcard to read values as the bound, and a super wildcard when you need to add values of a particular type.</p>`),
  QA(I, "When does a stream pipeline execute?",
    `<p>Intermediate operations construct a lazy pipeline. A terminal operation initiates processing, and operations such as findFirst may short-circuit. A consumed stream cannot be reused.</p>`),
  QA(I, "How do Optional.orElse and orElseGet differ?",
    `<p>The value passed to orElse is evaluated before the call. orElseGet invokes its supplier only when the Optional is empty, which helps when computing the fallback is expensive or has side effects.</p>`),
  QA(A, "Why can mutating a HashMap key make an entry hard to retrieve?",
    `<p>If equality-relevant state changes after insertion, the key’s new hash or equality may direct a lookup away from the original entry. Use immutable keys or keep the relevant state stable while the object is a key.</p>`),
]);

addQA('java', "Concurrency, runtime and testing", [
  QA(B, "What are an ExecutorService and a Future used for?",
    `<p>An ExecutorService manages task submission and execution. A Future represents a pending result, eventual failure or cancellation. Close or shut down executors you own according to their lifecycle.</p>`),
  QA(B, "How would you test a method’s boundary behavior?",
    `<p>Identify the condition where behavior changes and test values on both sides and at the boundary. Add negative cases meaningful to the contract and check observable outcomes.</p>`),
  QA(I, "How do CompletableFuture.thenApply and thenCompose differ?",
    `<p>thenApply maps a value to another value. thenCompose chains a function returning a future and produces one future for the eventual result.</p>`),
  QA(I, "Why is a volatile counter increment still unsafe?",
    `<p>Volatile provides visibility and ordering for individual accesses. Incrementing reads, changes and writes the value, which can interleave across threads. Use an atomic update or protect the operation with a lock.</p>`),
  QA(I, "How can an application retain memory even with garbage collection?",
    `<p>Reachable objects are retained. A static collection, unbounded cache or registered listener can keep references longer than intended. Define ownership and remove references when the data is no longer needed.</p>`),
  QA(A, "When do virtual threads help, and when is another limit still necessary?",
    `<p>On Java 21 or newer, virtual threads can help when many tasks spend time waiting for I/O. They do not speed up computation. Bound access to connection pools, rate-limited services and other scarce resources separately.</p>`),
  QA(A, "When is AtomicInteger insufficient for concurrency control?",
    `<p>It can protect operations on one integer. If an invariant relates several fields or steps, coordinate the whole operation, for example with a lock or an atomic replacement of an immutable aggregate state.</p>`),
]);
})();
