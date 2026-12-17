// Java collections, runtime and concurrency, with standalone Java 17 examples.
addDocs('java', "Collections, generics and streams", [
  {
    id: 'java-doc-collections', title: "Lists, sets and queues",
    body: [
      `<p>A List preserves an ordered sequence and allows duplicates. A Set enforces uniqueness according to its implementation’s equality rules. A Deque supports adding and removing at both ends. Choose the collection by the operations and ordering guarantees your code needs.</p>`,
      CODE(`import java.util.ArrayDeque;
import java.util.LinkedHashSet;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        var items = List.of("tea", "coffee", "tea");
        var unique = new LinkedHashSet<>(items);
        var queue = new ArrayDeque<>(items);
        System.out.println(items);
        System.out.println(unique);
        System.out.println(queue.removeFirst());
    }
}`, 'java'),
    ],
  },
  {
    id: 'java-doc-maps', title: "Maps and frequency counting",
    body: [
      `<p>A map associates keys with values. HashMap offers expected constant-time lookup under suitable hashing and has no iteration-order guarantee. Choose LinkedHashMap when insertion order matters or TreeMap when keys must be sorted. merge can combine a new value with an existing one.</p>`,
      CODE(`import java.util.LinkedHashMap;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        var counts = new LinkedHashMap<String, Integer>();
        for (String word : List.of("pear", "plum", "pear")) {
            counts.merge(word, 1, Integer::sum);
        }
        System.out.println(counts);
    }
}`, 'java'),
    ],
  },
  {
    id: 'java-doc-equality', title: "equals, hashCode and stable keys",
    body: [
      `<p>Equal objects must have the same hash code. Unequal objects may share a hash code. Use keys whose equality-relevant state stays stable while they are in a hash-based collection. This record contains only immutable key components.</p>`,
      CODE(`public class Main {
    public static void main(String[] args) {
        var stock = new java.util.HashMap<ProductKey, Integer>();
        stock.put(new ProductKey("L-7", "east"), 12);
        System.out.println(stock.get(new ProductKey("L-7", "east")));
    }

    record ProductKey(String sku, String warehouse) {}
}`, 'java'),
    ],
  },
  {
    id: 'java-doc-generics', title: "Generics, wildcards and PECS",
    body: [
      `<p>Generic types express element types without casts. List<Integer> is not a subtype of List<Number>. Use an extends wildcard when reading a range of subtypes. Use a super wildcard when writing values of a specific type. This is often called producer extends, consumer super.</p>`,
      CODE(`import java.util.ArrayList;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<Number> values = new ArrayList<>();
        copyIntegers(List.of(3, 5), values);
        System.out.println(values);
    }

    private static void copyIntegers(List<? extends Integer> source, List<? super Integer> destination) {
        for (Integer value : source) {
            destination.add(value);
        }
    }
}`, 'java'),
    ],
  },
  {
    id: 'java-doc-streams', title: "Stream pipelines and reductions",
    body: [
      `<p>Intermediate operations such as filter and map are lazy. A terminal operation consumes a stream and produces a result or effect. Prefer stateless transformations and keep shared mutation out of the pipeline. Use mapToInt or another primitive stream for numeric reductions when useful.</p>`,
      CODE(`public class Main {
    public static void main(String[] args) {
        var units = java.util.List.of(2, 0, 5, 4);
        int total = units.stream()
                .filter(value -> value >= 4)
                .mapToInt(Integer::intValue)
                .sum();
        System.out.println(total);
    }
}`, 'java'),
      `<p><a href="https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/stream/package-summary.html">Java Stream package documentation</a></p>`,
    ],
  },
  {
    id: 'java-doc-optional', title: "Optional return values and fallbacks",
    body: [
      `<p>Optional can represent a method result that is present or absent. Use map to transform a present value and orElseGet to compute a fallback only when needed. Keep the Optional itself non-null. Choose a default only when it is meaningful to the caller.</p>`,
      CODE(`public class Main {
    public static void main(String[] args) {
        var label = findName(7).map(String::trim).orElseGet(() -> "Unknown");
        var missing = findName(8).orElse("Unknown");
        System.out.println(label);
        System.out.println(missing);
    }

    private static java.util.Optional<String> findName(int id) {
        return id == 7 ? java.util.Optional.of(" Ada ") : java.util.Optional.empty();
    }
}`, 'java'),
    ],
  },
]);

