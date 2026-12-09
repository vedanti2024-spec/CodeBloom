import type { LessonEnrichmentPatch } from './enrichmentBeginner.ts';

export const INTERMEDIATE_ENRICHMENTS: Record<string, LessonEnrichmentPatch> = {
  'advanced-functions': {
    conceptQA: [
      {
        question: 'What are `*args` and `**kwargs` in Python functions?',
        answer:
          '`*args` collects extra positional arguments into a `tuple`, while `**kwargs` collects extra keyword arguments into a `dict`, letting a function handle flexible inputs cleanly.',
      },
      {
        question: 'In what exact order must parameters appear in a function definition?',
        answer:
          'Standard order is: positional parameters -> `*args` -> keyword-only parameters -> `**kwargs`. Breaking this order raises `SyntaxError`.',
      },
      {
        question: 'How do `*` and `**` work at a call site vs definition?',
        answer:
          'In `def`, `*`/`**` *pack* incoming arguments; when calling `fn(*lst, **cfg)`, `*` unpacks a sequence into positional args and `**` unpacks a dictionary into keyword args.',
      },
    ],
    subtopics: [
      {
        title: 'Packing & Unpacking Flexible Arguments',
        explanation: 'Combine fixed parameters with `*args` and `**kwargs` cleanly.',
        code: 'def log_event(event, *tags, **meta):\n    print(event, "| tags:", tags, "| meta:", meta)\n\nlog_event("signup", "python", "web", role="student", active=True)',
        expectedOutput: "signup | tags: ('python', 'web') | meta: {'role': 'student', 'active': True}",
        whenToUse: 'Wrappers, decorators, logging helpers, and configurable APIs.',
      },
    ],
    extraMistakes: [
      {
        title: 'Placing `*args` Before Positional Required Arguments',
        errorType: 'SyntaxError',
        incorrectCode: 'def f(**kwargs, x):\n    return x',
        whyIncorrect: '`**kwargs` must always be the final parameter in a signature.',
        correctedCode: 'def f(x, **kwargs):\n    return x, kwargs',
        expectedOutput: 'Runs cleanly',
        explanation: 'Always place `**kwargs` last.',
      },
    ],
    keyDefinitions: [
      { term: '*args', definition: 'Collects arbitrary extra positional arguments as a tuple.' },
      { term: '**kwargs', definition: 'Collects arbitrary extra keyword arguments as a dictionary.' },
    ],
    mainConcepts: ['Parameter Ordering', 'Tuple/Dict Packing', 'Call-Site Unpacking'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Medium',
        question: 'Write `multiply_all(*nums)` that multiplies any count of numbers together and returns the product.',
        solution: 'def multiply_all(*nums):\n    res = 1\n    for n in nums:\n        res *= n\n    return res\n\nprint(multiply_all(2, 3, 4))',
        explanation: '`*nums` lets callers pass 0, 2, or 10 arguments seamlessly.',
      },
      {
        type: 'Predict Output',
        difficulty: 'Medium',
        question: 'What does `def f(a, *b): return len(b); print(f(1, 2, 3, 4))` print?',
        codeSnippet: 'def f(a, *b):\n    return len(b)\nprint(f(1, 2, 3, 4))',
        solution: '3',
        explanation: '`a` takes `1`, leaving `(2, 3, 4)` packed into `b`.',
      },
    ],
  },
  'lambda-functions': {
    conceptQA: [
      {
        question: 'What is a `lambda` function and when should it be used?',
        answer:
          'A `lambda` is a small anonymous single-expression function written inline—ideal for short sort keys (`sorted(users, key=lambda u: u["score"])`), callbacks, or `map`/`filter`.',
      },
      {
        question: 'What cannot go inside a Python `lambda`?',
        answer:
          'A `lambda` accepts only a single expression (no `=`, `return`, loops, or multi-line statements). Use a named `def` whenever logic needs multiple steps or a docstring.',
      },
    ],
    subtopics: [
      {
        title: 'Sorting Records with `lambda` Keys',
        explanation: 'Pass a short `lambda` directly to `sorted(..., key=...)` instead of writing boilerplate helpers.',
        code: 'students = [("Riya", 91), ("Aarav", 98), ("Sam", 85)]\nby_score = sorted(students, key=lambda row: row[1], reverse=True)\nprint(by_score)',
        expectedOutput: "[('Aarav', 98), ('Riya', 91), ('Sam', 85)]",
        whenToUse: 'One-off key functions for `sorted()`, `min()`, `max()`, and `filter()`.',
      },
    ],
    extraMistakes: [
      {
        title: 'Writing Statements Inside a Lambda',
        errorType: 'SyntaxError',
        incorrectCode: 'fn = lambda x: return x * 2',
        whyIncorrect: '`lambda` automatically returns its single expression; the `return` keyword is illegal inside it.',
        correctedCode: 'fn = lambda x: x * 2\nprint(fn(5))',
        expectedOutput: '10',
        explanation: 'Omit `return` inside `lambda`.',
      },
    ],
    keyDefinitions: [
      { term: 'Anonymous Function', definition: 'Function created inline with `lambda args: expr` without needing `def`.' },
    ],
    mainConcepts: ['Single-Expression Constraint', 'sorted() key=', 'def vs lambda Readability'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Easy',
        question: 'Use `sorted()` with a `lambda` key to sort `words = ["python", "ai", "code"]` by string length.',
        solution: 'words = ["python", "ai", "code"]\nprint(sorted(words, key=lambda w: len(w)))',
        explanation: '`key=lambda w: len(w)` sorts shortest to longest.',
      },
      {
        type: 'Predict Output',
        difficulty: 'Easy',
        question: 'What is printed by `(lambda x, y: x + y)(4, 6)`?',
        codeSnippet: 'print((lambda x, y: x + y)(4, 6))',
        solution: '10',
        explanation: 'An immediately invoked lambda evaluates `4 + 6 = 10`.',
      },
    ],
  },
  'comprehensions': {
    conceptQA: [
      {
        question: 'What are list, dictionary, and set comprehensions?',
        answer:
          'Comprehensions build a new `list`, `dict`, or `set` in one readable expression by transforming and optionally filtering items from an iterable.',
      },
      {
        question: 'When should you prefer a normal `for` loop over a comprehension?',
        answer:
          'When logic requires multiple statements, nested `try/except`, or more than 2 nested loops—readability always beats clever one-liners.',
      },
    ],
    subtopics: [
      {
        title: 'List, Set & Dict Comprehensions Side-by-Side',
        explanation: 'Square brackets create lists, `{k: v ...}` creates dicts, and `{expr ...}` creates unique sets.',
        code: 'nums = [1, 2, 2, 3, 4]\nsquares = [n * n for n in nums if n % 2 == 0]\nunique_sq = {n * n for n in nums}\nlookup = {n: n * n for n in nums}\nprint(squares, sorted(unique_sq), lookup)',
        expectedOutput: '[4, 4, 16] [1, 4, 9, 16] {1: 1, 2: 4, 3: 9, 4: 16}',
        whenToUse: 'Clean filtering and transforming of collections.',
      },
    ],
    extraMistakes: [
      {
        title: 'Placing `if/else` Conditional in the Wrong Spot',
        errorType: 'SyntaxError',
        incorrectCode: '[x for x in range(5) if x % 2 == 0 else -1]',
        whyIncorrect: 'A filtering `if` goes at the end without `else`; an `if/else` value expression goes *before* `for`.',
        correctedCode: '[x if x % 2 == 0 else -1 for x in range(5)]',
        expectedOutput: '[0, -1, 2, -1, 4]',
        explanation: 'Put `a if cond else b` *before* `for`.',
      },
    ],
    keyDefinitions: [
      { term: 'Comprehension', definition: 'Declarative expression building a collection from an iterable.' },
    ],
    mainConcepts: ['Filtering vs Mapping', 'List/Dict/Set Comprehensions', 'Readability Limit'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Medium',
        question: 'Build a dictionary mapping each word in `["py", "code"]` to its length using a dict comprehension.',
        solution: 'words = ["py", "code"]\nprint({w: len(w) for w in words})',
        explanation: '`{w: len(w) for w in words}` constructs key-value pairs cleanly.',
      },
      {
        type: 'Predict Output',
        difficulty: 'Easy',
        question: 'What does `[x * 2 for x in range(4) if x > 1]` produce?',
        codeSnippet: 'print([x * 2 for x in range(4) if x > 1])',
        solution: '[4, 6]',
        explanation: 'Only `2` and `3` satisfy `x > 1`.',
      },
    ],
  },
  'modules-and-packages': {
    conceptQA: [
      {
        question: 'What is the difference between a Python module and a package?',
        answer:
          'A module is a single `.py` file of reusable functions/classes, while a package is a folder organizing multiple modules together cleanly.',
      },
      {
        question: 'Why do files use `if __name__ == "__main__":`?',
        answer:
          'Code inside `if __name__ == "__main__":` runs only when executing that file directly, NOT when another script imports functions from it.',
      },
    ],
    subtopics: [
      {
        title: 'Selective Imports & Standard Library (`math`, `random`)',
        explanation: 'Import only what you need or give clean aliases rather than `from mod import *`.',
        code: 'import math\nfrom math import sqrt\nprint(math.pi > 3, sqrt(49))',
        expectedOutput: 'True 7.0',
        whenToUse: 'Reusing standard-library tools or separating code across files.',
      },
    ],
    extraMistakes: [
      {
        title: 'Naming Your Script the Same as a Standard Module',
        errorType: 'ImportError',
        incorrectCode: '# File saved as math.py:\nimport math\nprint(math.sqrt(9))',
        whyIncorrect: 'Python finds your local `math.py` first and shadows the real built-in `math` module.',
        correctedCode: '# Rename your script to geometry_demo.py\nimport math\nprint(math.sqrt(9))',
        expectedOutput: '3.0',
        explanation: 'Never name your `.py` file `math.py`, `json.py`, or `random.py`.',
      },
    ],
    keyDefinitions: [
      { term: '__name__', definition: 'Built-in variable equal to `"__main__"` when run directly, or module name when imported.' },
    ],
    mainConcepts: ['Modules vs Packages', 'import vs from-import', '__name__ == "__main__"'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Easy',
        question: 'Import `ceil` from `math` and print `ceil(4.2)`.',
        solution: 'from math import ceil\nprint(ceil(4.2))',
        explanation: '`math.ceil` rounds upward to the nearest integer `5`.',
      },
      {
        type: 'Predict Output',
        difficulty: 'Easy',
        question: 'When a script runs directly, what is `__name__`?',
        codeSnippet: 'print(__name__ == "__main__")',
        solution: 'True',
        explanation: 'The entrypoint file always has `__name__ == "__main__"`.',
      },
    ],
  },
  'file-handling': {
    conceptQA: [
      {
        question: 'Why should files always be opened with the `with open(...)` context manager?',
        answer:
          '`with open(...) as f:` guarantees the file handle flushes and closes automatically even if an exception occurs inside the block.',
      },
      {
        question: 'What are the differences between modes `"r"`, `"w"`, `"a"`, and `"x"`?',
        answer:
          '`"r"` reads (fails if missing), `"w"` overwrites/creates, `"a"` appends at the end, and `"x"` creates only if new (fails if file already exists).',
      },
    ],
    subtopics: [
      {
        title: 'Safe Write & Read Back Inside Temp Workspace',
        explanation: 'Specify `encoding="utf-8"` so text handles accents/Unicode predictably across OSes.',
        code: 'with open("notes.txt", "w", encoding="utf-8") as f:\n    f.write("Line 1\\nLine 2\\n")\nwith open("notes.txt", "r", encoding="utf-8") as f:\n    print(f.read().splitlines())',
        expectedOutput: "['Line 1', 'Line 2']",
        whenToUse: 'Persisting logs, configs, CSVs, or student exports.',
      },
    ],
    extraMistakes: [
      {
        title: 'Opening a File with `"w"` Expecting to Append',
        errorType: 'DataLossBug',
        incorrectCode: 'with open("log.txt", "w") as f:\n    f.write("Second entry")',
        whyIncorrect: 'Mode `"w"` truncates and erases the entire existing file before writing.',
        correctedCode: 'with open("log.txt", "a") as f:\n    f.write("Second entry\\n")',
        expectedOutput: 'Preserves previous lines',
        explanation: 'Use `"a"` when adding to existing file logs.',
      },
    ],
    keyDefinitions: [
      { term: 'Context Manager (`with`)', definition: 'Ensures deterministic cleanup/closing of resources.' },
    ],
    mainConcepts: ['with open() Guarantee', 'r/w/a Modes', 'UTF-8 Encoding'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Medium',
        question: 'Write `"Python"` to `demo.txt` using `with open(...)` and read it back.',
        solution: 'with open("demo.txt", "w", encoding="utf-8") as f:\n    f.write("Python")\nwith open("demo.txt", "r", encoding="utf-8") as f:\n    print(f.read())',
        explanation: 'Using `with` closes the writer cleanly before the reader opens the file.',
      },
      {
        type: 'Predict Output',
        difficulty: 'Easy',
        question: 'What does `mode="r"` raise if `"missing.txt"` does not exist?',
        codeSnippet: 'open("missing.txt", "r")',
        solution: 'FileNotFoundError',
        explanation: 'Reading a non-existent path raises `FileNotFoundError`.',
      },
    ],
  },
  'exception-handling': {
    conceptQA: [
      {
        question: 'What role do `try`, `except`, `else`, and `finally` each play?',
        answer:
          '`try` runs risky code, `except` catches failures, `else` runs only if NO error happened, and `finally` ALWAYS runs whether an exception occurred or not.',
      },
      {
        question: 'How and when should you `raise` your own exception?',
        answer:
          'Raise descriptive built-in errors (like `raise ValueError("Age cannot be negative")`) or custom `Exception` subclasses when invalid domain inputs violate preconditions.',
      },
    ],
    subtopics: [
      {
        title: 'Full `try / except / else / finally` Pipeline',
        explanation: 'Keep the `try` block minimal so unrelated bugs are not swallowed.',
        code: 'def divide(a, b):\n    try:\n        res = a / b\n    except ZeroDivisionError:\n        return "Undefined (div by 0)"\n    else:\n        return f"Result: {res}"\n    finally:\n        pass\n\nprint(divide(10, 2), "|", divide(10, 0))',
        expectedOutput: 'Result: 5.0 | Undefined (div by 0)',
        whenToUse: 'Validating user inputs, network requests, or cleanup guarantees.',
      },
    ],
    extraMistakes: [
      {
        title: 'Putting Broad Cleanup Inside `else` Instead of `finally`',
        errorType: 'ResourceLeak',
        incorrectCode: 'try:\n    x = 1 / 0\nexcept ZeroDivisionError:\n    print("Caught")\nelse:\n    print("Cleanup ran only on success")',
        whyIncorrect: '`else` is skipped whenever an exception is caught.',
        correctedCode: 'try:\n    x = 1 / 0\nexcept ZeroDivisionError:\n    print("Caught")\nfinally:\n    print("Cleanup always runs")',
        expectedOutput: 'Caught\nCleanup always runs',
        explanation: 'Use `finally` for guaranteed cleanup actions.',
      },
    ],
    keyDefinitions: [
      { term: 'finally', definition: 'Cleanup block executed unconditionally on both normal exit and error.' },
      { term: 'raise', definition: 'Keyword used to deliberately trigger an exception.' },
    ],
    mainConcepts: ['try/except/else/finally', 'Raising Custom Errors', 'Exception Hierarchy'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Medium',
        question: 'Write `withdraw(balance, amount)` raising `ValueError` if `amount > balance`, else returning remaining balance.',
        solution: 'def withdraw(balance, amount):\n    if amount > balance:\n        raise ValueError("Insufficient funds")\n    return balance - amount\n\nprint(withdraw(100, 40))',
        explanation: 'Failing loudly with `ValueError` prevents silent negative balances.',
      },
      {
        type: 'Predict Output',
        difficulty: 'Easy',
        question: 'Does `finally` still run if `try` returns early?',
        codeSnippet: 'def f():\n    try:\n        return "done"\n    finally:\n        print("finally!")\nprint(f())',
        solution: 'finally!\ndone',
        explanation: '`finally` runs right before the function actually returns.',
      },
    ],
  },
  'oop-overview': {
    conceptQA: [
      {
        question: 'What is Object-Oriented Programming (OOP) and why use it?',
        answer:
          'OOP bundles related data (attributes) and behavior (methods) into reusable blueprints called classes, making medium and large applications modular and maintainable.',
      },
      {
        question: 'What are the four core pillars of OOP?',
        answer:
          'Encapsulation (bundling & protecting data), Abstraction (hiding internal complexity), Inheritance (reusing/extending parent behavior), and Polymorphism (same interface across different types).',
      },
    ],
    subtopics: [
      {
        title: 'Procedural vs Object-Oriented Design',
        explanation: 'Instead of passing loose dictionaries around, an object owns both its state and methods.',
        code: 'class Wallet:\n    def __init__(self, owner, balance=0):\n        self.owner = owner\n        self.balance = balance\n    def add(self, amt):\n        self.balance += amt\n\nw = Wallet("Riya", 50)\nw.add(25)\nprint(w.owner, w.balance)',
        expectedOutput: 'Riya 75',
        whenToUse: 'Modeling domain entities like User, Order, Course, or GamePlayer.',
      },
    ],
    keyDefinitions: [
      { term: 'Class', definition: 'Blueprint describing attributes and methods shared by its instances.' },
      { term: 'Object (Instance)', definition: 'A concrete entity created from a class in memory.' },
    ],
    mainConcepts: ['4 Pillars of OOP', 'State + Behavior', 'Class vs Object'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Easy',
        question: 'Define a `Book` class with `title` and `author` attributes and print `"Clean Code by Martin"`.',
        solution: 'class Book:\n    def __init__(self, title, author):\n        self.title = title\n        self.author = author\n\nb = Book("Clean Code", "Martin")\nprint(f"{b.title} by {b.author}")',
        explanation: 'Attributes initialized on `self` belong to each instance.',
      },
      {
        type: 'Understanding',
        difficulty: 'Easy',
        question: 'Which OOP pillar hides implementation details behind a clean public method?',
        solution: 'Abstraction',
        explanation: 'Abstraction exposes *what* an object does while hiding *how* it does it internally.',
      },
    ],
  },
  'classes-and-objects': {
    conceptQA: [
      {
        question: 'What does `self` refer to inside a class method?',
        answer:
          '`self` refers to the specific object instance on which the method was called (`student.greet()` passes `student` automatically as `self`).',
      },
      {
        question: 'What is the difference between class attributes and instance attributes?',
        answer:
          'Instance attributes (`self.name`) belong uniquely to each object, whereas class attributes declared directly inside the class body are shared across all instances.',
      },
    ],
    subtopics: [
      {
        title: 'Class Attributes vs Instance Attributes',
        explanation: 'Never put mutable lists directly as class attributes if each object needs its own copy.',
        code: 'class Student:\n    platform = "CodeBloom"\n    def __init__(self, name):\n        self.name = name\n        self.skills = []\n\ns1 = Student("Riya")\ns1.skills.append("Python")\ns2 = Student("Aarav")\nprint(s1.skills, s2.skills, Student.platform)',
        expectedOutput: "['Python'] [] CodeBloom",
        whenToUse: 'Separating shared constants from per-instance state.',
      },
    ],
    keyDefinitions: [
      { term: 'self', definition: 'First parameter of instance methods referring to the current object instance.' },
    ],
    mainConcepts: ['self Reference', 'Class vs Instance State', 'Instantiation'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Easy',
        question: 'Add a `Counter` class starting at `0` with `inc()` method and verify `c.count == 2` after calling `inc()` twice.',
        solution: 'class Counter:\n    def __init__(self):\n        self.count = 0\n    def inc(self):\n        self.count += 1\n\nc = Counter()\nc.inc()\nc.inc()\nprint(c.count)',
        explanation: 'Calling `c.inc()` updates `self.count` on that instance.',
      },
      {
        type: 'Find Error',
        difficulty: 'Easy',
        question: 'Fix `TypeError: Dog.bark() takes 0 positional arguments but 1 was given`.',
        codeSnippet: 'class Dog:\n    def bark():\n        print("Woof!")\nDog().bark()',
        solution: 'class Dog:\n    def bark(self):\n        print("Woof!")\nDog().bark()',
        explanation: 'Instance methods must declare `self` as their first parameter.',
      },
    ],
  },
  'inheritance': {
    conceptQA: [
      {
        question: 'What is inheritance and how does `super()` work?',
        answer:
          'Inheritance lets a child class reuse and extend attributes/methods from a parent class. `super()` delegates initialization or logic cleanly back up to the parent class.',
      },
      {
        question: 'What is method overriding?',
        answer:
          'A subclass defines a method with the same name as its parent class to customize or replace the inherited behavior.',
      },
    ],
    subtopics: [
      {
        title: 'Extending Parent Initialization with `super().__init__`',
        explanation: 'Always call `super().__init__()` when overriding `__init__` so inherited fields stay properly set.',
        code: 'class Person:\n    def __init__(self, name):\n        self.name = name\n\nclass Student(Person):\n    def __init__(self, name, track):\n        super().__init__(name)\n        self.track = track\n\ns = Student("Vedanti", "Python")\nprint(s.name, "-", s.track)',
        expectedOutput: 'Vedanti - Python',
        whenToUse: 'Specialized models sharing common base fields (`AdminUser` -> `User`).',
      },
    ],
    keyDefinitions: [
      { term: 'super()', definition: 'Proxy object calling methods on a parent/base class.' },
    ],
    mainConcepts: ['Parent/Child Relationship', 'super() Delegation', 'Method Overriding'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Medium',
        question: 'Create `Vehicle` with `wheels = 4`, subclass `Bike(Vehicle)` overriding `wheels = 2`, and print `Bike().wheels`.',
        solution: 'class Vehicle:\n    wheels = 4\nclass Bike(Vehicle):\n    wheels = 2\nprint(Bike().wheels)',
        explanation: 'Subclasses inherit attributes and can override them cleanly.',
      },
      {
        type: 'Predict Output',
        difficulty: 'Easy',
        question: 'What does `isinstance(Student("A", "Py"), Person)` return?',
        solution: 'True',
        explanation: 'A subclass instance is always an instance of its parent class too.',
      },
    ],
  },
  'polymorphism': {
    conceptQA: [
      {
        question: 'What is Polymorphism in Python?',
        answer:
          'Polymorphism means different classes share the same method name or interface (`speak()`, `__len__()`, `+`) while performing class-specific actions.',
      },
      {
        question: 'What is Duck Typing in Python?',
        answer:
          'Python checks whether an object supports the required method at runtime rather than forcing classes to share a rigid inheritance tree ("if it walks like a duck and quacks like a duck...").',
      },
    ],
    subtopics: [
      {
        title: 'Uniform Loop Over Different Types (Duck Typing)',
        explanation: 'Caller code calls `.area()` without needing `if isinstance(...)` switches.',
        code: 'class Square:\n    def __init__(self, s): self.s = s\n    def area(self): return self.s * self.s\n\nclass Rect:\n    def __init__(self, w, h): self.w, self.h = w, h\n    def area(self): return self.w * self.h\n\nfor shape in [Square(4), Rect(3, 5)]:\n    print("Area:", shape.area())',
        expectedOutput: 'Area: 16\nArea: 15',
        whenToUse: 'Payment providers, exporters (CSV/JSON/PDF), or shape renderers.',
      },
    ],
    keyDefinitions: [
      { term: 'Duck Typing', definition: 'Determining suitability by supported methods/behavior rather than explicit inheritance.' },
    ],
    mainConcepts: ['Shared Interfaces', 'Duck Typing', 'Dunder Operator Overloading'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Medium',
        question: 'Define `EmailNotifier` and `SmsNotifier` both having `.send(msg)` and call `.send("Hi")` inside a loop.',
        solution: 'class EmailNotifier:\n    def send(self, msg): print("Email:", msg)\nclass SmsNotifier:\n    def send(self, msg): print("SMS:", msg)\nfor n in [EmailNotifier(), SmsNotifier()]:\n    n.send("Hi")',
        explanation: 'Both implement `.send(msg)`, enabling uniform polymorphic dispatch.',
      },
      {
        type: 'Understanding',
        difficulty: 'Easy',
        question: 'Why does `len()` work on strings, lists, and dictionaries?',
        solution: 'Each type implements the `__len__` protocol method.',
        explanation: 'Built-in functions leverage Python dunder polymorphism.',
      },
    ],
  },
  'encapsulation': {
    conceptQA: [
      {
        question: 'What is Encapsulation in Python OOP?',
        answer:
          'Encapsulation groups internal state with safe public methods and uses `_protected` conventions, `__private` name mangling, or `@property` validators to guard against invalid edits.',
      },
      {
        question: 'Why use `@property` getters and setters?',
        answer:
          '`@property` keeps attribute syntax (`account.balance`) clean while running validation logic invisibly on every read or assignment.',
      },
    ],
    subtopics: [
      {
        title: 'Validating Writes with `@property`',
        explanation: 'Reject invalid assignments like negative salaries without breaking clean dot syntax.',
        code: 'class BankAccount:\n    def __init__(self, bal):\n        self._bal = bal\n    @property\n    def balance(self):\n        return self._bal\n    @balance.setter\n    def balance(self, v):\n        if v < 0:\n            raise ValueError("Negative balance not allowed")\n        self._bal = v\n\nacc = BankAccount(100)\nacc.balance = 250\nprint(acc.balance)',
        expectedOutput: '250',
        whenToUse: 'Protecting invariants like balances, percentages, or email formats.',
      },
    ],
    keyDefinitions: [
      { term: '@property', definition: 'Decorator exposing getter/setter validation methods with attribute syntax.' },
    ],
    mainConcepts: ['Data Protection', '_single vs __double Underscore', '@property Validation'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Medium',
        question: 'Create `User` storing `_age` with `@property` getter returning `self._age`.',
        solution: 'class User:\n    def __init__(self, age): self._age = age\n    @property\n    def age(self): return self._age\nprint(User(21).age)',
        explanation: '`@property` lets callers access `u.age` cleanly.',
      },
      {
        type: 'Understanding',
        difficulty: 'Easy',
        question: 'What does prefixing a field with `_value` signal to other Python developers?',
        solution: 'It is an internal/protected convention not meant for direct external modification.',
        explanation: 'Python relies on `_` convention and `@property` over rigid access keywords.',
      },
    ],
  },
  'abstraction': {
    conceptQA: [
      {
        question: 'What is Abstraction and how does Python’s `abc` module enforce it?',
        answer:
          'Abstraction defines *what* operations a family of classes must provide using an Abstract Base Class (`ABC` + `@abstractmethod`), hiding internal implementation details.',
      },
      {
        question: 'Can you instantiate an Abstract Base Class directly?',
        answer:
          'No. Any class with unimplemented `@abstractmethod` methods raises `TypeError` if instantiated directly, forcing subclasses to implement the contract.',
      },
    ],
    subtopics: [
      {
        title: 'Enforcing Contracts with `ABC` & `@abstractmethod`',
        explanation: 'Every subclass must implement the abstract method before an instance can be constructed.',
        code: 'from abc import ABC, abstractmethod\n\nclass Exporter(ABC):\n    @abstractmethod\n    def export(self, data): pass\n\nclass CsvExporter(Exporter):\n    def export(self, data): return ",".join(data)\n\nprint(CsvExporter().export(["a", "b", "c"]))',
        expectedOutput: 'a,b,c',
        whenToUse: 'Plugin systems, repository layers, or payment gateways.',
      },
    ],
    keyDefinitions: [
      { term: 'ABC', definition: 'Abstract Base Class from `abc` module defining required interfaces.' },
    ],
    mainConcepts: ['Interface Contracts', 'abc.ABC & @abstractmethod', 'Separation of Interface & Implementation'],
    extraExercises: [
      {
        type: 'Find Error',
        difficulty: 'Medium',
        question: 'Why does instantiating `Shape()` raise `TypeError` when `area` is an `@abstractmethod`?',
        solution: 'Abstract classes cannot be instantiated directly until a concrete subclass implements `area`.',
        explanation: 'Create a concrete subclass overriding every `@abstractmethod`.',
      },
      {
        type: 'Write Code',
        difficulty: 'Medium',
        question: 'Implement `JsonExporter(Exporter)` returning `str(data)` and print its output.',
        solution: 'from abc import ABC, abstractmethod\nclass Exporter(ABC):\n    @abstractmethod\n    def export(self, data): pass\nclass JsonExporter(Exporter):\n    def export(self, data): return str(data)\nprint(JsonExporter().export([1, 2]))',
        explanation: 'Implementing `export` makes `JsonExporter` instantiable.',
      },
    ],
  },
  'iterators': {
    conceptQA: [
      {
        question: 'What is the difference between an Iterable and an Iterator?',
        answer:
          'An *iterable* (like a `list` or `str`) implements `__iter__()` and returns an *iterator*. An *iterator* implements both `__iter__()` and `__next__()` to track position and yield one item at a time.',
      },
      {
        question: 'What happens when an iterator has no items left?',
        answer:
          'Calling `next(it)` raises `StopIteration`, which `for` loops catch silently to terminate iteration cleanly.',
      },
    ],
    subtopics: [
      {
        title: 'Custom Countdown Iterator (`__iter__` + `__next__`)',
        explanation: 'Custom iterators generate values lazily without holding an entire list in RAM.',
        code: 'class CountDown:\n    def __init__(self, n): self.n = n\n    def __iter__(self): return self\n    def __next__(self):\n        if self.n <= 0: raise StopIteration\n        val = self.n\n        self.n -= 1\n        return val\n\nprint(list(CountDown(3)))',
        expectedOutput: '[3, 2, 1]',
        whenToUse: 'Lazy streams or custom sequence traversal.',
      },
    ],
    keyDefinitions: [
      { term: 'StopIteration', definition: 'Signal exception raised when an iterator is exhausted.' },
    ],
    mainConcepts: ['Iterator Protocol', 'iter() & next()', 'Exhaustion & One-Pass Nature'],
    extraExercises: [
      {
        type: 'Predict Output',
        difficulty: 'Easy',
        question: 'What happens if you loop twice over an iterator `it = iter([1, 2])`?',
        codeSnippet: 'it = iter([1, 2])\nprint(list(it))\nprint(list(it))',
        solution: '[1, 2]\n[]',
        explanation: 'An iterator is exhausted after one complete pass.',
      },
      {
        type: 'Write Code',
        difficulty: 'Easy',
        question: 'Create an iterator from `["A", "B"]` using `iter()` and print the first item using `next()`.',
        solution: 'it = iter(["A", "B"])\nprint(next(it))',
        explanation: '`iter()` produces an iterator and `next()` advances it once.',
      },
    ],
  },
  'generators': {
    conceptQA: [
      {
        question: 'How does `yield` turn a function into a generator?',
        answer:
          '`yield` pauses the function, preserves its local variables and instruction pointer in memory, returns one value, and resumes right where it left off on the next `next()` call.',
      },
      {
        question: 'Why are generators ideal for large files or streams?',
        answer:
          'Generators compute one item at a time lazily (`O(1)` memory) instead of allocating a giant list of millions of items up front.',
      },
    ],
    subtopics: [
      {
        title: 'Generator Function vs Generator Expression `(x for x in ...)`',
        explanation: 'Use `yield` for multi-line streaming logic and `(expr for ...)` for concise pipelines.',
        code: 'def evens(limit):\n    for n in range(0, limit + 1, 2):\n        yield n\n\ngen = evens(6)\nprint(list(gen))\ntotal = sum(x * x for x in range(4))\nprint("Sum of squares:", total)',
        expectedOutput: '[0, 2, 4, 6]\nSum of squares: 14',
        whenToUse: 'Reading huge logs, paginating APIs, or streaming data transformations.',
      },
    ],
    keyDefinitions: [
      { term: 'yield', definition: 'Keyword that suspends a generator function and emits the next value lazily.' },
    ],
    mainConcepts: ['Lazy Evaluation', 'yield Pause/Resume', 'Memory Efficiency (O(1))'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Medium',
        question: 'Write a generator `squares(n)` yielding `1, 4, 9, ...` up to `n*n` and print `list(squares(4))`.',
        solution: 'def squares(n):\n    for i in range(1, n + 1):\n        yield i * i\nprint(list(squares(4)))',
        explanation: 'Each `yield` emits `i * i` lazily.',
      },
      {
        type: 'Predict Output',
        difficulty: 'Easy',
        question: 'What does `type((x for x in range(3))).__name__` print?',
        codeSnippet: 'print(type((x for x in range(3))).__name__)',
        solution: 'generator',
        explanation: 'Parentheses around a comprehension create a lazy generator object, not a tuple.',
      },
    ],
  },
  'decorators': {
    conceptQA: [
      {
        question: 'What is a decorator in Python?',
        answer:
          'A decorator is a higher-order function that wraps another function to add behavior (logging, timing, auth checks) before or after it runs without editing the target function’s body.',
      },
      {
        question: 'Why should wrapper functions use `@functools.wraps(fn)`?',
        answer:
          '`@wraps(fn)` copies the original function’s `__name__` and `__doc__` onto the wrapper so debugging, docstrings, and tools stay accurate.',
      },
    ],
    subtopics: [
      {
        title: 'Timing / Audit Wrapper with `@wraps`',
        explanation: 'Return the inner `wrapper(*args, **kwargs)` cleanly and preserve function return values.',
        code: 'from functools import wraps\n\ndef announce(fn):\n    @wraps(fn)\n    def wrapper(*args, **kwargs):\n        print("Calling:", fn.__name__)\n        return fn(*args, **kwargs)\n    return wrapper\n\n@announce\ndef add(a, b):\n    return a + b\n\nprint("Sum:", add(3, 5))',
        expectedOutput: 'Calling: add\nSum: 8',
        whenToUse: 'Cross-cutting concerns like logging, caching, authentication, or retries.',
      },
    ],
    keyDefinitions: [
      { term: 'Higher-Order Function', definition: 'A function that accepts a function as input or returns a function.' },
    ],
    mainConcepts: ['Function Wrapping', '@ Syntax Sugar', 'functools.wraps'],
    extraExercises: [
      {
        type: 'Find Error',
        difficulty: 'Medium',
        question: 'Why does calling decorated `greet()` print `None` instead of `"Hello"`?',
        codeSnippet: 'def log(fn):\n    def wrapper(*a):\n        fn(*a)\n    return wrapper',
        solution: 'def log(fn):\n    def wrapper(*a):\n        return fn(*a)\n    return wrapper',
        explanation: '`wrapper` must `return fn(*a)` so the original return value isn’t lost.',
      },
      {
        type: 'Predict Output',
        difficulty: 'Easy',
        question: 'Does `@my_dec` above `def foo():` execute `my_dec` at definition time or call time?',
        solution: 'Definition time (when `def foo` runs)',
        explanation: '`@my_dec` immediately replaces `foo` with `my_dec(foo)`.',
      },
    ],
  },
  'regular-expressions': {
    conceptQA: [
      {
        question: 'What is a regular expression (`re` module) and when should you use it?',
        answer:
          'Regex describes text patterns concisely—ideal for extracting numbers/emails, validating formats, or pattern-based cleanup when basic string methods fall short.',
      },
      {
        question: 'Why always prefix regex patterns with `r"..."` (raw strings)?',
        answer:
          'Raw strings prevent Python from interpreting backslashes like `\\d` or `\\b` before the regex engine reads them.',
      },
    ],
    subtopics: [
      {
        title: '`re.findall()` and `re.sub()` on Raw Strings',
        explanation: 'Extract matches cleanly into lists or sanitize text patterns.',
        code: 'import re\ntext = "Order #104 total $25, Order #209 total $80"\nids = re.findall(r"#(\\d+)", text)\nprint("Order IDs:", ids)',
        expectedOutput: "Order IDs: ['104', '209']",
        whenToUse: 'Parsing structured IDs, dates, phone numbers, or log entries.',
      },
    ],
    keyDefinitions: [
      { term: 'Raw String (`r"..."`)', definition: 'String literal treating backslashes literally without escaping.' },
    ],
    mainConcepts: ['re.search vs re.match', 're.findall()', 'Character Classes (\\d, \\w, +)'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Medium',
        question: 'Extract all numbers from `"Room 12 and Room 45"` using `re.findall()`.',
        solution: 'import re\nprint(re.findall(r"\\d+", "Room 12 and Room 45"))',
        explanation: '`\\d+` matches sequences of one or more digits.',
      },
      {
        type: 'Understanding',
        difficulty: 'Easy',
        question: 'What is the difference between `re.match()` and `re.search()`?',
        solution: '`re.match()` only checks the start of the string; `re.search()` finds the first match anywhere.',
        explanation: 'Use `re.search()` when the pattern might not be at index 0.',
      },
    ],
  },
  'virtual-environments': {
    conceptQA: [
      {
        question: 'What is a Python virtual environment (`venv`) and why is it essential?',
        answer:
          'A `venv` creates an isolated Python folder for a single project so its third-party library versions never clash with other projects or system tools.',
      },
      {
        question: 'How do `requirements.txt` or `pyproject.toml` reproduce environments across machines?',
        answer:
          'Pinning dependencies (`pip freeze > requirements.txt` / `pyproject.toml`) lets teammates recreate the exact working library set with one command.',
      },
    ],
    subtopics: [
      {
        title: 'Inspecting Current Environment Path (`sys.prefix`)',
        explanation: 'Inside a virtual environment, `sys.prefix != sys.base_prefix`.',
        code: 'import sys\nin_venv = sys.prefix != sys.base_prefix\nprint("Isolated venv active:", in_venv)',
        expectedOutput: 'Isolated venv active: False',
        whenToUse: 'Confirming your terminal activated the right virtual environment.',
      },
    ],
    keyDefinitions: [
      { term: 'venv', definition: 'Built-in Python module creating lightweight isolated package environments.' },
    ],
    mainConcepts: ['Dependency Isolation', 'python -m venv', 'requirements.txt'],
    extraExercises: [
      {
        type: 'Understanding',
        difficulty: 'Easy',
        question: 'Which command creates a new virtual environment folder named `.venv`?',
        solution: 'python -m venv .venv',
        explanation: '`python -m venv` runs Python’s built-in environment creator.',
      },
      {
        type: 'Understanding',
        difficulty: 'Easy',
        question: 'Which file stores pinned project dependencies generated by `pip freeze`?',
        solution: 'requirements.txt',
        explanation: 'Teammates install those exact versions with `pip install -r requirements.txt`.',
      },
    ],
  },
  'working-with-apis': {
    conceptQA: [
      {
        question: 'What is an HTTP REST API and how do status codes communicate outcomes?',
        answer:
          'A REST API exposes structured data/actions over HTTP (`GET`, `POST`, `PUT`, `DELETE`). `2xx` signals success (`200 OK`), `4xx` client/input errors (`404 Not Found`), and `5xx` server failures.',
      },
      {
        question: 'Why always specify timeouts and inspect `response.status_code` when calling APIs?',
        answer:
          'Without timeouts, hung servers freeze your app indefinitely; checking `status_code` / `raise_for_status()` prevents parsing HTML error pages as JSON.',
      },
    ],
    subtopics: [
      {
        title: 'Simulating Query Parameters & URL Encoding with `urllib.parse`',
        explanation: 'Standard library `urllib.parse.urlencode` safely encodes parameters for URLs.',
        code: 'from urllib.parse import urlencode\nparams = urlencode({"topic": "python loops", "limit": 5})\nprint(f"https://api.example.com/search?{params}")',
        expectedOutput: 'https://api.example.com/search?topic=python+loops&limit=5',
        whenToUse: 'Building safe GET URLs with user query inputs.',
      },
    ],
    keyDefinitions: [
      { term: 'REST API', definition: 'Web interface exchanging structured JSON over standard HTTP methods.' },
    ],
    mainConcepts: ['HTTP Methods (GET/POST)', 'Status Codes (2xx/4xx/5xx)', 'Timeouts & URL Encoding'],
    extraExercises: [
      {
        type: 'Understanding',
        difficulty: 'Easy',
        question: 'Which HTTP status code range indicates a client error (e.g., 401 Unauthorized or 404 Not Found)?',
        solution: '4xx',
        explanation: '400–499 codes indicate invalid requests, missing auth, or missing resources.',
      },
      {
        type: 'Write Code',
        difficulty: 'Easy',
        question: 'Use `urllib.parse.urlencode` to build query string `"page=2&sort=asc"`.',
        solution: 'from urllib.parse import urlencode\nprint(urlencode({"page": 2, "sort": "asc"}))',
        explanation: 'Safe encoding handles spaces and symbols automatically.',
      },
    ],
  },
  'json-handling': {
    conceptQA: [
      {
        question: 'What is the difference between `json.loads()` / `json.dumps()` and `json.load()` / `json.dump()`?',
        answer:
          'Functions ending in `s` (`loads` / `dumps`) work on **strings** in memory; functions without `s` (`load` / `dump`) read from and write directly to **file objects**.',
      },
      {
        question: 'How do Python types map when serialized to JSON?',
        answer:
          '`dict` -> JSON object, `list`/`tuple` -> array, `str` -> string, `int`/`float` -> number, `True`/`False` -> `true`/`false`, `None` -> `null`. Sets/custom objects require conversion first.',
      },
    ],
    subtopics: [
      {
        title: 'Round-Trip Serialization & Pretty Printing',
        explanation: 'Pass `indent=2` to `json.dumps()` for readable configs and logs.',
        code: 'import json\ndata = {"course": "Python", "active": True, "score": None}\npayload = json.dumps(data, indent=2)\nrestored = json.loads(payload)\nprint(restored["course"], restored["active"])',
        expectedOutput: 'Python True',
        whenToUse: 'Saving configs, parsing API responses, and data exchange.',
      },
    ],
    keyDefinitions: [
      { term: 'Serialization', definition: 'Converting in-memory Python objects into a JSON string (`json.dumps`).' },
    ],
    mainConcepts: ['dumps/loads (Strings)', 'dump/load (Files)', 'JSON-to-Python Type Mapping'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Easy',
        question: 'Parse `\'{"user":"Riya","xp":120}\'` with `json.loads()` and print `xp`.',
        solution: 'import json\nobj = json.loads(\'{"user":"Riya","xp":120}\')\nprint(obj["xp"])',
        explanation: '`json.loads()` turns JSON strings into Python dicts.',
      },
      {
        type: 'Find Error',
        difficulty: 'Easy',
        question: 'Why does `json.dumps({1, 2, 3})` raise `TypeError`?',
        solution: 'JSON arrays only support lists/tuples, not Python `set` objects—convert with `list(...)` first.',
        explanation: 'Use `json.dumps(list(s))` for sets.',
      },
    ],
  },
  'intermediate-projects': {
    conceptQA: [
      {
        question: 'How should you structure a multi-feature intermediate Python project?',
        answer:
          'Separate pure business logic functions (validation, calculations, formatting) from I/O (`input()`, `print()`, file storage) so every piece is testable and easy to extend.',
      },
      {
        question: 'How do you persist data cleanly across runs in a CLI project?',
        answer:
          'Store structured records in JSON (`with open(..., "r/w")`), handling missing files safely with `try/except FileNotFoundError` to start with an empty list.',
      },
    ],
    subtopics: [
      {
        title: 'Modular Task Store + Command Dispatch',
        explanation: 'Break CLI apps into clear data functions rather than one giant loop.',
        code: 'def add_task(tasks, title):\n    tasks.append({"title": title, "done": False})\n    return tasks\n\ntodos = []\nadd_task(todos, "Write tests")\nprint("Tasks:", todos)',
        expectedOutput: "Tasks: [{'title': 'Write tests', 'done': False}]",
        whenToUse: 'To-do apps, contact books, expense trackers, and CLI utilities.',
      },
    ],
    keyDefinitions: [
      { term: 'Separation of Concerns', definition: 'Keeping data/logic functions separate from console input/display.' },
    ],
    mainConcepts: ['Modular Functions', 'JSON Persistence', 'Error Handling & Validation'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Medium',
        question: 'Write `filter_pending(tasks)` returning only tasks where `t["done"]` is `False`.',
        solution: 'def filter_pending(tasks):\n    return [t for t in tasks if not t["done"]]\nprint(filter_pending([{"title":"A","done":True},{"title":"B","done":False}]))',
        explanation: 'Pure helper functions stay concise and testable.',
      },
      {
        type: 'Understanding',
        difficulty: 'Easy',
        question: 'Why validate user inputs before mutating saved project state?',
        solution: 'To prevent corrupted records, crashes, or invalid entries from persisting.',
        explanation: 'Validate at boundaries early.',
      },
    ],
  },
  'recursion': {
    conceptQA: [
      {
        question: 'What are the two mandatory parts of every recursive function?',
        answer:
          'Every valid recursion needs (1) a **base case** that returns directly without recursing, and (2) a **recursive case** that moves closer to the base case on a smaller subproblem.',
      },
      {
        question: 'What happens if the base case is missing or unreachable?',
        answer:
          'Frames keep stacking up on the Python call stack until hitting the recursion limit (`~1000`), raising `RecursionError: maximum recursion depth exceeded`.',
      },
    ],
    subtopics: [
      {
        title: 'Base Case + Recursive Step Trace (`factorial` / `sum_n`)',
        explanation: 'Trace stack push and unwind cleanly on small inputs like `n=4`.',
        code: 'def sum_down(n):\n    if n <= 0:\n        return 0\n    return n + sum_down(n - 1)\n\nprint("Sum 1..4 =", sum_down(4))',
        expectedOutput: 'Sum 1..4 = 10',
        whenToUse: 'Tree/folder traversal, divide-and-conquer, or mathematical recurrences.',
      },
    ],
    keyDefinitions: [
      { term: 'Base Case', definition: 'Stopping condition where recursion terminates directly.' },
      { term: 'Call Stack', definition: 'Stack holding active function frames and local variables until return.' },
    ],
    mainConcepts: ['Base Case & Progress', 'Call Stack Frames', 'Recursion vs Iteration Tradeoff'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Medium',
        question: 'Write a recursive function `reverse_str(s)` returning `s` reversed.',
        solution: 'def reverse_str(s):\n    if len(s) <= 1:\n        return s\n    return reverse_str(s[1:]) + s[0]\nprint(reverse_str("code"))',
        explanation: 'Each step strips `s[0]` and appends it after reversing `s[1:]`.',
      },
      {
        type: 'Predict Output',
        difficulty: 'Easy',
        question: 'What exception occurs when a recursive function never reaches a base case?',
        solution: 'RecursionError',
        explanation: 'Python caps recursion depth to prevent stack overflow crashes.',
      },
    ],
  },
  'constructors': {
    conceptQA: [
      {
        question: 'What does `__init__` do when you create a new object?',
        answer:
          'Python allocates the new object first (`__new__`), then automatically calls `__init__(self, ...)` to assign initial attributes and validate inputs before the object is used.',
      },
      {
        question: 'What happens if `__init__` returns a value other than `None`?',
        answer:
          '`__init__` must only initialize `self` and return `None`; returning anything else raises `TypeError: __init__() should return None`.',
      },
    ],
    subtopics: [
      {
        title: 'Safe Mutable Defaults Inside Constructors',
        explanation: 'Always default collection params to `None` and allocate fresh lists inside `__init__`.',
        code: 'class Playlist:\n    def __init__(self, name, tracks=None):\n        self.name = name\n        self.tracks = list(tracks) if tracks else []\n\np1 = Playlist("Study")\np1.tracks.append("Lo-Fi")\np2 = Playlist("Focus")\nprint(p1.tracks, p2.tracks)',
        expectedOutput: "['Lo-Fi'] []",
        whenToUse: 'Preventing shared-state bugs across multiple instances.',
      },
    ],
    keyDefinitions: [
      { term: '__init__', definition: 'Initializer method run automatically when creating an instance.' },
    ],
    mainConcepts: ['Object Initialization', 'Validation in __init__', 'Avoiding Mutable Defaults'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Easy',
        question: 'Create `Rectangle(w, h)` raising `ValueError` if `w <= 0` or `h <= 0`, otherwise computing `.area()`.',
        solution: 'class Rectangle:\n    def __init__(self, w, h):\n        if w <= 0 or h <= 0:\n            raise ValueError("Positive sizes only")\n        self.w, self.h = w, h\n    def area(self): return self.w * self.h\nprint(Rectangle(4, 5).area())',
        explanation: 'Validating in `__init__` guarantees valid object invariants.',
      },
      {
        type: 'Predict Output',
        difficulty: 'Easy',
        question: 'What happens if `__init__` returns `123`?',
        solution: 'TypeError: __init__() should return None, not \'int\'',
        explanation: 'Constructors in Python initialize `self` without returning values.',
      },
    ],
  },
  'date-and-time': {
    conceptQA: [
      {
        question: 'Which types inside Python’s `datetime` module should you use for dates, timestamps, and durations?',
        answer:
          'Use `date` for calendar dates, `datetime` for full date+time timestamps, and `timedelta` to add/subtract durations cleanly without manual calendar math.',
      },
      {
        question: 'What is the difference between `strftime()` and `strptime()`?',
        answer:
          '`strftime()` **f**ormats a `datetime` into a string (`"2026-12-08"`), whereas `strptime()` **p**arses a date string back into a `datetime` object.',
      },
    ],
    subtopics: [
      {
        title: 'Arithmetic with `timedelta` & Formatting',
        explanation: 'Compute deadlines cleanly with `timedelta(days=...)` and ISO format.',
        code: 'from datetime import date, timedelta\nstart = date(2026, 12, 1)\ndeadline = start + timedelta(days=14)\nprint("Start:", start.isoformat(), "| Due:", deadline.strftime("%d %b %Y"))',
        expectedOutput: 'Start: 2026-12-01 | Due: 15 Dec 2026',
        whenToUse: 'Scheduling deadlines, streaks, age math, and audit logs.',
      },
    ],
    keyDefinitions: [
      { term: 'timedelta', definition: 'Represents a difference between two dates or times.' },
      { term: 'strftime / strptime', definition: 'Format datetime -> string (`strftime`) and parse string -> datetime (`strptime`).' },
    ],
    mainConcepts: ['date vs datetime', 'timedelta Math', 'ISO-8601 & strftime/strptime'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Easy',
        question: 'Parse `"2026-05-10"` with `date.fromisoformat()` and print the date 7 days later.',
        solution: 'from datetime import date, timedelta\nd = date.fromisoformat("2026-05-10")\nprint(d + timedelta(days=7))',
        explanation: '`timedelta(days=7)` adds one week safely across month boundaries.',
      },
      {
        type: 'Predict Output',
        difficulty: 'Easy',
        question: 'What type does subtracting two `date` objects return?',
        solution: 'timedelta',
        explanation: '`date2 - date1` evaluates to a `datetime.timedelta`.',
      },
    ],
  },
};
