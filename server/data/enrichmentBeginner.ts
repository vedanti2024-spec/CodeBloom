import type {
  CommonMistake,
  ConceptQAItem,
  LessonSubtopic,
  PracticeExercise,
} from './lessonTypes.ts';

export interface LessonEnrichmentPatch {
  conceptQA: ConceptQAItem[];
  extraOverview?: string[];
  subtopics?: LessonSubtopic[];
  extraMistakes?: CommonMistake[];
  extraExercises?: PracticeExercise[];
  keyDefinitions?: { term: string; definition: string }[];
  mainConcepts?: string[];
}

export const BEGINNER_ENRICHMENTS: Record<string, LessonEnrichmentPatch> = {
  'intro-to-python': {
    conceptQA: [
      {
        question: 'What is Python?',
        answer:
          'Python is a high-level, general-purpose, interpreted programming language created by Guido van Rossum (first released in 1991) that emphasizes clean, readable code.',
        details: [
          'Uses English-like keywords and indentation instead of noisy curly braces.',
          'Ships with a huge standard library ("batteries included") for files, math, dates, JSON, and testing.',
        ],
      },
      {
        question: 'What does high-level programming language mean?',
        answer:
          'A high-level language lets you express ideas in human-friendly words and data structures while hiding hardware details like CPU registers and raw memory addresses.',
        details: [
          'Python manages memory allocation and garbage collection automatically.',
          'Code stays portable across Windows, macOS, and Linux without rewriting.',
        ],
      },
      {
        question: 'What does interpreted language mean?',
        answer:
          'An interpreted language translates and runs your code line by line (after compiling internally to bytecode inside the Python VM) instead of requiring a manual machine-code build step first.',
        details: [
          'You edit a .py file and run it immediately with python app.py.',
          'Makes testing, debugging, and interactive notebooks fast.',
        ],
      },
      {
        question: 'What are Python’s main strengths, real-world uses, and limitations?',
        answer:
          'Python excels in web backends (Django/FastAPI), data science, AI/ML, automation, and education; its main limitation is slower raw CPU speed than C/Rust unless backed by C extensions.',
        details: [
          'Easy to learn because minimal boilerplate lets beginners focus on logic.',
          'Dynamic typing speeds development, though large teams add type hints for clarity.',
        ],
      },
    ],
    mainConcepts: ['Interpreted Execution', 'High-Level Abstraction', 'Indentation Readability', 'Batteries-Included Library'],
  },
  'installing-understanding-python': {
    conceptQA: [
      {
        question: 'What is the difference between Python the language and the Python interpreter?',
        answer:
          'Python the language is the set of grammar rules you write, while the Python interpreter (CPython) is the program installed on your computer that reads and executes your .py files.',
        details: ['Run `python --version` in a terminal to confirm which interpreter is active.'],
      },
      {
        question: 'What is Interactive Mode (REPL) vs Script Mode?',
        answer:
          'Interactive Mode (REPL) runs one statement at a time and prints results instantly, whereas Script Mode executes a saved .py file from top to bottom.',
        details: ['Use REPL for quick math/experiments; use `.py` scripts for reusable programs.'],
      },
      {
        question: 'Why do developers use virtual environments (`venv`)?',
        answer:
          'A virtual environment isolates one project’s packages and dependencies from other projects and your global OS Python installation.',
        details: ['Prevents version clashes when two projects need different library versions.'],
      },
    ],
    subtopics: [
      {
        title: 'Checking Python Runtime & Standard Modules via `sys`',
        explanation: 'You can inspect the active interpreter version and platform directly inside Python code.',
        syntax: 'import sys\nprint(sys.version_info.major)',
        code: 'import sys\nprint("Major version:", sys.version_info.major)\nprint("Executable available:", bool(sys.executable))',
        expectedOutput: 'Major version: 3\nExecutable available: True',
        whenToUse: 'Verify Python 3 is running when debugging environment differences.',
      },
      {
        title: 'Command-Line Execution Workflow',
        explanation: 'Scripts saved as `filename.py` execute top-to-bottom cleanly when invoked with Python.',
        code: 'step_1 = "Write code in app.py"\nstep_2 = "Save file"\nstep_3 = "Run python app.py"\nprint(f"{step_1} -> {step_2} -> {step_3}")',
        expectedOutput: 'Write code in app.py -> Save file -> Run python app.py',
        whenToUse: 'Whenever building multi-line repeatable scripts or applications.',
      },
    ],
    keyDefinitions: [
      { term: 'CPython', definition: 'The default reference implementation of Python written in C.' },
      { term: 'REPL', definition: 'Read-Eval-Print Loop — an interactive prompt for executing single Python statements.' },
    ],
    mainConcepts: ['Python Interpreter', 'REPL vs Script Mode', 'PATH & Version Check', 'Virtual Environments'],
    extraExercises: [
      {
        type: 'Predict Output',
        difficulty: 'Easy',
        question: 'What does Python output when printing the boolean check on Python 3?',
        codeSnippet: 'import sys\nprint(sys.version_info.major >= 3)',
        solution: 'True',
        explanation: 'All modern CodeBloom and Python 3 environments have major version 3 or higher.',
      },
    ],
  },
  'python-syntax': {
    conceptQA: [
      {
        question: 'Why does Python use indentation instead of curly braces `{}`?',
        answer:
          'Python uses whitespace indentation to define code blocks (such as inside `if`, `for`, and `def`) so structure is forced to stay visually readable.',
        details: ['Standard Python style (PEP 8) recommends 4 spaces per indentation level.', 'Never mix tabs and spaces in the same block.'],
      },
      {
        question: 'What makes a valid Python identifier (name)?',
        answer:
          'Identifiers may contain letters, digits, and underscores (`_`), cannot start with a digit, are case-sensitive, and cannot match reserved keywords like `class` or `for`.',
        details: ['`score` and `Score` are treated as two distinct identifiers.'],
      },
      {
        question: 'How do statements and multi-line expressions work in Python?',
        answer:
          'Each line usually holds one statement; expressions inside parentheses `()`, brackets `[]`, or braces `{}` can span multiple lines cleanly without backslashes.',
      },
    ],
    subtopics: [
      {
        title: 'Consistent 4-Space Block Indentation',
        explanation: 'Every statement belonging to the same block must align at the exact same indentation depth.',
        code: 'age = 20\nif age >= 18:\n    status = "Adult"\n    print("Status:", status)',
        expectedOutput: 'Status: Adult',
        whenToUse: 'Inside every `if`, loop, function, and class block.',
      },
      {
        title: 'Case Sensitivity in Identifiers',
        explanation: 'Uppercase and lowercase letters create completely separate variables and keywords.',
        code: 'name = "Riya"\nName = "Aarav"\nprint(name, "|", Name)',
        expectedOutput: 'Riya | Aarav',
        whenToUse: 'Stick to `snake_case` for variables and functions to avoid confusion.',
      },
    ],
    keyDefinitions: [
      { term: 'Indentation', definition: 'Leading whitespace at the start of a line used by Python to group code blocks.' },
      { term: 'PEP 8', definition: 'Python’s official style guide recommending 4 spaces per indent and snake_case names.' },
    ],
    mainConcepts: ['4-Space Indentation', 'Case Sensitivity', 'Statements vs Expressions', 'Keywords'],
    extraExercises: [
      {
        type: 'Find Error',
        difficulty: 'Easy',
        question: 'Fix the indentation bug so the code prints "Welcome" without IndentationError.',
        codeSnippet: 'if 10 > 2:\nprint("Welcome")',
        solution: 'if 10 > 2:\n    print("Welcome")',
        explanation: 'The line inside the `if` header must be indented (typically 4 spaces).',
      },
    ],
  },
  'first-python-program': {
    conceptQA: [
      {
        question: 'What does `print()` actually do in your first program?',
        answer:
          '`print()` converts one or more arguments to text and writes them to standard output (`stdout`), adding a newline at the end by default.',
        details: ['Accepts multiple comma-separated items, `sep`, and `end` options.'],
      },
      {
        question: 'In what order does Python execute statements in a script?',
        answer:
          'Python executes statements sequentially from top to bottom unless a control structure (`if`, loop, or function call) redirects flow.',
      },
      {
        question: 'Why must text strings be wrapped in quotes (`"..."` or `\'...\')?',
        answer:
          'Quotes tell Python that the characters are literal text (`str`) rather than variable or function names.',
      },
    ],
    subtopics: [
      {
        title: 'Printing Multiple Values with `sep` and `end`',
        explanation: '`sep` controls what goes between items; `end` controls what follows the final item.',
        code: 'print("Python", "3", sep="-", end="!")\nprint(" Ready")',
        expectedOutput: 'Python-3! Ready',
        whenToUse: 'Formatting neat inline console messages without extra string concatenation.',
      },
    ],
    keyDefinitions: [
      { term: 'String Literal', definition: 'Text enclosed inside single or double quotes, e.g., "Hello".' },
      { term: 'stdout', definition: 'Standard output stream where `print()` sends program text.' },
    ],
    mainConcepts: ['Sequential Flow', 'print() Function', 'String Quotes', 'sep and end Arguments'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Easy',
        question: 'Print your name and favorite language on separate lines using two print() calls.',
        solution: 'print("Vedanti")\nprint("Python")',
        explanation: 'Each `print()` ends with a newline by default.',
      },
    ],
  },
  'variables': {
    conceptQA: [
      {
        question: 'What is a variable in Python?',
        answer:
          'A variable is a named reference (label) bound to an object stored in memory so you can access or update values by name.',
        details: ['Think of a variable as a name tag attached to a value in memory, not a fixed-type box.'],
      },
      {
        question: 'Do you need to declare a variable type in Python?',
        answer:
          'No. Python uses dynamic typing, meaning the variable takes on the type of whatever object you assign to it with `=`.',
        details: ['A variable assigned `10` (`int`) can later be reassigned `"ten"` (`str`), though keeping types consistent improves readability.'],
      },
      {
        question: 'What are Python’s variable naming rules?',
        answer:
          'Names must start with a letter or `_`, contain only letters, digits, or `_`, avoid keywords (`if`, `def`, `True`), and follow `snake_case` convention.',
      },
      {
        question: 'How do multiple assignment and variable swapping work?',
        answer:
          'Tuple unpacking lets you assign or swap values in one clean line (`a, b = b, a`) without needing a temporary variable.',
      },
    ],
    subtopics: [
      {
        title: 'Reassignment & Dynamic Typing',
        explanation: 'Assigning a new value rebinds the variable label to a new object.',
        code: 'score = 50\nprint("Before:", score, type(score).__name__)\nscore = 95.5\nprint("After:", score, type(score).__name__)',
        expectedOutput: 'Before: 50 int\nAfter: 95.5 float',
        whenToUse: 'Track changing state cleanly across calculations.',
      },
      {
        title: 'Swapping Two Variables Cleanly',
        explanation: 'Python evaluates the right-hand tuple `(b, a)` first, then unpacks into `a, b`.',
        code: 'x = 10\ny = 20\nx, y = y, x\nprint("x =", x, "y =", y)',
        expectedOutput: 'x = 20 y = 10',
        whenToUse: 'Swapping values in sorting, two-pointer algorithms, or state transitions.',
      },
    ],
    keyDefinitions: [
      { term: 'Dynamic Typing', definition: 'Types belong to values at runtime rather than fixed variable declarations.' },
      { term: 'snake_case', definition: 'Lowercase words joined with underscores, e.g., `student_name`.' },
    ],
    mainConcepts: ['Object References', 'Dynamic Typing', 'Naming Rules', 'Tuple Unpacking Swap'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Easy',
        question: 'Create `a = 5` and `b = 9`, swap their values in one line, and print `(a, b)`.',
        solution: 'a = 5\nb = 9\na, b = b, a\nprint(a, b)',
        explanation: 'Tuple unpacking swaps values cleanly without losing data.',
      },
    ],
  },
  'data-types': {
    conceptQA: [
      {
        question: 'What are Python’s core built-in data types?',
        answer:
          'The fundamental types are `int` (whole numbers), `float` (decimals), `str` (text), `bool` (`True`/`False`), `NoneType` (`None`), plus collections `list`, `tuple`, `set`, and `dict`.',
      },
      {
        question: 'How does `type()` help you inspect data at runtime?',
        answer:
          'Calling `type(value)` returns the exact class of an object so you can diagnose unexpected `TypeError` bugs quickly.',
      },
      {
        question: 'What is the difference between mutable and immutable data types?',
        answer:
          'Immutable types (`int`, `float`, `str`, `tuple`, `bool`) cannot be modified in place (operations create new objects), whereas mutable types (`list`, `dict`, `set`) can be changed in place.',
      },
    ],
    mainConcepts: ['Numeric (int/float)', 'Text (str)', 'Boolean & None', 'Mutable vs Immutable'],
  },
  'comments': {
    conceptQA: [
      {
        question: 'What is a comment in Python and does Python execute it?',
        answer:
          'A comment starts with `#` and is completely ignored by the Python interpreter—it exists strictly for human readers to document why code behaves a certain way.',
      },
      {
        question: 'What is the difference between `#` comments and docstrings (`"""..."""`)?',
        answer:
          '`#` creates source comments discarded before execution, whereas triple-quoted docstrings placed first inside modules, classes, or functions become inspectable `__doc__` documentation.',
      },
      {
        question: 'When should you write a comment vs improve variable naming?',
        answer:
          'Use clear names to explain WHAT code does (`total_price`), and save comments to explain WHY a specific rule, formula, or edge case exists.',
      },
    ],
    subtopics: [
      {
        title: 'Single-Line & Inline Comments',
        explanation: 'Place `#` at the start of a line or after two spaces at the end of a short line.',
        code: 'tax_rate = 0.18  # Standard 18% GST applied after discount\nprint("Tax rate:", tax_rate)',
        expectedOutput: 'Tax rate: 0.18',
        whenToUse: 'Explaining business rules, units, or non-obvious edge cases.',
      },
      {
        title: 'Function Docstrings (`__doc__`)',
        explanation: 'Triple double quotes inside a function attach inspectable documentation.',
        code: 'def greet(name):\n    """Return a friendly welcome message for a student."""\n    return f"Welcome, {name}!"\n\nprint(greet.__doc__)',
        expectedOutput: 'Return a friendly welcome message for a student.',
        whenToUse: 'Every reusable function, class, or module.',
      },
    ],
    extraMistakes: [
      {
        title: 'Unclosed Multi-Line Triple Quote String',
        errorType: 'SyntaxError',
        incorrectCode: '"""\nThis note was never closed\nprint("Hello")',
        whyIncorrect: 'Opening `"""` without a matching closing `"""` swallows the rest of the file into a broken string literal.',
        correctedCode: '"""This note is properly closed."""\nprint("Hello")',
        expectedOutput: 'Hello',
        explanation: 'Always pair opening and closing triple quotes cleanly.',
      },
    ],
    keyDefinitions: [
      { term: 'Inline Comment', definition: 'A `#` comment placed on the same line after a statement.' },
      { term: 'Docstring', definition: 'A triple-quoted string stored as `__doc__` describing a function, class, or module.' },
    ],
    mainConcepts: ['# Comments', 'Docstrings', 'Documenting Why vs What'],
    extraExercises: [
      {
        type: 'Predict Output',
        difficulty: 'Easy',
        question: 'What is printed when this snippet runs?',
        codeSnippet: 'x = 10  # x = 50\n# x = 99\nprint(x)',
        solution: '10',
        explanation: 'Both `# x = 50` and `# x = 99` are comments and are never executed.',
      },
      {
        type: 'Write Code',
        difficulty: 'Easy',
        question: 'Write a short script that stores `score = 95`, adds a `#` comment explaining why, and prints `score`.',
        solution: '# Bonus applied for full attendance\nscore = 95\nprint(score)',
        explanation: 'Comments clarify intent without altering runtime output.',
      },
    ],
  },
  'type-conversion': {
    conceptQA: [
      {
        question: 'What is Type Conversion (Type Casting) in Python?',
        answer:
          'Type conversion transforms a value from one data type into another, such as converting text input `"25"` into integer `25` using `int("25")`.',
      },
      {
        question: 'What is the difference between Implicit and Explicit type conversion?',
        answer:
          'Implicit conversion is performed automatically by Python when safe (e.g., `5 + 2.5 -> 7.5`), while explicit conversion uses functions like `int()`, `float()`, `str()`, or `bool()`.',
      },
      {
        question: 'Why does `int("abc")` raise `ValueError`, and `int("3.9")` fail?',
        answer:
          '`int()` only parses whole-number text strings; decimal strings like `"3.9"` must pass through `int(float("3.9"))` first.',
      },
    ],
    subtopics: [
      {
        title: 'Converting Strings to Numbers (`int()` & `float()`)',
        explanation: 'Convert user text input into numeric values before performing arithmetic.',
        code: 'price_text = "49.5"\nqty_text = "2"\ntotal = float(price_text) * int(qty_text)\nprint("Total:", total)',
        expectedOutput: 'Total: 99.0',
        whenToUse: 'Whenever numbers come from `input()`, files, or API strings.',
      },
      {
        title: 'Truthiness & `bool()` Conversion',
        explanation: 'Empty containers (`""`, `[]`, `{}`), `0`, `0.0`, and `None` convert to `False`; nearly all other values convert to `True`.',
        code: 'print(bool(0), bool(""), bool([]))\nprint(bool(1), bool("hi"), bool([0]))',
        expectedOutput: 'False False False\nTrue True True',
        whenToUse: 'Checking whether a list or string is empty in `if items:` checks.',
      },
    ],
    keyDefinitions: [
      { term: 'Implicit Casting', definition: 'Automatic widening conversion done by Python (e.g., `int` + `float` -> `float`).' },
      { term: 'Explicit Casting', definition: 'Manual conversion using constructors like `int()`, `float()`, `str()`, `list()`.' },
    ],
    mainConcepts: ['Implicit vs Explicit Casting', 'int()/float()/str()', 'ValueError Safety', 'Truthiness'],
    extraExercises: [
      {
        type: 'Find Error',
        difficulty: 'Easy',
        question: 'Fix this code so `age + 1` prints `22` instead of raising TypeError.',
        codeSnippet: 'age = "21"\nprint(age + 1)',
        solution: 'age = int("21")\nprint(age + 1)',
        explanation: 'Python will not add a string and an integer unless you explicitly convert `"21"` using `int()`.',
      },
    ],
  },
  'operators': {
    conceptQA: [
      {
        question: 'What are the main operator categories in Python?',
        answer:
          'Python groups operators into Arithmetic (`+ - * / // % **`), Comparison (`== != < > <= >=`), Logical (`and or not`), Assignment (`= += -=`), Membership (`in`), and Identity (`is`).',
      },
      {
        question: 'What is the difference between `/` (true division) and `//` (floor division)?',
        answer:
          '`/` always returns a `float` (e.g., `7 / 2 == 3.5`), whereas `//` rounds down to the nearest whole number (`7 // 2 == 3`).',
      },
      {
        question: 'What is the difference between `==` and `is`?',
        answer:
          '`==` checks whether two objects have equal values, while `is` checks whether two names refer to the exact same object in memory (mainly used for `is None`).',
      },
    ],
    mainConcepts: ['Arithmetic & Modulo', 'Comparison & Precedence', 'Logical Short-Circuiting', '== vs is'],
  },
  'input-and-output': {
    conceptQA: [
      {
        question: 'What type does `input()` ALWAYS return?',
        answer:
          '`input()` always returns a `str` (text), even if the user types digits like `42` or `3.14`. Wrap it with `int()` or `float()` when math is needed.',
      },
      {
        question: 'Why are f-strings (`f"Hello {name}"`) preferred for output formatting?',
        answer:
          'f-strings embed expressions directly inside `{}` cleanly, run faster than `%` or `.format()`, and support number formatting like `{price:.2f}`.',
      },
      {
        question: 'How do `sep` and `end` customize `print()`?',
        answer:
          '`sep` inserts a custom separator between arguments (default space), while `end` replaces the trailing newline (default `\\n`).',
      },
    ],
    subtopics: [
      {
        title: 'Typed Numeric Input + Formatted f-String Output',
        explanation: 'Convert input strings immediately and format clean output.',
        code: 'name = "Vedanti"\nage = int("21")\nprint(f"Student: {name} | Next year age: {age + 1}")',
        expectedOutput: 'Student: Vedanti | Next year age: 22',
        whenToUse: 'All interactive CLI scripts, forms, and formatted reports.',
      },
    ],
    keyDefinitions: [
      { term: 'f-string', definition: 'Formatted string literal prefixed with `f`, evaluating `{expressions}` inside text.' },
      { term: 'Prompt', definition: 'The optional text message passed to `input("Enter age: ")`.' },
    ],
    mainConcepts: ['input() Always Returns str', 'Type Conversion on Input', 'f-strings', 'print() sep & end'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Easy',
        question: 'Use `name` and `score` variables to print `"Vedanti scored 95.50%"` formatted to 2 decimal places using an f-string.',
        solution: 'name = "Vedanti"\nscore = 95.5\nprint(f"{name} scored {score:.2f}%")',
        explanation: '`:.2f` formats floating-point values cleanly to 2 decimal places.',
      },
    ],
  },
  'conditional-statements': {
    conceptQA: [
      {
        question: 'What is a conditional statement (`if` / `else`)?',
        answer:
          'A conditional statement evaluates a boolean expression (`True` or `False`) and decides which indented block of code Python should execute.',
      },
      {
        question: 'How does Python know which lines belong inside an `if` branch?',
        answer:
          'Every line indented at the same level directly below the `if condition:` colon belongs to the branch; the first unindented line marks the end of the block.',
      },
      {
        question: 'What can be used inside an `if` condition besides `>` or `==`?',
        answer:
          'You can combine comparisons with `and`, `or`, `not`, test membership with `in`, or check truthiness directly (`if items:`).',
      },
    ],
    subtopics: [
      {
        title: 'Simple `if / else` Decision & Conditional Expression',
        explanation: 'Python also supports a compact one-line conditional expression (`x if cond else y`).',
        code: 'temp = 32\nstatus = "Hot" if temp >= 30 else "Mild"\nprint("Weather:", status)',
        expectedOutput: 'Weather: Hot',
        whenToUse: 'Selecting between two mutually exclusive outcomes.',
      },
    ],
    keyDefinitions: [
      { term: 'Boolean Expression', definition: 'Any expression that evaluates to `True` or `False`.' },
      { term: 'Branch', definition: 'An indented block executed only when its condition holds.' },
    ],
    mainConcepts: ['Boolean Conditions', 'Colon + Indentation', 'Logical Operators', 'Ternary Expression'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Easy',
        question: 'Write an `if/elif/else` check that prints `"Positive"`, `"Negative"`, or `"Zero"` for `n = -3`.',
        solution: 'n = -3\nif n > 0:\n    print("Positive")\nelif n < 0:\n    print("Negative")\nelse:\n    print("Zero")',
        explanation: 'Checking `> 0`, `< 0`, and `else` covers every real number.',
      },
    ],
  },
  'if-elif-else': {
    conceptQA: [
      {
        question: 'Why does `elif` behave differently from multiple separate `if` statements?',
        answer:
          '`if / elif / else` forms ONE mutually exclusive ladder: Python executes ONLY the first branch whose condition is `True` and skips all remaining branches.',
        details: ['Separate `if` statements check every condition independently, even after an earlier condition passed.'],
      },
      {
        question: 'Why does the order of `if` and `elif` conditions matter?',
        answer:
          'Because the first `True` condition wins, always place the strictest/highest threshold first (e.g., `score >= 90` before `score >= 70`).',
      },
      {
        question: 'Is the `else` block mandatory at the end?',
        answer:
          'No, `else` is optional, though including it acts as a safe catch-all default when no prior condition matches.',
      },
    ],
    subtopics: [
      {
        title: 'Ordered Threshold Ladder',
        explanation: 'Ordered checks prevent lower thresholds from accidentally shadowing higher grades.',
        code: 'score = 84\nif score >= 90:\n    grade = "A"\nelif score >= 80:\n    grade = "B"\nelif score >= 70:\n    grade = "C"\nelse:\n    grade = "Needs Practice"\nprint("Grade:", grade)',
        expectedOutput: 'Grade: B',
        whenToUse: 'Grading tiers, shipping brackets, tax bands, or multi-state routing.',
      },
    ],
    keyDefinitions: [
      { term: 'elif', definition: 'Short for "else if"; tests a follow-up condition only if prior branches were False.' },
    ],
    mainConcepts: ['Mutually Exclusive Branches', 'Condition Ordering', 'Default else Fallback'],
    extraExercises: [
      {
        type: 'Predict Output',
        difficulty: 'Easy',
        question: 'What does this ladder print when `x = 95`?',
        codeSnippet: 'x = 95\nif x >= 50:\n    print("Pass")\nelif x >= 90:\n    print("Top")',
        solution: 'Pass',
        explanation: 'Because `x >= 50` comes first and is True, Python runs `Pass` and skips `elif x >= 90`.',
      },
    ],
  },
  'for-loops': {
    conceptQA: [
      {
        question: 'What is a `for` loop in Python and what can it iterate over?',
        answer:
          'A `for` loop steps through each item of an iterable (such as `range()`, a `list`, a `str`, a `tuple`, or a `dict`) one element at a time.',
      },
      {
        question: 'How does `range(start, stop, step)` work?',
        answer:
          '`range(start, stop, step)` starts at `start` (default 0) and stops *before* `stop` (exclusive), advancing by `step` (default 1).',
        details: ['`range(5)` yields `0, 1, 2, 3, 4`.', '`range(1, 6)` yields `1, 2, 3, 4, 5`.'],
      },
      {
        question: 'When should you use `enumerate()` inside a `for` loop?',
        answer:
          'Use `for idx, val in enumerate(items):` whenever you need both the index number and the item value cleanly without manual counter variables.',
      },
    ],
    subtopics: [
      {
        title: 'Using `enumerate()` for Index + Value',
        explanation: '`enumerate()` gives clean 0-based or 1-based positions alongside items.',
        code: 'topics = ["Variables", "Loops", "Functions"]\nfor num, topic in enumerate(topics, start=1):\n    print(f"{num}. {topic}")',
        expectedOutput: '1. Variables\n2. Loops\n3. Functions',
        whenToUse: 'Numbered lists, searching index positions, or comparing neighbors.',
      },
    ],
    keyDefinitions: [
      { term: 'Iterable', definition: 'Any Python object capable of returning items one at a time (`list`, `str`, `range`, `dict`).' },
      { term: 'range()', definition: 'Memory-efficient sequence of integers stopping before the upper bound.' },
    ],
    mainConcepts: ['Iterable Traversal', 'range(start, stop, step)', 'Accumulator Pattern', 'enumerate()'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Easy',
        question: 'Print the multiplication table of 5 from `5 x 1 = 5` to `5 x 5 = 25` using a `for` loop.',
        solution: 'for i in range(1, 6):\n    print(f"5 x {i} = {5 * i}")',
        explanation: '`range(1, 6)` yields integers 1 through 5.',
      },
    ],
  },
  'while-loops': {
    conceptQA: [
      {
        question: 'When should you choose a `while` loop over a `for` loop?',
        answer:
          'Use `while` when you do NOT know the number of iterations in advance and want to repeat *as long as* a condition stays `True`.',
      },
      {
        question: 'What causes an infinite loop and how do you prevent it?',
        answer:
          'An infinite loop happens when the `while` condition never becomes `False`. Always update the loop state inside the loop body (or exit cleanly via `break`).',
      },
      {
        question: 'How does an `else` clause work on a `while` loop?',
        answer:
          'The optional `while ... else:` runs only if the loop terminates naturally (condition became `False`), NOT if exited early via `break`.',
      },
    ],
    subtopics: [
      {
        title: 'Countdown & Sentinel Loop',
        explanation: 'A sentinel or counter variable must move toward termination on every pass.',
        code: 'attempts = 3\nwhile attempts > 0:\n    print("Attempts left:", attempts)\n    attempts -= 1\nprint("Done")',
        expectedOutput: 'Attempts left: 3\nAttempts left: 2\nAttempts left: 1\nDone',
        whenToUse: 'Retry loops, user input validation, or game turns.',
      },
    ],
    keyDefinitions: [
      { term: 'Loop Condition', definition: 'Checked before every iteration of a `while` loop; stops when `False`.' },
      { term: 'Infinite Loop', definition: 'A loop whose exit condition never becomes False.' },
    ],
    mainConcepts: ['Condition-Driven Repetition', 'Updating Loop State', 'Avoiding Infinite Loops'],
    extraExercises: [
      {
        type: 'Predict Output',
        difficulty: 'Easy',
        question: 'What are the exact values printed by this loop?',
        codeSnippet: 'n = 1\nwhile n < 8:\n    print(n)\n    n *= 2',
        solution: '1\n2\n4',
        explanation: 'n doubles from 1 -> 2 -> 4 -> 8, stopping once `8 < 8` is False.',
      },
    ],
  },
  'break-and-continue': {
    conceptQA: [
      {
        question: 'What is the difference between `break` and `continue`?',
        answer:
          '`break` exits the entire enclosing loop immediately, whereas `continue` skips only the remainder of the current iteration and jumps straight to the next iteration.',
      },
      {
        question: 'In nested loops, which loop does `break` stop?',
        answer:
          '`break` stops only the innermost loop containing it; outer loops continue normally unless controlled separately.',
      },
    ],
    subtopics: [
      {
        title: 'Filtering with `continue` vs Stopping Early with `break`',
        explanation: 'Use `continue` to skip unwanted records and `break` as soon as a search target is found.',
        code: 'nums = [2, -1, 4, 7, 9]\nfor x in nums:\n    if x < 0:\n        continue\n    if x == 7:\n        print("Found 7, stopping!")\n        break\n    print("Processed:", x)',
        expectedOutput: 'Processed: 2\nProcessed: 4\nFound 7, stopping!',
        whenToUse: 'Input validation loops and early-exit searching.',
      },
    ],
    keyDefinitions: [
      { term: 'break', definition: 'Immediately terminates the current innermost loop.' },
      { term: 'continue', definition: 'Skips the rest of the current loop body and starts the next iteration.' },
    ],
    mainConcepts: ['Early Exit (break)', 'Skip Iteration (continue)', 'Loop-else Interaction'],
    extraExercises: [
      {
        type: 'Predict Output',
        difficulty: 'Easy',
        question: 'Which numbers are printed?',
        codeSnippet: 'for i in range(5):\n    if i == 2:\n        continue\n    if i == 4:\n        break\n    print(i)',
        solution: '0\n1\n3',
        explanation: 'Skips 2, prints 0, 1, 3, and stops at 4 before printing.',
      },
      {
        type: 'Write Code',
        difficulty: 'Easy',
        question: 'Loop from 1 to 10, skip even numbers with `continue`, and stop if you reach 8.',
        solution: 'for i in range(1, 11):\n    if i == 8:\n        break\n    if i % 2 == 0:\n        continue\n    print(i)',
        explanation: 'Combining `break` and `continue` filters and halts cleanly.',
      },
    ],
  },
  'nested-conditions': {
    conceptQA: [
      {
        question: 'What is a nested condition?',
        answer:
          'A nested condition places one `if / else` block inside another `if / else` block so a secondary check runs only after the primary requirement passes.',
      },
      {
        question: 'When should you flatten nested `if` statements using `and` or early `return`?',
        answer:
          'If nesting goes beyond 2 levels, flattening with `and` or guard clauses keeps code cleaner and easier to maintain.',
      },
    ],
    subtopics: [
      {
        title: 'Two-Level Authentication Check vs Flat `and`',
        explanation: 'Use nested checks when each level needs its own specific error message.',
        code: 'has_ticket = True\nage = 15\nif has_ticket:\n    if age >= 12:\n        print("Entry granted")\n    else:\n        print("Adult guardian required")\nelse:\n    print("Buy ticket first")',
        expectedOutput: 'Entry granted',
        whenToUse: 'Multi-step validation with specific rejection messages.',
      },
    ],
    extraMistakes: [
      {
        title: 'Misaligned Else Paired with Wrong If',
        errorType: 'LogicError',
        incorrectCode: 'if True:\n    if False:\n        print("A")\nelse:\n    print("B")',
        whyIncorrect: 'The `else` aligns with the outer `if True`, not the inner `if False`, so `B` never prints.',
        correctedCode: 'if True:\n    if False:\n        print("A")\n    else:\n        print("B")',
        expectedOutput: 'B',
        explanation: 'Each `else` binds strictly to the `if` sharing its exact indentation column.',
      },
    ],
    keyDefinitions: [
      { term: 'Guard Clause', definition: 'An early return or check that exits before deep nesting.' },
    ],
    mainConcepts: ['Multi-Level Decisions', 'Indentation Pairing', 'Flattening with and/or'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Easy',
        question: 'Check if `n = 12` is positive AND even; print `"Positive Even"` when true.',
        solution: 'n = 12\nif n > 0:\n    if n % 2 == 0:\n        print("Positive Even")',
        explanation: 'The inner condition only runs when `n > 0` holds.',
      },
      {
        type: 'Predict Output',
        difficulty: 'Easy',
        question: 'What is printed for `logged_in = True` and `verified = False`?',
        codeSnippet: 'logged_in = True\nverified = False\nif logged_in:\n    if verified:\n        print("Full access")\n    else:\n        print("Verify email")',
        solution: 'Verify email',
        explanation: 'Outer condition passes, inner condition fails and takes `else`.',
      },
    ],
  },
  'strings': {
    conceptQA: [
      {
        question: 'What is a string in Python and why is it immutable?',
        answer:
          'A string (`str`) is an ordered, immutable sequence of Unicode characters. Any transformation creates a brand-new string instead of editing characters in place.',
      },
      {
        question: 'How do indexing and slicing (`s[start:stop:step]`) work on strings?',
        answer:
          'Positive indices start at `0` from the left; negative indices count from `-1` at the end. Slicing `s[1:4]` extracts characters cleanly without modifying `s`.',
      },
      {
        question: 'How do you safely build formatted strings cleanly?',
        answer:
          'Use f-strings (`f"Name: {name}"`) for readability and `", ".join(words)` when joining lists of strings.',
      },
    ],
    mainConcepts: ['Immutability', 'Indexing & Slicing', 'f-strings', 'Unicode Characters'],
  },
  'lists': {
    conceptQA: [
      {
        question: 'What is a Python list and how does it differ from a string?',
        answer:
          'A list (`list`) is an ordered, *mutable* collection that can store items of any type and change length dynamically with `.append()`, `.pop()`, and index assignment.',
      },
      {
        question: 'What happens when you do `b = a` on a list?',
        answer:
          '`b = a` creates an *alias* pointing to the exact same list object in memory, so editing `b` mutates `a` too. Use `b = a.copy()` when an independent copy is needed.',
      },
      {
        question: 'When should you use `.append()` vs `.extend()`?',
        answer:
          '`.append(x)` adds `x` as ONE single element at the end, while `.extend(iterable)` adds each item from `iterable` individually.',
      },
    ],
    mainConcepts: ['Ordered & Mutable', 'Indexing & Slicing', 'Aliasing vs .copy()', 'Dynamic Resizing'],
  },
  'tuples': {
    conceptQA: [
      {
        question: 'What is a tuple and why use it instead of a list?',
        answer:
          'A tuple is an ordered, *immutable* sequence `(1, 2, 3)`. Use tuples when data should stay fixed (coordinates, RGB colors, database rows, multi-value function returns).',
      },
      {
        question: 'Why does a 1-element tuple require a trailing comma (`(5,)`)?',
        answer:
          'Without the comma, `(5)` is just mathematical grouping evaluating to integer `5`. The comma is what tells Python to build a tuple.',
      },
      {
        question: 'How does tuple unpacking simplify code?',
        answer:
          'Unpacking assigns elements directly to named variables (`lat, lon = point`) in a single readable statement.',
      },
    ],
    subtopics: [
      {
        title: 'Single-Item Comma & Unpacking',
        explanation: 'Always add a trailing comma for 1-element tuples and unpack cleanly.',
        code: 'single = (42,)\npoint = (18.5, 73.8)\nlat, lon = point\nprint(type(single).__name__, "->", lat, lon)',
        expectedOutput: 'tuple -> 18.5 73.8',
        whenToUse: 'Returning multiple fixed values from a function or fixed records.',
      },
    ],
    keyDefinitions: [
      { term: 'Immutable Sequence', definition: 'A collection whose items cannot be added, removed, or reassigned after creation.' },
      { term: 'Tuple Unpacking', definition: 'Extracting tuple elements directly into multiple variables on the left of `=`.' },
    ],
    mainConcepts: ['Immutability', 'Single-Item Comma', 'Tuple Unpacking', 'List vs Tuple'],
    extraExercises: [
      {
        type: 'Find Error',
        difficulty: 'Easy',
        question: 'Why does `type((10))` print `int` instead of `tuple`, and how do you fix it?',
        codeSnippet: 'x = (10)\nprint(type(x).__name__)',
        solution: 'x = (10,)\nprint(type(x).__name__)',
        explanation: 'A single-element tuple requires a trailing comma `(10,)`.',
      },
    ],
  },
  'sets': {
    conceptQA: [
      {
        question: 'What are the defining features of a Python `set`?',
        answer:
          'A `set` is an unordered, mutable collection of *unique*, hashable elements with very fast `O(1)` membership checking (`x in seen`).',
      },
      {
        question: 'Why must you write `set()` instead of `{}` to make an empty set?',
        answer:
          'In Python, `{}` creates an empty `dict` (`dictionary`). Always use `set()` when starting with an empty set.',
      },
      {
        question: 'What mathematical set operations does Python support natively?',
        answer:
          'Sets directly support union (`|`), intersection (`&`), difference (`-`), and symmetric difference (`^`).',
      },
    ],
    subtopics: [
      {
        title: 'Deduplicating Data & Set Operations',
        explanation: 'Convert lists to sets to drop duplicates and compare two collections cleanly.',
        code: 'a = {"python", "sql", "git"}\nb = {"python", "docker"}\nprint("Both:", sorted(a & b))\nprint("Only A:", sorted(a - b))',
        expectedOutput: "Both: ['python']\nOnly A: ['git', 'sql']",
        whenToUse: 'Deduplicating tags, finding common users, or fast membership testing.',
      },
    ],
    keyDefinitions: [
      { term: 'Set', definition: 'Unordered collection enforcing unique hashable elements.' },
      { term: 'Intersection (&)', definition: 'Elements present in both sets simultaneously.' },
    ],
    mainConcepts: ['Uniqueness', 'Empty set() vs {}', 'O(1) Membership', 'Union / Intersection / Difference'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Easy',
        question: 'Remove duplicates from `nums = [3, 1, 3, 2, 1]` and print the sorted unique list.',
        solution: 'nums = [3, 1, 3, 2, 1]\nprint(sorted(set(nums)))',
        explanation: '`set(nums)` removes duplicates and `sorted(...)` gives deterministic ordered output.',
      },
      {
        type: 'Predict Output',
        difficulty: 'Easy',
        question: 'What does `len({1, 1, 2, 3, 3})` return?',
        codeSnippet: 'print(len({1, 1, 2, 3, 3}))',
        solution: '3',
        explanation: 'Sets keep only unique values `{1, 2, 3}`.',
      },
    ],
  },
  'dictionaries': {
    conceptQA: [
      {
        question: 'What is a Python dictionary (`dict`)?',
        answer:
          'A dictionary stores key-value pairs `{key: value}` with fast `O(1)` lookup by unique, hashable key and preserves insertion order (Python 3.7+).',
      },
      {
        question: 'Why is `d.get(key, default)` safer than `d[key]`?',
        answer:
          '`d[key]` raises `KeyError` if `key` is missing, whereas `d.get(key, default)` safely returns `default` (or `None`) without crashing.',
      },
      {
        question: 'How do you loop through dictionary keys, values, and pairs?',
        answer:
          'Use `for k in d:` for keys, `for v in d.values():` for values, and `for k, v in d.items():` for both together.',
      },
    ],
    subtopics: [
      {
        title: 'Counting Frequencies with `.get()`',
        explanation: 'Using `counts[ch] = counts.get(ch, 0) + 1` avoids KeyError on the first occurrence.',
        code: 'word = "bloom"\ncounts = {}\nfor ch in word:\n    counts[ch] = counts.get(ch, 0) + 1\nprint(counts)',
        expectedOutput: "{'b': 1, 'l': 1, 'o': 2, 'm': 1}",
        whenToUse: 'Building histograms, user caches, JSON payloads, or lookup tables.',
      },
    ],
    keyDefinitions: [
      { term: 'Key-Value Pair', definition: 'A unique hashable identifier mapped to an associated value.' },
      { term: 'KeyError', definition: 'Exception raised when indexing a non-existent key with `d[key]`.' },
    ],
    mainConcepts: ['Key-Value Mapping', '.get() Safe Lookup', '.items() Iteration', 'Hashable Keys'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Easy',
        question: 'Create a dict `student = {"name": "Riya", "score": 90}`, update `"score"` to `95`, and safely print `student.get("grade", "N/A")`.',
        solution: 'student = {"name": "Riya", "score": 90}\nstudent["score"] = 95\nprint(student.get("grade", "N/A"))',
        explanation: '`.get()` cleanly falls back to `"N/A"` when `"grade"` is absent.',
      },
      {
        type: 'Find Error',
        difficulty: 'Easy',
        question: 'Fix the lookup error if `"city"` may not exist in `user = {"name": "Sam"}`.',
        codeSnippet: 'user = {"name": "Sam"}\nprint(user["city"])',
        solution: 'user = {"name": "Sam"}\nprint(user.get("city", "Unknown"))',
        explanation: 'Using `.get()` prevents `KeyError` on optional keys.',
      },
    ],
  },
  'functions': {
    conceptQA: [
      {
        question: 'Why do we define functions (`def`) in Python?',
        answer:
          'Functions break big problems into small, named, reusable blocks so you avoid repeating code (DRY principle) and make testing easy.',
      },
      {
        question: 'What is the difference between parameters and arguments?',
        answer:
          '*Parameters* are the variable names listed in the `def` header; *arguments* are the actual values passed when calling the function.',
      },
      {
        question: 'What is the difference between `print()` and `return` inside a function?',
        answer:
          '`print()` only shows text on screen and returns `None`, whereas `return` sends an actual computed value back to the caller so it can be stored or reused.',
      },
    ],
    mainConcepts: ['def Syntax', 'Parameters vs Arguments', 'return vs print', 'Local Scope'],
  },
  'basic-problem-solving': {
    conceptQA: [
      {
        question: 'What is a structured approach to solving beginner Python problems?',
        answer:
          'Understand inputs and expected output first, trace small manual test cases on paper, break the task into steps (read -> process -> output), then verify edge cases.',
      },
      {
        question: 'What edge cases should you always test in problem solving?',
        answer:
          'Always test empty inputs (`""`, `[]`), zero/negative numbers, single-element inputs, and already-sorted or duplicate values.',
      },
    ],
    subtopics: [
      {
        title: 'Read -> Transform -> Verify Pattern',
        explanation: 'Separate pure helper logic from printing so every function is easy to test.',
        code: 'def count_even(nums):\n    total = 0\n    for n in nums:\n        if n % 2 == 0:\n            total += 1\n    return total\n\nprint(count_even([1, 2, 4, 7, 8]))',
        expectedOutput: '3',
        whenToUse: 'Any algorithmic coding challenge or homework problem.',
      },
    ],
    extraMistakes: [
      {
        title: 'Initializing Accumulator Inside the Loop',
        errorType: 'LogicError',
        incorrectCode: 'for x in [2, 4, 6]:\n    total = 0\n    total += x\nprint(total)',
        whyIncorrect: '`total = 0` resets on every loop pass, so only the last element `6` survives.',
        correctedCode: 'total = 0\nfor x in [2, 4, 6]:\n    total += x\nprint(total)',
        expectedOutput: '12',
        explanation: 'Always initialize accumulators once *before* the loop begins.',
      },
    ],
    keyDefinitions: [
      { term: 'Edge Case', definition: 'An extreme or minimal input such as `0`, empty string, or empty list.' },
    ],
    mainConcepts: ['Input-Process-Output', 'Accumulator Pattern', 'Edge-Case Testing'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Easy',
        question: 'Write a function returning the average of a non-empty list of numbers.',
        solution: 'def avg(nums):\n    return sum(nums) / len(nums)\n\nprint(avg([10, 20, 30]))',
        explanation: 'Dividing `sum(nums)` by `len(nums)` computes the arithmetic mean.',
      },
      {
        type: 'Predict Output',
        difficulty: 'Easy',
        question: 'What does `sum([n for n in [1, 2, 3, 4] if n % 2 == 0])` output?',
        codeSnippet: 'print(sum([n for n in [1, 2, 3, 4] if n % 2 == 0]))',
        solution: '6',
        explanation: 'Only 2 and 4 are even (`2 + 4 = 6`).',
      },
    ],
  },
  'function-arguments-return': {
    conceptQA: [
      {
        question: 'What are positional, keyword, and default arguments?',
        answer:
          'Positional arguments match parameters by order, keyword arguments match by parameter name (`tax=0.1`), and default values act as fallbacks when omitted.',
      },
      {
        question: 'Why must you NEVER use a mutable object like `[]` as a default parameter?',
        answer:
          'Default expressions are evaluated ONCE when `def` runs—not per call—so `def add(x, bag=[])` shares the same list across every call! Use `bag=None` instead.',
      },
    ],
    extraMistakes: [
      {
        title: 'Positional Argument After Keyword Argument',
        errorType: 'SyntaxError',
        incorrectCode: 'def power(base, exp):\n    return base ** exp\nprint(power(base=2, 3))',
        whyIncorrect: 'Python requires all positional arguments to come before keyword arguments.',
        correctedCode: 'def power(base, exp):\n    return base ** exp\nprint(power(2, exp=3))',
        expectedOutput: '8',
        explanation: 'Place positional arguments first, followed by keyword arguments.',
      },
    ],
    keyDefinitions: [
      { term: 'Default Argument', definition: 'Parameter with a fallback value defined in `def f(x=10):`.' },
    ],
    mainConcepts: ['Positional vs Keyword Args', 'Safe None Defaults', 'Multiple Return Values'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Easy',
        question: 'Write `stats(nums)` returning `(min(nums), max(nums))` and unpack both values.',
        solution: 'def stats(nums):\n    return min(nums), max(nums)\n\nlo, hi = stats([4, 9, 2])\nprint(lo, hi)',
        explanation: 'Returning comma-separated values creates a tuple unpacked cleanly by the caller.',
      },
      {
        type: 'Predict Output',
        difficulty: 'Easy',
        question: 'What does `greet()` print when `def greet(msg="Hi"): return msg + "!"`?',
        codeSnippet: 'def greet(msg="Hi"):\n    return msg + "!"\nprint(greet())',
        solution: 'Hi!',
        explanation: 'Default argument `msg="Hi"` is used when no argument is passed.',
      },
    ],
  },
  'basic-exception-handling': {
    conceptQA: [
      {
        question: 'What is an exception and why use `try / except`?',
        answer:
          'An exception is a runtime error (like `ZeroDivisionError` or `ValueError`) that stops a program unless caught smoothly inside a `try / except` block.',
      },
      {
        question: 'Why should you catch specific exceptions rather than bare `except:`?',
        answer:
          'Catching specific exceptions (`except ValueError:`) handles known failures cleanly without accidentally hiding unrelated bugs or keyboard interrupts.',
      },
    ],
    extraMistakes: [
      {
        title: 'Bare except Catching Unexpected Typos',
        errorType: 'BestPracticeWarning',
        incorrectCode: 'try:\n    res = 10 / 0\nexcept:\n    print("Something went wrong")',
        whyIncorrect: 'Bare `except:` swallows syntax-unrelated bugs like `NameError` silently.',
        correctedCode: 'try:\n    res = 10 / 0\nexcept ZeroDivisionError:\n    print("Cannot divide by zero")',
        expectedOutput: 'Cannot divide by zero',
        explanation: 'Always name the exact exception type you expect to recover from.',
      },
    ],
    keyDefinitions: [
      { term: 'Exception', definition: 'Runtime error object interrupting normal execution flow.' },
      { term: 'try / except', definition: 'Control structure for catching and recovering from runtime errors.' },
    ],
    mainConcepts: ['Runtime vs Syntax Errors', 'Specific Exception Handlers', 'Safe Input Parsing'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Easy',
        question: 'Safely parse `"abc"` with `int()`, catching `ValueError` to print `"Invalid number"`.',
        solution: 'try:\n    n = int("abc")\nexcept ValueError:\n    print("Invalid number")',
        explanation: 'Handling `ValueError` avoids an unhandled traceback crash.',
      },
      {
        type: 'Predict Output',
        difficulty: 'Easy',
        question: 'What does `try / except / else` print if no exception occurs?',
        codeSnippet: 'try:\n    x = int("12")\nexcept ValueError:\n    print("Bad")\nelse:\n    print("OK:", x)',
        solution: 'OK: 12',
        explanation: 'The `else` block runs only when the `try` block finishes without errors.',
      },
    ],
  },
  'string-methods': {
    conceptQA: [
      {
        question: 'Why do string methods like `.upper()` return a new string instead of changing the original?',
        answer:
          'Strings are immutable in Python, so `.strip()`, `.lower()`, `.replace()`, and `.split()` never mutate the original string—you must capture the returned result.',
      },
      {
        question: 'What are the most important string methods for cleaning and parsing text?',
        answer:
          '`.strip()` removes outer whitespace, `.lower()`/`.upper()` normalizes case, `.replace()` swaps substrings, `.split()` breaks into a list, and `.join()` combines a list back into text.',
      },
    ],
    extraMistakes: [
      {
        title: 'Ignoring Returned String from `.strip()`',
        errorType: 'LogicError',
        incorrectCode: 's = "  hello  "\ns.strip()\nprint(repr(s))',
        whyIncorrect: '`.strip()` creates a trimmed copy and discards it unless reassigned (`s = s.strip()`).',
        correctedCode: 's = "  hello  "\ns = s.strip()\nprint(repr(s))',
        expectedOutput: "'hello'",
        explanation: 'Always assign the result of immutable string methods.',
      },
    ],
    mainConcepts: ['Immutable Transformations', 'strip/lower/replace', 'split() and join()'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Easy',
        question: 'Normalize `"  PyThOn  "` to `"python"` and count `"o"` using `.count()`.',
        solution: 's = "  PyThOn  ".strip().lower()\nprint(s, s.count("o"))',
        explanation: 'Chaining `.strip().lower()` cleans whitespace and case in one expression.',
      },
    ],
  },
  'list-methods': {
    conceptQA: [
      {
        question: 'Why do `.append()` and `.sort()` return `None` in Python?',
        answer:
          'List mutation methods modify the list *in place* and return `None` on purpose so you never accidentally overwrite your list with `None` (`nums = nums.sort()` bug).',
      },
      {
        question: 'What is the difference between `.sort()` and `sorted()`?',
        answer:
          '`.sort()` mutates the existing list in place and returns `None`; `sorted(iterable)` leaves the original untouched and returns a new sorted list.',
      },
    ],
    subtopics: [
      {
        title: 'Adding, Removing, and Sorting Lists Safely',
        explanation: 'Use `.append()`, `.pop()`, and `.sort()` in place, or `sorted()` to preserve the original order.',
        code: 'scores = [72, 95, 81]\nscores.append(88)\ntop = sorted(scores, reverse=True)\nprint("Original:", scores)\nprint("Descending:", top)',
        expectedOutput: 'Original: [72, 95, 81, 88]\nDescending: [95, 88, 81, 72]',
        whenToUse: 'Maintaining leaderboards, queues, or ordered records.',
      },
    ],
    mainConcepts: ['In-Place Mutation (Returns None)', 'sort() vs sorted()', 'append / extend / pop'],
    extraExercises: [
      {
        type: 'Find Error',
        difficulty: 'Easy',
        question: 'Fix this code so `items` prints sorted values instead of `None`.',
        codeSnippet: 'items = [3, 1, 2]\nitems = items.sort()\nprint(items)',
        solution: 'items = [3, 1, 2]\nitems.sort()\nprint(items)',
        explanation: '`.sort()` returns `None`; call it as a statement, or use `items = sorted(items)`.',
      },
    ],
  },
  'dictionary-methods': {
    conceptQA: [
      {
        question: 'How do `.keys()`, `.values()`, and `.items()` work?',
        answer:
          'They return dynamic view objects over keys, values, or `(key, value)` tuple pairs so you can iterate or convert them with `list(...)` cleanly.',
      },
      {
        question: 'When should you use `.setdefault()` or `.update()`?',
        answer:
          '`.setdefault(k, default)` inserts a default only when `k` is missing, and `.update(other)` merges multiple key-value pairs cleanly.',
      },
    ],
    subtopics: [
      {
        title: 'Merging & Safely Popping Keys',
        explanation: '`.update()` merges dicts and `.pop(key, default)` removes an entry safely without crashing.',
        code: 'cfg = {"theme": "light", "lang": "en"}\ncfg.update({"theme": "dark", "tab": 4})\nremoved = cfg.pop("missing", "N/A")\nprint(cfg, "| popped:", removed)',
        expectedOutput: "{'theme': 'dark', 'lang': 'en', 'tab': 4} | popped: N/A",
        whenToUse: 'Updating user settings or aggregating API responses.',
      },
    ],
    mainConcepts: ['Dictionary Views', '.get() & .setdefault()', '.update() & .pop()'],
    extraExercises: [
      {
        type: 'Write Code',
        difficulty: 'Easy',
        question: 'Given `prices = {"pen": 10, "book": 50}`, compute the sum of all prices using `.values()`.',
        solution: 'prices = {"pen": 10, "book": 50}\nprint(sum(prices.values()))',
        explanation: '`.values()` gives all numeric values directly to `sum()`.',
      },
    ],
  },
};
