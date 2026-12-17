// Java 17-compatible programs. Save each example as Main.java.
addDocs('java', "Java fundamentals", [
  {
    id: 'java-doc-start', title: "The JDK, JVM and your first program",
    body: [
      `<p>The JDK includes the compiler and tools used to build and run Java programs. javac compiles source to bytecode, and the JVM executes it. Save any example in this reference as Main.java and use a JDK 17 or newer. Run javac Main.java followed by java Main in that directory.</p>`,
      CODE(`public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, Java!");
    }
}`, 'java'),
    ],
  },
  {
    id: 'java-doc-types', title: "Primitives, references and local type inference",
    body: [
      `<p>Primitive variables hold values such as integers and booleans. A reference variable points to an object or holds null. The compiler infers a local variable’s static type when you use var with an initializer. Integer division discards the fractional part unless you use a floating-point operand.</p>`,
      CODE(`public class Main {
    public static void main(String[] args) {
        int total = 7;
        int count = 2;
        var average = (double) total / count;
        System.out.println(total / count);
        System.out.println(average);
    }
}`, 'java'),
    ],
  },
  {
    id: 'java-doc-strings', title: "Strings, equality and StringBuilder",
    body: [
      `<p>Strings are immutable. Use equals to compare string contents. The == operator compares reference identity for objects. For repeated assembly, StringBuilder provides a mutable buffer. Use the final String when you need a stable value.</p>`,
      CODE(`public class Main {
    public static void main(String[] args) {
        String first = new String("java");
        String second = new String("java");
        System.out.println(first == second);
        System.out.println(first.equals(second));
        var label = new StringBuilder().append("Java ").append(17);
        System.out.println(label.toString());
    }
}`, 'java'),
    ],
  },
  {
    id: 'java-doc-control', title: "Conditions, loops and arrays",
    body: [
      `<p>Use conditions to choose a path, and loops to repeat work. Arrays have fixed length and zero-based indexes. Use an enhanced for loop when you only need the values. Use an indexed loop when the position matters.</p>`,
      CODE(`public class Main {
    public static void main(String[] args) {
        int[] units = {3, 0, 5};
        int total = 0;
        for (int value : units) {
            if (value > 0) {
                total += value;
            }
        }
        System.out.println(total);
    }
}`, 'java'),
    ],
  },
  {
    id: 'java-doc-methods', title: "Methods and pass-by-value",
    body: [
      `<p>A method receives a copy of each argument value. For an object, the copied value is a reference to the same object. The method can mutate that object. Reassigning its parameter affects only the local reference.</p>`,
      CODE(`public class Main {
    public static void main(String[] args) {
        var text = new StringBuilder("Java");
        change(text);
        System.out.println(text);
    }

    private static void change(StringBuilder value) {
        value.append(" 17");
        value = new StringBuilder("replacement");
        value.append(" stays local");
    }
}`, 'java'),
    ],
  },
  {
    id: 'java-doc-switch', title: "Enums and switch expressions",
    body: [
      `<p>An enum defines a fixed set of named values. A switch expression returns a value, and arrow cases avoid fall-through. For an enum switch expression, cover all constants or provide a default that reflects the intended behavior.</p>`,
      CODE(`public class Main {
    public static void main(String[] args) {
        Status status = Status.PAID;
        String message = switch (status) {
            case PENDING -> "Awaiting payment";
            case PAID -> "Ready to ship";
            case CANCELLED -> "Closed";
        };
        System.out.println(message);
    }

    enum Status { PENDING, PAID, CANCELLED }
}`, 'java'),
    ],
  },
]);

