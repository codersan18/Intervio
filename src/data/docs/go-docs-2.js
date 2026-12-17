// Go reference examples use Go 1.22 language features and the standard library.
addDocs('golang', "Errors and concurrency", [
  {
    id: 'go-doc-errors', title: "Errors, wrapping and inspection",
    body: [
      `<p>Return an error when an operation fails and the caller can decide how to handle it. Use <code>fmt.Errorf</code> with <code>%w</code> to add context and expose the original error for inspection. <code>errors.Is</code> checks for a specific error, and <code>errors.As</code> extracts a matching type. <a href="https://go.dev/blog/go1.13-errors">Go’s guide to error wrapping</a>.</p>`,
      CODE(`package main

import (
	"errors"
	"fmt"
)

var errMissing = errors.New("missing item")

func lookup(id int) error {
	return fmt.Errorf("look up item %d: %w", id, errMissing)
}

func main() {
	err := lookup(7)
	fmt.Println(err)
	fmt.Println(errors.Is(err, errMissing))
}`, 'go'),
    ],
  },
  {
    id: 'go-doc-defer', title: "Defer and cleanup",
    body: [
      `<p>Deferred calls run when the surrounding function returns, in reverse order of registration. Arguments are evaluated when you register the call. Put resource cleanup after a successful acquisition, and keep the function scope short if it acquires resources repeatedly.</p>`,
      CODE(`package main

import "fmt"

func process() {
	state := "processing"
	defer fmt.Println("finished")
	defer fmt.Println(state)
	state = "writing"
	fmt.Println(state)
}

func main() {
	process()
}`, 'go'),
    ],
  },
  {
    id: 'go-doc-goroutines', title: "Goroutines and waiting for work",
    body: [
      `<p>The <code>go</code> statement starts a concurrent function. The process exits when <code>main</code> returns. Use a <code>sync.WaitGroup</code> to wait for a fixed set of operations and add each operation before launching it. Always arrange for each worker to finish.</p>`,
      CODE(`package main

import (
	"fmt"
	"sync"
)

func main() {
	var workers sync.WaitGroup
	workers.Add(1)
	go func() {
		defer workers.Done()
		fmt.Println("worker finished")
	}()
	workers.Wait()
	fmt.Println("all workers finished")
}`, 'go'),
    ],
  },
  {
    id: 'go-doc-channels', title: "Channels, sending and closing",
    body: [
      `<p>Use an unbuffered channel to synchronize a send with a receive. A buffered channel can accept a limited number of queued values. Close a channel from the sending side when every producer has finished and receivers need an end-of-stream signal. A receiving <code>range</code> drains queued values and then stops.</p>`,
      CODE(`package main

import "fmt"

func publish(out chan<- int) {
	defer close(out)
	out <- 12
	out <- 30
}

func main() {
	numbers := make(chan int)
	go publish(numbers)
	total := 0
	for number := range numbers {
		total += number
	}
	fmt.Println(total)
}`, 'go'),
    ],
  },
  {
    id: 'go-doc-select', title: "Select and nonblocking communication",
    body: [
      `<p>A <code>select</code> waits until a channel operation can proceed. If several cases are ready, one is chosen pseudo-randomly. A <code>default</code> case runs immediately if no communication can proceed. Use it for an operation that should never wait, and avoid polling in a tight loop.</p>`,
      CODE(`package main

import "fmt"

func receiveNow(queue <-chan string) {
	select {
	case item, ok := <-queue:
		if ok {
			fmt.Println(item)
		} else {
			fmt.Println("closed")
		}
	default:
		fmt.Println("empty")
	}
}

func main() {
	queue := make(chan string, 1)
	receiveNow(queue)
	queue <- "ready"
	receiveNow(queue)
	close(queue)
	receiveNow(queue)
}`, 'go'),
    ],
  },
  {
    id: 'go-doc-context', title: "Context, cancellation and deadlines",
    body: [
      `<p>Use a context to propagate cancellation and deadlines across a request. Accept it as the first parameter of operations that need it and pass it to downstream calls. Call the cancel function from <code>WithCancel</code> or <code>WithTimeout</code> to release resources. Cancellation is cooperative, so blocked work must observe the done channel or use a context-aware API. <a href="https://pkg.go.dev/context">Go context package reference</a>.</p>`,
      CODE(`package main

import (
	"context"
	"fmt"
)

func receive(ctx context.Context, input <-chan string) (string, error) {
	select {
	case <-ctx.Done():
		return "", ctx.Err()
	case value, ok := <-input:
		if !ok {
			return "", fmt.Errorf("input closed")
		}
		return value, nil
	}
}

func main() {
	ctx, cancel := context.WithCancel(context.Background())
	input := make(chan string)
	cancel()
	_, err := receive(ctx, input)
	fmt.Println(err)
}`, 'go'),
    ],
  },
]);

