// Python documentation, part 3: advanced features, the standard library, tooling and reference.
addDocs('python', 'Python Advanced', [
  {
    id: 'py-decorators', title: 'Python Decorators',
    body: [
      `<p>A <b>decorator</b> is a function that takes a function and returns a new one, adding behaviour around it. <code>@decorator</code> above a definition is shorthand for <code>func = decorator(func)</code>. Use <code>functools.wraps</code> to keep the original name and docstring.</p>`,
      TRY(`
import functools, time

def timer(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = func(*args, **kwargs)
        print(f"{func.__name__} took {time.perf_counter() - start:.4f}s")
        return result
    return wrapper

def retry(times):                       # a decorator with arguments: one more level
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(1, times + 1):
                try:
                    return func(*args, **kwargs)
                except ValueError as e:
                    print(f"attempt {attempt} failed: {e}")
            raise RuntimeError("all attempts failed")
        return wrapper
    return decorator

@timer
def slow_sum(n):
    return sum(range(n))

calls = {"n": 0}
@retry(times=3)
def flaky():
    calls["n"] += 1
    if calls["n"] < 3:
        raise ValueError("not yet")
    return "success"

print(slow_sum(100_000), slow_sum.__name__)
print(flaky())`),
      `<p>Built-in decorators you'll see often: <code>@property</code>, <code>@classmethod</code>, <code>@staticmethod</code>, <code>@functools.cache</code>, <code>@dataclass</code>, and framework ones such as <code>@app.get("/")</code> (FastAPI) or <code>@pytest.fixture</code>.</p>`,
    ],
  },
  {
    id: 'py-context-managers', title: 'Python Context Managers (with)',
    body: [
      `<p>The <code>with</code> statement guarantees setup and clean-up, even if an error happens: files are closed, locks released, transactions committed or rolled back. Write your own with a class (<code>__enter__</code>/<code>__exit__</code>) or with <code>@contextmanager</code>.</p>`,
      TRY(`
from contextlib import contextmanager, suppress
import time

class Timer:
    def __enter__(self):
        self.start = time.perf_counter()
        return self
    def __exit__(self, exc_type, exc, tb):
        self.elapsed = time.perf_counter() - self.start
        print(f"block took {self.elapsed:.4f}s")
        return False                    # don't swallow exceptions

with Timer():
    sum(range(100_000))

@contextmanager
def tag(name):
    print(f"<{name}>")
    try:
        yield
    finally:
        print(f"</{name}>")

with tag("div"), tag("p"):
    print("content")

with suppress(FileNotFoundError):       # ignore one specific error
    open("does-not-exist.txt")
print("continued")`),
    ],
  },
  {
    id: 'py-type-hints', title: 'Python Type Hints',
    body: [
      `<p>Type hints document expected types and let tools such as <b>mypy</b>, <b>pyright</b> and your editor find bugs. Python itself <b>doesn't enforce them</b> at runtime (libraries such as Pydantic do).</p>`,
      TRY(`
from typing import Optional, Callable, TypedDict, Literal, Any

def greet(name: str, times: int = 1) -> str:
    return " ".join([f"Hi {name}"] * times)

def find(items: list[int], target: int) -> int | None:   # union with | (3.10+)
    return items.index(target) if target in items else None

class Movie(TypedDict):
    title: str
    year: int

Mode = Literal["r", "w"]
Handler = Callable[[str], None]

type Point = tuple[float, float]        # type alias statement (3.12+)

def first[T](items: list[T]) -> T:      # generic function syntax (3.12+)
    return items[0]

m: Movie = {"title": "Up", "year": 2009}
print(greet("Ada", 2), find([4, 5], 5), find([], 1), m["title"], first(["x", "y"]))
print(greet.__annotations__)
print(greet(123))                       # no runtime error: hints are not enforced`),
    ],
  },
  {
    id: 'py-functools-itertools', title: 'Python functools & itertools',
    body: [
      `<table><tr><th>Function</th><th>Does</th></tr>
<tr><td><code>functools.cache</code> / <code>lru_cache</code></td><td>Memoise a function</td></tr>
<tr><td><code>functools.partial</code></td><td>Pre-fill some arguments</td></tr>
<tr><td><code>functools.reduce</code></td><td>Fold a sequence into one value</td></tr>
<tr><td><code>itertools.chain</code>, <code>islice</code>, <code>count</code>, <code>cycle</code>, <code>repeat</code></td><td>Combine and slice iterators</td></tr>
<tr><td><code>itertools.product</code>, <code>permutations</code>, <code>combinations</code></td><td>Combinatorics</td></tr>
<tr><td><code>itertools.groupby</code>, <code>accumulate</code>, <code>pairwise</code>, <code>batched</code></td><td>Grouping and running totals</td></tr></table>`,
      TRY(`
from functools import cache, partial, reduce
from itertools import chain, product, permutations, combinations, groupby, accumulate, pairwise, batched

@cache
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)
print(fib(80))

to_binary = partial(int, base=2)
print(to_binary("1011"), reduce(lambda a, b: a * b, [1, 2, 3, 4]))

print(list(chain([1, 2], "ab")), list(product("ab", [0, 1])))
print(list(permutations("abc", 2))[:3], list(combinations([1, 2, 3], 2)))
print(list(accumulate([1, 2, 3, 4])), list(pairwise([1, 2, 3])), list(batched(range(7), 3)))

words = sorted(["apple", "avocado", "banana", "blueberry", "cherry"])
for letter, group in groupby(words, key=lambda w: w[0]):
    print(letter, list(group))`),
    ],
  },
  {
    id: 'py-async', title: 'Python Async (asyncio)',
    body: [
      `<p><code>async def</code> defines a coroutine; <code>await</code> pauses it until another coroutine or task finishes, letting other tasks run. <code>asyncio</code> is ideal for many I/O-bound operations at once: HTTP calls, sockets, databases.</p>`,
      TRY(`
import asyncio, time

async def fetch(name, delay):
    await asyncio.sleep(delay)          # pretend this is a network call
    return f"{name} done"

async def main():
    start = time.perf_counter()
    results = await asyncio.gather(fetch("A", 0.2), fetch("B", 0.2), fetch("C", 0.2))
    print(results, f"in {time.perf_counter() - start:.1f}s (in parallel, not 0.6s)")

    async with asyncio.TaskGroup() as tg:          # structured concurrency (3.11+)
        t1 = tg.create_task(fetch("X", 0.1))
        t2 = tg.create_task(fetch("Y", 0.1))
    print(t1.result(), t2.result())

    try:
        async with asyncio.timeout(0.05):          # 3.11+
            await fetch("slow", 1)
    except TimeoutError:
        print("timed out")

# In a normal script: asyncio.run(main())
# This editor already runs inside an event loop, so we await directly:
await main()`),
    ],
  },
  {
    id: 'py-concurrency', title: 'Python Threads & Processes',
    body: [
      `<p>The <b>GIL</b> (Global Interpreter Lock) lets only one thread run Python bytecode at a time in standard CPython. So:</p>
<table><tr><th>Work type</th><th>Use</th></tr>
<tr><td>I/O-bound (network, files)</td><td><code>asyncio</code> or threads (<code>ThreadPoolExecutor</code>)</td></tr>
<tr><td>CPU-bound (number crunching)</td><td>Processes (<code>ProcessPoolExecutor</code>, <code>multiprocessing</code>), NumPy, or the free-threaded Python 3.13+ build</td></tr></table>`,
      CODE(`
from concurrent.futures import ThreadPoolExecutor, ProcessPoolExecutor
import urllib.request

def download(url):
    with urllib.request.urlopen(url) as r:
        return len(r.read())

urls = ["https://example.com"] * 5
with ThreadPoolExecutor(max_workers=5) as pool:          # I/O-bound
    sizes = list(pool.map(download, urls))

def heavy(n):
    return sum(i * i for i in range(n))

if __name__ == "__main__":                               # required for processes on Windows/macOS
    with ProcessPoolExecutor() as pool:                  # CPU-bound: uses every core
        print(list(pool.map(heavy, [10**6] * 4)))`, 'python'),
      `<div class="note">Threads and processes aren't available in this in-browser editor, so this example isn't runnable here.</div>`,
    ],
  },
]);

