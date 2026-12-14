// Python: full course. Quizzes for the original lessons + new lessons.
addQuiz('py-basics', [
  Q('What does this print?', ["<class 'float'>", "<class 'int'>", "<class 'str'>", 'Error'], 0, 'Dividing with / always returns a float in Python 3.', 'print(type(7 / 7))'),
  Q('What does 7 // 2 evaluate to?', ['3.5', '3', '4', '3.0'], 1, '// is floor division.'),
  Q('Which value is falsy in Python?', ['"0"', '[0]', '0', '" "'], 2, 'Zero, empty containers, "", None and False are falsy.'),
  Q('What does this print?', ['333', '9', 'Error', '3 3 3'], 0, 'Multiplying a string repeats it.', 'print("3" * 3)'),
]);
addQuiz('py-control', [
  Q('What does this print?', ['0 2 4', '0 1 2 3 4', '2 4', '0 2 4 6'], 0, 'range(start, stop, step) stops before 6.', 'for i in range(0, 6, 2):\n    print(i, end=" ")'),
  Q('When does a for loop’s else block run?', ['Always', 'When the loop finishes without break', 'Only after break', 'Never'], 1, 'A rarely known but useful feature for search loops.'),
  Q('Which statement does nothing (a placeholder)?', ['skip', 'pass', 'continue', 'None'], 1, 'pass is a no-op.'),
  Q('What does this print?', ['b', 'a', 'c', 'None'], 0, 'elif branches are checked in order; the first true one runs.', 'x = 15\nif x > 20: print("a")\nelif x > 10: print("b")\nelse: print("c")'),
]);
addQuiz('py-functions', [
  Q('What does this print?', ['[1] [1, 1]', '[1] [1]', '[] []', 'Error'], 0, 'Mutable default arguments are created once and shared between calls. Use None instead.', 'def add(x, items=[]):\n    items.append(x)\n    return items\nprint(add(1))\nprint(add(1))'),
  Q('What does *args collect?', ['Keyword arguments into a dict', 'Extra positional arguments into a tuple', 'Nothing', 'Only strings'], 1, '**kwargs collects keyword arguments into a dict.'),
  Q('What does a function return if it has no return statement?', ['0', 'None', 'False', 'Nothing — it errors'], 1, 'Python returns None implicitly.'),
  Q('What does this print?', ['10', '5', 'None', 'Error'], 0, 'Lambdas are small anonymous functions.', 'double = lambda x: x * 2\nprint(double(5))'),
]);
addQuiz('py-lists', [
  Q('What does this print?', ['[0, 4, 16]', '[0, 1, 4, 9, 16]', '[4, 16]', '[1, 9]'], 0, 'The comprehension keeps even numbers and squares them.', 'print([x * x for x in range(5) if x % 2 == 0])'),
  Q('What does this print?', ['[3, 2]', '[2, 3]', '[1, 2, 3]', '[3]'], 0, 'nums[::-1] reverses; [:2] takes the first two.', 'nums = [1, 2, 3]\nprint(nums[::-1][:2])'),
  Q('Difference between list.sort() and sorted(list)?', ['None', 'sort() changes the list in place and returns None; sorted() returns a new list', 'sorted() is in place', 'sort() works only on numbers'], 1, 'A classic bug is x = x.sort().'),
  Q('What does b = a do when a is a list?', ['Copies the list', 'Makes b refer to the same list', 'Creates an empty list', 'Freezes a'], 1, 'Use a.copy() or a[:] for a shallow copy.'),
]);
addQuiz('py-dicts', [
  Q('How do you read a key that may be missing without an error?', ['d[key]', 'd.get(key, default)', 'd.read(key)', 'd.key'], 1, 'd[key] raises KeyError when missing.'),
  Q('What does this print?', ['{1, 2, 3}', '{1, 2, 2, 3}', '[1, 2, 3]', '3'], 0, 'Sets remove duplicates.', 'print({1, 2, 2, 3})'),
  Q('What does this print?', ["{'a': 1, 'b': 2}", "{'a': 2}", "[('a', 1)]", 'Error'], 0, 'A dict comprehension builds key: value pairs.', 'print({k: v for k, v in [("a", 1), ("b", 2)]})'),
  Q('Can a list be a dictionary key?', ['Yes', 'No — keys must be hashable (immutable), like str, int or tuple', 'Only empty lists', 'Only in Python 2'], 1, 'Use a tuple instead.'),
]);
addQuiz('py-strings', [
  Q('What does this print?', ['Hi Ada, 3.14', 'Hi {name}, {pi:.2f}', 'Hi Ada, 3.14159', 'Error'], 0, 'f-strings support format specs like .2f.', 'name, pi = "Ada", 3.14159\nprint(f"Hi {name}, {pi:.2f}")'),
  Q('What does this print?', ['a-b-c', '[a, b, c]', 'abc', 'a b c'], 0, 'join puts the separator between items.', 'print("-".join(["a", "b", "c"]))'),
  Q('What does " hi ".strip() return?', ['"hi"', '" hi"', '"hi "', '" hi "'], 0, 'strip removes leading and trailing whitespace.'),
  Q('What does this print?', ['olleh', 'hello', 'h', 'Error'], 0, 'A negative step slices backwards.', 'print("hello"[::-1])'),
]);
addQuiz('py-classes', [
  Q('What is self?', ['A keyword for the class', 'The instance the method is called on', 'A global variable', 'The parent class'], 1, 'Python passes it automatically as the first argument.'),
  Q('Which method returns the readable string used by print()?', ['__init__', '__str__', '__len__', '__call__'], 1, '__repr__ is the developer-facing representation.'),
  Q('What does this print?', ['Woof', 'Generic sound', 'None', 'Error'], 0, 'Dog overrides speak.', 'class Animal:\n    def speak(self): return "Generic sound"\nclass Dog(Animal):\n    def speak(self): return "Woof"\nprint(Dog().speak())'),
  Q('How do you call the parent class constructor?', ['parent.__init__()', 'super().__init__(...)', 'base()', 'self.parent()'], 1, 'super() follows the method resolution order.'),
]);
addQuiz('py-errors', [
  Q('What does this print?', ['caught done', 'done', 'caught', 'Error'], 0, 'except handles the error; finally always runs.', 'try:\n    int("x")\nexcept ValueError:\n    print("caught", end=" ")\nfinally:\n    print("done")'),
  Q('Which exception does {}["missing"] raise?', ['IndexError', 'KeyError', 'ValueError', 'NameError'], 1, 'Missing dict keys raise KeyError.'),
  Q('How do you raise your own error?', ['throw ValueError("x")', 'raise ValueError("x")', 'error ValueError("x")', 'except ValueError'], 1, 'Python uses raise.'),
  Q('Why avoid a bare `except:`?', ['It is slower', 'It also catches things like KeyboardInterrupt and hides real bugs', 'It is a syntax error', 'It only catches strings'], 1, 'Catch the specific exceptions you expect.'),
]);