addDocs('java', "Runtime, concurrency and testing", [
  {
    id: 'java-doc-values', title: "Exact decimal values and timestamps",
    body: [
      `<p>Use BigDecimal for exact decimal arithmetic, with an explicit rounding policy when division can be inexact. Construct a decimal from a string to represent its intended value. Use Instant for a point on the timeline and LocalDate for a date without a time or zone.</p>`,
      CODE(`public class Main {
    public static void main(String[] args) {
        var total = new java.math.BigDecimal("0.10").add(new java.math.BigDecimal("0.20"));
        var submittedAt = java.time.Instant.parse("2026-01-03T09:00:00Z");
        System.out.println(total.toPlainString());
        System.out.println(submittedAt);
    }
}`, 'java'),
    ],
  },
  {
    id: 'java-doc-executors', title: "Executors, futures and virtual threads",
    body: [
      `<p>An executor manages task submission. A Future gives you a result or failure later. Shut down executors you own. This program uses a platform thread pool on Java 17. Java 21 also supports one virtual thread per task, which can improve throughput for many blocking operations. Limit access to scarce downstream resources independently.</p>`,
      CODE(`public class Main {
    public static void main(String[] args) throws Exception {
        var executor = java.util.concurrent.Executors.newFixedThreadPool(2);
        try {
            var first = executor.submit(() -> 19);
            var second = executor.submit(() -> 23);
            System.out.println(first.get() + second.get());
        } finally {
            executor.shutdown();
        }
    }
}`, 'java'),
      `<p><a href="https://docs.oracle.com/en/java/javase/21/core/virtual-threads.html">Java 21 virtual threads guide</a></p>`,
    ],
  },
  {
    id: 'java-doc-futures', title: "Composing tasks with CompletableFuture",
    body: [
      `<p>Use thenApply to transform a completed value and thenCompose when the next function returns another future. Combine independent results with thenCombine. Handle failures intentionally, and choose an executor that fits the work when using async variants.</p>`,
      CODE(`import java.util.concurrent.CompletableFuture;

public class Main {
    public static void main(String[] args) {
        var price = CompletableFuture.completedFuture(20);
        var quantity = CompletableFuture.completedFuture(3);
        var total = price.thenCombine(quantity, (p, q) -> p * q)
                .thenApply(value -> "Total: " + value);
        System.out.println(total.join());
    }
}`, 'java'),
    ],
  },
  {
    id: 'java-doc-atomics', title: "Shared state, visibility and atomic updates",
    body: [
      `<p>A read-modify-write operation such as count++ can race when threads share it. Use AtomicInteger for an independent atomic counter. Use a lock when several fields must change together. A successful join lets the caller safely observe actions performed by the finished thread.</p>`,
      CODE(`public class Main {
    public static void main(String[] args) throws InterruptedException {
        var count = new java.util.concurrent.atomic.AtomicInteger();
        Runnable work = () -> {
            for (int i = 0; i < 1000; i++) {
                count.incrementAndGet();
            }
        };
        var first = new Thread(work);
        var second = new Thread(work);
        first.start();
        second.start();
        first.join();
        second.join();
        System.out.println(count.get());
    }
}`, 'java'),
    ],
  },
  {
    id: 'java-doc-memory', title: "Garbage collection and retained references",
    body: [
      `<p>The JVM can reclaim objects after they become unreachable. Collections, caches and listeners can retain objects longer than needed. Give long-lived collections an ownership and eviction strategy. This small example retains only the last two entries.</p>`,
      CODE(`public class Main {
    public static void main(String[] args) {
        var recent = new java.util.ArrayDeque<String>();
        for (String item : java.util.List.of("first", "second", "third")) {
            recent.addLast(item);
            if (recent.size() > 2) {
                recent.removeFirst();
            }
        }
        System.out.println(recent);
    }
}`, 'java'),
    ],
  },
  {
    id: 'java-doc-testing', title: "Testing boundary cases",
    body: [
      `<p>A focused test arranges inputs, calls the code and checks the observed result. Cover the expected path, boundary cases and invalid input. This standalone example throws if an expectation fails. In a project, a test framework such as JUnit can discover and report test cases.</p>`,
      CODE(`public class Main {
    public static void main(String[] args) {
        expect(0, discount(0));
        expect(10, discount(100));
        expect(0, discount(99));
        System.out.println("Three checks passed");
    }

    private static int discount(int amount) {
        return amount >= 100 ? amount / 10 : 0;
    }

    private static void expect(int expected, int actual) {
        if (expected != actual) {
            throw new AssertionError("Expected " + expected + ", got " + actual);
        }
    }
}`, 'java'),
    ],
  },
]);
