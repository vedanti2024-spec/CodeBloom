import type { LessonSeed } from './lessonTypes.ts';

export const ADVANCED_PART_2: LessonSeed[] = [
  {
    slug: 'testing-with-pytest',
    moduleSlug: 'reliability-testing',
    moduleTitle: 'Reliability, Testing & Optimization',
    title: 'Testing with Pytest & Assertions',
    topicCategory: 'testing',
    orderIndex: 11,
    durationMinutes: 20,
    xpReward: 45,
    explanation:
      'Automated testing verifies correctness continuously and catches regressions before code ships. Pytest lets you write clean `test_*` functions using plain `assert`, reusable `@pytest.fixture` setup, `@pytest.mark.parametrize` test matrices, and `unittest.mock` isolation.',
    realLifeExample:
      'Running a test suite that verifies 0%, 20%, 100%, and negative invalid discounts automatically in 0.2 seconds before deploying.',
    codeExample: `def discount(price, pct):\n    if pct < 0 or pct > 100:\n        raise ValueError("Invalid percentage")\n    return round(price * (1 - pct / 100), 2)\n\nassert discount(100, 20) == 80.0\nassert discount(50, 0) == 50.0\nprint("All unit assertions passed!")`,
    expectedOutput: `All unit assertions passed!`,
    stepByStep: [
      '`assert` validates expected outputs cleanly.',
      'Edge cases (like `pct < 0`) should also be tested for raising expected errors.',
    ],
    practicePrompt: 'Write `clamp(val, lo, hi)` and 3 `assert` statements testing normal, below-min, and above-max cases.',
    practiceStarterCode: `def clamp(val, lo, hi):\n    return max(lo, min(val, hi))\n`,
    practiceSolution: `def clamp(val, lo, hi):\n    return max(lo, min(val, hi))\nassert clamp(5, 0, 10) == 5\nassert clamp(-3, 0, 10) == 0\nassert clamp(99, 0, 10) == 10\nprint("Passed!")`,
    richContent: {
      learningObjectives: [
        'Structure readable unit tests with Arrange -> Act -> Assert using plain `assert`.',
        'Verify raised exceptions via `pytest.raises(...)` / `assertRaises` and cover matrices via `@pytest.mark.parametrize`.',
        'Isolate external network or DB calls using `unittest.mock` and dependency injection.',
      ],
      whyImportant:
        'Automated test suites catch regressions within seconds of every refactor, giving teams confidence to deploy changes rapidly.',
      detailedOverview: [
        'Why automated testing matters: Manual `print()` checks are easily forgotten after refactoring. Automated unit tests run every assertion deterministically in milliseconds and protect every feature as the codebase grows.',
        'How Pytest works: Pytest automatically discovers files named `test_*.py` or `*_test.py` and runs functions named `test_*()`. When an `assert a == b` fails, Pytest rewrites the AST to display the exact left and right values without needing `assertEqual`.',
        'Testing exceptions, parametrization, and mocking: Use `pytest.raises(ValueError)` (or `unittest.TestCase.assertRaises`) to verify invalid inputs fail loudly; use `@pytest.mark.parametrize` to test 10 input-output cases without duplicating test functions; use `unittest.mock.patch` to isolate external network/API calls.',
      ],
      syntaxGuide: {
        syntax: `import pytest\n\n@pytest.mark.parametrize("price,pct,expected", [(100, 20, 80.0), (50, 0, 50.0)])\ndef test_discount(price, pct, expected):\n    assert discount(price, pct) == expected\n\ndef test_invalid_discount():\n    with pytest.raises(ValueError):\n        discount(100, -5)`,
        structureNotes:
          'Arrange -> Act -> Assert is the universal 3-step structure for clear, readable tests.',
        breakdown: [
          { token: '@pytest.fixture', meaning: 'Provides clean, isolated test data or DB connections per test.' },
          { token: '@pytest.mark.parametrize', meaning: 'Runs one test function across multiple input/expected tuples.' },
          { token: 'pytest.raises(Err)', meaning: 'Asserts that calling code raises `Err`.' },
        ],
        variations: [
          'Standard library `unittest` provides built-in `TestCase` and `unittest.mock` with zero third-party installs.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Parametrized Matrix Style in Standard Python',
          levelLabel: 'Basic Understanding',
          code: `def is_even(n): return n % 2 == 0\n\ncases = [(2, True), (3, False), (0, True), (-4, True)]\nfor num, expected in cases:\n    assert is_even(num) == expected, f"Failed for {num}"\nprint("All", len(cases), "cases passed!")`,
          expectedOutput: `All 4 cases passed!`,
          lineByLine: [
            'Table-driven test cases check normal, zero, and negative inputs uniformly.',
          ],
        },
        {
          title: 'Example 2: Verifying Exception Behavior with unittest',
          levelLabel: 'Practical Application',
          code: `import unittest\n\ndef divide(a, b):\n    if b == 0: raise ValueError("Zero divisor")\n    return a / b\n\ntc = unittest.TestCase()\ntc.assertEqual(divide(10, 2), 5.0)\nwith tc.assertRaises(ValueError):\n    divide(10, 0)\nprint("Exception and happy-path checks passed!")`,
          expectedOutput: `Exception and happy-path checks passed!`,
          lineByLine: [
            '`assertRaises(ValueError)` passes ONLY if `divide(10, 0)` raises `ValueError`.',
          ],
        },
        {
          title: 'Example 3: Isolating Dependencies with unittest.mock',
          levelLabel: 'Real-World Scenario',
          code: `from unittest.mock import MagicMock\n\ndef get_greeting(api_client, uid):\n    user = api_client.fetch_user(uid)\n    return f"Hello, {user['name']}!"\n\nfake_api = MagicMock()\nfake_api.fetch_user.return_value = {"name": "Asha"}\nprint(get_greeting(fake_api, 42))\nfake_api.fetch_user.assert_called_once_with(42)`,
          expectedOutput: `Hello, Asha!`,
          lineByLine: [
            'Dependency injection + `MagicMock` tests business logic offline without hitting a live server.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'CI/CD Quality Gates', description: 'Running `pytest` automatically on every GitHub pull request.' },
      ],
      commonMistakes: [
        {
          title: 'Writing assert (a == b, "msg") With Parentheses',
          errorType: 'Syntax Trap',
          incorrectCode: `assert (1 == 2, "Should fail")  # ALWAYS True because tuple is non-empty!`,
          whyIncorrect: 'In Python, `assert (cond, msg)` evaluates a non-empty 2-element tuple, which is ALWAYS truthy!',
          correctedCode: `assert 1 == 1, "Should match"\nprint("No parentheses around assert tuple!")`,
          explanation: 'Never put outer parentheses around `assert cond, msg`.',
        },
      ],
      bestPractices: [
        'Test edge cases (empty inputs, boundaries, error paths), not just happy paths.',
        'Keep tests independent—no test should rely on state left behind by a previous test.',
      ],
      tipsAndTricks: [
        'Use `tmp_path` fixture in `pytest` for automatic cleanup of temporary test files.',
      ],
      warningsAndLimitations: [
        'Writing `assert (cond, "message")` with outer parentheses creates a non-empty tuple that ALWAYS evaluates truthy!',
      ],
      exercises: [
        {
          type: 'Write Code',
          difficulty: 'Medium',
          question: 'Write `normalize_email(s)` and table-driven assertions verifying whitespace stripping, lowercasing, and invalid `@` error.',
          codeTemplate: `def normalize_email(s):\n    clean = s.strip().lower()\n    if "@" not in clean: raise ValueError("Invalid email")\n    return clean`,
          hint: 'Raise `ValueError` if `"@"` is missing after `.strip().lower()`.',
          solution: `def normalize_email(s):\n    clean = s.strip().lower()\n    if "@" not in clean: raise ValueError("Invalid email")\n    return clean\nassert normalize_email("  A@B.COM ") == "a@b.com"\nprint("Verified!")`,
          explanation: 'Tests both normalization and validation.',
        },
        {
          type: 'MCQ',
          difficulty: 'Easy',
          question: 'Why does `assert (2 + 2 == 5, "Math broken")` NEVER raise `AssertionError`?',
          options: ['Pytest disables math checks', 'Parentheses create a non-empty 2-tuple which is always truthy', 'Strings are ignored', '2 + 2 == 5 only runs in Python 2'],
          correctOptionIndex: 1,
          hint: 'Look at the commas inside `(...)`.',
          solution: 'Parentheses create a non-empty 2-tuple which is always truthy',
          explanation: 'Any non-empty tuple is truthy in Python; write `assert 2 + 2 == 5, "msg"` without outer parentheses.',
        },
      ],
      summary: {
        revisionNotes: [
          'Pytest discovers `test_*.py` files and `test_*()` functions automatically.',
          'Follow Arrange -> Act -> Assert, test edge/error cases with `pytest.raises`, and mock external I/O.',
          'Never wrap `assert cond, msg` in outer parentheses.',
        ],
        keySyntax: ['@pytest.mark.parametrize("a,exp", [(1, 2)])', 'with pytest.raises(ValueError): ...'],
      },
    },
    quiz: [
      {
        prompt: 'How does pytest discover test functions by default?',
        options: [
          'Functions starting with test_ in test_*.py files',
          'Functions decorated with @unit',
          'Only classes named Main',
          'Functions ending with _run',
        ],
        correctOptionIndex: 0,
        explanation: 'Pytest discovers files named test_*.py or *_test.py and functions starting with test_.',
      },
      {
        prompt: 'Which tool lets a unit test simulate an HTTP client without calling the live internet?',
        options: ['timeit', 'unittest.mock.MagicMock / patch', 'gc.collect()', 'pickle'],
        correctOptionIndex: 1,
        explanation: '`unittest.mock` swaps real external dependencies for controllable test doubles.',
      },
    ],
  },
  {
    slug: 'debugging-techniques',
    moduleSlug: 'reliability-testing',
    moduleTitle: 'Reliability, Testing & Optimization',
    title: 'Debugging Techniques',
    topicCategory: 'testing',
    orderIndex: 12,
    durationMinutes: 18,
    xpReward: 40,
    explanation:
      'Systematic debugging replaces guesswork with scientific inspection: reading tracebacks bottom-up, using `f"{var=}"` debug f-strings, configuring Python’s `logging` module, stepping interactively with `breakpoint()` (`pdb`), and inspecting stack frames with `traceback`.',
    realLifeExample:
      'Instead of scattering 20 `print("here")` calls and deleting them later, structured `logging.debug()` and `f"{idx=} {val=}"` pinpoint the exact failing state immediately.',
    codeExample: `import logging\nlogging.basicConfig(level=logging.INFO, format="%(levelname)s: %(message)s")\n\ndef average(nums):\n    logging.info(f"Computing average for {len(nums)} items")\n    return sum(nums) / len(nums)\n\nprint("Result:", average([10, 20, 30]))`,
    expectedOutput: `INFO: Computing average for 3 items\nResult: 20.0`,
    stepByStep: [
      '`logging` formats severity level and message cleanly.',
      'You can silence debug logs in production by changing `level=logging.WARNING`.',
    ],
    practicePrompt: 'Use f-string debug syntax `f"{x=}"` inside a loop to trace `total` accumulation.',
    practiceStarterCode: `total = 0\nfor x in [3, 5, 7]:\n    total += x\n    print(f"{x=} {total=}")`,
    practiceSolution: `total = 0\nfor x in [3, 5, 7]:\n    total += x\n    print(f"{x=} {total=}")`,
    richContent: {
      learningObjectives: [
        'Read Python stack tracebacks bottom-up to locate root errors immediately.',
        'Inspect runtime values cleanly with `f"{var=}"`, `logging`, and interactive `breakpoint()`.',
        'Capture diagnostic stack traces safely with `traceback` and `logging.exception()`.',
      ],
      whyImportant:
        'Structured debugging turns hours of guesswork into systematic seconds of evidence-based inspection.',
      detailedOverview: [
        'How to read a Python Traceback: Read tracebacks BOTTOM-UP! The very last line tells you the exact exception type and message (`KeyError: \'xp\'`), and the frame right above it shows the exact file, line number, and statement that triggered it.',
        'Interactive debugging with `breakpoint()`: Dropping `breakpoint()` anywhere pauses execution inside `pdb` where you can inspect variables (`p my_var`), step one line (`n`), step into a function (`s`), or continue (`c`).',
        'Structured `logging` vs `print()`: `logging` provides timestamps, severity levels (`DEBUG`, `INFO`, `WARNING`, `ERROR`), and lets you toggle verbosity via configuration without editing code.',
      ],
      syntaxGuide: {
        syntax: `import logging, traceback\nprint(f"{user_id=} {balance=}")  # Python 3.8+ debug f-string\nbreakpoint()                     # drops into pdb debugger\nlogging.exception("Job failed")  # logs message + full traceback`,
        structureNotes:
          'Never leave `breakpoint()` calls in committed production code (set `PYTHONBREAKPOINT=0` in production to disable them safely).',
        breakdown: [
          { token: 'f"{var=}"', meaning: 'Prints both the expression name and its repr value.' },
          { token: 'breakpoint()', meaning: 'Launches interactive debugger (`pdb`).' },
          { token: 'logging.exception()', meaning: 'Logs `ERROR` along with the active stack traceback.' },
        ],
        variations: [
          '`traceback.format_exc()` captures the traceback string for structured JSON error logs.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Debug f-Strings & Binary-Search Bug Isolation',
          levelLabel: 'Basic Understanding',
          code: `total = 0\nfor idx, val in enumerate([4, 8, 12]):\n    total += val\n    print(f"{idx=} {val=} {total=}")`,
          expectedOutput: `idx=0 val=4 total=4\nidx=1 val=8 total=12\nidx=2 val=12 total=24`,
          lineByLine: [
            '`f"{idx=}"` prints `idx=0` cleanly without typing labels twice.',
          ],
        },
        {
          title: 'Example 2: Capturing Tracebacks Cleanly in Server Handlers',
          levelLabel: 'Practical Application',
          code: `import traceback\n\ndef safe_run(fn):\n    try:\n        return fn()\n    except Exception as exc:\n        tb = traceback.format_exc().strip().splitlines()\n        print("Error summary:", tb[-1])\n\nsafe_run(lambda: 1 / 0)`,
          expectedOutput: `Error summary: ZeroDivisionError: division by zero`,
          lineByLine: [
            '`traceback.format_exc()` inspects the full stack trace programmatically.',
          ],
        },
        {
          title: 'Example 3: Configurable Logging Levels Without Code Edits',
          levelLabel: 'Real-World Scenario',
          code: `import logging\n\nlogger = logging.getLogger("checkout")\nlogger.setLevel(logging.INFO)\nhandler = logging.StreamHandler()\nhandler.setFormatter(logging.Formatter("%(levelname)s [%(name)s]: %(message)s"))\nlogger.handlers = [handler]\n\nlogger.debug("Verbose trace hidden at INFO level")\nlogger.info("Order #1024 validated")\nlogger.warning("Low stock on item SKU-9")`,
          expectedOutput: `INFO [checkout]: Order #1024 validated\nWARNING [checkout]: Low stock on item SKU-9`,
          lineByLine: [
            '`logger.debug(...)` is suppressed automatically when `level` is set to `INFO` or `WARNING`.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Production Telemetry', description: 'Logging structured errors with `logging.exception` into Cloud Logging / Sentry.' },
      ],
      commonMistakes: [
        {
          title: 'Using print() Inside Production Libraries',
          errorType: 'Maintainability Issue',
          incorrectCode: `def parse(): print("DEBUG parsing...")`,
          whyIncorrect: 'Library callers cannot silence or redirect raw `print()` output.',
          correctedCode: `import logging\nlogger = logging.getLogger(__name__)\nlogger.debug("Parsing started")\nprint("Use logger.debug() in libraries!")`,
          explanation: 'Use module-level `logging.getLogger(__name__)`.',
        },
      ],
      bestPractices: [
        'Reproduce the bug with a minimal failing test first, then fix it so it stays fixed forever.',
        'Read tracebacks from the bottom line upward.',
      ],
      tipsAndTricks: [
        'Set environment variable `PYTHONBREAKPOINT=0` in production containers so stray `breakpoint()` lines never pause servers.',
      ],
      warningsAndLimitations: [
        'Never leave raw `print()` debug statements inside shared libraries—use `logging.getLogger(__name__)`.',
      ],
      exercises: [
        {
          type: 'Predict Output',
          difficulty: 'Easy',
          question: 'What does `x = "py"; print(f"{x=}")` print?',
          hint: 'Notice `x` is a string and `=` formats with `repr()`.',
          solution: `x='py'`,
          explanation: 'Debug `=` prints `repr(x)` (including quotes for strings).',
        },
        {
          type: 'MCQ',
          difficulty: 'Easy',
          question: 'When inspecting a multi-frame Python traceback, which line gives the actual exception type and error message?',
          options: ['Top line (`Traceback (most recent call last)`)', 'Middle frame only', 'Very last line at the bottom', 'First import statement'],
          correctOptionIndex: 2,
          hint: 'Read Python tracebacks bottom-up.',
          solution: 'Very last line at the bottom',
          explanation: 'Python prints the oldest caller at the top and the exception class/message at the very bottom.',
        },
      ],
      summary: {
        revisionNotes: [
          'Read tracebacks bottom-up: exception message at bottom, immediate trigger line right above it.',
          'Use `f"{var=}"` for quick inspection, `breakpoint()` (`pdb`) for interactive stepping, and `logging` in real apps.',
          'Add a regression test once a bug is found and fixed.',
        ],
        keySyntax: ['print(f"{idx=} {val=}")', 'logging.exception("Unexpected error")', 'breakpoint()'],
      },
    },
    quiz: [
      {
        prompt: 'Which built-in function drops into the interactive Python debugger (pdb) at that line?',
        options: ['debug()', 'breakpoint()', 'trace()', 'pause()'],
        correctOptionIndex: 1,
        explanation: 'Python 3.7+ includes built-in breakpoint() to enter pdb.',
      },
      {
        prompt: 'Which `logging` call automatically includes the full active exception traceback alongside your log message?',
        options: ['logging.warn()', 'logging.exception()', 'logging.trace()', 'logging.stack()'],
        correctOptionIndex: 1,
        explanation: '`logging.exception()` logs at `ERROR` level and automatically appends traceback details.',
      },
    ],
  },
  {
    slug: 'performance-optimization',
    moduleSlug: 'reliability-testing',
    moduleTitle: 'Reliability, Testing & Optimization',
    title: 'Performance Optimization',
    topicCategory: 'internals',
    orderIndex: 13,
    durationMinutes: 20,
    xpReward: 45,
    explanation:
      'Measure first with `timeit` and `cProfile` before optimizing. The biggest Python speedups come from choosing optimal data structures (`set`/`dict` O(1) vs `list` O(n)), `collections.deque` for queues, `"".join()` for strings, and built-in C-implemented functions.',
    realLifeExample:
      'Checking 10,000 banned usernames against a `set` runs 500x faster than scanning a `list` on every request.',
    codeExample: `import timeit\n\nlookup_set = set(range(10_000))\nlookup_list = list(range(10_000))\n\nt_set = timeit.timeit(lambda: 9999 in lookup_set, number=1000)\nt_list = timeit.timeit(lambda: 9999 in lookup_list, number=1000)\nprint("set faster than list?", t_set < t_list)`,
    expectedOutput: `set faster than list? True`,
    stepByStep: [
      '`set` uses hash-table lookup (`O(1)`).',
      '`list` performs linear scan (`O(n)`).',
    ],
    practicePrompt: 'Join `["code", "bloom", "python"]` efficiently using `" ".join(...)`.',
    practiceStarterCode: `parts = ["code", "bloom", "python"]\n`,
    practiceSolution: `parts = ["code", "bloom", "python"]\nprint(" ".join(parts))`,
    richContent: {
      learningObjectives: [
        'Profile and measure hotspots first using `cProfile` and `timeit` instead of guessing.',
        'Eliminate algorithmic bottlenecks using `set`/`dict` (`O(1)` lookup), `deque`, and `bisect`.',
        'Avoid quadratic string building loops by accumulating parts and calling `"".join()`.',
      ],
      whyImportant:
        'Switching an `O(n^2)` list lookup to an `O(1)` `set` or `deque` regularly cuts runtime from minutes down to milliseconds.',
      detailedOverview: [
        'The Golden Rule of Optimization: "Premature optimization is the root of all evil." First write clear, correct code, then PROFILE with `cProfile` or benchmark with `timeit` to find the actual 10% of code consuming 90% of CPU time.',
        'Algorithmic complexity beats micro-tweaks: Replacing an `O(n^2)` nested loop or `x in large_list` check with a `set` or `dict` (`O(1)`) yields orders-of-magnitude gains. Similarly, `list.pop(0)` shifts every item (`O(n)`), whereas `collections.deque.popleft()` runs in `O(1)`.',
        'Python-specific wins: Hoist invariant lookups out of tight loops, prefer list comprehensions and built-ins (`sum`, `min`, `any`, `"".join`) implemented in C over manual Python loops.',
      ],
      syntaxGuide: {
        syntax: `import timeit, cProfile\nfrom collections import deque\n\nq = deque([1, 2, 3])\nq.popleft()  # O(1) unlike list.pop(0) O(n)`,
        structureNotes:
          'Run `python -m cProfile -s cumtime script.py` from the terminal to rank slowest functions.',
        breakdown: [
          { token: 'timeit.timeit()', meaning: 'Micro-benchmarks small snippets accurately.' },
          { token: 'collections.deque', meaning: 'Double-ended queue with O(1) appends and pops on both ends.' },
          { token: '" ".join(seq)', meaning: 'Single-allocation O(n) string assembly.' },
        ],
        variations: [
          '`bisect` module provides O(log n) binary search on sorted lists.',
        ],
      },
      examples: [
        {
          title: 'Example 1: O(1) Queue Operations with collections.deque',
          levelLabel: 'Basic Understanding',
          code: `from collections import deque\n\nqueue = deque(["task1", "task2", "task3"])\nfirst = queue.popleft()\nqueue.append("task4")\nprint("Processed:", first, "| Remaining:", list(queue))`,
          expectedOutput: `Processed: task1 | Remaining: ['task2', 'task3', 'task4']`,
          lineByLine: [
            '`popleft()` runs in constant `O(1)` time regardless of queue size.',
          ],
        },
        {
          title: 'Example 2: Replacing O(n^2) Duplicate Check with O(n) Set',
          levelLabel: 'Practical Application',
          code: `def find_duplicates(items):\n    seen, dupes = set(), set()\n    for x in items:\n        if x in seen: dupes.add(x)\n        else: seen.add(x)\n    return sorted(dupes)\n\nprint(find_duplicates([3, 1, 4, 1, 5, 9, 3]))`,
          expectedOutput: `[1, 3]`,
          lineByLine: [
            'Single `O(n)` pass using `set` membership instead of nested loops.',
          ],
        },
        {
          title: 'Example 3: O(log n) Sorted Threshold Lookup with bisect',
          levelLabel: 'Real-World Scenario',
          code: `import bisect\n\ndef grade(score):\n    breakpoints = [60, 70, 80, 90]\n    letters = ["F", "D", "C", "B", "A"]\n    return letters[bisect.bisect_right(breakpoints, score)]\n\nprint([grade(s) for s in [55, 65, 80, 95]])`,
          expectedOutput: `['F', 'D', 'B', 'A']`,
          lineByLine: [
            '`bisect_right` uses binary search (`O(log n)`) on sorted cutoffs concisely.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'BFS & Task Queues', description: '`deque` for breadth-first graph traversal and job queues.' },
      ],
      comparisonTable: {
        title: 'Common Python Data Structure Complexities',
        headers: ['Operation', 'list', 'set / dict', 'collections.deque'],
        rows: [
          ['Membership (`x in c`)', 'O(n)', 'O(1) average', 'O(n)'],
          ['Append right', 'O(1) amortized', 'O(1) insert', 'O(1)'],
          ['Pop/insert left (index 0)', 'O(n) (shifts items)', 'N/A', 'O(1)'],
          ['Random index (`c[i]`)', 'O(1)', 'dict[key]: O(1)', 'O(n) middle / O(1) ends'],
        ],
      },
      commonMistakes: [
        {
          title: 'Building Large Strings with += Inside a Loop',
          errorType: 'Performance Trap',
          incorrectCode: `s = ""\nfor w in words: s += w + " "  # allocates repeated copies`,
          whyIncorrect: 'Strings are immutable, so repeated `+=` copies growing strings.',
          correctedCode: `words = ["fast", "clean", "python"]\nprint(" ".join(words))`,
          explanation: 'Collect substrings in a list and join once with `" ".join(words)`.',
        },
      ],
      bestPractices: [
        'Measure with `cProfile` / `timeit` before optimizing.',
        'Pick the right data structure (`set`, `dict`, `deque`) first.',
      ],
      tipsAndTricks: [
        'Built-in functions (`sum`, `min`, `max`, `any`, `"".join`) run loops natively inside C, outperforming pure-Python `for` loops.',
      ],
      warningsAndLimitations: [
        'Never sacrifice readability for tiny micro-optimizations outside proven hotspots measured by a profiler.',
      ],
      exercises: [
        {
          type: 'Understanding',
          difficulty: 'Easy',
          question: 'Why is `deque.popleft()` faster than `list.pop(0)` on a 100,000-element queue?',
          hint: 'Think contiguous array shifting vs doubly-linked blocks.',
          solution: '`list.pop(0)` shifts all 99,999 remaining elements left (`O(n)`), whereas `deque` uses linked blocks (`O(1)`).',
          explanation: 'Use `collections.deque` for FIFO queues.',
        },
        {
          type: 'MCQ',
          difficulty: 'Medium',
          question: 'Which Python module micro-benchmarks a small snippet accurately by running it many iterations cleanly?',
          options: ['cProfile only', 'timeit', 'tracemalloc', 'dis'],
          correctOptionIndex: 1,
          hint: 'Standard library module built for snippet timing.',
          solution: 'timeit',
          explanation: '`timeit` disables GC noise automatically and runs calibrated iterations.',
        },
      ],
      summary: {
        revisionNotes: [
          'Profile with `cProfile` and `timeit` before rewriting clean code.',
          'Pick `set`/`dict` for `O(1)` lookups, `deque` for FIFO queues, and `"".join()` for strings.',
          'Prefer built-in C-accelerated functions and comprehensions.',
        ],
        keySyntax: ['python -m cProfile -s cumtime app.py', 'from collections import deque'],
      },
    },
    quiz: [
      {
        prompt: 'What is the average time complexity of `x in my_set`?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
        correctOptionIndex: 0,
        explanation: 'Sets and dicts use hash tables providing O(1) average lookup.',
      },
      {
        prompt: 'Which operation should replace `out += piece` inside a 50,000-step loop?',
        options: ['out.concat(piece)', 'Collect pieces in a list and call "".join(pieces) once', 'Convert strings to tuples', 'Use str(piece) * 50000'],
        correctOptionIndex: 1,
        explanation: '`"".join(pieces)` computes total length once and avoids repeated intermediate allocations.',
      },
    ],
  },
  {
    slug: 'type-hints',
    moduleSlug: 'architecture-security',
    moduleTitle: 'Architecture, Databases & Security',
    title: 'Type Hints',
    topicCategory: 'architecture',
    orderIndex: 14,
    durationMinutes: 18,
    xpReward: 40,
    explanation:
      'Type hints (`def greet(name: str) -> str:`) document parameter and return types for IDE autocomplete and static checkers like `mypy` / `pyright`, catching entire classes of `TypeError`/`None` bugs before runtime.',
    realLifeExample:
      'In FastAPI and large Python codebases, type annotations serve simultaneously as documentation, static checks, AND automatic API schema validation.',
    codeExample: `from typing import Optional\n\ndef find_score(scores: dict[str, int], name: str) -> Optional[int]:\n    return scores.get(name)\n\ndata: dict[str, int] = {"Asha": 95, "Kabir": 88}\nprint(find_score(data, "Asha"), find_score(data, "Zoe"))`,
    expectedOutput: `95 None`,
    stepByStep: [
      '`dict[str, int]` specifies string keys and integer values.',
      '`Optional[int]` (or `int | None` in Python 3.10+) signals `None` is a valid return.',
    ],
    practicePrompt: 'Annotate `total_xp(items: list[int]) -> int` and test it.',
    practiceStarterCode: `def total_xp(items):\n    return sum(items)\n`,
    practiceSolution: `def total_xp(items: list[int]) -> int:\n    return sum(items)\nprint(total_xp([25, 50, 75]))`,
    richContent: {
      learningObjectives: [
        'Annotate functions, collections, unions (`int | None`), `Callable`, and `TypedDict` cleanly.',
        'Use static type checkers (`mypy` / `pyright`) to catch `None` and signature mismatches before execution.',
        'Understand that type hints are not automatically enforced at runtime without validators like Pydantic.',
      ],
      whyImportant:
        'Type annotations double as live documentation, superpower IDE autocomplete, and unlock automated API schema validation.',
      detailedOverview: [
        'What are type hints? Introduced in PEP 484, type hints let you annotate variables, parameters, and return types using standard syntax (`x: int = 5`, `-> list[str]`).',
        'Internal behavior & limitations: Python remains dynamically typed at runtime—standard CPython ignores type hints during execution (except libraries like Pydantic or FastAPI that explicitly inspect `__annotations__`). Static tools like `mypy` or `pyright` analyze hints offline before deployment.',
        'Modern Python 3.10+ unions & generics: Instead of importing `List`, `Dict`, `Optional` from `typing`, modern Python lets you write `list[int]`, `dict[str, float]`, and `int | None` natively!',
      ],
      syntaxGuide: {
        syntax: `from typing import Callable, TypedDict, Literal\n\ndef apply(x: int, fn: Callable[[int], int]) -> int:\n    return fn(x)\n\nclass UserDict(TypedDict):\n    username: str\n    level: int`,
        structureNotes:
          'Use `Literal["en", "hi"]` to restrict string values statically to known choices.',
        breakdown: [
          { token: 'int | None', meaning: 'Union type: integer or `None` (Python 3.10+).' },
          { token: 'Callable[[A], B]', meaning: 'Function taking `A` and returning `B`.' },
          { token: 'TypedDict', meaning: 'Describes exact expected keys and value types in a dictionary.' },
        ],
        variations: [
          'Generic functions in Python 3.12+: `def first[T](items: list[T]) -> T:`.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Modern Union & Collection Annotations',
          levelLabel: 'Basic Understanding',
          code: `def average_or_none(nums: list[float]) -> float | None:\n    if not nums:\n        return None\n    return round(sum(nums) / len(nums), 2)\n\nprint(average_or_none([10.0, 15.0]), average_or_none([]))`,
          expectedOutput: `12.5 None`,
          lineByLine: [
            '`list[float]` and `float | None` require zero `typing` imports in Python 3.10+.',
          ],
        },
        {
          title: 'Example 2: TypedDict & Literal for Clean Payloads',
          levelLabel: 'Practical Application',
          code: `from typing import TypedDict, Literal\n\nclass CourseMeta(TypedDict):\n    title: str\n    level: Literal["beginner", "intermediate", "advanced"]\n\nc: CourseMeta = {"title": "Python Basics", "level": "beginner"}\nprint(c["title"], "->", c["level"])`,
          expectedOutput: `Python Basics -> beginner`,
          lineByLine: [
            'Static checkers verify both dictionary key names and allowed `"level"` values.',
          ],
        },
        {
          title: 'Example 3: Generic TypeVar & Callable Transformations',
          levelLabel: 'Real-World Scenario',
          code: `from typing import Callable, TypeVar\n\nT = TypeVar("T")\nU = TypeVar("U")\n\ndef map_first(items: list[T], fn: Callable[[T], U]) -> U | None:\n    return fn(items[0]) if items else None\n\nprint(map_first(["codebloom", "py"], str.upper))\nprint(map_first([], str.upper))`,
          expectedOutput: `CODEBLOOM\nNone`,
          lineByLine: [
            '`TypeVar` preserves input/output type relationships across generic helpers.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'FastAPI & Pydantic', description: 'Generating OpenAPI docs and validating HTTP JSON automatically from Python type hints.' },
      ],
      commonMistakes: [
        {
          title: 'Assuming Type Hints Validate Inputs at Runtime Automatically',
          errorType: 'Runtime Assumption',
          incorrectCode: `def add(a: int, b: int) -> int: return a + b\nadd("x", "y")  # runs and returns "xy" at runtime!`,
          whyIncorrect: 'Python does not enforce type hints at runtime unless you use a validation library or explicit `isinstance` checks.',
          correctedCode: `def add(a: int, b: int) -> int:\n    if not isinstance(a, int) or not isinstance(b, int):\n        raise TypeError("Expected ints")\n    return a + b\nprint(add(2, 3))`,
          explanation: 'Run `mypy` in CI and validate untrusted user inputs explicitly at runtime.',
        },
      ],
      bestPractices: [
        'Annotate public functions, API boundaries, and complex dictionaries.',
        'Prefer `collections.abc.Sequence` / `Mapping` for read-only function parameters.',
      ],
      tipsAndTricks: [
        'Run `mypy --strict` on new core modules to catch missing `None` guards immediately.',
      ],
      warningsAndLimitations: [
        'CPython skips validating annotations at runtime; add runtime checks (or Pydantic) at untrusted HTTP/file boundaries.',
      ],
      exercises: [
        {
          type: 'Write Code',
          difficulty: 'Medium',
          question: 'Write a type-annotated function `filter_long(words: list[str], min_len: int = 4) -> list[str]`.',
          codeTemplate: `def filter_long(words: list[str], min_len: int = 4) -> list[str]:\n    return [w for w in words if len(w) >= min_len]`,
          hint: 'Annotate both parameters and return type.',
          solution: `def filter_long(words: list[str], min_len: int = 4) -> list[str]:\n    return [w for w in words if len(w) >= min_len]\nprint(filter_long(["hi", "python", "code"]))`,
          explanation: 'Returns `[\'python\', \'code\']`.',
        },
        {
          type: 'MCQ',
          difficulty: 'Easy',
          question: 'Since Python 3.9+, how should you annotate a list of strings cleanly without extra `typing` imports?',
          options: ['List(str)', 'list[str]', 'array<str>', '[str]'],
          correctOptionIndex: 1,
          hint: 'Built-in generic `list[...]`.',
          solution: 'list[str]',
          explanation: 'PEP 585 allows subscripting built-in collection types (`list[str]`, `dict[str, int]`) directly.',
        },
      ],
      summary: {
        revisionNotes: [
          'Use built-in generics (`list[int]`, `dict[str, str]`, `int | None`) cleanly.',
          'Static checkers (`mypy`, `pyright`) check types offline before code runs.',
          'Validate external untrusted data at runtime with explicit checks or Pydantic.',
        ],
        keySyntax: ['def fn(nums: list[int]) -> int | None:', 'class Row(TypedDict): id: int'],
      },
    },
    quiz: [
      {
        prompt: 'Do Python type hints raise a runtime TypeError automatically if a wrong type is passed?',
        options: [
          'No, they are checked by static tools like mypy unless validated at runtime',
          'Yes, always',
          'Only for strings',
          'Only in Python 2',
        ],
        correctOptionIndex: 0,
        explanation: 'Python remains dynamically typed at runtime; static checkers or libraries like Pydantic enforce hints.',
      },
      {
        prompt: 'In Python 3.10+, what is the modern shorthand for `Optional[str]`?',
        options: ['str?', 'str | None', 'Maybe[str]', 'Nullable(str)'],
        correctOptionIndex: 1,
        explanation: 'PEP 604 introduced the `X | Y` union syntax (`str | None`).',
      },
    ],
  },
  {
    slug: 'design-patterns',
    moduleSlug: 'architecture-security',
    moduleTitle: 'Architecture, Databases & Security',
    title: 'Design Patterns',
    topicCategory: 'architecture',
    orderIndex: 15,
    durationMinutes: 20,
    xpReward: 45,
    explanation:
      'Design patterns are battle-tested blueprints for structuring flexible software: Strategy (interchangeable algorithms via functions/dicts), Factory (decoupling object creation), Observer (event pub-sub), and Dependency Injection.',
    realLifeExample:
      'CodeBloom’s backend uses Strategy/Factory dispatch to switch between Piston and Judge0 execution providers or Gemini and OpenAI tutors cleanly.',
    codeExample: `import json\ndef csv_formatter(rows): return "\\n".join(",".join(map(str, r)) for r in rows)\ndef json_formatter(rows): return json.dumps(rows)\n\nFORMATTERS = {"csv": csv_formatter, "json": json_formatter}\n\ndef export_data(rows, fmt="csv"):\n    return FORMATTERS[fmt](rows)\n\nprint(export_data([["Asha", 95], ["Dev", 88]], "csv"))`,
    expectedOutput: `Asha,95\nDev,88`,
    stepByStep: [
      'Functions are first-class in Python, so Strategy often replaces verbose single-method Java classes with a clean mapping.',
    ],
    practicePrompt: 'Implement a simple `Observer` subscriber list that notifies 2 callback functions when an event fires.',
    practiceStarterCode: `subscribers = []\n`,
    practiceSolution: `subscribers = [lambda msg: print("Log:", msg), lambda msg: print("Alert:", msg)]\nfor fn in subscribers:\n    fn("Badge unlocked!")`,
    richContent: {
      learningObjectives: [
        'Apply Pythonic Strategy dispatch dictionaries and Factory constructors.',
        'Decouple side effects cleanly via an Observer / EventBus pattern.',
        'Recognize when plain functions/modules outperform over-engineered boilerplate classes.',
      ],
      whyImportant:
        'Clean architectural patterns keep growing projects extensible—letting you swap AI models, storage engines, or notification channels in one place.',
      detailedOverview: [
        'How are design patterns Pythonic? Classic Gang-of-Four books were written for Java/C++ where functions cannot stand alone. In Python, first-class functions, modules, decorators, and duck typing simplify patterns dramatically: Strategy becomes a dictionary of callables, Singleton becomes a module-level instance, and Decorator is built straight into `@` syntax.',
        'Key patterns every Python engineer uses: 1) Strategy: pass/lookup interchangeable behaviors; 2) Factory: centralize construction (`create_runner(provider)`); 3) Observer/PubSub: notify listeners on events (`lesson_completed`); 4) Adapter/Repository: hide SQL/API details behind clean domain methods.',
      ],
      syntaxGuide: {
        syntax: `# Pythonic Strategy + Factory:\nSTRATEGIES = {"fast": fast_algo, "accurate": exact_algo}\ndef run_strategy(mode, data):\n    if mode not in STRATEGIES:\n        raise ValueError(f"Unknown mode: {mode}")\n    return STRATEGIES[mode](data)`,
        structureNotes:
          'Dictionary dispatch eliminates long `if/elif/elif` chains and satisfies Open/Closed design.',
        breakdown: [
          { token: 'Strategy', meaning: 'Swappable algorithm passed as a callable or looked up in a dict.' },
          { token: 'Factory', meaning: 'Function returning the right concrete object/adapter from config.' },
          { token: 'Observer', meaning: 'Event bus invoking registered callbacks when state changes.' },
        ],
        variations: [
          'Module singletons: importing `config` or `db` caches one shared module instance across the process.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Event Bus (Observer Pattern)',
          levelLabel: 'Basic Understanding',
          code: `class EventBus:\n    def __init__(self): self._subs = {}\n    def on(self, event, fn): self._subs.setdefault(event, []).append(fn)\n    def emit(self, event, data):\n        for fn in self._subs.get(event, []): fn(data)\n\nbus = EventBus()\nbus.on("xp_earned", lambda d: print("XP updated:", d["xp"]))\nbus.on("xp_earned", lambda d: print("Checking badges for", d["user"]))\nbus.emit("xp_earned", {"user": "Asha", "xp": 50})`,
          expectedOutput: `XP updated: 50\nChecking badges for Asha`,
          lineByLine: [
            '`EventBus` decouples XP updates from badge/notification listeners.',
          ],
        },
        {
          title: 'Example 2: Factory Pattern for Sandbox Providers',
          levelLabel: 'Practical Application',
          code: `class PistonClient:\n    def name(self): return "Piston Sandbox"\nclass Judge0Client:\n    def name(self): return "Judge0 Sandbox"\n\nPROVIDERS = {"piston": PistonClient, "judge0": Judge0Client}\ndef get_sandbox(kind):\n    cls = PROVIDERS.get(kind)\n    if not cls: raise ValueError("Unsupported provider")\n    return cls()\n\nprint(get_sandbox("piston").name())`,
          expectedOutput: `Piston Sandbox`,
          lineByLine: [
            'Callers ask `get_sandbox(kind)` without importing or branching on provider classes everywhere.',
          ],
        },
        {
          title: 'Example 3: Adapter Pattern Unifying External Clients',
          levelLabel: 'Real-World Scenario',
          code: `class LegacyEmailer:\n    def send_mail(self, addr, body): return f"Legacy-> {addr}: {body}"\n\nclass EmailAdapter:\n    def __init__(self, client): self._c = client\n    def notify(self, user, msg): return self._c.send_mail(user["email"], msg)\n\nnotifier = EmailAdapter(LegacyEmailer())\nprint(notifier.notify({"email": "asha@py.dev"}, "Welcome!"))`,
          expectedOutput: `Legacy-> asha@py.dev: Welcome!`,
          lineByLine: [
            '`Adapter` wraps an incompatible legacy signature behind the app’s uniform `.notify()` contract.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Pluggable Auth/Storage/Payment Backends', description: 'Factory + Strategy pattern.' },
      ],
      commonMistakes: [
        {
          title: 'Over-Engineering Simple Functions Into Heavy Class Hierarchies',
          errorType: 'Complexity Trap',
          incorrectCode: `class AddStrategy:\n    def execute(self, a, b): return a + b`,
          whyIncorrect: 'Wrapping a 1-line operation in a single-method class adds needless boilerplate in Python.',
          correctedCode: `def add(a, b): return a + b\nprint(add(2, 3))`,
          explanation: 'Use plain functions until stateful behavior truly requires a class.',
        },
      ],
      bestPractices: [
        'Keep patterns lightweight and Pythonic—use functions and protocols before deep class hierarchies.',
      ],
      tipsAndTricks: [
        'Python modules are natural Singletons: initializing a shared logger or config object at module scope creates one shared instance automatically.',
      ],
      warningsAndLimitations: [
        'Never blindly copy verbose Java class boilerplate when a Python dictionary of callables or plain function does the job clearly.',
      ],
      exercises: [
        {
          type: 'Write Code',
          difficulty: 'Medium',
          question: 'Implement a `DISCOUNTS = {"none": ..., "student": ...}` Strategy dictionary computing final price for `1000`.',
          codeTemplate: `DISCOUNTS = {"none": lambda p: p, "student": lambda p: p * 0.8}`,
          hint: 'Look up `DISCOUNTS["student"](1000)`.',
          solution: `DISCOUNTS = {"none": lambda p: p, "student": lambda p: p * 0.8}\nprint(DISCOUNTS["student"](1000))`,
          explanation: 'Returns `800.0`.',
        },
        {
          type: 'MCQ',
          difficulty: 'Easy',
          question: 'Which design pattern lets one action (like finishing a lesson) notify analytics, badges, and friend feeds without tight coupling?',
          options: ['Observer / Event Bus', 'Singleton', 'Builder', 'Flyweight'],
          correctOptionIndex: 0,
          hint: 'Subscribers register callbacks on named events.',
          solution: 'Observer / Event Bus',
          explanation: 'The Observer pattern decouples event producers from multiple independent subscribers.',
        },
      ],
      summary: {
        revisionNotes: [
          'Strategy swaps interchangeable behaviors cleanly using callables or dispatch dictionaries.',
          'Factory encapsulates object creation from config; Adapter normalizes mismatched external APIs.',
          'Observer/EventBus decouples side effects cleanly.',
        ],
        keySyntax: ['STRATEGIES = {"csv": to_csv, "json": to_json}', 'bus.on("event", handler)'],
      },
    },
    quiz: [
      {
        prompt: 'Which pattern lets you swap algorithms (like pricing or formatting rules) cleanly at runtime?',
        options: ['Strategy Pattern', 'Singleton Pattern', 'Adapter Pattern', 'Memento Pattern'],
        correctOptionIndex: 0,
        explanation: 'The Strategy pattern encapsulates interchangeable behaviors behind a common interface.',
      },
      {
        prompt: 'Which pattern wraps an incompatible third-party library method behind your application’s standard interface?',
        options: ['Factory', 'Adapter', 'Prototype', 'Iterator'],
        correctOptionIndex: 1,
        explanation: 'An Adapter translates between two mismatched interfaces without modifying external library code.',
      },
    ],
  },
  {
    slug: 'database-connectivity',
    moduleSlug: 'architecture-security',
    moduleTitle: 'Architecture, Databases & Security',
    title: 'Database Connectivity (SQLite & PostgreSQL)',
    topicCategory: 'databases',
    orderIndex: 16,
    durationMinutes: 20,
    xpReward: 45,
    explanation:
      'Python’s DB-API 2.0 (`sqlite3` built-in, `psycopg` for PostgreSQL) runs SQL queries, manages transactions (`commit`/`rollback`), and protects against SQL Injection through parameterized placeholders (`?` or `%s`).',
    realLifeExample:
      'Storing CodeBloom student profiles, lesson completions, and XP records safely in relational tables.',
    codeExample: `import sqlite3\n\nwith sqlite3.connect(":memory:") as conn:\n    cur = conn.cursor()\n    cur.execute("CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT, xp INT)")\n    cur.execute("INSERT INTO users (name, xp) VALUES (?, ?)", ("Aarav", 350))\n    row = cur.execute("SELECT name, xp FROM users WHERE name = ?", ("Aarav",)).fetchone()\n    print("DB Row:", row)`,
    expectedOutput: `DB Row: ('Aarav', 350)`,
    stepByStep: [
      '`:memory:` creates a fast isolated in-memory SQLite database.',
      '`(?, ?)` binds parameters safely so user input can never alter SQL logic.',
    ],
    practicePrompt: 'Create an in-memory `sqlite3` table `tasks(title TEXT, done INT)`, insert 2 rows, and print all rows.',
    practiceStarterCode: `import sqlite3\n`,
    practiceSolution: `import sqlite3\nwith sqlite3.connect(":memory:") as c:\n    c.execute("CREATE TABLE tasks (title TEXT, done INT)")\n    c.executemany("INSERT INTO tasks VALUES (?, ?)", [("Learn SQL", 1), ("Build API", 0)])\n    print(c.execute("SELECT * FROM tasks").fetchall())`,
    richContent: {
      learningObjectives: [
        'Execute parameterized SQL safely with `sqlite3` (`?`) and PostgreSQL drivers (`%s` / `$1`).',
        'Guarantee atomic `commit` / `rollback` transaction behavior using context managers (`with conn:`).',
        'Prevent SQL Injection vulnerabilities completely and batch writes with `executemany()`.',
      ],
      whyImportant:
        'Almost every real Python backend stores users, courses, and transactions in SQL—one unparameterized string query exposes your entire database to attack.',
      detailedOverview: [
        'How does Python talk to databases? Python defines DB-API 2.0: open a Connection, execute parameterized SQL via a Cursor, commit or roll back transactions, and close resources cleanly. Built-in `sqlite3` works everywhere out of the box, while `psycopg` / `asyncpg` connect to PostgreSQL.',
        'Why parameterized queries are non-negotiable: If you build SQL with `f"SELECT * FROM users WHERE name = \'{name}\'"`, an attacker entering `"\' OR \'1\'=\'1"` breaks out of quotes and reads or deletes your entire database (SQL Injection). Parameterized placeholders `(?,)` tell the database engine to treat input strictly as data, never executable SQL.',
        'Transaction atomicity: Using `with conn:` commits changes automatically if all statements succeed, and rolls back automatically if any exception occurs halfway (for example, debiting Account A without crediting Account B).',
      ],
      syntaxGuide: {
        syntax: `import sqlite3\nwith sqlite3.connect("app.db") as conn:\n    conn.row_factory = sqlite3.Row  # dict-like column access\n    cur = conn.execute("SELECT id, name FROM users WHERE id = ?", (user_id,))\n    row = cur.fetchone()`,
        structureNotes:
          'Notice a 1-element parameter tuple in Python requires a trailing comma: `(user_id,)`.',
        breakdown: [
          { token: '?', meaning: 'Parameterized placeholder in `sqlite3` (`%s` in `psycopg`).' },
          { token: 'executemany()', meaning: 'Efficiently inserts or updates batches of rows.' },
          { token: 'sqlite3.Row', meaning: 'Lets you read columns by name (`row["name"]`) instead of index.' },
        ],
        variations: [
          'ORMs like SQLAlchemy and Django ORM generate parameterized SQL automatically.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Dict-Like Rows with sqlite3.Row',
          levelLabel: 'Basic Understanding',
          code: `import sqlite3\nwith sqlite3.connect(":memory:") as conn:\n    conn.row_factory = sqlite3.Row\n    conn.execute("CREATE TABLE courses (slug TEXT, xp INT)")\n    conn.execute("INSERT INTO courses VALUES (?, ?)", ("python-basics", 500))\n    row = conn.execute("SELECT * FROM courses WHERE slug = ?", ("python-basics",)).fetchone()\n    print(dict(row))`,
          expectedOutput: `{'slug': 'python-basics', 'xp': 500}`,
          lineByLine: [
            '`conn.row_factory = sqlite3.Row` enables `dict(row)` and `row["xp"]`.',
          ],
        },
        {
          title: 'Example 2: Atomic Rollback on Transaction Failure',
          levelLabel: 'Practical Application',
          code: `import sqlite3\nconn = sqlite3.connect(":memory:")\nconn.execute("CREATE TABLE accounts (name TEXT, bal INT)")\nconn.execute("INSERT INTO accounts VALUES ('Asha', 100)")\nconn.commit()\ntry:\n    with conn:\n        conn.execute("UPDATE accounts SET bal = bal - 50 WHERE name = 'Asha'")\n        raise RuntimeError("Network drop mid-transfer!")\nexcept RuntimeError:\n    pass\nprint("Balance preserved:", conn.execute("SELECT bal FROM accounts").fetchone()[0])`,
          expectedOutput: `Balance preserved: 100`,
          lineByLine: [
            'Exception inside `with conn:` rolls back the `-50` update automatically.',
          ],
        },
        {
          title: 'Example 3: Batch Insert with executemany() and Joins',
          levelLabel: 'Real-World Scenario',
          code: `import sqlite3\nwith sqlite3.connect(":memory:") as conn:\n    conn.execute("CREATE TABLE tracks (id INT, title TEXT)")\n    conn.executemany("INSERT INTO tracks VALUES (?, ?)", [(1, "Beginner"), (2, "Intermediate"), (3, "Advanced")])\n    titles = [r[0] for r in conn.execute("SELECT title FROM tracks WHERE id >= ? ORDER BY id", (2,)).fetchall()]\n    print("Tracks >= 2:", titles)`,
          expectedOutput: `Tracks >= 2: ['Intermediate', 'Advanced']`,
          lineByLine: [
            '`executemany()` inserts rows inside one transaction; `(2,)` binds the WHERE clause safely.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Relational Backends', description: 'PostgreSQL + connection pools backing user accounts and progress.' },
      ],
      commonMistakes: [
        {
          title: 'SQL Injection via f-Strings & Missing Comma in 1-Tuple',
          errorType: 'Security Vulnerability',
          incorrectCode: `cur.execute(f"SELECT * FROM users WHERE name = '{name}'")`,
          whyIncorrect: 'Interpolating user input into SQL lets attackers alter query logic.',
          correctedCode: `import sqlite3\nc = sqlite3.connect(":memory:")\nc.execute("CREATE TABLE users (name TEXT)")\nname = "Asha"\nprint(c.execute("SELECT * FROM users WHERE name = ?", (name,)).fetchall())`,
          explanation: 'Always pass parameters as a tuple `(name,)`.',
        },
      ],
      bestPractices: [
        'NEVER interpolate variables into SQL strings.',
        'Always add indexes on foreign keys and frequently queried columns.',
      ],
      tipsAndTricks: [
        'Remember `(user_id,)` needs a trailing comma so Python passes a 1-element tuple to DB-API!',
      ],
      warningsAndLimitations: [
        '`with sqlite3.connect(...) as conn:` commits or rolls back the transaction, NOT closes the connection—close explicitly or use `contextlib.closing(conn)`.',
      ],
      exercises: [
        {
          type: 'Find Error',
          difficulty: 'Medium',
          question: 'Why does `cur.execute("SELECT * FROM t WHERE id = ?", (42))` raise `ProgrammingError`?',
          hint: 'What type is `(42)` without a comma?',
          solution: `cur.execute("SELECT * FROM t WHERE id = ?", (42,))`,
          explanation: '`(42)` is an `int`, not a 1-item tuple; add a comma `(42,)`.',
        },
        {
          type: 'MCQ',
          difficulty: 'Easy',
          question: 'Which statement prevents SQL Injection when querying by a user-supplied `email`?',
          options: [
            'cur.execute(f"SELECT * FROM users WHERE email=\'{email}\'")',
            'cur.execute("SELECT * FROM users WHERE email = ?", (email,))',
            'cur.execute("SELECT * FROM users WHERE email = " + email)',
            'Escape spaces only with .strip()',
          ],
          correctOptionIndex: 1,
          hint: 'Pass parameters separately as a tuple.',
          solution: 'cur.execute("SELECT * FROM users WHERE email = ?", (email,))',
          explanation: 'Parameterized placeholders ensure input data cannot alter SQL query syntax.',
        },
      ],
      summary: {
        revisionNotes: [
          'Always use parameterized placeholders (`?` in `sqlite3`, `%s` in `psycopg`)—never SQL string formatting.',
          'Wrap multi-statement writes in `with conn:` for atomic commit/rollback.',
          'Set `conn.row_factory = sqlite3.Row` for clean dictionary-like column reads.',
        ],
        keySyntax: ['conn.execute("SELECT * FROM users WHERE id = ?", (uid,))', 'conn.row_factory = sqlite3.Row'],
      },
    },
    quiz: [
      {
        prompt: 'Why must you NEVER format user input into SQL with f-strings?',
        options: [
          'It creates SQL Injection vulnerabilities',
          'It makes strings lowercase',
          'SQLite does not support f-strings',
          'It slows down JSON parsing',
        ],
        correctOptionIndex: 0,
        explanation: 'Parameterized queries separate SQL code from data, preventing SQL injection.',
      },
      {
        prompt: 'What happens to changes inside `with conn:` in `sqlite3` if an exception is raised before leaving the block?',
        options: ['Changes commit partially', 'The transaction automatically rolls back', 'The database file deletes', 'Nothing happens'],
        correctOptionIndex: 1,
        explanation: 'Exiting `with conn:` via an exception rolls back uncommitted changes cleanly.',
      },
    ],
  },
  {
    slug: 'advanced-api-development',
    moduleSlug: 'architecture-security',
    moduleTitle: 'Architecture, Databases & Security',
    title: 'Advanced API Development',
    topicCategory: 'apis',
    orderIndex: 17,
    durationMinutes: 20,
    xpReward: 45,
    explanation:
      'Production Python APIs (FastAPI, Flask, Django REST) enforce strict schema validation, authentication middleware, idempotency, pagination, rate limiting, and consistent HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `429`).',
    realLifeExample:
      'Validating incoming quiz submissions server-side—rejecting tampered client scores and returning structured `400`/`403`/`201` JSON responses.',
    codeExample: `def handle_quiz_request(payload: dict) -> tuple[int, dict]:\n    if not isinstance(payload.get("answers"), list) or not payload["answers"]:\n        return 400, {"error": "answers must be a non-empty list"}\n    score = sum(1 for a in payload["answers"] if a == "B")\n    return 200, {"score": score, "total": len(payload["answers"])}\n\nprint(handle_quiz_request({"answers": []}))\nprint(handle_quiz_request({"answers": ["B", "A", "B"]}))`,
    expectedOutput: `(400, {'error': 'answers must be a non-empty list'})\n(200, {'score': 2, 'total': 3})`,
    stepByStep: [
      'Validate types and non-empty constraints before computing.',
      'Return consistent `(status_code, json_body)` tuples.',
    ],
    practicePrompt: 'Write a request validator checking that `email` contains `@` and `password` has length >= 8.',
    practiceStarterCode: `def validate_signup(data):\n    pass\n`,
    practiceSolution: `def validate_signup(data):\n    if "@" not in data.get("email", ""):\n        return 400, "Invalid email"\n    if len(data.get("password", "")) < 8:\n        return 400, "Password too short"\n    return 201, "Valid"\nprint(validate_signup({"email": "a@b.com", "password": "secret123"}))`,
    richContent: {
      learningObjectives: [
        'Validate schemas, enforce `401` vs `403` auth boundaries, and paginate large collections safely.',
        'Implement rate-limiting (`429`) and idempotent endpoint semantics cleanly.',
        'Never trust client-computed XP, prices, or roles—compute authoritative state server-side.',
      ],
      whyImportant:
        'Production APIs sit exposed to the public internet—strict validation, bounded pagination, and authorization protect both stability and user data.',
      detailedOverview: [
        'What separates a toy endpoint from a production API? Production APIs never trust client payloads: they validate types and ranges, enforce authentication & authorization (`401` vs `403`), paginate large collections (`limit` & `offset`/cursor), protect against abuse with rate limits (`429`), and avoid leaking stack traces in `500` responses.',
        'Idempotency & Pagination: Returning 100,000 rows in one `GET /lessons` call crashes clients and servers—always paginate. Meanwhile, `PUT` and `DELETE` should be idempotent (repeating the same request produces the same end state).',
      ],
      syntaxGuide: {
        syntax: `def paginate(items: list, page: int = 1, page_size: int = 10) -> dict:\n    page = max(1, page)\n    page_size = min(100, max(1, page_size))\n    start = (page - 1) * page_size\n    return {"items": items[start:start + page_size], "total": len(items), "page": page}`,
        structureNotes:
          'Always cap `page_size` (e.g., `<= 100`) so clients cannot request `limit=10000000`.',
        breakdown: [
          { token: '400 / 422', meaning: 'Client sent invalid or missing fields.' },
          { token: '401 / 403', meaning: 'Unauthenticated (401) vs Authenticated but Forbidden (403).' },
          { token: '429', meaning: 'Too Many Requests (rate limit exceeded).' },
        ],
        variations: [
          'Cursor-based pagination avoids skipping/duplicating rows when data changes.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Bounded Pagination Helper',
          levelLabel: 'Basic Understanding',
          code: `def paginate(items, page=1, limit=2):\n    limit = min(50, max(1, limit))\n    start = (max(1, page) - 1) * limit\n    return {"page": page, "items": items[start:start + limit], "total": len(items)}\n\nprint(paginate(["L1", "L2", "L3", "L4", "L5"], page=2, limit=2))`,
          expectedOutput: `{'page': 2, 'items': ['L3', 'L4'], 'total': 5}`,
          lineByLine: [
            'Slices exact page window cleanly with upper-bound safety.',
          ],
        },
        {
          title: 'Example 2: Role-Based Authorization Guard',
          levelLabel: 'Practical Application',
          code: `def publish_course(user, title):\n    if not user:\n        return 401, {"error": "Authentication required"}\n    if user.get("role") != "admin":\n        return 403, {"error": "Admin privileges required"}\n    return 201, {"published": title}\n\nprint(publish_course({"role": "student"}, "Py"))\nprint(publish_course({"role": "admin"}, "Py"))`,
          expectedOutput: `(403, {'error': 'Admin privileges required'})\n(201, {'published': 'Py'})`,
          lineByLine: [
            'Separates `401` (not logged in) from `403` (not authorized).',
          ],
        },
        {
          title: 'Example 3: Sliding-Window Request Rate Limiter',
          levelLabel: 'Real-World Scenario',
          code: `def check_rate_limit(history, now, window=60, limit=3):\n    recent = [ts for ts in history if now - ts < window]\n    if len(recent) >= limit:\n        return 429, recent, "Rate limit exceeded"\n    recent.append(now)\n    return 200, recent, "Allowed"\n\nhist = [100, 110, 120]\nprint(check_rate_limit(hist, 125))`,
          expectedOutput: `(429, [100, 110, 120], 'Rate limit exceeded')`,
          lineByLine: [
            'Prunes timestamps outside the window and returns HTTP `429` once threshold hits.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'CodeBloom REST Backend', description: 'Every `/api/*` endpoint validates tokens, roles, and payloads server-side.' },
      ],
      commonMistakes: [
        {
          title: 'Trusting Client-Computed Totals or XP Scores',
          errorType: 'Security Vulnerability',
          incorrectCode: `# Trusting {"xpAwarded": 99999} from req.body!`,
          whyIncorrect: 'Users can edit any HTTP body in DevTools or `curl`.',
          correctedCode: `# Compute XP and quiz scores strictly on the server from DB rules\nprint("Always compute authoritative scores server-side!")`,
          explanation: 'Never trust client-supplied scores, roles, or prices.',
        },
      ],
      bestPractices: [
        'Validate every input at the API boundary.',
        'Never expose stack traces or secret config keys in HTTP responses.',
      ],
      tipsAndTricks: [
        'Cap `page_size = min(MAX_LIMIT, max(1, req_limit))` on every collection endpoint so clients cannot dump huge tables in one call.',
      ],
      warningsAndLimitations: [
        'Never return raw database exception text or stack tracebacks inside HTTP 500 JSON payloads.',
      ],
      exercises: [
        {
          type: 'Understanding',
          difficulty: 'Easy',
          question: 'When should an API return `401` vs `403`?',
          hint: 'Unauthenticated vs Forbidden.',
          solution: 'Return `401` when credentials/token are missing or invalid; return `403` when the user is logged in but lacks permission (e.g., student accessing `/admin`).',
          explanation: 'Clear HTTP semantics aid frontend auth handling.',
        },
        {
          type: 'MCQ',
          difficulty: 'Medium',
          question: 'Which HTTP status code should an API return when a client exceeds rate limits?',
          options: ['204', '304', '429', '501'],
          correctOptionIndex: 2,
          hint: 'Too Many Requests.',
          solution: '429',
          explanation: '`429 Too Many Requests` tells clients to back off before retrying.',
        },
      ],
      summary: {
        revisionNotes: [
          'Validate every payload field/range at API entry and compute prices/XP server-side.',
          'Always cap pagination sizes (`limit <= 100`) and distinguish `400`/`401`/`403`/`404`/`429`.',
          'Log full errors server-side while returning clean generic JSON on `500`.',
        ],
        keySyntax: ['start = (max(1, page) - 1) * min(100, limit)', 'return 403, {"error": "Forbidden"}'],
      },
    },
    quiz: [
      {
        prompt: 'Which HTTP status code represents invalid client input?',
        options: ['200', '201', '400', '503'],
        correctOptionIndex: 2,
        explanation: '400 Bad Request indicates malformed or invalid client input.',
      },
      {
        prompt: 'Why should endpoints like `GET /lessons` cap `page_size` (e.g., max 100)?',
        options: ['JSON cannot hold 101 objects', 'Prevents denial-of-service memory spikes from huge queries', 'Enables CORS automatically', 'Required by SQLite'],
        correctOptionIndex: 1,
        explanation: 'Unbounded queries let a single client force huge DB reads and memory exhaustion.',
      },
    ],
  },
  {
    slug: 'security-fundamentals',
    moduleSlug: 'architecture-security',
    moduleTitle: 'Architecture, Databases & Security',
    title: 'Security Fundamentals in Python',
    topicCategory: 'security',
    orderIndex: 18,
    durationMinutes: 20,
    xpReward: 45,
    explanation:
      'Secure Python engineering relies on salted key-derivation (`hashlib.scrypt` + `hmac.compare_digest`), cryptographic tokens from `secrets` (never `random`), avoiding `eval()`/`exec()`/`pickle.loads()` on untrusted input, and keeping secrets out of source code.',
    realLifeExample:
      'Hashing student passwords with per-user random salts and generating password-reset tokens with `secrets.token_urlsafe(32)`.',
    codeExample: `import hashlib, secrets, hmac\n\ndef hash_password(password: str, salt: bytes | None = None):\n    salt = salt or secrets.token_bytes(16)\n    dk = hashlib.scrypt(password.encode(), salt=salt, n=16384, r=8, p=1)\n    return salt.hex() + ":" + dk.hex()\n\nhashed = hash_password("BloomSafe2026!")\nprint("Has salt:hash format?", ":" in hashed and len(hashed) > 64)\nprint("Token length >= 20?", len(secrets.token_urlsafe(16)) >= 20)`,
    expectedOutput: `Has salt:hash format? True\nToken length >= 20? True`,
    stepByStep: [
      '`secrets.token_bytes(16)` generates a cryptographic salt.',
      '`hashlib.scrypt` slows brute-force guessing dramatically compared to plain SHA-256.',
    ],
    practicePrompt: 'Generate a 24-byte URL-safe token using `secrets.token_urlsafe(24)` and print whether its length is >= 32.',
    practiceStarterCode: `import secrets\n`,
    practiceSolution: `import secrets\ntoken = secrets.token_urlsafe(24)\nprint(len(token) >= 32)`,
    richContent: {
      learningObjectives: [
        'Hash passwords safely with salted memory-hard algorithms (`hashlib.scrypt`) and `hmac.compare_digest()`.',
        'Generate unpredictable tokens/secrets using `secrets` instead of `random`.',
        'Eliminate RCE and injection vulnerabilities by avoiding `eval()`, `exec()`, `pickle.loads()`, and `shell=True`.',
      ],
      whyImportant:
        'A single `eval()`, `pickle.loads()`, or plaintext password leak compromises user accounts and entire production servers.',
      detailedOverview: [
        'Password storage: Never store plaintext passwords and NEVER use fast hashes like MD5 or bare SHA-256 (modern GPUs crack billions of SHA-256 guesses per second). Always use slow, salted memory-hard KDFs like `hashlib.scrypt`, Argon2, or bcrypt, and compare hashes with constant-time `hmac.compare_digest()`.',
        'Randomness (`secrets` vs `random`): `random` uses Mersenne Twister, which is fast for games/simulations but predictable after observing outputs. Always use `secrets` for passwords, session IDs, CSRF tokens, and reset links.',
        'Code execution & deserialization dangers: NEVER pass untrusted strings to `eval()`, `exec()`, `pickle.loads()`, or `subprocess(..., shell=True)`—they enable Remote Code Execution (RCE). Use `json.loads()` for data and `ast.literal_eval()` only for safe Python literals.',
      ],
      syntaxGuide: {
        syntax: `import hmac, hashlib, secrets, ast\ntoken = secrets.token_urlsafe(32)\nsafe_data = ast.literal_eval("[1, 2, 3]")  # safe literals only\nhmac.compare_digest(sig_a, sig_b)          # constant-time compare`,
        structureNotes:
          '`hmac.compare_digest` prevents timing side-channel attacks when verifying signatures or password digests.',
        breakdown: [
          { token: 'secrets.token_urlsafe', meaning: 'Cryptographically secure random token generator.' },
          { token: 'hashlib.scrypt', meaning: 'Memory-hard password hashing function.' },
          { token: 'hmac.compare_digest', meaning: 'Constant-time equality preventing timing leaks.' },
        ],
        variations: [
          'Always pass `shell=False` (a list of args) if invoking system commands via `subprocess.run(["python", ...])`.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Password Hash & Constant-Time Verification',
          levelLabel: 'Basic Understanding',
          code: `import hashlib, hmac, secrets\n\ndef make_hash(pw, salt=None):\n    salt = salt or secrets.token_bytes(16)\n    dk = hashlib.scrypt(pw.encode(), salt=salt, n=16384, r=8, p=1)\n    return salt.hex() + ":" + dk.hex()\n\ndef verify(pw, stored):\n    salt_hex, expected_hex = stored.split(":")\n    actual = make_hash(pw, bytes.fromhex(salt_hex)).split(":")[1]\n    return hmac.compare_digest(actual, expected_hex)\n\nh = make_hash("CodeBloom#2026")\nprint("Valid?", verify("CodeBloom#2026", h), "| Wrong?", verify("wrong", h))`,
          expectedOutput: `Valid? True | Wrong? False`,
          lineByLine: [
            'Per-user random salt ensures identical passwords produce completely different hashes.',
            '`hmac.compare_digest` compares digests in constant time.',
          ],
        },
        {
          title: 'Example 2: Safe Literal Parsing with ast.literal_eval',
          levelLabel: 'Practical Application',
          code: `import ast\n\nval = ast.literal_eval("{'course': 'Python', 'nums': [1, 2, 3]}")\nprint(val["course"], val["nums"])\ntry:\n    ast.literal_eval("__import__('os').system('echo pwned')")\nexcept (ValueError, SyntaxError):\n    print("Unsafe call blocked by ast.literal_eval!")`,
          expectedOutput: `Python [1, 2, 3]\nUnsafe call blocked by ast.literal_eval!`,
          lineByLine: [
            'Unlike `eval()`, `ast.literal_eval()` refuses function calls and arbitrary expressions.',
          ],
        },
        {
          title: 'Example 3: Verifying Webhook Signatures Safely with HMAC',
          levelLabel: 'Real-World Scenario',
          code: `import hmac, hashlib\n\nsecret = b"server_webhook_secret"\npayload = b\'{"event":"lesson_done"}\'\nsig = hmac.new(secret, payload, hashlib.sha256).hexdigest()\n\nprint("Signature verified?", hmac.compare_digest(sig, hmac.new(secret, payload, hashlib.sha256).hexdigest()))`,
          expectedOutput: `Signature verified? True`,
          lineByLine: [
            '`hmac.new` signs payloads and `hmac.compare_digest` verifies in constant time.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Authentication Backends', description: 'Salted scrypt hashing + HMAC JWT verification.' },
      ],
      comparisonTable: {
        title: 'Secure vs Unsafe Python Practices',
        headers: ['Task', 'NEVER Use (Unsafe)', 'ALWAYS Use (Safe)'],
        rows: [
          ['Password storage', 'Plaintext, MD5, bare SHA-256', '`hashlib.scrypt` / Argon2 + unique random salt'],
          ['Session / reset tokens', '`random.randint()` / `random.choice()`', '`secrets.token_urlsafe()`'],
          ['Parsing JSON / config', '`eval()` / `exec()` / `pickle.loads()`', '`json.loads()` or `ast.literal_eval()`'],
          ['Comparing hashes/secrets', '`==` string compare', '`hmac.compare_digest()`'],
        ],
      },
      commonMistakes: [
        {
          title: 'Using eval() to Parse User Input or Math',
          errorType: 'Remote Code Execution',
          incorrectCode: `expr = input()  # attacker types __import__('os').system('rm -rf /')\nresult = eval(expr)`,
          whyIncorrect: '`eval()` executes arbitrary Python code with full server permissions.',
          correctedCode: `import json\nprint(json.loads('{"x": 42}'))`,
          explanation: 'Use `json.loads()`, `int()`, or `ast.literal_eval()`—never `eval()` on untrusted strings.',
        },
      ],
      bestPractices: [
        'Use `secrets` for all tokens and `scrypt`/`bcrypt`/`argon2` for passwords.',
        'Never execute untrusted user code on the main app server; isolate inside sandboxes like Piston/Judge0.',
      ],
      tipsAndTricks: [
        'Always pass argument lists (`subprocess.run(["python", script], shell=False)`) so shell metacharacters like `; rm -rf` cannot inject commands.',
      ],
      warningsAndLimitations: [
        'Never deserialize untrusted bytes from HTTP/files with `pickle.loads()`—unpickling executes arbitrary code!',
      ],
      exercises: [
        {
          type: 'Understanding',
          difficulty: 'Easy',
          question: 'Why must passwords be salted before hashing?',
          hint: 'Think about two users having the same password and rainbow tables.',
          solution: 'A unique random salt per user prevents precomputed rainbow-table attacks and hides whether two users share the same password.',
          explanation: 'Even identical passwords hash to completely different stored strings.',
        },
        {
          type: 'MCQ',
          difficulty: 'Medium',
          question: 'Which parser safely parses untrusted structured data without executing Python code?',
          options: ['eval()', 'exec()', 'pickle.loads()', 'json.loads()'],
          correctOptionIndex: 3,
          hint: 'Data-only serialization.',
          solution: 'json.loads()',
          explanation: '`json.loads()` only constructs plain strings, numbers, dicts, and lists—never executable code.',
        },
      ],
      summary: {
        revisionNotes: [
          'Hash passwords with `hashlib.scrypt` (or Argon2/bcrypt) using random `secrets.token_bytes` salts.',
          'Generate session/API tokens with `secrets` and compare secrets with `hmac.compare_digest()`.',
          'Avoid `eval()`, `exec()`, `pickle.loads()`, and `shell=True` on untrusted data.',
        ],
        keySyntax: ['secrets.token_urlsafe(32)', 'hmac.compare_digest(a, b)', 'hashlib.scrypt(...)'],
      },
    },
    quiz: [
      {
        prompt: 'Why should you use `secrets` instead of `random` for authentication tokens?',
        options: [
          'secrets is cryptographically secure; random is predictable',
          'random only generates floats',
          'secrets works faster for games',
          'random cannot run in functions',
        ],
        correctOptionIndex: 0,
        explanation: 'The random module uses a Mersenne Twister PRNG which is predictable, unlike secrets.',
      },
      {
        prompt: 'Which function compares two HMAC signatures without leaking timing information?',
        options: ['a == b', 'hmac.compare_digest(a, b)', 'hashlib.equals(a, b)', 'str.compare(a, b)'],
        correctOptionIndex: 1,
        explanation: '`hmac.compare_digest` executes in constant time regardless of where strings differ.',
      },
    ],
  },
  {
    slug: 'advanced-practical-projects',
    moduleSlug: 'architecture-security',
    moduleTitle: 'Architecture, Databases & Security',
    title: 'Advanced Practical Projects Architecture',
    topicCategory: 'architecture',
    orderIndex: 19,
    durationMinutes: 25,
    xpReward: 55,
    explanation:
      'Production-grade Python applications combine clean layered architecture (models, services, repositories, transport), typed contracts, structured logging, automated tests, async/concurrent orchestration, and strict security boundaries.',
    realLifeExample:
      'Architecting CodeBloom’s own backend: separating SQLite/Postgres persistence, gamification rules, sandboxed execution proxies, and HTTP route handlers into clean testable modules.',
    codeExample: `from dataclasses import dataclass, field\nfrom typing import Callable\n\n@dataclass\nclass Pipeline:\n    steps: list[Callable[[str], str]] = field(default_factory=list)\n    def add(self, fn): self.steps.append(fn); return self\n    def run(self, text: str) -> str:\n        for step in self.steps:\n            text = step(text)\n        return text\n\np = Pipeline().add(str.strip).add(str.title)\nprint(p.run("  codebloom python mastery  "))`,
    expectedOutput: `Codebloom Python Mastery`,
    stepByStep: [
      'Fluent `.add()` chaining builds declarative pipelines cleanly.',
      'Small pure steps make unit testing trivial.',
    ],
    practicePrompt: 'Extend `Pipeline` with `.add(lambda s: s.replace(" ", "_"))` and run it on `"  hello world  "`.',
    practiceStarterCode: `class Pipeline:\n    def __init__(self): self.steps = []\n    def add(self, fn): self.steps.append(fn); return self\n    def run(self, v):\n        for fn in self.steps: v = fn(v)\n        return v\n`,
    practiceSolution: `class Pipeline:\n    def __init__(self): self.steps = []\n    def add(self, fn): self.steps.append(fn); return self\n    def run(self, v):\n        for fn in self.steps: v = fn(v)\n        return v\nprint(Pipeline().add(str.strip).add(lambda s: s.replace(" ", "_")).run("  hello world  "))`,
    richContent: {
      learningObjectives: [
        'Organize complex Python applications into Transport (API), Service (Domain), and Repository (Storage) layers.',
        'Wire dependencies through `typing.Protocol` interfaces so unit tests run instantaneously in memory.',
        'Validate configuration at boot ("fail fast") and compose reusable data pipelines.',
      ],
      whyImportant:
        'Clean layered architecture separates core logic from databases and web frameworks so real products remain easy to test, scale, and deploy.',
      detailedOverview: [
        'Bringing Advanced Python together: An advanced project is more than code that works once—it is code a team can test, scale, secure, and modify months later without fear.',
        'Clean 3-Layer Architecture: 1) **Transport / API layer** parses HTTP requests, checks auth, and maps exceptions to status codes; 2) **Service / Domain layer** holds business rules (`award_xp`, `check_unlock`) using dataclasses and protocols; 3) **Repository / Infrastructure layer** handles parameterized SQL, external HTTP clients with timeouts, and environment configuration.',
        'Production Checklist: Type hints checked by `mypy`/`pyright`, unit + integration tests via `pytest`, structured `logging`, isolated `.venv`, secrets only in env vars, and zero raw `eval`/`exec` on user input.',
      ],
      syntaxGuide: {
        syntax: `# Clean Layered Dependency Injection:\nclass RepoProtocol(Protocol):\n    def get_xp(self, uid: str) -> int: ...\n\nclass XpService:\n    def __init__(self, repo: RepoProtocol):\n        self.repo = repo`,
        structureNotes:
          'Injecting repositories via `Protocol` lets tests pass an in-memory fake while production passes PostgreSQL.',
        breakdown: [
          { token: 'Domain Service', meaning: 'Pure business logic independent of Flask/FastAPI/SQL.' },
          { token: 'Repository', meaning: 'Encapsulates parameterized DB queries behind clean methods.' },
        ],
        variations: [
          'Async service pipelines with `asyncio.TaskGroup` + `tenacity` / retry decorators.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Dependency-Injected Service + In-Memory Test Repo',
          levelLabel: 'Basic Understanding',
          code: `from dataclasses import dataclass\nfrom typing import Protocol\n\nclass Store(Protocol):\n    def save(self, k: str, v: int) -> None: ...\n    def load(self, k: str) -> int: ...\n\nclass MemoryStore:\n    def __init__(self): self._d = {}\n    def save(self, k: str, v: int): self._d[k] = v\n    def load(self, k: str) -> int: return self._d.get(k, 0)\n\ndef grant_bonus(store: Store, user: str, bonus: int) -> int:\n    new_val = store.load(user) + bonus\n    store.save(user, new_val)\n    return new_val\n\ns = MemoryStore()\nprint("Updated:", grant_bonus(s, "asha", 50))`,
          expectedOutput: `Updated: 50`,
          lineByLine: [
            '`grant_bonus` depends only on the `Store` protocol, working identically with `MemoryStore` in tests or PostgreSQL in production.',
          ],
        },
        {
          title: 'Example 2: End-to-End Config + Validation + Pipeline',
          levelLabel: 'Real-World Scenario',
          code: `from dataclasses import dataclass\n\n@dataclass(frozen=True)\nclass AppConfig:\n    env: str\n    timeout_sec: int = 10\n    def __post_init__(self):\n        if self.timeout_sec <= 0:\n            raise ValueError("timeout_sec must be positive")\n\ncfg = AppConfig(env="production", timeout_sec=15)\nprint(cfg)`,
          expectedOutput: `AppConfig(env='production', timeout_sec=15)`,
          lineByLine: [
            '`__post_init__` enforces valid configuration at boot time ("fail fast").',
          ],
        },
        {
          title: 'Example 3: Full End-to-End Service Test Suite Check',
          levelLabel: 'Practical Application',
          code: `def award_xp(current_xp: int, gained: int, streak_bonus: bool = False) -> int:\n    if gained < 0:\n        raise ValueError("XP gained cannot be negative")\n    return current_xp + gained + (10 if streak_bonus else 0)\n\nassert award_xp(100, 25) == 125\nassert award_xp(100, 25, streak_bonus=True) == 135\nprint("Domain rule assertions passed cleanly!")`,
          expectedOutput: `Domain rule assertions passed cleanly!`,
          lineByLine: [
            'Combines type hints, input invariant validation, pure domain math, and deterministic self-assertions.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Scalable SaaS Backends & ML Services', description: 'Cleanly tested, typed, and monitored Python services.' },
      ],
      commonMistakes: [
        {
          title: 'Coupling Database Connections Directly Inside Global Imports',
          errorType: 'Testability Issue',
          incorrectCode: `# Connecting to production DB at import time inside models.py`,
          whyIncorrect: 'Importing the module in tests crashes if DB env vars are not set.',
          correctedCode: `# Pass config/connections into create_app(config) factory\nprint("Use an application factory create_app()!")`,
          explanation: 'Construct connections inside an explicit startup/factory function.',
        },
      ],
      bestPractices: [
        'Validate configuration at startup (`__post_init__` or Pydantic Settings).',
        'Keep domain logic separate from HTTP frameworks and SQL drivers.',
      ],
      tipsAndTricks: [
        'Construct DB connections inside an explicit `create_app(cfg)` factory rather than on module import.',
      ],
      warningsAndLimitations: [
        'Importing production database clients at top level makes fast offline unit testing impossible—always inject dependencies.',
      ],
      exercises: [
        {
          type: 'Understanding',
          difficulty: 'Easy',
          question: 'Why does injecting a `Store` protocol into a service class make unit testing much faster?',
          hint: 'Think in-memory test fake vs real external database.',
          solution: 'Tests can pass a fast in-memory `MemoryStore` without booting a full PostgreSQL server for every unit test.',
          explanation: 'Decoupling storage behind a protocol keeps business logic fast and isolated.',
        },
        {
          type: 'MCQ',
          difficulty: 'Medium',
          question: 'Which architectural pattern lets `AppConfig` crash immediately at boot if `timeout_sec <= 0`?',
          options: ['Lazy failure at midnight', 'Fail-fast startup validation (`__post_init__`)', 'Silent try/except: pass', 'Global sleep loop'],
          correctOptionIndex: 1,
          hint: 'Validate right inside dataclass initialization.',
          solution: 'Fail-fast startup validation (`__post_init__`)',
          explanation: '`__post_init__` checks config invariants the instant `AppConfig` is constructed.',
        },
      ],
      summary: {
        revisionNotes: [
          'Separate API Transport, Domain Service, and Repository Storage layers cleanly.',
          'Inject storage protocols so unit tests run instantaneously in memory.',
          'Enforce fail-fast config validation, type hints, structured logging, and automated tests.',
        ],
        keySyntax: ['class Service:\n    def __init__(self, repo: RepoProtocol): ...', 'def __post_init__(self): ...'],
      },
    },
    quiz: [
      {
        prompt: 'What is the main benefit of separating services, data access, and API handlers in an advanced Python project?',
        options: [
          'Easier testing, maintenance, and swapping external dependencies',
          'Fewer lines of comments',
          'Avoids using virtual environments',
          'Eliminates need for databases',
        ],
        correctOptionIndex: 0,
        explanation: 'Layered architecture isolates business rules from transport and storage details.',
      },
      {
        prompt: 'Why should database connections be created inside an app factory rather than at module import time?',
        options: ['Faster disk writes', 'Allows importing and unit-testing modules cleanly without requiring live production env vars', 'Disables SQL injection automatically', 'Eliminates __init__'],
        correctOptionIndex: 1,
        explanation: 'Deferred initialization in a factory keeps imports side-effect-free for testing and tooling.',
      },
    ],
  },
];
