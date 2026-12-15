// Python documentation, part 1: the basics. Every TRY example is run with CPython by `npm test`
// (the website runs them with Pyodide, Python 3.12, in the browser).
addDocs('python', 'Python Tutorial', [
  {
    id: 'py-home', title: 'Python Home',
    body: [
      `<p><b>Python</b> is a popular, easy-to-read programming language used for web back ends, data science, machine learning, automation, scripting and coding interviews.</p>
<p>This documentation teaches Python from A to Z. Read it in order or search for a topic. Every page has examples you can <b>edit and run</b> right here: Python runs in your browser (the first run downloads the runtime, which takes a few seconds).</p>`,
      TRY(`
print("Hello, World!")
print(5 + 6)
name = "Python"
print(f"Welcome to {name}!")`),
      `<h2>What Python is used for</h2>
<ul><li><b>Web development</b>: Django, Flask and FastAPI.</li>
<li><b>Data and AI</b>: pandas, NumPy, scikit-learn, PyTorch, Jupyter notebooks.</li>
<li><b>Automation and scripting</b>: files, spreadsheets, APIs, DevOps tools.</li>
<li><b>Interviews</b>: its short syntax makes it the most popular language for coding rounds.</li></ul>`,
    ],
  },
  {
    id: 'py-intro', title: 'Python Introduction',
    body: [
      `<p>Python was created by Guido van Rossum and first released in 1991. Python 3 is the current version (Python 2 reached end of life in 2020).</p>
<ul><li><b>Interpreted</b>: code runs line by line, with no separate compile step.</li>
<li><b>Dynamically typed</b>: variables don't declare types (optional type hints are available).</li>
<li><b>Readable</b>: uses <b>indentation</b> instead of braces to define blocks.</li>
<li><b>"Batteries included"</b>: a large standard library, plus over 500,000 packages on PyPI.</li>
<li><b>Multi-paradigm</b>: procedural, object-oriented and functional styles.</li></ul>`,
      TRY(`
import sys
print("Python version:", sys.version_info.major, ".", sys.version_info.minor, sep="")
import this`),
    ],
  },
  {
    id: 'py-get-started', title: 'Python Get Started',
    body: [
      `<p>Install Python from python.org (Windows/macOS) or your package manager (Linux), then run a file from the terminal:</p>`,
      CODE(`
python --version          # or python3 --version
python hello.py           # run a script
python                    # interactive shell (REPL); exit() to leave
python -m pip install requests   # install a package
python -m venv .venv      # create a virtual environment`, 'shell'),
      `<h2>Your first program</h2>`,
      CODE(`
# hello.py
print("Hello from a file!")`, 'python'),
      `<p>Editors: VS Code with the Python extension, PyCharm, or Jupyter notebooks for data work.</p>`,
    ],
  },
  {
    id: 'py-syntax', title: 'Python Syntax & Indentation',
    body: [
      `<p>Python uses <b>indentation</b> (by convention 4 spaces) to define code blocks. A block starts after a line ending in a colon <code>:</code>. Wrong indentation is an <code>IndentationError</code>.</p>`,
      TRY(`
if 5 > 2:
    print("Five is greater than two!")
    print("Still inside the if block")
print("Outside the block")

# One statement per line; no semicolons needed
x = 1
y = 2; z = 3   # semicolons are allowed but unusual

# Long expressions can continue inside brackets
total = (1 + 2 + 3 +
         4 + 5)
print(total)`),
      `<div class="note">Never mix tabs and spaces. Configure your editor to insert 4 spaces when you press Tab.</div>`,
    ],
  },
  {
    id: 'py-output', title: 'Python Output (print)',
    body: [
      `<p><code>print()</code> writes values to the console, separated by spaces and followed by a new line. Use <code>sep</code> and <code>end</code> to change them.</p>`,
      TRY(`
print("Hello", "World")
print("a", "b", "c", sep="-")
print("No new line", end=" ")
print("...continues here")
print(1, 2.5, True, None, [1, 2], {"a": 1})
print()                       # empty line
print("Line 1\\nLine 2\\tTabbed")
print("=" * 20)`),
    ],
  },
  {
    id: 'py-comments', title: 'Python Comments',
    body: [
      `<p>Comments start with <code>#</code>. A string literal on its own (often triple-quoted) is ignored, and at the start of a function, class or module it becomes the <b>docstring</b>.</p>`,
      TRY(`
# This is a comment
print("Hello")  # an inline comment

def area(width, height):
    """Return the area of a rectangle.

    Docstrings are available at runtime via help() or __doc__.
    """
    return width * height

print(area(3, 4))
print(area.__doc__.splitlines()[0])`),
    ],
  },
  {
    id: 'py-variables', title: 'Python Variables',
    body: [
      `<p>A variable is created the moment you assign a value. There's no declaration keyword, and a variable can later hold a value of another type.</p>`,
      TRY(`
x = 5
name = "Ada"
x = "now a string"          # dynamic typing
print(x, name)

a, b, c = 1, 2, 3           # multiple assignment
p = q = r = 0               # same value to several names
a, b = b, a                 # swap without a temporary variable
print(a, b, c, p, q, r)

first, *rest = [10, 20, 30, 40]   # unpacking with *
print(first, rest)

print(type(x), type(5), type(3.14))`),
      `<h2>Naming rules</h2>
<ul><li>Start with a letter or underscore; then letters, digits and underscores. Names are case-sensitive.</li>
<li>Style (PEP 8): <code>snake_case</code> for variables and functions, <code>PascalCase</code> for classes, <code>UPPER_CASE</code> for constants.</li>
<li>A leading underscore (<code>_internal</code>) means "private by convention".</li></ul>`,
    ],
  },
  {
    id: 'py-data-types', title: 'Python Data Types',
    body: [
      `<table><tr><th>Category</th><th>Types</th></tr>
<tr><td>Text</td><td><code>str</code></td></tr>
<tr><td>Numeric</td><td><code>int</code>, <code>float</code>, <code>complex</code></td></tr>
<tr><td>Sequence</td><td><code>list</code>, <code>tuple</code>, <code>range</code></td></tr>
<tr><td>Mapping</td><td><code>dict</code></td></tr>
<tr><td>Set</td><td><code>set</code>, <code>frozenset</code></td></tr>
<tr><td>Boolean</td><td><code>bool</code></td></tr>
<tr><td>Binary</td><td><code>bytes</code>, <code>bytearray</code>, <code>memoryview</code></td></tr>
<tr><td>None</td><td><code>NoneType</code></td></tr></table>`,
      TRY(`
values = ["text", 42, 3.14, 2 + 3j, [1, 2], (1, 2), range(3), {"k": 1}, {1, 2}, frozenset({1}), True, b"hi", None]
for v in values:
    print(type(v).__name__, repr(v))

print(isinstance(42, int), isinstance(True, int))   # bool is a subclass of int`),
      `<h2>Mutable vs immutable</h2>
<p><b>Immutable</b>: <code>int</code>, <code>float</code>, <code>str</code>, <code>tuple</code>, <code>frozenset</code>, <code>bytes</code>. <b>Mutable</b>: <code>list</code>, <code>dict</code>, <code>set</code>, <code>bytearray</code>. Only immutable (hashable) values can be dictionary keys or set members.</p>`,
    ],
  },
  {
    id: 'py-numbers', title: 'Python Numbers',
    body: [
      `<p><code>int</code> has <b>unlimited precision</b>; <code>float</code> is a 64-bit double; <code>complex</code> has a real and imaginary part.</p>`,
      TRY(`
print(2 ** 100)                   # big integers just work
print(7 / 2, 7 // 2, 7 % 2)       # true division, floor division, remainder
print(-7 // 2, -7 % 2)            # floor division rounds down
print(0.1 + 0.2, round(0.1 + 0.2, 2))
print(1_000_000, 0xff, 0b1010, 0o17, 1e3)
print(abs(-5), pow(2, 10), pow(2, 10, 1000), divmod(17, 5))
print(round(2.5), round(3.5))     # banker's rounding: to the nearest even

from decimal import Decimal
from fractions import Fraction
print(Decimal("0.1") + Decimal("0.2"), Fraction(1, 3) + Fraction(1, 6))
print(float("inf") > 10**100, float("nan") == float("nan"))`),
      `<div class="note">For money, use <code>decimal.Decimal</code> created from strings, or integer cents.</div>`,
    ],
  },
  {
    id: 'py-casting', title: 'Python Casting',
    body: [
      `<p>Convert between types with the constructor functions <code>int()</code>, <code>float()</code>, <code>str()</code>, <code>bool()</code>, <code>list()</code>, <code>tuple()</code>, <code>set()</code>, <code>dict()</code>.</p>`,
      TRY(`
print(int("42"), int(3.99), int("ff", 16), int("101", 2))
print(float("3.5"), float(2), str(10) + "!")
print(bool(0), bool(""), bool([]), bool("0"), bool([0]))
print(list("abc"), tuple([1, 2]), set([1, 1, 2]), dict([("a", 1), ("b", 2)]))

try:
    int("3.5")
except ValueError as e:
    print("ValueError:", e)

# Python never converts implicitly between str and int:
try:
    "Age: " + 30
except TypeError as e:
    print("TypeError:", e)
print("Age: " + str(30), f"Age: {30}")`),
    ],
  },
]);