addDocs('golang', "Building and testing Go applications", [
  {
    id: 'go-doc-modules', title: "Modules, packages and the Go CLI",
    body: [
      `<p>A module groups packages and declares its path and Go language version in <code>go.mod</code>. Save the example as <code>main.go</code> in an empty directory. Run <code>go mod init example.com/hello</code>, then <code>go run .</code> to run the package. Use <code>go fmt ./...</code> to format module packages and <code>go test ./...</code> to run their tests.</p>`,
      CODE(`package main

import "fmt"

func main() {
	fmt.Println("module ready")
}`, 'go'),
    ],
  },
  {
    id: 'go-doc-io', title: "Streaming I/O with Reader and Writer",
    body: [
      `<p><code>io.Reader</code> and <code>io.Writer</code> define small interfaces for byte streams. <code>io.Copy</code> transfers data while reporting bytes written and any error. Use bounded reads when accepting potentially large inputs.</p>`,
      CODE(`package main

import (
	"fmt"
	"io"
	"strings"
)

func main() {
	source := strings.NewReader("hello")
	var destination strings.Builder
	written, err := io.Copy(&destination, source)
	if err != nil {
		panic(err)
	}
	fmt.Println(written, destination.String())
}`, 'go'),
    ],
  },
  {
    id: 'go-doc-json', title: "JSON and struct field tags",
    body: [
      `<p>Use <code>encoding/json</code> to serialize exported struct fields. Field tags let you name properties for a stable contract. Check decode errors before using input, then validate the decoded values against business rules.</p>`,
      CODE(`package main

import (
	"encoding/json"
	"fmt"
)

type Item struct {
	Name  string \`json:"name"\`
	Count int    \`json:"count"\`
}

func main() {
	var item Item
	if err := json.Unmarshal([]byte(\`{"name":"pencil","count":4}\`), &item); err != nil {
		panic(err)
	}

	data, err := json.Marshal(item)
	if err != nil {
		panic(err)
	}
	fmt.Println(item.Count)
	fmt.Println(string(data))
}`, 'go'),
    ],
  },
  {
    id: 'go-doc-http', title: "HTTP routes and handler verification",
    body: [
      `<p>A <code>net/http</code> handler reads the request and writes the response. Since Go 1.22, <code>ServeMux</code> can match methods and capture path parameters. <code>httptest.NewRecorder</code> lets you call a handler and inspect its status and body without binding to a network port. <a href="https://go.dev/blog/routing-enhancements">Go’s routing guide</a>.</p>`,
      CODE(`package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
)

func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /items/{id}", func(w http.ResponseWriter, r *http.Request) {
		if r.PathValue("id") != "1" {
			http.NotFound(w, r)
			return
		}
		fmt.Fprint(w, "pencil")
	})

	for _, path := range []string{"/items/1", "/items/2"} {
		response := httptest.NewRecorder()
		request := httptest.NewRequest(http.MethodGet, path, nil)
		mux.ServeHTTP(response, request)
		fmt.Println(response.Code, strings.TrimSpace(response.Body.String()))
	}
}`, 'go'),
    ],
  },
  {
    id: 'go-doc-mutex', title: "Protecting shared state with a mutex",
    body: [
      `<p>A mutex serializes access to shared state. Protect every read and write that can occur concurrently with a modification. Keep locks around the state they protect and avoid copying a mutex after its first use. The race detector can help find races in code that executes under test.</p>`,
      CODE(`package main

import (
	"fmt"
	"sync"
)

func main() {
	var mu sync.Mutex
	var workers sync.WaitGroup
	count := 0

	for range 4 {
		workers.Add(1)
		go func() {
			defer workers.Done()
			for range 500 {
				mu.Lock()
				count++
				mu.Unlock()
			}
		}()
	}

	workers.Wait()
	fmt.Println(count)
}`, 'go'),
    ],
  },
  {
    id: 'go-doc-testing', title: "Table-driven tests and subtests",
    body: [
      `<p>Go discovers test functions that start with <code>Test</code> in files ending with <code>_test.go</code>. Put related input and expected-result cases in a table. Use <code>t.Run</code> to label each case independently. Save this example as <code>shipping_test.go</code> and run <code>go test shipping_test.go</code>.</p>`,
      CODE(`package shipping

import "testing"

func freeShipping(cents int) bool {
	return cents >= 5000
}

func TestFreeShipping(t *testing.T) {
	cases := []struct {
		name  string
		cents int
		want  bool
	}{
		{"below threshold", 4999, false},
		{"at threshold", 5000, true},
		{"above threshold", 5001, true},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			if got := freeShipping(tc.cents); got != tc.want {
				t.Errorf("freeShipping(%d) = %v; want %v", tc.cents, got, tc.want)
			}
		})
	}
}`, 'go'),
    ],
  },
]);
