// Go: full course. Practice = code challenges (Go cannot run in this browser sandbox).
addQuiz('go-basics', [
  Q('What does this print?', ['0', '1', 'Compile error', 'panic'], 0, 'A value receiver works on a copy, so the original c is unchanged.', 'type C struct{ n int }\nfunc (c C) Inc() { c.n++ }\n\nc := C{}\nc.Inc()\nfmt.Println(c.n)'),
  Q('What does this print?', ['1', '0', 'Compile error', 'panic'], 0, 'A pointer receiver modifies the original (Go takes &c automatically).', 'type C struct{ n int }\nfunc (c *C) Inc() { c.n++ }\n\nc := C{}\nc.Inc()\nfmt.Println(c.n)'),
  Q('What is the zero value of a string in Go?', ['nil', '"" (empty string)', '"0"', 'undefined'], 1, 'Every type has a zero value: 0, false, "", nil for pointers/slices/maps.'),
  Q('Which names are exported from a package?', ['All of them', 'Names starting with a capital letter', 'Names marked export', 'Names in main.go'], 1, 'fmt.Println is exported; fmt.newPrinter is not.'),
]);
addQuiz('go-concurrency', [
  Q('What happens here?', ['fatal error: all goroutines are asleep - deadlock!', 'Prints 1', 'Prints 0', 'Compile error'], 0, 'An unbuffered send blocks until someone receives — and nobody else is running.', 'ch := make(chan int)\nch <- 1\nfmt.Println(<-ch)'),
  Q('What does this print?', ['1', 'deadlock', '0', 'Compile error'], 0, 'A buffered channel with capacity 1 accepts one send without a receiver.', 'ch := make(chan int, 1)\nch <- 1\nfmt.Println(<-ch)'),
  Q('What does receiving from a closed, empty channel return?', ['It blocks forever', 'The zero value immediately (and ok == false)', 'It panics', 'nil always'], 1, 'Sending on a closed channel panics, though.'),
  Q('What does `select` do?', ['Selects a goroutine', 'Waits on several channel operations and runs whichever is ready first', 'Sorts channels', 'Closes channels'], 1, 'A default case makes it non-blocking.'),
]);
addQuiz('go-web', [
  Q('Why pass r.Context() into database calls in a handler?', ['Required by sql', 'So work is cancelled when the client disconnects or times out', 'For logging', 'For JSON encoding'], 1, 'Context carries cancellation and deadlines.'),
  Q('How does a type satisfy an interface in Go?', ['implements keyword', 'Implicitly, by having its methods', 'Embedding', 'Registration'], 1, 'Structural typing.'),
  Q('What does http.Error(w, "nope", 404) do?', ['Panics', 'Writes the status code and message to the response', 'Logs only', 'Closes the server'], 1, 'Return right after it so nothing else is written.'),
  Q('Which status does a handler send if it writes a body without calling WriteHeader?', ['500', '200', '204', '404'], 1, 'The first Write sends 200 OK implicitly.'),
]);

