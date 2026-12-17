// Go reference examples use Go 1.22 language features and the standard library.
addDocs('golang', "Go fundamentals", [
  {
    id: 'go-doc-start', title: "Your first Go program",
    body: [
      `<p>Install Go, save this example as <code>main.go</code>, then run <code>go run main.go</code> from its directory. An executable starts with <code>package main</code> and a <code>main</code> function. The listings use the standard library and Go 1.22 or newer. The testing page gives its own filename and command.</p>`,
      CODE(`package main

import "fmt"

func main() {
	fmt.Println("Hello, Go!")
}`, 'go'),
    ],
  },
  {
    id: 'go-doc-types', title: "Variables, constants and zero values",
    body: [
      `<p>Use <code>var</code> with an explicit type when that type matters. Within a function, <code>:=</code> declares variables and infers their types. A variable without an initializer starts at the zero value of its type. Untyped constants can fit multiple numeric types if their values are representable.</p>`,
      CODE(`package main

import "fmt"

func main() {
	const batchSize = 4
	var processed int
	var ready bool
	left := batchSize - processed
	fmt.Println(processed, ready, left)
}`, 'go'),
    ],
  },
  {
    id: 'go-doc-strings', title: "Strings, bytes and runes",
    body: [
      `<p>Go strings are immutable sequences of bytes. <code>len</code> on a string counts bytes, and <code>range</code> decodes UTF-8 into runes, using byte offsets for indices. A rune represents one Unicode code point. A visible character can contain several code points.</p>`,
      CODE(`package main

import (
	"fmt"
	"unicode/utf8"
)

func main() {
	word := "café"
	fmt.Println(len(word), utf8.RuneCountInString(word))
	for offset, r := range word {
		fmt.Printf("%d %c\\n", offset, r)
	}
}`, 'go'),
    ],
  },
  {
    id: 'go-doc-loops', title: "Control flow and range loops",
    body: [
      `<p>Use <code>for</code> for loops and <code>switch</code> for value or condition branches. Switch cases end automatically unless you explicitly fall through. With Go 1.22 language semantics, iteration variables declared with <code>:=</code> are fresh each iteration. A loop that assigns to a variable declared outside still shares that variable. <a href="https://go.dev/ref/spec#For_statements">Go language specification</a>.</p>`,
      CODE(`package main

import "fmt"

func main() {
	for _, score := range []int{92, 75, 49} {
		switch {
		case score >= 90:
			fmt.Println("excellent")
		case score >= 60:
			fmt.Println("passed")
		default:
			fmt.Println("retry")
		}
	}
}`, 'go'),
    ],
  },
  {
    id: 'go-doc-functions', title: "Functions and multiple return values",
    body: [
      `<p>A Go function can return several values. Many APIs return a value and an error together. Check the error before using the value. An <code>if</code> initializer can keep short-lived variables within the conditional.</p>`,
      CODE(`package main

import (
	"fmt"
	"strconv"
)

func main() {
	for _, input := range []string{"41", "unknown"} {
		if number, err := strconv.Atoi(input); err == nil {
			fmt.Println(number + 1)
		} else {
			fmt.Println("invalid number")
		}
	}
}`, 'go'),
    ],
  },
  {
    id: 'go-doc-pointers', title: "Pointers and passing values",
    body: [
      `<p>Go passes arguments by value. Passing a pointer copies the pointer and lets the function update the data it points to. Use a value parameter when the function should operate on its own copy.</p>`,
      CODE(`package main

import "fmt"

func increment(count *int) {
	*count = *count + 1
}

func main() {
	count := 1
	copyOfCount := count
	increment(&count)
	fmt.Println(count, copyOfCount)
}`, 'go'),
    ],
  },
]);

