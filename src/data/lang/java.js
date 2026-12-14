// Java: full course. Java cannot run in the browser, so practice is code challenges
// ("What does this print?" / "find the bug") — the outputs are verified with a real JDK by scripts/validate-content.js.
addQuiz('java-basics', [
  Q('What does this print?', ['false true', 'true true', 'true false', 'false false'], 0, '== compares references (two new objects); equals compares content.', 'String a = new String("hi");\nString b = new String("hi");\nSystem.out.println((a == b) + " " + a.equals(b));'),
  Q('What does this print?', ['2', '2.5', '3', '2.0'], 0, 'Integer division truncates.', 'int x = 5 / 2;\nSystem.out.println(x);'),
  Q('Which of these is a primitive type?', ['String', 'Integer', 'int', 'List'], 2, 'Integer is the wrapper class for int.'),
  Q('What does this print?', ['Ada 36', 'Person[name=Ada, age=36]', 'Ada', 'Error'], 0, 'Records generate accessor methods named after the components.', 'record Person(String name, int age) {}\nvar p = new Person("Ada", 36);\nSystem.out.println(p.name() + " " + p.age());'),
]);
addQuiz('java-collections', [
  Q('What does this print?', ['[1, 2, 3]', '[3, 1, 2]', '[3, 2, 1]', '[1, 3, 2]'], 0, 'TreeSet keeps elements sorted.', 'Set<Integer> s = new TreeSet<>(List.of(3, 1, 2));\nSystem.out.println(s);'),
  Q('What does this print?', ['2', '3', '1', '0'], 0, 'Putting an existing key replaces its value; size stays 2.', 'Map<String, Integer> m = new HashMap<>();\nm.put("a", 1); m.put("b", 2); m.put("a", 3);\nSystem.out.println(m.size());'),
  Q('What happens here?', ['UnsupportedOperationException', 'The list becomes [1, 2, 3]', 'Compile error', 'Nothing'], 0, 'List.of returns an immutable list.', 'List<Integer> list = List.of(1, 2);\nlist.add(3);'),
  Q('What does this print?', ['[ADA, ALAN]', '[ada, alan]', '[ADA]', '[]'], 0, 'filter keeps names starting with "a", map upper-cases them.', 'System.out.println(Stream.of("ada", "linus", "alan")\n    .filter(n -> n.startsWith("a"))\n    .map(String::toUpperCase)\n    .toList());'),
]);
addQuiz('java-concurrency', [
  Q('What does this print?', ['A B', 'B A', 'A', 'B'], 0, 'finally runs after the catch block.', 'try {\n    throw new IllegalStateException("x");\n} catch (IllegalStateException e) {\n    System.out.print("A ");\n} finally {\n    System.out.print("B");\n}'),
  Q('Is IOException checked or unchecked?', ['Checked — must be caught or declared', 'Unchecked', 'Neither', 'It is an Error'], 0, 'RuntimeException subclasses are unchecked.'),
  Q('Why can count++ from many threads give a wrong total?', ['It is too slow', 'It is read-modify-write, not atomic, so updates get lost', 'Threads cannot share ints', 'The JVM forbids it'], 1, 'Use AtomicInteger or synchronization.'),
  Q('What does this print?', ['3', '0', '1', 'It hangs'], 0, 'AtomicInteger increments atomically; join waits for the thread.', 'var n = new java.util.concurrent.atomic.AtomicInteger();\nThread t = new Thread(() -> { for (int i = 0; i < 3; i++) n.incrementAndGet(); });\nt.start(); t.join();\nSystem.out.println(n.get());'),
]);