addLessons('python', [
  {
    id: 'py-tuples', title: 'Tuples & unpacking',
    body: `<p>A <b>tuple</b> is an immutable sequence: <code>point = (3, 4)</code>. Use tuples for fixed groups of values and as dict keys.</p>
<p><b>Unpacking</b> assigns several variables at once: <code>x, y = point</code>. Swap without a temp variable: <code>a, b = b, a</code>. Star-unpacking collects the rest: <code>first, *rest = [1, 2, 3]</code>.</p>
<p>Functions can return several values as a tuple: <code>return low, high</code>. <code>enumerate()</code> and <code>zip()</code> produce tuples you unpack in loops.</p>`,
    code: `point = (3, 4)
x, y = point
print(x, y)

a, b = 1, 2
a, b = b, a
print(a, b)

first, *rest = [10, 20, 30]
print(first, rest)

for i, (name, score) in enumerate(zip(["Ada", "Alan"], [95, 88])):
    print(i, name, score)`,
    exercise: EX('Write <code>min_max(nums)</code> that returns a tuple <code>(smallest, largest)</code> in a single pass (no <code>min()</code>/<code>max()</code>). Unpack the result into <code>lo, hi</code> and print them.',
      `def min_max(nums):
    # your code here
    pass

lo, hi = min_max([4, -2, 9, 7])
print(lo, hi)
`,
      `def min_max(nums):
    lo = hi = nums[0]
    for n in nums[1:]:
        if n < lo:
            lo = n
        if n > hi:
            hi = n
    return lo, hi

lo, hi = min_max([4, -2, 9, 7])
print(lo, hi)`, '-2 9'),
    quiz: [
      Q('What does this print?', ['1 [2, 3, 4]', '1 2', '[1] [2, 3, 4]', 'Error'], 0, '*rest collects remaining items into a list.', 'first, *rest = (1, 2, 3, 4)\nprint(first, rest)'),
      Q('What happens with t = (1, 2); t[0] = 5?', ['t becomes (5, 2)', 'TypeError — tuples are immutable', 't becomes [5, 2]', 'Nothing'], 1, 'Create a new tuple instead.'),
      Q('How do you write a one-element tuple?', ['(5)', '(5,)', '[5]', 'tuple 5'], 1, 'Without the comma, (5) is just the number 5.'),
      Q('What does this print?', ["[('a', 1), ('b', 2)]", "['a', 'b', 1, 2]", "{'a': 1, 'b': 2}", 'Error'], 0, 'zip pairs items up by position.', 'print(list(zip("ab", [1, 2])))'),
    ],
  },
  {
    id: 'py-sorting', title: 'Sorting with key functions & lambda',
    body: `<p><code>sorted(items, key=..., reverse=...)</code> sorts by whatever the key function returns. Python’s sort is <b>stable</b>: items with equal keys keep their original order.</p>
<ul><li>Sort by length: <code>sorted(words, key=len)</code></li>
<li>Sort records: <code>sorted(people, key=lambda p: p["age"])</code></li>
<li>Multiple criteria: return a tuple — <code>key=lambda p: (-p["score"], p["name"])</code> sorts by score descending, then name ascending.</li></ul>
<p><code>min()</code> and <code>max()</code> accept the same <code>key</code> argument.</p>`,
    code: `people = [{"name": "Ada", "age": 36}, {"name": "Linus", "age": 28}, {"name": "Grace", "age": 45}]
print([p["name"] for p in sorted(people, key=lambda p: p["age"])])
print(max(people, key=lambda p: p["age"])["name"])
print(sorted(["kiwi", "fig", "banana"], key=len))`,
    exercise: EX('Sort the <code>scores</code> list of <code>(name, points)</code> tuples by points <b>descending</b>, breaking ties by name <b>ascending</b>, and print the names in order as a list.',
      `scores = [("Cara", 90), ("Ben", 75), ("Ann", 90), ("Dan", 82)]
# your code here
`,
      `scores = [("Cara", 90), ("Ben", 75), ("Ann", 90), ("Dan", 82)]
ranked = sorted(scores, key=lambda s: (-s[1], s[0]))
print([name for name, _ in ranked])`, "['Ann', 'Cara', 'Dan', 'Ben']"),
    quiz: [
      Q('What does this print?', ["['b', 'ccc', 'aa']", "['aa', 'b', 'ccc']", "['b', 'aa', 'ccc']", "['ccc', 'aa', 'b']"], 2, 'Sorted by length: 1, 2, 3.', 'print(sorted(["aa", "b", "ccc"], key=len))'),
      Q('What does "stable sort" mean?', ['It never crashes', 'Equal elements keep their original relative order', 'It is always O(n)', 'It sorts in place'], 1, 'Stability lets you sort by multiple keys in passes.'),
      Q('How do you sort descending?', ['sorted(x, desc=True)', 'sorted(x, reverse=True)', 'sorted(-x)', 'x.sortdesc()'], 1, 'Or negate a numeric key.'),
      Q('What does this print?', ['Linus', 'Ada', '28', 'Error'], 0, 'min with key returns the element with the smallest key.', 'people = [("Ada", 36), ("Linus", 28)]\nprint(min(people, key=lambda p: p[1])[0])'),
    ],
  },
  {
    id: 'py-generators', title: 'Iterators & generators',
    body: `<p>A <b>generator</b> function uses <code>yield</code> to produce values one at a time, pausing between them. It is <b>lazy</b>: values are computed only when requested, so it can model huge or infinite sequences with tiny memory.</p>
<p>Generator expressions look like list comprehensions with parentheses: <code>sum(x * x for x in range(10**6))</code> never builds the full list.</p>
<p>Anything you can loop over is <b>iterable</b>; <code>iter()</code> gives an iterator and <code>next()</code> pulls the next value (raising <code>StopIteration</code> at the end).</p>`,
    code: `def countdown(n):
    while n > 0:
        yield n
        n -= 1

print(list(countdown(3)))

gen = countdown(2)
print(next(gen), next(gen))

total = sum(x * x for x in range(4))  # 0 + 1 + 4 + 9
print(total)`,
    exercise: EX('Write a generator <code>fib()</code> that yields Fibonacci numbers forever (0, 1, 1, 2, 3, …). Print the first 8 values as a list using <code>itertools.islice</code> or a loop with <code>next()</code>.',
      `def fib():
    # your code here
    pass

gen = fib()
print([next(gen) for _ in range(8)])
`,
      `def fib():
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b

gen = fib()
print([next(gen) for _ in range(8)])`, '[0, 1, 1, 2, 3, 5, 8, 13]'),
    quiz: [
      Q('What is the main benefit of a generator?', ['It runs in parallel', 'It produces values lazily, using little memory', 'It sorts data', 'It caches results'], 1, 'Great for large files and streams.'),
      Q('What does this print?', ['[1, 2] []', '[1, 2] [1, 2]', '[] []', 'Error'], 0, 'A generator can only be consumed once.', 'g = (x for x in [1, 2])\nprint(list(g), list(g))'),
      Q('What does next() raise when a generator is exhausted?', ['IndexError', 'StopIteration', 'ValueError', 'Nothing'], 1, 'for loops handle StopIteration for you.'),
      Q('Which is a generator expression?', ['[x for x in y]', '(x for x in y)', '{x for x in y}', '{x: x for x in y}'], 1, 'Parentheses make it lazy.'),
    ],
  },
  {
    id: 'py-decorators', title: 'Decorators',
    body: `<p>Functions are objects: you can pass them around and return them. A <b>decorator</b> is a function that takes a function and returns a new function that wraps it — used for logging, timing, caching, access checks and more.</p>
<p><code>@decorator</code> above a function is shorthand for <code>func = decorator(func)</code>. Use <code>functools.wraps</code> to keep the original name and docstring.</p>
<p>The standard library has useful ones: <code>@functools.lru_cache</code> (memoization), <code>@staticmethod</code>, <code>@classmethod</code>, <code>@property</code>.</p>`,
    code: `import functools

def shout(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs).upper()
    return wrapper

@shout
def greet(name):
    return "hello " + name

print(greet("ada"), greet.__name__)

@functools.lru_cache(maxsize=None)
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)
print(fib(50))`,
    exercise: EX('Write a decorator <code>count_calls</code> that counts how many times the decorated function is called, storing the number in <code>wrapper.calls</code>. Decorate <code>add</code>, call it three times, then print <code>add.calls</code>.',
      `def count_calls(func):
    # your code here
    pass

@count_calls
def add(a, b):
    return a + b

add(1, 2); add(3, 4); add(5, 6)
print(add.calls)
`,
      `def count_calls(func):
    def wrapper(*args, **kwargs):
        wrapper.calls += 1
        return func(*args, **kwargs)
    wrapper.calls = 0
    return wrapper

@count_calls
def add(a, b):
    return a + b

add(1, 2); add(3, 4); add(5, 6)
print(add.calls)`, '3'),
    quiz: [
      Q('What is @deco above def f() equivalent to?', ['f = deco', 'f = deco(f)', 'deco = f(deco)', 'f(deco)'], 1, 'The decorator replaces f with its return value.'),
      Q('Why use functools.wraps?', ['Speed', 'Keep the wrapped function’s name, docstring and metadata', 'Thread safety', 'It is required syntax'], 1, 'Otherwise f.__name__ becomes "wrapper".'),
      Q('What does lru_cache do?', ['Logs calls', 'Memoizes results for repeated arguments', 'Limits recursion', 'Runs code asynchronously'], 1, 'It turns exponential recursive fib into linear time.'),
      Q('What does this print?', ['<b>hi</b>', 'hi', '<b>', 'Error'], 0, 'The wrapper adds tags around the result.', 'def bold(f):\n    return lambda: "<b>" + f() + "</b>"\n@bold\ndef hi(): return "hi"\nprint(hi())'),
    ],
  },
  {
    id: 'py-collections', title: 'collections & itertools',
    body: `<p>The standard library saves a lot of code in interviews:</p>
<ul><li><code>Counter</code> counts items: <code>Counter("banana").most_common(1)</code> → <code>[('a', 3)]</code>.</li>
<li><code>defaultdict(list)</code> creates missing keys automatically — perfect for grouping.</li>
<li><code>deque</code> is a fast double-ended queue: O(1) <code>append</code>/<code>popleft</code> (use it for BFS).</li>
<li><code>heapq</code> gives a min-heap: <code>heappush</code>, <code>heappop</code>, <code>nlargest</code>.</li>
<li><code>itertools</code>: <code>combinations</code>, <code>permutations</code>, <code>product</code>, <code>accumulate</code>, <code>groupby</code>.</li></ul>`,
    code: `from collections import Counter, defaultdict, deque
import heapq, itertools

print(Counter("mississippi").most_common(2))

groups = defaultdict(list)
for word in ["eat", "tea", "tan", "nat"]:
    groups["".join(sorted(word))].append(word)
print(dict(groups))

q = deque([1, 2]); q.append(3); print(q.popleft(), list(q))
print(heapq.nsmallest(2, [5, 1, 4, 2]))
print(list(itertools.combinations("abc", 2)))`,
    exercise: EX('Using <code>Counter</code>, print the <b>two</b> most common words in <code>text</code> as a list of <code>(word, count)</code> tuples.',
      `from collections import Counter

text = "the quick fox and the lazy dog and the cat"
# your code here
`,
      `from collections import Counter

text = "the quick fox and the lazy dog and the cat"
print(Counter(text.split()).most_common(2))`, "[('the', 3), ('and', 2)]"),
    quiz: [
      Q('Which structure gives O(1) removal from the front?', ['list.pop(0)', 'collections.deque.popleft()', 'set.pop()', 'tuple'], 1, 'list.pop(0) is O(n) because items shift.'),
      Q('What does this print?', ['[]', "['x']", 'KeyError', 'None'], 1, 'defaultdict creates an empty list for the missing key, then appends.', 'from collections import defaultdict\nd = defaultdict(list)\nd["k"].append("x")\nprint(d["k"])'),
      Q('What does heapq.heappop return?', ['The largest item', 'The smallest item', 'The last pushed item', 'A random item'], 1, 'heapq is a min-heap; negate values for a max-heap.'),
      Q('How many items does combinations("abcd", 2) produce?', ['4', '6', '12', '16'], 1, '4 choose 2 = 6.'),
    ],
  },
  {
    id: 'py-dataclasses', title: 'Type hints & dataclasses',
    body: `<p><b>Type hints</b> document what a function expects: <code>def total(prices: list[float]) -> float:</code>. Python doesn't enforce them at runtime, but tools like mypy and your editor use them to catch bugs.</p>
<p><code>@dataclass</code> generates <code>__init__</code>, <code>__repr__</code> and <code>__eq__</code> from annotated fields. Add <code>frozen=True</code> for immutable objects, and <code>field(default_factory=list)</code> for mutable defaults.</p>
<p>Other useful hints: <code>Optional[str]</code> / <code>str | None</code>, <code>dict[str, int]</code>, <code>Callable</code>.</p>`,
    code: `from dataclasses import dataclass, field

@dataclass
class Item:
    name: str
    price: float
    tags: list[str] = field(default_factory=list)

a = Item("Book", 12.5)
print(a)
print(a == Item("Book", 12.5))

def total(items: list[Item]) -> float:
    return sum(i.price for i in items)
print(total([a, Item("Pen", 2.5)]))`,
    exercise: EX('Create a frozen dataclass <code>Point</code> with <code>x: int</code> and <code>y: int</code>, and a method <code>dist2(self, other) -> int</code> returning the squared distance. Print <code>Point(1, 2)</code> and <code>Point(1, 2).dist2(Point(4, 6))</code>.',
      `from dataclasses import dataclass

# your dataclass here

print(Point(1, 2))
print(Point(1, 2).dist2(Point(4, 6)))
`,
      `from dataclasses import dataclass

@dataclass(frozen=True)
class Point:
    x: int
    y: int

    def dist2(self, other: "Point") -> int:
        return (self.x - other.x) ** 2 + (self.y - other.y) ** 2

print(Point(1, 2))
print(Point(1, 2).dist2(Point(4, 6)))`, 'Point(x=1, y=2)\n25'),
    quiz: [
      Q('Does Python enforce type hints at runtime?', ['Yes, always', 'No — they are checked by tools like mypy, not the interpreter', 'Only for ints', 'Only in dataclasses'], 1, 'They are annotations for humans and tools.'),
      Q('What does @dataclass generate?', ['Only __init__', '__init__, __repr__ and __eq__ (and more on request)', 'A database table', 'Getters and setters only'], 1, 'Less boilerplate for data containers.'),
      Q('Why use field(default_factory=list)?', ['Faster', 'So each instance gets its own new list instead of sharing one', 'Required for strings', 'To freeze the field'], 1, 'Same pitfall as mutable default arguments.'),
      Q('What does frozen=True do?', ['Caches the class', 'Makes instances immutable (and hashable)', 'Hides fields', 'Speeds up init'], 1, 'Assigning a field raises FrozenInstanceError.'),
    ],
  },
]);
