// Python interview questions with model answers.
(() => {
const B = 'Beginner', I = 'Intermediate', A = 'Advanced';

addQA('python', 'Basics', [
  QA(B, 'What are the key features of Python?',
    `<p>Interpreted, dynamically typed (with optional type hints), strongly typed (no implicit conversion between unrelated types), garbage-collected, multi-paradigm (procedural, OOP, functional), indentation-based syntax, a large standard library and a huge package ecosystem (PyPI). CPython is the reference implementation; others include PyPy and MicroPython.</p>`),
  QA(B, 'What is the difference between a list and a tuple?',
    `<p>Lists are mutable (you can add, remove and change items) and written with <code>[]</code>. Tuples are immutable and written with <code>()</code>. Tuples are hashable when all their items are hashable, so they can be dict keys and set members; they're slightly faster and lighter, and signal "a fixed record". Use lists for collections that change.</p>`),
  QA(B, 'What are mutable and immutable types?',
    `<p>Immutable objects can't change after creation: <code>int</code>, <code>float</code>, <code>bool</code>, <code>str</code>, <code>tuple</code>, <code>frozenset</code>, <code>bytes</code>. "Changing" them creates a new object. Mutable objects can change in place: <code>list</code>, <code>dict</code>, <code>set</code>, <code>bytearray</code> and most user-defined objects. Only hashable (normally immutable) objects can be dict keys.</p>`),
  QA(B, 'What is the difference between == and is?',
    `<p><code>==</code> compares <b>values</b> (calls <code>__eq__</code>); <code>is</code> compares <b>identity</b> (the same object in memory). Use <code>is</code> only for singletons: <code>x is None</code>, <code>is True</code>/<code>is False</code>. Small integers and some strings are cached, so <code>is</code> may seem to work for them, but don't rely on it.</p>`),
  QA(B, 'What are *args and **kwargs?',
    `<p><code>*args</code> collects extra positional arguments into a tuple; <code>**kwargs</code> collects extra keyword arguments into a dict. In a call, <code>*</code> and <code>**</code> do the opposite: they unpack a sequence or mapping into arguments. They're used for flexible APIs and for wrappers/decorators that pass arguments through.</p>`),
  QA(B, 'What happens with a mutable default argument?',
    `<p>Default values are evaluated <b>once</b>, when the function is defined, so a default list or dict is shared by every call and keeps changes between calls. Use <code>None</code> and create the object inside the function.</p>`,
    `def add(item, items=None):
    if items is None:
        items = []
    items.append(item)
    return items`),
  QA(B, 'What is the difference between / and //?',
    `<p><code>/</code> is true division and always returns a <code>float</code> (<code>7 / 2 == 3.5</code>). <code>//</code> is floor division: it rounds towards negative infinity (<code>7 // 2 == 3</code>, <code>-7 // 2 == -4</code>). <code>%</code> follows the same rule, so <code>a == (a // b) * b + a % b</code>.</p>`),
  QA(B, 'What are list comprehensions?',
    `<p>A concise way to build a list from an iterable: <code>[x * 2 for x in nums if x &gt; 0]</code>. There are also set and dict comprehensions, and generator expressions with <code>()</code>, which produce values lazily. They're usually faster and clearer than an equivalent loop with <code>append</code>, as long as they stay simple.</p>`),
  QA(B, 'How do you reverse a string or a list?',
    `<p>Slicing with a negative step: <code>s[::-1]</code> (works for strings, lists and tuples, and returns a new object). For lists, <code>lst.reverse()</code> reverses in place, and <code>reversed(lst)</code> returns an iterator.</p>`),
  QA(B, 'What does pass do? What about break and continue?',
    `<p><code>pass</code> is a placeholder that does nothing (needed where a statement is required syntactically). <code>break</code> exits the nearest loop; <code>continue</code> jumps to the next iteration. Loops can have an <code>else</code> block that runs only if the loop didn't <code>break</code>.</p>`),
  QA(B, 'What is the difference between append and extend?',
    `<p><code>append(x)</code> adds <code>x</code> as a single element (even if it's a list, giving a nested list). <code>extend(iterable)</code> adds each element of the iterable. <code>lst += other</code> behaves like <code>extend</code>.</p>`),
  QA(B, 'What is None?',
    `<p>The single object of type <code>NoneType</code>, representing "no value". Functions without a <code>return</code> return <code>None</code>. It's falsy. Compare with <code>is None</code>, not <code>== None</code>.</p>`),
]);

addQA('python', 'Data structures', [
  QA(B, 'How is a dictionary implemented, and what is the complexity of lookups?',
    `<p>A hash table: the key's <code>hash()</code> picks a slot, and collisions are resolved by open addressing. Lookups, inserts and deletes are O(1) on average (O(n) in the worst case with many collisions). Since Python 3.7, dicts keep insertion order. Keys must be hashable and must not change their hash while in the dict.</p>`),
  QA(B, 'When would you use a set instead of a list?',
    `<p>When you need uniqueness or fast membership tests: <code>x in some_set</code> is O(1) on average versus O(n) for a list. Sets also give union, intersection and difference. They're unordered and can only contain hashable items.</p>`),
  QA(I, 'What are Counter, defaultdict, deque and namedtuple?',
    `<p>From <code>collections</code>: <code>Counter</code> counts items (<code>most_common()</code>); <code>defaultdict(list)</code> creates missing values automatically (great for grouping); <code>deque</code> gives O(1) appends and pops at both ends (queues, BFS, sliding windows); <code>namedtuple</code> creates lightweight immutable records with named fields.</p>`),
  QA(I, 'What is the difference between a shallow copy and a deep copy?',
    `<p>A shallow copy (<code>list.copy()</code>, <code>lst[:]</code>, <code>dict.copy()</code>, <code>copy.copy()</code>) creates a new outer container, but the elements are the same objects, so nested lists are shared. <code>copy.deepcopy()</code> copies everything recursively (and handles cycles).</p>`),
  QA(I, 'Why can\'t a list be a dictionary key?',
    `<p>Dict keys must be hashable, and their hash must stay the same. A list is mutable, so its contents and hash could change after insertion, making the entry impossible to find. Lists therefore don't define <code>__hash__</code>. Use a tuple (or <code>frozenset</code>) instead.</p>`),
  QA(I, 'How do you sort a list of dictionaries by several keys?',
    `<p>Use <code>sorted()</code> with a <code>key</code> function that returns a tuple. Python's sort (Timsort) is <b>stable</b>, so you can also sort several times, least important key first.</p>`,
    `people.sort(key=lambda p: (-p["age"], p["name"]))   # age descending, then name
from operator import itemgetter
rows.sort(key=itemgetter("city", "name"))`),
  QA(I, 'What are the time complexities of common list operations?',
    `<p>Index access and assignment O(1); <code>append</code> and <code>pop()</code> amortised O(1); <code>insert(0, x)</code>, <code>pop(0)</code>, <code>remove</code>, <code>x in list</code> and <code>index</code> O(n); slicing O(k); <code>sort</code> O(n log n). For a queue, use <code>collections.deque</code>, not <code>list.pop(0)</code>.</p>`),
  QA(A, 'Implement an LRU cache.',
    `<p>Use <code>OrderedDict</code> (or a dict, which keeps order) and move accessed keys to the end. In real code, <code>functools.lru_cache</code> does this for function results.</p>`,
    `from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.data = OrderedDict()

    def get(self, key):
        if key not in self.data:
            return -1
        self.data.move_to_end(key)
        return self.data[key]

    def put(self, key, value):
        self.data[key] = value
        self.data.move_to_end(key)
        if len(self.data) > self.capacity:
            self.data.popitem(last=False)`),
]);

addQA('python', 'Functions & scope', [
  QA(B, 'What is a lambda function?',
    `<p>An anonymous function with a single expression: <code>lambda x, y: x + y</code>. It's useful as a short <code>key</code> or callback (<code>sorted(items, key=lambda i: i.price)</code>). For anything longer, or anything you name, use <code>def</code>.</p>`),
  QA(I, 'Explain the LEGB rule.',
    `<p>Name lookup order: <b>L</b>ocal (inside the current function), <b>E</b>nclosing (outer functions), <b>G</b>lobal (module), <b>B</b>uilt-in. Assigning to a name inside a function makes it local for the whole function; use <code>global</code> or <code>nonlocal</code> to assign to an outer variable.</p>`),
  QA(I, 'What is a closure?',
    `<p>An inner function that remembers variables from the enclosing function's scope, even after the outer function has returned. Used for factories, callbacks and decorators. Watch out for late binding: closures look up variables when called, not when created.</p>`,
    `def multiplier(n):
    def times(x):
        return x * n
    return times

double = multiplier(2)
double(21)   # 42`),
  QA(I, 'Is Python pass-by-value or pass-by-reference?',
    `<p>Neither exactly: it's "pass by object reference" (call by sharing). The function receives a reference to the same object. Mutating a mutable argument (<code>lst.append</code>) is visible to the caller; rebinding the parameter name (<code>lst = []</code>) isn't. Immutable objects therefore behave like pass-by-value.</p>`),
  QA(I, 'What are positional-only and keyword-only parameters?',
    `<p>Parameters before <code>/</code> are positional-only; parameters after <code>*</code> (or <code>*args</code>) are keyword-only. <code>def f(a, /, b, *, c)</code>: <code>a</code> must be positional, <code>c</code> must be named. This gives clearer, more stable APIs.</p>`),
  QA(I, 'What are map, filter and reduce? When would you use comprehensions instead?',
    `<p><code>map(f, it)</code> applies <code>f</code> to each item; <code>filter(pred, it)</code> keeps matching items (both return lazy iterators); <code>functools.reduce(f, it, init)</code> folds items into one value. Comprehensions and generator expressions are usually more readable; <code>sum</code>, <code>any</code>, <code>all</code>, <code>min</code> and <code>max</code> replace most <code>reduce</code> calls.</p>`),
]);

addQA('python', 'OOP', [
  QA(B, 'What is self?',
    `<p>The first parameter of instance methods: the instance the method is called on. <code>obj.method(x)</code> is effectively <code>Class.method(obj, x)</code>. It's a naming convention, not a keyword, but always call it <code>self</code>.</p>`),
  QA(B, 'What is __init__? Is it a constructor?',
    `<p><code>__init__</code> <b>initialises</b> a new instance (sets attributes). The object is actually created by <code>__new__</code>, which is rarely overridden (singletons, immutable subclasses). <code>__init__</code> must return <code>None</code>.</p>`),
  QA(I, 'What is the difference between instance, class and static methods?',
    `<p>Instance methods receive <code>self</code> and work with one object. <code>@classmethod</code> methods receive <code>cls</code>: used for alternative constructors (<code>from_json</code>) and class-level state, and they work correctly with subclasses. <code>@staticmethod</code> methods receive neither: just functions grouped in the class's namespace.</p>`),
  QA(I, 'What is the difference between __str__ and __repr__?',
    `<p><code>__str__</code> is the readable form for users (<code>print</code>, <code>str()</code>). <code>__repr__</code> is the unambiguous form for developers (the REPL, debugging, containers) and ideally looks like code that recreates the object. If only <code>__repr__</code> is defined, <code>str()</code> uses it.</p>`),
  QA(I, 'How does inheritance work in Python, and what is the MRO?',
    `<p>Classes can inherit from one or more base classes. The <b>Method Resolution Order</b> (C3 linearisation, see <code>Class.__mro__</code>) decides where attribute lookups go, and is what <code>super()</code> follows, so in multiple inheritance <code>super()</code> calls the next class in the MRO, not necessarily the parent. This makes cooperative multiple inheritance and mixins work.</p>`),
  QA(I, 'How do you make attributes private in Python?',
    `<p>There's no true privacy. By convention a single underscore (<code>_name</code>) means internal. A double underscore (<code>__name</code>) triggers <b>name mangling</b> to <code>_ClassName__name</code>, which avoids accidental clashes in subclasses. Use <code>@property</code> to expose read-only or validated attributes.</p>`),
  QA(I, 'What are dataclasses, and when would you use them?',
    `<p><code>@dataclass</code> generates <code>__init__</code>, <code>__repr__</code> and <code>__eq__</code> (and optionally ordering, hashing and <code>__slots__</code>) from annotated fields. They're ideal for classes that mainly hold data. Use <code>field(default_factory=list)</code> for mutable defaults and <code>frozen=True</code> for immutability. For validation of external data, use Pydantic models.</p>`),
  QA(A, 'What are __slots__ for?',
    `<p>Declaring <code>__slots__ = ("x", "y")</code> stores attributes in fixed slots instead of a per-instance <code>__dict__</code>: less memory and slightly faster access, but you can't add other attributes. Useful when creating millions of small objects. <code>@dataclass(slots=True)</code> does it for you.</p>`),
  QA(A, 'What are metaclasses?',
    `<p>The "class of a class": <code>type</code> by default. A metaclass controls how classes are created (it can register, validate or modify them). Django models and ORMs use them. Most needs are better met by class decorators or <code>__init_subclass__</code>, which are simpler.</p>`),
  QA(A, 'What is duck typing, and how do Protocols relate to it?',
    `<p>"If it walks like a duck and quacks like a duck…": code relies on an object's methods, not its class. Any object with <code>read()</code> works where a file is expected. <code>typing.Protocol</code> lets static type checkers verify such structural types, without inheritance.</p>`),
]);

addQA('python', 'Iterators, generators & decorators', [
  QA(I, 'What is the difference between an iterable and an iterator?',
    `<p>An iterable can produce an iterator (<code>__iter__</code>): lists, strings, dicts, files. An iterator yields items one by one with <code>__next__</code> and is exhausted afterwards; it's also an iterable that returns itself. <code>for</code> loops call <code>iter()</code> and then <code>next()</code> until <code>StopIteration</code>.</p>`),
  QA(I, 'What is a generator, and why use one?',
    `<p>A function with <code>yield</code> that returns a generator object, producing values lazily and pausing between them. It uses constant memory, so it's suited to large files, streams and infinite sequences, and pipelines of transformations. Generator expressions <code>(x for x in it)</code> are the inline form. A generator can be iterated only once.</p>`),
  QA(I, 'What is the difference between yield and return? What does yield from do?',
    `<p><code>return</code> ends the function with a value. <code>yield</code> produces a value and pauses, resuming on the next <code>next()</code>. <code>yield from iterable</code> delegates to another iterable or generator, yielding all of its values (and passing <code>send</code>/<code>throw</code> through).</p>`),
  QA(I, 'What is a decorator? Write one that times a function.',
    `<p>A callable that takes a function and returns a replacement, usually a wrapper that adds behaviour. <code>@functools.wraps</code> keeps the original name and docstring.</p>`,
    `import functools, time

def timed(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        try:
            return func(*args, **kwargs)
        finally:
            print(f"{func.__name__}: {time.perf_counter() - start:.3f}s")
    return wrapper`),
  QA(A, 'How do you write a decorator that takes arguments?',
    `<p>Add one more level: a function that takes the arguments and returns the actual decorator.</p>`,
    `def repeat(times):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            return [func(*args, **kwargs) for _ in range(times)]
        return wrapper
    return decorator

@repeat(3)
def roll(): ...`),
  QA(I, 'What is a context manager?',
    `<p>An object used with <code>with</code> that sets something up and guarantees clean-up: <code>__enter__</code> runs at the start and <code>__exit__</code> at the end, even if an exception occurs. Examples: files, locks, database transactions, temporary settings. Write one with a class or with <code>@contextlib.contextmanager</code> and a single <code>yield</code>.</p>`),
]);

addQA('python', 'Memory, performance & concurrency', [
  QA(I, 'How does Python manage memory?',
    `<p>CPython uses <b>reference counting</b>: an object is freed as soon as its count drops to zero. A cyclic <b>garbage collector</b> (<code>gc</code> module) finds and frees reference cycles. Small objects come from a private allocator (pymalloc). You can't free memory manually; you remove references.</p>`),
  QA(I, 'What is the GIL?',
    `<p>The Global Interpreter Lock lets only one thread execute Python bytecode at a time in CPython. Threads still help for <b>I/O-bound</b> work (the GIL is released while waiting), but don't speed up <b>CPU-bound</b> Python code. For that, use <code>multiprocessing</code>/<code>ProcessPoolExecutor</code>, C extensions (NumPy), or the free-threaded build (3.13+, officially supported from 3.14).</p>`),
  QA(I, 'Threads, processes or asyncio: when do you use each?',
    `<p><b>asyncio</b>: many concurrent I/O operations (thousands of HTTP calls or sockets) in one thread, needs async libraries. <b>Threads</b>: I/O-bound work with blocking libraries, a moderate number of tasks. <b>Processes</b>: CPU-bound work across cores, at the cost of more memory and serialising data between processes.</p>`),
  QA(I, 'How does async/await work in Python?',
    `<p><code>async def</code> creates coroutines. An <b>event loop</b> runs them; <code>await</code> suspends the current coroutine until the awaited operation completes, and the loop runs other tasks meanwhile. Run concurrently with <code>asyncio.gather</code> or <code>TaskGroup</code>, start with <code>asyncio.run(main())</code>. A blocking call (<code>time.sleep</code>, <code>requests.get</code>) inside a coroutine freezes the whole loop.</p>`),
  QA(A, 'How would you find and fix a slow Python program?',
    `<p>Profile first: <code>cProfile</code>/<code>py-spy</code> for CPU, <code>tracemalloc</code> for memory, <code>timeit</code> for small snippets. Then fix the algorithm and data structures (sets and dicts instead of list searches), avoid repeated work (caching), use built-ins and vectorised libraries (NumPy, pandas), batch I/O, use concurrency for I/O, multiprocessing for CPU-bound work, and consider PyPy or Cython for hot loops.</p>`),
  QA(A, 'Why is "".join(parts) faster than += in a loop?',
    `<p>Strings are immutable, so <code>s += x</code> may create a new string each time, copying everything, which is O(n²) in total (CPython sometimes optimises it in place, but that isn't guaranteed). <code>"".join(parts)</code> computes the final size once and copies each part once: O(n).</p>`),
]);

addQA('python', 'Errors, testing & tooling', [
  QA(B, 'How does exception handling work in Python?',
    `<p><code>try</code> runs code; <code>except SomeError as e</code> handles specific exceptions; <code>else</code> runs if no exception happened; <code>finally</code> always runs. <code>raise</code> throws, and <code>raise New(...) from e</code> chains exceptions. Catch the most specific exceptions possible and never silently swallow errors.</p>`),
  QA(I, 'What is the difference between EAFP and LBYL?',
    `<p><b>LBYL</b> ("look before you leap") checks first: <code>if key in d: value = d[key]</code>. <b>EAFP</b> ("easier to ask forgiveness than permission") tries and handles the error: <code>try: value = d[key] except KeyError: …</code>. EAFP is idiomatic Python, and avoids race conditions (for example, a file deleted between check and use).</p>`),
  QA(B, 'What is a virtual environment, and why use one?',
    `<p>An isolated Python environment with its own packages (<code>python -m venv .venv</code>), so each project can pin its own versions without conflicts or touching the system Python. Record dependencies in <code>requirements.txt</code> or <code>pyproject.toml</code> with a lock file (pip-tools, Poetry, uv).</p>`),
  QA(I, 'How do you test Python code?',
    `<p>With <b>pytest</b>: plain <code>assert</code> statements, fixtures for setup, <code>parametrize</code> for many cases, <code>pytest.raises</code> for exceptions, and <code>unittest.mock</code>/<code>monkeypatch</code> to replace dependencies. Measure coverage with coverage.py, and run tests in CI. <code>unittest</code> is the built-in alternative with test classes.</p>`),
  QA(I, 'What are type hints, and are they enforced?',
    `<p>Optional annotations (<code>def f(x: int) -&gt; str</code>) that document types and let static checkers (mypy, pyright) and editors catch bugs. Python doesn't enforce them at runtime; frameworks such as Pydantic and FastAPI read them to validate data.</p>`),
  QA(I, 'What does if __name__ == "__main__" do?',
    `<p>Every module has <code>__name__</code>; it's <code>"__main__"</code> only when the file is run directly. Code under this check runs as a script but not when the module is imported. It's also required for <code>multiprocessing</code> on Windows and macOS.</p>`),
]);

addQA('python', 'Output & tricky questions', [
  QA(I, 'What does this print?\nprint([[0] * 2] * 2)\na = [[0] * 2] * 2\na[0][0] = 1\nprint(a)',
    `<p><code>[[0, 0], [0, 0]]</code> then <code>[[1, 0], [1, 0]]</code>. Multiplying the outer list repeats a reference to the <b>same</b> inner list, so changing one row changes both. Use <code>[[0] * 2 for _ in range(2)]</code>.</p>`),
  QA(I, 'What does this print?\nfuncs = [lambda: i for i in range(3)]\nprint([f() for f in funcs])',
    `<p><code>[2, 2, 2]</code>. Closures look up <code>i</code> when they're <b>called</b>, after the loop has finished. Capture the current value with a default argument: <code>lambda i=i: i</code>.</p>`),
  QA(I, 'What does this print?\nprint(0.1 + 0.2 == 0.3, round(2.5), round(3.5))',
    `<p><code>False 2 4</code>. Binary floating point can't represent 0.1 exactly (use <code>math.isclose</code>). <code>round</code> uses banker's rounding: halves go to the nearest even number.</p>`),
  QA(I, 'What does this print?\nx = 10\ndef f():\n    print(x)\n    x = 5\nf()',
    `<p>It raises <code>UnboundLocalError</code>. Because <code>x</code> is assigned somewhere in <code>f</code>, it's local for the <b>whole</b> function, so the <code>print</code> reads a local variable that has no value yet. Use <code>global x</code> or a different name.</p>`),
  QA(A, 'What does this print?\na = 256; b = 256; print(a is b)\nc = 1000; d = int("1000"); print(c is d)',
    `<p><code>True</code> then <code>False</code>. CPython caches small integers (−5 to 256), so they're the same object; larger integers created at runtime are separate objects. That's why you must use <code>==</code> for values.</p>`),
  QA(I, 'What does this print?\nprint(bool("False"), bool([]), bool([[]]), bool(0.0))',
    `<p><code>True False True False</code>. Any non-empty string is truthy (even "False"); an empty list is falsy; a list containing an empty list is non-empty, so truthy; <code>0.0</code> is falsy.</p>`),
]);

addQA('python', 'Coding questions', [
  QA(B, 'Check whether a string is a palindrome, ignoring case and non-letters.',
    `<p>Normalise, then compare with the reverse (or use two pointers for O(1) extra space).</p>`,
    `def is_palindrome(s: str) -> bool:
    cleaned = [c.lower() for c in s if c.isalnum()]
    return cleaned == cleaned[::-1]

is_palindrome("A man, a plan, a canal: Panama")   # True`),
  QA(B, 'Find the most common word in a text.',
    `<p><code>Counter</code> does the counting; a regex extracts words.</p>`,
    `import re
from collections import Counter

def most_common_word(text: str) -> str:
    words = re.findall(r"[a-z']+", text.lower())
    return Counter(words).most_common(1)[0][0]`),
  QA(I, 'Two Sum: return the indexes of two numbers that add up to a target.',
    `<p>One pass with a dict of value → index: O(n) time.</p>`,
    `def two_sum(nums, target):
    seen = {}
    for i, n in enumerate(nums):
        if target - n in seen:
            return [seen[target - n], i]
        seen[n] = i
    return []`),
  QA(I, 'Flatten an arbitrarily nested list.',
    `<p>A recursive generator keeps memory low and handles any depth (for very deep nesting, use an explicit stack).</p>`,
    `def flatten(items):
    for item in items:
        if isinstance(item, (list, tuple)):
            yield from flatten(item)
        else:
            yield item

list(flatten([1, [2, [3, [4]]], 5]))   # [1, 2, 3, 4, 5]`),
  QA(I, 'Group anagrams together.',
    `<p>Use the sorted letters as a dictionary key.</p>`,
    `from collections import defaultdict

def group_anagrams(words):
    groups = defaultdict(list)
    for w in words:
        groups["".join(sorted(w))].append(w)
    return list(groups.values())`),
  QA(A, 'Write a function that reads a huge log file and counts errors per hour without loading it all into memory.',
    `<p>Iterate over the file line by line (files are lazy iterators) and count with a <code>Counter</code>.</p>`,
    `from collections import Counter

def errors_per_hour(path):
    counts = Counter()
    with open(path, encoding="utf-8") as f:
        for line in f:                       # one line in memory at a time
            if " ERROR " in line:
                counts[line[:13]] += 1       # e.g. "2026-12-15 14"
    return counts.most_common()`),
]);
})();
