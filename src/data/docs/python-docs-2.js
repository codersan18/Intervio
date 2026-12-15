// Python documentation, part 2: data structures, iteration, errors and object-oriented programming.
addDocs('python', 'Python Collections', [
  {
    id: 'py-lists', title: 'Python Lists',
    body: [
      `<p>A <b>list</b> is an ordered, changeable collection that allows duplicates and mixed types. Lists are written with square brackets.</p>`,
      TRY(`
fruits = ["apple", "banana", "cherry"]
print(fruits[0], fruits[-1], fruits[1:], len(fruits))
fruits[1] = "blueberry"
fruits.append("date")
fruits.insert(0, "apricot")
fruits.extend(["fig", "grape"])
print(fruits)

fruits.remove("cherry")          # by value
last = fruits.pop()              # by index (default: last)
del fruits[0]
print(fruits, last)

print("fig" in fruits, fruits.index("fig"), [0] * 3, [1, 2] + [3])
matrix = [[1, 2], [3, 4]]
print(matrix[1][0])`),
    ],
  },
  {
    id: 'py-list-methods', title: 'Python List Methods & Sorting',
    body: [
      `<table><tr><th>Method</th><th>Does</th></tr>
<tr><td><code>append(x)</code>, <code>extend(iterable)</code>, <code>insert(i, x)</code></td><td>Add</td></tr>
<tr><td><code>remove(x)</code>, <code>pop(i)</code>, <code>clear()</code></td><td>Remove</td></tr>
<tr><td><code>index(x)</code>, <code>count(x)</code></td><td>Search</td></tr>
<tr><td><code>sort(key=, reverse=)</code>, <code>reverse()</code></td><td>Reorder in place</td></tr>
<tr><td><code>copy()</code></td><td>Shallow copy</td></tr></table>
<p><code>sorted()</code> and <code>reversed()</code> are built-in functions that return new sequences without changing the original.</p>`,
      TRY(`
nums = [5, 2, 9, 1, 5]
print(sorted(nums), sorted(nums, reverse=True), nums)   # sorted() returns a new list
nums.sort()
print(nums, nums.count(5))

words = ["banana", "Apple", "cherry"]
print(sorted(words), sorted(words, key=str.lower), sorted(words, key=len))

people = [{"name": "Ada", "age": 36}, {"name": "Linus", "age": 28}, {"name": "Grace", "age": 36}]
by_age_then_name = sorted(people, key=lambda p: (-p["age"], p["name"]))
print([p["name"] for p in by_age_then_name])

copy = nums.copy()          # or nums[:] or list(nums)
copy.append(100)
print(nums, copy)
print(list(reversed([1, 2, 3])), sum([1, 2, 3]), min(nums), max(nums))`),
    ],
  },
  {
    id: 'py-comprehensions', title: 'Python Comprehensions',
    body: [
      `<p>A <b>comprehension</b> builds a list, set, dict or generator from an iterable in one expression: <code>[expression for item in iterable if condition]</code>.</p>`,
      TRY(`
squares = [x * x for x in range(6)]
evens = [x for x in range(10) if x % 2 == 0]
labels = ["even" if x % 2 == 0 else "odd" for x in range(4)]
pairs = [(x, y) for x in range(2) for y in "ab"]          # nested loops
flat = [n for row in [[1, 2], [3, 4]] for n in row]
print(squares, evens, labels, pairs, flat, sep="\\n")

unique_lengths = {len(w) for w in ["hi", "hey", "yo"]}       # set comprehension
word_len = {w: len(w) for w in ["python", "go"]}             # dict comprehension
inverted = {v: k for k, v in word_len.items()}
total = sum(x * x for x in range(1000))                      # generator expression: no list built
print(unique_lengths, word_len, inverted, total)`),
      `<div class="note">Keep comprehensions simple. If you need several conditions or nested logic, a normal loop is easier to read.</div>`,
    ],
  },
  {
    id: 'py-tuples', title: 'Python Tuples',
    body: [
      `<p>A <b>tuple</b> is an ordered, <b>immutable</b> collection written with parentheses. Use tuples for fixed groups of values (coordinates, records, multiple return values) and as dictionary keys.</p>`,
      TRY(`
point = (3, 4)
single = (5,)                      # one-element tuple needs a comma
print(point[0], len(point), type(single).__name__)

x, y = point                       # unpacking
print(x, y)
try:
    point[0] = 10
except TypeError as e:
    print("Immutable:", e)

distances = {(0, 0): "origin", (3, 4): "five away"}   # tuples as dict keys
print(distances[(3, 4)])

from collections import namedtuple
Point = namedtuple("Point", ["x", "y"])
p = Point(1, 2)
print(p.x, p.y, p, p._replace(x=10))`),
    ],
  },
  {
    id: 'py-sets', title: 'Python Sets',
    body: [
      `<p>A <b>set</b> is an unordered collection of <b>unique</b>, hashable items. Membership tests are O(1) on average.</p>`,
      TRY(`
colors = {"red", "green", "red"}
colors.add("blue")
colors.discard("purple")            # no error if missing (remove() would raise)
print(sorted(colors), "red" in colors, len(colors))

a, b = {1, 2, 3, 4}, {3, 4, 5}
print(a | b, a & b, a - b, a ^ b)   # union, intersection, difference, symmetric difference
print({1, 2} <= a, a.isdisjoint({9}))

print(sorted(set([3, 1, 3, 2, 1])))  # remove duplicates
empty = set()                        # {} is an empty dict, not a set
frozen = frozenset({1, 2})           # immutable: usable as a dict key
print(type(empty).__name__, frozen)`),
    ],
  },
  {
    id: 'py-dicts', title: 'Python Dictionaries',
    body: [
      `<p>A <b>dict</b> stores key–value pairs. Keys must be hashable and unique. Dicts keep <b>insertion order</b> (since Python 3.7) and have O(1) average lookups.</p>`,
      TRY(`
user = {"name": "Ada", "age": 36}
user["email"] = "ada@example.com"       # add or update
print(user["name"], user.get("phone"), user.get("phone", "n/a"))
print(list(user.keys()), list(user.values()))
for key, value in user.items():
    print(f"{key} = {value}")

user.update({"age": 37, "city": "London"})
removed = user.pop("email")
print(user, removed, "age" in user, len(user))

defaults = {"theme": "light", "lang": "en"}
settings = defaults | {"theme": "dark"}  # merge (3.9+)
print(settings)

counts = {}
for word in "to be or not to be".split():
    counts[word] = counts.get(word, 0) + 1
print(counts)
print(user.setdefault("tags", []), sorted(counts, key=counts.get, reverse=True)[:2])`),
    ],
  },
  {
    id: 'py-collections', title: 'Python collections Module',
    body: [
      `<table><tr><th>Type</th><th>Use</th></tr>
<tr><td><code>Counter</code></td><td>Counting hashable items</td></tr>
<tr><td><code>defaultdict</code></td><td>Dict that creates missing values automatically</td></tr>
<tr><td><code>deque</code></td><td>Fast appends and pops at both ends (queues, sliding windows)</td></tr>
<tr><td><code>namedtuple</code></td><td>Tuples with named fields</td></tr>
<tr><td><code>OrderedDict</code></td><td>Dict with <code>move_to_end</code> (e.g. LRU caches)</td></tr>
<tr><td><code>ChainMap</code></td><td>Several dicts viewed as one (layered settings)</td></tr></table>`,
      TRY(`
from collections import Counter, defaultdict, deque, OrderedDict

c = Counter("abracadabra")
print(c.most_common(2), c["a"], c["z"])

groups = defaultdict(list)
for name in ["Ada", "Alan", "Bob", "Barbara"]:
    groups[name[0]].append(name)
print(dict(groups))

q = deque([1, 2, 3], maxlen=4)
q.appendleft(0); q.append(4)        # maxlen drops from the other end
print(q, q.popleft())

lru = OrderedDict(a=1, b=2, c=3)
lru.move_to_end("a")
lru.popitem(last=False)             # remove the least recently used
print(list(lru))`),
    ],
  },
  {
    id: 'py-iterators', title: 'Python Iterators',
    body: [
      `<p>An <b>iterable</b> can be looped over (it has <code>__iter__</code>). An <b>iterator</b> produces the values one at a time with <code>__next__</code>, and raises <code>StopIteration</code> when it's done. <code>for</code> loops call these for you.</p>`,
      TRY(`
it = iter([10, 20])
print(next(it), next(it), next(it, "done"))

class Countdown:
    def __init__(self, start):
        self.current = start
    def __iter__(self):
        return self
    def __next__(self):
        if self.current < 0:
            raise StopIteration
        value = self.current
        self.current -= 1
        return value

print(list(Countdown(3)))
for n in Countdown(2):
    print(n, end=" ")
print()`),
    ],
  },
  {
    id: 'py-generators', title: 'Python Generators',
    body: [
      `<p>A <b>generator</b> function uses <code>yield</code> to produce values lazily, one at a time, keeping its state between calls. Generators use almost no memory for large or infinite sequences.</p>`,
      TRY(`
def countdown(n):
    while n > 0:
        yield n
        n -= 1

print(list(countdown(5)))

def fibonacci():
    a, b = 0, 1
    while True:              # infinite: only produces what you ask for
        yield a
        a, b = b, a + b

from itertools import islice
print(list(islice(fibonacci(), 10)))

def read_records(lines):
    for line in lines:
        if line.strip():
            yield line.strip().split(",")

def chain_all(*iterables):
    for it in iterables:
        yield from it        # delegate to another iterable

print(list(read_records(["a,1", "", "b,2"])), list(chain_all([1, 2], "ab")))
squares = (x * x for x in range(3))      # generator expression
print(next(squares), list(squares))`),
    ],
  },
]);

