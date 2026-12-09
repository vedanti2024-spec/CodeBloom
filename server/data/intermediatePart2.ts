import type { LessonSeed } from './lessonTypes.ts';

export const INTERMEDIATE_PART_2: LessonSeed[] = [
  {
    slug: 'encapsulation',
    moduleSlug: 'oop-python',
    moduleTitle: 'Object-Oriented Programming',
    title: 'Encapsulation',
    topicCategory: 'oop',
    orderIndex: 11,
    durationMinutes: 18,
    xpReward: 35,
    explanation:
      'Encapsulation protects an object’s internal state from accidental or invalid modification by hiding raw attributes (`_protected` or `__private`) behind validated methods and `@property` getters/setters.',
    realLifeExample:
      'A `Wallet` prevents setting `wallet.balance = -500` directly by routing changes through `.withdraw()` and `@property` validation.',
    codeExample: `class Wallet:\n    def __init__(self, balance=0):\n        self.__balance = max(0, balance)\n\n    @property\n    def balance(self):\n        return self.__balance\n\n    def withdraw(self, amount):\n        if amount > self.__balance:\n            raise ValueError("Insufficient funds")\n        self.__balance -= amount\n\nw = Wallet(200)\nw.withdraw(75)\nprint("Balance:", w.balance)`,
    expectedOutput: `Balance: 125`,
    stepByStep: [
      '`__balance` applies name mangling (`_Wallet__balance`) to guard internal state.',
      '`@property` exposes clean read-only `w.balance` access.',
    ],
    practicePrompt: 'Use `@property` on `Temperature(celsius)` and a setter raising `ValueError` if below `-273.15`.',
    practiceStarterCode: `class Temperature:\n    def __init__(self, c):\n        self._c = c\n`,
    practiceSolution: `class Temperature:\n    def __init__(self, c):\n        self.celsius = c\n    @property\n    def celsius(self):\n        return self._c\n    @celsius.setter\n    def celsius(self, value):\n        if value < -273.15:\n            raise ValueError("Below absolute zero")\n        self._c = value\nt = Temperature(25)\nprint(t.celsius)`,
    richContent: {
      learningObjectives: [
        'Protect object state using `_protected` conventions and `__private` name mangling.',
        'Validate attribute reads and writes cleanly using `@property` and `@prop.setter`.',
        'Avoid infinite recursion inside setters by storing values in `_backing` fields.',
      ],
      whyImportant:
        'Encapsulation guarantees objects stay valid (never negative balances or invalid states) without breaking clean attribute syntax.',
      detailedOverview: [
        'What is encapsulation? Encapsulation bundles data and the rules protecting that data inside a single class, preventing external code from putting an object into an illegal state (such as a negative age or bank balance).',
        'How does Python implement privacy? Python relies on conventions and smart properties rather than rigid `private` keywords: a single leading underscore `_balance` signals "internal/protected—do not touch from outside"; double leading underscore `__balance` triggers name mangling (`_ClassName__balance`) to avoid accidental subclass collisions.',
        'Why is `@property` so useful in Python? In Java/C++, developers write noisy `get_price()` and `set_price()` methods everywhere. In Python, you start with a plain attribute `self.price`, and later—if you need validation—wrap it with `@property` and `@price.setter` WITHOUT changing any caller code (`item.price = 50`)!',
      ],
      syntaxGuide: {
        syntax: `class Item:\n    def __init__(self, price):\n        self.price = price  # calls setter!\n\n    @property\n    def price(self):\n        return self._price\n\n    @price.setter\n    def price(self, val):\n        if val < 0:\n            raise ValueError("Price cannot be negative")\n        self._price = val`,
        structureNotes:
          'Notice `__init__` assigns `self.price = price` (not `self._price`), so validation runs even during construction.',
        breakdown: [
          { token: '_attr', meaning: 'Protected convention: intended for internal class/subclass use.' },
          { token: '__attr', meaning: 'Private name mangling: rewritten to `_ClassName__attr`.' },
          { token: '@property', meaning: 'Turns a getter method into a readable attribute.' },
          { token: '@name.setter', meaning: 'Validates assignments made to `obj.name = val`.' },
        ],
        variations: [
          'Read-only computed property: define `@property def area(self):` without a setter.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Validated @property Setter',
          levelLabel: 'Basic Understanding',
          code: `class Student:\n    def __init__(self, score):\n        self.score = score\n    @property\n    def score(self):\n        return self._score\n    @score.setter\n    def score(self, val):\n        if not (0 <= val <= 100):\n            raise ValueError("Score must be 0..100")\n        self._score = val\n\ns = Student(88)\nprint("Score:", s.score)`,
          expectedOutput: `Score: 88`,
          lineByLine: [
            '`Student(88)` triggers the `score.setter`, checking `0 <= 88 <= 100`.',
            'Reading `s.score` runs the `@property` getter seamlessly.',
          ],
        },
        {
          title: 'Example 2: Read-Only Computed Properties',
          levelLabel: 'Practical Application',
          code: `class Circle:\n    def __init__(self, radius):\n        self._radius = radius\n    @property\n    def area(self):\n        return round(3.14159 * self._radius ** 2, 2)\n\nc = Circle(5)\nprint("Area:", c.area)`,
          expectedOutput: `Area: 78.54`,
          lineByLine: [
            '`area` is computed on the fly without storing redundant data that could go stale.',
          ],
        },
        {
          title: 'Example 3: Encapsulated Rate-Limited Account',
          levelLabel: 'Real-World Scenario',
          code: `class PasswordGuard:\n    def __init__(self):\n        self.__attempts = 0\n    def record_failure(self):\n        self.__attempts += 1\n    @property\n    def is_locked(self):\n        return self.__attempts >= 3\n\ng = PasswordGuard()\ng.record_failure(); g.record_failure(); g.record_failure()\nprint("Locked?", g.is_locked)`,
          expectedOutput: `Locked? True`,
          lineByLine: [
            'Callers cannot reset `g.__attempts = 0` directly; state changes only via controlled methods.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Financial & Inventory Guards', description: 'Preventing negative stock counts or overdrafts.' },
        { title: 'Computed Domain Fields', description: 'Exposing `.full_name` or `.total_with_tax` as clean attributes.' },
      ],
      commonMistakes: [
        {
          title: 'Infinite Recursion Inside @property Setter',
          errorType: 'RecursionError',
          incorrectCode: `@score.setter\ndef score(self, val):\n    self.score = val  # calls setter endlessly!`,
          whyIncorrect: 'Assigning `self.score = val` inside the `score` setter invokes itself recursively.',
          correctedCode: `@score.setter\ndef score(self, val):\n    self._score = val`,
          explanation: 'Store the backing value in `self._score` (with an underscore).',
        },
      ],
      bestPractices: [
        'Use single underscore `_attr` for internal fields most of the time; reserve `__attr` for avoiding subclass name clashes.',
        'Validate invariants inside `__init__` and setters.',
      ],
      tipsAndTricks: [
        'Assign `self.score = val` inside `__init__` (not `self._score`) so your `@score.setter` validation automatically protects construction too!',
      ],
      warningsAndLimitations: [
        'Assigning `self.score = val` inside `@score.setter` causes an immediate `RecursionError`—write `self._score = val`.',
      ],
      exercises: [
        {
          type: 'Write Code',
          difficulty: 'Medium',
          question: 'Create `Product(price)` with a `@property` `price` and read-only `@property` `price_with_tax` (+10%).',
          codeTemplate: `class Product:\n    def __init__(self, price): self._price = price\n    @property\n    def price(self): return self._price`,
          hint: 'Add `@property def price_with_tax(self):`.',
          solution: `class Product:\n    def __init__(self, price): self._price = price\n    @property\n    def price(self): return self._price\n    @property\n    def price_with_tax(self): return round(self._price * 1.1, 2)\nprint(Product(100).price_with_tax)`,
          explanation: 'Computes `110.0` cleanly.',
        },
        {
          type: 'MCQ',
          difficulty: 'Easy',
          question: 'Why does Python store `__balance` as `_Wallet__balance` internally?',
          options: ['Encryption', 'Name mangling to reduce accidental attribute collisions in subclasses', 'Memory compression', 'Speed optimization'],
          correctOptionIndex: 1,
          hint: 'Think of protecting internal attributes across inheritance hierarchies.',
          solution: 'Name mangling to reduce accidental attribute collisions in subclasses',
          explanation: 'Double-underscore prefix invokes Python name mangling (`_ClassName__attr`).',
        },
      ],
      summary: {
        revisionNotes: [
          '`_attr` indicates internal/protected; `__attr` enables name mangling (`_Class__attr`).',
          '`@property` exposes computed/validated getters with plain `obj.attr` syntax.',
          'Always write to backing `self._attr` inside setters to avoid infinite recursion.',
        ],
        keySyntax: ['@property\ndef price(self): return self._price', '@price.setter\ndef price(self, v): ...'],
      },
    },
    quiz: [
      {
        prompt: 'Which decorator turns a getter method into an attribute-like property?',
        options: ['@getter', '@property', '@private', '@staticmethod'],
        correctOptionIndex: 1,
        explanation: '@property lets callers read obj.attr while executing validation logic behind the scenes.',
      },
      {
        prompt: 'Inside `@balance.setter`, what happens if you write `self.balance = val` instead of `self._balance = val`?',
        options: ['Works faster', 'Infinite RecursionError', 'Deletes balance', 'SyntaxError'],
        correctOptionIndex: 1,
        explanation: 'Writing `self.balance = val` invokes the setter again infinitely until `RecursionError`.',
      },
    ],
  },
  {
    slug: 'abstraction',
    moduleSlug: 'oop-python',
    moduleTitle: 'Object-Oriented Programming',
    title: 'Abstraction',
    topicCategory: 'oop',
    orderIndex: 12,
    durationMinutes: 16,
    xpReward: 35,
    explanation:
      'Abstraction hides complex implementation details behind a clean contract. Python’s `abc` module (`ABC` and `@abstractmethod`) enforces that subclasses implement required methods before they can be instantiated.',
    realLifeExample:
      'You drive a car using steering wheel and pedals (the abstract interface) without needing to understand fuel injection internals; `EmailNotifier` and `SmsNotifier` both implement `.send()`.',
    codeExample: `from abc import ABC, abstractmethod\n\nclass Notifier(ABC):\n    @abstractmethod\n    def send(self, msg):\n        pass\n\nclass EmailNotifier(Notifier):\n    def send(self, msg):\n        return f"Email sent: {msg}"\n\nprint(EmailNotifier().send("Lesson completed!"))`,
    expectedOutput: `Email sent: Lesson completed!`,
    stepByStep: [
      'Trying to instantiate `Notifier()` directly raises `TypeError`.',
      '`EmailNotifier` implements `send()`, satisfying the abstract contract.',
    ],
    practicePrompt: 'Define abstract class `Exporter(ABC)` with `@abstractmethod def export(self, data)` and subclass `JSONExporter`.',
    practiceStarterCode: `from abc import ABC, abstractmethod\n`,
    practiceSolution: `from abc import ABC, abstractmethod\nclass Exporter(ABC):\n    @abstractmethod\n    def export(self, data): pass\nclass JSONExporter(Exporter):\n    def export(self, data): return str(data)\nprint(JSONExporter().export({"ok": True}))`,
    richContent: {
      learningObjectives: [
        'Define clean plugin/service interfaces using `abc.ABC` and `@abstractmethod`.',
        'Combine abstract hooks with concrete shared methods (Template Method pattern).',
        'Understand how `ABC` catches missing overrides early at instantiation.',
      ],
      whyImportant:
        'Abstract base classes catch incomplete drivers/plugins at startup with a clear `TypeError` instead of crashing mid-request.',
      detailedOverview: [
        'What is abstraction? Abstraction defines WHAT an object can do without exposing HOW it does it internally. In Python, Abstract Base Classes (`abc.ABC`) declare mandatory method contracts for subclasses.',
        'Why do we need `ABC` if Python already has duck typing? In multi-developer teams or plugin systems, forgetting to implement `.connect()` or `.export()` in a new driver would only fail much later at runtime when called. With `@abstractmethod`, Python catches incomplete subclasses immediately at instantiation time (`TypeError`).',
        'How does `abc` work? Inherit from `ABC` and decorate required methods with `@abstractmethod`. Any subclass that leaves even one abstract method unimplemented cannot be instantiated.',
      ],
      syntaxGuide: {
        syntax: `from abc import ABC, abstractmethod\n\nclass Storage(ABC):\n    @abstractmethod\n    def save(self, key, data):\n        pass`,
        structureNotes:
          'An abstract class can ALSO contain concrete helper methods shared by every subclass.',
        breakdown: [
          { token: 'ABC', meaning: 'Base class marking a class as abstract.' },
          { token: '@abstractmethod', meaning: 'Forces every concrete subclass to override this method.' },
        ],
        variations: [
          'Combine `@property` with `@abstractmethod` for mandatory read-only properties.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Enforcing a Plugin Contract',
          levelLabel: 'Basic Understanding',
          code: `from abc import ABC, abstractmethod\n\nclass PaymentGateway(ABC):\n    @abstractmethod\n    def charge(self, amount): pass\n\nclass StripeGateway(PaymentGateway):\n    def charge(self, amount): return f"Charged {amount} via Stripe"\n\nprint(StripeGateway().charge(499))`,
          expectedOutput: `Charged 499 via Stripe`,
          lineByLine: [
            '`PaymentGateway` cannot be instantiated directly.',
            '`StripeGateway` implements `charge()` and works cleanly.',
          ],
        },
        {
          title: 'Example 2: Abstract + Concrete Shared Logic (Template Method)',
          levelLabel: 'Practical Application',
          code: `from abc import ABC, abstractmethod\n\nclass Report(ABC):\n    def generate(self):\n        return f"=== REPORT ===\\n{self.body()}"\n    @abstractmethod\n    def body(self): pass\n\nclass SalesReport(Report):\n    def body(self): return "Total Sales: 1200"\n\nprint(SalesReport().generate())`,
          expectedOutput: `=== REPORT ===\nTotal Sales: 1200`,
          lineByLine: [
            '`generate()` is shared concrete logic calling the abstract `body()` hook.',
          ],
        },
        {
          title: 'Example 3: Catching Incomplete Subclasses Early',
          levelLabel: 'Real-World Scenario',
          code: `from abc import ABC, abstractmethod\n\nclass Runner(ABC):\n    @abstractmethod\n    def run(self): pass\n\nclass BrokenRunner(Runner): pass\n\ntry:\n    BrokenRunner()\nexcept TypeError as e:\n    print("Blocked:", str(e).splitlines()[0])`,
          expectedOutput: `Blocked: Can't instantiate abstract class BrokenRunner without an implementation for abstract method 'run'`,
          lineByLine: [
            'Instantiating `BrokenRunner()` fails immediately with a clear `TypeError`.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Cloud Storage Adapters', description: 'Abstract `BlobStore` implemented by `S3Store`, `GCSStore`, and `LocalStore`.' },
        { title: 'Code Execution Sandboxes', description: 'Unified `SandboxRunner` implemented by `PistonRunner` and `Judge0Runner`.' },
      ],
      commonMistakes: [
        {
          title: 'Using @abstractmethod Without Inheriting from ABC',
          errorType: 'Logic Bug',
          incorrectCode: `from abc import abstractmethod\nclass Base:\n    @abstractmethod\n    def go(self): pass\nBase()  # succeeds unexpectedly!`,
          whyIncorrect: 'Without `ABC` (or `ABCMeta`), `@abstractmethod` is not enforced at instantiation.',
          correctedCode: `from abc import ABC, abstractmethod\nclass Base(ABC):\n    @abstractmethod\n    def go(self): pass`,
          explanation: 'Always inherit from `ABC`.',
        },
      ],
      bestPractices: [
        'Use `ABC` for plugin interfaces and shared template methods; use `typing.Protocol` when you want static structural typing without inheritance.',
      ],
      tipsAndTricks: [
        'Register third-party classes as virtual subclasses if needed using `MyABC.register(ExternalClass)`.',
      ],
      warningsAndLimitations: [
        'Using `@abstractmethod` without inheriting from `ABC` (or `metaclass=ABCMeta`) does NOT block instantiating the incomplete class!',
      ],
      exercises: [
        {
          type: 'Write Code',
          difficulty: 'Medium',
          question: 'Define abstract class `Greeter(ABC)` with `@abstractmethod def greet(self, name)` and concrete `HindiGreeter`.',
          codeTemplate: `from abc import ABC, abstractmethod\nclass Greeter(ABC):\n    @abstractmethod\n    def greet(self, name): pass`,
          hint: 'Subclass `Greeter` and return `f"Namaste, {name}!"`.',
          solution: `from abc import ABC, abstractmethod\nclass Greeter(ABC):\n    @abstractmethod\n    def greet(self, name): pass\nclass HindiGreeter(Greeter):\n    def greet(self, name): return f"Namaste, {name}!"\nprint(HindiGreeter().greet("Aarav"))`,
          explanation: 'Prints `Namaste, Aarav!`.',
        },
        {
          type: 'MCQ',
          difficulty: 'Easy',
          question: 'Which parent class enables enforcement of `@abstractmethod` in Python?',
          options: ['object', 'abc.ABC', 'typing.Any', 'BaseException'],
          correctOptionIndex: 1,
          hint: 'Imported `from abc import ABC`.',
          solution: 'abc.ABC',
          explanation: '`class Storage(ABC):` activates the `ABCMeta` metaclass enforcing `@abstractmethod`.',
        },
      ],
      summary: {
        revisionNotes: [
          'Inherit from `abc.ABC` and mark contract methods with `@abstractmethod`.',
          'Python forbids instantiating any subclass missing an abstract method (`TypeError`).',
          'Abstract classes can mix concrete shared helpers alongside `@abstractmethod` hooks.',
        ],
        keySyntax: ['from abc import ABC, abstractmethod', 'class Plugin(ABC):\n    @abstractmethod\n    def run(self): pass'],
      },
    },
    quiz: [
      {
        prompt: 'What happens if you try to instantiate an ABC that still has unimplemented abstract methods?',
        options: ['It works with None', 'Raises TypeError', 'Raises SyntaxError', 'Auto-generates pass'],
        correctOptionIndex: 1,
        explanation: 'Python raises TypeError when instantiating an abstract class with unimplemented abstract methods.',
      },
      {
        prompt: 'Can an `ABC` class also include normal implemented methods shared by subclasses?',
        options: ['No, all methods must be abstract', 'Yes, concrete shared methods are allowed alongside @abstractmethod', 'Only static methods', 'Only __init__'],
        correctOptionIndex: 1,
        explanation: 'Concrete shared methods work seamlessly in ABCs (Template Method pattern).',
      },
    ],
  },
  {
    slug: 'iterators',
    moduleSlug: 'iterators-generators',
    moduleTitle: 'Iterators, Generators & Decorators',
    title: 'Iterators',
    topicCategory: 'advanced_concepts',
    orderIndex: 13,
    durationMinutes: 18,
    xpReward: 35,
    explanation:
      'An iterator is an object representing a stream of data that yields one value at a time via `__next__()` and signals completion by raising `StopIteration`. Every `for` loop, comprehension, and `sum()` call in Python runs on this iterator protocol.',
    realLifeExample:
      'Reading a 1,000-page book one page at a time with a bookmark (`next()`), rather than photocopying all 1,000 pages onto your desk at once.',
    codeExample: `class Countdown:\n    def __init__(self, start):\n        self.cur = start\n    def __iter__(self):\n        return self\n    def __next__(self):\n        if self.cur <= 0:\n            raise StopIteration\n        val = self.cur\n        self.cur -= 1\n        return val\n\nprint(list(Countdown(4)))`,
    expectedOutput: `[4, 3, 2, 1]`,
    stepByStep: [
      '`__iter__` returns the iterator itself (`self`).',
      '`__next__` produces the next item or raises `StopIteration`.',
    ],
    practicePrompt: 'Use `iter([10, 20, 30])` and `next()` twice to print `10` and `20`.',
    practiceStarterCode: `it = iter([10, 20, 30])\n`,
    practiceSolution: `it = iter([10, 20, 30])\nprint(next(it))\nprint(next(it))`,
    richContent: {
      learningObjectives: [
        'Contrast reusable Iterables (`__iter__`) against stateful single-pass Iterators (`__iter__` + `__next__`).',
        'Step manually via `iter()` and `next(it, default)` and understand `StopIteration`.',
        'Compose lazy pipelines cleanly using `itertools.islice` and `itertools.chain`.',
      ],
      whyImportant:
        'Every `for` loop, file stream, and database cursor relies on Python’s iterator protocol for memory-efficient data traversal.',
      detailedOverview: [
        'What is the difference between an Iterable and an Iterator? An iterable (like `list`, `str`, `dict`, `range`) can be looped over multiple times because calling `iter(obj)` returns a fresh iterator. An iterator implements BOTH `__iter__()` and `__next__()` and remembers its current position—once exhausted, it cannot be rewound.',
        'Why do we need iterators? Iterators allow lazy evaluation—producing millions of values or streaming lines from a huge file one element at a time without loading everything into memory.',
        'How does a `for` loop work internally? `for x in seq:` first calls `it = iter(seq)`, then repeatedly calls `next(it)` until `StopIteration` is raised, catching `StopIteration` silently to exit the loop cleanly.',
      ],
      syntaxGuide: {
        syntax: `it = iter(iterable)\nval = next(it, default_if_done)\n\nclass MyIter:\n    def __iter__(self): return self\n    def __next__(self): raise StopIteration`,
        structureNotes:
          'Passing a second fallback argument to `next(it, None)` prevents `StopIteration` when manually stepping.',
        breakdown: [
          { token: '__iter__()', meaning: 'Returns an iterator object.' },
          { token: '__next__()', meaning: 'Returns next element or raises `StopIteration`.' },
          { token: 'StopIteration', meaning: 'Built-in signal telling loops the stream has finished.' },
        ],
        variations: [
          '`itertools` (`islice`, `chain`, `cycle`) builds memory-efficient iterator pipelines.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Manual Stepping with iter() and next()',
          levelLabel: 'Basic Understanding',
          code: `it = iter(["First", "Second"])\nprint(next(it))\nprint(next(it))\nprint(next(it, "End of stream"))`,
          expectedOutput: `First\nSecond\nEnd of stream`,
          lineByLine: [
            'Calls `next(it)` twice for `"First"` and `"Second"`.',
            'Third call supplies default `"End of stream"` so it does not raise `StopIteration`.',
          ],
        },
        {
          title: 'Example 2: Custom StepRange Iterator',
          levelLabel: 'Practical Application',
          code: `class EvenRange:\n    def __init__(self, limit):\n        self.cur = 0\n        self.limit = limit\n    def __iter__(self): return self\n    def __next__(self):\n        if self.cur > self.limit:\n            raise StopIteration\n        v = self.cur\n        self.cur += 2\n        return v\n\nprint(list(EvenRange(6)))`,
          expectedOutput: `[0, 2, 4, 6]`,
          lineByLine: [
            'Yields `0, 2, 4, 6` lazily without pre-allocating a list.',
          ],
        },
        {
          title: 'Example 3: Chaining Streams with itertools.islice',
          levelLabel: 'Real-World Scenario',
          code: `from itertools import islice, chain\n\nbatch1 = ["log1", "log2"]\nbatch2 = ["log3", "log4", "log5"]\ntop3 = list(islice(chain(batch1, batch2), 3))\nprint(top3)`,
          expectedOutput: `['log1', 'log2', 'log3']`,
          lineByLine: [
            '`chain` links iterables lazily and `islice(..., 3)` stops after 3 items without copying lists.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Database Cursor Pagination', description: 'Fetching rows in batches via iterator protocols.' },
        { title: 'File & Network Streaming', description: 'Reading chunks without exhausting server RAM.' },
      ],
      commonMistakes: [
        {
          title: 'Looping Over an Exhausted Iterator Twice',
          errorType: 'Logic Bug',
          incorrectCode: `z = zip([1, 2], ["a", "b"])\nprint(list(z))\nprint(list(z))  # empty []!`,
          whyIncorrect: '`zip()`, `map()`, `filter()`, and generators are single-use iterators!',
          correctedCode: `pairs = list(zip([1, 2], ["a", "b"]))\nprint(pairs)\nprint(pairs)`,
          explanation: 'Materialize into a `list` if you must iterate multiple times.',
        },
      ],
      bestPractices: [
        'Use generators (`yield`) instead of writing `__iter__`/`__next__` classes whenever possible—they are far shorter and cleaner.',
      ],
      tipsAndTricks: [
        'Pass a fallback default (`next(it, None)`) whenever manually pulling the next item without crashing on `StopIteration`.',
      ],
      warningsAndLimitations: [
        '`zip()`, `map()`, and `filter()` return single-pass iterators in Python 3—converting to `list(...)` a second time yields `[]`.',
      ],
      exercises: [
        {
          type: 'Predict Output',
          difficulty: 'Easy',
          question: 'What does `it = iter("AB"); next(it); print(list(it))` output?',
          hint: '`next(it)` advances past `"A"` first.',
          solution: `['B']`,
          explanation: '`next(it)` already consumed `"A"`, so `list(it)` consumes only the remaining `"B"`.',
        },
        {
          type: 'MCQ',
          difficulty: 'Medium',
          question: 'Which pair of dunder methods defines Python’s Iterator protocol?',
          options: ['__start__ and __end__', '__iter__ and __next__', '__enter__ and __exit__', '__getitem__ and __len__'],
          correctOptionIndex: 1,
          hint: 'One returns the iterator; one pulls the next value.',
          solution: '__iter__ and __next__',
          explanation: 'Iterators implement `__iter__()` (returning `self`) and `__next__()` (returning items or raising `StopIteration`).',
        },
      ],
      summary: {
        revisionNotes: [
          'Iterables (`list`, `str`) produce fresh iterators when passed to `iter()`.',
          'Iterators track state via `__next__()` and raise `StopIteration` when finished.',
          '`next(it, default)` avoids `StopIteration` at the end of a stream.',
        ],
        keySyntax: ['it = iter(seq)', 'next(it, None)', 'raise StopIteration'],
      },
    },
    quiz: [
      {
        prompt: 'Which exception signals that an iterator has no more elements?',
        options: ['IndexError', 'StopIteration', 'EOFError', 'EndLoopError'],
        correctOptionIndex: 1,
        explanation: 'next() raises StopIteration when exhausted; for-loops catch it automatically.',
      },
      {
        prompt: 'How do you prevent `StopIteration` if calling `next(it)` on a possibly empty iterator?',
        options: ['Use next(it, default_val)', 'Use prev(it)', 'Call it.reset()', 'Wrap in if it:'],
        correctOptionIndex: 0,
        explanation: 'Providing a second argument to `next(it, default)` returns that default safely when exhausted.',
      },
    ],
  },
  {
    slug: 'generators',
    moduleSlug: 'iterators-generators',
    moduleTitle: 'Iterators, Generators & Decorators',
    title: 'Generators',
    topicCategory: 'advanced_concepts',
    orderIndex: 14,
    durationMinutes: 18,
    xpReward: 40,
    explanation:
      'Generators create iterators effortlessly using `yield` instead of `return`. Each time `yield` runs, Python pauses the function, remembers all local variables, sends out one value, and resumes right where it stopped on the next request.',
    realLifeExample:
      'A ticket dispenser gives you ticket #1, waits until someone presses the button again, then gives #2—never printing 1,000,000 paper tickets upfront.',
    codeExample: `def fibonacci(limit):\n    a, b = 0, 1\n    for _ in range(limit):\n        yield a\n        a, b = b, a + b\n\nprint(list(fibonacci(7)))`,
    expectedOutput: `[0, 1, 1, 2, 3, 5, 8]`,
    stepByStep: [
      '`yield a` emits `a` and suspends execution.',
      'Local `a, b` stay intact between `next()` calls.',
    ],
    practicePrompt: 'Write a generator `even_gen(n)` yielding even numbers from `0` up to `n`.',
    practiceStarterCode: `def even_gen(n):\n    pass\n\nprint(list(even_gen(8)))`,
    practiceSolution: `def even_gen(n):\n    for i in range(0, n + 1, 2):\n        yield i\n\nprint(list(even_gen(8)))`,
    richContent: {
      learningObjectives: [
        'Write lazy `yield` generator functions that suspend and resume state cleanly.',
        'Use memory-efficient generator expressions `(expr for x in seq)` inside `sum()`, `any()`, and `all()`.',
        'Choose properly between `return list` vs `yield` streaming pipelines.',
      ],
      whyImportant:
        'Generators let you process millions of log lines or DB rows in constant `O(1)` memory without allocating giant lists.',
      detailedOverview: [
        'What is a generator? Any function containing `yield` becomes a generator function. Calling it does NOT run its body right away—it returns a generator object (an iterator). Each `next()` runs code up to the next `yield`.',
        'Why are generators essential in Python? Building a list of 10 million records can consume gigabytes of RAM and take seconds before returning the first item. A generator computes one item at a time in constant `O(1)` memory and yields the first item immediately.',
        'What are generator expressions? Replacing square brackets in a list comprehension with parentheses—`(x * x for x in range(1000))`—creates a lazy generator expression you can pass straight into `sum(...)`, `any(...)`, or `all(...)`.',
      ],
      syntaxGuide: {
        syntax: `def my_gen(n):\n    for i in range(n):\n        yield i * 2\n\n# Generator expression:\ntotal = sum(x * x for x in range(100))`,
        structureNotes:
          'When `sum(...)` receives a generator expression directly, you do not need double parentheses.',
        breakdown: [
          { token: 'yield value', meaning: 'Pauses generator and outputs `value`; resumes on next iteration.' },
          { token: 'yield from sub_gen', meaning: 'Delegates yielding directly to another iterable/generator.' },
          { token: '(expr for x in seq)', meaning: 'Lazy generator expression.' },
        ],
        variations: [
          'Infinite generators (`while True: yield n; n += 1`) work safely when consumed with `islice` or `break`.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Pausing and Resuming Execution',
          levelLabel: 'Basic Understanding',
          code: `def steps():\n    print("Step 1")\n    yield "A"\n    print("Step 2")\n    yield "B"\n\ng = steps()\nprint("Got:", next(g))\nprint("Got:", next(g))`,
          expectedOutput: `Step 1\nGot: A\nStep 2\nGot: B`,
          lineByLine: [
            'Notice `"Step 2"` does NOT print until the second `next(g)` call!',
          ],
        },
        {
          title: 'Example 2: Lazy Generator Expressions in sum() & any()',
          levelLabel: 'Practical Application',
          code: `scores = [72, 85, 91, 64]\nhas_top = any(s >= 90 for s in scores)\nsum_sq = sum(s * s for s in scores)\nprint("Any >= 90?", has_top, "| Sum squares:", sum_sq)`,
          expectedOutput: `Any >= 90? True | Sum squares: 24786`,
          lineByLine: [
            '`any(...)` stops early the moment `91 >= 90` is `True` without checking remaining items.',
          ],
        },
        {
          title: 'Example 3: Streaming Log Filter Pipeline',
          levelLabel: 'Real-World Scenario',
          code: `def filter_errors(lines):\n    for line in lines:\n        if line.startswith("ERROR:"):\n            yield line.replace("ERROR:", "").strip()\n\nlogs = ["INFO: boot", "ERROR: timeout", "INFO: ok", "ERROR: disk full"]\nfor err in filter_errors(logs):\n    print("Alert ->", err)`,
          expectedOutput: `Alert -> timeout\nAlert -> disk full`,
          lineByLine: [
            'Streams and cleans only error lines one at a time without creating intermediate lists.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'ETL Data Pipelines', description: 'Chaining lazy generator stages over gigabyte log/CSV streams.' },
        { title: 'Batch Chunking', description: 'Yielding slices of 100 items at a time for bulk DB inserts.' },
      ],
      commonMistakes: [
        {
          title: 'Measuring len() of a Generator',
          errorType: 'TypeError',
          incorrectCode: `g = (x for x in range(5))\nprint(len(g))`,
          whyIncorrect: 'Generators compute items lazily on demand and do not know their length upfront.',
          correctedCode: `g = (x for x in range(5))\nprint(sum(1 for _ in g))`,
          explanation: 'Convert to `list(g)` or count via iteration if length is required.',
        },
      ],
      bestPractices: [
        'Use generator expressions inside `sum()`, `min()`, `max()`, `any()`, and `all()`.',
        'Remember generators are single-pass—do not try to loop over the same generator variable twice.',
      ],
      tipsAndTricks: [
        'Use `yield from other_iterable` to flatten nested generator delegation cleanly in one line.',
      ],
      warningsAndLimitations: [
        'Generators do NOT support `len(g)` or `g[0]` indexing—convert with `list(g)` only if random access is needed.',
      ],
      exercises: [
        {
          type: 'Write Code',
          difficulty: 'Medium',
          question: 'Write `chunked(items, size)` yielding slices of length `size` from `items = [1,2,3,4,5]`.',
          codeTemplate: `def chunked(items, size):\n    for i in range(0, len(items), size):\n        yield items[i:i + size]`,
          hint: 'Slice `items[i:i + size]` inside `range(0, len(items), size)`.',
          solution: `def chunked(items, size):\n    for i in range(0, len(items), size):\n        yield items[i:i + size]\nprint(list(chunked([1, 2, 3, 4, 5], 2)))`,
          explanation: 'Yields `[[1, 2], [3, 4], [5]]`.',
        },
        {
          type: 'MCQ',
          difficulty: 'Easy',
          question: 'What happens immediately when you call a function containing `yield`, before calling `next()`?',
          options: ['The entire loop executes', 'It returns a paused generator object without running body lines yet', 'Raises StopIteration', 'Prints all values'],
          correctOptionIndex: 1,
          hint: 'Generators are lazy.',
          solution: 'It returns a paused generator object without running body lines yet',
          explanation: 'Calling a generator function returns the generator iterator suspended at the start.',
        },
      ],
      summary: {
        revisionNotes: [
          '`yield` pauses function execution, emits a value, and preserves local variables for the next step.',
          'Generator expressions `(expr for x in seq)` compute items lazily on demand.',
          'Generators run single-pass and do not support `len()` or indexing.',
        ],
        keySyntax: ['def gen(): yield value', 'total = sum(x * x for x in data)'],
      },
    },
    quiz: [
      {
        prompt: 'What is the primary memory advantage of generators over lists?',
        options: [
          'They compute values lazily one at a time',
          'They compress strings on disk',
          'They run on the GPU',
          'They store values as integers',
        ],
        correctOptionIndex: 0,
        explanation: 'Generators yield one element on demand without allocating the whole sequence in memory.',
      },
      {
        prompt: 'What happens if you run `for x in gen:` a SECOND time on the same generator object?',
        options: ['It restarts from index 0', 'It yields zero items because the generator is exhausted', 'Raises MemoryError', 'Doubles all values'],
        correctOptionIndex: 1,
        explanation: 'Generators are exhausted once consumed; call the generator function again for a fresh stream.',
      },
    ],
  },
  {
    slug: 'decorators',
    moduleSlug: 'iterators-generators',
    moduleTitle: 'Iterators, Generators & Decorators',
    title: 'Decorators',
    topicCategory: 'advanced_concepts',
    orderIndex: 15,
    durationMinutes: 20,
    xpReward: 40,
    explanation:
      'A decorator is a higher-order function that wraps another function to add cross-cutting behavior—such as logging, timing, caching, or auth checks—without editing the original function’s code, applied cleanly via `@decorator_name`.',
    realLifeExample:
      'Putting a gift box wrapper around a present: the gift inside stays untouched, while the wrapper adds presentation or a security seal.',
    codeExample: `from functools import wraps\n\ndef announce(fn):\n    @wraps(fn)\n    def wrapper(*args, **kwargs):\n        print(f"Calling {fn.__name__}...")\n        return fn(*args, **kwargs)\n    return wrapper\n\n@announce\ndef add(a, b):\n    return a + b\n\nprint(add(3, 5))`,
    expectedOutput: `Calling add...\n8`,
    stepByStep: [
      '`@announce` is syntactic sugar for `add = announce(add)`.',
      '`@wraps(fn)` preserves `add.__name__` and docstring.',
    ],
    practicePrompt: 'Write a decorator `@uppercase` that converts the string return value of a function to uppercase.',
    practiceStarterCode: `from functools import wraps\n\ndef uppercase(fn):\n    @wraps(fn)\n    def wrapper(*args, **kwargs):\n        pass\n    return wrapper\n`,
    practiceSolution: `from functools import wraps\n\ndef uppercase(fn):\n    @wraps(fn)\n    def wrapper(*args, **kwargs):\n        return fn(*args, **kwargs).upper()\n    return wrapper\n\n@uppercase\ndef greet(): return "hello"\nprint(greet())`,
    richContent: {
      learningObjectives: [
        'Wrap functions cleanly with higher-order decorators (`@dec`) accepting `*args, **kwargs`.',
        'Preserve original metadata (`__name__`, `__doc__`) using `@functools.wraps(fn)`.',
        'Apply built-in decorators like `@functools.lru_cache` for caching.',
      ],
      whyImportant:
        'Decorators let frameworks like Flask, FastAPI, Django, and pytest attach routing, auth checks, caching, and logging cleanly.',
      detailedOverview: [
        'What is a decorator? Because functions in Python are objects, a function can take another function as input, define an inner `wrapper(*args, **kwargs)` around it, and return that `wrapper`. Applying `@my_dec` above `def target():` automatically replaces `target` with `my_dec(target)`.',
        'Why do we need decorators? In web apps and APIs, dozens of endpoints need the exact same authentication check, timing log, or retry logic. Decorators keep those cross-cutting concerns in ONE place instead of copy-pasting them into every function.',
        'Why is `@functools.wraps(fn)` essential? Without `@wraps(fn)`, `target.__name__` becomes `"wrapper"`, breaking debuggers, docs, and framework routers.',
      ],
      syntaxGuide: {
        syntax: `from functools import wraps\n\ndef my_decorator(fn):\n    @wraps(fn)\n    def wrapper(*args, **kwargs):\n        # before call\n        res = fn(*args, **kwargs)\n        # after call\n        return res\n    return wrapper`,
        structureNotes:
          'Always forward `*args, **kwargs` and return `res` from `wrapper`, otherwise the decorated function stops returning values!',
        breakdown: [
          { token: '@decorator', meaning: 'Syntactic sugar for `fn = decorator(fn)`.' },
          { token: '@wraps(fn)', meaning: 'Copies `__name__`, `__doc__`, and signature metadata onto `wrapper`.' },
        ],
        variations: [
          'Stacking decorators: `@dec_a` above `@dec_b` applies `dec_a(dec_b(fn))`.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Function Execution Logger',
          levelLabel: 'Basic Understanding',
          code: `from functools import wraps\n\ndef trace(fn):\n    @wraps(fn)\n    def wrapper(*args, **kwargs):\n        res = fn(*args, **kwargs)\n        print(f"{fn.__name__}{args} -> {res}")\n        return res\n    return wrapper\n\n@trace\ndef multiply(a, b): return a * b\n\nmultiply(4, 7)`,
          expectedOutput: `multiply(4, 7) -> 28`,
          lineByLine: [
            '`wrapper` captures arguments, executes `fn`, logs the result, and returns `res`.',
          ],
        },
        {
          title: 'Example 2: Access Control Guard Decorator',
          levelLabel: 'Practical Application',
          code: `from functools import wraps\n\ndef require_admin(fn):\n    @wraps(fn)\n    def wrapper(user, *args, **kwargs):\n        if user.get("role") != "admin":\n            return "403 Forbidden"\n        return fn(user, *args, **kwargs)\n    return wrapper\n\n@require_admin\ndef delete_course(user, slug): return f"Deleted {slug}"\n\nprint(delete_course({"role": "student"}, "py"))\nprint(delete_course({"role": "admin"}, "py"))`,
          expectedOutput: `403 Forbidden\nDeleted py`,
          lineByLine: [
            'Checks `user["role"]` before invoking `delete_course`.',
          ],
        },
        {
          title: 'Example 3: Built-in @lru_cache Memoization',
          levelLabel: 'Real-World Scenario',
          code: `from functools import lru_cache\n\n@lru_cache(maxsize=64)\ndef fib(n):\n    return n if n < 2 else fib(n - 1) + fib(n - 2)\n\nprint("fib(25):", fib(25))\nprint(fib.cache_info())`,
          expectedOutput: `fib(25): 75025\nCacheInfo(hits=23, misses=26, maxsize=64, currsize=26)`,
          lineByLine: [
            '`@lru_cache` caches previously computed results so `fib(25)` finishes instantaneously.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Web Routing & Auth', description: 'Flask `@app.route`, Django `@login_required`, FastAPI dependencies.' },
        { title: 'Caching & Timing', description: '`@functools.lru_cache` and performance profiling decorators.' },
      ],
      commonMistakes: [
        {
          title: 'Forgetting return Inside wrapper',
          errorType: 'Logic Bug',
          incorrectCode: `def dec(fn):\n    def wrapper(*args, **kwargs):\n        fn(*args, **kwargs)  # missing return!\n    return wrapper`,
          whyIncorrect: 'The wrapped function silently returns `None` instead of the original result.',
          correctedCode: `def dec(fn):\n    def wrapper(*args, **kwargs):\n        return fn(*args, **kwargs)\n    return wrapper`,
          explanation: 'Always `return` the call result from `wrapper`.',
        },
      ],
      bestPractices: [
        'Always apply `@functools.wraps(fn)` inside every decorator wrapper.',
        'Accept `*args, **kwargs` so your decorator works on any function signature.',
      ],
      tipsAndTricks: [
        'Stacked decorators apply bottom-up: `@auth` above `@log` becomes `auth(log(handler))`.',
      ],
      warningsAndLimitations: [
        'Forgetting `return fn(*args, **kwargs)` inside `wrapper` makes every decorated function return `None` silently.',
      ],
      exercises: [
        {
          type: 'Write Code',
          difficulty: 'Medium',
          question: 'Write a `@double_result` decorator that multiplies a numeric function’s return value by `2`.',
          codeTemplate: `from functools import wraps\ndef double_result(fn):\n    @wraps(fn)\n    def wrapper(*args, **kwargs):\n        return fn(*args, **kwargs) * 2\n    return wrapper`,
          hint: 'Multiply `fn(*args, **kwargs)` by `2` and return it.',
          solution: `from functools import wraps\ndef double_result(fn):\n    @wraps(fn)\n    def wrapper(*args, **kwargs):\n        return fn(*args, **kwargs) * 2\n    return wrapper\n@double_result\ndef five(): return 5\nprint(five())`,
          explanation: 'Returns `10`.',
        },
        {
          type: 'MCQ',
          difficulty: 'Easy',
          question: 'Writing `@trace` directly above `def add(a, b):` is equivalent to:',
          options: ['trace = add(trace)', 'add = trace(add)', 'add(trace)', 'def trace(add):'],
          correctOptionIndex: 1,
          hint: 'The decorator receives the target function and returns the replacement.',
          solution: 'add = trace(add)',
          explanation: 'Decorator syntax `@trace` binds `add` to whatever `trace(add)` returns.',
        },
      ],
      summary: {
        revisionNotes: [
          '`@dec` above `def fn():` executes `fn = dec(fn)` at function definition time.',
          'Always forward `*args, **kwargs`, return the call result, and decorate the wrapper with `@wraps(fn)`.',
          'Standard library `@functools.lru_cache` memoizes pure function calls.',
        ],
        keySyntax: ['@wraps(fn)\ndef wrapper(*args, **kwargs):\n    return fn(*args, **kwargs)'],
      },
    },
    quiz: [
      {
        prompt: 'Why should decorators use `@functools.wraps(fn)` on the inner wrapper?',
        options: [
          'To preserve the wrapped function’s __name__ and docstring',
          'To make the function async',
          'To cache return values',
          'To prevent exceptions',
        ],
        correctOptionIndex: 0,
        explanation: '@wraps copies metadata like __name__ and __doc__ from fn onto wrapper.',
      },
      {
        prompt: 'If a decorator’s inner `wrapper` omits `return` before `fn(*args, **kwargs)`, what happens?',
        options: ['SyntaxError', 'The decorated function always returns None', 'Doubles execution time', 'Returns a tuple'],
        correctOptionIndex: 1,
        explanation: 'Calling `fn(...)` without `return` discards its value, leaving `wrapper` returning `None`.',
      },
    ],
  },
  {
    slug: 'regular-expressions',
    moduleSlug: 'files-and-errors',
    moduleTitle: 'Files, Exceptions & Regex',
    title: 'Regular Expressions',
    topicCategory: 'strings',
    orderIndex: 16,
    durationMinutes: 20,
    xpReward: 40,
    explanation:
      'Regular expressions (`re` module) let you search, validate, extract, and replace structured text patterns—like email addresses, order numbers, dates, or phone numbers—using concise pattern templates.',
    realLifeExample:
      'Validating whether a signup username only contains letters/digits/underscores or extracting every `#hashtag` from a social post.',
    codeExample: `import re\n\ntext = "Order #4821 shipped to user@codebloom.dev on 2026-12-03"\norder_id = re.search(r"#(\\d+)", text).group(1)\nemails = re.findall(r"[\\w.-]+@[\\w.-]+", text)\nprint("Order:", order_id)\nprint("Emails:", emails)`,
    expectedOutput: `Order: 4821\nEmails: ['user@codebloom.dev']`,
    stepByStep: [
      '`r"#(\\d+)"` captures digits immediately after `#`.',
      '`re.findall` returns a list of all email matches.',
    ],
    practicePrompt: 'Use `re.findall` to extract all 4-digit years from `"Python 1991, v3 in 2008, now 2026"`.',
    practiceStarterCode: `import re\ns = "Python 1991, v3 in 2008, now 2026"\n`,
    practiceSolution: `import re\ns = "Python 1991, v3 in 2008, now 2026"\nprint(re.findall(r"\\b\\d{4}\\b", s))`,
    richContent: {
      learningObjectives: [
        'Match, search, extract, and substitute patterns cleanly using Python’s `re` module.',
        'Always use raw strings `r"..."` and validate full inputs safely with `re.fullmatch()`.',
        'Guard against `None` matches before reading `.group()`.',
      ],
      whyImportant:
        'Regular expressions make input format validation, log extraction, and text cleanup fast and concise.',
      detailedOverview: [
        'What are regular expressions (regex)? A regex is a mini pattern-matching language supported by Python’s `re` module for describing text shapes rather than exact fixed strings.',
        'Why do we need regex? Plain `str.find()` can check for `"@"` in an email, but cannot easily verify `"letters followed by @ followed by domain.tld"` or extract every 4-digit year in one line.',
        'What are the key functions in `re`? `re.search(pat, text)` finds the first match anywhere; `re.fullmatch(pat, text)` checks whether the ENTIRE string matches (best for validation!); `re.findall(pat, text)` returns all matches; `re.sub(pat, repl, text)` replaces matches.',
      ],
      syntaxGuide: {
        syntax: `import re\nre.search(r"pattern", text)\nre.fullmatch(r"^[a-zA-Z0-9_]{3,20}$", username)\nre.findall(r"\\d+", text)\nre.sub(r"\\s+", " ", messy_text)`,
        structureNotes:
          'ALWAYS use raw strings `r"..."` for regex patterns so backslashes like `\\d` or `\\b` reach `re` intact.',
        breakdown: [
          { token: '\\d  \\w  \\s', meaning: 'Digit (`0-9`), Word char (`a-zA-Z0-9_`), Whitespace.' },
          { token: '+  *  ?', meaning: '1 or more, 0 or more, 0 or 1 repetition.' },
          { token: '{m,n}', meaning: 'Between `m` and `n` repetitions.' },
          { token: '(group)', meaning: 'Capturing group extracted via `match.group(1)`.' },
        ],
        variations: [
          'Compile patterns reused inside loops with `pat = re.compile(r"...")`.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Validating Usernames with fullmatch()',
          levelLabel: 'Basic Understanding',
          code: `import re\n\nfor name in ["aarav_py", "ab", "bad-user!"]:\n    ok = bool(re.fullmatch(r"[a-zA-Z0-9_]{3,16}", name))\n    print(name, "valid?", ok)`,
          expectedOutput: `aarav_py valid? True\nab valid? False\nbad-user! valid? False`,
          lineByLine: [
            '`fullmatch` requires the entire string—not just a substring—to match `3..16` word chars.',
          ],
        },
        {
          title: 'Example 2: Masking Sensitive Digits with re.sub()',
          levelLabel: 'Practical Application',
          code: `import re\n\nmsg = "Card 4111-2222-3333-4444 charged"\nmasked = re.sub(r"\\d{4}-\\d{4}-\\d{4}", "XXXX-XXXX-XXXX", msg)\nprint(masked)`,
          expectedOutput: `Card XXXX-XXXX-XXXX-4444 charged`,
          lineByLine: [
            'Replaces the first 12 digits with `XXXX` while keeping the last 4 visible.',
          ],
        },
        {
          title: 'Example 3: Parsing Key=Value Fields from Logs',
          levelLabel: 'Real-World Scenario',
          code: `import re\n\nlog = "2026-12-04 user=maya xp=120 status=200"\npairs = dict(re.findall(r"(\\w+)=(\\w+)", log))\nprint("Parsed:", pairs)`,
          expectedOutput: `Parsed: {'user': 'maya', 'xp': '120', 'status': '200'}`,
          lineByLine: [
            'Two capturing groups `(\\w+)=(\\w+)` cause `findall` to yield `(key, value)` tuples that `dict()` converts directly!',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Form & Password Validation', description: 'Checking emails, phone numbers, and username formats.' },
        { title: 'Log Redaction & Scraping', description: 'Masking tokens/PII or extracting structured prices/dates.' },
      ],
      commonMistakes: [
        {
          title: 'Not Checking for None Before Calling .group()',
          errorType: 'AttributeError',
          incorrectCode: `import re\nm = re.search(r"\\d+", "no numbers here")\nprint(m.group(0))  # crashes!`,
          whyIncorrect: 'When no match is found, `re.search` returns `None`.',
          correctedCode: `import re\nm = re.search(r"\\d+", "no numbers here")\nprint(m.group(0) if m else "No match")`,
          explanation: 'Always check `if m:` before reading `m.group(...)`.',
        },
      ],
      bestPractices: [
        'Use simple string methods (`"@" in s`, `.startswith()`) when regex is unnecessary; use `re` for true pattern matching.',
        'Always write patterns with raw strings `r"..."`.',
      ],
      tipsAndTricks: [
        'Use `re.fullmatch(pattern, text)` for validation so `"abc123!"` fails instead of matching `"abc123"` at the start.',
      ],
      warningsAndLimitations: [
        'Calling `.group(0)` directly on `re.search(...)` without checking `if match:` crashes with `AttributeError` when no match exists.',
      ],
      exercises: [
        {
          type: 'Write Code',
          difficulty: 'Medium',
          question: 'Extract all hashtags (like `#python`, `#ai`) from `"Learning #python and #ai at #CodeBloom"`.',
          codeTemplate: `import re\ntext = "Learning #python and #ai at #CodeBloom"\nprint(re.findall(r"____", text))`,
          hint: 'Match `#` followed by 1+ word characters `\\w+`.',
          solution: `import re\ntext = "Learning #python and #ai at #CodeBloom"\nprint(re.findall(r"#\\w+", text))`,
          explanation: 'Outputs `[\'#python\', \'#ai\', \'#CodeBloom\']`.',
        },
        {
          type: 'MCQ',
          difficulty: 'Easy',
          question: 'Which `re` function checks whether the ENTIRE string matches a pattern (ideal for username/zip validation)?',
          options: ['re.search()', 're.findall()', 're.fullmatch()', 're.sub()'],
          correctOptionIndex: 2,
          hint: 'Matches from index 0 cleanly to the end.',
          solution: 're.fullmatch()',
          explanation: '`re.fullmatch()` requires the whole string—not just a prefix—to match.',
        },
      ],
      summary: {
        revisionNotes: [
          'Always write regex literals with raw strings `r"..."`.',
          '`re.search` finds first substring; `re.fullmatch` validates the full string; `re.findall` extracts all matches; `re.sub` replaces.',
          'Check `if match:` before accessing `match.group(...)`.',
        ],
        keySyntax: ['re.fullmatch(r"[a-z0-9_]{3,16}", user)', 're.findall(r"#\\w+", text)'],
      },
    },
    quiz: [
      {
        prompt: 'Why do we prefix regex patterns with `r"..."` in Python?',
        options: [
          'To treat backslashes literally as raw strings',
          'To run regex faster in C',
          'To make matching case-insensitive',
          'To enable multiline mode',
        ],
        correctOptionIndex: 0,
        explanation: 'Raw strings prevent Python from interpreting \\d or \\b as string escape sequences.',
      },
      {
        prompt: 'What does `re.search(r"\\d+", "abc")` return?',
        options: ['"" (empty string)', 'None', 'Raises ValueError', '[]'],
        correctOptionIndex: 1,
        explanation: '`re.search()` returns `None` when no substring matches.',
      },
    ],
  },
  {
    slug: 'virtual-environments',
    moduleSlug: 'practical-python',
    moduleTitle: 'APIs, JSON & Tooling',
    title: 'Virtual Environments',
    topicCategory: 'tooling',
    orderIndex: 17,
    durationMinutes: 15,
    xpReward: 30,
    explanation:
      'A virtual environment (`python -m venv .venv`) gives every Python project its own isolated folder of installed packages, preventing version conflicts between projects and keeping your global Python clean.',
    realLifeExample:
      'Like giving each chemistry experiment its own clean set of beakers instead of mixing leftovers from last month’s project.',
    codeExample: `import sys\nprint("Active Python executable:", sys.executable)\nprint("Module search paths count:", len(sys.path))\n# CLI workflow:\n# python -m venv .venv\n# .venv\\Scripts\\activate  (Windows) or source .venv/bin/activate (Mac/Linux)\n# pip install requests`,
    expectedOutput: `Active Python executable: C:\\Python314\\python.exe\nModule search paths count: 6`,
    stepByStep: [
      '`sys.executable` shows which Python binary is running.',
      '`sys.prefix != sys.base_prefix` tells you whether a virtual environment is active.',
    ],
    practicePrompt: 'Inspect `sys.prefix` and `sys.base_prefix` to see whether a script is inside a venv.',
    practiceStarterCode: `import sys\nprint("In venv:", sys.prefix != sys.base_prefix)`,
    practiceSolution: `import sys\nprint("In venv:", sys.prefix != sys.base_prefix)`,
    richContent: {
      learningObjectives: [
        'Create and activate isolated per-project virtual environments using `python -m venv .venv`.',
        'Pin and reproduce dependencies cleanly with `pip freeze > requirements.txt` and `pip install -r`.',
        'Keep `.venv/` excluded from Git while tracking dependency manifests.',
      ],
      whyImportant:
        'Virtual environments stop library version conflicts from breaking unrelated projects or deployments.',
      detailedOverview: [
        'What is a virtual environment? A virtual environment (venv) is a lightweight self-contained folder (commonly named `.venv`) inside your project that holds its own `python` link and isolated `site-packages` directory.',
        'Why do we need virtual environments? Suppose Project A requires `django==4.2` while Project B requires `django==5.1`. Installing both globally breaks one of them. Virtual environments isolate each project’s dependencies cleanly.',
        'How does dependency management work in real teams? Activate your `.venv`, install libraries with `pip install <pkg>`, export pinned versions with `pip freeze > requirements.txt`, and never commit `.venv/` itself to Git—commit `requirements.txt` (or `pyproject.toml`) instead so teammates can recreate `.venv` identically.',
      ],
      syntaxGuide: {
        syntax: `# Terminal commands:\npython -m venv .venv\n# Windows PowerShell:\n.venv\\Scripts\\Activate.ps1\n# macOS / Linux:\nsource .venv/bin/activate\n# Save & restore dependencies:\npip freeze > requirements.txt\npip install -r requirements.txt`,
        structureNotes:
          'You only create `.venv` once per project, then activate it whenever working in a new terminal.',
        breakdown: [
          { token: 'python -m venv .venv', meaning: 'Creates isolated virtual environment in `.venv/`.' },
          { token: 'pip freeze > requirements.txt', meaning: 'Snapshots exact package versions.' },
          { token: 'deactivate', meaning: 'Exits the active virtual environment.' },
        ],
        variations: [
          'Modern tools like `uv` (`uv venv`, `uv pip install`) follow the same virtual-environment model at much higher speed.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Detecting an Active Virtual Environment in Python',
          levelLabel: 'Basic Understanding',
          code: `import sys\nin_venv = sys.prefix != sys.base_prefix\nprint("Inside virtual environment?", in_venv)\nprint("Has valid base prefix?", bool(sys.base_prefix))`,
          expectedOutput: `Inside virtual environment? False\nHas valid base prefix? True`,
          lineByLine: [
            'When a venv is active, `sys.prefix` points to `.venv` while `sys.base_prefix` points to the system Python.',
          ],
        },
        {
          title: 'Example 2: Inspecting Installed Module Search Paths',
          levelLabel: 'Practical Application',
          code: `import sys\nprint("First search path:", sys.path[0] or "<current directory>")\nprint("Search paths non-empty?", len(sys.path) > 0)`,
          expectedOutput: `First search path: <current directory>\nSearch paths non-empty? True`,
          lineByLine: [
            '`sys.path` lists the exact directories Python checks when resolving `import ...`.',
          ],
        },
        {
          title: 'Example 3: Generating and Checking Clean requirements.txt Entries',
          levelLabel: 'Real-World Scenario',
          code: `pinned_deps = ["fastapi==0.115.0", "pydantic==2.9.2", "uvicorn==0.30.6"]\nmanifest = "\\n".join(pinned_deps)\nprint("=== requirements.txt ===")\nprint(manifest)\nprint("Pinned packages count:", len(manifest.splitlines()))`,
          expectedOutput: `=== requirements.txt ===\nfastapi==0.115.0\npydantic==2.9.2\nuvicorn==0.30.6\nPinned packages count: 3`,
          lineByLine: [
            'Pinning exact `==` versions guarantees teammates and CI servers install identical dependencies.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Reproducible Cloud Deployments', description: 'Docker builds and CI servers install from `requirements.txt` inside clean venvs.' },
      ],
      commonMistakes: [
        {
          title: 'Committing .venv/ Folder to Git',
          errorType: 'Workflow Issue',
          incorrectCode: `git add .  # accidentally uploads thousands of .venv files!`,
          whyIncorrect: '`.venv` contains OS-specific binaries and thousands of third-party files.',
          correctedCode: `# Add .venv/ to .gitignore and commit requirements.txt instead`,
          explanation: 'Always ignore `.venv/` in `.gitignore`.',
        },
      ],
      bestPractices: [
        'Create a dedicated `.venv` for every new Python project before running `pip install`.',
        'Keep `requirements.txt` or `pyproject.toml` up to date.',
      ],
      tipsAndTricks: [
        'In PowerShell or bash, `python -m pip install ...` ensures packages always install into the exact `python` interpreter you are running.',
      ],
      warningsAndLimitations: [
        'Never commit `.venv/` to Git; add `.venv/` to `.gitignore` and commit `requirements.txt` or `pyproject.toml`.',
      ],
      exercises: [
        {
          type: 'Understanding',
          difficulty: 'Easy',
          question: 'Why should you commit `requirements.txt` instead of `.venv/`?',
          hint: 'Think portability vs OS-specific binary copies.',
          solution: '`requirements.txt` is tiny, cross-platform, and lets any machine install the exact package versions cleanly.',
          explanation: '`.venv/` contains thousands of platform-specific files.',
        },
        {
          type: 'MCQ',
          difficulty: 'Easy',
          question: 'How does Python detect at runtime whether a virtual environment is active?',
          options: ['os.name == "venv"', 'sys.prefix != sys.base_prefix', 'len(sys.path) == 1', 'import venv succeeds'],
          correctOptionIndex: 1,
          hint: 'Compare active prefix vs base installation prefix.',
          solution: 'sys.prefix != sys.base_prefix',
          explanation: 'Inside an active venv, `sys.prefix` points to `.venv` while `sys.base_prefix` points to the global interpreter.',
        },
      ],
      summary: {
        revisionNotes: [
          'Create isolated environments per project via `python -m venv .venv`.',
          'Activate before `pip install` so packages never pollute global Python.',
          'Commit `requirements.txt` (never `.venv/`) so teammates reproduce exact versions.',
        ],
        keySyntax: ['python -m venv .venv', 'pip install -r requirements.txt'],
      },
    },
    quiz: [
      {
        prompt: 'Which command creates a built-in Python virtual environment named `.venv`?',
        options: ['python -m venv .venv', 'pip create .venv', 'python install venv', 'venv init .venv'],
        correctOptionIndex: 0,
        explanation: 'The standard library venv module creates isolated environments via python -m venv .venv.',
      },
      {
        prompt: 'Which file should be excluded from Git using `.gitignore`?',
        options: ['requirements.txt', 'README.md', '.venv/', 'app.py'],
        correctOptionIndex: 2,
        explanation: '`.venv/` is large and machine-specific; ignore it and share `requirements.txt` instead.',
      },
    ],
  },
  {
    slug: 'working-with-apis',
    moduleSlug: 'practical-python',
    moduleTitle: 'APIs, JSON & Tooling',
    title: 'Working with APIs',
    topicCategory: 'apis',
    orderIndex: 18,
    durationMinutes: 20,
    xpReward: 40,
    explanation:
      'Web APIs allow Python programs to fetch or send live data over HTTP (`GET`, `POST`, `PUT`, `DELETE`). Always encode query parameters safely (`urllib.parse.urlencode`), pass timeouts, check HTTP status codes, and handle network errors cleanly.',
    realLifeExample:
      'CodeBloom’s AI Tutor and Python Sandbox communicate over HTTP JSON APIs between the browser, Express backend, and Gemini/Piston servers.',
    codeExample: `from urllib.parse import urlencode\n\nbase_url = "https://api.example.com/courses"\nparams = urlencode({"level": "beginner", "lang": "en"})\nfull_url = f"{base_url}?{params}"\nprint("Prepared GET request:", full_url)`,
    expectedOutput: `Prepared GET request: https://api.example.com/courses?level=beginner&lang=en`,
    stepByStep: [
      '`urlencode` escapes special characters like spaces or `&` cleanly.',
      'Combines base URL and encoded query parameters safely.',
    ],
    practicePrompt: 'Build an encoded query URL for `https://api.weather.dev/v1` with `city="New Delhi"` and `units="metric"`.',
    practiceStarterCode: `from urllib.parse import urlencode\n`,
    practiceSolution: `from urllib.parse import urlencode\nprint("https://api.weather.dev/v1?" + urlencode({"city": "New Delhi", "units": "metric"}))`,
    richContent: {
      learningObjectives: [
        'Encode URL query strings safely using `urllib.parse.urlencode()`.',
        'Choose proper HTTP verbs (`GET`, `POST`, `PUT`/`PATCH`, `DELETE`) and interpret 2xx/4xx/5xx status codes.',
        'Always pass `timeout=` and keep API secrets in environment variables.',
      ],
      whyImportant:
        'Almost every real Python backend or AI app interacts with external HTTP APIs that require safe timeouts, error checking, and key hygiene.',
      detailedOverview: [
        'What is a Web API? An Application Programming Interface (API) over HTTP lets two separate programs talk using standardized requests (`GET` to read, `POST` to create, `PATCH`/`PUT` to update, `DELETE` to remove) and structured JSON responses.',
        'How do we call APIs in Python? Python’s built-in `urllib.request` + `urllib.parse` works with zero external packages, while the third-party `requests` or `httpx` library offers a cleaner ergonomic API.',
        'What are the critical reliability & security rules? 1) ALWAYS pass a `timeout=` (e.g., 10 seconds) so a hung server cannot freeze your program forever; 2) Check status codes (`200` OK, `201` Created vs `401` Unauthorized, `404` Not Found, `500` Server Error); 3) Never hardcode API keys in code—read them from environment variables (`os.environ`).',
      ],
      syntaxGuide: {
        syntax: `from urllib.parse import urlencode, urlparse\n# Query string encoding:\nurl = f"https://api.example.com/search?{urlencode({'q': 'python 3'})}"\n# With requests (pip install requests):\n# resp = requests.get(url, headers={"Authorization": f"Bearer {token}"}, timeout=10)\n# resp.raise_for_status()`,
        structureNotes:
          'Never build URL query strings with manual `f"?city={city}"` when `city` might contain spaces or `&`—use `urlencode()`.',
        breakdown: [
          { token: 'GET / POST', meaning: 'HTTP methods to retrieve vs submit data.' },
          { token: 'Status 2xx / 4xx / 5xx', meaning: 'Success / Client error / Server error categories.' },
          { token: 'urlencode(dict)', meaning: 'Percent-encodes query parameters safely.' },
        ],
        variations: [
          'Parsing URLs cleanly with `urllib.parse.urlparse(url)` to inspect `.netloc` and `.path`.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Safe Query String Encoding & URL Parsing',
          levelLabel: 'Basic Understanding',
          code: `from urllib.parse import urlencode, urlparse\n\nquery = urlencode({"topic": "python basics", "limit": 10})\nurl = f"https://api.codebloom.dev/lessons?{query}"\nparsed = urlparse(url)\nprint("URL:", url)\nprint("Host:", parsed.netloc, "| Path:", parsed.path)`,
          expectedOutput: `URL: https://api.codebloom.dev/lessons?topic=python+basics&limit=10\nHost: api.codebloom.dev | Path: /lessons`,
          lineByLine: [
            '`urlencode` converts `"python basics"` into `"python+basics"`.',
            '`urlparse` splits host and path reliably.',
          ],
        },
        {
          title: 'Example 2: Handling HTTP Status Codes Cleanly',
          levelLabel: 'Practical Application',
          code: `def interpret_status(code):\n    if 200 <= code < 300: return "Success"\n    if code == 401: return "Authentication Required"\n    if code == 404: return "Resource Not Found"\n    if code >= 500: return "Upstream Server Error"\n    return f"HTTP {code}"\n\nfor c in [200, 401, 404, 503]:\n    print(c, "->", interpret_status(c))`,
          expectedOutput: `200 -> Success\n401 -> Authentication Required\n404 -> Resource Not Found\n503 -> Upstream Server Error`,
          lineByLine: [
            'Maps HTTP status code ranges to clear actionable messages.',
          ],
        },
        {
          title: 'Example 3: Building an Authenticated API Request Helper',
          levelLabel: 'Real-World Scenario',
          code: `import json\n\ndef build_api_request(endpoint, payload, api_key):\n    return {\n        "url": f"https://api.codebloom.dev{endpoint}",\n        "headers": {"Content-Type": "application/json", "Authorization": f"Bearer {api_key}"},\n        "body": json.dumps(payload),\n        "timeout": 10,\n    }\n\nreq = build_api_request("/v1/run", {"lang": "python"}, "SECRET_FROM_ENV")\nprint("Target:", req["url"], "| Timeout:", req["timeout"])`,
          expectedOutput: `Target: https://api.codebloom.dev/v1/run | Timeout: 10`,
          lineByLine: [
            'Demonstrates proper `Content-Type`, Bearer auth header, serialized JSON body, and explicit timeout.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Weather, Payment & AI APIs', description: 'Integrating Stripe, Gemini, or GitHub REST endpoints safely.' },
      ],
      commonMistakes: [
        {
          title: 'Omitting timeout= on HTTP Calls',
          errorType: 'Reliability Bug',
          incorrectCode: `requests.get("https://slow.api.test/data")  # can hang forever!`,
          whyIncorrect: 'Without a timeout, a dropped TCP packet can block your worker thread indefinitely.',
          correctedCode: `# Always specify timeout in seconds:\n# requests.get("https://slow.api.test/data", timeout=10)\nprint("Timeout configured: 10s")`,
          explanation: 'Always pass `timeout=10` (or similar bound) on every outbound HTTP call.',
        },
      ],
      bestPractices: [
        'Store API keys in environment variables (`os.getenv("API_KEY")`), never in source code.',
        'Always validate `status_code` and parse JSON inside `try/except`.',
      ],
      tipsAndTricks: [
        'Pass query dictionaries as `params={...}` (or `urlencode`) instead of manual string interpolation so spaces and `&` escape automatically.',
      ],
      warningsAndLimitations: [
        'Never call external HTTP APIs without a bounded `timeout=`—hung TCP sockets can stall servers indefinitely.',
      ],
      comparisonTable: {
        title: 'Common HTTP Methods & Status Codes',
        headers: ['HTTP Concept', 'Meaning / Use Case', 'Expected Codes'],
        rows: [
          ['GET', 'Read resource without side effects', '200 OK, 404 Not Found'],
          ['POST', 'Create a resource or trigger action', '201 Created, 400 Bad Request'],
          ['PUT / PATCH', 'Replace / partially update a resource', '200 OK, 404 Not Found'],
          ['DELETE', 'Remove a resource', '200 OK, 204 No Content'],
          ['401 / 403 / 429', 'Auth missing / Forbidden / Rate-limited', 'Handle auth or backoff'],
        ],
      },
      exercises: [
        {
          type: 'Understanding',
          difficulty: 'Easy',
          question: 'What is the difference between HTTP `401` and `404`?',
          hint: 'One is authentication failure; one is missing path.',
          solution: '`401 Unauthorized` means missing/invalid authentication; `404 Not Found` means the requested URL/resource does not exist.',
          explanation: 'Distinguishing status codes helps API clients show exact error feedback.',
        },
        {
          type: 'MCQ',
          difficulty: 'Medium',
          question: 'Why must outbound HTTP calls ALWAYS pass `timeout=10`?',
          options: ['Makes server return XML', 'Prevents hung connections from blocking forever', 'Encrypts TLS packets', 'Caches GET requests automatically'],
          correctOptionIndex: 1,
          hint: 'Defaults in some clients wait indefinitely.',
          solution: 'Prevents hung connections from blocking forever',
          explanation: 'Without a timeout, slow or stalled upstream servers hang the calling thread indefinitely.',
        },
      ],
      summary: {
        revisionNotes: [
          'Encode query parameters via `urlencode()` instead of manual string concatenation.',
          'Check HTTP status codes (`2xx` vs `4xx` vs `5xx`) and always set a `timeout`.',
          'Load tokens from `os.getenv(...)`—never commit API keys to code.',
        ],
        keySyntax: ['urlencode({"q": "python basics"})', 'requests.get(url, timeout=10)'],
      },
    },
    quiz: [
      {
        prompt: 'Which HTTP status code indicates a successful GET request?',
        options: ['200', '301', '404', '500'],
        correctOptionIndex: 0,
        explanation: '200 OK indicates the request succeeded.',
      },
      {
        prompt: 'Where should third-party API secret tokens be stored in Python projects?',
        options: ['Hardcoded inside main.py', 'Environment variables (os.getenv)', 'Public JSON inside frontend', 'URL query paths'],
        correctOptionIndex: 1,
        explanation: 'Server-side environment variables keep credentials out of version control and client bundles.',
      },
    ],
  },
  {
    slug: 'json-handling',
    moduleSlug: 'practical-python',
    moduleTitle: 'APIs, JSON & Tooling',
    title: 'JSON Handling',
    topicCategory: 'apis',
    orderIndex: 19,
    durationMinutes: 16,
    xpReward: 35,
    explanation:
      'JSON (JavaScript Object Notation) is the universal text format for APIs, databases, and configuration files. Python’s built-in `json` module serializes Python objects to JSON strings (`json.dumps`) and parses JSON strings back into Python dicts/lists (`json.loads`).',
    realLifeExample:
      'Saving user settings to `config.json` or decoding weather data returned by a web API.',
    codeExample: `import json\n\nuser = {"username": "coder1", "xp": 650, "badges": ["Beginner", "Loops"]}\npayload = json.dumps(user, indent=2)\nprint(payload)\n\nparsed = json.loads(payload)\nprint("Loaded XP:", parsed["xp"])`,
    expectedOutput: `{\n  "username": "coder1",\n  "xp": 650,\n  "badges": [\n    "Beginner",\n    "Loops"\n  ]\n}\nLoaded XP: 650`,
    stepByStep: [
      '`json.dumps(obj, indent=2)` converts Python dict/list to formatted JSON text.',
      '`json.loads(text)` parses JSON text back into a Python dictionary.',
    ],
    practicePrompt: 'Parse `raw = \'{"course": "Python", "lessons": 20}\'` with `json.loads` and print `course`.',
    practiceStarterCode: `import json\nraw = '{"course": "Python", "lessons": 20}'\n`,
    practiceSolution: `import json\nraw = '{"course": "Python", "lessons": 20}'\ndata = json.loads(raw)\nprint(data["course"])`,
    richContent: {
      learningObjectives: [
        'Serialize Python objects with `json.dumps()`/`dump()` and parse JSON with `json.loads()`/`load()`.',
        'Map JSON types (`true`/`false`/`null`/object/array) cleanly to Python equivalents.',
        'Catch `json.JSONDecodeError` safely when parsing external strings.',
      ],
      whyImportant:
        'JSON is the universal data format for web APIs, configuration manifests, and database documents.',
      detailedOverview: [
        'What is JSON? JSON is a lightweight, language-independent text format made of objects (`{...}`), arrays (`[...]`), strings (`"..."`), numbers, booleans (`true`/`false`), and `null`.',
        'How do Python types map to JSON? `dict -> object`, `list/tuple -> array`, `str -> string`, `int/float -> number`, `True/False -> true/false`, `None -> null`. Note that Python `set` and `datetime` are NOT natively JSON-serializable unless converted first.',
        'Remember the `"s"` naming trick: `loads` / `dumps` work with **s**trings (`str`), whereas `load` / `dump` read from or write directly to open file streams!',
      ],
      syntaxGuide: {
        syntax: `import json\ntext = json.dumps(py_obj, indent=2)\npy_obj = json.loads(text)\n# Files: json.dump(py_obj, file_obj) / json.load(file_obj)`,
        structureNotes:
          'JSON strictly requires double quotes `"key"` around keys and strings, and forbids trailing commas.',
        breakdown: [
          { token: 'json.dumps(obj)', meaning: 'Serializes Python object to JSON string.' },
          { token: 'json.loads(str)', meaning: 'Parses JSON string into Python object.' },
          { token: 'json.JSONDecodeError', meaning: 'Exception raised when JSON syntax is malformed.' },
        ],
        variations: [
          'Using `default=str` in `json.dumps(obj, default=str)` converts `datetime` or `Path` objects safely.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Python Types to JSON & Back',
          levelLabel: 'Basic Understanding',
          code: `import json\nrecord = {"active": True, "note": None, "scores": [10, 20]}\nj = json.dumps(record)\nprint("JSON:", j)\nprint("Back:", json.loads(j))`,
          expectedOutput: `JSON: {"active": true, "note": null, "scores": [10, 20]}\nBack: {'active': True, 'note': None, 'scores': [10, 20]}`,
          lineByLine: [
            'Notice Python `True` / `None` become lowercase JSON `true` / `null` and round-trip back cleanly.',
          ],
        },
        {
          title: 'Example 2: Safely Handling Invalid JSON',
          levelLabel: 'Practical Application',
          code: `import json\nbad_json = "{'name': 'Asha'}"  # invalid single quotes\ntry:\n    json.loads(bad_json)\nexcept json.JSONDecodeError as err:\n    print("Invalid JSON caught:", err.msg)`,
          expectedOutput: `Invalid JSON caught: Expecting property name enclosed in double quotes`,
          lineByLine: [
            'Catches `json.JSONDecodeError` instead of crashing on malformed API/user data.',
          ],
        },
        {
          title: 'Example 3: Parsing Nested API Payload',
          levelLabel: 'Real-World Scenario',
          code: `import json\nresp = '{"user": {"name": "Diya"}, "courses": [{"title": "Basics", "pct": 100}]}'\ndata = json.loads(resp)\nprint(data["user"]["name"], "completed", data["courses"][0]["title"])`,
          expectedOutput: `Diya completed Basics`,
          lineByLine: [
            'Navigates nested dictionary keys and list indices after `json.loads()`.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'REST APIs & Configs', description: '`package.json`, `tsconfig.json`, and all modern JSON APIs.' },
      ],
      commonMistakes: [
        {
          title: 'Using Single Quotes in Raw JSON Strings',
          errorType: 'JSONDecodeError',
          incorrectCode: `import json\njson.loads("{'a': 1}")`,
          whyIncorrect: 'JSON specification mandates double quotes `"` for keys and string values.',
          correctedCode: `import json\nprint(json.loads('{"a": 1}'))`,
          explanation: 'Wrap the JSON string in single quotes in Python so inner JSON uses double quotes.',
        },
      ],
      bestPractices: [
        'Always wrap `json.loads()` on untrusted input inside `try / except json.JSONDecodeError:`.',
        'Use `indent=2` when saving human-readable config files.',
      ],
      tipsAndTricks: [
        'Remember the `"s"` rule: `loads`/`dumps` = String; `load`/`dump` = open File stream.',
      ],
      warningsAndLimitations: [
        'Python `set` and `datetime` raise `TypeError` in `json.dumps()` unless converted (`list(...)`, `.isoformat()`, or `default=str`).',
      ],
      exercises: [
        {
          type: 'Write Code',
          difficulty: 'Medium',
          question: 'Serialize `{"app": "CodeBloom", "tags": ["py", "ai"]}` into compact JSON without extra spaces (`separators=(",", ":")`).',
          codeTemplate: `import json\nprint(json.dumps({"app": "CodeBloom", "tags": ["py", "ai"]}, separators=____))`,
          hint: 'Pass `separators=(",", ":")`.',
          solution: `import json\nprint(json.dumps({"app": "CodeBloom", "tags": ["py", "ai"]}, separators=(",", ":")))`,
          explanation: 'Produces compact `{"app":"CodeBloom","tags":["py","ai"]}`.',
        },
        {
          type: 'MCQ',
          difficulty: 'Easy',
          question: 'What does JSON `null` convert into when parsed with `json.loads()` in Python?',
          options: ['0', 'False', 'None', '""'],
          correctOptionIndex: 2,
          hint: 'Python’s null object.',
          solution: 'None',
          explanation: 'JSON `null` maps directly to Python `None`.',
        },
      ],
      summary: {
        revisionNotes: [
          '`json.dumps` / `json.loads` convert between Python objects and JSON strings.',
          '`json.dump` / `json.load` write/read directly with open file streams.',
          'Guard untrusted JSON parsing with `except json.JSONDecodeError`.',
        ],
        keySyntax: ['text = json.dumps(obj, indent=2)', 'data = json.loads(raw_text)'],
      },
    },
    quiz: [
      {
        prompt: 'What is the difference between `json.loads` and `json.load`?',
        options: [
          'loads parses a string; load reads from a file-like object',
          'load is faster for strings',
          'loads writes JSON files',
          'They are identical',
        ],
        correctOptionIndex: 0,
        explanation: 'The "s" in loads/dumps stands for string.',
      },
      {
        prompt: 'Which exception is raised when passing malformed JSON syntax to `json.loads()`?',
        options: ['KeyError', 'json.JSONDecodeError', 'IndexError', 'ImportError'],
        correctOptionIndex: 1,
        explanation: '`json.JSONDecodeError` (a subclass of `ValueError`) signals invalid JSON syntax.',
      },
    ],
  },
  {
    slug: 'intermediate-projects',
    moduleSlug: 'practical-python',
    moduleTitle: 'APIs, JSON & Tooling',
    title: 'Intermediate Projects Workshop',
    topicCategory: 'problem_solving',
    orderIndex: 20,
    durationMinutes: 25,
    xpReward: 50,
    explanation:
      'Intermediate Python projects combine OOP, comprehensions, validation with exceptions, JSON serialization, and clean separation between domain logic and I/O into real multi-feature applications.',
    realLifeExample:
      'Building an `ExpenseLedger` engine that validates amounts, categorizes expenses, exports JSON reports, and works equally well in a CLI, web backend, or unit test suite.',
    codeExample: `class ExpenseLedger:\n    def __init__(self):\n        self.items = []\n\n    def add(self, title, category, amount):\n        if amount <= 0:\n            raise ValueError("Amount must be positive")\n        self.items.append({"title": title, "category": category, "amount": amount})\n\n    def total_by_category(self):\n        summary = {}\n        for item in self.items:\n            cat = item["category"]\n            summary[cat] = summary.get(cat, 0) + item["amount"]\n        return summary\n\nledger = ExpenseLedger()\nledger.add("Python Book", "Learning", 450)\nledger.add("Coffee", "Food", 120)\nprint(ledger.total_by_category())`,
    expectedOutput: `{'Learning': 450, 'Food': 120}`,
    stepByStep: [
      '`add()` validates positive amounts before storing.',
      '`total_by_category()` aggregates spending cleanly per category.',
    ],
    practicePrompt: 'Add a `grand_total()` method to `ExpenseLedger` and print it.',
    practiceStarterCode: `class ExpenseLedger:\n    def __init__(self): self.items = []\n    def add(self, title, amount): self.items.append((title, amount))\n`,
    practiceSolution: `class ExpenseLedger:\n    def __init__(self): self.items = []\n    def add(self, title, amount): self.items.append((title, amount))\n    def grand_total(self): return sum(a for _, a in self.items)\n\nl = ExpenseLedger()\nl.add("Book", 450)\nl.add("Pen", 50)\nprint(l.grand_total())`,
    richContent: {
      learningObjectives: [
        'Combine OOP classes, input validation, comprehensions, regex, and JSON export into cohesive mini-applications.',
        'Separate pure domain logic from CLI `input()` / HTTP transport I/O so code is unit-testable.',
        'Validate business invariants with `ValueError` and self-tests (`assert`).',
      ],
      whyImportant:
        'Clean modular architecture lets your core Python logic scale smoothly from a quick script to a FastAPI service or full test suite.',
      detailedOverview: [
        'How do Intermediate concepts work together in real software? Small scripts put everything in global variables and `print()`/`input()` calls. Real applications separate **Data Models / Domain Logic** (classes + validation + JSON serialization) from **User Interface / API Transport**.',
        'Why does separation matter? When your `ExpenseLedger` or `ContactBook` returns values and raises `ValueError` instead of calling `input()`, you can reuse that exact class in a terminal app, a Flask REST API, AND automated tests.',
        'What patterns make intermediate projects rock-solid? Input validation with clear exceptions, `@property` computed summaries, JSON persistence (`to_json()` / `from_json()`), and self-testing `assert` blocks.',
      ],
      syntaxGuide: {
        syntax: `class DomainService:\n    def __init__(self): self._records = []\n    def add(self, record): ...  # validate & store\n    def to_json(self): ...      # serialize\n    def summary(self): ...      # compute metrics`,
        structureNotes:
          'Keep business logic pure (no `input()` inside calculation methods).',
        breakdown: [
          { token: 'Validation', meaning: 'Reject invalid inputs early with `ValueError`.' },
          { token: 'Aggregation', meaning: 'Use comprehensions and `.get()` to summarize records.' },
        ],
        variations: [
          'Persist records to SQLite or JSON files cleanly via context managers.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Validated Task Manager with JSON Export',
          levelLabel: 'Basic Understanding',
          code: `import json\n\nclass TaskBoard:\n    def __init__(self):\n        self.tasks = []\n    def add(self, title):\n        if not title.strip(): raise ValueError("Empty title")\n        self.tasks.append({"title": title.strip(), "done": False})\n    def complete(self, idx):\n        self.tasks[idx]["done"] = True\n    def export(self):\n        return json.dumps(self.tasks)\n\nb = TaskBoard()\nb.add("Learn Decorators")\nb.complete(0)\nprint(b.export())`,
          expectedOutput: `[{"title": "Learn Decorators", "done": true}]`,
          lineByLine: [
            'Combines class encapsulation, input validation, and JSON serialization.',
          ],
        },
        {
          title: 'Example 2: Searchable Contact Book with Regex Validation',
          levelLabel: 'Practical Application',
          code: `import re\n\nclass Contacts:\n    def __init__(self): self._data = {}\n    def add(self, name, email):\n        if not re.fullmatch(r"[\\w.-]+@[\\w.-]+\\.\\w+", email):\n            raise ValueError("Invalid email")\n        self._data[name] = email\n    def search(self, prefix):\n        return {k: v for k, v in self._data.items() if prefix.lower() in k.lower()}\n\nc = Contacts()\nc.add("Aarav", "aarav@py.dev")\nc.add("Diya", "diya@py.dev")\nprint(c.search("aa"))`,
          expectedOutput: `{'Aarav': 'aarav@py.dev'}`,
          lineByLine: [
            'Combines regex validation, encapsulation, and dictionary comprehension search.',
          ],
        },
        {
          title: 'Example 3: Testable Quiz Grader Service with Asserts',
          levelLabel: 'Real-World Scenario',
          code: `def grade_quiz(answers, submitted):\n    if len(answers) != len(submitted):\n        raise ValueError("Answer count mismatch")\n    score = sum(1 for a, s in zip(answers, submitted) if a == s)\n    return {"score": score, "total": len(answers), "pct": round(score * 100 / len(answers))}\n\nassert grade_quiz(["A", "C", "B"], ["A", "C", "B"])["pct"] == 100\nprint("Passed:", grade_quiz(["A", "C", "B"], ["A", "B", "B"]))`,
          expectedOutput: `Passed: {'score': 2, 'total': 3, 'pct': 67}`,
          lineByLine: [
            'Combines argument length validation, `zip()` generator summation, and inline self-testing `assert`.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Expense Trackers & CRMs', description: 'Clean core service classes backing CLI or web apps.' },
      ],
      commonMistakes: [
        {
          title: 'Mixing input() Calls Directly Inside Calculation Classes',
          errorType: 'Design Flaw',
          incorrectCode: `class Calc:\n    def run(self): return int(input()) * 2`,
          whyIncorrect: 'Hardcoding `input()` makes the class impossible to use in a web API or automated unit test.',
          correctedCode: `class Calc:\n    def double(self, n): return n * 2\nprint(Calc().double(21))`,
          explanation: 'Accept inputs as parameters and handle `input()`/`print()` only at the outer UI edge.',
        },
      ],
      bestPractices: [
        'Write 2–3 `assert` checks verifying both happy paths and invalid inputs.',
        'Keep methods short, focused, and decoupled from terminal I/O.',
      ],
      tipsAndTricks: [
        'Design methods to take parameters and return dicts/values rather than printing inside helpers—format output only at the outer UI layer.',
      ],
      warningsAndLimitations: [
        'Catching and hiding invalid state silently in service classes creates hard-to-trace corruption downstream.',
      ],
      exercises: [
        {
          type: 'Problem Solving',
          difficulty: 'Medium',
          question: 'Extend `TaskBoard` with `pending_titles()` returning a list of incomplete task titles.',
          hint: 'Use a list comprehension checking `not t["done"]`.',
          solution: `def pending_titles(tasks):\n    return [t["title"] for t in tasks if not t["done"]]\nprint(pending_titles([{"title": "A", "done": True}, {"title": "B", "done": False}]))`,
          explanation: 'Returns `[\'B\']`.',
        },
        {
          type: 'MCQ',
          difficulty: 'Easy',
          question: 'Which practice makes a Python `ExpenseLedger` class easiest to test automatically AND reuse in Flask/FastAPI?',
          options: ['Putting input() inside every method', 'Accepting inputs as parameters, raising ValueError on bad input, and returning data cleanly', 'Using global variables everywhere', 'Storing JSON in print()'],
          correctOptionIndex: 1,
          hint: 'Separate pure logic from terminal I/O.',
          solution: 'Accepting inputs as parameters, raising ValueError on bad input, and returning data cleanly',
          explanation: 'Decoupled classes run cleanly in CLIs, APIs, and automated unit tests without modification.',
        },
      ],
      summary: {
        revisionNotes: [
          'Combine OOP encapsulation, exceptions, regex/JSON helpers, and comprehensions into layered services.',
          'Keep domain logic free of `input()` and side-effect `print()` calls.',
          'Verify invariants and edge cases with quick `assert` checks or `pytest`.',
        ],
        keySyntax: ['if not data: raise ValueError("Invalid")', 'assert service.grade(...)["pct"] == 100'],
      },
    },
    quiz: [
      {
        prompt: 'Why should business logic classes raise ValueError rather than calling input() inside calculations?',
        options: [
          'So the same class works across CLI, Web API, and automated tests',
          'Because input() only works in Python 2',
          'Because ValueError skips imports',
          'To avoid using dictionaries',
        ],
        correctOptionIndex: 0,
        explanation: 'Separating domain logic from I/O makes code testable and reusable across interfaces.',
      },
      {
        prompt: 'Which combination validates and serializes a record cleanly?',
        options: ['Global dict + eval()', 'Class validation raising ValueError + json.dumps()', 'Bare except: pass + string concat', 'Infinite while loop'],
        correctOptionIndex: 1,
        explanation: 'Class-level validation paired with `json.dumps()` ensures data integrity before exporting.',
      },
    ],
  },
];