addLessons('java', [
  {
    id: 'java-oop', after: 'java-basics', title: 'OOP: inheritance, interfaces & polymorphism',
    body: `<p>Java’s four OOP pillars: <b>encapsulation</b> (private fields + methods), <b>inheritance</b> (<code>extends</code>, single class only), <b>polymorphism</b> (a parent reference can point to any subclass; the overridden method that runs is chosen at runtime) and <b>abstraction</b> (<code>abstract</code> classes and <code>interface</code>s).</p>
<ul><li>A class can implement many interfaces. Interfaces can have <code>default</code> methods.</li>
<li><code>@Override</code> makes the compiler check that you really override a method.</li>
<li><b>Overloading</b> = same name, different parameters (compile time). <b>Overriding</b> = same signature in a subclass (runtime).</li></ul>`,
    codeLang: 'java',
    code: `interface Shape { double area(); default String label() { return "shape"; } }

abstract class Base implements Shape {
    public String describe() { return label() + " with area " + area(); }
}
class Square extends Base {
    private final double side;
    Square(double side) { this.side = side; }
    @Override public double area() { return side * side; }
    @Override public String label() { return "square"; }
}
Shape s = new Square(3);
System.out.println(((Base) s).describe());   // square with area 9.0`,
    quiz: [
      Q('What does this print?', ['Dog', 'Animal', 'DogAnimal', 'Compile error'], 0, 'Dynamic dispatch: the object’s runtime type decides which override runs.', 'class Animal { String name() { return "Animal"; } }\nclass Dog extends Animal { @Override String name() { return "Dog"; } }\nAnimal a = new Dog();\nSystem.out.println(a.name());'),
      Q('What does this print?', ['int long', 'long long', 'int int', 'Compile error'], 0, 'Overloads are chosen at compile time by the argument types.', 'class P {\n    static String f(int x) { return "int"; }\n    static String f(long x) { return "long"; }\n}\nSystem.out.println(P.f(1) + " " + P.f(1L));'),
      Q('How many classes can a Java class extend?', ['One', 'Two', 'Unlimited', 'None'], 0, 'But it can implement many interfaces.'),
      Q('What is the difference between an abstract class and an interface?', ['None', 'Abstract classes can have state and constructors; a class can implement many interfaces but extend one class', 'Interfaces can have fields with state', 'Abstract classes cannot have methods'], 1, 'Since Java 8 interfaces can also have default/static methods.'),
      Q('Find the bug: why does this not compile?', ['Fields cannot be final', 'Circle does not implement the abstract method area()', 'Missing semicolon', 'Constructors cannot be empty'], 1, 'A concrete class must implement every abstract method.', 'abstract class Shape { abstract double area(); }\nclass Circle extends Shape { }'),
    ],
  },
  {
    id: 'java-strings', after: 'java-oop', title: 'Strings, StringBuilder & text blocks',
    body: `<p><code>String</code> is <b>immutable</b>: methods like <code>toUpperCase()</code> or <code>replace()</code> return new strings. String literals are pooled, which is why <code>==</code> sometimes "works" — always compare with <code>equals()</code>.</p>
<p>Concatenating in a loop creates many temporary strings; use <code>StringBuilder</code> (<code>append</code>, <code>reverse</code>, <code>insert</code>) instead.</p>
<p>Useful methods: <code>length()</code>, <code>charAt(i)</code>, <code>substring(a, b)</code>, <code>indexOf</code>, <code>split</code>, <code>strip()</code>, <code>String.join</code>, <code>String.format</code>/<code>"%d".formatted(x)</code>, and text blocks <code>"""…"""</code> for multi-line strings.</p>`,
    codeLang: 'java',
    code: `String s = "Interview";
System.out.println(s.substring(0, 5) + " " + s.length() + " " + s.charAt(0));

StringBuilder sb = new StringBuilder();
for (int i = 1; i <= 3; i++) sb.append(i).append(',');
sb.setLength(sb.length() - 1);
System.out.println(sb.reverse());           // 3,2,1
System.out.println(String.join("-", List.of("a", "b", "c")));`,
    quiz: [
      Q('What does this print?', ['hello', 'HELLO', 'Hello', 'Error'], 0, 'Strings are immutable — toUpperCase returns a new string that is ignored here.', 'String s = "hello";\ns.toUpperCase();\nSystem.out.println(s);'),
      Q('What does this print?', ['ava', 'Java', 'av', 'Jav'], 0, 'substring(1, 4) takes indexes 1, 2, 3.', 'System.out.println("Java".substring(1, 4));'),
      Q('What does this print?', ['olleh', 'hello', 'h', 'Error'], 0, 'StringBuilder.reverse reverses in place and returns the builder.', 'System.out.println(new StringBuilder("hello").reverse());'),
      Q('Why prefer StringBuilder for building strings in loops?', ['Thread safety', 'It avoids creating a new String object for every concatenation', 'It sorts text', 'It is required for Unicode'], 1, 'StringBuffer is the older synchronized variant.'),
      Q('What does this print?', ['3', '2', '4', '1'], 0, 'split on "," gives ["a", "b", "c"].', 'System.out.println("a,b,c".split(",").length);'),
    ],
  },
  {
    id: 'java-enums-switch', after: 'java-strings', title: 'Enums, switch expressions & pattern matching',
    body: `<p><code>enum</code> defines a fixed set of constants and can have fields, constructors and methods. <code>values()</code> lists them, <code>name()</code> and <code>ordinal()</code> describe each.</p>
<p>Modern <b>switch expressions</b> use arrows, return a value and don't fall through: <code>int days = switch (month) { case FEB -&gt; 28; case APR, JUN -&gt; 30; default -&gt; 31; };</code></p>
<p><b>Pattern matching for instanceof</b> declares a variable in the check: <code>if (obj instanceof String s) { s.length(); }</code>.</p>`,
    codeLang: 'java',
    code: `enum Level {
    LOW(1), MEDIUM(5), HIGH(10);
    final int weight;
    Level(int weight) { this.weight = weight; }
}
Level l = Level.MEDIUM;
String text = switch (l) {
    case LOW -> "relax";
    case MEDIUM, HIGH -> "act (" + l.weight + ")";
};
System.out.println(text + " " + l.ordinal());

Object o = "pattern";
if (o instanceof String s && s.length() > 3) System.out.println(s.toUpperCase());`,
    quiz: [
      Q('What does this print?', ['B 1', 'B 2', 'A 0', 'B'], 0, 'ordinal() is the zero-based position.', 'enum Grade { A, B, C }\nSystem.out.println(Grade.B + " " + Grade.B.ordinal());'),
      Q('What does this print?', ['two', 'twothree', 'twothreeother', 'other'], 0, 'Arrow-style cases never fall through.', 'int n = 2;\nString r = switch (n) {\n    case 1 -> "one";\n    case 2 -> "two";\n    case 3 -> "three";\n    default -> "other";\n};\nSystem.out.println(r);'),
      Q('What does this print?', ['twothree', 'two', 'three', 'twothreeother'], 0, 'Classic colon-style switch falls through until a break.', 'int n = 2;\nswitch (n) {\n    case 2: System.out.print("two");\n    case 3: System.out.print("three"); break;\n    default: System.out.print("other");\n}'),
      Q('What does `if (obj instanceof String s)` do?', ['Casts every object', 'Tests the type and, if it matches, binds it to s as a String', 'Creates a new String', 'Compares strings'], 1, 'No explicit cast needed.'),
      Q('What does Level.values() return?', ['A List', 'An array of all constants in declaration order', 'A Set', 'The number of constants'], 1, 'Enums also work great as Map keys via EnumMap.'),
    ],
  },
  {
    id: 'java-generics', after: 'java-collections', title: 'Generics & wildcards',
    body: `<p><b>Generics</b> make classes and methods type-safe for many types: <code>List&lt;String&gt;</code>, <code>class Box&lt;T&gt;</code>, <code>static &lt;T&gt; T first(List&lt;T&gt; xs)</code>.</p>
<ul><li><b>Bounded</b> types: <code>&lt;T extends Comparable&lt;T&gt;&gt;</code>.</li>
<li><b>Wildcards</b>: <code>List&lt;? extends Number&gt;</code> — read Numbers (producer); <code>List&lt;? super Integer&gt;</code> — add Integers (consumer). Remember <b>PECS</b>: Producer Extends, Consumer Super.</li>
<li><b>Type erasure</b>: generic types are removed at runtime, so you can't do <code>new T()</code> or <code>instanceof List&lt;String&gt;</code>.</li></ul>`,
    codeLang: 'java',
    code: `static <T extends Comparable<T>> T max(List<T> items) {
    T best = items.get(0);
    for (T x : items) if (x.compareTo(best) > 0) best = x;
    return best;
}
static double sum(List<? extends Number> nums) {
    double s = 0;
    for (Number n : nums) s += n.doubleValue();
    return s;
}
System.out.println(max(List.of(3, 9, 4)) + " " + max(List.of("pear", "apple")));
System.out.println(sum(List.of(1, 2.5, 3L)));`,
    quiz: [
      Q('What does PECS stand for?', ['Public Extends Class Super', 'Producer Extends, Consumer Super', 'Primitive Encapsulated Class System', 'Parameter Erasure Compile Safety'], 1, 'Use ? extends to read, ? super to write.'),
      Q('What does this print?', ['true', 'false', 'Compile error', 'ClassCastException'], 0, 'Type erasure: both are plain ArrayList at runtime.', 'List<String> a = new ArrayList<>();\nList<Integer> b = new ArrayList<>();\nSystem.out.println(a.getClass() == b.getClass());'),
      Q('Can you add an Integer to a List<? extends Number>?', ['Yes', 'No — the compiler does not know the exact element type', 'Only with a cast', 'Only if empty'], 1, 'It could be a List<Double>.'),
      Q('What does this print?', ['pear', 'apple', 'Error', 'null'], 0, '"pear" is greater than "apple" alphabetically.', 'List<String> fruits = new ArrayList<>(List.of("apple", "pear"));\nSystem.out.println(Collections.max(fruits));'),
      Q('Why can’t you write `new T()` in a generic class?', ['It is slow', 'Because of type erasure, T is unknown at runtime', 'T is always abstract', 'It is allowed'], 1, 'Pass a Supplier<T> or Class<T> instead.'),
    ],
  },
  {
    id: 'java-equals-hashcode', after: 'java-generics', title: 'equals, hashCode & immutability',
    body: `<p>If you override <code>equals()</code> you <b>must</b> override <code>hashCode()</code>: equal objects must have equal hash codes, otherwise <code>HashMap</code> and <code>HashSet</code> can't find them.</p>
<p><code>Objects.equals(a, b)</code> and <code>Objects.hash(...)</code> make this easy — and <b>records</b> generate both automatically.</p>
<p><b>Immutable</b> objects (final class, private final fields, no setters, defensive copies of mutable inputs) are thread-safe and safe as map keys. Never mutate an object while it is a key in a HashMap.</p>`,
    codeLang: 'java',
    code: `final class Money {
    private final long cents; private final String currency;
    Money(long cents, String currency) { this.cents = cents; this.currency = currency; }
    @Override public boolean equals(Object o) {
        return o instanceof Money m && m.cents == cents && m.currency.equals(currency);
    }
    @Override public int hashCode() { return Objects.hash(cents, currency); }
}
Set<Money> set = new HashSet<>(List.of(new Money(500, "EUR")));
System.out.println(set.contains(new Money(500, "EUR")));   // true`,
    quiz: [
      Q('What does this print?', ['false', 'true', 'Compile error', 'Exception'], 0, 'Without equals/hashCode, the default compares identity, so a new object is not found.', 'class P { int x; P(int x) { this.x = x; } }\nSet<P> s = new HashSet<>();\ns.add(new P(1));\nSystem.out.println(s.contains(new P(1)));'),
      Q('What does this print?', ['true', 'false', 'Compile error', 'Exception'], 0, 'Records implement equals and hashCode from their components.', 'record P(int x) {}\nSet<P> s = new HashSet<>();\ns.add(new P(1));\nSystem.out.println(s.contains(new P(1)));'),
      Q('What is the equals/hashCode contract?', ['Equal hash codes imply equal objects', 'Equal objects must have equal hash codes', 'hashCode must be unique', 'equals must use ==' ], 1, 'Different objects may share a hash code (a collision).'),
      Q('Which is NOT part of making a class immutable?', ['final fields', 'No setters', 'Defensive copies of mutable inputs', 'Public mutable fields'], 3, 'Public mutable fields break immutability.'),
      Q('Why is mutating a HashMap key dangerous?', ['It throws immediately', 'Its hash changes, so the entry can no longer be found', 'It doubles the map size', 'It is fine'], 1, 'Use immutable keys.'),
    ],
  },
  {
    id: 'java-lambdas', after: 'java-equals-hashcode', title: 'Lambdas, functional interfaces & Optional',
    body: `<p>A <b>lambda</b> is a short implementation of a <b>functional interface</b> (an interface with one abstract method): <code>Function&lt;T,R&gt;</code>, <code>Predicate&lt;T&gt;</code>, <code>Supplier&lt;T&gt;</code>, <code>Consumer&lt;T&gt;</code>, <code>BiFunction</code>, <code>Comparator</code>.</p>
<p><b>Method references</b> are shorthand: <code>String::length</code>, <code>System.out::println</code>.</p>
<p><code>Optional&lt;T&gt;</code> models "maybe a value" for return types: <code>map</code>, <code>filter</code>, <code>orElse</code>, <code>orElseThrow</code>, <code>ifPresent</code>. Don't use it for fields or parameters, and never call <code>get()</code> without checking.</p>`,
    codeLang: 'java',
    code: `Function<Integer, Integer> square = x -> x * x;
Predicate<String> isLong = s -> s.length() > 4;
System.out.println(square.andThen(x -> x + 1).apply(3) + " " + isLong.test("lambda"));

List<String> names = new ArrayList<>(List.of("Linus", "Ada", "Grace"));
names.sort(Comparator.comparing(String::length).thenComparing(Comparator.naturalOrder()));
System.out.println(names);

Optional<String> first = names.stream().filter(n -> n.startsWith("Z")).findFirst();
System.out.println(first.map(String::toUpperCase).orElse("none"));`,
    quiz: [
      Q('What does this print?', ['10', '7', '9', '16'], 0, 'compose runs the argument first: (3 + 2) * 2 = 10.', 'Function<Integer, Integer> plus2 = x -> x + 2;\nFunction<Integer, Integer> times2 = x -> x * 2;\nSystem.out.println(times2.compose(plus2).apply(3));'),
      Q('What does this print?', ['none', 'null', 'Optional.empty', 'NoSuchElementException'], 0, 'orElse supplies the fallback for an empty Optional.', 'Optional<String> o = Optional.empty();\nSystem.out.println(o.map(String::trim).orElse("none"));'),
      Q('What makes an interface "functional"?', ['It has @Functional', 'It has exactly one abstract method', 'It has only static methods', 'It extends Function'], 1, '@FunctionalInterface is optional but documents the intent.'),
      Q('What does this print?', ['[Ada, Linus, Grace]', '[Ada, Grace, Linus]', '[Linus, Grace, Ada]', '[Grace, Ada, Linus]'], 1, 'Sorted by length (3, 5, 5), then alphabetically for equal lengths, so Grace comes before Linus.', 'List<String> n = new ArrayList<>(List.of("Linus", "Ada", "Grace"));\nn.sort(Comparator.comparing(String::length).thenComparing(Comparator.naturalOrder()));\nSystem.out.println(n);'),
      Q('Which is the best use of Optional?', ['Fields of entities', 'Method parameters', 'Return type of a lookup that may find nothing', 'Collections of values'], 2, 'Return an empty collection instead of Optional<List>.'),
    ],
  },
  {
    id: 'java-exceptions', title: 'Exception handling in depth',
    body: `<p>The hierarchy: <code>Throwable</code> → <code>Error</code> (JVM problems like <code>OutOfMemoryError</code> — don't catch) and <code>Exception</code> → checked exceptions and <code>RuntimeException</code> (unchecked).</p>
<ul><li>Catch the most specific exception first; multi-catch with <code>catch (IOException | SQLException e)</code>.</li>
<li>Wrap low-level exceptions with context: <code>throw new OrderException("Could not save order " + id, e)</code> — keep the cause.</li>
<li>Never swallow exceptions silently; log or rethrow. Use try-with-resources for anything <code>AutoCloseable</code>.</li></ul>`,
    codeLang: 'java',
    code: `class OrderException extends RuntimeException {
    OrderException(String msg, Throwable cause) { super(msg, cause); }
}
static int parseQty(String s) {
    try {
        return Integer.parseInt(s);
    } catch (NumberFormatException e) {
        throw new OrderException("Bad quantity: " + s, e);
    }
}
try { parseQty("ten"); }
catch (OrderException e) { System.out.println(e.getMessage() + " / cause: " + e.getCause().getClass().getSimpleName()); }`,
    quiz: [
      Q('What does this print?', ['1', '2', '3', 'Exception'], 1, 'finally runs last and its return overrides the try’s return — a famous trap. Never return from finally.', 'static int f() {\n    try { return 1; }\n    finally { return 2; }\n}\nSystem.out.println(f());'),
      Q('What does this print?', ['NumberFormatException', 'IllegalArgumentException', 'Exception', 'nothing'], 0, 'The first matching catch block wins; specific blocks must come first.', 'try {\n    Integer.parseInt("x");\n} catch (NumberFormatException e) {\n    System.out.println("NumberFormatException");\n} catch (IllegalArgumentException e) {\n    System.out.println("IllegalArgumentException");\n}'),
      Q('Should you catch OutOfMemoryError in application code?', ['Yes, always', 'Generally no — Errors indicate serious JVM problems', 'Only in loops', 'Only in tests'], 1, 'Let the process fail and restart.'),
      Q('Why pass the original exception as the cause when wrapping?', ['It is required', 'To keep the full stack trace for debugging', 'For speed', 'To make it checked'], 1, 'Logs then show "Caused by: …".'),
      Q('Find the bug:', ['Nothing is wrong', 'The exception is swallowed — failures disappear silently', 'catch must be final', 'Exception is not a class'], 1, 'At minimum log it, or rethrow.', 'try {\n    saveOrder(order);\n} catch (Exception e) {\n}'),
    ],
  },
  {
    id: 'java-memory', title: 'JVM memory & garbage collection',
    body: `<p>The JVM splits memory into the <b>stack</b> (one per thread: method frames, local primitives and references) and the <b>heap</b> (all objects, shared). Primitives in fields live inside their object on the heap.</p>
<p>The <b>garbage collector</b> frees objects that are no longer reachable from GC roots (thread stacks, static fields). Most objects die young, so the heap is generational (young / old). Modern collectors: <b>G1</b> (default), <b>ZGC</b> and Shenandoah (very low pauses).</p>
<p>Memory leaks still happen when references are kept: ever-growing static collections, caches without eviction, unremoved listeners. <code>StackOverflowError</code> comes from too-deep recursion; <code>OutOfMemoryError</code> from a full heap. Java passes everything <b>by value</b> — for objects, the value is the reference.</p>`,
    codeLang: 'java',
    code: `static void change(int[] arr, int n) {
    arr[0] = 99;   // changes the shared array object
    n = 99;        // changes only the local copy
    arr = new int[] {7};   // re-points the local reference only
}
int[] data = {1};
int num = 1;
change(data, num);
System.out.println(data[0] + " " + num);   // 99 1`,
    quiz: [
      Q('What does this print?', ['Ada', 'Bob', 'null', 'Exception'], 0, 'Java passes the reference by value; reassigning p inside the method does not affect the caller.', 'static void rename(StringBuilder p) { p = new StringBuilder("Bob"); }\nStringBuilder name = new StringBuilder("Ada");\nrename(name);\nSystem.out.println(name);'),
      Q('What does this print?', ['AdaBob', 'Ada', 'Bob', 'Exception'], 0, 'Mutating the object through the copied reference is visible to the caller.', 'static void add(StringBuilder p) { p.append("Bob"); }\nStringBuilder name = new StringBuilder("Ada");\nadd(name);\nSystem.out.println(name);'),
      Q('Where are objects allocated?', ['On the stack', 'On the heap', 'In the CPU cache', 'In the class file'], 1, 'The JIT may optimise some away with escape analysis.'),
      Q('What causes StackOverflowError?', ['Too many objects', 'Recursion that is too deep', 'Too many threads', 'Large strings'], 1, 'Each call adds a stack frame.'),
      Q('Which is a classic Java memory leak?', ['Using local variables', 'A static Map used as a cache that only grows', 'Calling System.gc()', 'Using records'], 1, 'Use bounded caches (e.g. Caffeine) or weak references.'),
    ],
  },
  {
    id: 'java-testing', title: 'Testing with JUnit 5 & Mockito',
    body: `<p><b>JUnit 5</b> is the standard test framework: annotate methods with <code>@Test</code>, check results with <code>assertEquals</code>, <code>assertTrue</code>, <code>assertThrows</code>. <code>@BeforeEach</code> prepares fresh state; <code>@ParameterizedTest</code> runs one test with many inputs.</p>
<p><b>Mockito</b> replaces dependencies with fakes: <code>when(repo.findById(1)).thenReturn(Optional.of(user))</code> and <code>verify(mailer).send(any())</code>. Mock only what you own at the boundaries (repositories, HTTP clients).</p>
<p>Structure tests as <b>Arrange – Act – Assert</b>, and keep unit tests fast and independent. Spring Boot adds <code>@SpringBootTest</code> and slices like <code>@WebMvcTest</code>; Testcontainers runs real databases in Docker.</p>`,
    codeLang: 'java',
    code: `class PriceServiceTest {
    TaxRates rates = mock(TaxRates.class);
    PriceService service = new PriceService(rates);

    @Test
    void addsTax() {
        when(rates.forCountry("DE")).thenReturn(0.19);          // arrange
        double total = service.gross(100.0, "DE");               // act
        assertEquals(119.0, total, 0.001);                        // assert
        verify(rates).forCountry("DE");
    }

    @Test
    void rejectsNegativePrices() {
        assertThrows(IllegalArgumentException.class, () -> service.gross(-1, "DE"));
    }
}`,
    quiz: [
      Q('What does assertThrows check?', ['That no exception is thrown', 'That the code throws the given exception type', 'The exception message only', 'Logging'], 1, 'It also returns the exception for further asserts.'),
      Q('What is Mockito used for?', ['Measuring coverage', 'Creating fake dependencies and verifying interactions', 'Running tests in parallel', 'Generating test data'], 1, 'Mocks isolate the unit under test.'),
      Q('What does @BeforeEach do?', ['Runs once before all tests', 'Runs before every test method', 'Runs after each test', 'Skips tests'], 1, '@BeforeAll runs once (static).'),
      Q('What is the AAA pattern?', ['Assert, Act, Arrange', 'Arrange, Act, Assert', 'Always Assert All', 'Async Await Assert'], 1, 'It keeps tests readable.'),
      Q('Why use Testcontainers?', ['To mock databases', 'To run real databases/services in Docker for integration tests', 'To speed up unit tests', 'To replace JUnit'], 1, 'Tests behave like production.'),
    ],
  },
]);