addLessons('golang', [
  {
    id: 'go-control', after: 'go-basics', title: 'Control flow: for, if, switch & defer',
    body: `<p>Go has one loop keyword, <code>for</code>: classic (<code>for i := 0; i &lt; n; i++</code>), while-style (<code>for cond</code>), infinite (<code>for {}</code>) and <code>for i, v := range xs</code>.</p>
<p><code>if</code> and <code>switch</code> can start with a short statement: <code>if v, ok := m[k]; ok { … }</code>. Switch cases <b>don't fall through</b> (use <code>fallthrough</code> explicitly) and a tagless <code>switch</code> replaces if-else chains.</p>
<p><code>defer</code> runs a call when the function returns, in <b>last-in, first-out</b> order. Arguments are evaluated when <code>defer</code> runs, not later.</p>`,
    codeLang: 'go',
    code: `for i, name := range []string{"ada", "linus"} {
    fmt.Println(i, name)
}
switch hour := 14; {
case hour < 12:
    fmt.Println("morning")
case hour < 18:
    fmt.Println("afternoon")
default:
    fmt.Println("evening")
}`,
    quiz: [
      Q('What does this print?', ['210', '012', '222', '000'], 0, 'Deferred calls run in LIFO order, and i is evaluated when each defer statement executes.', 'for i := 0; i < 3; i++ {\n    defer fmt.Print(i)\n}'),
      Q('What does this print?', ['two', 'twothree', 'twothreedefault', 'Compile error'], 0, 'Go switch cases do not fall through.', 'switch x := 2; x {\ncase 1:\n    fmt.Print("one")\ncase 2:\n    fmt.Print("two")\ncase 3:\n    fmt.Print("three")\n}'),
      Q('How do you write a while loop in Go?', ['while cond {}', 'for cond {}', 'loop cond {}', 'do {} while cond'], 1, 'for is the only loop keyword.'),
      Q('What does this print?', ['1', '2', '0', 'Compile error'], 0, 'The deferred call’s argument x was evaluated (1) when defer ran.', 'x := 1\ndefer fmt.Println(x)\nx = 2'),
      Q('What does this print (Go 1.22+)?', ['012', '333', '222', 'Compile error'], 0, 'Since Go 1.22 each loop iteration has its own i, so closures capture different values.', 'var fns []func()\nfor i := 0; i < 3; i++ {\n    fns = append(fns, func() { fmt.Print(i) })\n}\nfor _, f := range fns {\n    f()\n}'),
    ],
  },
  {
    id: 'go-slices-maps', after: 'go-control', title: 'Slices & maps in depth',
    body: `<p>A <b>slice</b> is a small header — pointer, length, capacity — over an underlying array. Slicing (<code>s[1:3]</code>) shares the array, so writes are visible through both slices.</p>
<p><code>append</code> writes into spare capacity if there is some; otherwise it allocates a bigger array and copies. Always use the result: <code>s = append(s, x)</code>. Use <code>copy</code> or <code>slices.Clone</code> for an independent copy, and <code>make([]T, 0, n)</code> to pre-allocate.</p>
<p><b>Maps</b> are hash tables: missing keys return the zero value; use <code>v, ok := m[k]</code> to tell "missing" from zero. Map iteration order is random. A nil map can be read but writing to it panics.</p>`,
    codeLang: 'go',
    code: `nums := make([]int, 0, 4)
for i := 1; i <= 5; i++ {
    nums = append(nums, i)
    fmt.Println(len(nums), cap(nums))
}
counts := map[string]int{}
for _, w := range strings.Fields("go is fun and go is fast") {
    counts[w]++
}
if n, ok := counts["go"]; ok {
    fmt.Println("go appears", n, "times")
}`,
    quiz: [
      Q('What does this print?', ['[9 2 3]', '[1 2 3]', '[9 2]', 'Compile error'], 0, 'b shares the underlying array with a.', 'a := []int{1, 2, 3}\nb := a[:2]\nb[0] = 9\nfmt.Println(a)'),
      Q('What does this print?', ['0 false', '0 true', 'nil false', 'panic'], 0, 'Missing keys return the zero value; ok reports presence.', 'm := map[string]int{}\nv, ok := m["x"]\nfmt.Println(v, ok)'),
      Q('What happens here?', ['panic: assignment to entry in nil map', 'Prints map[a:1]', 'Compile error', 'Nothing'], 0, 'Declare maps with make or a literal before writing.', 'var m map[string]int\nm["a"] = 1'),
      Q('What does this print?', ['3 4', '3 3', '4 4', '2 4'], 0, 'append fits into the spare capacity (cap stays 4).', 's := make([]int, 2, 4)\ns = append(s, 7)\nfmt.Println(len(s), cap(s))'),
      Q('Is map iteration order guaranteed?', ['Yes, insertion order', 'Yes, sorted', 'No — it is randomized', 'Only for string keys'], 2, 'Sort the keys (slices.Sorted(maps.Keys(m))) when order matters.'),
    ],
  },
  {
    id: 'go-strings', after: 'go-slices-maps', title: 'Strings, bytes & runes',
    body: `<p>A Go <code>string</code> is an immutable sequence of <b>bytes</b>, usually UTF-8. <code>len(s)</code> counts bytes, not characters. A <b>rune</b> is a Unicode code point (<code>int32</code>); <code>for i, r := range s</code> iterates runes, and <code>[]rune(s)</code> converts.</p>
<p>Build strings efficiently with <code>strings.Builder</code>. The <code>strings</code> package has <code>Split</code>, <code>Fields</code>, <code>Join</code>, <code>Contains</code>, <code>HasPrefix</code>, <code>ToUpper</code>, <code>TrimSpace</code>; <code>strconv</code> converts numbers (<code>Atoi</code>, <code>Itoa</code>, <code>ParseFloat</code>).</p>`,
    codeLang: 'go',
    code: `s := "héllo"
fmt.Println(len(s), len([]rune(s)))   // 6 5
for i, r := range "hé" {
    fmt.Println(i, string(r))          // 0 h, 1 é
}
var b strings.Builder
for i := 3; i > 0; i-- {
    b.WriteString(strconv.Itoa(i))
}
fmt.Println(b.String())                // 321
n, err := strconv.Atoi("42x")
fmt.Println(n, err != nil)             // 0 true`,
    quiz: [
      Q('What does this print?', ['6', '5', '4', '10'], 0, '"é" takes 2 bytes in UTF-8, and len counts bytes.', 'fmt.Println(len("héllo"))'),
      Q('What does this print?', ['5', '6', '4', 'Compile error'], 0, 'Converting to []rune counts code points.', 'fmt.Println(len([]rune("héllo")))'),
      Q('What does this print?', ['104', 'h', '"h"', 'Compile error'], 0, 'Indexing a string returns a byte (uint8), printed as a number.', 's := "hi"\nfmt.Println(s[0])'),
      Q('What does this print?', ['[a b c]', 'abc', '[a,b,c]', '3'], 0, 'Println prints slices with spaces inside brackets.', 'fmt.Println(strings.Split("a,b,c", ","))'),
      Q('How do you build a long string efficiently?', ['s += x in a loop', 'strings.Builder', 'fmt.Println', 'bytes.Equal'], 1, 'It avoids re-allocating on every concatenation.'),
    ],
  },
  {
    id: 'go-pointers-structs', after: 'go-strings', title: 'Pointers, structs & embedding',
    body: `<p><code>&amp;x</code> takes an address, <code>*p</code> follows it. Go has no pointer arithmetic. Everything is <b>passed by value</b>; pass a pointer when a function must modify the caller’s value or when the struct is large.</p>
<p>Structs group fields. <b>Embedding</b> a type puts its fields and methods directly on the outer struct — composition instead of inheritance. Structs are comparable with <code>==</code> if all their fields are.</p>
<p>Print with <code>%v</code>, <code>%+v</code> (field names) and <code>%#v</code> (Go syntax).</p>`,
    codeLang: 'go',
    code: `type Address struct{ City string }
type User struct {
    Name string
    Address              // embedded: u.City works directly
}
func rename(u *User, name string) { u.Name = name }

u := User{Name: "Ada", Address: Address{City: "London"}}
rename(&u, "Ada L.")
fmt.Printf("%+v %s\n", u, u.City)`,
    quiz: [
      Q('What does this print?', ['2', '1', 'Compile error', 'panic'], 0, 'inc receives a pointer and modifies the original variable.', 'func inc(n *int) { *n++ }\n\nx := 1\ninc(&x)\nfmt.Println(x)'),
      Q('What does this print?', ['true', 'false', 'Compile error', 'panic'], 0, 'Structs with comparable fields can be compared with ==.', 'type P struct{ X, Y int }\nfmt.Println(P{1, 2} == P{1, 2})'),
      Q('What does this print?', ['{X:1 Y:2}', '{1 2}', 'P{X:1, Y:2}', '[1 2]'], 0, '%+v includes field names.', 'type P struct{ X, Y int }\nfmt.Printf("%+v\\n", P{1, 2})'),
      Q('What is embedding in Go?', ['Inheritance', 'Including a type in a struct so its fields and methods are promoted to the outer type', 'Inline functions', 'Generics'], 1, 'Composition over inheritance.'),
      Q('What happens when you dereference a nil pointer?', ['Returns zero', 'runtime panic: invalid memory address or nil pointer dereference', 'Compile error', 'Returns nil'], 1, 'Check for nil before use.'),
    ],
  },
  {
    id: 'go-interfaces', after: 'go-pointers-structs', title: 'Interfaces in depth',
    body: `<p>Interfaces are satisfied <b>implicitly</b> and should be small (<code>io.Reader</code>, <code>fmt.Stringer</code>, <code>error</code>). "Accept interfaces, return structs."</p>
<p>The empty interface <code>any</code> holds any value; get the concrete value back with a <b>type assertion</b> (<code>v, ok := x.(string)</code>) or a <b>type switch</b>.</p>
<p>An interface value is a pair (type, value). It is only <code>nil</code> when <b>both</b> are nil — a nil pointer stored in an interface is <i>not</i> a nil interface. This classic gotcha often appears with <code>error</code>.</p>`,
    codeLang: 'go',
    code: `type Shape interface{ Area() float64 }
type Rect struct{ W, H float64 }
func (r Rect) Area() float64  { return r.W * r.H }
func (r Rect) String() string { return fmt.Sprintf("Rect %vx%v", r.W, r.H) }

func describe(x any) string {
    switch v := x.(type) {
    case Shape:
        return fmt.Sprint(v, " area ", v.Area())
    case string:
        return "text: " + v
    default:
        return "unknown"
    }
}
fmt.Println(describe(Rect{2, 3}), "|", describe("hi"), "|", describe(42))`,
    quiz: [
      Q('What does this print?', ['false', 'true', 'Compile error', 'panic'], 0, 'err holds (type *MyErr, value nil) — the interface itself is not nil.', 'type MyErr struct{}\nfunc (*MyErr) Error() string { return "boom" }\n\nvar p *MyErr = nil\nvar err error = p\nfmt.Println(err == nil)'),
      Q('What does this print?', ['0 false', 'panic', '"" false', 'Compile error'], 0, 'The comma-ok form returns the zero value and false instead of panicking.', 'var x any = "hello"\nn, ok := x.(int)\nfmt.Println(n, ok)'),
      Q('What is the idiom "accept interfaces, return structs" about?', ['Performance', 'Functions take minimal interfaces (easy to test) and return concrete types (full functionality)', 'Error handling', 'Generics'], 1, 'Define interfaces where they are used.'),
      Q('Which method makes a type print nicely with fmt.Println?', ['ToString()', 'String() string', 'Format()', 'Print()'], 1, 'It implements fmt.Stringer.'),
      Q('What happens here?', ['panic: interface conversion', 'Prints 0', 'Compile error', 'Prints hello'], 0, 'A single-value type assertion panics if the type is wrong.', 'var x any = "hello"\nn := x.(int)\nfmt.Println(n)'),
    ],
  },
  {
    id: 'go-errors', after: 'go-interfaces', title: 'Errors, panic & recover',
    body: `<p>Return errors as values and handle them where it makes sense. Add context by <b>wrapping</b> with <code>%w</code>: <code>fmt.Errorf("load user %d: %w", id, err)</code>. Inspect wrapped errors with <code>errors.Is(err, ErrNotFound)</code> (sentinel values) and <code>errors.As(err, &amp;target)</code> (error types).</p>
<p><code>panic</code> is for programmer errors and truly unrecoverable states. A deferred function can <code>recover()</code> from a panic — HTTP servers do this per request so one bug doesn't crash the server.</p>`,
    codeLang: 'go',
    code: `var ErrNotFound = errors.New("not found")

type ValidationError struct{ Field string }
func (e *ValidationError) Error() string { return "invalid " + e.Field }

func find(id int) error {
    if id < 0 {
        return &ValidationError{Field: "id"}
    }
    return fmt.Errorf("find %d: %w", id, ErrNotFound)
}
err := find(7)
fmt.Println(err, errors.Is(err, ErrNotFound))
var ve *ValidationError
fmt.Println(errors.As(find(-1), &ve), ve.Field)`,
    quiz: [
      Q('What does this print?', ['true load user: not found', 'false load user: not found', 'true not found', 'Compile error'], 0, '%w wraps the sentinel error so errors.Is can find it.', 'var ErrNotFound = errors.New("not found")\nerr := fmt.Errorf("load user: %w", ErrNotFound)\nfmt.Println(errors.Is(err, ErrNotFound), err)'),
      Q('What does this print?', ['recovered: boom', 'boom', 'panic: boom', 'Compile error'], 0, 'The deferred function recovers and sets the named result.', 'func safe() (msg string) {\n    defer func() {\n        if r := recover(); r != nil {\n            msg = fmt.Sprint("recovered: ", r)\n        }\n    }()\n    panic("boom")\n}\n\nfmt.Println(safe())'),
      Q('What is the difference between %w and %v in fmt.Errorf?', ['None', '%w wraps the error so errors.Is/As can unwrap it; %v only formats its text', '%v is faster', '%w prints a stack trace'], 1, 'Use %w when callers may need to inspect the cause.'),
      Q('When should you use panic?', ['For every error', 'For programmer bugs and impossible states, not normal failures', 'For HTTP 404s', 'Never'], 1, 'Normal failures return error values.'),
      Q('What does errors.As do?', ['Compares messages', 'Finds an error of a specific type in the chain and assigns it to a target', 'Creates an error', 'Wraps an error'], 1, 'errors.Is compares against a value.'),
    ],
  },
  {
    id: 'go-generics', after: 'go-errors', title: 'Generics',
    body: `<p>Since Go 1.18, functions and types can take <b>type parameters</b>: <code>func Map[T, U any](xs []T, f func(T) U) []U</code>.</p>
<p><b>Constraints</b> are interfaces listing allowed types or methods: <code>any</code>, <code>comparable</code> (supports <code>==</code>, needed for map keys), <code>cmp.Ordered</code> (supports <code>&lt;</code>), or your own like <code>interface{ ~int | ~float64 }</code> (<code>~</code> includes named types with that underlying type).</p>
<p>The standard <code>slices</code> and <code>maps</code> packages are generic: <code>slices.Contains</code>, <code>slices.Sort</code>, <code>slices.Index</code>, <code>maps.Keys</code>. Prefer plain interfaces when behaviour (methods) matters more than the type.</p>`,
    codeLang: 'go',
    code: `type Number interface{ ~int | ~int64 | ~float64 }

func Sum[T Number](xs []T) T {
    var total T
    for _, x := range xs {
        total += x
    }
    return total
}
func Map[T, U any](xs []T, f func(T) U) []U {
    out := make([]U, 0, len(xs))
    for _, x := range xs {
        out = append(out, f(x))
    }
    return out
}
fmt.Println(Sum([]int{1, 2, 3}), Sum([]float64{1.5, 2}))
fmt.Println(Map([]int{1, 2, 3}, func(x int) string { return strconv.Itoa(x * 2) }))`,
    quiz: [
      Q('What does this print?', ['[2 4 6]', '[1 2 3]', '[246]', 'Compile error'], 0, 'Map applies the function to each element; Println prints the string slice.', 'func Map[T, U any](xs []T, f func(T) U) []U {\n    out := make([]U, 0, len(xs))\n    for _, x := range xs {\n        out = append(out, f(x))\n    }\n    return out\n}\n\nfmt.Println(Map([]int{1, 2, 3}, func(x int) string { return strconv.Itoa(x * 2) }))'),
      Q('Which constraint allows using a type as a map key?', ['any', 'comparable', 'cmp.Ordered', 'error'], 1, 'Map keys must support ==.'),
      Q('What does ~int mean in a constraint?', ['Not int', 'int and any named type whose underlying type is int', 'Approximately int', 'Pointer to int'], 1, 'So type UserID int is accepted.'),
      Q('What does this print?', ['true', 'false', 'Compile error', '1'], 0, 'slices.Contains is a generic helper from the standard library.', 'fmt.Println(slices.Contains([]string{"go", "rust"}, "go"))'),
      Q('When are interfaces better than generics?', ['Never', 'When you care about behaviour (methods) rather than the concrete type', 'Always', 'Only for numbers'], 1, 'Generics shine for containers and algorithms.'),
    ],
  },
  {
    id: 'go-patterns', after: 'go-concurrency', title: 'Concurrency patterns: worker pools, select & errgroup',
    body: `<p>Common patterns:</p>
<ul><li><b>Worker pool</b>: N goroutines read jobs from one channel and write results to another — bounds concurrency.</li>
<li><b>Fan-out / fan-in</b>: spread work over goroutines, merge results into one channel.</li>
<li><b>Timeouts</b>: <code>select</code> with <code>&lt;-ctx.Done()</code> or <code>time.After</code>.</li>
<li><code>errgroup.Group</code> (golang.org/x/sync) runs goroutines and returns the first error, cancelling the rest via context.</li></ul>
<p>The sender closes a channel to signal "no more values"; receivers <code>range</code> over it. Never close from the receiving side, and never close twice.</p>`,
    codeLang: 'go',
    code: `func worker(id int, jobs <-chan int, results chan<- int, wg *sync.WaitGroup) {
    defer wg.Done()
    for n := range jobs {
        results <- n * n
    }
}
jobs, results := make(chan int, 10), make(chan int, 10)
var wg sync.WaitGroup
for w := 1; w <= 3; w++ {
    wg.Add(1)
    go worker(w, jobs, results, &wg)
}
for i := 1; i <= 5; i++ {
    jobs <- i
}
close(jobs)
wg.Wait()
close(results)
sum := 0
for r := range results {
    sum += r
}
fmt.Println(sum)   // 55`,
    quiz: [
      Q('What does this print?', ['timeout', 'result', 'deadlock', 'Compile error'], 0, 'Nothing is ever sent on ch, so the time.After case fires first.', 'ch := make(chan string)\nselect {\ncase r := <-ch:\n    fmt.Println(r)\ncase <-time.After(10 * time.Millisecond):\n    fmt.Println("timeout")\n}'),
      Q('Who should close a channel?', ['The receiver', 'The sender, when no more values will be sent', 'Anyone', 'The garbage collector'], 1, 'Closing tells receivers to stop ranging.'),
      Q('What happens when you send on a closed channel?', ['Nothing', 'panic: send on closed channel', 'The value is dropped', 'It blocks'], 1, 'Coordinate closing carefully.'),
      Q('Why use a worker pool?', ['To use more memory', 'To limit how many jobs run concurrently', 'To avoid channels', 'To make code synchronous'], 1, 'E.g. at most 10 concurrent HTTP calls.'),
      Q('What does errgroup add over a WaitGroup?', ['Nothing', 'It collects the first error and can cancel the other goroutines via context', 'It retries', 'It sorts results'], 1, 'errgroup.WithContext ties cancellation to failures.'),
    ],
  },
  {
    id: 'go-testing', title: 'Testing, benchmarks & tooling',
    body: `<p>Tests live in <code>*_test.go</code> files as <code>func TestXxx(t *testing.T)</code> and run with <code>go test ./...</code>. The idiomatic style is <b>table-driven tests</b> with subtests (<code>t.Run</code>).</p>
<p>Benchmarks: <code>func BenchmarkXxx(b *testing.B)</code>, run with <code>go test -bench .</code>. Other built-in tools: <code>go test -race</code> (race detector), <code>-cover</code>, fuzzing (<code>FuzzXxx</code>), <code>go vet</code>, <code>gofmt</code>, and <code>httptest</code> for HTTP handlers.</p>
<p>Modules: <code>go mod init</code>, <code>go get</code>, <code>go.mod</code>/<code>go.sum</code> pin dependencies.</p>`,
    codeLang: 'go',
    code: `func TestAbs(t *testing.T) {
    tests := []struct {
        name string
        in   int
        want int
    }{
        {"positive", 3, 3},
        {"negative", -4, 4},
        {"zero", 0, 0},
    }
    for _, tc := range tests {
        t.Run(tc.name, func(t *testing.T) {
            if got := Abs(tc.in); got != tc.want {
                t.Errorf("Abs(%d) = %d, want %d", tc.in, got, tc.want)
            }
        })
    }
}`,
    quiz: [
      Q('What is a table-driven test?', ['A database test', 'One test looping over a slice of input/expected cases, often with t.Run subtests', 'A benchmark', 'A mock'], 1, 'Adding a case is one line.'),
      Q('Which flag detects data races?', ['-v', '-race', '-cover', '-bench'], 1, 'Run it in CI.'),
      Q('Difference between t.Error and t.Fatal?', ['None', 't.Fatal stops the test immediately; t.Error records the failure and continues', 't.Error panics', 't.Fatal skips the test'], 1, 'Use Fatal when continuing makes no sense.'),
      Q('Which package helps test HTTP handlers without a real server?', ['net/http/httptest', 'testing/http', 'mock/http', 'httputil'], 0, 'httptest.NewRecorder captures the response.'),
    ],
  },
]);
