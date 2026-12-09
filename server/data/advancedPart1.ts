import type { LessonSeed } from './lessonTypes.ts';

export const ADVANCED_PART_1: LessonSeed[] = [
  {
    slug: 'advanced-oop',
    moduleSlug: 'python-internals',
    moduleTitle: 'Advanced OOP & Metaprogramming',
    title: 'Advanced OOP (Dataclasses, Slots & Protocols)',
    topicCategory: 'oop',
    orderIndex: 1,
    durationMinutes: 22,
    xpReward: 45,
    explanation:
      'Modern Python OOP eliminates repetitive boilerplate with `@dataclass`, cuts per-instance RAM usage with `__slots__` / `slots=True`, and supports clean structural typing via `typing.Protocol`.',
    realLifeExample:
      'Modeling millions of telemetry events or immutable API DTOs with `@dataclass(frozen=True, slots=True)` saves gigabytes of memory and prevents accidental mutation.',
    codeExample: `from dataclasses import dataclass\n\n@dataclass(frozen=True, slots=True)\nclass LessonProgress:\n    lesson_id: str\n    xp: int\n    completed: bool = True\n\np = LessonProgress("py-101", 50)\nprint(p)`,
    expectedOutput: `LessonProgress(lesson_id='py-101', xp=50, completed=True)`,
    stepByStep: [
      '`@dataclass` auto-generates `__init__`, `__repr__`, and `__eq__`.',
      '`frozen=True` blocks mutation; `slots=True` eliminates per-instance `__dict__`.',
    ],
    practicePrompt: 'Create a `@dataclass` `CourseCard(title: str, lessons: int)` and print whether two identical instances are `==`.',
    practiceStarterCode: `from dataclasses import dataclass\n`,
    practiceSolution: `from dataclasses import dataclass\n@dataclass\nclass CourseCard:\n    title: str\n    lessons: int\nprint(CourseCard("Python", 20) == CourseCard("Python", 20))`,
    richContent: {
      learningObjectives: [
        'Eliminate boilerplate `__init__`, `__repr__`, and `__eq__` cleanly using `@dataclass`.',
        'Enforce immutability with `frozen=True` and reduce per-object RAM via `slots=True`.',
        'Define flexible duck-typed static contracts cleanly using `typing.Protocol`.',
      ],
      whyImportant:
        'Dataclasses and Protocols deliver clean, low-memory, type-safe domain models without rigid inheritance trees.',
      detailedOverview: [
        'What is Advanced OOP in modern Python? Standard classes store attributes in a per-instance `__dict__` hash table and force you to manually write `__init__`, `__repr__`, and `__eq__`. Python 3.7+ `@dataclass` generates those methods cleanly from type-annotated fields, while `__slots__` replaces the dynamic `__dict__` with fixed C-level memory slots.',
        'How does it work internally? Every normal Python instance allocates a `dict` (~100+ bytes overhead) just to map attribute names. Setting `slots=True` (Python 3.10+) reserves fixed offsets directly on the object struct, cutting memory footprint by 40–60% and speeding up attribute reads.',
        'Advantages, limitations, and `Protocol`: `@dataclass(frozen=True)` makes instances immutable and hashable (usable in sets/dict keys). The trade-off with `slots=True` is you cannot attach arbitrary new attributes dynamically at runtime. Meanwhile, `typing.Protocol` defines static duck-typed contracts without requiring inheritance.',
      ],
      syntaxGuide: {
        syntax: `from dataclasses import dataclass, field\n\n@dataclass(frozen=True, slots=True)\nclass Record:\n    id: str\n    tags: tuple[str, ...] = ()\n    items: list[int] = field(default_factory=list)`,
        structureNotes:
          'Mutable defaults like `list` inside a dataclass MUST use `field(default_factory=list)`—Python rejects bare `items: list = []` with `ValueError`.',
        breakdown: [
          { token: '@dataclass', meaning: 'Auto-generates `__init__`, `__repr__`, `__eq__`.' },
          { token: 'frozen=True', meaning: 'Makes fields read-only and generates `__hash__`.' },
          { token: 'slots=True', meaning: 'Eliminates per-instance `__dict__` to reduce RAM.' },
          { token: 'field(default_factory=...)', meaning: 'Safely allocates a new mutable default per instance.' },
        ],
        variations: [
          '`@dataclass(order=True)` generates `<`, `<=`, `>`, `>=` comparisons automatically.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Dataclass Equality, Ordering & Repr',
          levelLabel: 'Basic Understanding',
          code: `from dataclasses import dataclass\n\n@dataclass(order=True)\nclass Score:\n    points: int\n    user: str\n\ns1, s2 = Score(95, "Asha"), Score(88, "Dev")\nprint("Sorted:", sorted([s2, s1]))`,
          expectedOutput: `Sorted: [Score(points=88, user='Dev'), Score(points=95, user='Asha')]`,
          lineByLine: [
            '`order=True` compares fields left-to-right (`points` first, then `user`).',
          ],
        },
        {
          title: 'Example 2: Safe Mutable Defaults with field(default_factory)',
          levelLabel: 'Practical Application',
          code: `from dataclasses import dataclass, field\n\n@dataclass\nclass Playlist:\n    name: str\n    tracks: list[str] = field(default_factory=list)\n\np1, p2 = Playlist("Chill"), Playlist("Focus")\np1.tracks.append("Track 1")\nprint(p1.tracks, p2.tracks)`,
          expectedOutput: `['Track 1'] []`,
          lineByLine: [
            '`default_factory=list` guarantees `p1` and `p2` receive distinct lists.',
          ],
        },
        {
          title: 'Example 3: Structural Typing with typing.Protocol',
          levelLabel: 'Real-World Scenario',
          code: `from typing import Protocol\n\nclass Renderable(Protocol):\n    def render(self) -> str: ...\n\nclass Badge:\n    def render(self) -> str: return "[Badge: Python]"\n\ndef show(item: Renderable) -> None:\n    print(item.render())\n\nshow(Badge())`,
          expectedOutput: `[Badge: Python]`,
          lineByLine: [
            '`Badge` never inherits from `Renderable`, yet satisfies the static `Protocol` contract.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'API Data Models & Events', description: 'Immutable `@dataclass(frozen=True)` messages across services.' },
        { title: 'High-Volume Objects', description: '`slots=True` for millions of graph nodes or telemetry points.' },
      ],
      commonMistakes: [
        {
          title: 'Assigning a Bare Mutable Default in Dataclass',
          errorType: 'ValueError',
          incorrectCode: `from dataclasses import dataclass\n@dataclass\nclass Bag:\n    items: list = []`,
          whyIncorrect: 'Dataclasses intentionally reject mutable defaults to prevent shared-state bugs.',
          correctedCode: `from dataclasses import dataclass, field\n@dataclass\nclass Bag:\n    items: list = field(default_factory=list)\nprint(Bag())`,
          explanation: 'Use `field(default_factory=list)`.',
        },
      ],
      bestPractices: [
        'Use `@dataclass(frozen=True, slots=True)` for value objects and configuration DTOs.',
        'Prefer `Protocol` over deep inheritance when only a method signature matters.',
      ],
      tipsAndTricks: [
        'Use `dataclasses.replace(obj, field=new_val)` to derive a modified copy from a `frozen=True` dataclass.',
      ],
      warningsAndLimitations: [
        'Direct mutable defaults like `tags: list[str] = []` fail at class definition—always write `field(default_factory=list)`.',
      ],
      exercises: [
        {
          type: 'Write Code',
          difficulty: 'Medium',
          question: 'Create a `@dataclass(frozen=True)` `Point(x: int, y: int)` and demonstrate storing two points inside a `set`.',
          codeTemplate: `from dataclasses import dataclass\n@dataclass(frozen=True)\nclass Point:\n    x: int\n    y: int`,
          hint: 'Frozen dataclasses are hashable automatically.',
          solution: `from dataclasses import dataclass\n@dataclass(frozen=True)\nclass Point:\n    x: int\n    y: int\ns = {Point(1, 2), Point(1, 2), Point(3, 4)}\nprint(len(s))`,
          explanation: 'Frozen dataclasses are hashable, so duplicates collapse in a `set` (`len == 2`).',
        },
        {
          type: 'MCQ',
          difficulty: 'Easy',
          question: 'Which option lets each `@dataclass` instance start with an independent empty list?',
          options: ['items: list = []', 'items: list = field(default_factory=list)', 'items: list = list()', '@dataclass(mutable=True)'],
          correctOptionIndex: 1,
          hint: 'Import `field` from `dataclasses`.',
          solution: 'items: list = field(default_factory=list)',
          explanation: '`field(default_factory=list)` calls `list()` freshly per instance.',
        },
      ],
      summary: {
        revisionNotes: [
          '`@dataclass` auto-generates `__init__`, `__repr__`, and `__eq__` from annotated fields.',
          '`frozen=True` blocks mutation (and makes instances hashable); `slots=True` cuts object memory overhead.',
          '`typing.Protocol` checks method/attribute shape structurally without requiring subclasses.',
        ],
        keySyntax: ['@dataclass(frozen=True, slots=True)', 'items: list[str] = field(default_factory=list)'],
      },
    },
    quiz: [
      {
        prompt: 'What does `@dataclass(frozen=True)` enforce?',
        options: [
          'Instances cannot have attributes mutated after creation',
          'The class runs asynchronously',
          'Subclasses are forbidden',
          'Fields become private',
        ],
        correctOptionIndex: 0,
        explanation: 'frozen=True raises FrozenInstanceError on attribute assignment.',
      },
      {
        prompt: 'What does setting `slots=True` on a dataclass eliminate for each instance?',
        options: ['The class name', 'The per-instance `__dict__` dictionary', 'All methods', 'Type hints'],
        correctOptionIndex: 1,
        explanation: '`__slots__` replaces per-instance hash tables with fixed memory offsets.',
      },
    ],
  },
  {
    slug: 'advanced-decorators',
    moduleSlug: 'python-internals',
    moduleTitle: 'Advanced OOP & Metaprogramming',
    title: 'Advanced Decorators (Parameterized & Caching)',
    topicCategory: 'advanced_concepts',
    orderIndex: 2,
    durationMinutes: 22,
    xpReward: 45,
    explanation:
      'Parameterized decorators add a configuration factory around a decorator (`def retry(times): def decorator(fn): def wrapper(...)`), while `@functools.lru_cache` / `@cache` memoize expensive pure function calls.',
    realLifeExample:
      'Retrying transient API failures with `@retry(attempts=3)` or caching expensive dynamic-programming computations.',
    codeExample: `from functools import wraps, lru_cache\n\ndef repeat(times):\n    def decorator(fn):\n        @wraps(fn)\n        def wrapper(*args, **kwargs):\n            return [fn(*args, **kwargs) for _ in range(times)]\n        return wrapper\n    return decorator\n\n@repeat(3)\ndef ping():\n    return "pong"\n\n@lru_cache(maxsize=64)\ndef fib(n):\n    return n if n < 2 else fib(n - 1) + fib(n - 2)\n\nprint(ping())\nprint("fib(20):", fib(20))`,
    expectedOutput: `['pong', 'pong', 'pong']\nfib(20): 6765`,
    stepByStep: [
      '`repeat(3)` executes first and returns `decorator`, which then wraps `ping`.',
      '`@lru_cache` stores previous `(n)` results in a dict so `fib(20)` runs in O(n) time.',
    ],
    practicePrompt: 'Apply `@lru_cache` to a recursive Fibonacci function and print `fib(15)`.',
    practiceStarterCode: `from functools import lru_cache\n`,
    practiceSolution: `from functools import lru_cache\n@lru_cache(maxsize=None)\ndef fib(n): return n if n < 2 else fib(n-1) + fib(n-2)\nprint(fib(15))`,
    richContent: {
      learningObjectives: [
        'Author 3-layer parameterized decorator factories (`factory(arg) -> decorator(fn) -> wrapper`).',
        'Track state cleanly across calls via `nonlocal` closures or callable decorator classes.',
        'Memoize deterministic functions safely using bounded `@functools.lru_cache`.',
      ],
      whyImportant:
        'Parameterized decorators (`@retry`, `@rate_limit`, `@route`) and caching power resilient API clients and high-performance services.',
      detailedOverview: [
        'How do parameterized decorators work internally? A normal decorator `@dec` calls `dec(fn)`. When you write `@retry(max_tries=3)`, Python FIRST evaluates `retry(max_tries=3)` to obtain an actual decorator function, and THEN passes `fn` to that returned decorator (`fn = retry(3)(fn)`). That requires 3 nested scopes: Factory -> Decorator -> Wrapper.',
        'What are class-based decorators and stateful closures? A wrapper closure can hold `nonlocal count` or a class with `__call__` can track call counts, rate limits, or cache hits cleanly.',
        'Limitations of `@lru_cache`: All arguments to an `@lru_cache` function MUST be hashable (so `list` or `dict` arguments raise `TypeError: unhashable type`), and you should never cache functions that depend on live timestamps or side effects.',
      ],
      syntaxGuide: {
        syntax: `from functools import wraps\n\ndef factory(param):\n    def decorator(fn):\n        @wraps(fn)\n        def wrapper(*args, **kwargs):\n            return fn(*args, **kwargs)\n        return wrapper\n    return decorator`,
        structureNotes:
          'Every `@factory(arg)` decorator is equivalent to `fn = factory(arg)(fn)`.',
        breakdown: [
          { token: 'factory(param)', meaning: 'Captures configuration in a closure and returns `decorator`.' },
          { token: '@lru_cache(maxsize=128)', meaning: 'Least-Recently-Used bounded memoization cache.' },
        ],
        variations: [
          'Optional-argument decorator pattern supporting both `@dec` and `@dec(arg=...)`.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Parameterized Retry Decorator',
          levelLabel: 'Basic Understanding',
          code: `from functools import wraps\n\ndef retry(max_attempts=3):\n    def decorator(fn):\n        @wraps(fn)\n        def wrapper(*args, **kwargs):\n            for attempt in range(1, max_attempts + 1):\n                try:\n                    return fn(*args, **kwargs)\n                except RuntimeError as e:\n                    if attempt == max_attempts: raise\n                    print(f"Attempt {attempt} failed: {e}")\n        return wrapper\n    return decorator\n\ncalls = 0\n@retry(max_attempts=3)\ndef unstable():\n    global calls; calls += 1\n    if calls < 3: raise RuntimeError("busy")\n    return "Succeeded on try 3"\n\nprint(unstable())`,
          expectedOutput: `Attempt 1 failed: busy\nAttempt 2 failed: busy\nSucceeded on try 3`,
          lineByLine: [
            'Loops up to `max_attempts`, re-raising only if the final attempt fails.',
          ],
        },
        {
          title: 'Example 2: Stateful Call Counter Using nonlocal',
          levelLabel: 'Practical Application',
          code: `from functools import wraps\n\ndef count_calls(fn):\n    calls = 0\n    @wraps(fn)\n    def wrapper(*args, **kwargs):\n        nonlocal calls\n        calls += 1\n        wrapper.calls = calls\n        return fn(*args, **kwargs)\n    wrapper.calls = 0\n    return wrapper\n\n@count_calls\ndef greet(n): return f"Hi {n}"\n\ngreet("A"); greet("B")\nprint("Total calls:", greet.calls)`,
          expectedOutput: `Total calls: 2`,
          lineByLine: [
            '`nonlocal calls` lets the inner wrapper increment the enclosing counter.',
          ],
        },
        {
          title: 'Example 3: Bounded Memoization with Cache Stats',
          levelLabel: 'Real-World Scenario',
          code: `from functools import lru_cache\n\n@lru_cache(maxsize=128)\ndef compute_tax(amount, rate_pct):\n    return round(amount * rate_pct / 100, 2)\n\nprint(compute_tax(500, 18))\nprint(compute_tax(500, 18))\nprint("Hits:", compute_tax.cache_info().hits)`,
          expectedOutput: `90.0\n90.0\nHits: 1`,
          lineByLine: [
            'The second call with `(500, 18)` hits the LRU cache without re-computing.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Resilient Microservices', description: 'Retry/backoff, circuit breakers, and rate limiting.' },
        { title: 'Memoization', description: 'Speeding up recursive DP and expensive config parsing.' },
      ],
      commonMistakes: [
        {
          title: 'Passing Unhashable Lists to @lru_cache',
          errorType: 'TypeError',
          incorrectCode: `from functools import lru_cache\n@lru_cache\ndef total(nums): return sum(nums)\ntotal([1, 2, 3])`,
          whyIncorrect: '`lru_cache` uses arguments as dictionary keys, and lists are unhashable.',
          correctedCode: `from functools import lru_cache\n@lru_cache\ndef total(nums): return sum(nums)\nprint(total((1, 2, 3)))`,
          explanation: 'Pass a `tuple` `(1, 2, 3)` instead of a `list`.',
        },
      ],
      bestPractices: [
        'Always bound caches (`maxsize=128` or `1024`) on long-running servers to prevent unbounded RAM growth.',
        'Use `fn.cache_clear()` in tests or after configuration reloads when stale cached values must reset.',
      ],
      tipsAndTricks: [
        'Always use `@wraps(fn)` in parameterized wrappers too so `__name__`, `__doc__`, and `__wrapped__` stay intact.',
      ],
      warningsAndLimitations: [
        'Arguments passed to `@lru_cache` functions must be hashable—pass `tuple` rather than `list` or `dict`.',
      ],
      exercises: [
        {
          type: 'Write Code',
          difficulty: 'Medium',
          question: 'Write a parameterized `@prefix(tag)` decorator that prepends `f"[{tag}] "` to string return values.',
          codeTemplate: `from functools import wraps\ndef prefix(tag):\n    def dec(fn):\n        @wraps(fn)\n        def wrap(*a, **kw):\n            return f"[{tag}] {fn(*a, **kw)}"\n        return wrap\n    return dec`,
          hint: 'Factory returns decorator, decorator returns `@wraps(fn)` wrapper.',
          solution: `from functools import wraps\ndef prefix(tag):\n    def dec(fn):\n        @wraps(fn)\n        def wrap(*a, **kw):\n            return f"[{tag}] {fn(*a, **kw)}"\n        return wrap\n    return dec\n@prefix("INFO")\ndef msg(): return "Ready"\nprint(msg())`,
          explanation: 'Prints `[INFO] Ready`.',
        },
        {
          type: 'MCQ',
          difficulty: 'Medium',
          question: 'Why does `@lru_cache` raise `TypeError` when called with a `list` argument?',
          options: ['Lists have unknown length', 'Dictionary cache keys must be hashable', 'Lists cannot be indexed inside decorators', 'Only integers are cached'],
          correctOptionIndex: 1,
          hint: 'Think how cache stores `(args)` keys.',
          solution: 'Dictionary cache keys must be hashable',
          explanation: '`lru_cache` hashes arguments into an internal lookup dict; unhashable `list`/`dict` fails hashing.',
        },
      ],
      summary: {
        revisionNotes: [
          'Parameterized decorators evaluate `factory(arg)` first, returning a standard decorator.',
          'Closures use `nonlocal` cleanly for per-function state tracking.',
          'Bound `@lru_cache(maxsize=...)` caches pure hashable inputs cleanly.',
        ],
        keySyntax: ['@lru_cache(maxsize=128)', 'def factory(cfg):\n    def dec(fn):\n        ...'],
      },
    },
    quiz: [
      {
        prompt: 'How many nested function layers does a decorator taking arguments like `@retry(3)` typically have?',
        options: ['1', '2', '3', '4'],
        correctOptionIndex: 2,
        explanation: 'Factory(args) -> Decorator(fn) -> Wrapper(*args, **kwargs) = 3 levels.',
      },
      {
        prompt: 'Why should long-running servers avoid setting `@lru_cache(maxsize=None)` on user-specific inputs?',
        options: ['SyntaxError', 'Cache grows forever until out-of-memory', 'Disables threads', 'Slows down imports'],
        correctOptionIndex: 1,
        explanation: 'Unbounded caches retain every distinct argument tuple indefinitely, leaking memory.',
      },
    ],
  },
  {
    slug: 'context-managers',
    moduleSlug: 'python-internals',
    moduleTitle: 'Advanced OOP & Metaprogramming',
    title: 'Context Managers',
    topicCategory: 'advanced_concepts',
    orderIndex: 3,
    durationMinutes: 20,
    xpReward: 40,
    explanation:
      'Context managers guarantee paired resource acquisition and cleanup around a `with` block—closing files, releasing locks, or rolling back database transactions even when exceptions occur.',
    realLifeExample:
      'Entering a room and automatically turning off the lights when you step out, whether you walked out calmly or rushed out in an emergency.',
    codeExample: `from contextlib import contextmanager\nimport time\n\n@contextmanager\ndef timer(label):\n    start = time.perf_counter()\n    try:\n        yield\n    finally:\n        elapsed = (time.perf_counter() - start) * 1000\n        print(f"{label}: {elapsed >= 0}")\n\nwith timer("Sum 10k"):\n    total = sum(range(10_000))\n    print("Total:", total)`,
    expectedOutput: `Total: 49995000\nSum 10k: True`,
    stepByStep: [
      'Code before `yield` runs on entering `with`.',
      'Code inside `finally:` ALWAYS runs on exiting `with`.',
    ],
    practicePrompt: 'Write a `@contextmanager` `step(name)` that prints `"Start <name>"` and `"End <name>"`.',
    practiceStarterCode: `from contextlib import contextmanager\n`,
    practiceSolution: `from contextlib import contextmanager\n@contextmanager\ndef step(name):\n    print("Start", name)\n    try:\n        yield\n    finally:\n        print("End", name)\nwith step("build"):\n    print("Working...")`,
    richContent: {
      learningObjectives: [
        'Implement custom context managers using `__enter__` / `__exit__` and `@contextlib.contextmanager`.',
        'Guarantee deterministic cleanup with `try ... finally:` around `yield`.',
        'Use utilities like `contextlib.suppress` and `contextlib.ExitStack` cleanly.',
      ],
      whyImportant:
        'Context managers guarantee connections, files, database transactions, and locks are released safely even if exceptions abort execution.',
      detailedOverview: [
        'What is a context manager? A context manager implements Python’s `with` protocol (`__enter__` and `__exit__`) to run deterministic setup before a block and deterministic teardown after the block exits.',
        'How does it work internally? On `with expr as var:`, Python calls `expr.__enter__()` and binds its return value to `var`. When the block finishes—normally OR via exception/`return`—Python guarantees `expr.__exit__(exc_type, exc_val, exc_tb)` is invoked. Returning `True` from `__exit__` suppresses the exception; returning `False`/`None` lets it propagate.',
        'Why use `@contextlib.contextmanager`? It lets you write a context manager as a simple generator function: everything before `yield` is `__enter__`, and everything inside `finally:` after `yield` is `__exit__`.',
      ],
      syntaxGuide: {
        syntax: `class Managed:\n    def __enter__(self): return resource\n    def __exit__(self, exc_type, exc_val, exc_tb): cleanup()\n\n# Or via @contextmanager:\n@contextmanager\ndef managed():\n    res = acquire()\n    try: yield res\n    finally: release(res)`,
        structureNotes:
          'Always wrap `yield` inside `try ... finally:` in `@contextmanager` so cleanup still runs if the caller’s `with` block raises an exception!',
        breakdown: [
          { token: '__enter__', meaning: 'Setup hook whose return value binds to `as var`.' },
          { token: '__exit__', meaning: 'Teardown hook receiving exception info `(type, val, tb)` if one occurred.' },
          { token: 'contextlib.ExitStack', meaning: 'Manages a dynamic number of context managers cleanly.' },
        ],
        variations: [
          'Multiple context managers in one `with`: `with open("a") as f1, open("b") as f2:`.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Class-Based Transaction Context Manager',
          levelLabel: 'Basic Understanding',
          code: `class Transaction:\n    def __enter__(self):\n        print("BEGIN TRANSACTION")\n        return self\n    def __exit__(self, exc_type, exc_val, exc_tb):\n        print("ROLLBACK" if exc_type else "COMMIT")\n        return False\n\nwith Transaction():\n    print("INSERT user")`,
          expectedOutput: `BEGIN TRANSACTION\nINSERT user\nCOMMIT`,
          lineByLine: [
            '`exc_type` is `None` on normal exit, triggering `"COMMIT"`.',
          ],
        },
        {
          title: 'Example 2: Automatic Rollback on Error',
          levelLabel: 'Practical Application',
          code: `class Transaction:\n    def __enter__(self): print("BEGIN"); return self\n    def __exit__(self, exc_type, *_): print("ROLLBACK" if exc_type else "COMMIT"); return False\n\ntry:\n    with Transaction():\n        raise ValueError("Invalid row")\nexcept ValueError as e:\n    print("Caller caught:", e)`,
          expectedOutput: `BEGIN\nROLLBACK\nCaller caught: Invalid row`,
          lineByLine: [
            '`__exit__` rolls back cleanly and `return False` lets `ValueError` propagate to caller.',
          ],
        },
        {
          title: 'Example 3: Dynamic Multi-Resource Management with ExitStack',
          levelLabel: 'Real-World Scenario',
          code: `from contextlib import ExitStack, contextmanager\n\n@contextmanager\ndef resource(name):\n    print(f"Open {name}")\n    try: yield name\n    finally: print(f"Close {name}")\n\nwith ExitStack() as stack:\n    opened = [stack.enter_context(resource(r)) for r in ("DB", "Cache")]\n    print("Using:", opened)`,
          expectedOutput: `Open DB\nOpen Cache\nUsing: ['DB', 'Cache']\nClose Cache\nClose DB`,
          lineByLine: [
            '`ExitStack` closes registered resources in reverse LIFO order automatically.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Database Transactions & Locks', description: '`sqlite3`, `psycopg`, `threading.Lock()` all use `with`.' },
        { title: 'Test Helpers', description: '`pytest.raises(ValueError)` and `contextlib.redirect_stdout`.' },
      ],
      commonMistakes: [
        {
          title: 'Missing try/finally Around yield in @contextmanager',
          errorType: 'Resource Leak',
          incorrectCode: `@contextmanager\ndef bad():\n    print("Open")\n    yield\n    print("Close")  # skipped if body raises!`,
          whyIncorrect: 'Exceptions raised inside `with` skip lines after `yield` unless guarded by `finally:`.',
          correctedCode: `@contextmanager\ndef good():\n    print("Open")\n    try: yield\n    finally: print("Close")\nwith good(): print("Work")`,
          explanation: 'Always wrap `yield` in `try ... finally:`.',
        },
      ],
      bestPractices: [
        'Use `with` for every file, lock, socket, DB connection, and temporary directory.',
        'Use `contextlib.ExitStack` when managing a variable number of dynamic resources.',
      ],
      tipsAndTricks: [
        'Capture printed stdout cleanly in tests with `contextlib.redirect_stdout(io.StringIO())`.',
      ],
      warningsAndLimitations: [
        'Returning `True` from `__exit__` suppresses ANY exception raised inside the `with` body—only return `True` when intentionally handling specific errors.',
      ],
      exercises: [
        {
          type: 'Write Code',
          difficulty: 'Medium',
          question: 'Use `contextlib.suppress(KeyError)` to safely delete a missing key `"x"` from `d = {"a": 1}` without crashing.',
          codeTemplate: `from contextlib import suppress\nd = {"a": 1}\nwith suppress(KeyError):\n    del d["x"]`,
          hint: 'Wrap `del d["x"]` inside `with suppress(KeyError):`.',
          solution: `from contextlib import suppress\nd = {"a": 1}\nwith suppress(KeyError):\n    del d["x"]\nprint(d)`,
          explanation: '`suppress` cleanly ignores specified expected exceptions.',
        },
        {
          type: 'MCQ',
          difficulty: 'Medium',
          question: 'In `@contextmanager`, why should `yield` ALWAYS sit inside `try: yield finally: cleanup()`?',
          options: ['Improves CPU speed', 'So cleanup runs even if caller raises inside the `with` block', 'Allows multiple values yielded', 'Required by Syntax'],
          correctOptionIndex: 1,
          hint: 'What happens if the `with` body raises an error?',
          solution: 'So cleanup runs even if caller raises inside the `with` block',
          explanation: 'Exceptions propagate into `yield`; `finally:` guarantees cleanup executes regardless.',
        },
      ],
      summary: {
        revisionNotes: [
          '`with` invokes `__enter__()` on entry and guarantees `__exit__()` on exit (even on exceptions).',
          '`@contextmanager` turns a `try/yield/finally` generator into a `with` resource manager.',
          '`ExitStack` manages a variable number of resources in LIFO teardown order.',
        ],
        keySyntax: ['@contextmanager\ndef res():\n    try: yield val\n    finally: cleanup()'],
      },
    },
    quiz: [
      {
        prompt: 'Which two special methods define a class-based context manager?',
        options: ['__open__ and __close__', '__enter__ and __exit__', '__start__ and __stop__', '__init__ and __del__'],
        correctOptionIndex: 1,
        explanation: 'The context manager protocol requires __enter__ and __exit__.',
      },
      {
        prompt: 'What does returning `True` from `__exit__` do when an exception occurs inside the `with` block?',
        options: ['Re-raises the exception', 'Suppresses the exception cleanly', 'Calls __enter__ again', 'Restarts Python'],
        correctOptionIndex: 1,
        explanation: 'Returning truthy from `__exit__` suppresses the raised exception; falsy propagates it.',
      },
    ],
  },
  {
    slug: 'memory-management',
    moduleSlug: 'python-internals',
    moduleTitle: 'Memory, Concurrency & Async',
    title: 'Memory Management',
    topicCategory: 'internals',
    orderIndex: 4,
    durationMinutes: 20,
    xpReward: 40,
    explanation:
      'In CPython, every value is an object on a private heap managed by Python’s allocator (`pymalloc`), and variables hold references to those objects. Understanding object identity (`is`), aliasing, shallow vs deep copy, and interning prevents subtle mutation bugs.',
    realLifeExample:
      'Two shortcuts on your desktop pointing to the same document: editing through one shortcut edits the shared file—unless you duplicate it with `copy.deepcopy()`.',
    codeExample: `import sys\na = [1, 2, 3]\nb = a\nprint("Same object?", a is b, "| Refcount >= 2:", sys.getrefcount(a) >= 2)`,
    expectedOutput: `Same object? True | Refcount >= 2: True`,
    stepByStep: [
      '`b = a` binds a second name to the exact same list object.',
      '`a is b` compares memory identity (`id(a) == id(b)`).',
    ],
    practicePrompt: 'Show the difference between `x = [1, 2]; y = x` vs `z = x.copy()` using `is` and `==`.',
    practiceStarterCode: `x = [1, 2]\n`,
    practiceSolution: `x = [1, 2]\ny = x\nz = x.copy()\nprint(x is y, x is z, x == z)`,
    richContent: {
      learningObjectives: [
        'Explain how CPython manages heap objects, variable references, and reference counts.',
        'Choose accurately between `==` (value equality) and `is` (object identity).',
        'Avoid shared nested mutations by picking `copy.deepcopy()` over shallow `.copy()`.',
      ],
      whyImportant:
        'Aliasing and shallow-copy bugs silently corrupt nested configurations, matrices, and caches unless you understand reference semantics.',
      detailedOverview: [
        'How does CPython store objects in memory? Every Python object (`PyObject`) sits on Python’s private heap and carries two headers: a type pointer and a reference count (`ob_refcnt`). Variables do NOT store object bytes directly—they hold references (pointers) to heap objects.',
        'What is `==` vs `is`? `a == b` checks whether two objects have equal VALUE (`[1, 2] == [1, 2]` is `True`). `a is b` checks whether `a` and `b` point to the EXACT SAME object in memory (`id(a) == id(b)`). Use `is` ONLY for singletons like `None`, `True`, `False`.',
        'Shallow Copy vs Deep Copy: `lst.copy()` creates a new outer list, BUT nested inner lists are still shared! Use `copy.deepcopy(nested)` when duplicating nested mutable structures.',
      ],
      syntaxGuide: {
        syntax: `import copy\nid(obj)                  # unique memory identity\na is b                   # same object?\nshallow = obj.copy()     # copies outer container only\ndeep = copy.deepcopy(obj) # recursively copies nested mutables`,
        structureNotes:
          'CPython interns small integers (`-5` to `256`) and short identifier strings for memory reuse—never rely on `is` for comparing numbers or strings!',
        breakdown: [
          { token: 'id(obj)', meaning: 'Returns integer memory identity of `obj` during its lifetime.' },
          { token: 'is / is not', meaning: 'Identity comparison (use for `x is None`).' },
          { token: 'copy.deepcopy()', meaning: 'Recursively duplicates nested lists/dicts.' },
        ],
        variations: [
          '`sys.getsizeof(obj)` inspects shallow byte size of an object.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Shallow vs Deep Copy Trap',
          levelLabel: 'Basic Understanding',
          code: `import copy\norig = [[1, 2], [3, 4]]\nshallow = orig.copy()\ndeep = copy.deepcopy(orig)\nshallow[0].append(99)\nprint("Orig:", orig)\nprint("Deep:", deep)`,
          expectedOutput: `Orig: [[1, 2, 99], [3, 4]]\nDeep: [[1, 2], [3, 4]]`,
          lineByLine: [
            'Mutating `shallow[0]` also mutated `orig[0]` because both shared the inner list!',
            '`deep` created independent inner lists, staying `[[1, 2], [3, 4]]`.',
          ],
        },
        {
          title: 'Example 2: Comparing Value Equality vs Identity',
          levelLabel: 'Practical Application',
          code: `a = [10, 20]\nb = [10, 20]\nc = a\nprint("a == b:", a == b, "| a is b:", a is b, "| a is c:", a is c)`,
          expectedOutput: `a == b: True | a is b: False | a is c: True`,
          lineByLine: [
            '`a` and `b` have equal contents (`==`) but live at separate memory addresses (`is` is `False`).',
          ],
        },
        {
          title: 'Example 3: Inspecting Object Size with sys.getsizeof & Creating Safe Grids',
          levelLabel: 'Real-World Scenario',
          code: `import sys\nsafe_grid = [[0] * 3 for _ in range(2)]\nsafe_grid[0][1] = 9\nprint("Independent rows:", safe_grid)\nprint("Bytes of 10-int list > 64?", sys.getsizeof(list(range(10))) > 64)`,
          expectedOutput: `Independent rows: [[0, 9, 0], [0, 0, 0]]\nBytes of 10-int list > 64? True`,
          lineByLine: [
            'Comprehension `[[0]*3 for _ in range(2)]` builds distinct row lists instead of aliased copies.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Cloning Nested Config Templates', description: 'Using `copy.deepcopy()` before customizing per-tenant settings.' },
      ],
      commonMistakes: [
        {
          title: 'Using "is" Instead of "==" for Strings or Numbers',
          errorType: 'Logic Bug',
          incorrectCode: `a = 1000\nb = int("1000")\nprint(a is b)  # can be False!`,
          whyIncorrect: '`is` tests memory identity, not numeric equality (`1000` is outside `-5..256` interning).',
          correctedCode: `a = 1000\nb = int("1000")\nprint(a == b)`,
          explanation: 'Always use `==` for value comparison and reserve `is` for `None`.',
        },
      ],
      bestPractices: [
        'Use `copy.deepcopy()` whenever mutating nested configuration dicts.',
        'Pass `is None` / `is not None` for None checks.',
      ],
      tipsAndTricks: [
        'Use `[[0] * cols for _ in range(rows)]` rather than `[[0] * cols] * rows` when creating 2D grids.',
      ],
      warningsAndLimitations: [
        'Never rely on `is` to compare strings or numbers (`x is 1000` can differ across Python versions and bytecode compilation!).',
      ],
      exercises: [
        {
          type: 'Predict Output',
          difficulty: 'Medium',
          question: 'What does `grid = [[0] * 2] * 2; grid[0][0] = 5; print(grid)` output?',
          hint: 'Outer `* 2` copies the SAME inner list reference!',
          solution: `[[5, 0], [5, 0]]`,
          explanation: '`[[0]*2]*2` repeats the SAME inner list reference twice! Use `[[0]*2 for _ in range(2)]`.',
        },
        {
          type: 'MCQ',
          difficulty: 'Easy',
          question: 'Which copy operation avoids mutating nested lists inside a nested dictionary?',
          options: ['b = a', 'b = a.copy()', 'b = list(a)', 'b = copy.deepcopy(a)'],
          correctOptionIndex: 3,
          hint: 'Copies all nested objects recursively.',
          solution: 'b = copy.deepcopy(a)',
          explanation: '`copy.deepcopy` clones nested containers cleanly.',
        },
      ],
      summary: {
        revisionNotes: [
          'Variables hold references (pointers) to heap `PyObject`s.',
          'Use `==` for value equality and `is` ONLY for `None` / singletons.',
          'Shallow `.copy()` copies the top container only; use `copy.deepcopy()` for nested mutables.',
        ],
        keySyntax: ['if val is None:', 'cloned = copy.deepcopy(nested_cfg)'],
      },
    },
    quiz: [
      {
        prompt: 'What does `a is b` check in Python?',
        options: ['Value equality', 'Whether a and b point to the exact same object in memory', 'Type equality', 'Greater than'],
        correctOptionIndex: 1,
        explanation: '`is` compares memory identity (id(a) == id(b)).',
      },
      {
        prompt: 'What does `[[1, 2]].copy()[0].append(3)` do to the original nested list?',
        options: ['Leaves original untouched', 'Mutates the original inner list too', 'Raises TypeError', 'Deletes index 0'],
        correctOptionIndex: 1,
        explanation: 'A shallow copy still shares references to nested mutable objects inside it.',
      },
    ],
  },
  {
    slug: 'garbage-collection',
    moduleSlug: 'python-internals',
    moduleTitle: 'Memory, Concurrency & Async',
    title: 'Garbage Collection',
    topicCategory: 'internals',
    orderIndex: 5,
    durationMinutes: 18,
    xpReward: 40,
    explanation:
      'CPython frees unreachable objects using two complementary mechanisms: immediate reference counting (`ob_refcnt == 0`) for normal objects, and a generational cyclic garbage collector (`gc` module) for circular reference cycles.',
    realLifeExample:
      'Normally when everyone leaves a room (refcount drops to 0), the lights turn off immediately; cyclic GC is the nightly janitor finding two locked offices pointing only to each other.',
    codeExample: `import gc\n\nclass Node:\n    def __init__(self):\n        self.partner = None\n\na, b = Node(), Node()\na.partner = b\nb.partner = a\ndel a, b\ncollected = gc.collect()\nprint("Cycle objects freed:", collected >= 2)`,
    expectedOutput: `Cycle objects freed: True`,
    stepByStep: [
      '`a` and `b` reference each other, keeping refcount at `1` even after `del a, b`.',
      '`gc.collect()` detects the unreachable cycle and reclaims both objects.',
    ],
    practicePrompt: 'Print `gc.get_threshold()` and trigger `gc.collect()`.',
    practiceStarterCode: `import gc\n`,
    practiceSolution: `import gc\nprint("Thresholds:", gc.get_threshold())\nprint("Collected:", gc.collect())`,
    richContent: {
      learningObjectives: [
        'Explain how immediate reference counting works alongside generational cyclic GC (`gc` module).',
        'Identify reference cycles that prevent refcounts from hitting zero automatically.',
        'Prevent cache memory leaks using bounded caches and non-owning `weakref` references.',
      ],
      whyImportant:
        'Memory leaks in long-running Python APIs usually come from accidental strong global caches or cycles rather than missing `free()` calls.',
      detailedOverview: [
        'How does reference counting work? Every assignment or list insertion increments an object’s reference count; leaving scope or `del x` decrements it. The instant refcount reaches `0`, CPython immediately deallocates that object with predictable timing.',
        'Why is reference counting not enough? If `a.partner = b` and `b.partner = a`, deleting `a` and `b` drops their external references, yet each object still holds a refcount of `1` via the other! Neither reaches 0—creating a memory leak.',
        'How does Python’s Generational Cyclic GC solve this? CPython tracks container objects (`list`, `dict`, class instances) across 3 generations (0, 1, 2). Young objects are scanned frequently (Gen 0); long-lived survivors promote to Gen 1 and Gen 2. When allocation thresholds trigger, `gc` traces container references to detect isolated unreachable cycles and break them.',
      ],
      syntaxGuide: {
        syntax: `import gc, weakref\ngc.get_count()       # current (gen0, gen1, gen2) counts\ngc.collect()         # force full cycle sweep\nref = weakref.ref(x) # reference that does NOT increment refcount`,
        structureNotes:
          'Avoid disabling `gc.disable()` unless you are carefully profiling short batch jobs and guarantee zero reference cycles.',
        breakdown: [
          { token: 'Refcounting', meaning: 'Immediate deallocation when reference count drops to 0.' },
          { token: 'Generational GC', meaning: 'Periodic cycle detector across generations 0, 1, 2.' },
          { token: 'weakref', meaning: 'Non-owning cache/observer reference preventing memory leaks.' },
        ],
        variations: [
          '`weakref.WeakValueDictionary` builds caches that automatically evict unused objects.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Observing Immediate Cleanup vs Weak References',
          levelLabel: 'Basic Understanding',
          code: `import weakref\n\nclass CacheItem:\n    pass\n\nobj = CacheItem()\nw = weakref.ref(obj)\nprint("Alive before del:", w() is not None)\ndel obj\nprint("Alive after del:", w() is not None)`,
          expectedOutput: `Alive before del: True\nAlive after del: False`,
          lineByLine: [
            '`weakref.ref(obj)` lets you inspect `obj` without keeping it alive.',
            'Once `del obj` drops refcount to 0, `w()` immediately returns `None`.',
          ],
        },
        {
          title: 'Example 2: Inspecting GC Thresholds and Counts',
          levelLabel: 'Practical Application',
          code: `import gc\nprint("Default thresholds:", gc.get_threshold())\nprint("GC enabled?", gc.isenabled())`,
          expectedOutput: `Default thresholds: (2000, 10, 0)\nGC enabled? True`,
          lineByLine: [
            'Inspects CPython’s generational collection thresholds.',
          ],
        },
        {
          title: 'Example 3: Auto-Evicting Cache with WeakValueDictionary',
          levelLabel: 'Real-World Scenario',
          code: `import weakref\n\nclass UserSession:\n    def __init__(self, uid): self.uid = uid\n\ncache = weakref.WeakValueDictionary()\ns = UserSession("u101")\ncache["u101"] = s\nprint("While active:", list(cache.keys()))\ndel s\nprint("After del s:", list(cache.keys()))`,
          expectedOutput: `While active: ['u101']\nAfter del s: []`,
          lineByLine: [
            '`WeakValueDictionary` removes cache entries automatically once no strong reference holds the session object.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Parent-Child Trees & Caches', description: 'Using `weakref` for parent back-pointers or event listeners so unused trees free immediately.' },
      ],
      commonMistakes: [
        {
          title: 'Holding Strong References in Global Caches Forever',
          errorType: 'Memory Leak',
          incorrectCode: `CACHE = []\n# Appending huge objects into global list CACHE forever without eviction`,
          whyIncorrect: 'Objects reachable from a global list never reach refcount 0 and are never unreachable to GC.',
          correctedCode: `from functools import lru_cache\n# Use bounded @lru_cache(maxsize=128) or weakref.WeakValueDictionary\nprint("Use bounded caches!")`,
          explanation: 'Bound global caches or use `weakref`.',
        },
      ],
      bestPractices: [
        'Use `with` context managers for files/sockets instead of relying on `__del__` finalizers.',
        'Use `weakref` for observer registries and parent back-links.',
      ],
      tipsAndTricks: [
        'Profile allocations during suspected leaks using Python’s built-in `tracemalloc` module (`tracemalloc.start()`).',
      ],
      warningsAndLimitations: [
        'Calling `gc.disable()` stops cycle collection—circular structures will accumulate in memory until re-enabled or `gc.collect()` runs.',
      ],
      exercises: [
        {
          type: 'Understanding',
          difficulty: 'Easy',
          question: 'Why does Python need both reference counting AND cyclic garbage collection?',
          hint: 'Consider `a.next = b; b.next = a; del a, b`.',
          solution: 'Reference counting immediately frees normal objects at refcount 0, while cyclic GC detects and frees unreachable circular reference cycles.',
          explanation: 'Together they combine deterministic cleanup with cycle safety.',
        },
        {
          type: 'MCQ',
          difficulty: 'Medium',
          question: 'Which standard library tool creates a non-owning reference that does NOT prevent garbage collection?',
          options: ['copy.deepcopy', 'weakref', 'pickle', 'functools.partial'],
          correctOptionIndex: 1,
          hint: 'Allows inspecting an object without incrementing its reference count.',
          solution: 'weakref',
          explanation: '`weakref` references let objects be freed once their normal strong references drop to 0.',
        },
      ],
      summary: {
        revisionNotes: [
          'CPython frees non-cyclic objects immediately when `ob_refcnt` hits `0`.',
          'Generational cyclic GC scans container generations (0, 1, 2) for isolated reference cycles.',
          'Use `weakref` or bounded caches so registries do not trap objects in memory forever.',
        ],
        keySyntax: ['gc.collect()', 'cache = weakref.WeakValueDictionary()'],
      },
    },
    quiz: [
      {
        prompt: 'Why does Python need a cyclic garbage collector in addition to reference counting?',
        options: [
          'Reference counting alone cannot free circular references between objects',
          'Reference counting only works for integers',
          'Cyclic GC speeds up arithmetic',
          'To compile bytecode',
        ],
        correctOptionIndex: 0,
        explanation: 'Objects in an isolated cycle still have non-zero refcounts to each other.',
      },
      {
        prompt: 'What happens to an object held ONLY in a `weakref.WeakValueDictionary` when strong references are deleted?',
        options: ['It stays cached forever', 'It is collected and removed automatically', 'Raises KeyError on delete', 'Moves to disk'],
        correctOptionIndex: 1,
        explanation: 'Weak references do not increase refcounts, so the entry vanishes cleanly once unreferenced elsewhere.',
      },
    ],
  },
  {
    slug: 'multithreading',
    moduleSlug: 'concurrency',
    moduleTitle: 'Memory, Concurrency & Async',
    title: 'Multithreading',
    topicCategory: 'concurrency',
    orderIndex: 6,
    durationMinutes: 20,
    xpReward: 45,
    explanation:
      'Multithreading (`threading`, `concurrent.futures.ThreadPoolExecutor`) runs multiple concurrent threads inside one process sharing memory. Because of CPython’s Global Interpreter Lock (GIL), threads shine for I/O-bound workloads (HTTP calls, DB waits, file reads) rather than CPU-heavy number crunching.',
    realLifeExample:
      'Downloading 20 web APIs concurrently across 8 worker threads instead of waiting for each HTTP round-trip one by one.',
    codeExample: `from concurrent.futures import ThreadPoolExecutor\nimport time\n\ndef fetch_item(i):\n    time.sleep(0.02)\n    return f"item-{i}"\n\nwith ThreadPoolExecutor(max_workers=4) as pool:\n    results = list(pool.map(fetch_item, [1, 2, 3, 4]))\nprint(results)`,
    expectedOutput: `['item-1', 'item-2', 'item-3', 'item-4']`,
    stepByStep: [
      '`ThreadPoolExecutor` manages thread creation and cleanup via `with`.',
      'While one thread waits on `time.sleep` or network I/O, Python releases the GIL so others run.',
    ],
    practicePrompt: 'Use `ThreadPoolExecutor` to square `[2, 4, 6, 8]` concurrently.',
    practiceStarterCode: `from concurrent.futures import ThreadPoolExecutor\n`,
    practiceSolution: `from concurrent.futures import ThreadPoolExecutor\nwith ThreadPoolExecutor(max_workers=2) as p:\n    print(list(p.map(lambda x: x*x, [2, 4, 6, 8])))`,
    richContent: {
      learningObjectives: [
        'Dispatch concurrent I/O tasks cleanly with `ThreadPoolExecutor` (`map`, `submit`, `as_completed`).',
        'Explain why CPython’s GIL permits I/O concurrency while serializing pure-Python CPU bytecode.',
        'Protect shared mutable state against race conditions using `threading.Lock()` and queues.',
      ],
      whyImportant:
        'Knowing when to choose Threads vs Multiprocessing vs Asyncio prevents wasted rewrites and subtle race conditions.',
      detailedOverview: [
        'What is multithreading? Threads are lightweight execution units inside a single process that share the same memory heap. Python’s `concurrent.futures.ThreadPoolExecutor` is the cleanest high-level way to dispatch tasks to a pool of worker threads.',
        'How does CPython’s GIL affect threads? Standard CPython uses a Global Interpreter Lock (GIL) so only one thread executes Python bytecode at an instant—protecting reference counts from corruption. Crucially, whenever a thread blocks on network I/O, disk I/O, or `time.sleep()`, CPython RELEASES the GIL so other threads make progress simultaneously!',
        'Thread safety & race conditions: Because threads share memory, updating a shared counter (`total += 1`) across threads without synchronization is unsafe. Always wrap shared mutations with `with threading.Lock():` or return values cleanly from worker functions instead of mutating shared globals.',
      ],
      syntaxGuide: {
        syntax: `from concurrent.futures import ThreadPoolExecutor\nimport threading\n\nlock = threading.Lock()\nwith ThreadPoolExecutor(max_workers=4) as pool:\n    results = list(pool.map(worker_fn, items))`,
        structureNotes:
          'Prefer `ThreadPoolExecutor` returning values cleanly over raw `threading.Thread` + shared globals.',
        breakdown: [
          { token: 'ThreadPoolExecutor', meaning: 'Context-managed worker thread pool.' },
          { token: 'pool.map(fn, items)', meaning: 'Runs `fn` concurrently and returns results in input order.' },
          { token: 'threading.Lock()', meaning: 'Mutual-exclusion lock protecting shared mutable state.' },
        ],
        variations: [
          '`pool.submit(fn, arg)` returns a `Future` object for `as_completed(futures)` handling.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Concurrent Tasks with ThreadPoolExecutor',
          levelLabel: 'Basic Understanding',
          code: `from concurrent.futures import ThreadPoolExecutor\n\ndef check_status(site):\n    return f"{site}: OK"\n\nwith ThreadPoolExecutor(max_workers=3) as pool:\n    out = list(pool.map(check_status, ["api", "auth", "cdn"]))\nprint(out)`,
          expectedOutput: `['api: OK', 'auth: OK', 'cdn: OK']`,
          lineByLine: [
            'Spawns up to 3 threads and collects outputs in original order.',
          ],
        },
        {
          title: 'Example 2: Protecting Shared State with threading.Lock',
          levelLabel: 'Practical Application',
          code: `import threading\nfrom concurrent.futures import ThreadPoolExecutor\n\nlock = threading.Lock()\ncount = 0\ndef inc(_):\n    global count\n    with lock:\n        count += 1\n\nwith ThreadPoolExecutor(max_workers=4) as pool:\n    list(pool.map(inc, range(100)))\nprint("Safe final count:", count)`,
          expectedOutput: `Safe final count: 100`,
          lineByLine: [
            '`with lock:` guarantees only one thread reads-modifies-writes `count` at a time.',
          ],
        },
        {
          title: 'Example 3: Collecting Futures as They Finish with as_completed',
          levelLabel: 'Real-World Scenario',
          code: `from concurrent.futures import ThreadPoolExecutor, as_completed\nimport time\n\ndef job(name, ms):\n    time.sleep(ms / 1000)\n    return f"{name} ({ms}ms)"\n\nwith ThreadPoolExecutor(max_workers=3) as pool:\n    futures = [pool.submit(job, "Slow", 30), pool.submit(job, "Fast", 5)]\n    finished = [f.result() for f in as_completed(futures)]\nprint("Completion order:", finished)`,
          expectedOutput: `Completion order: ['Fast (5ms)', 'Slow (30ms)']`,
          lineByLine: [
            '`as_completed()` yields faster futures first rather than waiting in submission order.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Parallel API Scraping & Health Checks', description: 'Checking 50 URLs concurrently in seconds instead of minutes.' },
      ],
      comparisonTable: {
        title: 'Python Concurrency Models Compared',
        headers: ['Approach', 'Best Workload', 'Memory Isolation', 'Scales Beyond GIL?'],
        rows: [
          ['threading / ThreadPoolExecutor', 'Blocking I/O (HTTP, files, sync DB)', 'Shared process memory (needs Lock)', 'For I/O waits (GIL released); NOT CPU'],
          ['multiprocessing / ProcessPool', 'CPU-heavy loops & math', 'Separate OS processes (pickle IPC)', 'Yes (true multi-core parallelism)'],
          ['asyncio (async/await)', '1,000s of concurrent I/O connections', 'Single thread event loop', 'N/A (cooperative single-thread async I/O)'],
        ],
      },
      commonMistakes: [
        {
          title: 'Using Threads for Heavy Pure-Python Math',
          errorType: 'Performance Issue',
          incorrectCode: `# Expecting 4x speedup on CPU prime-counting across 4 threads in CPython`,
          whyIncorrect: 'The GIL serializes CPU-bound Python bytecode across threads.',
          correctedCode: `# Use ProcessPoolExecutor (multiprocessing) for CPU-bound Python work\nprint("Use threads for I/O, processes for CPU!")`,
          explanation: 'Switch to `multiprocessing` for CPU-bound parallelism.',
        },
      ],
      bestPractices: [
        'Use `ThreadPoolExecutor` for I/O-bound concurrency.',
        'Avoid shared mutable state between threads; return results from tasks instead.',
      ],
      tipsAndTricks: [
        'Always handle exceptions per-future via `future.result()` inside `try / except` when using `pool.submit()`.',
      ],
      warningsAndLimitations: [
        'Never mutate shared lists/dicts across threads without a `Lock`, even if an operation looks one-line like `count += 1`.',
      ],
      exercises: [
        {
          type: 'Understanding',
          difficulty: 'Easy',
          question: 'Why does Python’s GIL NOT block I/O-bound multithreading?',
          hint: 'What happens during socket/file waits?',
          solution: 'CPython releases the GIL while a thread waits on network sockets, files, or `time.sleep()`.',
          explanation: 'Other threads execute freely during I/O waits.',
        },
        {
          type: 'MCQ',
          difficulty: 'Medium',
          question: 'Which helper returns worker results in the exact order each thread finishes rather than submission order?',
          options: ['pool.map()', 'as_completed()', 'threading.Lock()', 'pool.wait()'],
          correctOptionIndex: 1,
          hint: 'Imported from `concurrent.futures`.',
          solution: 'as_completed()',
          explanation: '`as_completed(futures)` yields futures as soon as each completes.',
        },
      ],
      summary: {
        revisionNotes: [
          '`ThreadPoolExecutor` excels at concurrent blocking I/O operations.',
          'CPython releases the GIL during I/O waits, allowing real overlap on network/disk work.',
          'Protect shared state mutations with `threading.Lock()` or return pure results.',
        ],
        keySyntax: ['with ThreadPoolExecutor(max_workers=4) as pool:', 'list(pool.map(fn, items))'],
      },
    },
    quiz: [
      {
        prompt: 'Which workload benefits most from Python `threading`?',
        options: ['Heavy matrix multiplication', 'I/O-bound tasks like HTTP calls', 'Prime factorization', 'Sorting 10M integers in pure Python'],
        correctOptionIndex: 1,
        explanation: 'The GIL is released during I/O operations, making threads great for I/O-bound concurrency.',
      },
      {
        prompt: 'Why should shared counter increments like `count += 1` inside threads be wrapped in `with threading.Lock():`?',
        options: ['Faster division', 'Prevents race conditions between read-modify-write steps', 'Avoids ImportError', 'Clears the cache'],
        correctOptionIndex: 1,
        explanation: '`+= 1` compiles to multiple bytecode steps that can interleave across threads without a Lock.',
      },
    ],
  },
  {
    slug: 'multiprocessing',
    moduleSlug: 'concurrency',
    moduleTitle: 'Memory, Concurrency & Async',
    title: 'Multiprocessing',
    topicCategory: 'concurrency',
    orderIndex: 7,
    durationMinutes: 20,
    xpReward: 45,
    explanation:
      'Multiprocessing (`multiprocessing`, `ProcessPoolExecutor`) launches separate OS processes—each with its own Python interpreter, memory space, and GIL—delivering true multi-core CPU parallelism.',
    realLifeExample:
      'Resizing 1,000 high-resolution photos or training parallel ML folds simultaneously across all CPU cores.',
    codeExample: `import os\nprint("CPU cores available >= 1:", (os.cpu_count() or 1) >= 1)\n# Standard multi-core pattern:\n# from concurrent.futures import ProcessPoolExecutor\n# if __name__ == "__main__":\n#     with ProcessPoolExecutor() as pool:\n#         results = list(pool.map(cpu_heavy_fn, items))`,
    expectedOutput: `CPU cores available >= 1: True`,
    stepByStep: [
      'Each worker process runs independently without sharing a GIL.',
      'Always wrap process spawning in `if __name__ == "__main__":`.',
    ],
    practicePrompt: 'Print `os.cpu_count()` and write a top-level pure worker function ready for `ProcessPoolExecutor`.',
    practiceStarterCode: `import os\nprint("CPUs >= 1:", (os.cpu_count() or 1) >= 1)`,
    practiceSolution: `import os\ndef heavy_square(n):\n    return n * n\nprint("CPUs >= 1:", (os.cpu_count() or 1) >= 1, "Sample:", heavy_square(12))`,
    richContent: {
      learningObjectives: [
        'Achieve true multi-core CPU parallelism using `multiprocessing` and `ProcessPoolExecutor`.',
        'Explain why `if __name__ == "__main__":` and picklable top-level functions are mandatory.',
        'Evaluate trade-offs of IPC serialization (`pickle`) and process startup overhead.',
      ],
      whyImportant:
        'Heavy pure-Python calculations, image/video batches, and parallel simulations bypass CPython’s GIL using separate processes.',
      detailedOverview: [
        'What is multiprocessing? Instead of sharing one interpreter and memory space like threads, `multiprocessing` spawns separate OS processes. Because each process has its own Python interpreter and GIL, CPU-bound calculations truly run in parallel across multiple CPU cores.',
        'Advantages and trade-offs: True multi-core speedups for CPU-heavy Python loops, image processing, and math—at the cost of higher startup time, more RAM per process, and `pickle` serialization overhead when passing arguments and return values between processes.',
        'Why is `if __name__ == "__main__":` mandatory? On Windows and macOS (`spawn` start method), child processes re-import your script file from scratch. Without the `__main__` guard, every child would spawn more children in an infinite fork/spawn bomb!',
      ],
      syntaxGuide: {
        syntax: `from concurrent.futures import ProcessPoolExecutor\n\ndef compute(n):\n    return sum(i * i for i in range(n))\n\nif __name__ == "__main__":\n    with ProcessPoolExecutor() as pool:\n        results = list(pool.map(compute, [1000, 2000]))`,
        structureNotes:
          'Worker functions passed to `ProcessPoolExecutor` must be top-level named functions (not `lambda`s) so `pickle` can serialize them across processes.',
        breakdown: [
          { token: 'ProcessPoolExecutor', meaning: 'Distributes CPU tasks across CPU cores.' },
          { token: 'if __name__ == "__main__":', meaning: 'Prevents recursive process spawning on Windows/macOS.' },
        ],
        variations: [
          'Sharing data safely via `multiprocessing.Queue` or `Pipe` rather than global variables.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Designing Pickle-Safe Top-Level Workers',
          levelLabel: 'Basic Understanding',
          code: `import pickle\n\ndef count_primes_up_to(n):\n    return sum(1 for x in range(2, n + 1) if all(x % d for d in range(2, int(x**0.5) + 1)))\n\n# Verify worker function is picklable for ProcessPoolExecutor\nassert pickle.loads(pickle.dumps(count_primes_up_to))(20) == 8\nprint("Primes <= 20:", count_primes_up_to(20))`,
          expectedOutput: `Primes <= 20: 8`,
          lineByLine: [
            'Top-level `def` functions serialize cleanly with `pickle` for cross-process execution.',
          ],
        },
        {
          title: 'Example 2: Choosing Threads vs Processes Decision Helper',
          levelLabel: 'Practical Application',
          code: `def pick_executor(workload_type):\n    if workload_type == "cpu_bound":\n        return "ProcessPoolExecutor (bypasses GIL)"\n    if workload_type == "io_bound":\n        return "ThreadPoolExecutor or asyncio"\n    return "Sequential"\n\nprint(pick_executor("cpu_bound"))\nprint(pick_executor("io_bound"))`,
          expectedOutput: `ProcessPoolExecutor (bypasses GIL)\nThreadPoolExecutor or asyncio`,
          lineByLine: [
            'Clear rule of thumb: CPU-bound -> Processes; I/O-bound -> Threads or Asyncio.',
          ],
        },
        {
          title: 'Example 3: Batch Chunking Data for Worker Processes',
          levelLabel: 'Real-World Scenario',
          code: `def chunk_work(items, chunk_size):\n    return [items[i:i + chunk_size] for i in range(0, len(items), chunk_size)]\n\ndef process_batch(batch):\n    return sum(x * x for x in batch)\n\nbatches = chunk_work(list(range(1, 13)), 4)\nprint("Batches:", batches)\nprint("Reduced total:", sum(process_batch(b) for b in batches))`,
          expectedOutput: `Batches: [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]\nReduced total: 650`,
          lineByLine: [
            'Grouping tiny items into batches reduces cross-process `pickle` IPC overhead dramatically.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Batch Image/Video & Scientific Computing', description: 'Crunching independent chunks across 8–64 CPU cores.' },
      ],
      commonMistakes: [
        {
          title: 'Passing a Lambda to ProcessPoolExecutor',
          errorType: 'PicklingError',
          incorrectCode: `pool.map(lambda x: x * x, [1, 2, 3])  # fails in ProcessPoolExecutor!`,
          whyIncorrect: 'Anonymous `lambda` functions cannot be pickled across OS processes.',
          correctedCode: `def sq(x): return x * x\nprint(sq(4))`,
          explanation: 'Define a top-level `def` function instead.',
        },
      ],
      bestPractices: [
        'Always guard entry points with `if __name__ == "__main__":`.',
        'Batch small tasks into larger chunks (`chunksize`) so IPC serialization does not outweigh the work.',
      ],
      tipsAndTricks: [
        'Pass `chunksize=50` into `pool.map(fn, huge_list, chunksize=50)` when sending thousands of small items.',
      ],
      warningsAndLimitations: [
        'Never write `lambda` functions or unguarded top-level `ProcessPoolExecutor()` calls outside `if __name__ == "__main__":` on Windows/macOS.',
      ],
      exercises: [
        {
          type: 'Understanding',
          difficulty: 'Easy',
          question: 'Why do global variables modified inside a child process NOT update in the parent process?',
          hint: 'Processes do not share a single RAM address space.',
          solution: 'Each process has its own isolated memory space, unlike threads which share memory.',
          explanation: 'Return results from the worker or use `Queue`/`Pipe`.',
        },
        {
          type: 'MCQ',
          difficulty: 'Medium',
          question: 'Why is `if __name__ == "__main__":` mandatory before spawning processes on Windows/macOS?',
          options: ['Speeds up math operations', 'Prevents child processes from recursively re-spawning themselves on import', 'Enables logging', 'Required by garbage collector'],
          correctOptionIndex: 1,
          hint: '`spawn` re-imports your main `.py` file.',
          solution: 'Prevents child processes from recursively re-spawning themselves on import',
          explanation: 'With `spawn`, children re-import the script module, so unguarded spawning triggers infinite recursion.',
        },
      ],
      summary: {
        revisionNotes: [
          'Separate processes give each worker its own Python interpreter and GIL for multi-core CPU speedups.',
          'Always guard entry code in `if __name__ == "__main__":`.',
          'Workers must be top-level `def` functions (picklable) and return values cleanly.',
        ],
        keySyntax: ['if __name__ == "__main__":\n    with ProcessPoolExecutor() as pool: ...'],
      },
    },
    quiz: [
      {
        prompt: 'How does `multiprocessing` achieve true CPU parallelism in CPython?',
        options: [
          'Each process runs its own Python interpreter and GIL',
          'It disables exceptions',
          'It converts Python to Java',
          'It shares one global stack',
        ],
        correctOptionIndex: 0,
        explanation: 'Separate processes have independent interpreters and GILs.',
      },
      {
        prompt: 'Which object CANNOT be sent directly as the worker function to `ProcessPoolExecutor` because `pickle` rejects it?',
        options: ['Top-level `def worker(x):`', 'Inline `lambda x: x * 2`', 'Built-in `len`', 'Module-level class method'],
        correctOptionIndex: 1,
        explanation: '`pickle` cannot serialize anonymous `lambda` functions across process boundaries.',
      },
    ],
  },
  {
    slug: 'asynchronous-programming',
    moduleSlug: 'concurrency',
    moduleTitle: 'Memory, Concurrency & Async',
    title: 'Asynchronous Programming',
    topicCategory: 'concurrency',
    orderIndex: 8,
    durationMinutes: 20,
    xpReward: 45,
    explanation:
      'Asynchronous programming (`asyncio`) runs thousands of cooperative coroutines on a single thread using an event loop—switching tasks whenever a coroutine yields control while waiting for I/O.',
    realLifeExample:
      'A skilled chess master playing 20 boards simultaneously: make a move on Board 1, and while Opponent 1 thinks, immediately move on Boards 2 through 20.',
    codeExample: `import asyncio\n\nasync def task(name, delay):\n    await asyncio.sleep(delay)\n    return f"{name} done"\n\nasync def main():\n    res = await asyncio.gather(task("API-1", 0.02), task("API-2", 0.01))\n    print(res)\n\nasyncio.run(main())`,
    expectedOutput: `['API-1 done', 'API-2 done']`,
    stepByStep: [
      '`asyncio.run(main())` boots the event loop and runs `main()`.',
      '`asyncio.gather()` schedules both coroutines concurrently and preserves result order.',
    ],
    practicePrompt: 'Run two `async def` tasks with `asyncio.gather` returning `10` and `20`, then print their sum.',
    practiceStarterCode: `import asyncio\n`,
    practiceSolution: `import asyncio\nasync def get_val(v):\n    await asyncio.sleep(0.01)\n    return v\nasync def main():\n    vals = await asyncio.gather(get_val(10), get_val(20))\n    print(sum(vals))\nasyncio.run(main())`,
    richContent: {
      learningObjectives: [
        'Orchestrate thousands of lightweight coroutines on an `asyncio` event loop.',
        'Fan out tasks concurrently using `asyncio.gather()` and Python 3.11+ `asyncio.TaskGroup`.',
        'Bound concurrent external calls cleanly with `asyncio.Semaphore`.',
      ],
      whyImportant:
        'Single-threaded event loops power ultra-scalable API gateways, WebSockets, and LLM streaming orchestrators with minimal memory.',
      detailedOverview: [
        'What is asynchronous programming? Instead of spawning hundreds of OS threads (each costing ~1–8MB of stack memory and OS context switches), `asyncio` runs lightweight coroutines cooperatively inside ONE thread managed by an Event Loop.',
        'How does the event loop work internally? When Coroutine A hits `await some_io()`, it pauses and registers a callback with the event loop. The loop immediately runs Coroutine B, Coroutine C, etc., resuming Coroutine A as soon as its I/O completes.',
        'Limitations: Because `asyncio` runs on a single thread, ANY blocking synchronous call (such as `time.sleep()`, CPU-heavy loops, or synchronous `requests.get()`) freezes the entire event loop for every coroutine!',
      ],
      syntaxGuide: {
        syntax: `import asyncio\n\nasync def main():\n    results = await asyncio.gather(coro1(), coro2())\n    # Or Python 3.11+ TaskGroup:\n    async with asyncio.TaskGroup() as tg:\n        t1 = tg.create_task(coro1())\n\nasyncio.run(main())`,
        structureNotes:
          '`asyncio.TaskGroup` (Python 3.11+) provides structured concurrency—canceling sibling tasks cleanly if one fails.',
        breakdown: [
          { token: 'asyncio.run(main())', meaning: 'Creates event loop, runs `main()`, and closes loop.' },
          { token: 'asyncio.gather(...)', meaning: 'Runs multiple awaitables concurrently and collects results.' },
          { token: 'asyncio.create_task()', meaning: 'Schedules a coroutine to start running in the background immediately.' },
        ],
        variations: [
          'Limiting concurrency with `asyncio.Semaphore(5)` so you do not overwhelm an external API.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Sequential vs Concurrent Coroutines',
          levelLabel: 'Basic Understanding',
          code: `import asyncio\n\nasync def fetch(id_num):\n    await asyncio.sleep(0.01)\n    return f"doc-{id_num}"\n\nasync def main():\n    res = await asyncio.gather(*(fetch(i) for i in range(1, 4)))\n    print("Fetched:", res)\n\nasyncio.run(main())`,
          expectedOutput: `Fetched: ['doc-1', 'doc-2', 'doc-3']`,
          lineByLine: [
            '`*(fetch(i) ...)` unpacks 3 coroutines into `asyncio.gather()`.',
          ],
        },
        {
          title: 'Example 2: Rate-Limiting with asyncio.Semaphore',
          levelLabel: 'Practical Application',
          code: `import asyncio\n\nasync def call_api(sem, idx):\n    async with sem:\n        await asyncio.sleep(0.005)\n        return idx * 10\n\nasync def main():\n    sem = asyncio.Semaphore(2)\n    out = await asyncio.gather(*(call_api(sem, i) for i in range(1, 5)))\n    print("Results:", out)\n\nasyncio.run(main())`,
          expectedOutput: `Results: [10, 20, 30, 40]`,
          lineByLine: [
            '`Semaphore(2)` ensures at most 2 coroutines enter the critical section concurrently.',
          ],
        },
        {
          title: 'Example 3: Structured Concurrency with asyncio.TaskGroup',
          levelLabel: 'Real-World Scenario',
          code: `import asyncio\n\nasync def check(service):\n    await asyncio.sleep(0.005)\n    return f"{service}:healthy"\n\nasync def main():\n    async with asyncio.TaskGroup() as tg:\n        t1 = tg.create_task(check("auth"))\n        t2 = tg.create_task(check("db"))\n    print([t1.result(), t2.result()])\n\nasyncio.run(main())`,
          expectedOutput: `['auth:healthy', 'db:healthy']`,
          lineByLine: [
            '`TaskGroup` waits for all child tasks on exit and cancels siblings automatically if one raises an error.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'High-Concurrency Web Servers', description: 'FastAPI, Starlette, aiohttp, and WebSocket servers handling 10,000+ connections.' },
      ],
      commonMistakes: [
        {
          title: 'Awaiting Coroutines One-by-One in a Loop (Serial Instead of Concurrent)',
          errorType: 'Performance Bug',
          incorrectCode: `# Runs sequentially! Total time = N * delay\nfor i in range(5):\n    await fetch(i)`,
          whyIncorrect: 'Waiting inside the loop prevents the next coroutine from starting until the previous one finishes.',
          correctedCode: `import asyncio\nasync def fetch(i): return i\nasync def main():\n    print(await asyncio.gather(*(fetch(i) for i in range(5))))\nasyncio.run(main())`,
          explanation: 'Use `asyncio.gather` or `TaskGroup` to run coroutines concurrently.',
        },
      ],
      bestPractices: [
        'Use `asyncio.Semaphore` when fanning out over hundreds of API requests.',
        'Use `asyncio.to_thread(blocking_fn)` if you must call a synchronous library inside async code.',
      ],
      tipsAndTricks: [
        'Prefer Python 3.11+ `async with asyncio.TaskGroup():` over raw `gather()` when you want clean structured error cancellation.',
      ],
      warningsAndLimitations: [
        'Calling a blocking synchronous function like `requests.get()` or `time.sleep()` inside `asyncio` stalls EVERY active coroutine in the loop.',
      ],
      exercises: [
        {
          type: 'Write Code',
          difficulty: 'Medium',
          question: 'Use `asyncio.TaskGroup()` (or `gather`) to compute `[10, 20, 30]` concurrently and print their sum.',
          codeTemplate: `import asyncio\nasync def val(x):\n    await asyncio.sleep(0.01)\n    return x\nasync def main():\n    print(sum(await asyncio.gather(val(10), val(20), val(30))))`,
          hint: 'Run `main()` with `asyncio.run(main())`.',
          solution: `import asyncio\nasync def val(x):\n    await asyncio.sleep(0.01)\n    return x\nasync def main():\n    print(sum(await asyncio.gather(val(10), val(20), val(30))))\nasyncio.run(main())`,
          explanation: 'Prints `60`.',
        },
        {
          type: 'MCQ',
          difficulty: 'Easy',
          question: 'Which primitive prevents firing 500 concurrent HTTP calls at once inside `asyncio`?',
          options: ['asyncio.Semaphore(n)', 'sys.exit()', 'threading.RLock()', 'itertools.cycle()'],
          correctOptionIndex: 0,
          hint: 'Limits active permits to `n`.',
          solution: 'asyncio.Semaphore(n)',
          explanation: '`async with asyncio.Semaphore(n):` limits concurrent executions to at most `n`.',
        },
      ],
      summary: {
        revisionNotes: [
          '`asyncio` runs cooperative coroutines concurrently on one thread via an event loop.',
          'Run tasks together with `asyncio.gather()` or `asyncio.TaskGroup()`.',
          'Offload unavoidable blocking sync calls with `await asyncio.to_thread(fn)`.',
        ],
        keySyntax: ['await asyncio.gather(t1(), t2())', 'async with asyncio.TaskGroup() as tg:'],
      },
    },
    quiz: [
      {
        prompt: 'What manages and schedules `async` coroutines in `asyncio`?',
        options: ['The Event Loop', 'The Garbage Collector', 'A separate CPU core per coroutine', 'sys.settrace'],
        correctOptionIndex: 0,
        explanation: 'An event loop multiplexes coroutines on a single thread.',
      },
      {
        prompt: 'How do you run a blocking synchronous function safely without stalling an `asyncio` event loop?',
        options: ['Call it directly', 'await asyncio.to_thread(blocking_fn)', 'Wrap in try/pass', 'Delete the event loop'],
        correctOptionIndex: 1,
        explanation: '`asyncio.to_thread` delegates blocking synchronous code to a worker thread pool.',
      },
    ],
  },
  {
    slug: 'async-and-await',
    moduleSlug: 'concurrency',
    moduleTitle: 'Memory, Concurrency & Async',
    title: 'Async and Await',
    topicCategory: 'concurrency',
    orderIndex: 9,
    durationMinutes: 18,
    xpReward: 45,
    explanation:
      '`async def` declares a coroutine function, and `await` suspends execution at I/O boundaries until an awaitable completes—also enabling `async with` (async context managers) and `async for` (async iterators) plus `asyncio.wait_for` timeouts.',
    realLifeExample:
      'In FastAPI or Discord bots, `await db.fetch_user()` pauses only that request while the server handles hundreds of other users simultaneously.',
    codeExample: `import asyncio\n\nasync def fetch_profile(uid):\n    await asyncio.sleep(0.01)\n    return {"id": uid, "status": "active"}\n\nasync def main():\n    profile = await fetch_profile(7)\n    print(profile)\n\nasyncio.run(main())`,
    expectedOutput: `{'id': 7, 'status': 'active'}`,
    stepByStep: [
      '`await` yields control back to the event loop until `fetch_profile(7)` finishes.',
      'Forgetting `await` returns an unexecuted coroutine object instead of the result.',
    ],
    practicePrompt: 'Use `asyncio.wait_for` to run `fetch_step()` cleanly inside `main()`.',
    practiceStarterCode: `import asyncio\nasync def fetch_step():\n    await asyncio.sleep(0.01)\n    return "ready"\n`,
    practiceSolution: `import asyncio\nasync def fetch_step():\n    await asyncio.sleep(0.01)\n    return "ready"\nasync def main():\n    print(await asyncio.wait_for(fetch_step(), timeout=1.0))\nasyncio.run(main())`,
    richContent: {
      learningObjectives: [
        'Declare coroutine functions with `async def` and suspend cleanly at `await`.',
        'Consume async streams and async resources using `async for` and `async with`.',
        'Enforce timeouts safely using `asyncio.wait_for()` or `asyncio.timeout()`.',
      ],
      whyImportant:
        'Modern frameworks like FastAPI, httpx, Playwright, and async DB drivers rely directly on `async/await` syntax.',
      detailedOverview: [
        'How do `async` and `await` work syntactically and internally? Calling a normal function runs it to completion at once. Calling an `async def` function returns a coroutine object (similar to how `yield` returns a generator). Nothing inside runs until you `await` it or wrap it in a Task on an active event loop.',
        'Timeouts and cancellation: In production async code, never `await` an external network task forever. Wrapping `await asyncio.wait_for(coro(), timeout=2.0)` automatically cancels the slow task and raises `TimeoutError` (`asyncio.TimeoutError`).',
        'Async ecosystem pitfall: Libraries like `requests` or `time.sleep` are blocking synchronous calls. Inside `async def`, use async-native libraries (`httpx`, `aiohttp`, `asyncpg`) or offload blocking functions with `await asyncio.to_thread(fn)`.',
      ],
      syntaxGuide: {
        syntax: `async def fetch_data(url: str) -> dict:\n    await asyncio.sleep(0.05)\n    return {"ok": True}\n\n# Timeout protection:\nresult = await asyncio.wait_for(fetch_data("..."), timeout=5.0)`,
        structureNotes:
          '`await` is ONLY valid inside an `async def` function.',
        breakdown: [
          { token: 'async def', meaning: 'Defines a coroutine function.' },
          { token: 'await expr', meaning: 'Suspends current coroutine until awaitable resolves.' },
          { token: 'asyncio.wait_for', meaning: 'Cancels coroutine if it exceeds `timeout` seconds.' },
        ],
        variations: [
          '`async for item in async_stream:` and `async with async_client:`.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Timeout Handling with asyncio.wait_for',
          levelLabel: 'Basic Understanding',
          code: `import asyncio\n\nasync def slow_op():\n    await asyncio.sleep(0.5)\n    return "Finished"\n\nasync def main():\n    try:\n        await asyncio.wait_for(slow_op(), timeout=0.05)\n    except TimeoutError:\n        print("Timed out cleanly!")\n\nasyncio.run(main())`,
          expectedOutput: `Timed out cleanly!`,
          lineByLine: [
            '`wait_for(..., timeout=0.05)` cancels `slow_op` after 50ms and raises `TimeoutError`.',
          ],
        },
        {
          title: 'Example 2: Async Generator Stream (async for)',
          levelLabel: 'Practical Application',
          code: `import asyncio\n\nasync def stream_numbers(n):\n    for i in range(1, n + 1):\n        await asyncio.sleep(0.005)\n        yield i\n\nasync def main():\n    collected = [x async for x in stream_numbers(3)]\n    print("Streamed:", collected)\n\nasyncio.run(main())`,
          expectedOutput: `Streamed: [1, 2, 3]`,
          lineByLine: [
            'Async generators combine `async def` and `yield`, consumed via `async for`.',
          ],
        },
        {
          title: 'Example 3: Async Context Manager Resource Cleanup',
          levelLabel: 'Real-World Scenario',
          code: `import asyncio\nfrom contextlib import asynccontextmanager\n\n@asynccontextmanager\nasync def async_conn(name):\n    await asyncio.sleep(0.005)\n    print("Connected:", name)\n    try: yield name\n    finally: print("Disconnected:", name)\n\nasync def main():\n    async with async_conn("analytics_db") as db:\n        print("Querying", db)\n\nasyncio.run(main())`,
          expectedOutput: `Connected: analytics_db\nQuerying analytics_db\nDisconnected: analytics_db`,
          lineByLine: [
            '`@asynccontextmanager` pairs asynchronous connect/disconnect hooks around `async with`.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'LLM Streaming & WebSockets', description: 'Streaming AI response tokens incrementally using `async for`.' },
      ],
      commonMistakes: [
        {
          title: 'Forgetting await When Calling a Coroutine',
          errorType: 'RuntimeWarning',
          incorrectCode: `async def get_id(): return 42\n# x = get_id()  # returns <coroutine object>, never runs!`,
          whyIncorrect: 'Calling a coroutine without `await` creates an unawaited coroutine object and logs `RuntimeWarning: coroutine was never awaited`.',
          correctedCode: `import asyncio\nasync def get_id(): return 42\nasync def main():\n    print(await get_id())\nasyncio.run(main())`,
          explanation: 'Always `await` coroutine calls inside `async def`.',
        },
      ],
      bestPractices: [
        'Never call `time.sleep()` or synchronous `requests.get()` inside `async def`.',
        'Always add `asyncio.wait_for` timeouts around external network awaits.',
      ],
      tipsAndTricks: [
        'Python 3.11+ also provides `async with asyncio.timeout(2.0):` to bound a whole multi-step async block cleanly.',
      ],
      warningsAndLimitations: [
        'Calling `my_async_fn()` without `await` does NOTHING except leak an unawaited coroutine warning—always `await` or schedule with `create_task()`.',
      ],
      exercises: [
        {
          type: 'Find Error',
          difficulty: 'Easy',
          question: 'Why does `def f(): await asyncio.sleep(1)` raise `SyntaxError`?',
          hint: 'Check the function header keyword.',
          solution: `async def f(): await asyncio.sleep(1)`,
          explanation: '`await` can only be used inside a function declared with `async def`.',
        },
        {
          type: 'MCQ',
          difficulty: 'Medium',
          question: 'Which statement awaits an asynchronous generator stream item by item?',
          options: ['await for x in stream:', 'async for x in stream:', 'for await x in stream:', 'yield from stream'],
          correctOptionIndex: 1,
          hint: '`async` precedes `for`.',
          solution: 'async for x in stream:',
          explanation: '`async for` calls `__anext__()` and awaits each yielded item automatically.',
        },
      ],
      summary: {
        revisionNotes: [
          '`async def` defines a coroutine; `await` suspends at I/O points without blocking other tasks.',
          'Protect external awaits with `asyncio.wait_for(..., timeout=...)` or `asyncio.timeout(...)`.',
          'Use `async with` and `async for` for asynchronous resources and streams.',
        ],
        keySyntax: ['async def main(): res = await call()', 'async for item in stream:'],
      },
    },
    quiz: [
      {
        prompt: 'Why should you avoid calling `time.sleep(5)` inside an `async` coroutine?',
        options: [
          'It blocks the entire event loop so no other coroutines can run',
          'It raises SyntaxError',
          'It deletes local variables',
          'It spawns 5 threads',
        ],
        correctOptionIndex: 0,
        explanation: 'time.sleep blocks the thread running the event loop; use await asyncio.sleep().',
      },
      {
        prompt: 'What does forgetting `await` before calling `fetch_profile(7)` produce?',
        options: ['Executes synchronously', 'Returns an unawaited coroutine object and logs RuntimeWarning', 'Returns None silently without warning', 'Raises IndexError'],
        correctOptionIndex: 1,
        explanation: 'Coroutines return coroutine objects until awaited on an active event loop.',
      },
    ],
  },
  {
    slug: 'advanced-exception-handling',
    moduleSlug: 'reliability-testing',
    moduleTitle: 'Reliability, Testing & Optimization',
    title: 'Advanced Exception Handling',
    topicCategory: 'exceptions',
    orderIndex: 10,
    durationMinutes: 18,
    xpReward: 40,
    explanation:
      'Production Python builds structured domain exception hierarchies inheriting from `Exception`, preserves root-cause tracebacks via exception chaining (`raise NewErr() from orig_err`), and supports Python 3.11+ `ExceptionGroup` / `except*`.',
    realLifeExample:
      'Wrapping low-level `sqlite3.IntegrityError` into a clean domain `DuplicateUserError` while keeping the original SQL error attached for server logs.',
    codeExample: `class CodeBloomError(Exception): pass\nclass ValidationError(CodeBloomError):\n    def __init__(self, field, msg):\n        super().__init__(f"{field}: {msg}")\n\ntry:\n    raise ValidationError("username", "must be at least 3 chars")\nexcept CodeBloomError as e:\n    print("Handled:", e)`,
    expectedOutput: `Handled: username: must be at least 3 chars`,
    stepByStep: [
      'A common base `CodeBloomError` lets callers catch either specific or module-wide errors.',
      '`super().__init__(...)` passes a clear diagnostic message.',
    ],
    practicePrompt: 'Create custom exception `RateLimitError` and catch it in a `try/except` block.',
    practiceStarterCode: `class RateLimitError(Exception): pass\n`,
    practiceSolution: `class RateLimitError(Exception): pass\ntry:\n    raise RateLimitError("Too many requests")\nexcept RateLimitError as e:\n    print("Caught:", e)`,
    richContent: {
      learningObjectives: [
        'Design domain exception hierarchies inheriting from `Exception` with helpful attributes.',
        'Preserve root-cause context cleanly using `raise DomainError(...) from original_err`.',
        'Handle concurrent exceptions cleanly using Python 3.11+ `ExceptionGroup` / `except*`.',
      ],
      whyImportant:
        'Clean exception hierarchies and chaining let API middleware map failures cleanly while retaining exact debugging causes in logs.',
      detailedOverview: [
        'What makes exception handling "advanced"? Beyond catching `ValueError`, larger systems define custom domain exception trees (`ServiceError -> NotFoundError / AuthError`), preserve root causes with `raise ... from err`, and attach structured metadata (like HTTP status codes or field names) directly onto exception objects.',
        'How does Exception Chaining (`from`) work? If your database call fails with `KeyError` and you `raise ConfigLoadError("Missing key") from err`, Python preserves `err` in `__cause__` so logs show BOTH the high-level context AND the exact low-level failure.',
      ],
      syntaxGuide: {
        syntax: `class AppError(Exception):\n    status_code = 500\n\nclass NotFoundError(AppError):\n    status_code = 404\n\ntry:\n    low_level()\nexcept KeyError as err:\n    raise NotFoundError("Item missing") from err`,
        structureNotes:
          'Use `raise NewError() from None` only when you intentionally want to hide sensitive internal tracebacks from callers.',
        breakdown: [
          { token: 'raise A from B', meaning: 'Chains original exception `B` onto `A.__cause__`.' },
          { token: 'raise (bare)', meaning: 'Re-raises the active exception unchanged after logging.' },
        ],
        variations: [
          'Python 3.11+ `add_note("Context...")` attaches extra diagnostic lines to exceptions.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Exception Chaining Preserving Root Cause',
          levelLabel: 'Basic Understanding',
          code: `class ConfigError(Exception): pass\n\ntry:\n    try:\n        int("bad_port")\n    except ValueError as orig:\n        raise ConfigError("Invalid PORT setting") from orig\nexcept ConfigError as err:\n    print("Top error:", err)\n    print("Root cause:", type(err.__cause__).__name__)`,
          expectedOutput: `Top error: Invalid PORT setting\nRoot cause: ValueError`,
          lineByLine: [
            '`from orig` links `ValueError` onto `err.__cause__` cleanly.',
          ],
        },
        {
          title: 'Example 2: Structured Error with HTTP Status Metadata',
          levelLabel: 'Practical Application',
          code: `class ApiError(Exception):\n    def __init__(self, msg, status=400):\n        super().__init__(msg)\n        self.status = status\n\ntry:\n    raise ApiError("Course locked", status=403)\nexcept ApiError as e:\n    print(f"HTTP {e.status}: {e}")`,
          expectedOutput: `HTTP 403: Course locked`,
          lineByLine: [
            'Stores `.status` cleanly on the exception instance for API middleware.',
          ],
        },
        {
          title: 'Example 3: Grouping Multiple Validation Errors with ExceptionGroup',
          levelLabel: 'Real-World Scenario',
          code: `try:\n    raise ExceptionGroup("Form errors", [ValueError("bad email"), KeyError("age")])\nexcept* ValueError as eg:\n    print("Value errors:", [str(e) for e in eg.exceptions])\nexcept* KeyError as eg:\n    print("Missing keys:", [str(e) for e in eg.exceptions])`,
          expectedOutput: `Value errors: ['bad email']\nMissing keys: ["'age'"]`,
          lineByLine: [
            'Python 3.11+ `except*` handles multiple concurrent or batched exceptions selectively.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Web Framework Error Middleware', description: 'Mapping `NotFoundError -> 404`, `AuthError -> 403` globally.' },
      ],
      commonMistakes: [
        {
          title: 'Losing the Original Traceback via raise NewError() Without from',
          errorType: 'Debugging Gap',
          incorrectCode: `except ValueError:\n    raise RuntimeError("Failed")  # hides whether ValueError was intended cause`,
          whyIncorrect: 'Explicit `from err` distinguishes intentional translation from an accidental crash inside `except`.',
          correctedCode: `except ValueError as err:\n    raise RuntimeError("Failed") from err`,
          explanation: 'Always use `raise ... from err`.',
        },
      ],
      bestPractices: [
        'Inherit custom errors from `Exception` (NEVER `BaseException`, which catches `KeyboardInterrupt`).',
        'Include actionable context in error messages.',
      ],
      tipsAndTricks: [
        'In Python 3.11+, attach extra context without losing tracebacks via `err.add_note(f"User ID: {uid}")`.',
      ],
      warningsAndLimitations: [
        'Never inherit custom errors from `BaseException`—catching `BaseException` accidentally swallows `KeyboardInterrupt` and `SystemExit`.',
      ],
      exercises: [
        {
          type: 'Write Code',
          difficulty: 'Medium',
          question: 'Catch `ZeroDivisionError as err` and re-raise `ValueError("Invalid divisor") from err`, then catch `ValueError` and print `e.__cause__`.',
          codeTemplate: `try:\n    try:\n        1 / 0\n    except ZeroDivisionError as err:\n        raise ValueError("Invalid divisor") from err\nexcept ValueError as e:\n    print(e, "| Cause:", type(e.__cause__).__name__)`,
          hint: 'Use `raise ValueError(...) from err`.',
          solution: `try:\n    try:\n        1 / 0\n    except ZeroDivisionError as err:\n        raise ValueError("Invalid divisor") from err\nexcept ValueError as e:\n    print(e, "| Cause:", type(e.__cause__).__name__)`,
          explanation: 'Prints `Invalid divisor | Cause: ZeroDivisionError`.',
        },
        {
          type: 'MCQ',
          difficulty: 'Easy',
          question: 'Which built-in base class should ALL custom application exceptions inherit from?',
          options: ['BaseException', 'Exception', 'object', 'RuntimeError only'],
          correctOptionIndex: 1,
          hint: 'Leaves `SystemExit` and `KeyboardInterrupt` alone.',
          solution: 'Exception',
          explanation: 'Custom exceptions should inherit from `Exception` (or a subclass of it).',
        },
      ],
      summary: {
        revisionNotes: [
          'Subclass `Exception` to build domain error hierarchies with structured attributes.',
          'Always chain translations via `raise NewError(...) from orig_err` so `__cause__` stays intact.',
          'Python 3.11+ `ExceptionGroup` + `except*` handles concurrent batch failures cleanly.',
        ],
        keySyntax: ['class AppError(Exception): pass', 'raise AppError("Failed") from err'],
      },
    },
    quiz: [
      {
        prompt: 'What does `raise NewError("msg") from old_err` do?',
        options: [
          'Chains the original cause onto the new exception',
          'Ignores old_err completely',
          'Retries the function',
          'Logs to a file',
        ],
        correctOptionIndex: 0,
        explanation: 'Exception chaining preserves __cause__ for clear debugging.',
      },
      {
        prompt: 'Why should custom errors inherit from `Exception` instead of `BaseException`?',
        options: ['SyntaxError otherwise', 'So normal `except Exception:` handlers catch them without catching KeyboardInterrupt/SystemExit', 'Faster memory', 'Required by dataclasses'],
        correctOptionIndex: 1,
        explanation: '`SystemExit` and `KeyboardInterrupt` sit directly under `BaseException`, separate from `Exception`.',
      },
    ],
  },
];
