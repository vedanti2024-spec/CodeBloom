import type { LessonSeed } from './lessonTypes.ts';

export const INTERMEDIATE_EXTRA_LESSONS: LessonSeed[] = [
  {
    slug: 'recursion',
    moduleSlug: 'functional-python',
    moduleTitle: 'Functions, Functional Tools & Patterns',
    title: 'Recursion in Python',
    topicCategory: 'functions',
    orderIndex: 21,
    durationMinutes: 20,
    xpReward: 45,
    explanation:
      'Recursion is a technique where a function solves a large problem by calling itself on a smaller version of the same problem until it reaches a clear stopping condition called the base case.',
    realLifeExample:
      'Opening nested Russian Matryoshka dolls: keep opening smaller dolls (`recursive step`) until you reach the tiniest solid doll (`base case`), then stop.',
    codeExample: `def factorial(n):\n    if n <= 1:\n        return 1\n    return n * factorial(n - 1)\n\nprint("5! =", factorial(5))`,
    expectedOutput: `5! = 120`,
    stepByStep: [
      'Base case `if n <= 1: return 1` prevents infinite calls.',
      'Recursive step `n * factorial(n - 1)` shrinks n toward 1.',
      'Python unwinds the call stack: 5 * 4 * 3 * 2 * 1 = 120.',
    ],
    practicePrompt: 'Write a recursive function `sum_to_n(n)` that returns `1 + 2 + ... + n` and print `sum_to_n(6)`.',
    practiceStarterCode: `def sum_to_n(n):\n    # base case + recursive call\n`,
    practiceSolution: `def sum_to_n(n):\n    if n <= 1:\n        return n\n    return n + sum_to_n(n - 1)\n\nprint(sum_to_n(6))`,
    richContent: {
      learningObjectives: [
        'Design recursive functions with an explicit terminating base case and smaller recursive step.',
        'Trace Python’s call stack frames and prevent `RecursionError`.',
        'Speed up overlapping recursive subproblems dramatically using `@functools.lru_cache`.',
      ],
      whyImportant:
        'Hierarchical data such as nested JSON objects, directory trees, expression parsers, and divide-and-conquer algorithms are naturally expressed through recursion.',
      detailedOverview: [
        'What is recursion? Recursion occurs when a function calls itself directly or indirectly to break a problem down into smaller, identical subproblems.',
        'Why do we need it? Problems with naturally hierarchical or branching structures—like file directory trees, JSON trees, divide-and-conquer sorting, and math sequences—are dramatically cleaner with recursion than nested loops.',
        'How does Python execute recursion internally? Every function call pushes a new stack frame (containing local variables and return address) onto Python’s call stack. When the base case returns, stack frames pop and combine their results back to the top.',
        'Rules & safety: Always define a reachable base case and ensure every recursive call strictly moves closer to it; otherwise Python stops with `RecursionError` (~1000 depth limit).',
      ],
      syntaxGuide: {
        syntax: `def solve(n):\n    if base_condition:\n        return base_value\n    return combine(n, solve(smaller_n))`,
        structureNotes: 'Two mandatory parts: a base case that returns without recursing, and a smaller recursive step.',
        breakdown: [
          { token: 'Base Case', meaning: 'Termination condition preventing infinite recursion.' },
          { token: 'Recursive Case', meaning: 'Calls the function with a strictly smaller input.' },
        ],
        variations: ['Combine with `@functools.lru_cache` to speed up overlapping subproblems like Fibonacci.'],
      },
      examples: [
        {
          title: 'Example 1: Recursive Countdown',
          levelLabel: 'Basic Understanding',
          code: `def countdown(n):\n    if n == 0:\n        print("Blast off!")\n        return\n    print(n)\n    countdown(n - 1)\n\ncountdown(3)`,
          expectedOutput: `3\n2\n1\nBlast off!`,
          lineByLine: [
            'Prints 3, then calls countdown(2), then countdown(1).',
            'When n hits 0, prints Blast off! and returns.',
          ],
        },
        {
          title: 'Example 2: Nested List Sum',
          levelLabel: 'Practical Application',
          code: `def nested_sum(items):\n    total = 0\n    for item in items:\n        if isinstance(item, list):\n            total += nested_sum(item)\n        else:\n            total += item\n    return total\n\nprint(nested_sum([1, [2, 3], [4, [5]]]))`,
          expectedOutput: `15`,
          lineByLine: [
            'If an element is a sublist, nested_sum calls itself recursively.',
            'Integers are added directly to total.',
          ],
        },
        {
          title: 'Example 3: Memoized Fibonacci with @lru_cache',
          levelLabel: 'Real-World Scenario',
          code: `from functools import lru_cache\n\n@lru_cache(maxsize=None)\ndef fib(n):\n    if n <= 1:\n        return n\n    return fib(n - 1) + fib(n - 2)\n\nprint([fib(k) for k in range(8)])`,
          expectedOutput: `[0, 1, 1, 2, 3, 5, 8, 13]`,
          lineByLine: [
            'Without caching, `fib(n - 1) + fib(n - 2)` repeats exponential duplicate calls.',
            '`@lru_cache` caches previously computed `fib(k)` values for instant `O(n)` performance.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Folder Tree Traversal', description: 'Scanning nested directories and sub-directories.' },
        { title: 'Parsing Nested JSON/HTML', description: 'Processing arbitrarily deep UI or comment trees.' },
      ],
      commonMistakes: [
        {
          title: 'Missing Base Case',
          errorType: 'RecursionError',
          incorrectCode: `def f(n):\n    return f(n - 1)`,
          whyIncorrect: 'Never stops recursing until hitting Python’s maximum recursion depth.',
          correctedCode: `def f(n):\n    if n <= 0:\n        return 0\n    return f(n - 1)`,
          explanation: 'Always add an explicit stopping base case.',
        },
      ],
      bestPractices: [
        'Use loops for flat sequences; reserve recursion for tree-like or divide-and-conquer problems.',
        'Verify that every recursive path moves strictly closer to the base case.',
      ],
      tipsAndTricks: [
        'Add `@functools.lru_cache(maxsize=None)` above pure recursive functions to cache subproblem results automatically.',
      ],
      warningsAndLimitations: [
        'CPython limits recursion depth to ~1000 frames (`sys.getrecursionlimit()`); prefer iterative loops for long linear lists.',
      ],
      exercises: [
        {
          type: 'Predict Output',
          difficulty: 'Easy',
          question: 'What does `factorial(4)` return?',
          hint: 'Trace `4 * 3 * 2 * 1`.',
          solution: `24`,
          explanation: '4 * 3 * 2 * 1 = 24.',
        },
        {
          type: 'MCQ',
          difficulty: 'Medium',
          question: 'What exception occurs when a recursive function has no base case?',
          options: ['IndexError', 'RecursionError', 'MemoryError only', 'SyntaxError'],
          correctOptionIndex: 1,
          hint: 'Python protects the call stack at ~1000 nested frames.',
          solution: 'RecursionError',
          explanation: 'Exceeding Python’s maximum recursion depth raises `RecursionError`.',
        },
      ],
      summary: {
        revisionNotes: [
          'Every recursive function needs a reachable base case and a smaller recursive step.',
          'Each recursive call adds a frame onto Python’s call stack.',
          'Use `@lru_cache` to eliminate exponential repeated work in overlapping recursion.',
        ],
        keySyntax: ['if n <= 1: return 1', 'return n * factorial(n - 1)'],
      },
    },
    quiz: [
      {
        prompt: 'What happens if a recursive function lacks a base case?',
        options: ['Returns 0', 'Raises RecursionError', 'Converts to a while loop', 'Returns None immediately'],
        correctOptionIndex: 1,
        explanation: 'Without a stopping condition, Python hits the call-stack limit and raises RecursionError.',
      },
      {
        prompt: 'Which decorator caches repeated results inside recursive functions like Fibonacci?',
        options: ['@staticmethod', '@functools.lru_cache', '@property', '@dataclass'],
        correctOptionIndex: 1,
        explanation: '`@lru_cache` stores outputs per argument tuple so duplicate recursive calls return instantly.',
      },
    ],
  },
  {
    slug: 'constructors',
    moduleSlug: 'oop-python',
    moduleTitle: 'Object-Oriented Programming',
    title: 'Constructors (__init__) & Object State',
    topicCategory: 'oop',
    orderIndex: 22,
    durationMinutes: 16,
    xpReward: 40,
    explanation:
      'The `__init__` constructor method automatically initializes every newly created object with its starting attributes so each instance begins in a valid, independent state.',
    realLifeExample:
      'Think of `__init__` like filling out a new student ID card the moment a student enrolls: name and roll number are stamped immediately upon creation.',
    codeExample: `class Student:\n    def __init__(self, name, grade):\n        self.name = name\n        self.grade = grade\n\n    def summary(self):\n        return f"{self.name}: {self.grade}"\n\ns1 = Student("Riya", "A")\nprint(s1.summary())`,
    expectedOutput: `Riya: A`,
    stepByStep: [
      'Calling Student("Riya", "A") creates a fresh instance and passes it as self to __init__.',
      'self.name and self.grade attach state specifically to s1.',
    ],
    practicePrompt:
      'Create a `Book` class with `__init__(self, title, pages=100)` and print `b.title` and `b.pages` for `Book("Python Guide", 250)`.',
    practiceStarterCode: `class Book:\n    def __init__(self, title, pages=100):\n        pass\n`,
    practiceSolution: `class Book:\n    def __init__(self, title, pages=100):\n        self.title = title\n        self.pages = pages\n\nb = Book("Python Guide", 250)\nprint(b.title, b.pages)`,
    richContent: {
      learningObjectives: [
        'Initialize instance attributes cleanly inside `__init__(self, ...)`.',
        'Supply sensible default parameter values and enforce constructor invariants via `ValueError`.',
        'Distinguish instance attributes (`self.x`) from local constructor variables or shared class attributes.',
      ],
      whyImportant:
        'Good `__init__` constructors ensure every object starts in a valid, predictable state right at instantiation time.',
      detailedOverview: [
        'What is `__init__`? In Python classes, `__init__` (a dunder initializer method) runs automatically right after a new object is created.',
        'Why do we need constructors? Without `__init__`, you would have to manually attach attributes after constructing every object, risking missing fields.',
        'Rules: Always include `self` as the first parameter, never return a non-`None` value from `__init__`, and validate invalid inputs if needed.',
      ],
      syntaxGuide: {
        syntax: `class ClassName:\n    def __init__(self, attr1, attr2="default"):\n        self.attr1 = attr1\n        self.attr2 = attr2`,
        structureNotes: 'Double underscores on both sides (`__init__`) indicate a special Python hook.',
        breakdown: [
          { token: 'self', meaning: 'Refers to the specific object currently being initialized.' },
          { token: 'self.attr1', meaning: 'Instance attribute stored on that object.' },
        ],
        variations: ['Validate inputs inside `__init__` and raise ValueError on negative counts/prices.'],
      },
      examples: [
        {
          title: 'Example 1: Constructor with Validation & Defaults',
          levelLabel: 'Practical Application',
          code: `class Wallet:\n    def __init__(self, owner, balance=0):\n        if balance < 0:\n            raise ValueError("Balance cannot be negative")\n        self.owner = owner\n        self.balance = balance\n\nw = Wallet("Kabir", 250)\nprint(w.owner, w.balance)`,
          expectedOutput: `Kabir 250`,
          lineByLine: [
            '__init__ checks balance >= 0 before assigning attributes.',
            'Creates Kabir’s wallet with balance 250.',
          ],
        },
        {
          title: 'Example 2: Independent Instance Attributes vs Mutable Trap',
          levelLabel: 'Basic Understanding',
          code: `class Playlist:\n    def __init__(self, name, tracks=None):\n        self.name = name\n        self.tracks = list(tracks) if tracks else []\n\np1 = Playlist("Coding", ["Lo-fi"])\np2 = Playlist("Focus")\np1.tracks.append("Synth")\nprint(p1.name, p1.tracks)\nprint(p2.name, p2.tracks)`,
          expectedOutput: `Coding ['Lo-fi', 'Synth']\nFocus []`,
          lineByLine: [
            'Initializing `self.tracks` per object guarantees `p1` and `p2` do not share the same list.',
            'Modifying `p1.tracks` leaves `p2.tracks` empty.',
          ],
        },
        {
          title: 'Example 3: User Profile Class with __repr__',
          levelLabel: 'Real-World Scenario',
          code: `class Profile:\n    def __init__(self, username, role="student"):\n        self.username = username.strip()\n        self.role = role\n        self.xp = 0\n\n    def __repr__(self):\n        return f"Profile(username={self.username!r}, xp={self.xp})"\n\nu = Profile("  asha_py  ")\nu.xp += 50\nprint(u)`,
          expectedOutput: `Profile(username='asha_py', xp=50)`,
          lineByLine: [
            '`__init__` normalizes whitespace on `username` automatically.',
            '`__repr__` formats a helpful developer string whenever `print(u)` runs.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Domain Models', description: 'Users, Orders, Lessons, and Courses all initialize required state in __init__.' },
      ],
      commonMistakes: [
        {
          title: 'Forgetting `self.` When Setting Attributes',
          errorType: 'AttributeError',
          incorrectCode: `class Car:\n    def __init__(self, brand):\n        brand = brand`,
          whyIncorrect: 'Without self., brand is only a local variable destroyed when __init__ ends.',
          correctedCode: `class Car:\n    def __init__(self, brand):\n        self.brand = brand\nprint(Car("Tata").brand)`,
          explanation: 'Always assign instance state onto `self.<attr>`.',
        },
      ],
      bestPractices: [
        'Validate arguments in `__init__` so objects are never created in broken states.',
        'Initialize mutable containers (`self.items = []`) inside `__init__`, never as class-level defaults shared across instances.',
      ],
      tipsAndTricks: [
        'Add `__repr__` alongside `__init__` so debugging objects prints readable field summaries instead of `<Class object at 0x...>`.',
      ],
      warningsAndLimitations: [
        '`__init__` must NEVER `return` a value (anything other than `None` raises `TypeError`).',
      ],
      exercises: [
        {
          type: 'Find Error',
          difficulty: 'Easy',
          question: 'Why does `def _init_(self):` not run automatically?',
          hint: 'Count the underscores before and after `init`.',
          solution: 'It uses single underscores instead of double underscores `__init__`.',
          explanation: 'Python requires exact spelling `__init__`.',
        },
        {
          type: 'MCQ',
          difficulty: 'Medium',
          question: 'What happens if `__init__` explicitly executes `return 42`?',
          options: ['Constructing the class evaluates to 42', 'Raises TypeError', 'Stores 42 in self.value', 'Silently ignores 42'],
          correctOptionIndex: 1,
          hint: '`__init__` only initializes `self`; `__new__` creates instances.',
          solution: 'Raises TypeError',
          explanation: 'Returning any non-`None` value from `__init__` raises `TypeError: __init__() should return None`.',
        },
      ],
      summary: {
        revisionNotes: [
          '`__init__(self, ...)` runs automatically whenever you instantiate a class.',
          'Attach per-object state via `self.attribute = value`.',
          'Never return a value from `__init__`; validate bad inputs with `raise ValueError`.',
        ],
        keySyntax: ['def __init__(self, name):\n    self.name = name'],
      },
    },
    quiz: [
      {
        prompt: 'What does `self` inside `__init__` represent?',
        options: ['The class blueprint itself', 'The newly created object instance', 'A global dictionary', 'The parent module'],
        correctOptionIndex: 1,
        explanation: '`self` refers to the newly created object instance being initialized.',
      },
      {
        prompt: 'How do you prevent all instances from accidentally sharing the same list attribute?',
        options: ['Define items = [] directly inside class body', 'Create self.items = [] inside __init__', 'Make items global', 'Avoid self altogether'],
        correctOptionIndex: 1,
        explanation: 'Creating `self.items = []` inside `__init__` allocates a brand-new list for each instance.',
      },
    ],
  },
  {
    slug: 'date-and-time',
    moduleSlug: 'practical-python',
    moduleTitle: 'Practical Python',
    title: 'Date and Time (datetime)',
    topicCategory: 'stdlib',
    orderIndex: 23,
    durationMinutes: 16,
    xpReward: 40,
    explanation:
      'Python’s built-in `datetime` module lets you represent calendar dates, timestamps, format human-readable dates (`strftime`), parse date strings (`strptime`), and perform arithmetic with `timedelta`.',
    realLifeExample:
      'Checking how many days remain until an exam, formatting invoice timestamps, or computing 7-day learning streaks.',
    codeExample: `from datetime import date, timedelta\n\ntoday = date(2026, 4, 15)\ndeadline = today + timedelta(days=7)\nprint("Start:", today.strftime("%d %b %Y"))\nprint("Due:", deadline.isoformat())`,
    expectedOutput: `Start: 15 Apr 2026\nDue: 2026-04-22`,
    stepByStep: [
      'date(2026, 4, 15) creates a calendar date object.',
      'timedelta(days=7) adds 7 days safely across month boundaries.',
      'strftime formats the date for display; isoformat uses YYYY-MM-DD.',
    ],
    practicePrompt:
      'Compute the date 14 days after `date(2026, 1, 25)` using `timedelta` and print it in ISO format.',
    practiceStarterCode: `from datetime import date, timedelta\nstart = date(2026, 1, 25)\n`,
    practiceSolution: `from datetime import date, timedelta\nstart = date(2026, 1, 25)\nprint((start + timedelta(days=14)).isoformat())`,
    richContent: {
      learningObjectives: [
        'Construct calendar `date`, `datetime`, and `timedelta` objects safely.',
        'Format timestamps with `strftime()` and parse user/API strings with `strptime()` or `fromisoformat()`.',
        'Subtract dates cleanly to compute durations in days.',
      ],
      whyImportant:
        'Calendar calculations across leap years, month ends, and time intervals are notorious bug sources unless handled with `datetime`.',
      detailedOverview: [
        'What is `datetime`? Python’s standard module for creating, formatting, comparing, and adding/subtracting dates and times accurately.',
        'Why do we need it? Manually calculating leap years, month lengths, and 7-day rollovers is error-prone. `datetime` and `timedelta` handle calendar math reliably.',
        'Where is it used? Learning streaks, subscription expiry dates, log timestamps, scheduling reminders, and analytics reports.',
      ],
      syntaxGuide: {
        syntax: `from datetime import datetime, date, timedelta\ndt = datetime(2026, 5, 1, 9, 30)\ndt.strftime("%Y-%m-%d %H:%M")`,
        structureNotes: 'Use `strftime` to format to string and `strptime` to parse a string into a datetime.',
        breakdown: [
          { token: 'date / datetime', meaning: 'Represents calendar dates and timestamps.' },
          { token: 'timedelta(days=...)', meaning: 'Represents a duration you can add/subtract.' },
          { token: 'strftime', meaning: 'Formats date/time using codes like %Y, %b, %d.' },
        ],
        variations: ['Subtracting two `date` objects yields a `timedelta` with `.days`.'],
      },
      examples: [
        {
          title: 'Example 1: Days Remaining Until Exam',
          levelLabel: 'Practical Application',
          code: `from datetime import date\nexam = date(2026, 6, 1)\ntoday = date(2026, 5, 20)\nprint("Days left:", (exam - today).days)`,
          expectedOutput: `Days left: 12`,
          lineByLine: [
            'Subtracting two date instances produces a timedelta.',
            '.days reads the integer day count.',
          ],
        },
        {
          title: 'Example 2: Parsing Strings with strptime & Formatting with strftime',
          levelLabel: 'Basic Understanding',
          code: `from datetime import datetime\n\nraw = "2026-08-15 14:30"\ndt = datetime.strptime(raw, "%Y-%m-%d %H:%M")\nprint("Readable:", dt.strftime("%d %b %Y at %I:%M %p"))`,
          expectedOutput: `Readable: 15 Aug 2026 at 02:30 PM`,
          lineByLine: [
            '`strptime` parses text according to a format pattern into a `datetime` object.',
            '`strftime` formats that object back into a clean display string.',
          ],
        },
        {
          title: 'Example 3: Detecting Consecutive Streak Days',
          levelLabel: 'Real-World Scenario',
          code: `from datetime import date, timedelta\n\nlast_login = date.fromisoformat("2026-12-05")\ntoday = date.fromisoformat("2026-12-06")\nis_streak = (today - last_login) == timedelta(days=1)\nprint("Streak continues?", is_streak)`,
          expectedOutput: `Streak continues? True`,
          lineByLine: [
            '`date.fromisoformat()` parses standard `YYYY-MM-DD` strings cleanly.',
            'Comparing the difference against `timedelta(days=1)` handles month/year boundaries automatically.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Streak Tracking', description: 'Compare activity_date with yesterday using timedelta(days=1).' },
      ],
      commonMistakes: [
        {
          title: 'Mixing Date Strings with Date Objects',
          errorType: 'TypeError',
          incorrectCode: `from datetime import timedelta\n"2026-01-01" + timedelta(days=1)`,
          whyIncorrect: 'You cannot add timedelta to a plain string.',
          correctedCode: `from datetime import date, timedelta\nprint(date.fromisoformat("2026-01-01") + timedelta(days=1))`,
          explanation: 'Convert ISO strings via date.fromisoformat() before adding timedelta.',
        },
      ],
      bestPractices: [
        'Store database dates in ISO 8601 (`YYYY-MM-DD` / UTC) format.',
        'Prefer `timezone.utc` aware datetimes (`datetime.now(timezone.utc)`) in servers and APIs.',
      ],
      tipsAndTricks: [
        'Remember: `strFtime` = Format to string; `strPtime` = Parse from string.',
      ],
      warningsAndLimitations: [
        'Never add or subtract plain integers directly on a `date`—always wrap offsets in `timedelta(days=...)`.',
      ],
      exercises: [
        {
          type: 'Predict Output',
          difficulty: 'Easy',
          question: 'What does `date(2026, 3, 1) - timedelta(days=1)` return?',
          hint: 'Is 2026 a leap year?',
          solution: `2026-02-28`,
          explanation: '2026 is not a leap year, so 1 day before March 1 is Feb 28.',
        },
        {
          type: 'MCQ',
          difficulty: 'Easy',
          question: 'Which method converts a date string like `"15-08-2026"` into a `datetime` object?',
          options: ['strftime()', 'strptime()', 'isoformat()', 'parse_date()'],
          correctOptionIndex: 1,
          hint: '`p` stands for parse.',
          solution: 'strptime()',
          explanation: '`datetime.strptime(text, fmt)` parses formatted text into a `datetime` object.',
        },
      ],
      summary: {
        revisionNotes: [
          'Use `date`, `datetime`, and `timedelta` from `datetime` for safe calendar arithmetic.',
          '`strftime` formats dates into strings; `strptime` / `fromisoformat` parses strings into dates.',
          'Subtracting two dates returns a `timedelta` whose `.days` attribute holds integer day difference.',
        ],
        keySyntax: ['date.fromisoformat("2026-04-01")', 'dt + timedelta(days=7)', 'dt.strftime("%Y-%m-%d")'],
      },
    },
    quiz: [
      {
        prompt: 'Which object adds or subtracts days cleanly from a Python `date`?',
        options: ['timegap', 'timedelta', 'interval', 'datemath'],
        correctOptionIndex: 1,
        explanation: 'datetime.timedelta represents calendar durations safely.',
      },
      {
        prompt: 'What does `(date(2026, 5, 10) - date(2026, 5, 4)).days` return?',
        options: ['5', '6', '7', 'Raises TypeError'],
        correctOptionIndex: 1,
        explanation: 'Subtracting two `date` objects produces `timedelta(days=6)`, whose `.days` attribute is `6`.',
      },
    ],
  },
];