addDocs('python', 'Python Standard Library', [
  {
    id: 'py-files', title: 'Python File Handling',
    body: [
      `<p>Open files with <code>open(path, mode)</code> inside a <code>with</code> block so they're always closed. Modes: <code>"r"</code> read, <code>"w"</code> write (overwrites), <code>"a"</code> append, <code>"x"</code> create, plus <code>"b"</code> for binary. Always pass <code>encoding="utf-8"</code> for text.</p>`,
      TRY(`
from pathlib import Path

with open("notes.txt", "w", encoding="utf-8") as f:
    f.write("first line\\n")
    f.writelines(["second line\\n", "third line\\n"])

with open("notes.txt", "a", encoding="utf-8") as f:
    print("appended line", file=f)

with open("notes.txt", encoding="utf-8") as f:
    for number, line in enumerate(f, start=1):      # reads line by line (memory-friendly)
        print(number, line.rstrip())

path = Path("data") / "report.txt"                  # pathlib: modern path handling
path.parent.mkdir(exist_ok=True)
path.write_text("Total: 42", encoding="utf-8")
print(path.read_text(encoding="utf-8"), path.suffix, path.stem, path.exists())
print(sorted(p.name for p in Path(".").glob("*.txt")))
Path("notes.txt").unlink()
path.unlink()`),
    ],
  },
  {
    id: 'py-json', title: 'Python JSON',
    body: [
      `<p>The <code>json</code> module converts between JSON text and Python objects: <code>loads</code>/<code>dumps</code> for strings, <code>load</code>/<code>dump</code> for files.</p>`,
      TRY(`
import json
from datetime import date

text = '{"name": "Ada", "skills": ["math", "poetry"], "active": true, "manager": null}'
data = json.loads(text)
print(data, data["skills"][0], data["manager"] is None)

print(json.dumps(data))
print(json.dumps({"b": 1, "a": [1, 2]}, indent=2, sort_keys=True))

def encode(obj):                      # teach json how to handle other types
    if isinstance(obj, date):
        return obj.isoformat()
    raise TypeError(f"Cannot serialise {type(obj).__name__}")
print(json.dumps({"today": date(2026, 12, 15)}, default=encode))

try:
    json.loads("{'single': 'quotes'}")
except json.JSONDecodeError as e:
    print("Invalid JSON:", e.msg)`),
    ],
  },
  {
    id: 'py-datetime', title: 'Python Dates & Times',
    body: [
      `<p>The <code>datetime</code> module provides <code>date</code>, <code>time</code>, <code>datetime</code>, <code>timedelta</code> and <code>timezone</code>. Prefer timezone-aware datetimes, stored in UTC.</p>`,
      TRY(`
from datetime import datetime, date, timedelta, timezone

d = datetime(2026, 12, 15, 9, 30, tzinfo=timezone.utc)
print(d.isoformat(), d.year, d.strftime("%A %d %B %Y, %H:%M"))
print(d + timedelta(days=10, hours=3))
print((date(2026, 12, 25) - date(2026, 12, 15)).days, "days to Christmas")

parsed = datetime.strptime("15/12/2026 14:05", "%d/%m/%Y %H:%M")
print(parsed, datetime.fromisoformat("2026-12-15T10:00:00+05:30"))
india = timezone(timedelta(hours=5, minutes=30))
print(d.astimezone(india).strftime("%H:%M %Z"))
print(type(datetime.now(timezone.utc)).__name__, date.today().year > 2000)`),
      `<p>Common <code>strftime</code> codes: <code>%Y</code> year, <code>%m</code> month, <code>%d</code> day, <code>%H</code>/<code>%M</code>/<code>%S</code> time, <code>%A</code> weekday, <code>%B</code> month name. Use <code>zoneinfo.ZoneInfo("Europe/London")</code> for named time zones.</p>`,
    ],
  },
  {
    id: 'py-math-random', title: 'Python Math & Random',
    body: [
      `<p><code>math</code> has functions such as <code>sqrt</code>, <code>ceil</code>, <code>floor</code>, <code>gcd</code>, <code>factorial</code>, <code>comb</code>, <code>isclose</code>, <code>log</code> and the constants <code>pi</code>, <code>e</code>, <code>inf</code>. <code>random</code> makes pseudo-random choices; <code>statistics</code> computes means and medians.</p>`,
      TRY(`
import math, random, statistics

print(math.sqrt(2), math.ceil(4.1), math.floor(4.9), math.gcd(12, 18), math.lcm(4, 6))
print(math.factorial(10), math.comb(5, 2), math.perm(5, 2), math.isclose(0.1 + 0.2, 0.3))
print(round(math.log(100, 10)), math.hypot(3, 4), math.pi)

random.seed(42)                          # repeatable results
print(random.randint(1, 6), random.choice("abc"), random.sample(range(10), 3))
deck = list(range(5)); random.shuffle(deck); print(deck)
print(round(random.uniform(1, 2), 3))

data = [2, 4, 4, 4, 5, 5, 7, 9]
print(statistics.mean(data), statistics.median(data), statistics.mode(data), statistics.pstdev(data))`),
      `<div class="note warn">Use <code>secrets</code> (not <code>random</code>) for passwords and tokens: <code>secrets.token_urlsafe(16)</code>.</div>`,
    ],
  },
  {
    id: 'py-regex', title: 'Python RegEx',
    body: [
      `<p>The <code>re</code> module works with regular expressions. Write patterns as <b>raw strings</b> (<code>r"\\d+"</code>) so backslashes aren't treated as escapes.</p>
<table><tr><th>Function</th><th>Does</th></tr>
<tr><td><code>re.search(p, s)</code></td><td>The first match anywhere (or <code>None</code>)</td></tr>
<tr><td><code>re.match(p, s)</code> / <code>re.fullmatch</code></td><td>Match at the start / of the whole string</td></tr>
<tr><td><code>re.findall(p, s)</code>, <code>re.finditer</code></td><td>All matches</td></tr>
<tr><td><code>re.sub(p, repl, s)</code></td><td>Replace</td></tr>
<tr><td><code>re.split(p, s)</code></td><td>Split</td></tr>
<tr><td><code>re.compile(p)</code></td><td>Pre-compile for reuse</td></tr></table>`,
      TRY(`
import re

text = "Order 66 shipped on 2026-12-15 to ada@example.com, order 7 pending."
print(re.findall(r"\\d+", text))
m = re.search(r"(?P<year>\\d{4})-(?P<month>\\d{2})-(?P<day>\\d{2})", text)
print(m.group(0), m["year"], m.groupdict())
print(re.sub(r"order (\\d+)", r"#\\1", text, flags=re.IGNORECASE))
print(re.split(r"[,;]\\s*", "a, b;c ,d"))

EMAIL = re.compile(r"[\\w.+-]+@[\\w-]+\\.[\\w.]+")
print(EMAIL.findall(text), bool(re.fullmatch(r"\\d{6}", "560001")))`),
    ],
  },
  {
    id: 'py-csv-logging', title: 'Python CSV & Logging',
    body: [
      `<p><code>csv</code> reads and writes CSV files correctly (quotes, commas inside values). <code>logging</code> is the standard way to record what a program does, with levels: DEBUG, INFO, WARNING, ERROR, CRITICAL.</p>`,
      TRY(`
import csv, io, logging, sys

buffer = io.StringIO()                       # works the same with open("file.csv", "w", newline="")
writer = csv.DictWriter(buffer, fieldnames=["name", "city"])
writer.writeheader()
writer.writerows([{"name": "Ada", "city": "London"}, {"name": "Lee, Jr.", "city": "Seoul"}])
print(buffer.getvalue())

for row in csv.DictReader(io.StringIO(buffer.getvalue())):
    print(row["name"], "→", row["city"])

logging.basicConfig(level=logging.INFO, stream=sys.stdout, force=True,
                    format="%(levelname)s %(name)s: %(message)s")
log = logging.getLogger("orders")
log.debug("hidden: below INFO")
log.info("order %s created", 42)
log.warning("stock low")`),
    ],
  },
  {
    id: 'py-input', title: 'Python User Input & Command Line',
    body: [
      `<p><code>input()</code> reads a line from the user as a string. Command-line arguments are in <code>sys.argv</code>; <code>argparse</code> builds proper command-line tools.</p>`,
      CODE(`
name = input("Your name: ")
age = int(input("Your age: "))          # input() always returns a string
print(f"Hello {name}, next year you'll be {age + 1}")

# cli.py: python cli.py report.csv --limit 5 -v
import argparse
parser = argparse.ArgumentParser(description="Summarise a report")
parser.add_argument("path")
parser.add_argument("--limit", type=int, default=10)
parser.add_argument("-v", "--verbose", action="store_true")
args = parser.parse_args()
print(args.path, args.limit, args.verbose)`, 'python'),
      `<div class="note">The in-browser editor can't ask for keyboard input, so this example isn't runnable here.</div>`,
    ],
  },
]);