addDocs('python', 'Python Errors', [
  {
    id: 'py-try-except', title: 'Python Try...Except',
    body: [
      `<p>Handle exceptions with <code>try</code>/<code>except</code>. <code>else</code> runs when no exception happened; <code>finally</code> always runs. Raise your own errors with <code>raise</code>.</p>`,
      TRY(`
def parse_age(text):
    try:
        age = int(text)
    except ValueError:
        print(f"{text!r} is not a number")
        return None
    else:
        print("parsed OK")
        return age
    finally:
        print("always runs")

print(parse_age("42"), parse_age("abc"))

try:
    {}["missing"]
except (KeyError, IndexError) as e:
    print("Lookup failed:", type(e).__name__, e)

def withdraw(balance, amount):
    if amount > balance:
        raise ValueError(f"Insufficient funds: {balance} < {amount}")
    return balance - amount
try:
    withdraw(10, 50)
except ValueError as e:
    print(e)`),
      `<div class="note warn">Catch specific exceptions. A bare <code>except:</code> or <code>except Exception: pass</code> hides real bugs.</div>`,
    ],
  },
  {
    id: 'py-custom-exceptions', title: 'Python Custom Exceptions',
    body: [
      `<p>Create your own exception classes by subclassing <code>Exception</code>. Chain exceptions with <code>raise … from …</code> to keep the original cause.</p>`,
      TRY(`
class AppError(Exception):
    """Base class for this application's errors."""

class NotFoundError(AppError):
    def __init__(self, resource, key):
        super().__init__(f"{resource} {key!r} not found")
        self.resource, self.key = resource, key

def get_user(users, uid):
    try:
        return users[uid]
    except KeyError as e:
        raise NotFoundError("User", uid) from e

try:
    get_user({}, 7)
except AppError as e:
    print(type(e).__name__, "-", e, "| cause:", repr(e.__cause__))

# Python 3.11+: groups of exceptions and except*
try:
    raise ExceptionGroup("several", [ValueError("bad value"), TypeError("bad type")])
except* ValueError as group:
    print("values:", [str(x) for x in group.exceptions])
except* TypeError as group:
    print("types:", [str(x) for x in group.exceptions])`),
    ],
  },
]);