addDocs('python', 'Python Strings', [
  {
    id: 'py-strings', title: 'Python Strings',
    body: [
      `<p>Strings are written in single or double quotes; triple quotes allow multiple lines. Strings are <b>immutable</b> sequences of Unicode characters.</p>`,
      TRY(`
s = "Hello, World!"
print(s[0], s[-1], len(s))
print(s[0:5], s[7:], s[:5], s[-6:-1], s[::-1])   # slicing [start:stop:step]
print("World" in s, "x" not in s)

multi = """Line one
Line two"""
print(multi)

raw = r"C:\\new\\folder"     # raw string: backslashes are kept
print(raw)
for ch in "abc":
    print(ch, end=" ")
print()
try:
    s[0] = "J"
except TypeError as e:
    print("Immutable:", e)`),
    ],
  },
  {
    id: 'py-string-methods', title: 'Python String Methods',
    body: [
      `<table><tr><th>Method</th><th>Does</th></tr>
<tr><td><code>upper()</code>, <code>lower()</code>, <code>title()</code>, <code>capitalize()</code>, <code>swapcase()</code>, <code>casefold()</code></td><td>Change case</td></tr>
<tr><td><code>strip()</code>, <code>lstrip()</code>, <code>rstrip()</code></td><td>Remove whitespace (or given characters)</td></tr>
<tr><td><code>split(sep)</code>, <code>rsplit()</code>, <code>splitlines()</code>, <code>partition(sep)</code></td><td>Split</td></tr>
<tr><td><code>sep.join(items)</code></td><td>Join an iterable of strings</td></tr>
<tr><td><code>replace(a, b)</code></td><td>Replace text</td></tr>
<tr><td><code>find()</code>, <code>index()</code>, <code>count()</code>, <code>startswith()</code>, <code>endswith()</code></td><td>Search</td></tr>
<tr><td><code>isdigit()</code>, <code>isalpha()</code>, <code>isalnum()</code>, <code>isspace()</code>, <code>isupper()</code></td><td>Test characters</td></tr>
<tr><td><code>center()</code>, <code>ljust()</code>, <code>rjust()</code>, <code>zfill()</code></td><td>Padding</td></tr>
<tr><td><code>removeprefix()</code>, <code>removesuffix()</code></td><td>Remove a prefix/suffix (3.9+)</td></tr></table>`,
      TRY(`
text = "  Python is Fun  "
t = text.strip()
print(t.upper(), t.lower(), t.title(), sep=" | ")
print("a,b,,c".split(","), "one two  three".split(), "k=v=x".partition("="))
print("-".join(["2026", "12", "15"]))
print(t.replace("Fun", "great"), t.find("is"), t.find("zz"), t.count("n"))
print("42".isdigit(), "abc".isalpha(), "report.pdf".endswith((".pdf", ".doc")))
print("7".zfill(3), "hi".center(8, "*"), "test_file.py".removesuffix(".py"))`),
    ],
  },
  {
    id: 'py-string-format', title: 'Python String Formatting (f-strings)',
    body: [
      `<p><b>f-strings</b> (<code>f"..."</code>) are the modern way to build strings. Expressions go inside <code>{}</code>, with optional format specifications after a colon.</p>`,
      TRY(`
name, age, price = "Ada", 36, 1234.5678
print(f"{name} is {age} years old")
print(f"{price:.2f} | {price:,.2f} | {price:>12.1f} | {0.256:.1%}")
print(f"{42:05d} | {255:x} | {255:#b} | {'left':<8}| {'mid':^8}|")
print(f"{age + 1 = }")               # self-documenting expression (debugging)
print(f"{name!r} {name.upper()}")

items = {"apple": 1.5, "bread": 3.25}
for item, cost in items.items():
    print(f"{item:<10}{cost:>6.2f}")

# Older styles you will still see
print("{} is {}".format(name, age), "%s is %d" % (name, age))`),
    ],
  },
]);