addDocs('golang', "Collections, types and abstractions", [
  {
    id: 'go-doc-slices', title: "Arrays, slices and append",
    body: [
      `<p>An array value contains its elements. A slice describes a segment of an underlying array. Slicing can share storage, and <code>append</code> can allocate a new array. Keep the returned slice, and use <code>copy</code> when you need independent storage.</p>`,
      CODE(`package main

import "fmt"

func main() {
	values := []int{1, 2, 3}
	view := values[:2]
	clone := make([]int, len(view))
	copy(clone, view)
	view[0] = 9
	clone = append(clone, 4)
	fmt.Println(values, clone)
}`, 'go'),
    ],
  },
  {
    id: 'go-doc-maps', title: "Maps, missing keys and ordering",
    body: [
      `<p>A map associates comparable keys with values. Use the two-result lookup to distinguish a missing key from a stored zero value. Map iteration order is unspecified. Sort keys when output needs a defined order.</p>`,
      CODE(`package main

import (
	"fmt"
	"sort"
)

func main() {
	stock := map[string]int{"pear": 2, "plum": 0}
	_, hasPlum := stock["plum"]
	_, hasApple := stock["apple"]
	keys := make([]string, 0, len(stock))
	for key := range stock {
		keys = append(keys, key)
	}
	sort.Strings(keys)
	fmt.Println(keys, hasPlum, hasApple)
}`, 'go'),
    ],
  },
  {
    id: 'go-doc-structs', title: "Structs and composition",
    body: [
      `<p>A struct bundles named fields. A field can hold another struct, so larger types can reuse smaller ones through composition. Exported fields start with an uppercase letter and can be accessed from other packages.</p>`,
      CODE(`package main

import "fmt"

type Address struct {
	City string
}

type Customer struct {
	Name    string
	Address Address
}

func main() {
	customer := Customer{Name: "Ada", Address: Address{City: "Chennai"}}
	fmt.Println(customer.Name, customer.Address.City)
}`, 'go'),
    ],
  },
  {
    id: 'go-doc-methods', title: "Methods and receivers",
    body: [
      `<p>A value receiver gets a copy of the receiver value. A pointer receiver can modify the original object and can avoid copying a large struct. The method sets of <code>T</code> and <code>*T</code> can differ, which matters when assigning values to interfaces.</p>`,
      CODE(`package main

import "fmt"

type Counter struct {
	value int
}

func (c *Counter) Add(delta int) {
	c.value += delta
}

func (c Counter) Value() int {
	return c.value
}

func main() {
	var counter Counter
	counter.Add(3)
	fmt.Println(counter.Value())
}`, 'go'),
    ],
  },
  {
    id: 'go-doc-interfaces', title: "Interfaces and implicit implementation",
    body: [
      `<p>A type satisfies an interface when its method set provides the required methods. Small interfaces are useful at consumer boundaries. An interface value is nil only when it has neither a dynamic type nor a dynamic value. Assigning a typed nil pointer to an interface gives the interface a dynamic type.</p>`,
      CODE(`package main

import "fmt"

type greeter interface {
	Greet(string) string
}

type friendly struct{}

func (friendly) Greet(name string) string {
	return "Hello, " + name
}

func welcome(g greeter, name string) {
	fmt.Println(g.Greet(name))
}

func main() {
	welcome(friendly{}, "Ada")
}`, 'go'),
    ],
  },
  {
    id: 'go-doc-generics', title: "Type parameters and constraints",
    body: [
      `<p>Use a type parameter when the same implementation works across several concrete types. A constraint defines the allowed types and operations. The <code>comparable</code> constraint enables equality comparisons and use as map keys.</p>`,
      CODE(`package main

import "fmt"

func contains[T comparable](values []T, target T) bool {
	for _, value := range values {
		if value == target {
			return true
		}
	}
	return false
}

func main() {
	fmt.Println(contains([]string{"red", "blue"}, "blue"))
	fmt.Println(contains([]int{2, 4, 6}, 3))
}`, 'go'),
    ],
  },
]);
