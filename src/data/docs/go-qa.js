// Go interview questions with model answers.
(() => {
const B = 'Beginner', I = 'Intermediate', A = 'Advanced';

addQA('golang', "Go language fundamentals", [
  QA(B, "How do packages and modules fit together?",
    `<p>A package groups source files that compile together. A module contains packages and supplies dependency and language-version information in go.mod. The package import path combines the module path with the package's directory.</p>`),
  QA(B, "What is a zero value?",
    `<p>It is the initial value when a variable has no explicit initializer. Examples include 0 for an integer, false for a boolean, an empty string for string and nil for a slice, map, pointer, channel or interface.</p>`),
  QA(B, "When can you use :=?",
    `<p>Inside functions, := declares variables based on the types of their initial values. In a multi-variable short declaration, at least one non-blank variable must be new, and a variable reused in that block must keep its type.</p>`),
  QA(I, "What is the difference between a byte and a rune?",
    `<p>A byte is an alias for uint8 and holds one byte. A rune is an alias for int32 and is used to represent a Unicode code point. Iterating over a string decodes UTF-8 runes, while indexed access returns a byte.</p>`),
  QA(I, "How does Go pass a pointer argument?",
    `<p>Go copies the pointer value. The callee can write through that copy to update the original data. Reassigning the parameter itself leaves the caller's variable as it was.</p>`),
  QA(I, "How do multiple returns help with errors?",
    `<p>A function can return a result plus an error. The caller checks the error before using the result and can choose to return it, add context, or handle the failure at the appropriate boundary.</p>`),
  QA(A, "What changed for loop variables in Go 1.22?",
    `<p>Under Go 1.22 or newer language semantics, loop variables declared by the loop have per-iteration scope. Closures can safely capture those distinct values. A variable declared outside and assigned in the loop remains shared.</p>`),
]);

addQA('golang', "Collections, methods and interfaces", [
  QA(B, "How do an array and a slice differ?",
    `<p>An array is a fixed-length value whose length is part of its type. A slice describes a segment of an underlying array and can grow through append. Two slices may refer to overlapping storage.</p>`),
  QA(B, "How do you distinguish a missing map key from a stored zero value?",
    `<p>Use the two-result lookup, value, ok := m[key]. The Boolean reports presence independently of the value. A missing key otherwise returns the element type's zero value.</p>`),
  QA(I, "Why should you retain the result of append?",
    `<p>Append returns a slice with a new length and may allocate a new backing array. Keep the result to access all appended elements. Aliases to the original storage may continue sharing existing elements.</p>`),
  QA(I, "When should you use a pointer receiver?",
    `<p>Use a pointer receiver to modify the original receiver, avoid copying a large value, or avoid copying a type that contains synchronization state. Its method set affects which interfaces the type value or pointer can satisfy.</p>`),
  QA(I, "How does a concrete type implement an interface?",
    `<p>Implementation is implicit when the type's method set includes the interface's methods with compatible signatures. Small consumer-defined interfaces let callers depend on the behavior they need.</p>`),
  QA(A, "Why can an interface holding a nil pointer compare unequal to nil?",
    `<p>An interface stores a dynamic type and a dynamic value. A typed nil pointer supplies a dynamic type even though the pointer value is nil. Return a nil interface explicitly when an API should report absence.</p>`),
  QA(A, "When would you choose a generic function over an interface-based function?",
    `<p>Use generics when one algorithm preserves concrete types across different inputs, such as slice membership. Use an interface when a caller needs behavior from interchangeable implementations. Choose a constraint that provides the operations the algorithm actually uses.</p>`),
]);

addQA('golang', "Errors and concurrency", [
  QA(B, "When does a deferred call run?",
    `<p>It runs when the enclosing function exits, including during panic unwinding. Multiple deferred calls run in last-in, first-out order. Call arguments are evaluated when defer registers the call.</p>`),
  QA(B, "What happens to goroutines when main returns?",
    `<p>The process exits, even if other goroutines are still working. Synchronize required work with a WaitGroup, channel, or another completion mechanism.</p>`),
  QA(I, "What is the difference between errors.Is and errors.As?",
    `<p>Is checks whether an error chain matches a target error. As finds an error assignable to a requested type and sets the supplied target. Both can follow wrapped errors.</p>`),
  QA(I, "Who should close a channel?",
    `<p>The owner on the sending side normally closes it once all sends are finished. Closing lets range receivers drain pending values and stop. With multiple producers, coordinate completion before closing.</p>`),
  QA(I, "How do you propagate cancellation from an HTTP handler?",
    `<p>Pass the request context to downstream operations. Give it to APIs that accept a context, and select on its done signal when you control a blocking operation. Cancel derived contexts when their work finishes.</p>`),
  QA(A, "How can a goroutine leak even if the caller returns?",
    `<p>It can remain blocked on a send, receive, or operation whose peer has stopped. Define who owns it, how it stops, and how completion is observed. Give blocking paths a way to respond to cancellation.</p>`),
  QA(A, "What do a mutex and the race detector each provide?",
    `<p>A mutex coordinates access to state when all callers follow the same locking rule. The race detector reports conflicting accesses it observes during execution, so testing needs to exercise the concurrent paths.</p>`),
]);

addQA('golang', "Building and testing Go applications", [
  QA(B, "What can an io.Reader be used for?",
    `<p>It is a shared interface for sources of bytes such as files, buffers and response bodies. Functions can work with any source that implements Read, which also makes small in-memory tests possible.</p>`),
  QA(B, "How does a table-driven test organize cases?",
    `<p>It defines inputs and expected results as data and runs the same checks for each row. Use t.Run to identify each case and test edge conditions individually.</p>`),
  QA(I, "Why can a struct field disappear from encoded JSON?",
    `<p>The encoder uses exported fields by default. A field can be omitted by a JSON tag or an omission option when its value qualifies. Check access level, tags, and the encoding contract.</p>`),
  QA(I, "How can you test an HTTP handler without a listening server?",
    `<p>Create a request with httptest.NewRequest and call the handler with httptest.NewRecorder. Inspect the status, headers and body. Send the request through the mux when routing determines the outcome.</p>`),
  QA(I, "When would you set a timeout on an HTTP client?",
    `<p>Set an overall client timeout when a call needs a clear time budget. Add a request context to propagate cancellation from its caller. Reuse the client so its transport can reuse connections.</p>`),
  QA(A, "How should a handler treat errors after writing the response headers?",
    `<p>The status may already be committed, so it cannot be replaced with another status. Validate and prepare responses before writing when possible. For streaming, define how partial delivery and transport errors are reported.</p>`),
  QA(A, "What does go.mod capture, and what does go.sum verify?",
    `<p>Go.mod records the module path, language version, and dependency requirements. Go.sum records checksums that let the toolchain verify downloaded module files and go.mod files. Version selection comes from the module requirements.</p>`),
]);
})();
