import type { LessonSeed } from './lessonTypes.ts';

export const INTERMEDIATE_PART_1: LessonSeed[] = [
  {
    slug: 'advanced-functions',
    moduleSlug: 'functional-python',
    moduleTitle: 'Functions & Comprehensions',
    title: 'Advanced Functions (*args, **kwargs)',
    topicCategory: 'functions',
    orderIndex: 1,
    durationMinutes: 20,
    xpReward: 35,
    explanation:
      'Advanced functions let you accept flexible numbers of positional arguments (`*args`), flexible keyword arguments (`**kwargs`), keyword-only parameters, and pass functions themselves as arguments (first-class functions).',
    realLifeExample:
      'A logging helper or API wrapper accepts any number of messages (`*args`) plus optional tags like `level="AUDIT"` or `user="asha"` (`**kwargs`) without changing its signature every week.',
    codeExample: `def log_event(event, *details, **meta):\n    print(f"[{meta.get('level', 'INFO')}] {event}:", " | ".join(details))\n\nlog_event("Login", "user=asha", "ip=127.0.0.1", level="AUDIT")`,
    expectedOutput: `[AUDIT] Login: user=asha | ip=127.0.0.1`,
    stepByStep: [
      '`*details` packs extra positional arguments into a tuple.',
      '`**meta` packs extra keyword arguments into a dictionary.',
    ],
    practicePrompt: 'Write `multiply_all(*nums)` that returns the product of all passed numbers (1 if empty).',
    practiceStarterCode: `def multiply_all(*nums):\n    pass\n\nprint(multiply_all(2, 3, 4))`,
    practiceSolution: `def multiply_all(*nums):\n    result = 1\n    for n in nums:\n        result *= n\n    return result\n\nprint(multiply_all(2, 3, 4))`,
    richContent: {
      learningObjectives: [
        'Accept flexible arguments cleanly using `*args`, `**kwargs`, and keyword-only parameters.',
        'Unpack lists and dicts into function calls using `*seq` and `**map`.',
        'Build closures and first-class callbacks while avoiding mutable defaults.',
      ],
      whyImportant:
        'Decorators, wrappers, API clients, and reusable library helpers rely on `*args` and `**kwargs` to forward flexible options cleanly.',
      detailedOverview: [
        'What are advanced function features? Beyond fixed positional parameters, Python functions can accept arbitrary positional inputs via `*args`, arbitrary named options via `**kwargs`, and can even be stored in variables, lists, or passed as arguments to other functions (first-class functions).',
        'Why do we need them? Real-world libraries and decorators wrap functions whose exact parameter lists they do not know upfront. Instead of forcing callers to manually bundle arguments into a list or dict, `*args` and `**kwargs` provide clean, extensible call sites.',
        'How do `*args` and `**kwargs` work internally? Python packs extra positional arguments into an immutable `tuple` named `args`, and extra `key=value` arguments into a `dict` named `kwargs`. Conversely, at a call site, `*my_list` and `**my_dict` UNPACK containers back into separate arguments.',
        'What are the ordering rules? Parameters in a `def` signature MUST follow strict order: `regular_params, *args, keyword_only_params, **kwargs`. Also, NEVER use mutable objects like `[]` or `{}` as default parameter values—always default to `None` and initialize inside the function.',
      ],
      syntaxGuide: {
        syntax: `def func(required, *args, flag=False, **kwargs):\n    # args -> tuple, kwargs -> dict\n    pass\n\nfunc(1, 2, 3, flag=True, role="student")`,
        structureNotes:
          'Parameters appearing after `*args` (or bare `*`) become keyword-only arguments, forcing callers to name them explicitly.',
        breakdown: [
          { token: '*args', meaning: 'Collects extra positional arguments into a tuple.' },
          { token: '**kwargs', meaning: 'Collects extra keyword arguments into a dictionary.' },
          { token: '*, key=val', meaning: 'Forces `key` to be passed by keyword only.' },
          { token: 'fn(*seq, **map)', meaning: 'Unpacks a sequence and dict into function arguments at call time.' },
        ],
        variations: [
          'First-class functions: `ops = {"double": lambda x: x * 2}` or passing a callback `apply(fn, items)`.',
          'Closures: an inner function remembers variables from its enclosing outer function.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Variadic *args and **kwargs Together',
          levelLabel: 'Basic Understanding',
          code: `def order_summary(customer, *items, **options):\n    print("Customer:", customer)\n    print("Items:", items)\n    print("Options:", options)\n\norder_summary("Riya", "Python Book", "Mug", gift_wrap=True, express=False)`,
          expectedOutput: `Customer: Riya\nItems: ('Python Book', 'Mug')\nOptions: {'gift_wrap': True, 'express': False}`,
          lineByLine: [
            '`"Riya"` binds to `customer`.',
            '`"Python Book", "Mug"` pack into the tuple `items`.',
            '`gift_wrap=True, express=False` pack into the dict `options`.',
          ],
        },
        {
          title: 'Example 2: Argument Unpacking & Higher-Order Pipeline',
          levelLabel: 'Practical Application',
          code: `def apply_pipeline(value, *steps):\n    for fn in steps:\n        value = fn(value)\n    return value\n\nresult = apply_pipeline("  codebloom python  ", str.strip, str.title)\nprint(result)`,
          expectedOutput: `Codebloom Python`,
          lineByLine: [
            '`*steps` receives function objects (`str.strip`, `str.title`) directly without parentheses.',
            'Each step transforms `value` and passes it to the next step.',
          ],
        },
        {
          title: 'Example 3: Safe Mutable Default vs Closure Counter',
          levelLabel: 'Real-World Scenario',
          code: `def append_tag(tag, tags=None):\n    if tags is None:\n        tags = []\n    tags.append(tag)\n    return tags\n\nprint(append_tag("python"))\nprint(append_tag("oop"))`,
          expectedOutput: `['python']\n['oop']`,
          lineByLine: [
            'Defaulting `tags=None` creates a fresh list on every call that omits `tags`.',
            'Prevents the infamous shared-list bug across separate calls.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Decorator Wrappers & Middleware', description: 'Forwarding `fn(*args, **kwargs)` transparently without knowing `fn`’s signature.' },
        { title: 'Configurable API Clients', description: 'Accepting optional HTTP headers or query flags via `**kwargs`.' },
      ],
      commonMistakes: [
        {
          title: 'Using Mutable Default List []',
          errorType: 'Logic Bug',
          incorrectCode: `def add_item(x, items=[]):\n    items.append(x)\n    return items\nprint(add_item(1), add_item(2))`,
          whyIncorrect: 'Default `[]` is evaluated ONCE when `def` runs, so both calls mutate the same list `[1, 2]`.',
          correctedCode: `def add_item(x, items=None):\n    if items is None:\n        items = []\n    items.append(x)\n    return items\nprint(add_item(1), add_item(2))`,
          explanation: 'Use `None` as the default and allocate a fresh `[]` inside.',
        },
      ],
      bestPractices: [
        'Use explicit named parameters when a function has a small, fixed interface; use `*args`/`**kwargs` for forwarding or genuinely variadic helpers.',
        'Always use `None` instead of `[]` or `{}` for optional collection defaults.',
      ],
      tipsAndTricks: [
        'Place a bare `*` in `def send(to, *, urgent=False):` to force callers to pass `urgent` by keyword.',
      ],
      warningsAndLimitations: [
        'A parameter order like `def f(**kwargs, *args):` is invalid—`**kwargs` MUST always come last.',
      ],
      exercises: [
        {
          type: 'Predict Output',
          difficulty: 'Easy',
          question: 'What does `def f(a, *b): return a, b; print(f(10))` print?',
          hint: 'When zero extra positional args are passed, `*b` is still created.',
          solution: `(10, ())`,
          explanation: 'When no extra positional arguments are passed, `*b` is an empty tuple `()`.',
        },
        {
          type: 'MCQ',
          difficulty: 'Medium',
          question: 'Which signature enforces the legal Python parameter order?',
          options: ['def f(**kw, *args)', 'def f(a, *args, b=1, **kw)', 'def f(*args, a, b=1, **kw, c)', 'def f(a=1, b)'],
          correctOptionIndex: 1,
          hint: 'Order: positional -> `*args` -> keyword-only -> `**kwargs`.',
          solution: 'def f(a, *args, b=1, **kw)',
          explanation: 'Standard parameters precede `*args`, followed by keyword-only defaults and `**kwargs`.',
        },
      ],
      summary: {
        revisionNotes: [
          '`*args` packs extra positional values into a `tuple`; `**kwargs` packs extra `k=v` args into a `dict`.',
          'Functions are first-class objects: pass them as arguments or return inner closures.',
          'Always place `**kwargs` last in parameter lists.',
        ],
        keySyntax: ['def fn(a, *args, flag=False, **kwargs):', 'fn(*items, **options)'],
      },
    },
    quiz: [
      {
        prompt: 'What data type is `args` inside `def f(*args):`?',
        options: ['list', 'tuple', 'dict', 'set'],
        correctOptionIndex: 1,
        explanation: '*args packs extra positional arguments into a tuple.',
      },
      {
        prompt: 'What happens if you unpack `{"x": 2, "y": 5}` into `add(x, y)` using `add(**d)`?',
        options: ['Passes dictionary as x', 'Unpacks into keyword arguments x=2, y=5', 'Raises SyntaxError', 'Creates a set'],
        correctOptionIndex: 1,
        explanation: '`**` unpacks key-value pairs into matching keyword arguments.',
      },
    ],
  },
  {
    slug: 'lambda-functions',
    moduleSlug: 'functional-python',
    moduleTitle: 'Functions & Comprehensions',
    title: 'Lambda Functions',
    topicCategory: 'functions',
    orderIndex: 2,
    durationMinutes: 16,
    xpReward: 35,
    explanation:
      'A `lambda` function is a compact, single-expression anonymous function written inline (`lambda params: expression`). It shines when passing quick sorting keys or callbacks to `sorted()`, `min()`, `max()`, `map()`, and `filter()`.',
    realLifeExample:
      'Sorting a leaderboard of `(username, xp)` records by XP descending without cluttering your file with tiny one-line helper functions.',
    codeExample: `players = [("Asha", 450), ("Dev", 920), ("Neha", 650)]\nranked = sorted(players, key=lambda p: p[1], reverse=True)\nprint(ranked)`,
    expectedOutput: `[('Dev', 920), ('Neha', 650), ('Asha', 450)]`,
    stepByStep: [
      '`lambda p: p[1]` extracts each tuple’s XP score for comparison.',
      '`sorted(..., reverse=True)` sorts highest XP first.',
    ],
    practicePrompt: 'Use `sorted()` with a `lambda` to sort `words = ["python", "ai", "codebloom"]` by word length.',
    practiceStarterCode: `words = ["python", "ai", "codebloom"]\n`,
    practiceSolution: `words = ["python", "ai", "codebloom"]\nprint(sorted(words, key=lambda w: len(w)))`,
    richContent: {
      learningObjectives: [
        'Write concise inline single-expression `lambda` functions.',
        'Pass `lambda` sorting keys to `sorted()`, `min()`, and `max()` cleanly.',
        'Recognize when a named `def` function is clearer than a `lambda`.',
      ],
      whyImportant:
        'Inline `lambda` keys make multi-field sorting and custom comparisons effortless without cluttering files with tiny wrapper functions.',
      detailedOverview: [
        'What is a `lambda` function? A `lambda` is an anonymous (unnamed), single-expression function created inline right where you need it. Unlike `def`, it has no `return` keyword—the single expression’s result is returned automatically.',
        'Why do we need `lambda`? Functions like `sorted()`, `min()`, `max()`, `map()`, and `filter()` expect another function as a `key=` or transform argument. Writing a full `def get_score(item): return item["score"]` for one throwaway sort adds clutter; `key=lambda item: item["score"]` keeps the sort rule right beside the sort call.',
        'What are the limitations and rules? A `lambda` can contain ONLY ONE expression—no `for` loops, no multi-line `if/else` blocks (though inline `a if cond else b` works), and no assignments. Also, PEP 8 advises against assigning a lambda to a variable (`f = lambda x: x + 1`); use `def f(x):` if the function deserves a name.',
      ],
      syntaxGuide: {
        syntax: `lambda param1, param2: expression\nsorted(items, key=lambda item: item["score"])`,
        structureNotes:
          'Everything before `:` lists parameters; the single expression after `:` is evaluated and returned.',
        breakdown: [
          { token: 'lambda', meaning: 'Keyword creating an inline anonymous function.' },
          { token: 'key=lambda ...', meaning: 'Extracts a comparison key for `sorted()`, `min()`, or `max()`.' },
        ],
        variations: [
          'Multi-key sort using tuple: `key=lambda s: (-s["xp"], s["name"])`.',
          'Conditional expression inside lambda: `lambda x: "even" if x % 2 == 0 else "odd"`.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Sorting Dictionaries by Nested Field',
          levelLabel: 'Basic Understanding',
          code: `courses = [{"name": "Basics", "hrs": 14}, {"name": "AI", "hrs": 8}, {"name": "OOP", "hrs": 18}]\nby_hours = sorted(courses, key=lambda c: c["hrs"])\nprint([c["name"] for c in by_hours])`,
          expectedOutput: `['AI', 'Basics', 'OOP']`,
          lineByLine: [
            '`key=lambda c: c["hrs"]` tells `sorted()` to compare courses by `"hrs"`.',
            'List comprehension prints just the ordered course names.',
          ],
        },
        {
          title: 'Example 2: Filtering and Transforming with filter() & map()',
          levelLabel: 'Practical Application',
          code: `nums = [1, 2, 3, 4, 5, 6]\nevens = list(filter(lambda n: n % 2 == 0, nums))\ndoubled = list(map(lambda n: n * 2, evens))\nprint("Evens:", evens, "| Doubled:", doubled)`,
          expectedOutput: `Evens: [2, 4, 6] | Doubled: [4, 8, 12]`,
          lineByLine: [
            '`filter()` keeps items where the lambda returns `True`.',
            '`map()` applies the transform lambda to each element.',
          ],
        },
        {
          title: 'Example 3: Multi-Criteria Leaderboard Tie-Breaker',
          levelLabel: 'Real-World Scenario',
          code: `students = [("Riya", 500), ("Aarav", 750), ("Dev", 500)]\nranked = sorted(students, key=lambda s: (-s[1], s[0]))\nprint(ranked)`,
          expectedOutput: `[('Aarav', 750), ('Dev', 500), ('Riya', 500)]`,
          lineByLine: [
            '`-s[1]` sorts XP descending, while `s[0]` breaks ties alphabetically (`"Dev"` before `"Riya"`).',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Custom Table Sorting', description: 'Sorting products by `(in_stock, -rating, price)`.' },
        { title: 'Event Callbacks & DataFrames', description: 'Pandas `df["col"].apply(lambda x: ...)` transforms.' },
      ],
      commonMistakes: [
        {
          title: 'Writing a return Keyword Inside lambda',
          errorType: 'SyntaxError',
          incorrectCode: `f = lambda x: return x * 2`,
          whyIncorrect: '`lambda` returns its expression automatically; `return` is illegal inside `lambda`.',
          correctedCode: `def double(x):\n    return x * 2\nprint(double(5))`,
          explanation: 'Omit `return`, or use `def` for named functions.',
        },
      ],
      bestPractices: [
        'Use `def` whenever a function needs a name, docstring, or more than one simple expression.',
        'Prefer list comprehensions over `map()`/`filter()` with `lambda` when equally clear.',
      ],
      tipsAndTricks: [
        'Sort by descending score then alphabetical name using tuple keys: `key=lambda s: (-s["xp"], s["name"])`.',
      ],
      warningsAndLimitations: [
        'Statements like `x = 1`, `return`, or multi-line blocks are forbidden inside `lambda`.',
      ],
      exercises: [
        {
          type: 'Predict Output',
          difficulty: 'Easy',
          question: 'What does `print(max(["cat", "elephant", "dog"], key=lambda w: len(w)))` print?',
          hint: 'Compare string lengths (`3, 8, 3`).',
          solution: `elephant`,
          explanation: '`max()` compares word lengths (`3, 8, 3`) and returns `"elephant"`.',
        },
        {
          type: 'Fill in the Blank',
          difficulty: 'Medium',
          question: 'Sort `(name, score)` tuples from highest score to lowest.',
          codeTemplate: `sorted(players, key=lambda p: ____, reverse=True)`,
          hint: 'Score is at index `1` of tuple `p`.',
          solution: 'p[1]',
          explanation: '`p[1]` extracts the score field for sorting.',
        },
      ],
      summary: {
        revisionNotes: [
          '`lambda args: expression` returns one evaluated expression inline without `return`.',
          'Best used for `key=` in `sorted()`, `min()`, and `max()`.',
          'If a function needs a name, docstring, or multiple steps, use `def` instead.',
        ],
        keySyntax: ['lambda x: x * 2', 'sorted(users, key=lambda u: (-u["xp"], u["name"]))'],
      },
    },
    quiz: [
      {
        prompt: 'What limitation applies to Python `lambda` functions?',
        options: [
          'They cannot take parameters',
          'They can only contain a single expression',
          'They cannot return values',
          'They only work with integers',
        ],
        correctOptionIndex: 1,
        explanation: 'A lambda body is restricted to a single expression whose value is implicitly returned.',
      },
      {
        prompt: 'According to PEP 8, when should you replace `f = lambda x: ...` with `def f(x):`?',
        options: ['Never', 'Always, when giving a function a permanent variable name', 'Only for recursion', 'Only on Windows'],
        correctOptionIndex: 1,
        explanation: 'PEP 8 recommends `def` instead of binding a `lambda` to a variable so tracebacks show clear names.',
      },
    ],
  },
  {
    slug: 'comprehensions',
    moduleSlug: 'functional-python',
    moduleTitle: 'Functions & Comprehensions',
    title: 'List, Dictionary and Set Comprehensions',
    topicCategory: 'data_structures',
    orderIndex: 3,
    durationMinutes: 18,
    xpReward: 35,
    explanation:
      'Comprehensions let you transform and filter iterables into new lists, sets, or dictionaries in a single expressive line—cleaner and faster than manually initializing an empty container and calling `.append()` inside a `for` loop.',
    realLifeExample:
      'Extracting all passing student names in uppercase from a grade list or building a quick `{student_id: name}` lookup dictionary.',
    codeExample: `nums = [1, 2, 3, 4, 5, 6]\neven_squares = [n * n for n in nums if n % 2 == 0]\nsquare_map = {n: n * n for n in range(1, 5)}\nunique_mods = {n % 3 for n in nums}\nprint(even_squares)\nprint(square_map)\nprint(sorted(unique_mods))`,
    expectedOutput: `[4, 16, 36]\n{1: 1, 2: 4, 3: 9, 4: 16}\n[0, 1, 2]`,
    stepByStep: [
      'List comprehension filters even `n` and computes `n * n`.',
      'Dict comprehension maps `n` -> `n * n`.',
      'Set comprehension collects unique remainders.',
    ],
    practicePrompt: 'Create a dict comprehension mapping each word in `["code", "bloom", "py"]` to its length.',
    practiceStarterCode: `words = ["code", "bloom", "py"]\n`,
    practiceSolution: `words = ["code", "bloom", "py"]\nprint({w: len(w) for w in words})`,
    richContent: {
      learningObjectives: [
        'Build transformed or filtered lists concisely with `[expr for x in seq if cond]`.',
        'Construct dictionaries (`{k: v for ...}`) and unique sets (`{expr for ...}`) cleanly.',
        'Distinguish eager `[...]` lists from lazy `(...)` generator expressions.',
      ],
      whyImportant:
        'Comprehensions replace 4-line append loops with idiomatic, readable Python that runs faster in CPython.',
      detailedOverview: [
        'What are comprehensions? Comprehensions are Pythonic one-line expressions for constructing a `list`, `dict`, or `set` by transforming and/or filtering items from any iterable.',
        'Why do we use them? Compare 4 lines (`out = []; for x in seq: if cond: out.append(expr)`) against `[expr for x in seq if cond]`. Comprehensions make the intent ("what collection am I building?") immediately visible and execute slightly faster in CPython because they avoid repeated `.append()` attribute lookups.',
        'How do the three forms differ? Square brackets `[...]` create a `list`; curly braces with a colon `{k: v for ...}` create a `dict`; curly braces without a colon `{expr for ...}` create a `set`. Parentheses `(expr for ...)` create a lazy generator expression!',
        'When should you avoid comprehensions? Never cram 3 nested loops or side effects like `print()` inside a comprehension—if a comprehension exceeds one readable line, switch back to a normal `for` loop.',
      ],
      syntaxGuide: {
        syntax: `[expr for x in iterable if condition]          # list\n{k_expr: v_expr for x in iterable if condition} # dict\n{expr for x in iterable if condition}          # set`,
        structureNotes:
          'When transforming conditionally (`if/else`), place the ternary BEFORE `for`: `[a if cond else b for x in seq]`. When filtering, place `if` AFTER `for`.',
        breakdown: [
          { token: 'expr for x in seq', meaning: 'Evaluates `expr` for every item `x` in `seq`.' },
          { token: 'if condition (at end)', meaning: 'Includes item only when `condition` is true (filter).' },
          { token: 'a if c else b (at start)', meaning: 'Maps every item to either `a` or `b`.' },
        ],
        variations: [
          'Flattening a 2D matrix: `[val for row in matrix for val in row]`.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Filtering vs Conditional Mapping',
          levelLabel: 'Basic Understanding',
          code: `scores = [35, 78, 92, 48]\npassing = [s for s in scores if s >= 50]\nlabels = ["Pass" if s >= 50 else "Fail" for s in scores]\nprint("Passing:", passing)\nprint("Labels:", labels)`,
          expectedOutput: `Passing: [78, 92]\nLabels: ['Fail', 'Pass', 'Pass', 'Fail']`,
          lineByLine: [
            'Line 2 keeps only scores `>= 50` (2 items).',
            'Line 3 maps all 4 scores to `"Pass"` or `"Fail"`.',
          ],
        },
        {
          title: 'Example 2: Dictionary Comprehension for Inverting / Normalizing',
          levelLabel: 'Practical Application',
          code: `prices = {"apple": 30, "banana": 10, "mango": 50}\ndiscounted = {item: round(cost * 0.9, 2) for item, cost in prices.items() if cost >= 20}\nprint(discounted)`,
          expectedOutput: `{'apple': 27.0, 'mango': 45.0}`,
          lineByLine: [
            'Iterates `(item, cost)` pairs, keeps items costing `>= 20`, and applies 10% off.',
          ],
        },
        {
          title: 'Example 3: Flattening Nested Course Tags into a Unique Set',
          levelLabel: 'Real-World Scenario',
          code: `lesson_tags = [["python", "loops"], ["loops", "lists"], ["functions", "python"]]\nunique_tags = sorted({tag for group in lesson_tags for tag in group})\nprint(unique_tags)`,
          expectedOutput: `['functions', 'lists', 'loops', 'python']`,
          lineByLine: [
            'Outer `for group in lesson_tags` then inner `for tag in group` flattens the 2D list.',
            'Curly braces `{...}` deduplicate tags automatically before `sorted()` orders them.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'API Response Shaping', description: 'Extracting `[u["email"] for u in users if u["active"]]`.' },
        { title: 'Lookup Indexing', description: 'Building `{u["id"]: u for u in users}` for O(1) lookup.' },
      ],
      commonMistakes: [
        {
          title: 'Putting if/else at the End Instead of Before for',
          errorType: 'SyntaxError',
          incorrectCode: `res = [x for x in [1, 2, 3] if x > 1 else 0]`,
          whyIncorrect: 'An `if/else` ternary expression belongs BEFORE `for`, not at the trailing filter position.',
          correctedCode: `res = [x if x > 1 else 0 for x in [1, 2, 3]]\nprint(res)`,
          explanation: 'Filter `if` goes at the end; value `if/else` goes at the front.',
        },
      ],
      bestPractices: [
        'Use comprehensions to build new collections—never just to call `print()` for side effects.',
        'Break nested 2+ loop comprehensions into regular `for` loops if readability suffers.',
      ],
      tipsAndTricks: [
        'Pass a generator expression directly to `sum(x * x for x in nums)` without square brackets to save memory.',
      ],
      warningsAndLimitations: [
        'Putting an `else` at the END (`[x for x in seq if x > 0 else 0]`) raises `SyntaxError`; value-transform `if/else` goes BEFORE `for`.',
      ],
      comparisonTable: {
        title: 'Python Comprehension Forms Compared',
        headers: ['Syntax', 'Result Type', 'Evaluation', 'Best Use Case'],
        rows: [
          ['[expr for x in seq]', 'list', 'Eager (builds full list)', 'Ordered sequence transforms'],
          ['{expr for x in seq}', 'set', 'Eager (deduplicated)', 'Unique filtered tags or values'],
          ['{k: v for x in seq}', 'dict', 'Eager (key-value map)', 'Fast lookup tables & indexes'],
          ['(expr for x in seq)', 'generator', 'Lazy (on demand)', 'Streaming large data into sum/any/all'],
        ],
      },
      exercises: [
        {
          type: 'Predict Output',
          difficulty: 'Easy',
          question: 'What does `print({x: x**2 for x in [1, 2, 3] if x != 2})` output?',
          hint: '`x == 2` is filtered out.',
          solution: `{1: 1, 3: 9}`,
          explanation: 'Skips `2` and maps `1->1`, `3->9`.',
        },
        {
          type: 'MCQ',
          difficulty: 'Medium',
          question: 'Which syntax correctly builds a list replacing negative numbers with `0`?',
          options: ['[x for x in nums if x >= 0 else 0]', '[x if x >= 0 else 0 for x in nums]', '{x if x >= 0 else 0 for x in nums}', '(x for x in nums if x >= 0 else 0)'],
          correctOptionIndex: 1,
          hint: 'Mapping `if/else` sits before `for`.',
          solution: '[x if x >= 0 else 0 for x in nums]',
          explanation: 'Conditional expressions sit before `for`, while filter `if` sits after `for`.',
        },
      ],
      summary: {
        revisionNotes: [
          'Comprehensions create `list`, `set`, or `dict` objects in one readable expression.',
          'Filter `if` goes AFTER `for`; conditional mapping `a if c else b` goes BEFORE `for`.',
          'Use `(expr for x in seq)` for lazy memory-efficient iteration.',
        ],
        keySyntax: ['[x*2 for x in nums if x > 0]', '{w: len(w) for w in words}'],
      },
    },
    quiz: [
      {
        prompt: 'What does `{x * 2 for x in [1, 2, 2, 3]}` produce?',
        options: ['A list [2, 4, 4, 6]', 'A set {2, 4, 6}', 'A dict {1:2, 2:4, 3:6}', 'A tuple (2, 4, 6)'],
        correctOptionIndex: 1,
        explanation: 'Curly braces without key:value colons create a set comprehension.',
      },
      {
        prompt: 'What does `(x * 2 for x in range(1000))` create?',
        options: ['A tuple', 'A generator object', 'A set', 'A dictionary'],
        correctOptionIndex: 1,
        explanation: 'Parentheses with `for` produce a lazy generator, NOT a tuple.',
      },
    ],
  },
  {
    slug: 'modules-and-packages',
    moduleSlug: 'functional-python',
    moduleTitle: 'Functions & Comprehensions',
    title: 'Modules and Packages',
    topicCategory: 'modules',
    orderIndex: 4,
    durationMinutes: 16,
    xpReward: 30,
    explanation:
      'A module is any `.py` file containing Python definitions, while a package is a folder grouping related modules together. Using `import` lets you organize large projects into clean files and reuse Python’s huge Standard Library.',
    realLifeExample:
      'Splitting an app into `auth.py`, `billing.py`, and `analytics.py` instead of cramming 5,000 lines into one chaotic file.',
    codeExample: `import math\nfrom collections import Counter\n\nprint("sqrt(144):", math.sqrt(144))\ncounts = Counter("codebloom")\nprint("Top letters:", counts.most_common(2))`,
    expectedOutput: `sqrt(144): 12.0\nTop letters: [('o', 3), ('c', 1)]`,
    stepByStep: [
      '`import math` accesses items via `math.sqrt`.',
      '`from collections import Counter` imports `Counter` directly.',
    ],
    practicePrompt: 'Import `statistics` and print the mean of `[10, 20, 30, 40]`.',
    practiceStarterCode: `import statistics\n`,
    practiceSolution: `import statistics\nprint(statistics.mean([10, 20, 30, 40]))`,
    richContent: {
      learningObjectives: [
        'Import standard and custom modules cleanly using `import`, `from ... import`, and aliases.',
        'Understand how `sys.path` and `sys.modules` cache imports.',
        'Guard executable test/CLI code using `if __name__ == "__main__":`.',
      ],
      whyImportant:
        'Splitting growing applications across modules and packages prevents monolithic spaghetti files and enables clean team collaboration.',
      detailedOverview: [
        'What are modules and packages? Every `.py` file is a Python module, and a directory containing multiple modules (optionally with an `__init__.py` file) is a package.',
        'Why do we need them? Separating authentication, database access, and math utilities into distinct modules keeps code maintainable, avoids naming collisions, and lets multiple scripts share the same tested helpers.',
        'How does `import` work internally? When you run `import math`, Python searches `sys.path` (current directory, standard library, installed `site-packages`), executes the module once, caches it in `sys.modules`, and binds the module name in your scope. Subsequent imports reuse the cached module.',
        'Why does `if __name__ == "__main__":` exist? When Python runs a file directly (`python app.py`), its special variable `__name__` equals `"__main__"`. When another file imports it (`import app`), `__name__` equals `"app"`. Guarding test or CLI code inside `if __name__ == "__main__":` prevents side effects during imports.',
      ],
      syntaxGuide: {
        syntax: `import module_name\nimport module_name as alias\nfrom package.module import func_name\n\nif __name__ == "__main__":\n    main()`,
        structureNotes:
          'Avoid `from module import *` because it pollutes your namespace and hides where names came from.',
        breakdown: [
          { token: 'import mod', meaning: 'Imports module object; access via `mod.item`.' },
          { token: 'from mod import x', meaning: 'Imports specific symbol `x` directly.' },
          { token: 'as alias', meaning: 'Gives a short alias (e.g., `import datetime as dt`).' },
          { token: '__name__ == "__main__"', meaning: 'True only when executed directly as main script.' },
        ],
        variations: [
          'Relative imports inside a package: `from .helpers import clean_text`.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Standard Library Imports & Aliases',
          levelLabel: 'Basic Understanding',
          code: `import datetime as dt\nfrom math import ceil, floor\n\nprint("Date:", dt.date(2026, 12, 4))\nprint("Ceil/Floor:", ceil(4.2), floor(4.8))`,
          expectedOutput: `Date: 2026-12-04\nCeil/Floor: 5 4`,
          lineByLine: [
            '`import datetime as dt` creates a concise alias `dt`.',
            '`from math import ceil, floor` imports two specific math functions.',
          ],
        },
        {
          title: 'Example 2: Using collections.Counter and random',
          levelLabel: 'Practical Application',
          code: `from collections import Counter\n\nresponses = ["A", "B", "A", "C", "A", "B"]\ntally = Counter(responses)\nprint("Votes:", dict(tally))\nprint("Winner:", tally.most_common(1)[0])`,
          expectedOutput: `Votes: {'A': 3, 'B': 2, 'C': 1}\nWinner: ('A', 3)`,
          lineByLine: [
            '`Counter` counts frequencies automatically without writing a manual loop.',
            '`.most_common(1)` returns the top `(item, count)` tuple.',
          ],
        },
        {
          title: 'Example 3: Clean Reusable Module Guard Pattern',
          levelLabel: 'Real-World Scenario',
          code: `def format_xp(xp):\n    return f"{xp:,} XP"\n\nif __name__ == "__main__":\n    # Runs only when executed directly, safe to import elsewhere\n    print(format_xp(12500))`,
          expectedOutput: `12,500 XP`,
          lineByLine: [
            '`format_xp()` can be imported cleanly by other files without running the `print()` below.',
            '`{xp:,}` formats numbers with thousands separators.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Modular Web Backends', description: 'Separating `routes/`, `services/`, and `models/` into packages.' },
        { title: 'Standard Library Productivity', description: 'Using `pathlib`, `collections`, `itertools`, `datetime`, and `json` instead of reinventing tools.' },
      ],
      commonMistakes: [
        {
          title: 'Naming Your Own Script After a Standard Module',
          errorType: 'AttributeError',
          incorrectCode: `# Saving your file as random.py and writing:\nimport random\nprint(random.randint(1, 10))`,
          whyIncorrect: 'Python imports YOUR `random.py` file from the current folder instead of the built-in `random` module!',
          correctedCode: `# Rename your file to dice_game.py, then:\nimport random\nprint(random.randint(1, 10))`,
          explanation: 'Never name your `.py` files `random.py`, `math.py`, `json.py`, or `email.py`.',
        },
      ],
      bestPractices: [
        'Group imports at top: 1) standard library, 2) third-party packages, 3) local app modules.',
        'Never use wildcard `from x import *`.',
      ],
      tipsAndTricks: [
        'Inspect loaded module paths anytime via `print(module.__file__)`.',
      ],
      warningsAndLimitations: [
        'Circular imports (`a.py` imports `b.py` which imports `a.py` at top level) raise `ImportError`—extract shared types into a third module.',
      ],
      exercises: [
        {
          type: 'Understanding',
          difficulty: 'Easy',
          question: 'Why is `from math import *` discouraged in production Python?',
          hint: 'Think about namespace clarity and name collisions.',
          solution: 'It imports dozens of names blindly into your namespace, risking silent name collisions and making it unclear where symbols come from.',
          explanation: 'Explicit imports (`import math` or `from math import sqrt`) keep code readable.',
        },
        {
          type: 'Fill in the Blank',
          difficulty: 'Easy',
          question: 'Complete the entry-point guard so code runs only when executed directly.',
          codeTemplate: `if ____ == "__main__":\n    main()`,
          hint: 'Built-in dunder variable holding the module name.',
          solution: '__name__',
          explanation: '`__name__` equals `"__main__"` only when Python runs that file directly.',
        },
      ],
      summary: {
        revisionNotes: [
          'Any `.py` file is a module; a folder of modules is a package.',
          'Prefer explicit imports (`import math` or `from math import sqrt`) over `*`.',
          'Wrap direct-execution logic inside `if __name__ == "__main__":`.',
        ],
        keySyntax: ['import math', 'from collections import Counter', 'if __name__ == "__main__":'],
      },
    },
    quiz: [
      {
        prompt: 'What is `if __name__ == "__main__":` used for in a Python module?',
        options: [
          'Running code only when the file is executed directly, not when imported',
          'Making variables private',
          'Installing external packages',
          'Speeding up loops',
        ],
        correctOptionIndex: 0,
        explanation: '__name__ equals "__main__" only when the module is run as the entry script.',
      },
      {
        prompt: 'Where does Python cache modules after their first import in a process?',
        options: ['sys.cache', 'sys.modules', 'os.environ', '__init__'],
        correctOptionIndex: 1,
        explanation: 'Loaded module objects are cached in `sys.modules` so repeated imports do not re-run top-level code.',
      },
    ],
  },
  {
    slug: 'file-handling',
    moduleSlug: 'files-and-errors',
    moduleTitle: 'Files, Exceptions & Regex',
    title: 'File Handling',
    topicCategory: 'files',
    orderIndex: 5,
    durationMinutes: 18,
    xpReward: 35,
    explanation:
      'File handling lets programs save data persistently to disk and read it back later using `open(path, mode, encoding="utf-8")`. Always wrap file operations in a `with` context manager so files close safely even if an error happens.',
    realLifeExample:
      'Saving daily expense logs or exporting student report cards into `.txt` or `.csv` files that survive after the program exits.',
    codeExample: `import io\n\nbuf = io.StringIO()\nbuf.write("Line 1: Python\\nLine 2: Files\\n")\nbuf.seek(0)\nfor line in buf:\n    print(line.strip())`,
    expectedOutput: `Line 1: Python\nLine 2: Files`,
    stepByStep: [
      '`io.StringIO()` behaves just like an opened text file in memory.',
      '`seek(0)` rewinds to the start before iterating lines.',
    ],
    practicePrompt: 'Write code using `io.StringIO` that writes `"Hello File"` and reads it back.',
    practiceStarterCode: `import io\nf = io.StringIO()\n`,
    practiceSolution: `import io\nf = io.StringIO()\nf.write("Hello File")\nf.seek(0)\nprint(f.read())`,
    richContent: {
      learningObjectives: [
        'Choose the right `open()` file mode (`"r"`, `"w"`, `"a"`, `"x"`, `"rb"/"wb"`).',
        'Guarantee automatic file closing and buffer flushing with `with open(...)`.',
        'Stream large files line-by-line instead of loading everything into RAM.',
      ],
      whyImportant:
        'Reading logs, configuration files, CSV exports, and binary assets safely without leaking file handles is foundational to real software.',
      detailedOverview: [
        'What is file handling? Variables live in temporary RAM and vanish the instant your Python program ends. File handling allows Python to read from and write to permanent files (`.txt`, `.csv`, `.json`, logs) on disk.',
        'How does `open()` work? `open(filename, mode, encoding="utf-8")` returns a file object connected to the OS file descriptor. Common modes are `"r"` (read, fails if missing), `"w"` (write—creates or OVERWRITES existing content!), `"a"` (append to end), and `"x"` (create new only).',
        'Why is the `with` statement mandatory best practice? Forgetting `f.close()`—or crashing before reaching `f.close()`—leaks OS file handles and can leave written buffers unsaved on disk. `with open(...) as f:` automatically flushes and closes `f` the instant the block exits.',
        'How should you read large files? Instead of `f.read()` (which loads an entire 2GB file into RAM at once), iterate line-by-line with `for line in f:` to process huge files using tiny constant memory.',
      ],
      syntaxGuide: {
        syntax: `with open("notes.txt", "w", encoding="utf-8") as f:\n    f.write("Hello\\n")\n\nwith open("notes.txt", "r", encoding="utf-8") as f:\n    for line in f:\n        print(line.strip())`,
        structureNotes:
          'Always specify `encoding="utf-8"` so international characters and symbols work reliably across Windows, macOS, and Linux.',
        breakdown: [
          { token: '"r" / "w" / "a"', meaning: 'Read / Overwrite-Write / Append text modes.' },
          { token: 'with open(...) as f:', meaning: 'Context manager ensuring automatic file close.' },
          { token: '.read() / .readlines()', meaning: 'Reads full content as one string / list of lines.' },
          { token: 'pathlib.Path', meaning: 'Modern cross-platform object-oriented path helper.' },
        ],
        variations: [
          'Binary mode (`"rb"`, `"wb"`) for images, PDFs, or audio.',
          '`Path("data.txt").read_text(encoding="utf-8")` concise one-liner.',
        ],
      },
      examples: [
        {
          title: 'Example 1: In-Memory Text File Simulation with StringIO',
          levelLabel: 'Basic Understanding',
          code: `import io\n\nwith io.StringIO() as f:\n    f.write("Asha,95\\n")\n    f.write("Dev,88\\n")\n    f.seek(0)\n    print(f.read().strip())`,
          expectedOutput: `Asha,95\nDev,88`,
          lineByLine: [
            '`with io.StringIO() as f:` opens an in-memory text stream using the exact `with` pattern.',
            '`f.seek(0)` resets the read cursor to byte 0 after writing.',
          ],
        },
        {
          title: 'Example 2: Line-by-Line CSV Processing',
          levelLabel: 'Practical Application',
          code: `import csv, io\n\nraw = "name,score\\nAsha,92\\nDev,84\\nMaya,96"\nreader = csv.DictReader(io.StringIO(raw))\nfor row in reader:\n    print(row["name"], "->", int(row["score"]) + 2)`,
          expectedOutput: `Asha -> 94\nDev -> 86\nMaya -> 98`,
          lineByLine: [
            '`csv.DictReader` parses header columns automatically into dictionaries.',
            'Each row accesses `"name"` and converts `"score"` from string to integer.',
          ],
        },
        {
          title: 'Example 3: Cross-Platform File Paths with pathlib',
          levelLabel: 'Real-World Scenario',
          code: `from pathlib import Path\n\nbase = Path("projects") / "python_app"\nfile_path = base / "report.csv"\nprint("Path:", file_path.as_posix())\nprint("Extension:", file_path.suffix, "| Stem:", file_path.stem)`,
          expectedOutput: `Path: projects/python_app/report.csv\nExtension: .csv | Stem: report`,
          lineByLine: [
            '`Path(...) / "sub"` joins folders cleanly on both Windows and Linux.',
            '`.suffix` and `.stem` inspect file extension and filename without brittle string splitting.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Data Export & Reporting', description: 'Writing processed CSV/JSON reports cleanly with `csv` and `with open()`.' },
        { title: 'Application Logging', description: 'Appending timestamped diagnostics with `"a"` mode.' },
      ],
      commonMistakes: [
        {
          title: 'Opening an Existing File in "w" Mode Accidentally',
          errorType: 'Data Loss',
          incorrectCode: `with open("log.txt", "w") as f:\n    f.write("New entry")  # wipes old log!`,
          whyIncorrect: 'Mode `"w"` truncates the entire file to zero bytes before writing.',
          correctedCode: `# Use "a" (append) to keep existing lines:\n# with open("log.txt", "a", encoding="utf-8") as f:\n#     f.write("New entry\\n")\nprint("Use 'a' mode for appending!")`,
          explanation: 'Use `"a"` whenever you want to add lines without erasing prior data.',
        },
      ],
      bestPractices: [
        'Always use `with open(...)` and pass `encoding="utf-8"`.',
        'Use `pathlib.Path` instead of string concatenation (`dir + "/" + file`).',
      ],
      tipsAndTricks: [
        'For small config/text files, `Path("notes.txt").read_text(encoding="utf-8")` opens, reads, and closes in one call.',
      ],
      warningsAndLimitations: [
        'Opening an existing file with mode `"w"` immediately erases its previous contents—use `"a"` to append!',
      ],
      comparisonTable: {
        title: 'Python open() File Modes',
        headers: ['Mode', 'Action', 'If File Exists', 'If Missing'],
        rows: [
          ['"r"', 'Read text', 'Reads from start', 'Raises FileNotFoundError'],
          ['"w"', 'Write text', 'Truncates (erases) content', 'Creates new file'],
          ['"a"', 'Append text', 'Writes at end', 'Creates new file'],
          ['"x"', 'Exclusive create', 'Raises FileExistsError', 'Creates new file'],
          ['"rb" / "wb"', 'Binary I/O', 'Reads/Writes raw bytes', 'Read error / Create new'],
        ],
      },
      exercises: [
        {
          type: 'Understanding',
          difficulty: 'Easy',
          question: 'What is the difference between file mode `"w"` and mode `"a"`?',
          hint: 'Think of Overwrite vs Append.',
          solution: '`"w"` overwrites an existing file from scratch; `"a"` appends new writes to the end of the file.',
          explanation: 'Choosing the wrong mode is a common cause of accidental data loss.',
        },
        {
          type: 'MCQ',
          difficulty: 'Medium',
          question: 'Which approach processes a 5 GB log file without running out of RAM?',
          options: ['f.read()', 'f.readlines()', 'for line in f:', 'json.load(f)'],
          correctOptionIndex: 2,
          hint: 'Iterate line-by-line lazily.',
          solution: 'for line in f:',
          explanation: 'Iterating directly over the file object streams one line at a time in constant memory.',
        },
      ],
      summary: {
        revisionNotes: [
          'Always open files using `with open(path, mode, encoding="utf-8") as f:`.',
          '`"w"` overwrites; `"a"` appends; `"r"` reads.',
          'Iterate `for line in f:` for large files instead of calling `.read()`.',
        ],
        keySyntax: ['with open("log.txt", "a", encoding="utf-8") as f:', 'f.write("event\\n")'],
      },
    },
    quiz: [
      {
        prompt: 'Why is `with open(...) as f:` preferred over `f = open(...)`?',
        options: [
          'It automatically closes the file when leaving the block',
          'It encrypts the file',
          'It converts text to JSON',
          'It runs in parallel',
        ],
        correctOptionIndex: 0,
        explanation: 'The context manager ensures f.close() runs even if an exception occurs.',
      },
      {
        prompt: 'Which mode creates a new file ONLY if it does not already exist (failing with `FileExistsError` otherwise)?',
        options: ['"w"', '"r+"', '"x"', '"a"'],
        correctOptionIndex: 2,
        explanation: 'Exclusive creation mode `"x"` prevents overwriting an existing file.',
      },
    ],
  },
  {
    slug: 'exception-handling',
    moduleSlug: 'files-and-errors',
    moduleTitle: 'Files, Exceptions & Regex',
    title: 'Exception Handling',
    topicCategory: 'exceptions',
    orderIndex: 6,
    durationMinutes: 18,
    xpReward: 35,
    explanation:
      'Exceptions handle runtime errors gracefully so your program recovers with helpful feedback instead of crashing. Use `try` for risky code, `except SpecificError` to handle known failures, `else` for success-only steps, and `finally` for guaranteed cleanup.',
    realLifeExample:
      'If a student types `"abc"` into an age box, catching `ValueError` lets your app show `"Please enter digits"` instead of crashing the whole session.',
    codeExample: `def safe_divide(a, b):\n    try:\n        result = a / b\n    except ZeroDivisionError:\n        return "Cannot divide by zero"\n    except TypeError:\n        return "Inputs must be numbers"\n    else:\n        return result\n\nprint(safe_divide(10, 2))\nprint(safe_divide(10, 0))`,
    expectedOutput: `5.0\nCannot divide by zero`,
    stepByStep: [
      '`try:` executes `a / b`.',
      '`except ZeroDivisionError:` catches division by zero cleanly.',
      '`else:` runs ONLY when no exception occurred.',
    ],
    practicePrompt: 'Write `parse_int(s)` that returns `int(s)` or `None` if `ValueError` occurs.',
    practiceStarterCode: `def parse_int(s):\n    pass\n\nprint(parse_int("42"), parse_int("oops"))`,
    practiceSolution: `def parse_int(s):\n    try:\n        return int(s)\n    except ValueError:\n        return None\n\nprint(parse_int("42"), parse_int("oops"))`,
    richContent: {
      learningObjectives: [
        'Structure `try / except / else / finally` blocks cleanly.',
        'Catch specific exception classes and raise informative `ValueError` / `TypeError` errors.',
        'Re-raise unexpected errors or inspect error objects cleanly via `as err`.',
      ],
      whyImportant:
        'Proper exception boundaries turn fragile scripts into resilient systems with clear diagnostics instead of silent bugs.',
      detailedOverview: [
        'What is exception handling? Even syntactically valid Python code can hit unexpected runtime errors: dividing by zero (`ZeroDivisionError`), opening a missing file (`FileNotFoundError`), parsing bad user text (`ValueError`), or missing a dictionary key (`KeyError`). Exception handling catches those errors cleanly.',
        'Why do we need `try / except`? Without exception handling, one bad user input or brief network blip immediately terminates your program with a raw traceback.',
        'How does `try / except / else / finally` flow? Python runs the `try` block. If an error occurs, Python jumps to the first matching `except` clause. If NO error occurs, Python skips `except` and runs `else`. In ALL cases (error or success, even if a `return` happened), `finally` executes before leaving.',
        'What are the important rules? NEVER write bare `except:` or swallow errors silently (`except Exception: pass`), because that hides genuine bugs like typos (`NameError`) or Ctrl+C interrupts. Always catch the narrowest specific exception class.',
      ],
      syntaxGuide: {
        syntax: `try:\n    risky_operation()\nexcept ValueError as err:\n    handle_bad_value(err)\nelse:\n    run_on_success()\nfinally:\n    always_cleanup()`,
        structureNotes:
          'Put ONLY the minimal line(s) that might fail inside `try:`, and put follow-up success logic inside `else:` so you do not accidentally catch unrelated errors.',
        breakdown: [
          { token: 'try:', meaning: 'Monitors block for runtime exceptions.' },
          { token: 'except Err as e:', meaning: 'Catches specific exception `Err` and binds error details to `e`.' },
          { token: 'else:', meaning: 'Runs only if `try:` raised zero exceptions.' },
          { token: 'finally:', meaning: 'Always executes for cleanup (closing connections, releasing locks).' },
          { token: 'raise ValueError(...)', meaning: 'Intentionally signals an error when invalid arguments are passed.' },
        ],
        variations: [
          'Catching multiple exceptions together: `except (ValueError, TypeError) as e:`.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Validating User Number Parsing',
          levelLabel: 'Basic Understanding',
          code: `for raw in ["25", "hello", "10"]:\n    try:\n        num = int(raw)\n    except ValueError:\n        print(f"Skipping invalid input: {raw!r}")\n    else:\n        print("Parsed:", num * 2)`,
          expectedOutput: `Parsed: 50\nSkipping invalid input: 'hello'\nParsed: 20`,
          lineByLine: [
            '`int("hello")` raises `ValueError`, jumping straight to `except ValueError:`.',
            'Valid entries `"25"` and `"10"` run the `else:` branch cleanly.',
          ],
        },
        {
          title: 'Example 2: Raising Explicit Validation Errors',
          levelLabel: 'Practical Application',
          code: `def withdraw(balance, amount):\n    if amount <= 0:\n        raise ValueError("Withdrawal must be positive")\n    if amount > balance:\n        raise ValueError("Insufficient funds")\n    return balance - amount\n\ntry:\n    print("New balance:", withdraw(500, 700))\nexcept ValueError as err:\n    print("Transaction declined:", err)`,
          expectedOutput: `Transaction declined: Insufficient funds`,
          lineByLine: [
            '`raise ValueError(...)` rejects invalid withdrawals early instead of allowing negative balances.',
            'Caller catches `ValueError` and shows a clean user-friendly message.',
          ],
        },
        {
          title: 'Example 3: Guaranteed Cleanup with finally',
          levelLabel: 'Real-World Scenario',
          code: `def process_job(fail=False):\n    print("Lock acquired")\n    try:\n        if fail:\n            raise RuntimeError("Job crashed")\n        return "OK"\n    except RuntimeError as e:\n        return f"Handled: {e}"\n    finally:\n        print("Lock released")\n\nprint(process_job(fail=True))`,
          expectedOutput: `Lock acquired\nLock released\nHandled: Job crashed`,
          lineByLine: [
            'Even though `except` executes `return`, `finally` STILL runs right before the function returns!',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'API & Form Input Validation', description: 'Converting HTTP 400 validation failures into clean JSON errors.' },
        { title: 'Resilient Network/File Operations', description: 'Catching timeouts or missing files gracefully.' },
      ],
      commonMistakes: [
        {
          title: 'Using Bare except: Which Hides Typos',
          errorType: 'Design Flaw',
          incorrectCode: `try:\n    prnit("Hi")  # typo NameError!\nexcept:\n    print("Something failed")`,
          whyIncorrect: 'Bare `except:` catches `NameError`, `KeyboardInterrupt`, and real coding bugs silently.',
          correctedCode: `try:\n    value = int("42")\nexcept ValueError as err:\n    print("Bad number:", err)`,
          explanation: 'Always name the exact exception type(s) you expect to recover from.',
        },
      ],
      bestPractices: [
        'Keep `try:` blocks as small as possible.',
        'Fail loudly with descriptive `ValueError` / `TypeError` messages inside helper functions.',
      ],
      tipsAndTricks: [
        'Put code that assumes `try:` succeeded inside `else:`, NOT at the bottom of `try:`, so unrelated bugs are not mis-caught.',
      ],
      warningsAndLimitations: [
        'Ordering `except Exception:` BEFORE `except ValueError:` hides the specific handler because subclasses match parent handlers first.',
      ],
      exercises: [
        {
          type: 'Predict Output',
          difficulty: 'Easy',
          question: 'What does this print?',
          codeSnippet: `try:\n    x = 10 / 2\nexcept ZeroDivisionError:\n    print("Zero")\nelse:\n    print("Success")\nfinally:\n    print("Done")`,
          hint: 'Does `10 / 2` raise an exception?',
          solution: `Success\nDone`,
          explanation: 'No error occurred, so `else` prints `Success`, then `finally` prints `Done`.',
        },
        {
          type: 'MCQ',
          difficulty: 'Medium',
          question: 'Where should success-dependent post-processing go so its own errors are NOT caught by the `except` clause above?',
          options: ['At the end of `try:`', 'Inside `else:`', 'Inside `finally:`', 'Outside the function'],
          correctOptionIndex: 1,
          hint: 'Runs only when `try:` raises nothing, outside the `try` scope.',
          solution: 'Inside `else:`',
          explanation: '`else:` runs after `try:` succeeds without being guarded by `except:`.',
        },
      ],
      summary: {
        revisionNotes: [
          'Keep `try:` focused on the exact risky call.',
          'Catch specific exception classes most-specific first; avoid bare `except:`.',
          '`else:` runs on success; `finally:` always runs for cleanup.',
        ],
        keySyntax: ['try:\n    res = risky()\nexcept ValueError as e:\n    ...\nelse:\n    use(res)\nfinally:\n    cleanup()'],
      },
    },
    quiz: [
      {
        prompt: 'When does the `finally` block execute?',
        options: [
          'Only when an exception happens',
          'Only when no exception happens',
          'Always, whether an exception occurred or not',
          'Only on SyntaxError',
        ],
        correctOptionIndex: 2,
        explanation: 'finally always executes, making it ideal for resource cleanup.',
      },
      {
        prompt: 'In multiple `except` blocks, in what order should exception classes appear?',
        options: ['Alphabetical', 'Most specific subclass before broader parent classes', 'Parent Exception first', 'Order does not matter'],
        correctOptionIndex: 1,
        explanation: 'Python picks the first matching `except` clause top-to-bottom, so put specific classes before general ones.',
      },
    ],
  },
  {
    slug: 'oop-overview',
    moduleSlug: 'oop-python',
    moduleTitle: 'Object-Oriented Programming',
    title: 'Object-Oriented Programming',
    topicCategory: 'oop',
    orderIndex: 7,
    durationMinutes: 18,
    xpReward: 35,
    explanation:
      'Object-Oriented Programming (OOP) models real-world entities by bundling data (attributes) and behavior (methods) together inside classes. Its four pillars—Encapsulation, Inheritance, Polymorphism, and Abstraction—keep large codebases modular and extensible.',
    realLifeExample:
      'In CodeBloom, every `Student` object carries its own `name` and `xp` attributes alongside methods like `.add_xp()` and `.level()`.',
    codeExample: `class Student:\n    def __init__(self, name, xp=0):\n        self.name = name\n        self.xp = xp\n\n    def add_xp(self, amount):\n        self.xp += amount\n        return f"{self.name} now has {self.xp} XP"\n\ns = Student("Rohan", 100)\nprint(s.add_xp(50))`,
    expectedOutput: `Rohan now has 150 XP`,
    stepByStep: [
      '`class Student:` defines the blueprint.',
      '`__init__` runs when `Student(...)` creates a new instance.',
      '`self` refers to that specific `Student` object.',
    ],
    practicePrompt: 'Add a `level()` method to `Student` returning `self.xp // 100 + 1`.',
    practiceStarterCode: `class Student:\n    def __init__(self, name, xp=0):\n        self.name = name\n        self.xp = xp\n\ns = Student("Maya", 250)\n`,
    practiceSolution: `class Student:\n    def __init__(self, name, xp=0):\n        self.name = name\n        self.xp = xp\n    def level(self):\n        return self.xp // 100 + 1\n\ns = Student("Maya", 250)\nprint(s.level())`,
    richContent: {
      learningObjectives: [
        'Model real-world entities with classes (blueprints) and independent object instances.',
        'Summarize the four OOP pillars: Encapsulation, Inheritance, Polymorphism, and Abstraction.',
        'Explain how Python binds `self` automatically on instance method calls.',
      ],
      whyImportant:
        'OOP organizes complex applications around clean domain objects instead of scattered global variables and loose dictionaries.',
      detailedOverview: [
        'What is Object-Oriented Programming (OOP)? Procedural programming separates functions from dictionaries/lists—you pass data around manually everywhere. OOP binds the data (attributes) AND the operations on that data (methods) into cohesive objects created from class blueprints.',
        'Why do we need OOP? As applications grow beyond a few hundred lines (games, web apps, GUI frameworks), managing dozens of loose dictionaries becomes error-prone. OOP mirrors the real domain (`User`, `Course`, `Order`, `Payment`) and groups responsibilities cleanly.',
        'What are the four pillars of OOP? 1) Encapsulation: hiding and protecting internal state; 2) Inheritance: reusing and extending parent classes; 3) Polymorphism: treating different types uniformly through shared methods; 4) Abstraction: exposing clean interfaces while hiding internal complexity.',
        'How does `self` work in Python? When you call `s.add_xp(50)`, Python automatically translates it behind the scenes into `Student.add_xp(s, 50)`, passing the object `s` as the first parameter `self`.',
      ],
      syntaxGuide: {
        syntax: `class ClassName:\n    def __init__(self, param):\n        self.attr = param\n\n    def method(self):\n        return self.attr`,
        structureNotes:
          'By PEP 8 convention, class names use `PascalCase` (e.g., `BankAccount`), while methods and attributes use `snake_case`.',
        breakdown: [
          { token: 'class Name:', meaning: 'Declares a class blueprint.' },
          { token: '__init__(self, ...)', meaning: 'Initializer method run automatically on object creation.' },
          { token: 'self', meaning: 'Reference to the current object instance.' },
        ],
        variations: [
          'Multiple independent instances can be created from the same class: `s1 = Student("A"); s2 = Student("B")`.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Multiple Independent Objects',
          levelLabel: 'Basic Understanding',
          code: `class Counter:\n    def __init__(self, start=0):\n        self.value = start\n    def inc(self):\n        self.value += 1\n\nc1 = Counter()\nc2 = Counter(10)\nc1.inc()\nprint("c1:", c1.value, "| c2:", c2.value)`,
          expectedOutput: `c1: 1 | c2: 10`,
          lineByLine: [
            '`c1` and `c2` are separate instances with independent `self.value` attributes.',
            'Calling `c1.inc()` changes only `c1.value`.',
          ],
        },
        {
          title: 'Example 2: Bundling Validation Inside Methods',
          levelLabel: 'Practical Application',
          code: `class Timer:\n    def __init__(self, seconds=0):\n        self.seconds = max(0, seconds)\n    def add_minutes(self, mins):\n        if mins > 0:\n            self.seconds += mins * 60\n    def display(self):\n        return f"{self.seconds // 60}m {self.seconds % 60}s"\n\nt = Timer(90)\nt.add_minutes(2)\nprint(t.display())`,
          expectedOutput: `3m 30s`,
          lineByLine: [
            'Guards ensure `seconds` cannot be initialized negative.',
            'Methods keep time math encapsulated inside `Timer`.',
          ],
        },
        {
          title: 'Example 3: Course Enrollment Tracker',
          levelLabel: 'Real-World Scenario',
          code: `class CourseProgress:\n    def __init__(self, title, total_lessons):\n        self.title = title\n        self.total_lessons = total_lessons\n        self.completed = set()\n    def finish(self, slug):\n        self.completed.add(slug)\n    def percent(self):\n        return round(len(self.completed) / self.total_lessons * 100)\n\ncp = CourseProgress("Python Basics", 4)\ncp.finish("variables")\ncp.finish("loops")\nprint(f"{cp.title}: {cp.percent()}% complete")`,
          expectedOutput: `Python Basics: 50% complete`,
          lineByLine: [
            'Uses a `set` inside `CourseProgress` so completing the same lesson twice is idempotent.',
            '`percent()` computes progress dynamically from `self.completed`.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'ORM Database Models', description: 'Django and SQLAlchemy map Python classes directly to database tables.' },
        { title: 'Game Entities & UI Widgets', description: 'Players, enemies, buttons, and forms are modeled as objects.' },
      ],
      commonMistakes: [
        {
          title: 'Forgetting self as First Method Parameter',
          errorType: 'TypeError',
          incorrectCode: `class Dog:\n    def bark():\n        return "Woof"\nDog().bark()`,
          whyIncorrect: 'Python passes the instance `self` automatically, so `bark()` gets 1 argument when expecting 0.',
          correctedCode: `class Dog:\n    def bark(self):\n        return "Woof"\nprint(Dog().bark())`,
          explanation: 'Always declare `self` as the first parameter of instance methods.',
        },
      ],
      bestPractices: [
        'Use `PascalCase` for class names (`CourseTracker`, `BankAccount`).',
        'Initialize all instance attributes inside `__init__` so objects always start in a consistent state.',
      ],
      tipsAndTricks: [
        'Name classes in `PascalCase` (`StudentProfile`) and instances/methods in `snake_case` (`add_xp`).',
      ],
      warningsAndLimitations: [
        'Forgetting `self` as the first parameter of an instance method causes `TypeError: takes 0 positional arguments but 1 was given`.',
      ],
      comparisonTable: {
        title: 'The Four Pillars of OOP',
        headers: ['Pillar', 'Core Idea', 'Python Example'],
        rows: [
          ['Encapsulation', 'Bundle state + protect invariants', '`@property` validation & `_balance`'],
          ['Inheritance', 'Reuse and extend parent behavior', '`class Mentor(User): super().__init__(...)`'],
          ['Polymorphism', 'Same method across multiple types', '`.pay()` on Card, UPI, Wallet'],
          ['Abstraction', 'Hide internals behind clear contract', '`abc.ABC` with `@abstractmethod`'],
        ],
      },
      exercises: [
        {
          type: 'Understanding',
          difficulty: 'Easy',
          question: 'What is the difference between a class and an object?',
          hint: 'Think blueprint vs house built from that blueprint.',
          solution: 'A class is the blueprint/template; an object (instance) is a concrete item created from that blueprint in memory.',
          explanation: 'You can instantiate many objects (`s1`, `s2`) from one `Student` class.',
        },
        {
          type: 'MCQ',
          difficulty: 'Easy',
          question: 'Why does `def greet():` inside `class User:` crash when called as `u.greet()`?',
          options: ['Missing return', 'Missing `self` first parameter', 'Method name reserved', 'Wrong class capitalization'],
          correctOptionIndex: 1,
          hint: 'Python passes the instance `u` as argument #1.',
          solution: 'Missing `self` first parameter',
          explanation: 'Instance methods receive the instance automatically as their first argument (`self`).',
        },
      ],
      summary: {
        revisionNotes: [
          'A class defines attributes and methods shared as a blueprint; objects hold independent runtime state.',
          'Python binds `self` automatically whenever calling `obj.method()`.',
          'The four OOP pillars are Encapsulation, Inheritance, Polymorphism, and Abstraction.',
        ],
        keySyntax: ['class Student:\n    def __init__(self, name):\n        self.name = name'],
      },
    },
    quiz: [
      {
        prompt: 'What does `self` represent inside a class method?',
        options: ['The module file', 'The current object instance', 'A global variable', 'The parent class'],
        correctOptionIndex: 1,
        explanation: 'self binds the method call to the specific instance on which it was invoked.',
      },
      {
        prompt: 'Which OOP pillar lets `Circle` and `Square` share a `.area()` call without `if/elif` type branching?',
        options: ['Recursion', 'Polymorphism', 'Serialization', 'Global scoping'],
        correctOptionIndex: 1,
        explanation: 'Polymorphism lets callers invoke a common interface regardless of the concrete object type.',
      },
    ],
  },
  {
    slug: 'classes-and-objects',
    moduleSlug: 'oop-python',
    moduleTitle: 'Object-Oriented Programming',
    title: 'Classes and Objects',
    topicCategory: 'oop',
    orderIndex: 8,
    durationMinutes: 18,
    xpReward: 35,
    explanation:
      'Dive deeper into Python classes: distinguish shared class attributes from per-instance attributes, use special "dunder" methods like `__str__` and `__repr__`, and add `@classmethod` / `@staticmethod` helpers.',
    realLifeExample:
      'Every `BankAccount` object shares the bank’s name (`bank_name = "CodeBloom Credit"` class attribute) while keeping its own private `owner` and `balance` (instance attributes).',
    codeExample: `class BankAccount:\n    bank_name = "CodeBloom Credit"\n\n    def __init__(self, owner, balance=0):\n        self.owner = owner\n        self.balance = balance\n\n    def deposit(self, amount):\n        self.balance += amount\n\n    def __str__(self):\n        return f"{self.owner}: \${self.balance} ({self.bank_name})"\n\nacc = BankAccount("Tara", 500)\nacc.deposit(250)\nprint(acc)`,
    expectedOutput: `Tara: $750 (CodeBloom Credit)`,
    stepByStep: [
      '`bank_name` is a class attribute shared by every account.',
      '`__str__` customizes how `print(acc)` displays the object.',
    ],
    practicePrompt: 'Create a `Book(title, author)` class with a `__str__` returning `"Title by Author"`.',
    practiceStarterCode: `class Book:\n    pass\n`,
    practiceSolution: `class Book:\n    def __init__(self, title, author):\n        self.title = title\n        self.author = author\n    def __str__(self):\n        return f"{self.title} by {self.author}"\n\nprint(Book("Clean Python", "A. Dev"))`,
    richContent: {
      learningObjectives: [
        'Distinguish shared class attributes from per-object instance attributes.',
        'Customize user output and debugging with `__str__`, `__repr__`, and `__eq__`.',
        'Use `@classmethod` factory constructors and `@staticmethod` helpers appropriately.',
      ],
      whyImportant:
        'Dunder methods and clean attribute scoping make custom Python classes behave seamlessly with `print()`, equality checks, and containers.',
      detailedOverview: [
        'What are class vs instance attributes? Instance attributes (`self.owner`) are created inside `__init__` and belong to one specific object. Class attributes (`bank_name = ...`) live directly on the class body and are shared across every instance.',
        'Why do we need dunder (magic) methods like `__str__` and `__len__`? By default, `print(my_obj)` prints `<__main__.Book object at 0x...>`. Implementing `__str__` gives friendly user output, `__repr__` gives unambiguous developer debugging strings, and `__eq__` defines how `==` compares two instances.',
        'What are `@classmethod` and `@staticmethod`? A `@classmethod` receives `cls` instead of `self` and is great for alternative constructors (like `User.from_csv("Asha,100")`). A `@staticmethod` receives neither `self` nor `cls` and groups pure utility helpers inside the class.',
      ],
      syntaxGuide: {
        syntax: `class Item:\n    tax_rate = 0.05           # class attribute\n    def __init__(self, name, price):\n        self.name = name      # instance attribute\n        self.price = price\n    def __str__(self):\n        return f"{self.name}: {self.price}"\n    @classmethod\n    def from_string(cls, text): ...`,
        structureNotes:
          'Never store mutable objects (like `tags = []`) as class attributes if instances will mutate them—each instance should get its own `self.tags = []` inside `__init__`.',
        breakdown: [
          { token: '__str__(self)', meaning: 'Called by `str(obj)` and `print(obj)`.' },
          { token: '__repr__(self)', meaning: 'Developer-oriented representation shown in lists and debuggers.' },
          { token: '@classmethod', meaning: 'Receives the class `cls` as first argument; ideal for factory constructors.' },
        ],
        variations: [
          'Defining `__eq__(self, other)` lets `Book("A", "B") == Book("A", "B")` compare values instead of memory addresses.',
        ],
      },
      examples: [
        {
          title: 'Example 1: __str__ vs __repr__',
          levelLabel: 'Basic Understanding',
          code: `class Point:\n    def __init__(self, x, y):\n        self.x, self.y = x, y\n    def __str__(self):\n        return f"({self.x}, {self.y})"\n    def __repr__(self):\n        return f"Point(x={self.x}, y={self.y})"\n\np = Point(3, 4)\nprint("User:", p)\nprint("Debug:", [p])`,
          expectedOutput: `User: (3, 4)\nDebug: [Point(x=3, y=4)]`,
          lineByLine: [
            '`print(p)` invokes `__str__`.',
            'Printing a list `[p]` invokes `__repr__` on each element.',
          ],
        },
        {
          title: 'Example 2: Alternative Constructor with @classmethod',
          levelLabel: 'Practical Application',
          code: `class Student:\n    def __init__(self, name, xp):\n        self.name = name\n        self.xp = xp\n    @classmethod\n    def from_csv(cls, row):\n        name, xp = row.split(",")\n        return cls(name.strip(), int(xp))\n\ns = Student.from_csv("Meera, 450")\nprint(s.name, s.xp)`,
          expectedOutput: `Meera 450`,
          lineByLine: [
            '`cls(...)` constructs a `Student` instance (or subclass instance if inherited!).',
            'Keeps CSV parsing logic cleanly attached to `Student`.',
          ],
        },
        {
          title: 'Example 3: Instance Counter via Class Attribute',
          levelLabel: 'Real-World Scenario',
          code: `class Session:\n    active_count = 0\n    def __init__(self, user):\n        self.user = user\n        Session.active_count += 1\n\ns1 = Session("Aarav")\ns2 = Session("Diya")\nprint("Active sessions:", Session.active_count)`,
          expectedOutput: `Active sessions: 2`,
          lineByLine: [
            'Modifies `Session.active_count` on the class itself so all instances share the single counter.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Alternative Factories', description: '`datetime.date.fromisoformat("2026-12-04")` uses `@classmethod`.' },
        { title: 'Clean Debug Logging', description: '`__repr__` makes stack traces and logs immediately readable.' },
      ],
      commonMistakes: [
        {
          title: 'Mutable Class Attribute Shared Across All Instances',
          errorType: 'Logic Bug',
          incorrectCode: `class Cart:\n    items = []  # BUG: shared list!\n    def add(self, x): self.items.append(x)\nc1, c2 = Cart(), Cart()\nc1.add("Book")\nprint(c2.items)  # prints ['Book']!`,
          whyIncorrect: 'Both `c1` and `c2` mutate the single `Cart.items` list.',
          correctedCode: `class Cart:\n    def __init__(self):\n        self.items = []\n    def add(self, x): self.items.append(x)\nc1, c2 = Cart(), Cart()\nc1.add("Book")\nprint(c1.items, c2.items)`,
          explanation: 'Create per-instance lists inside `__init__`.',
        },
      ],
      bestPractices: [
        'Always implement `__repr__` on custom domain classes.',
        'Put per-object mutable data in `self.*` inside `__init__`.',
      ],
      tipsAndTricks: [
        'Use `@classmethod` with `cls(...)` instead of hardcoding the class name so subclasses inherit factory methods automatically.',
      ],
      warningsAndLimitations: [
        'Putting a mutable list (`tags = []`) directly on a class body causes every instance to share that exact same list!',
      ],
      exercises: [
        {
          type: 'Write Code',
          difficulty: 'Medium',
          question: 'Add `@classmethod def zero(cls):` to `Wallet(owner, balance)` returning `Wallet("Guest", 0)`.',
          codeTemplate: `class Wallet:\n    def __init__(self, owner, balance):\n        self.owner, self.balance = owner, balance\n    @classmethod\n    def zero(cls):\n        return cls("Guest", 0)`,
          hint: 'Return `cls("Guest", 0)`.',
          solution: `class Wallet:\n    def __init__(self, owner, balance):\n        self.owner, self.balance = owner, balance\n    @classmethod\n    def zero(cls):\n        return cls("Guest", 0)\nw = Wallet.zero()\nprint(w.owner, w.balance)`,
          explanation: 'Calls `cls("Guest", 0)` cleanly.',
        },
        {
          type: 'MCQ',
          difficulty: 'Easy',
          question: 'Which dunder method is called automatically inside a list `[obj1, obj2]` when printed?',
          options: ['__str__', '__repr__', '__init__', '__format__'],
          correctOptionIndex: 1,
          hint: 'Containers display the developer representation of their items.',
          solution: '__repr__',
          explanation: 'Lists and debuggers invoke `__repr__` for unambiguous representations of each element.',
        },
      ],
      summary: {
        revisionNotes: [
          'Class attributes belong to the blueprint; `self.*` attributes belong to each instance.',
          '`__str__` formats friendly `print(obj)` output; `__repr__` formats developer/debug output.',
          '`@classmethod` receives `cls`; `@staticmethod` receives neither `cls` nor `self`.',
        ],
        keySyntax: ['def __repr__(self): return f"Point({self.x}, {self.y})"', '@classmethod\ndef from_csv(cls, raw): ...'],
      },
    },
    quiz: [
      {
        prompt: 'Which dunder method runs automatically when you call `Book("X", "Y")`?',
        options: ['__str__', '__init__', '__call__', '__len__'],
        correctOptionIndex: 1,
        explanation: '__init__ initializes newly constructed instances.',
      },
      {
        prompt: 'What first argument does a `@classmethod` receive?',
        options: ['self (instance)', 'cls (class)', 'No automatic argument', 'module'],
        correctOptionIndex: 1,
        explanation: '`@classmethod` receives the class object (`cls`), enabling clean factory constructors.',
      },
    ],
  },
  {
    slug: 'inheritance',
    moduleSlug: 'oop-python',
    moduleTitle: 'Object-Oriented Programming',
    title: 'Inheritance',
    topicCategory: 'oop',
    orderIndex: 9,
    durationMinutes: 18,
    xpReward: 35,
    explanation:
      'Inheritance allows a specialized child class (`class Child(Parent):`) to inherit attributes and methods from a parent class, override behaviors selectively, and delegate back to the parent with `super()`.',
    realLifeExample:
      'In an educational platform, both `Student` and `Admin` share `name` and `email` from a `User` parent class, while `Admin` adds `publish_course()`.',
    codeExample: `class User:\n    def __init__(self, name):\n        self.name = name\n    def greet(self):\n        return f"Welcome, {self.name}"\n\nclass Mentor(User):\n    def __init__(self, name, specialty):\n        super().__init__(name)\n        self.specialty = specialty\n    def greet(self):\n        return f"{super().greet()} (Mentor: {self.specialty})"\n\nm = Mentor("Vikram", "Data Science")\nprint(m.greet())`,
    expectedOutput: `Welcome, Vikram (Mentor: Data Science)`,
    stepByStep: [
      '`Mentor(User)` inherits from `User`.',
      '`super().__init__(name)` sets up parent attributes without duplicating code.',
    ],
    practicePrompt: 'Create `Vehicle(brand)` and subclass `ElectricCar(Vehicle)` adding `battery_kwh`.',
    practiceStarterCode: `class Vehicle:\n    def __init__(self, brand):\n        self.brand = brand\n`,
    practiceSolution: `class Vehicle:\n    def __init__(self, brand):\n        self.brand = brand\n\nclass ElectricCar(Vehicle):\n    def __init__(self, brand, battery_kwh):\n        super().__init__(brand)\n        self.battery_kwh = battery_kwh\n\nc = ElectricCar("Volt", 75)\nprint(c.brand, c.battery_kwh)`,
    richContent: {
      learningObjectives: [
        'Extend parent classes using `class Child(Parent):` and override methods cleanly.',
        'Delegate initialization and parent methods safely via `super()`.',
        'Distinguish true "is-a" inheritance from "has-a" composition.',
      ],
      whyImportant:
        'Inheritance eliminates duplicated shared logic across specialized classes while `super()` preserves parent invariants.',
      detailedOverview: [
        'What is inheritance? Inheritance lets one class (subclass / child) derive attributes and methods from another class (superclass / parent) using an "is-a" relationship (`Mentor` is a `User`).',
        'Why do we use inheritance? Instead of copying `name`, `email`, and `login()` across `Student`, `Instructor`, and `Admin`, you put shared logic once in `User` and specialize only what differs.',
        'How does `super()` work? When a child overrides `__init__` or another method, `super().method(...)` locates the next class in the Method Resolution Order (MRO) and invokes the parent implementation cleanly.',
        'When should you prefer composition over inheritance? Use inheritance only for genuine "is-a" relationships (`ElectricCar` is a `Car`). For "has-a" relationships (`Car` has an `Engine`), store an `Engine` attribute inside `Car` instead.',
      ],
      syntaxGuide: {
        syntax: `class Child(Parent):\n    def __init__(self, a, b):\n        super().__init__(a)\n        self.b = b`,
        structureNotes:
          '`isinstance(obj, Parent)` returns `True` for child instances; `issubclass(Child, Parent)` checks class hierarchy.',
        breakdown: [
          { token: 'class Child(Parent):', meaning: 'Declares `Child` inheriting from `Parent`.' },
          { token: 'super()', meaning: 'Returns proxy to parent class along the MRO.' },
        ],
        variations: [
          'Multiple inheritance / mixins: `class Admin(User, AuditMixin):` (inspect order with `Admin.__mro__`).',
        ],
      },
      examples: [
        {
          title: 'Example 1: Inheriting and Extending Methods',
          levelLabel: 'Basic Understanding',
          code: `class Employee:\n    def __init__(self, name, salary):\n        self.name = name\n        self.salary = salary\n    def annual_pay(self):\n        return self.salary * 12\n\nclass Manager(Employee):\n    def __init__(self, name, salary, bonus):\n        super().__init__(name, salary)\n        self.bonus = bonus\n    def annual_pay(self):\n        return super().annual_pay() + self.bonus\n\nm = Manager("Neha", 5000, 8000)\nprint(m.name, "Annual:", m.annual_pay())`,
          expectedOutput: `Neha Annual: 68000`,
          lineByLine: [
            '`Manager` reuses `Employee.__init__` and `Employee.annual_pay()` via `super()`.',
            'Adds `self.bonus` cleanly on top.',
          ],
        },
        {
          title: 'Example 2: Checking Types with isinstance()',
          levelLabel: 'Practical Application',
          code: `class Shape: pass\nclass Circle(Shape): pass\n\nc = Circle()\nprint("Is Circle?", isinstance(c, Circle))\nprint("Is Shape?", isinstance(c, Shape))\nprint("Subclass?", issubclass(Circle, Shape))`,
          expectedOutput: `Is Circle? True\nIs Shape? True\nSubclass? True`,
          lineByLine: [
            '`isinstance(c, Shape)` is `True` because `Circle` inherits from `Shape`.',
          ],
        },
        {
          title: 'Example 3: Custom Exception Hierarchy',
          levelLabel: 'Real-World Scenario',
          code: `class AppError(Exception): pass\nclass AuthError(AppError): pass\n\ntry:\n    raise AuthError("Session expired")\nexcept AppError as err:\n    print("Caught base AppError:", err)`,
          expectedOutput: `Caught base AppError: Session expired`,
          lineByLine: [
            'Custom exceptions inherit from `Exception` (and domain base classes like `AppError`).',
            'Catching `AppError` catches all child errors uniformly.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Exception Hierarchies', description: 'Every Python built-in exception inherits from `Exception`.' },
        { title: 'Framework Base Views & Models', description: 'Django `models.Model` and `TestCase` subclasses.' },
      ],
      commonMistakes: [
        {
          title: 'Overriding __init__ Without Calling super().__init__()',
          errorType: 'AttributeError',
          incorrectCode: `class Animal:\n    def __init__(self, name): self.name = name\nclass Cat(Animal):\n    def __init__(self, name, color):\n        self.color = color  # forgot super().__init__!\nprint(Cat("Milo", "white").name)`,
          whyIncorrect: '`Animal.__init__` never ran, so `self.name` does not exist.',
          correctedCode: `class Animal:\n    def __init__(self, name): self.name = name\nclass Cat(Animal):\n    def __init__(self, name, color):\n        super().__init__(name)\n        self.color = color\nprint(Cat("Milo", "white").name)`,
          explanation: 'Always call `super().__init__(...)` when overriding `__init__`.',
        },
      ],
      bestPractices: [
        'Keep inheritance hierarchies shallow (2–3 levels max); prefer composition for "has-a" features.',
        'Always call `super().__init__(...)` inside overridden initializers.',
      ],
      tipsAndTricks: [
        'Check Python’s Method Resolution Order anytime with `MyClass.__mro__`.',
      ],
      warningsAndLimitations: [
        'Avoid deep 4+ level inheritance hierarchies—prefer shallow inheritance or composition (`has-a`).',
      ],
      exercises: [
        {
          type: 'Write Code',
          difficulty: 'Medium',
          question: 'Create `Account(owner)` with `.role()` returning `"User"`, and subclass `AdminAccount(Account)` overriding `.role()` to `"Admin"`.',
          codeTemplate: `class Account:\n    def __init__(self, owner): self.owner = owner\n    def role(self): return "User"`,
          hint: 'Inherit from `Account` and override `role(self)`.',
          solution: `class Account:\n    def __init__(self, owner): self.owner = owner\n    def role(self): return "User"\nclass AdminAccount(Account):\n    def role(self): return "Admin"\nprint(Account("A").role(), AdminAccount("B").role())`,
          explanation: 'Outputs `User Admin`.',
        },
        {
          type: 'MCQ',
          difficulty: 'Easy',
          question: 'What does `isinstance(Mentor("V", "DS"), User)` return when `Mentor` subclasses `User`?',
          options: ['False', 'True', 'None', 'TypeError'],
          correctOptionIndex: 1,
          hint: 'Child instances are also instances of their parent class.',
          solution: 'True',
          explanation: '`isinstance()` walks the inheritance chain and returns `True` for parent classes.',
        },
      ],
      summary: {
        revisionNotes: [
          '`class Child(Parent):` inherits parent methods and attributes.',
          'Call `super().__init__(...)` inside child constructors so parent attributes initialize cleanly.',
          'Use inheritance for "is-a" and composition for "has-a".',
        ],
        keySyntax: ['class Child(Parent):\n    def __init__(self, x):\n        super().__init__(x)'],
      },
    },
    quiz: [
      {
        prompt: 'What does `super()` do in a subclass?',
        options: [
          'Deletes the parent class',
          'Returns a proxy to call methods on the parent class',
          'Creates a static method',
          'Prevents overriding',
        ],
        correctOptionIndex: 1,
        explanation: 'super() lets a subclass invoke overridden parent methods cleanly.',
      },
      {
        prompt: 'Which relationship fits a `Car` owning an `Engine` object best?',
        options: ['Inheritance (`class Car(Engine):`)', 'Composition (`self.engine = Engine()`)', 'Polymorphism', 'Recursion'],
        correctOptionIndex: 1,
        explanation: 'A car *has-a* engine (composition), rather than *being* an engine.',
      },
    ],
  },
  {
    slug: 'polymorphism',
    moduleSlug: 'oop-python',
    moduleTitle: 'Object-Oriented Programming',
    title: 'Polymorphism',
    topicCategory: 'oop',
    orderIndex: 10,
    durationMinutes: 16,
    xpReward: 35,
    explanation:
      'Polymorphism ("many forms") allows different classes to respond to the same method call or operator in their own specialized way—enabled in Python both by inheritance overriding and by "duck typing".',
    realLifeExample:
      'Both `CreditCard`, `UPI`, and `Wallet` expose `.pay(amount)`, so your checkout code simply runs `method.pay(total)` without brittle `if/elif` checks.',
    codeExample: `class Circle:\n    def __init__(self, r): self.r = r\n    def area(self): return round(3.14159 * self.r ** 2, 2)\n\nclass Square:\n    def __init__(self, s): self.s = s\n    def area(self): return self.s ** 2\n\nshapes = [Circle(3), Square(4)]\nfor sh in shapes:\n    print(type(sh).__name__, "area:", sh.area())`,
    expectedOutput: `Circle area: 28.27\nSquare area: 16`,
    stepByStep: [
      '`Circle` and `Square` do not even need a shared base class in Python.',
      'Because both implement `.area()`, the loop treats them uniformly.',
    ],
    practicePrompt: 'Define `Dog` and `Cat` with `.speak()` returning `"Woof"` and `"Meow"`, then loop over `[Dog(), Cat()]`.',
    practiceStarterCode: `# Define Dog and Cat\n`,
    practiceSolution: `class Dog:\n    def speak(self): return "Woof"\nclass Cat:\n    def speak(self): return "Meow"\nfor pet in [Dog(), Cat()]:\n    print(pet.speak())`,
    richContent: {
      learningObjectives: [
        'Write uniform code across diverse types using method overriding and duck typing.',
        'Customize built-in Python operators and functions via `__add__`, `__len__`, and `__lt__`.',
        'Replace brittle `type(x) == ...` branches with clean polymorphic interfaces.',
      ],
      whyImportant:
        'Polymorphism lets you add new plugins, payment gateways, or renderers without rewriting existing dispatch loops.',
      detailedOverview: [
        'What is polymorphism? Polymorphism means writing a single interface or loop that works seamlessly across different object types because each type implements the expected method or operator.',
        'Why do we need it? Without polymorphism, adding a new payment method or export format (`PDFExporter`) forces you to edit `if/elif` chains in ten files. With polymorphism, adding a new class with `.export()` works automatically.',
        'How does Python support polymorphism? 1) Method overriding in subclasses; 2) Duck typing ("if it walks like a duck and quacks like a duck, Python treats it as a duck")—Python checks whether `.read()` or `.area()` exists rather than demanding strict inheritance; 3) Operator overloading (`+` works on `int`, `str`, `list`, and custom classes via `__add__`).',
      ],
      syntaxGuide: {
        syntax: `def render_all(widgets):\n    for w in widgets:\n        print(w.render())  # works for ANY object with .render()`,
        structureNotes:
          'Operator polymorphism uses dunder methods such as `__add__` (`+`), `__len__` (`len()`), and `__lt__` (`<`).',
        breakdown: [
          { token: 'Duck Typing', meaning: 'Focusing on what methods an object supports rather than its class name.' },
          { token: '__add__(self, other)', meaning: 'Customizes the `+` operator for your class.' },
        ],
        variations: [
          '`len()` works polymorphically on `str`, `list`, `dict`, `set`, and any custom class defining `__len__`.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Polymorphic Payment Processors',
          levelLabel: 'Basic Understanding',
          code: `class CardPay:\n    def pay(self, amt): return f"Paid {amt} via Card"\nclass UpiPay:\n    def pay(self, amt): return f"Paid {amt} via UPI"\n\nfor gateway in [CardPay(), UpiPay()]:\n    print(gateway.pay(500))`,
          expectedOutput: `Paid 500 via Card\nPaid 500 via UPI`,
          lineByLine: [
            'Both classes provide `.pay(amt)`.',
            'The loop calls `.pay(500)` uniformly regardless of gateway type.',
          ],
        },
        {
          title: 'Example 2: Operator Overloading with __add__',
          levelLabel: 'Practical Application',
          code: `class Vector:\n    def __init__(self, x, y): self.x, self.y = x, y\n    def __add__(self, other): return Vector(self.x + other.x, self.y + other.y)\n    def __str__(self): return f"Vector({self.x}, {self.y})"\n\nprint(Vector(2, 3) + Vector(4, 1))`,
          expectedOutput: `Vector(6, 4)`,
          lineByLine: [
            'Defining `__add__` lets `+` add two `Vector` objects cleanly.',
          ],
        },
        {
          title: 'Example 3: Built-in Duck Typing with StringIO & File-Like Streams',
          levelLabel: 'Real-World Scenario',
          code: `import io\n\ndef write_log(stream, msg):\n    stream.write(f"[LOG] {msg}\\n")\n\nbuf = io.StringIO()\nwrite_log(buf, "Server started")\nprint(buf.getvalue().strip())`,
          expectedOutput: `[LOG] Server started`,
          lineByLine: [
            '`write_log()` works with ANY object having `.write()`—a real file, `sys.stdout`, or `io.StringIO` for testing.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Pluggable Exporters & Drivers', description: 'Swapping CSV/JSON/Parquet exporters through a single `.export()` method.' },
        { title: 'Unit Testing with Fake Streams', description: 'Passing `io.StringIO` wherever a function expects an open file.' },
      ],
      commonMistakes: [
        {
          title: 'Checking type(x) == ... Instead of Using Polymorphism',
          errorType: 'Design Flaw',
          incorrectCode: `for item in items:\n    if type(item) == Circle: ...`,
          whyIncorrect: 'Hardcoding `type()` checks breaks polymorphism and fails for subclasses.',
          correctedCode: `for item in items:\n    print(item.area())`,
          explanation: 'Call the shared method directly (or use `isinstance()` only when truly needed).',
        },
      ],
      bestPractices: [
        'Design small, consistent method names across related classes so callers stay simple.',
        'Prefer duck typing or `typing.Protocol` over rigid `type(x) ==` checks.',
      ],
      tipsAndTricks: [
        'Implement `__len__` on custom collection classes so standard Python `len(my_collection)` works natively.',
      ],
      warningsAndLimitations: [
        'Check `if not isinstance(other, MyClass): return NotImplemented` inside operator dunders like `__add__` or `__eq__`.',
      ],
      exercises: [
        {
          type: 'Write Code',
          difficulty: 'Medium',
          question: 'Create `EmailSender` and `SmsSender`, each with `.send(to, msg)`, and call both in a loop.',
          codeTemplate: `class EmailSender:\n    def send(self, to, msg): return f"Email -> {to}: {msg}"\nclass SmsSender:\n    def send(self, to, msg): return f"SMS -> {to}: {msg}"`,
          hint: 'Iterate `[EmailSender(), SmsSender()]` and invoke `.send(...)`.',
          solution: `class EmailSender:\n    def send(self, to, msg): return f"Email -> {to}: {msg}"\nclass SmsSender:\n    def send(self, to, msg): return f"SMS -> {to}: {msg}"\nfor s in [EmailSender(), SmsSender()]:\n    print(s.send("Asha", "Hi!"))`,
          explanation: 'Both objects share the `.send(to, msg)` interface.',
        },
        {
          type: 'MCQ',
          difficulty: 'Easy',
          question: 'Which dunder method lets custom objects use the `+` operator cleanly?',
          options: ['__plus__', '__add__', '__concat__', '__sum__'],
          correctOptionIndex: 1,
          hint: 'Used by `a + b`.',
          solution: '__add__',
          explanation: 'Evaluating `a + b` invokes `a.__add__(b)`.',
        },
      ],
      summary: {
        revisionNotes: [
          'Polymorphism lets one function or loop process multiple types sharing a method interface.',
          'Duck typing checks capabilities (`.read()`, `.send()`) rather than strict base classes.',
          'Operator overloading uses dunder methods like `__add__`, `__eq__`, and `__len__`.',
        ],
        keySyntax: ['for item in items: item.process()', 'def __len__(self): return len(self._items)'],
      },
    },
    quiz: [
      {
        prompt: 'What is "duck typing" in Python?',
        options: [
          'Checking exact class names with type()',
          'Accepting any object that implements the required methods/attributes',
          'Converting classes to strings',
          'Using multiple inheritance only',
        ],
        correctOptionIndex: 1,
        explanation: 'Python checks behavior (methods/attributes present) rather than strict class inheritance.',
      },
      {
        prompt: 'Which dunder method enables `len(my_obj)` on a custom class?',
        options: ['__size__', '__length__', '__len__', '__count__'],
        correctOptionIndex: 2,
        explanation: 'Python’s `len()` built-in delegates to `obj.__len__()`.',
      },
    ],
  },
];