addDocs('python', 'Python OOP', [
  {
    id: 'py-classes', title: 'Python Classes & Objects',
    body: [
      `<p>A class is a blueprint for objects. <code>__init__</code> initialises a new object; <code>self</code> is the instance and must be the first parameter of instance methods.</p>`,
      TRY(`
class Dog:
    species = "Canis familiaris"        # class attribute: shared by all instances

    def __init__(self, name, age):
        self.name = name                # instance attributes
        self.age = age

    def bark(self):
        return f"{self.name} says woof"

    def __str__(self):                  # used by print() and str()
        return f"Dog({self.name}, {self.age})"

    def __repr__(self):                 # used for debugging
        return f"Dog(name={self.name!r}, age={self.age!r})"

rex = Dog("Rex", 3)
print(rex.bark(), rex, repr(rex), rex.species)
rex.age += 1
print(rex.age, isinstance(rex, Dog), vars(rex))`),
    ],
  },
  {
    id: 'py-inheritance', title: 'Python Inheritance',
    body: [
      `<p>A child class inherits from a parent: <code>class Child(Parent)</code>. Call the parent with <code>super()</code>. Python supports multiple inheritance, resolved by the <b>MRO</b> (method resolution order).</p>`,
      TRY(`
class Animal:
    def __init__(self, name):
        self.name = name
    def speak(self):
        return "..."
    def describe(self):
        return f"{self.name} says {self.speak()}"

class Cat(Animal):
    def speak(self):                     # override
        return "meow"

class Lion(Cat):
    def __init__(self, name, pride):
        super().__init__(name)           # call the parent initialiser
        self.pride = pride
    def speak(self):
        return super().speak().upper() + "!"

leo = Lion("Leo", "Savanna")
print(leo.describe(), leo.pride)
print(isinstance(leo, Animal), issubclass(Lion, Cat))
print([c.__name__ for c in Lion.__mro__])`),
    ],
  },
  {
    id: 'py-dunder', title: 'Python Magic (Dunder) Methods',
    body: [
      `<p>"Dunder" (double underscore) methods let your classes work with built-in syntax: operators, <code>len()</code>, iteration, indexing, comparison, <code>with</code> and more. This is how Python's <b>polymorphism</b> works.</p>`,
      TRY(`
class Vector:
    def __init__(self, x, y):
        self.x, self.y = x, y
    def __add__(self, other):          # v1 + v2
        return Vector(self.x + other.x, self.y + other.y)
    def __mul__(self, k):              # v * 3
        return Vector(self.x * k, self.y * k)
    def __eq__(self, other):           # ==
        return (self.x, self.y) == (other.x, other.y)
    def __abs__(self):                 # abs(v)
        return (self.x ** 2 + self.y ** 2) ** 0.5
    def __repr__(self):
        return f"Vector({self.x}, {self.y})"

class Playlist:
    def __init__(self, *songs):
        self.songs = list(songs)
    def __len__(self):
        return len(self.songs)
    def __getitem__(self, i):          # indexing, slicing and iteration
        return self.songs[i]
    def __contains__(self, song):
        return song in self.songs

v = Vector(3, 4)
print(v + Vector(1, 1), v * 2, abs(v), v == Vector(3, 4))
p = Playlist("Intro", "Song A", "Outro")
print(len(p), p[1], p[-1], "Song A" in p, [s.upper() for s in p])`),
    ],
  },
  {
    id: 'py-properties', title: 'Python Properties, Class & Static Methods',
    body: [
      `<p><code>@property</code> turns a method into a computed attribute (with optional validation in a setter). <code>@classmethod</code> receives the class (great for alternative constructors). <code>@staticmethod</code> receives neither the instance nor the class.</p>`,
      TRY(`
class Temperature:
    def __init__(self, celsius):
        self.celsius = celsius            # goes through the setter

    @property
    def celsius(self):
        return self._celsius

    @celsius.setter
    def celsius(self, value):
        if value < -273.15:
            raise ValueError("Below absolute zero")
        self._celsius = value

    @property
    def fahrenheit(self):                 # read-only computed attribute
        return self._celsius * 9 / 5 + 32

    @classmethod
    def from_fahrenheit(cls, f):
        return cls((f - 32) * 5 / 9)

    @staticmethod
    def is_freezing(c):
        return c <= 0

t = Temperature(25)
print(t.celsius, t.fahrenheit, Temperature.from_fahrenheit(212).celsius, Temperature.is_freezing(-3))
try:
    t.celsius = -300
except ValueError as e:
    print(e)`),
      `<p>Python has no truly private attributes. A single underscore (<code>_balance</code>) means "internal"; a double underscore (<code>__balance</code>) triggers name mangling to avoid clashes in subclasses.</p>`,
    ],
  },
  {
    id: 'py-dataclasses', title: 'Python Dataclasses',
    body: [
      `<p><code>@dataclass</code> generates <code>__init__</code>, <code>__repr__</code> and <code>__eq__</code> from type-annotated fields. Options include <code>frozen=True</code> (immutable), <code>order=True</code> (comparisons) and <code>slots=True</code> (less memory).</p>`,
      TRY(`
from dataclasses import dataclass, field, asdict

@dataclass
class Item:
    name: str
    price: float
    quantity: int = 1
    tags: list[str] = field(default_factory=list)   # never use a mutable default directly

    @property
    def total(self) -> float:
        return self.price * self.quantity

@dataclass(frozen=True, order=True)
class Version:
    major: int
    minor: int

item = Item("Desk", 199.0, 2)
print(item, item.total, asdict(item))
print(Item("Lamp", 20) == Item("Lamp", 20))
print(sorted([Version(1, 10), Version(1, 2)]), Version(2, 0) > Version(1, 9))
try:
    Version(1, 0).major = 2
except Exception as e:
    print(type(e).__name__)`),
    ],
  },
  {
    id: 'py-enums', title: 'Python Enums',
    body: [
      `<p>The <code>enum</code> module creates named constants. Members are unique and can be compared by identity.</p>`,
      TRY(`
from enum import Enum, IntEnum, StrEnum, auto

class Color(Enum):
    RED = 1
    GREEN = 2

class Status(StrEnum):             # members are also strings (3.11+)
    ACTIVE = auto()
    BANNED = auto()

class Priority(IntEnum):
    LOW = 1
    HIGH = 3

print(Color.RED, Color.RED.name, Color.RED.value, Color(2))
print(Status.ACTIVE, Status.ACTIVE == "active", [s.value for s in Status])
print(Priority.HIGH > Priority.LOW, sorted([Priority.HIGH, Priority.LOW]))
print(Color["GREEN"] is Color.GREEN)`),
    ],
  },
  {
    id: 'py-abc-protocols', title: 'Python Abstract Classes & Protocols',
    body: [
      `<p>An <b>abstract base class</b> (<code>abc.ABC</code>) can't be instantiated, and forces subclasses to implement its abstract methods. A <b>Protocol</b> (from <code>typing</code>) describes a structure for static type checkers: any class with matching methods fits, without inheriting (duck typing).</p>`,
      TRY(`
from abc import ABC, abstractmethod
from typing import Protocol

class Shape(ABC):
    @abstractmethod
    def area(self) -> float: ...
    def describe(self):
        return f"{type(self).__name__} with area {self.area():.2f}"

class Circle(Shape):
    def __init__(self, r): self.r = r
    def area(self): return 3.14159 * self.r ** 2

print(Circle(1).describe())
try:
    Shape()
except TypeError as e:
    print("TypeError:", e)

class SupportsClose(Protocol):
    def close(self) -> None: ...

class Connection:                    # doesn't inherit from SupportsClose
    def close(self) -> None:
        print("connection closed")

def shutdown(resource: SupportsClose) -> None:
    resource.close()
shutdown(Connection())`),
    ],
  },
]);
