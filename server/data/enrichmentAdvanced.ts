import type { LessonEnrichmentPatch } from './enrichmentBeginner.ts';

export const ADVANCED_ENRICHMENTS: Record<string, LessonEnrichmentPatch> = {
  'advanced-oop': {
    conceptQA: [
      {
        question: 'Why use `@dataclass` and `__slots__` instead of plain classes?',
        answer:
          '`@dataclass` automatically writes `__init__`, `__repr__`, and `__eq__` safely, while `__slots__` eliminates per-instance `__dict__` hashes to shrink RAM on huge object counts.',
      },
      {
        question: 'What is `typing.Protocol` (Structural Subtyping) vs `ABC`?',
        answer:
          '`Protocol` checks interfaces statically by shape/methods without requiring child classes to inherit from a base class—combining duck typing with static type checking.',
      },
    ],
    subtopics: [
      {
        title: '`@dataclass(frozen=True, slots=True)` & `field(default_factory=list)`',
        explanation: 'Use `default_factory` for mutable fields and `slots=True` for lean memory.',
        code: 'from dataclasses import dataclass, field\n\n@dataclass(slots=True)\nclass Task:\n    title: str\n    tags: list[str] = field(default_factory=list)\n\nt = Task("Refactor", ["oop"])\nprint(t)',
        expectedOutput: "Task(title='Refactor', tags=['oop'])",
        whenToUse: 'Data records, DTOs, config objects, and high-volume models.',
      },
    ],
    extraMistakes: [
      {
        title: 'Using Both Inheritance Without `__slots__` on Parent',
        errorType: 'MemoryTrap',
        incorrectCode: 'class Base:\n    pass\nclass Child(Base):\n    __slots__ = ("x",)',
        whyIncorrect: 'Because `Base` still has a `__dict__`, instances of `Child` still allocate `__dict__` unless parents define `__slots__ = ()`.',
        correctedCode: 'class Base:\n    __slots__ = ()\nclass Child(Base):\n    __slots__ = ("x",)\nprint(Child().__slots__)',
        expectedOutput: "('x',)",
        explanation: 'Every base class in a slotted hierarchy should declare `__slots__ = ()`.',
      },
    ],
    keyDefinitions: [
      { term: '@dataclass', definition: 'Class decorator generating boilerplate dunder methods from type-annotated fields.' },
      { term: 'Protocol', definition: 'Static structural typing interface matching methods without explicit inheritance.' },
    ],
    mainConcepts: ['Dataclasses & default_factory', '__slots__ Memory Optimization', 'Structural Protocols'],
    extraExercises: [
      {
        type: 'Predict Output',
        difficulty: 'Medium',
        question: 'What happens if you try to reassign `cfg.port = 8000` on `@dataclass(frozen=True)`?',
        solution: 'FrozenInstanceError (subclass of AttributeError)',
        explanation: '`frozen=True` prevents attribute mutation after construction.',
      },
      {
        type: 'Write Code',
        difficulty: 'Medium',
        question: 'Create `@dataclass class Point: x: int; y: int` and verify equality `Point(1, 2) == Point(1, 2)`.',
        solution: 'from dataclasses import dataclass\n@dataclass\nclass Point:\n    x: int\n    y: int\nprint(Point(1, 2) == Point(1, 2))',
        explanation: '`@dataclass` compares instances field-by-field automatically.',
      },
    ],
  },
  'advanced-decorators': {
    conceptQA: [
      {
        question: 'Why does a parameterized decorator (e.g., `@repeat(3)`) need THREE nested functions?',
        answer:
          'Level 1 (`repeat(3)`) captures the configuration argument and returns Level 2 (the actual decorator taking `fn`), which returns Level 3 (`wrapper(*args, **kwargs)`).',
      },
      {
        question: 'How does `@functools.lru_cache` / `@cache` speed up pure functions?',
        answer:
          'It caches return values keyed by function arguments in memory so repeated calls with identical arguments return in `O(1)` without recomputing.',
      },
    ],
    subtopics: [
      {
        title: 'Parameterized Retry / Repeat Factory',
        explanation: 'Decorator factories accept config parameters cleanly before wrapping the target.',
        code: 'from functools import wraps\n\ndef multiply_result(factor):\n    def decorator(fn):\n        @wraps(fn)\n        def wrapper(*args, **kwargs):\n            return fn(*args, **kwargs) * factor\n        return wrapper\n    return decorator\n\n@multiply_result(10)\ndef base_score(x): return x + 2\n\nprint(base_score(3))',
        expectedOutput: '50',
        whenToUse: 'Configurable retries, rate limits, role checks (`@require_role("admin")`).',
      },
    ],
    extraMistakes: [
      {
        title: 'Passing Unhashable `list` Arguments to `@lru_cache`',
        errorType: 'TypeError',
        incorrectCode: 'from functools import lru_cache\n@lru_cache\ndef total(nums): return sum(nums)\ntotal([1, 2, 3])',
        whyIncorrect: '`lru_cache` hashes arguments into a dictionary; lists are unhashable.',
        correctedCode: 'from functools import lru_cache\n@lru_cache\ndef total(nums): return sum(nums)\nprint(total((1, 2, 3)))',
        expectedOutput: '6',
        explanation: 'Pass immutable tuples instead of lists to cached functions.',
      },
    ],
    keyDefinitions: [
      { term: 'Decorator Factory', definition: 'Function returning a decorator based on configuration arguments.' },
      { term: 'lru_cache', definition: 'Memoization decorator storing bounded recent call results by hashable arguments.' },
    ],
    mainConcepts: ['3-Level Factories', '@wraps Metadata Preservation', 'Memoization & Hashable Args'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Medium',
        question: 'Write `@lru_cache(maxsize=64)` on `fib(n)` and print `fib(10)`.',
        solution: 'from functools import lru_cache\n@lru_cache(maxsize=64)\ndef fib(n):\n    return n if n < 2 else fib(n - 1) + fib(n - 2)\nprint(fib(10))',
        explanation: 'Caching reduces Fibonacci from exponential `O(2^n)` to linear `O(n)`.',
      },
      {
        type: 'Predict Output',
        difficulty: 'Medium',
        question: 'If `@outer` sits above `@inner` on `def f()`, which decorator wrapper executes FIRST when `f()` is called?',
        solution: 'outer’s wrapper runs first, then calls inner’s wrapper.',
        explanation: 'Stacking applies bottom-up during decoration, so outermost wraps around inner.',
      },
    ],
  },
  'context-managers': {
    conceptQA: [
      {
        question: 'How does Python’s context manager protocol (`__enter__` / `__exit__`) work?',
        answer:
          '`with expr as var:` calls `__enter__()` upon entering, binds its return value to `var`, and GUARANTEES `__exit__(exc_type, exc_val, tb)` runs when leaving—even if an exception occurs.',
      },
      {
        question: 'When should you write a context manager using `@contextlib.contextmanager`?',
        answer:
          'Using a `try / yield / finally` generator with `@contextmanager` is far cleaner and less verbose than a full class when you just need setup + guaranteed cleanup.',
      },
    ],
    subtopics: [
      {
        title: 'Timer Context Manager with `@contextmanager`',
        explanation: 'Code before `yield` runs on entry; `finally` runs cleanly on exit.',
        code: 'from contextlib import contextmanager\n\n@contextmanager\ndef step(label):\n    print("Start:", label)\n    try:\n        yield label.upper()\n    finally:\n        print("Cleanup:", label)\n\nwith step("build") as tag:\n    print("Running:", tag)',
        expectedOutput: 'Start: build\nRunning: BUILD\nCleanup: build',
        whenToUse: 'Transactions, locks, temporary directories, and timing blocks.',
      },
    ],
    extraMistakes: [
      {
        title: 'Forgetting `try/finally` Inside `@contextmanager`',
        errorType: 'CleanupLeak',
        incorrectCode: 'from contextlib import contextmanager\n@contextmanager\ndef lock():\n    print("Lock")\n    yield\n    print("Unlock")  # skipped if body raises!',
        whyIncorrect: 'Without `try / finally`, any exception raised inside the `with` body skips `print("Unlock")`.',
        correctedCode: 'from contextlib import contextmanager\n@contextmanager\ndef lock():\n    print("Lock")\n    try:\n        yield\n    finally:\n        print("Unlock")',
        expectedOutput: 'Unlock runs even on exception',
        explanation: 'Always wrap `yield` inside `try ... finally:`.',
      },
    ],
    keyDefinitions: [
      { term: '__exit__', definition: 'Method executed at the end of a `with` block; returning True suppresses the exception.' },
    ],
    mainConcepts: ['__enter__ / __exit__', '@contextmanager Generator', 'try/yield/finally Guarantee'],
    extraExercises: [
      {
        type: 'Understanding',
        difficulty: 'Medium',
        question: 'What does returning `True` from `__exit__` cause Python to do when an exception occurred inside `with`?',
        solution: 'It suppresses the exception instead of propagating it upward.',
        explanation: 'Normally return `False` / `None` so real errors aren’t hidden.',
      },
      {
        type: 'Write Code',
        difficulty: 'Medium',
        question: 'Write a `@contextmanager` printing `"OPEN"` before `yield` and `"CLOSE"` in `finally`.',
        solution: 'from contextlib import contextmanager\n@contextmanager\ndef session():\n    print("OPEN")\n    try: yield\n    finally: print("CLOSE")\nwith session():\n    print("WORK")',
        explanation: '`finally` ensures `"CLOSE"` executes deterministically.',
      },
    ],
  },
  'memory-management': {
    conceptQA: [
      {
        question: 'How does Python store variables vs objects in memory?',
        answer:
          'Objects live on Python’s private heap, while variable names live in scope frames and hold *references* (`id(obj)`) pointing to those heap objects.',
      },
      {
        question: 'What is the difference between shallow copy (`copy()`) and `copy.deepcopy()`?',
        answer:
          'Shallow copy duplicates only the outer container (inner nested lists remain shared), whereas `deepcopy()` recursively clones all nested mutable containers too.',
      },
    ],
    subtopics: [
      {
        title: 'Shallow vs Deep Copy Trap on Nested Lists',
        explanation: 'Verify nested container mutations cleanly with `copy.deepcopy`.',
        code: 'import copy\norig = [[1, 2], [3, 4]]\nshallow = orig.copy()\ndeep = copy.deepcopy(orig)\nshallow[0].append(99)\nprint("Orig after shallow edit:", orig)\nprint("Deep stays clean:", deep)',
        expectedOutput: 'Orig after shallow edit: [[1, 2, 99], [3, 4]]\nDeep stays clean: [[1, 2], [3, 4]]',
        whenToUse: 'Cloning nested configs, game boards, or JSON payloads safely.',
      },
    ],
    keyDefinitions: [
      { term: 'id(obj)', definition: 'Unique integer identity (memory address in CPython) for an object during its lifetime.' },
    ],
    mainConcepts: ['Name-to-Object Binding', 'Mutable Aliasing', 'Shallow vs Deep Copy'],
    extraExercises: [
      {
        type: 'Predict Output',
        difficulty: 'Medium',
        question: 'What is printed when `[ [0]*2 ] * 3` has `grid[0][0] = 5`?',
        codeSnippet: 'grid = [[0] * 2] * 3\ngrid[0][0] = 5\nprint(grid)',
        solution: '[[5, 0], [5, 0], [5, 0]]',
        explanation: '`* 3` repeats references to the SAME inner list! Use `[[0]*2 for _ in range(3)]`.',
      },
      {
        type: 'Write Code',
        difficulty: 'Medium',
        question: 'Create an independent 2x2 zero grid using a list comprehension and modify `grid[0][0] = 7` safely.',
        solution: 'grid = [[0] * 2 for _ in range(2)]\ngrid[0][0] = 7\nprint(grid)',
        explanation: 'A comprehension creates a distinct inner list per row.',
      },
    ],
  },
  'garbage-collection': {
    conceptQA: [
      {
        question: 'How do CPython Reference Counting and Cyclic Garbage Collection work together?',
        answer:
          'Reference counting frees an object immediately the instant its refcount hits `0`, while the cyclic `gc` detector periodically scans container graphs to reclaim cyclic groups (e.g., `a -> b -> a`) that refcounting alone cannot detect.',
      },
      {
        question: 'What is `weakref` and when does it prevent memory leaks?',
        answer:
          'A weak reference (`weakref.ref`) points to an object *without* incrementing its reference count—useful for caches/observers so cached entries expire naturally.',
      },
    ],
    subtopics: [
      {
        title: 'Inspecting Reference Counts with `sys.getrefcount`',
        explanation: 'Note `sys.getrefcount(x)` is 1 higher temporarily because the argument itself creates a temporary reference.',
        code: 'import sys, gc\nitem = ["data"]\ncnt_before = sys.getrefcount(item)\nalias = item\ncnt_after = sys.getrefcount(item)\nprint("Refs:", cnt_before, "->", cnt_after, "| GC tracked:", gc.is_tracked(item))',
        expectedOutput: 'Refs: 2 -> 3 | GC tracked: True',
        whenToUse: 'Diagnosing object retention or memory growth in long-running workers.',
      },
    ],
    keyDefinitions: [
      { term: 'Reference Cycle', definition: 'Objects referencing each other in a loop so refcounts stay > 0 even when unreachable.' },
    ],
    mainConcepts: ['Immediate Refcounting', 'Generational Cyclic GC', 'Weak References'],
    extraExercises: [
      {
        type: 'Understanding',
        difficulty: 'Medium',
        question: 'When does CPython normally deallocate a non-cyclic object after `del x` drops its last reference?',
        solution: 'Immediately when its reference count reaches 0.',
        explanation: 'Reference counting reclaims non-cyclic objects deterministically right away.',
      },
      {
        type: 'Write Code',
        difficulty: 'Medium',
        question: 'Import `gc` and print `len(gc.get_count()) == 3` to verify the 3 GC generations.',
        solution: 'import gc\nprint(len(gc.get_count()) == 3)',
        explanation: 'Python organizes cyclic GC objects across generations 0, 1, and 2.',
      },
    ],
  },
  'multithreading': {
    conceptQA: [
      {
        question: 'What is Python’s GIL and why do threads help I/O-bound tasks more than CPU-bound tasks?',
        answer:
          'In standard CPython, the Global Interpreter Lock (GIL) allows only one thread to execute Python bytecode at once. While waiting on network/disk I/O, threads release the GIL so others run concurrently; CPU loops should use `multiprocessing` instead.',
      },
      {
        question: 'Why do concurrent threads corrupt shared counters without `threading.Lock`?',
        answer:
          '`count += 1` involves read -> add -> write, so interleaving threads causes race conditions. Acquiring a `with lock:` guarantees atomic updates.',
      },
    ],
    subtopics: [
      {
        title: 'Protecting Shared State with `threading.Lock`',
        explanation: 'Always guard shared mutable structures or rely on thread-safe `queue.Queue`.',
        code: 'import threading\nlock = threading.Lock()\nshared = {"count": 0}\nwith lock:\n    shared["count"] += 1\nprint(shared)',
        expectedOutput: "{'count': 1}",
        whenToUse: 'I/O worker pools and safe shared counters.',
      },
    ],
    keyDefinitions: [
      { term: 'GIL', definition: 'Global Interpreter Lock serializing Python bytecode execution per process in CPython.' },
      { term: 'Race Condition', definition: 'Bug caused when unsynchronized threads interleave reads and writes.' },
    ],
    mainConcepts: ['I/O-Bound Concurrency', 'GIL Behavior', 'Locks & Thread Safety'],
    extraExercises: [
      {
        type: 'Understanding',
        difficulty: 'Medium',
        question: 'Why prefer `concurrent.futures.ThreadPoolExecutor` over spawning 500 raw `Thread()` instances?',
        solution: 'Thread pools cap worker count, reuse threads, and surface exceptions cleanly via `future.result()`.',
        explanation: 'Bounded pools avoid OS thread exhaustion.',
      },
      {
        type: 'Understanding',
        difficulty: 'Easy',
        question: 'Which concurrency tool avoids the GIL for heavy pure-Python math calculations?',
        solution: 'Multiprocessing (or C/NumPy extensions releasing the GIL).',
        explanation: 'Separate processes each hold their own GIL.',
      },
    ],
  },
  'multiprocessing': {
    conceptQA: [
      {
        question: 'When should you choose `multiprocessing` over `threading`?',
        answer:
          'Use `multiprocessing` for CPU-bound work (number crunching, image processing, heavy loops) because each process has its own Python interpreter and GIL across multiple CPU cores.',
      },
      {
        question: 'Why is `if __name__ == "__main__":` mandatory with `multiprocessing` on Windows/macOS?',
        answer:
          'Spawn-based child processes re-import the module file—without the `__main__` guard, children recursively spawn infinite new processes!',
      },
    ],
    subtopics: [
      {
        title: 'Process Isolation vs Shared State',
        explanation: 'Processes do NOT share globals; exchange results via return values, `Queue`, or `Pipe`.',
        code: 'def heavy_square(n):\n    return n * n\n\n# In script entry point:\n# with ProcessPoolExecutor() as pool: results = list(pool.map(heavy_square, [2, 3, 4]))\nprint([heavy_square(x) for x in [2, 3, 4]])',
        expectedOutput: '[4, 9, 16]',
        whenToUse: 'Parallelizing CPU-heavy tasks across cores.',
      },
    ],
    keyDefinitions: [
      { term: 'Pickling', definition: 'Serializing Python objects across process boundaries via IPC queues.' },
    ],
    mainConcepts: ['Multi-Core Parallelism', '__main__ Guard', 'IPC & Pickling Cost'],
    extraExercises: [
      {
        type: 'Find Error',
        difficulty: 'Medium',
        question: 'Why can passing a `lambda` directly to `ProcessPoolExecutor().map()` fail?',
        solution: 'Local `lambda` functions cannot be pickled across processes—use a top-level `def` function.',
        explanation: 'Worker functions and arguments must be picklable.',
      },
      {
        type: 'Understanding',
        difficulty: 'Easy',
        question: 'Why can `multiprocessing` actually run slower than a plain loop on tiny fast tasks?',
        solution: 'Process spawn and IPC serialization overhead exceed the computation time.',
        explanation: 'Parallelize coarse chunks, not tiny microseconds-long calls.',
      },
    ],
  },
  'asynchronous-programming': {
    conceptQA: [
      {
        question: 'What is Cooperative Multitasking in asynchronous programming?',
        answer:
          'An event loop switches between coroutines cleanly inside ONE thread whenever a coroutine hits `await` on I/O, avoiding OS thread switching overhead.',
      },
      {
        question: 'Why must you NEVER call blocking `time.sleep()` or `requests.get()` inside an async coroutine?',
        answer:
          'Blocking synchronous calls freeze the entire event loop so NO other concurrent coroutines can make progress.',
      },
    ],
    subtopics: [
      {
        title: 'Event Loop & Non-Blocking `await` Mental Model',
        explanation: 'Asyncio shines when managing hundreds or thousands of concurrent network connections.',
        code: 'import asyncio\n\nasync def fetch(name):\n    await asyncio.sleep(0.01)\n    return f"done:{name}"\n\nasync def main():\n    res = await asyncio.gather(fetch("A"), fetch("B"))\n    print(res)\n\nasyncio.run(main())',
        expectedOutput: "['done:A', 'done:B']",
        whenToUse: 'High-concurrency HTTP servers, WebSockets, and async database/API clients.',
      },
    ],
    keyDefinitions: [
      { term: 'Event Loop', definition: 'Single-threaded scheduler resuming suspended coroutines when I/O completes.' },
    ],
    mainConcepts: ['Event Loop', 'Non-Blocking I/O', 'Sequential vs Concurrent Coroutines'],
    extraExercises: [
      {
        type: 'Understanding',
        difficulty: 'Medium',
        question: 'What happens if you call `async def work()` without `await` or `asyncio.run`?',
        solution: 'It returns an unawaited coroutine object without executing its body.',
        explanation: 'Coroutines must be scheduled on an event loop to run.',
      },
      {
        type: 'Understanding',
        difficulty: 'Easy',
        question: 'What is the async replacement for `time.sleep(1)`?',
        solution: 'await asyncio.sleep(1)',
        explanation: '`asyncio.sleep` yields control back to the event loop without freezing other tasks.',
      },
    ],
  },
  'async-and-await': {
    conceptQA: [
      {
        question: 'What is the difference between awaiting tasks one-by-one vs `asyncio.gather()`?',
        answer:
          'Sequential `await a(); await b()` runs them back-to-back (sum of durations), whereas `asyncio.gather(a(), b())` runs them concurrently (duration of the slowest task).',
      },
      {
        question: 'How do `asyncio.create_task()` and `asyncio.wait_for()` manage concurrent work?',
        answer:
          '`create_task()` schedules a coroutine onto the loop immediately; `wait_for(coro, timeout=...)` cancels cleanly if a slow call misses its deadline.',
      },
    ],
    subtopics: [
      {
        title: 'Timeout Protection with `asyncio.wait_for`',
        explanation: 'Prevent hung downstream operations from holding tasks indefinitely.',
        code: 'import asyncio\n\nasync def quick():\n    await asyncio.sleep(0.01)\n    return "OK"\n\nasync def run():\n    print(await asyncio.wait_for(quick(), timeout=1.0))\n\nasyncio.run(run())',
        expectedOutput: 'OK',
        whenToUse: 'Network requests, streaming consumers, and deadline-bound jobs.',
      },
    ],
    keyDefinitions: [
      { term: 'asyncio.gather()', definition: 'Runs multiple awaitables concurrently and collects all results in order.' },
    ],
    mainConcepts: ['Concurrent gather()', 'create_task()', 'Timeouts & Cancellation'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Medium',
        question: 'Run two `async def ping(n)` coroutines concurrently with `asyncio.gather()` and print results.',
        solution: 'import asyncio\nasync def ping(n): return f"pong:{n}"\nasync def main(): print(await asyncio.gather(ping(1), ping(2)))\nasyncio.run(main())',
        explanation: '`gather` returns results in matching order.',
      },
      {
        type: 'Predict Output',
        difficulty: 'Medium',
        question: 'Two 0.5s async sleeps run via `asyncio.gather()` finish in roughly how long?',
        solution: '~0.5 seconds (concurrently, not 1.0s)',
        explanation: 'Both timers run overlapping on the event loop.',
      },
    ],
  },
  'advanced-exception-handling': {
    conceptQA: [
      {
        question: 'How do you preserve exception context cleanly (`raise NewErr(...) from err`)?',
        answer:
          'Exception chaining with `raise ServiceError("...") from err` keeps the original root-cause traceback intact (`__cause__`) while presenting a clean domain error to callers.',
      },
      {
        question: 'When should you create a custom Exception hierarchy?',
        answer:
          'Define a base `class AppError(Exception):` and specific subclasses (`AuthError`, `ValidationError`) so callers can catch specific errors or the whole module cleanly.',
      },
    ],
    subtopics: [
      {
        title: 'Domain Error Hierarchy + `raise ... from err`',
        explanation: 'Wrap low-level parser errors into clear application errors without hiding root tracebacks.',
        code: 'class ConfigError(Exception): pass\n\ndef load_port(raw):\n    try:\n        return int(raw)\n    except ValueError as err:\n        raise ConfigError(f"Invalid port: {raw}") from err\n\ntry:\n    load_port("abc")\nexcept ConfigError as e:\n    print(e, "| caused by:", type(e.__cause__).__name__)',
        expectedOutput: 'Invalid port: abc | caused by: ValueError',
        whenToUse: 'Libraries, SDKs, APIs, and layered backend services.',
      },
    ],
    keyDefinitions: [
      { term: 'Exception Chaining', definition: 'Linking a wrapper exception to its root cause using `raise ... from orig`.' },
    ],
    mainConcepts: ['Custom Exception Trees', 'raise ... from err', 'suppress & Logging'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Medium',
        question: 'Define `ValidationError(Exception)` and raise it when `score < 0`.',
        solution: 'class ValidationError(Exception): pass\ndef check(score):\n    if score < 0: raise ValidationError("Negative score")\ncheck(10)\nprint("Valid")',
        explanation: 'Custom exceptions communicate exact failure intent.',
      },
      {
        type: 'Understanding',
        difficulty: 'Medium',
        question: 'What is stored in `err.__cause__` when using `raise NewError() from old_err`?',
        solution: 'The explicit `old_err` instance.',
        explanation: 'Helps engineers trace high-level failures back to root causes.',
      },
    ],
  },
  'testing-with-pytest': {
    conceptQA: [
      {
        question: 'Why are automated tests (`assert`, `unittest`, `pytest`) critical in real engineering?',
        answer:
          'Tests verify edge cases automatically on every code change so refactoring never quietly breaks existing features.',
      },
      {
        question: 'How do `@pytest.mark.parametrize` and fixtures avoid duplicated test code?',
        answer:
          'Fixtures share clean test setup/data across tests, while `@pytest.mark.parametrize` runs one clean test body over dozens of input/expected pairs.',
      },
    ],
    subtopics: [
      {
        title: 'Arrange -> Act -> Assert & Testing Expected Exceptions',
        explanation: 'Test both happy paths and expected error conditions cleanly.',
        code: 'def divide(a, b):\n    if b == 0: raise ValueError("zero")\n    return a / b\n\nassert divide(10, 2) == 5.0\ntry:\n    divide(1, 0)\n    assert False, "Expected ValueError"\nexcept ValueError:\n    print("All assertions passed!")',
        expectedOutput: 'All assertions passed!',
        whenToUse: 'Every utility function, API handler, and bug fix regression test.',
      },
    ],
    keyDefinitions: [
      { term: 'Fixture', definition: 'Reusable setup dependency injected into pytest test functions.' },
    ],
    mainConcepts: ['Arrange-Act-Assert', 'Parametrized Inputs', 'Mocking & Error Assertions'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Easy',
        question: 'Write two `assert` checks verifying `sorted([3, 1, 2]) == [1, 2, 3]` and `len([]) == 0`.',
        solution: 'assert sorted([3, 1, 2]) == [1, 2, 3]\nassert len([]) == 0\nprint("Passed")',
        explanation: 'Assertions raise `AssertionError` immediately if expectations fail.',
      },
      {
        type: 'Find Error',
        difficulty: 'Medium',
        question: 'Why can `assert` statements NEVER replace `if ... raise ValueError` for user input validation?',
        solution: 'Running `python -O` strips all `assert` statements completely!',
        explanation: 'Use `assert` for tests/invariants; always raise real exceptions in production.',
      },
    ],
  },
  'debugging-techniques': {
    conceptQA: [
      {
        question: 'What is a systematic debugging workflow instead of random code edits?',
        answer:
          'Reproduce reliably with minimal input -> read the FULL traceback bottom-up -> inspect variable state at the failing line (`breakpoint()` / structured logging) -> fix root cause -> add regression test.',
      },
      {
        question: 'Why does `logging` beat `print()` debugging in production software?',
        answer:
          '`logging` provides severity levels (`INFO`, `WARNING`, `ERROR`), timestamps, module names, and toggles cleanly via config without editing source files.',
      },
    ],
    subtopics: [
      {
        title: 'Structured Logging & `repr()` Inspection',
        explanation: 'Printing `repr(x)` reveals hidden whitespace or wrong types (`"5"` vs `5`) immediately.',
        code: 'import logging\nlogging.basicConfig(level=logging.INFO, format="%(levelname)s: %(message)s")\nraw_age = " 21 "\nlogging.info("Parsed input repr=%s", repr(raw_age))',
        expectedOutput: 'INFO: Parsed input repr=\' 21 \'',
        whenToUse: 'Tracking down subtle string-whitespace, type, or API state bugs.',
      },
    ],
    keyDefinitions: [
      { term: 'Traceback', definition: 'Call-stack report showing where an unhandled exception occurred (read bottom line first!).' },
    ],
    mainConcepts: ['Reading Tracebacks Bottom-Up', 'repr() Type Inspection', 'breakpoint() & logging'],
    extraExercises: [
      {
        type: 'Understanding',
        difficulty: 'Easy',
        question: 'Which part of a Python traceback shows the exact error class and message?',
        solution: 'The bottom-most line of the traceback.',
        explanation: 'Read the error type/message at the bottom first, then walk up to your own file line.',
      },
      {
        type: 'Write Code',
        difficulty: 'Easy',
        question: 'Print `repr("42 ")` so hidden trailing space is visible.',
        solution: 'print(repr("42 "))',
        explanation: '`repr()` wraps strings in quotes so invisible spaces show clearly.',
      },
    ],
  },
  'performance-optimization': {
    conceptQA: [
      {
        question: 'What is the #1 rule of performance optimization in Python?',
        answer:
          'Measure first (`timeit` / `cProfile`) before guessing! Choosing an `O(1)` set/dict lookup over an `O(n)` list scan yields far bigger wins than micro-tweaking syntax.',
      },
      {
        question: 'Why is `"".join(parts)` much faster than `s += part` inside a large loop?',
        answer:
          'Because strings are immutable, repeated `+=` copies the growing string `O(n^2)` times, whereas `"".join(parts)` allocates once in `O(n)` linear time.',
      },
    ],
    subtopics: [
      {
        title: '`set` Lookup (`O(1)`) vs `list` Linear Scan (`O(n)`)',
        explanation: 'Converting membership collections to a `set` eliminates nested-loop bottlenecks.',
        code: 'allowed = {"py", "sql", "js"}\nchecks = ["go", "py", "rust", "sql"]\nmatches = [c for c in checks if c in allowed]\nprint("Matches:", matches)',
        expectedOutput: "Matches: ['py', 'sql']",
        whenToUse: 'Filtering logs, deduplicating IDs, or comparing large datasets.',
      },
    ],
    keyDefinitions: [
      { term: 'Big-O Complexity', definition: 'How runtime or memory grows as input size `n` increases (`O(1)`, `O(n)`, `O(n^2)`).' },
    ],
    mainConcepts: ['Profile Before Optimizing', 'Algorithmic Complexity (O(1) vs O(n))', '"".join() vs +='],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Easy',
        question: 'Join `["Code", "Bloom", "Py"]` into `"Code-Bloom-Py"` using `"-".join(...)`.',
        solution: 'print("-".join(["Code", "Bloom", "Py"]))',
        explanation: '`str.join()` joins strings cleanly in linear time.',
      },
      {
        type: 'Understanding',
        difficulty: 'Medium',
        question: 'What is the average time complexity of `key in my_dict`?',
        solution: 'O(1) constant time (hash table lookup).',
        explanation: 'Hashing avoids scanning every entry.',
      },
    ],
  },
  'type-hints': {
    conceptQA: [
      {
        question: 'Do Python type hints enforce types at runtime?',
        answer:
          'No! Standard type hints (`x: int -> str`) are ignored by Python at runtime (aside from libraries like Pydantic/FastAPI); tools like `mypy` and Pyright check them statically before you run the code.',
      },
      {
        question: 'How do you annotate optional values, lists, and dictionaries in modern Python 3.10+?',
        answer:
          'Write `list[int]`, `dict[str, float]`, and `str | None = None` directly using clean built-in syntax.',
      },
    ],
    subtopics: [
      {
        title: 'Modern `str | None` and `list[T]` Annotations',
        explanation: 'Clear type hints turn function headers into self-checking documentation.',
        code: 'def average_scores(scores: list[int], fallback: float = 0.0) -> float:\n    if not scores:\n        return fallback\n    return sum(scores) / len(scores)\n\nprint(average_scores([80, 90, 100]))',
        expectedOutput: '90.0',
        whenToUse: 'All shared modules, APIs, dataclasses, and team codebases.',
      },
    ],
    keyDefinitions: [
      { term: 'Static Type Checker', definition: 'Analyzer (`mypy`, `pyright`) finding type bugs before execution.' },
    ],
    mainConcepts: ['Zero Runtime Overhead', 'Static Analysis (mypy/pyright)', 'Union (|) & Generics'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Easy',
        question: 'Add complete parameter and return type hints to `def full_name(first, last): return f"{first} {last}"`.',
        solution: 'def full_name(first: str, last: str) -> str:\n    return f"{first} {last}"\nprint(full_name("Ada", "Lovelace"))',
        explanation: 'Explicit `str` and `-> str` clarify contract for both editors and readers.',
      },
      {
        type: 'Understanding',
        difficulty: 'Easy',
        question: 'What happens at runtime if you call `def f(x: int) -> int: return x + "a"`?',
        solution: 'Python executes it normally until `x + "a"` fails—hints do not block the call beforehand.',
        explanation: 'Hints inform linters/IDEs rather than acting as runtime casts.',
      },
    ],
  },
  'design-patterns': {
    conceptQA: [
      {
        question: 'What are Design Patterns in Python, and why are they often simpler in Python than Java?',
        answer:
          'Design patterns are proven structural blueprints (Strategy, Factory, Observer, Singleton). Because Python functions are first-class objects and modules are singletons natively, many patterns simplify to clean functions or dictionaries.',
      },
      {
        question: 'When should you use Strategy or Factory instead of growing `if/elif` chains?',
        answer:
          'When adding new formats/providers frequently, mapping keys in a dictionary (`STRATEGIES = {"csv": export_csv, "json": export_json}`) lets you add behaviors without editing core dispatch code.',
      },
    ],
    subtopics: [
      {
        title: 'Pythonic Dictionary-Dispatch Strategy Pattern',
        explanation: 'Map strategy names directly to clean callable functions.',
        code: 'STRATEGIES = {\n    "upper": lambda s: s.upper(),\n    "title": lambda s: s.title(),\n}\ndef apply_fmt(mode, text):\n    return STRATEGIES[mode](text)\n\nprint(apply_fmt("title", "hello codebloom"))',
        expectedOutput: 'Hello Codebloom',
        whenToUse: 'Exporters, pricing engines, payment gateways, and command routers.',
      },
    ],
    keyDefinitions: [
      { term: 'Strategy Pattern', definition: 'Swapping interchangeable algorithms cleanly behind a common interface or dispatch map.' },
    ],
    mainConcepts: ['First-Class Functions as Strategies', 'Factory Pattern', 'Avoiding Over-Engineering'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Medium',
        question: 'Create a factory function `make_greeter(lang)` returning `"Namaste"` for `"hi"` and `"Hello"` for `"en"`.',
        solution: 'def make_greeter(lang):\n    return {"hi": "Namaste", "en": "Hello"}.get(lang, "Hi")\nprint(make_greeter("hi"))',
        explanation: 'Dict-backed factories avoid long `if/elif` ladders.',
      },
      {
        type: 'Understanding',
        difficulty: 'Easy',
        question: 'Why does Python rarely need a heavyweight Singleton class?',
        solution: 'A Python module is already loaded and cached once per process by `sys.modules`.',
        explanation: 'Module-level instances behave naturally as singletons.',
      },
    ],
  },
  'database-connectivity': {
    conceptQA: [
      {
        question: 'Why must SQL queries ALWAYS use parameterized placeholders (`?` or `%s`) instead of f-strings?',
        answer:
          'Formatting user values directly into SQL (`f"... {name}"`) exposes your database to **SQL Injection** attacks. Parameterized queries keep SQL code strictly separated from user data.',
      },
      {
        question: 'How do transactions (`commit()` and `rollback()`) protect database integrity?',
        answer:
          'Transactions group multiple SQL updates so either ALL succeed together (`commit`) or NONE take effect if any step errors (`rollback`).',
      },
    ],
    subtopics: [
      {
        title: 'Safe Parameterized Query Structure (`?` Placeholders)',
        explanation: 'Always pass values as a separate tuple `(user_id,)` rather than interpolating strings.',
        code: '# Safe parameterized pattern (conceptual with standard sqlite3):\nquery = "SELECT id, title FROM lessons WHERE level = ? AND xp >= ?"\nparams = ("beginner", 20)\nprint("SQL:", query)\nprint("Bound params:", params)',
        expectedOutput: "SQL: SELECT id, title FROM lessons WHERE level = ? AND xp >= ?\nBound params: ('beginner', 20)",
        whenToUse: 'Every database INSERT, SELECT, UPDATE, or DELETE using dynamic inputs.',
      },
    ],
    keyDefinitions: [
      { term: 'SQL Injection', definition: 'Security vulnerability caused by concatenating untrusted text into SQL syntax.' },
    ],
    mainConcepts: ['Parameterized Queries', 'Transactions (ACID)', 'Closing Connections Safely'],
    extraExercises: [
      {
        type: 'Find Error',
        difficulty: 'Medium',
        question: 'Fix the SQL Injection risk in `cursor.execute(f"SELECT * FROM users WHERE name = \'{name}\'")`.',
        solution: 'cursor.execute("SELECT * FROM users WHERE name = ?", (name,))',
        explanation: 'Pass `(name,)` as bound parameters.',
      },
      {
        type: 'Understanding',
        difficulty: 'Easy',
        question: 'What does `conn.rollback()` do if the second SQL statement in a transfer fails?',
        solution: 'Undoes partial changes from the current transaction so money/data stays consistent.',
        explanation: 'Transactions guarantee atomic all-or-nothing writes.',
      },
    ],
  },
  'advanced-api-development': {
    conceptQA: [
      {
        question: 'What makes an HTTP API production-ready beyond returning JSON?',
        answer:
          'Strict schema validation (types, bounds), authentication/authorization checks on every owned resource, proper status codes (`400`/`401`/`403`/`404`), pagination, and rate limiting.',
      },
      {
        question: 'Why enforce IDOR (ownership) checks on routes like `GET /sessions/:id`?',
        answer:
          'Checking only that a user is logged in is insufficient—you must verify `WHERE id = ? AND user_id = ?` so one user cannot read or modify another user’s private data.',
      },
    ],
    subtopics: [
      {
        title: 'Validating Input Boundaries Cleanly',
        explanation: 'Reject malformed payloads early with `400 Bad Request` and structured error messages.',
        code: 'def validate_payload(body):\n    title = str(body.get("title", "")).strip()\n    if not title or len(title) > 100:\n        return False, "Title must be 1-100 chars"\n    return True, title\n\nprint(validate_payload({"title": "Python API"}))\nprint(validate_payload({"title": ""}))',
        expectedOutput: "(True, 'Python API')\n(False, 'Title must be 1-100 chars')",
        whenToUse: 'Every POST/PUT/PATCH endpoint accepting user input.',
      },
    ],
    keyDefinitions: [
      { term: 'IDOR', definition: 'Insecure Direct Object Reference — failing to check resource ownership by `user_id`.' },
    ],
    mainConcepts: ['Schema Validation', 'Ownership / AuthZ Checks', 'Consistent Error Envelopes'],
    extraExercises: [
      {
        type: 'Understanding',
        difficulty: 'Medium',
        question: 'Which HTTP status code distinguishes "Not logged in" from "Logged in, but lacks permission"?',
        solution: '401 Unauthorized (unauthenticated) vs 403 Forbidden (lacks permission).',
        explanation: '401 requests login; 403 denies access to a forbidden resource.',
      },
      {
        type: 'Write Code',
        difficulty: 'Easy',
        question: 'Write `clamp_page(page, limit)` ensuring `page >= 1` and `1 <= limit <= 100`.',
        solution: 'def clamp_page(page, limit):\n    return max(1, page), max(1, min(100, limit))\nprint(clamp_page(0, 500))',
        explanation: 'Bounding pagination prevents huge unbounded queries.',
      },
    ],
  },
  'security-fundamentals': {
    conceptQA: [
      {
        question: 'Why must passwords NEVER be stored in plain text or encrypted reversibly—only hashed with per-user salts?',
        answer:
          'Modern slow adaptive hashes (bcrypt/Argon2/scrypt) are one-way and use unique salts so leaked database dumps cannot be reversed or cracked via rainbow tables.',
      },
      {
        question: 'How do you handle API keys and secrets safely in Python projects?',
        answer:
          'Store secrets in environment variables (`.env` excluded by `.gitignore`, read via `os.environ`)—never hardcode keys inside `.py` files or return them in API errors.',
      },
    ],
    subtopics: [
      {
        title: 'Cryptographic Randomness (`secrets`) vs `random`',
        explanation: 'Never use `random` for tokens or passwords; always use `secrets` which uses OS CSPRNG.',
        code: 'import secrets\ntoken = secrets.token_hex(8)\nprint("Token length:", len(token), "| Secure random generated:", len(token) == 16)',
        expectedOutput: 'Token length: 16 | Secure random generated: True',
        whenToUse: 'Session tokens, reset codes, CSRF tokens, and API keys.',
      },
    ],
    keyDefinitions: [
      { term: 'secrets Module', definition: 'Python standard module for cryptographically secure random tokens.' },
    ],
    mainConcepts: ['Hashed & Salted Passwords', 'Environment Secrets', 'secrets vs random'],
    extraExercises: [
      {
        type: 'Find Error',
        difficulty: 'Medium',
        question: 'Why is `random.randint(1000, 9999)` unsafe for generating password-reset codes?',
        solution: '`random` uses predictable Mersenne Twister PRNG; use `secrets` instead.',
        explanation: 'Security-sensitive codes require cryptographic randomness.',
      },
      {
        type: 'Understanding',
        difficulty: 'Easy',
        question: 'Why use `hmac.compare_digest(a, b)` instead of `a == b` when verifying secret tokens?',
        solution: 'Constant-time comparison prevents timing side-channel attacks.',
        explanation: 'Standard `==` short-circuits on the first mismatched byte.',
      },
    ],
  },
  'advanced-practical-projects': {
    conceptQA: [
      {
        question: 'How do you organize a production Python service cleanly (`routes`, `services`, `models`)?',
        answer:
          'Separate HTTP/CLI transport layers from core domain services and persistence helpers so business rules remain framework-independent and trivially unit-testable.',
      },
      {
        question: 'What checklist ensures an advanced project is production-grade?',
        answer:
          'Type hints + linting, automated tests for edge cases, clear configuration via env vars, graceful error handling/logging, and reproducible dependencies.',
      },
    ],
    subtopics: [
      {
        title: 'Clean Layered Service Boundary',
        explanation: 'Return structured domain objects rather than coupling business rules to UI printing.',
        code: 'def score_submission(passed: int, total: int) -> dict:\n    pct = round((passed / total) * 100) if total else 0\n    return {"passed": passed, "total": total, "percent": pct, "ok": passed == total}\n\nprint(score_submission(4, 5))',
        expectedOutput: "{'passed': 4, 'total': 5, 'percent': 80, 'ok': False}",
        whenToUse: 'Any real-world backend workflow or capstone project.',
      },
    ],
    keyDefinitions: [
      { term: 'Layered Architecture', definition: 'Separating presentation/routes, business logic/services, and storage cleanly.' },
    ],
    mainConcepts: ['Clean Boundaries', 'Testability', 'Config & Observability'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Medium',
        question: 'Implement a pure `paginate(items, page, size)` helper returning `(slice_items, total_pages)`.',
        solution: 'import math\ndef paginate(items, page=1, size=5):\n    start = (max(1, page) - 1) * size\n    return items[start:start + size], math.ceil(len(items) / size)\nprint(paginate(list(range(12)), 2, 5))',
        explanation: 'Pure helpers stay easy to reuse across REST or CLI apps.',
      },
      {
        type: 'Understanding',
        difficulty: 'Easy',
        question: 'Why avoid putting SQL queries directly inside React/UI or raw CLI prompt loops?',
        solution: 'Mixing concerns prevents automated unit testing and duplicates validation logic.',
        explanation: 'Keep persistence cleanly inside service/repository modules.',
      },
    ],
  },
  'package-management': {
    conceptQA: [
      {
        question: 'Why has `pyproject.toml` become the modern Python standard replacing `setup.py`?',
        answer:
          '`pyproject.toml` declares build backend, project metadata, runtime dependencies, dev dependencies, and tool settings (`pytest`, `ruff`, `mypy`) in one declarative TOML file.',
      },
      {
        question: 'How do semantic versioning ranges (`>=1.2,<2.0`) prevent accidental breaking updates?',
        answer:
          'Major bumps (`2.0`) can introduce breaking API changes, whereas pinning/bounding minor ranges keeps patches safe and reproducible.',
      },
    ],
    subtopics: [
      {
        title: 'Declaring Dependencies & Entry Scripts Cleanly',
        explanation: 'Modern `pyproject.toml` projects expose CLI scripts cleanly via `[project.scripts]`.',
        code: 'semver = (1, 4, 2)\nmajor, minor, patch = semver\nprint(f"Compatible upgrade range: >={major}.{minor}.0,< {major + 1}.0.0")',
        expectedOutput: 'Compatible upgrade range: >=1.4.0,< 2.0.0',
        whenToUse: 'Sharing packages, CLIs, or deploying reproducible services.',
      },
    ],
    keyDefinitions: [
      { term: 'pyproject.toml', definition: 'Unified PEP 518/621 configuration file for Python packaging and tooling.' },
      { term: 'SemVer', definition: 'MAJOR.MINOR.PATCH versioning communicating breaking vs backwards-compatible changes.' },
    ],
    mainConcepts: ['pyproject.toml Standard', 'Semantic Versioning', 'Lockfiles & Editable Installs'],
    extraExercises: [
      {
        type: 'Understanding',
        difficulty: 'Easy',
        question: 'What does `pip install -e .` do during local package development?',
        solution: 'Installs the local package in editable mode so code changes apply immediately without re-installing.',
        explanation: 'Essential for developing libraries and multi-package repos.',
      },
      {
        type: 'Understanding',
        difficulty: 'Easy',
        question: 'In SemVer `2.5.1`, which number increments for a backward-incompatible API break?',
        solution: 'MAJOR (2 -> 3)',
        explanation: 'MAJOR signals breaking changes; MINOR adds compatible features; PATCH fixes bugs.',
      },
    ],
  },
};