addDocs('python', 'Python Basics', [
  {
    id: 'py-booleans', title: 'Python Booleans',
    body: [
      `<p><code>True</code> and <code>False</code> (capitalised). Every object has a truth value: <b>falsy</b> values are <code>False</code>, <code>None</code>, <code>0</code>, <code>0.0</code>, empty strings and empty collections (<code>""</code>, <code>[]</code>, <code>()</code>, <code>{}</code>, <code>set()</code>). Everything else is truthy.</p>`,
      TRY(`
print(10 > 9, 10 == 9, bool("hello"), bool(""))
items = []
if not items:
    print("The list is empty")
print(True + True, isinstance(True, int))   # bool is a subclass of int
print(any([0, "", 3]), all([1, "a", []]))`),
    ],
  },
  {
    id: 'py-operators', title: 'Python Operators',
    body: [
      `<table><tr><th>Type</th><th>Operators</th></tr>
<tr><td>Arithmetic</td><td><code>+ - * / // % **</code></td></tr>
<tr><td>Assignment</td><td><code>= += -= *= /= //= %= **=</code>, walrus <code>:=</code></td></tr>
<tr><td>Comparison</td><td><code>== != &gt; &lt; &gt;= &lt;=</code> (chainable: <code>0 &lt; x &lt; 10</code>)</td></tr>
<tr><td>Logical</td><td><code>and or not</code></td></tr>
<tr><td>Identity</td><td><code>is</code>, <code>is not</code></td></tr>
<tr><td>Membership</td><td><code>in</code>, <code>not in</code></td></tr>
<tr><td>Bitwise</td><td><code>&amp; | ^ ~ &lt;&lt; &gt;&gt;</code></td></tr></table>`,
      TRY(`
x = 7
print(x + 2, x - 2, x * 2, x / 2, x // 2, x % 2, x ** 2)
print(1 < x < 10, x == 7 and x != 8, not x > 5)
print(0 or "default", "" or None or "last", 5 and 10)   # and/or return an operand

a = [1, 2]; b = [1, 2]; c = a
print(a == b, a is b, a is c)      # == compares values, is compares identity
print(2 in a, "py" in "python", "k" in {"k": 1})

data = [3, 1, 4, 1, 5, 9]
if (n := len(data)) > 5:           # walrus: assign inside an expression
    print(f"Long list ({n} items)")
print(6 & 3, 6 | 3, 6 ^ 3, ~6, 1 << 4, 32 >> 2)`),
    ],
  },
  {
    id: 'py-if-else', title: 'Python If...Else',
    body: [
      `<p><code>if</code>, <code>elif</code> (else if) and <code>else</code>. The condition can be any value (truthiness).</p>`,
      TRY(`
def grade(score):
    if score >= 90:
        return "A"
    elif score >= 80:
        return "B"
    elif score >= 70:
        return "C"
    else:
        return "F"

print([grade(s) for s in (95, 85, 72, 40)])

age = 20
status = "adult" if age >= 18 else "minor"   # conditional expression (ternary)
print(status)

if 0 < age < 120 and isinstance(age, int):
    print("valid age")

def todo():
    pass        # an empty block needs pass`),
    ],
  },
  {
    id: 'py-match', title: 'Python Match (Pattern Matching)',
    body: [
      `<p><code>match</code> (Python 3.10+) compares a value against <b>patterns</b>: literals, sequences, mappings, classes, with captures and guards.</p>`,
      TRY(`
def http_status(code):
    match code:
        case 200 | 201:
            return "OK"
        case 404:
            return "Not found"
        case n if 500 <= n < 600:      # guard
            return "Server error"
        case _:                        # wildcard (default)
            return "Other"

print(http_status(201), http_status(404), http_status(503), http_status(302))

def handle(command):
    match command.split():
        case ["go", direction]:
            return f"Going {direction}"
        case ["take", *items]:
            return f"Taking {', '.join(items)}"
        case _:
            return "Unknown command"

print(handle("go north"), handle("take sword shield"), handle("dance"))

event = {"type": "click", "pos": (10, 20)}
match event:
    case {"type": "click", "pos": (x, y)}:
        print(f"Click at {x},{y}")`),
    ],
  },
  {
    id: 'py-while', title: 'Python While Loops',
    body: [
      `<p><code>while</code> repeats while a condition is true. <code>break</code> exits, <code>continue</code> skips to the next iteration, and an <code>else</code> block runs if the loop ended without <code>break</code>.</p>`,
      TRY(`
i = 1
while i <= 5:
    if i == 3:
        i += 1
        continue
    print(i)
    i += 1

n = 10
while n > 0:
    n -= 3
    if n == 4:
        print("found 4")
        break
else:
    print("loop finished without break")`),
    ],
  },
  {
    id: 'py-for', title: 'Python For Loops',
    body: [
      `<p><code>for</code> iterates over any <b>iterable</b>: lists, strings, dicts, ranges, files and generators. Use <code>range()</code> for counting, <code>enumerate()</code> for indexes and <code>zip()</code> to loop over several sequences together.</p>`,
      TRY(`
for fruit in ["apple", "banana"]:
    print(fruit)

for i in range(3):              # 0, 1, 2
    print("i =", i)
print(list(range(2, 10, 3)), list(range(5, 0, -1)))

for index, name in enumerate(["Ada", "Linus"], start=1):
    print(index, name)

for name, score in zip(["Ada", "Linus"], [95, 88]):
    print(f"{name}: {score}")

for key, value in {"a": 1, "b": 2}.items():
    print(key, value)

for n in range(2, 10):          # for ... else
    if n % 7 == 0:
        print("first multiple of 7:", n)
        break
else:
    print("none found")`),
    ],
  },
  {
    id: 'py-functions', title: 'Python Functions',
    body: [
      `<p>Define functions with <code>def</code>. Functions without <code>return</code> return <code>None</code>. Parameters can have <b>defaults</b>, be passed by <b>keyword</b>, and collect extra arguments with <code>*args</code> and <code>**kwargs</code>.</p>`,
      TRY(`
def greet(name, greeting="Hello"):
    return f"{greeting}, {name}!"

print(greet("Ada"), greet("Ada", "Hi"), greet(greeting="Hey", name="Linus"))

def total(*numbers, **options):
    result = sum(numbers)
    if options.get("double"):
        result *= 2
    return result

print(total(1, 2, 3), total(1, 2, double=True))

def make_user(name, /, *, admin=False):   # name: positional-only; admin: keyword-only
    return {"name": name, "admin": admin}
print(make_user("Ada", admin=True))

args = [3, 4]
kwargs = {"greeting": "Yo"}
print(pow(*args), greet("Bob", **kwargs))   # unpacking into calls

def divide(a, b):
    return a // b, a % b                    # return several values (a tuple)
q, r = divide(17, 5)
print(q, r)`),
      `<div class="note warn"><b>Mutable default arguments</b> are created once and shared between calls. Use <code>None</code> as the default and create the list inside the function.</div>`,
      TRY(`
def bad_append(item, items=[]):
    items.append(item)
    return items

def good_append(item, items=None):
    if items is None:
        items = []
    items.append(item)
    return items

print(bad_append(1), bad_append(2))    # [1, 2] [1, 2]: the same list!
print(good_append(1), good_append(2))`),
    ],
  },
  {
    id: 'py-lambda', title: 'Python Lambda',
    body: [
      `<p>A <code>lambda</code> is a small anonymous function with one expression: <code>lambda args: expression</code>. It's mostly used as a short argument to <code>sorted</code>, <code>map</code>, <code>filter</code>, <code>max</code> and similar functions.</p>`,
      TRY(`
square = lambda x: x * x
print(square(5))

people = [("Ada", 36), ("Linus", 28), ("Grace", 45)]
print(sorted(people, key=lambda p: p[1]))
print(max(people, key=lambda p: p[1])[0])
print(list(map(lambda x: x * 2, [1, 2, 3])), list(filter(lambda x: x % 2, range(10))))

def multiplier(n):
    return lambda x: x * n     # closures
triple = multiplier(3)
print(triple(10))`),
    ],
  },
  {
    id: 'py-scope', title: 'Python Scope',
    body: [
      `<p>Names are looked up with the <b>LEGB</b> rule: <b>L</b>ocal, <b>E</b>nclosing function, <b>G</b>lobal (module), <b>B</b>uilt-in. Assigning to a name inside a function makes it local, unless you declare it <code>global</code> or <code>nonlocal</code>.</p>`,
      TRY(`
x = "global"

def outer():
    x = "enclosing"
    def inner():
        x = "local"
        print("inner:", x)
    inner()
    print("outer:", x)

outer()
print("module:", x)

counter = 0
def increment():
    global counter
    counter += 1
increment(); increment()
print(counter)

def make_counter():
    count = 0
    def step():
        nonlocal count
        count += 1
        return count
    return step
c = make_counter()
print(c(), c(), c())`),
    ],
  },
  {
    id: 'py-modules', title: 'Python Modules & Packages',
    body: [
      `<p>A <b>module</b> is a <code>.py</code> file; a <b>package</b> is a folder of modules (usually with an <code>__init__.py</code>). Import them with <code>import</code>.</p>`,
      TRY(`
import math
import random as rnd
from collections import Counter, defaultdict
from datetime import date

print(math.sqrt(16), math.pi)
print(rnd.randint(1, 6) in range(1, 7))
print(Counter("mississippi").most_common(2))
print(date(2026, 12, 15).isoformat())
print(dir(math)[:5])

if __name__ == "__main__":
    print("Run directly, not imported")`),
      CODE(`
# my_project/
#   utils/__init__.py
#   utils/text.py      → def slugify(s): ...
#   main.py

from utils.text import slugify       # absolute import
from .text import slugify             # relative import (inside the package)`, 'python'),
      `<p><code>if __name__ == "__main__":</code> runs code only when the file is executed directly, not when it's imported.</p>`,
    ],
  },
]);