addDocs('python', 'Python Projects & Tools', [
  {
    id: 'py-pip-venv', title: 'Python PIP & Virtual Environments',
    body: [
      `<p>A <b>virtual environment</b> gives each project its own packages, so versions don't clash. <b>pip</b> installs packages from PyPI.</p>`,
      CODE(`
python -m venv .venv                     # create
source .venv/bin/activate                # activate (macOS/Linux)
.venv\\Scripts\\activate                    # activate (Windows)
pip install requests "fastapi>=0.110"
pip freeze > requirements.txt            # record exact versions
pip install -r requirements.txt          # reproduce elsewhere
deactivate

# Modern alternatives
uv venv && uv pip install requests        # uv: very fast installer and project manager
poetry add requests                       # Poetry: dependencies + lock file + packaging`, 'shell'),
      `<p>Modern projects describe themselves in <code>pyproject.toml</code> (name, dependencies, tool settings for ruff, pytest, mypy).</p>`,
    ],
  },
  {
    id: 'py-testing', title: 'Python Testing',
    body: [
      `<p><b>pytest</b> is the most popular test framework: plain functions and <code>assert</code>. The built-in <code>unittest</code> uses test classes.</p>`,
      CODE(`
# test_cart.py: run with "pytest"
import pytest
from cart import total

def test_total_sums_prices():
    assert total([10, 5]) == 15

@pytest.mark.parametrize("prices, expected", [([], 0), ([1, 2, 3], 6)])
def test_total_cases(prices, expected):
    assert total(prices) == expected

def test_rejects_negative():
    with pytest.raises(ValueError):
        total([-1])`, 'python'),
      TRY(`
import unittest, sys

def total(prices):
    if any(p < 0 for p in prices):
        raise ValueError("negative price")
    return sum(prices)

class TotalTests(unittest.TestCase):
    def test_sum(self):
        self.assertEqual(total([10, 5]), 15)
    def test_empty(self):
        self.assertEqual(total([]), 0)
    def test_negative(self):
        with self.assertRaises(ValueError):
            total([-1])

suite = unittest.defaultTestLoader.loadTestsFromTestCase(TotalTests)
result = unittest.TextTestRunner(stream=sys.stdout, verbosity=2).run(suite)
print("All passed:", result.wasSuccessful())`),
    ],
  },
  {
    id: 'py-best-practices', title: 'Python Best Practices (PEP 8)',
    body: [
      `<ul><li><b>PEP 8 style</b>: 4-space indents, <code>snake_case</code> names, <code>PascalCase</code> classes, lines up to ~88–100 characters. Let <b>ruff</b> or <b>black</b> format your code automatically.</li>
<li><b>Be Pythonic</b>: iterate directly (<code>for item in items</code>), use <code>enumerate</code>, <code>zip</code>, comprehensions, unpacking and context managers.</li>
<li>Use f-strings, <code>pathlib</code>, <code>dataclasses</code> and type hints.</li>
<li>Catch specific exceptions; never use mutable default arguments.</li>
<li>Use <code>is</code> only for <code>None</code>, <code>True</code> and <code>False</code>; use <code>==</code> for values.</li>
<li>Keep functions small, write docstrings, add tests, and use a virtual environment per project.</li>
<li>"Easier to ask forgiveness than permission" (EAFP): try the operation and handle the exception, rather than checking everything first.</li></ul>`,
      TRY(`
names = ["ada", "linus", "grace"]
scores = [95, 88, 91]

# Not Pythonic
for i in range(len(names)):
    print(i, names[i].title(), scores[i])

# Pythonic
for i, (name, score) in enumerate(zip(names, scores)):
    print(i, name.title(), score)

best = max(zip(scores, names))[1]
config = {"debug": True}
debug = config.get("debug", False)       # instead of: if "debug" in config: ...
print(best, debug)`),
    ],
  },
  {
    id: 'py-mistakes', title: 'Python Common Mistakes',
    body: [
      `<ul><li>Mutable default arguments (<code>def f(x=[])</code>).</li>
<li>Modifying a list while iterating over it.</li>
<li>Late binding in closures: lambdas created in a loop all see the last value.</li>
<li><code>is</code> vs <code>==</code> (<code>is</code> checks identity).</li>
<li>Shallow copies of nested lists (<code>[[0] * 3] * 3</code> repeats the same inner list).</li>
<li>Integer division surprises: <code>/</code> always returns a float, <code>//</code> floors.</li>
<li>Shadowing built-ins: naming a variable <code>list</code>, <code>str</code>, <code>id</code> or <code>input</code>.</li></ul>`,
      TRY(`
grid = [[0] * 3] * 3
grid[0][0] = 1
print(grid)                               # every row changed: same inner list!
grid = [[0] * 3 for _ in range(3)]
grid[0][0] = 1
print(grid)

funcs = [lambda: i for i in range(3)]
print([f() for f in funcs])               # [2, 2, 2]: late binding
funcs = [lambda i=i: i for i in range(3)]
print([f() for f in funcs])               # [0, 1, 2]

nums = [1, 2, 3, 4]
for n in nums[:]:                         # iterate over a copy when removing
    if n % 2 == 0:
        nums.remove(n)
print(nums, 7 / 2, 7 // 2)`),
    ],
  },
  {
    id: 'py-performance', title: 'Python Performance',
    body: [
      `<ul><li><b>Measure first</b>: <code>timeit</code>, <code>cProfile</code>, <code>time.perf_counter()</code>.</li>
<li>Choose the right data structure: <code>set</code>/<code>dict</code> lookups are O(1), list searches are O(n); <code>deque</code> for queues.</li>
<li>Use built-ins and the standard library (written in C): <code>sum</code>, <code>sorted</code>, <code>"".join</code>, <code>collections</code>, <code>itertools</code>.</li>
<li>Generators for large data; <code>functools.cache</code> for repeated pure computations.</li>
<li>NumPy and pandas for numerical work; multiprocessing for CPU-bound work.</li></ul>`,
      TRY(`
import timeit

items = list(range(10_000))
item_set = set(items)
print("list lookup:", round(timeit.timeit(lambda: 9_999 in items, number=1_000), 4), "s")
print("set lookup: ", round(timeit.timeit(lambda: 9_999 in item_set, number=1_000), 4), "s")

def concat():
    s = ""
    for i in range(1_000):
        s += str(i)
    return s
print("+= concat:", round(timeit.timeit(concat, number=100), 4), "s")
print("join:     ", round(timeit.timeit(lambda: "".join(str(i) for i in range(1_000)), number=100), 4), "s")`),
    ],
  },
  {
    id: 'py-versions', title: 'Python Versions',
    body: [
      `<table><tr><th>Version</th><th>Main features</th></tr>
<tr><td>3.6</td><td>f-strings, underscores in numbers, variable annotations</td></tr>
<tr><td>3.7</td><td>Dataclasses, dicts keep insertion order (guaranteed), <code>breakpoint()</code></td></tr>
<tr><td>3.8</td><td>Walrus <code>:=</code>, positional-only parameters <code>/</code>, <code>f"{x=}"</code></td></tr>
<tr><td>3.9</td><td>Dict merge <code>|</code>, <code>list[int]</code> generics, <code>removeprefix</code>, <code>zoneinfo</code></td></tr>
<tr><td>3.10</td><td><code>match</code> pattern matching, <code>int | None</code> unions, better error messages</td></tr>
<tr><td>3.11</td><td>10–60% faster, <code>ExceptionGroup</code> and <code>except*</code>, <code>TaskGroup</code>, <code>tomllib</code>, <code>StrEnum</code></td></tr>
<tr><td>3.12</td><td><code>type</code> statement and <code>def f[T]()</code> generics, more flexible f-strings, <code>itertools.batched</code></td></tr>
<tr><td>3.13</td><td>New interactive REPL, experimental free-threaded build (no GIL), experimental JIT</td></tr>
<tr><td>3.14</td><td>Template strings (t-strings), deferred evaluation of annotations, officially supported free-threading</td></tr></table>`,
      TRY(`
import sys
print(sys.version_info[:2])
match sys.version_info:
    case (3, minor, *_) if minor >= 12:
        print("Supports the type statement and new generic syntax")
    case _:
        print("Older Python 3")`),
    ],
  },
]);