addDocs('java', "Objects, interfaces and errors", [
  {
    id: 'java-doc-classes', title: "Classes, constructors and encapsulation",
    body: [
      `<p>Use constructors to establish valid state. Keep fields private and expose operations that enforce the class’s rules. A final field can be assigned once, but an object stored in a final reference can still be mutable.</p>`,
      CODE(`public class Main {
    public static void main(String[] args) {
        var parcel = new Parcel(3);
        System.out.println(parcel.weight());
    }

    static final class Parcel {
        private final int weight;

        Parcel(int weight) {
            if (weight <= 0) {
                throw new IllegalArgumentException("Weight must be positive");
            }
            this.weight = weight;
        }

        int weight() {
            return weight;
        }
    }
}`, 'java'),
    ],
  },
  {
    id: 'java-doc-interfaces', title: "Interfaces and runtime polymorphism",
    body: [
      `<p>An interface describes an API that different classes can implement. Callers can use the interface without depending on a concrete class. Java chooses an overridden instance method according to the receiver’s runtime type.</p>`,
      CODE(`public class Main {
    public static void main(String[] args) {
        Formatter formatter = new BracketFormatter();
        System.out.println(formatter.format("Java"));
    }

    interface Formatter {
        String format(String value);
    }

    static final class BracketFormatter implements Formatter {
        @Override
        public String format(String value) {
            return "[" + value + "]";
        }
    }
}`, 'java'),
    ],
  },
  {
    id: 'java-doc-composition', title: "Composition and dependency injection",
    body: [
      `<p>Use composition when a class should delegate work to another component. Accepting that collaborator through a constructor makes the dependency explicit and allows a caller or test to supply another implementation.</p>`,
      CODE(`public class Main {
    public static void main(String[] args) {
        var receipt = new Receipt(amount -> "Total: " + amount);
        System.out.println(receipt.print(42));
    }

    interface PriceFormatter {
        String format(int amount);
    }

    static final class Receipt {
        private final PriceFormatter formatter;

        Receipt(PriceFormatter formatter) {
            this.formatter = formatter;
        }

        String print(int amount) {
            return formatter.format(amount);
        }
    }
}`, 'java'),
    ],
  },
  {
    id: 'java-doc-records', title: "Records and defensive copying",
    body: [
      `<p>A record provides component accessors and value-oriented equals, hashCode and toString methods. Its component fields are final. References can still point to mutable objects, so copy mutable inputs when the record should own a stable snapshot.</p>`,
      CODE(`public class Main {
    public static void main(String[] args) {
        var tags = new java.util.ArrayList<>(java.util.List.of("web"));
        var order = new Order(42, tags);
        tags.add("later");
        System.out.println(order.tags());
    }

    record Order(int id, java.util.List<String> tags) {
        Order {
            tags = java.util.List.copyOf(tags);
        }
    }
}`, 'java'),
    ],
  },
  {
    id: 'java-doc-sealed', title: "Sealed types and controlled inheritance",
    body: [
      `<p>A sealed class or interface restricts which types can extend or implement it directly. Use it when you own a closed family of variants. A permitted subtype can be final, sealed or non-sealed, subject to the language rules. A record is implicitly final.</p>`,
      CODE(`public class Main {
    public static void main(String[] args) {
        Result result = new Success(7);
        if (result instanceof Success success) {
            System.out.println("Value: " + success.value());
        }
    }

    sealed interface Result permits Success, Failure {}
    record Success(int value) implements Result {}
    record Failure(String message) implements Result {}
}`, 'java'),
    ],
  },
  {
    id: 'java-doc-exceptions', title: "Exceptions and try-with-resources",
    body: [
      `<p>Catch exceptions when you can recover or add useful context. Checked exceptions must be handled or declared. Try-with-resources closes AutoCloseable resources when execution leaves the block. If both the body and closing fail, the close exception is available as a suppressed exception.</p>`,
      CODE(`public class Main {
    public static void main(String[] args) throws java.io.IOException {
        try (var reader = new java.io.BufferedReader(new java.io.StringReader("first line"))) {
            System.out.println(reader.readLine());
        }
    }
}`, 'java'),
    ],
  },
]);