addDocs('python', 'Python References', [
  {
    id: 'py-ref-builtins', title: 'Built-in Functions Reference',
    body: [
      `<table><tr><th>Function</th><th>Description</th></tr>
<tr><td><code>print()</code>, <code>input()</code>, <code>open()</code></td><td>Input/output</td></tr>
<tr><td><code>len()</code>, <code>range()</code>, <code>enumerate()</code>, <code>zip()</code>, <code>reversed()</code>, <code>sorted()</code></td><td>Sequences and iteration</td></tr>
<tr><td><code>sum()</code>, <code>min()</code>, <code>max()</code>, <code>abs()</code>, <code>round()</code>, <code>pow()</code>, <code>divmod()</code></td><td>Numbers</td></tr>
<tr><td><code>any()</code>, <code>all()</code>, <code>map()</code>, <code>filter()</code>, <code>iter()</code>, <code>next()</code></td><td>Functional helpers</td></tr>
<tr><td><code>int()</code>, <code>float()</code>, <code>str()</code>, <code>bool()</code>, <code>list()</code>, <code>tuple()</code>, <code>set()</code>, <code>dict()</code>, <code>bytes()</code></td><td>Constructors / conversion</td></tr>
<tr><td><code>type()</code>, <code>isinstance()</code>, <code>issubclass()</code>, <code>id()</code>, <code>hash()</code></td><td>Types and identity</td></tr>
<tr><td><code>getattr()</code>, <code>setattr()</code>, <code>hasattr()</code>, <code>delattr()</code>, <code>vars()</code>, <code>dir()</code></td><td>Attributes and introspection</td></tr>
<tr><td><code>chr()</code>, <code>ord()</code>, <code>bin()</code>, <code>hex()</code>, <code>oct()</code>, <code>format()</code>, <code>repr()</code></td><td>Characters and formatting</td></tr>
<tr><td><code>help()</code>, <code>breakpoint()</code>, <code>callable()</code>, <code>globals()</code>, <code>locals()</code></td><td>Utilities</td></tr></table>`,
      TRY(`
print(ord("A"), chr(97), bin(10), hex(255), divmod(17, 5))
print(any(x > 3 for x in [1, 5]), all([]), callable(len))
print(getattr("text", "upper")(), hasattr([], "append"), round(3.14159, 2))`),
    ],
  },
  {
    id: 'py-ref-methods', title: 'List, Dict & Set Methods Reference',
    body: [
      `<h2>List</h2>
<p><code>append</code>, <code>extend</code>, <code>insert</code>, <code>remove</code>, <code>pop</code>, <code>clear</code>, <code>index</code>, <code>count</code>, <code>sort</code>, <code>reverse</code>, <code>copy</code></p>
<h2>Dictionary</h2>
<p><code>get</code>, <code>keys</code>, <code>values</code>, <code>items</code>, <code>update</code>, <code>pop</code>, <code>popitem</code>, <code>setdefault</code>, <code>clear</code>, <code>copy</code>, <code>fromkeys</code>; operators <code>|</code> and <code>|=</code></p>
<h2>Set</h2>
<p><code>add</code>, <code>update</code>, <code>remove</code>, <code>discard</code>, <code>pop</code>, <code>clear</code>, <code>union</code> (<code>|</code>), <code>intersection</code> (<code>&amp;</code>), <code>difference</code> (<code>-</code>), <code>symmetric_difference</code> (<code>^</code>), <code>issubset</code>, <code>issuperset</code>, <code>isdisjoint</code></p>
<h2>String</h2>
<p><code>upper</code>, <code>lower</code>, <code>title</code>, <code>strip</code>, <code>split</code>, <code>join</code>, <code>replace</code>, <code>find</code>, <code>index</code>, <code>count</code>, <code>startswith</code>, <code>endswith</code>, <code>isdigit</code>, <code>isalpha</code>, <code>zfill</code>, <code>format</code>, <code>encode</code>, <code>removeprefix</code>, <code>removesuffix</code></p>`,
      TRY(`
print(dict.fromkeys(["a", "b"], 0), {"x": 1}.popitem())
s = {1, 2}; s.update([3, 4]); print(s, s.issuperset({1, 2}))
print("café".encode("utf-8"), b"caf\\xc3\\xa9".decode("utf-8"))`),
    ],
  },
  {
    id: 'py-ref-exceptions', title: 'Built-in Exceptions Reference',
    body: [
      `<table><tr><th>Exception</th><th>Raised when</th></tr>
<tr><td><code>SyntaxError</code> / <code>IndentationError</code></td><td>The code can't be parsed</td></tr>
<tr><td><code>NameError</code></td><td>A name isn't defined</td></tr>
<tr><td><code>TypeError</code></td><td>An operation gets the wrong type (<code>"a" + 1</code>)</td></tr>
<tr><td><code>ValueError</code></td><td>Right type, wrong value (<code>int("x")</code>)</td></tr>
<tr><td><code>KeyError</code> / <code>IndexError</code></td><td>Missing dict key / list index out of range</td></tr>
<tr><td><code>AttributeError</code></td><td>The object has no such attribute</td></tr>
<tr><td><code>ZeroDivisionError</code></td><td>Division or modulo by zero</td></tr>
<tr><td><code>FileNotFoundError</code>, <code>PermissionError</code> (subclasses of <code>OSError</code>)</td><td>File system problems</td></tr>
<tr><td><code>ImportError</code> / <code>ModuleNotFoundError</code></td><td>An import fails</td></tr>
<tr><td><code>StopIteration</code></td><td>An iterator is exhausted</td></tr>
<tr><td><code>RecursionError</code></td><td>Maximum recursion depth exceeded</td></tr>
<tr><td><code>TimeoutError</code>, <code>KeyboardInterrupt</code>, <code>NotImplementedError</code>, <code>AssertionError</code></td><td>Other common cases</td></tr></table>
<p>All built-in exceptions inherit from <code>BaseException</code>; normal errors inherit from <code>Exception</code>.</p>`,
      TRY(`
tests = [lambda: 1 / 0, lambda: [][1], lambda: {}["k"], lambda: int("x"), lambda: None.upper(), lambda: "a" + 1]
for t in tests:
    try:
        t()
    except Exception as e:
        print(f"{type(e).__name__:<18} {e}")
print(ZeroDivisionError.__mro__[1].__name__, issubclass(FileNotFoundError, OSError))`),
    ],
  },
]);
